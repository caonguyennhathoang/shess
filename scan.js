import {analyze} from './engine'
import {visitReviews,record,reviewByUrl} from './coach'
import {gradingVersion} from './sacrifice'
import {summarize} from './scan-metrics'
import {applyChessOpening} from './chess-opening'

let job=null,dbPromise,fetcher,openDetails,foreground=0,engine,request,runner
const listeners=new Set(),accounts=new Map()
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const emit=()=>{paintDock();for(const fn of listeners)fn(job)}
const running=()=>['running','loading'].includes(job?.status)
const key=name=>name.toLowerCase()
const scanDepth=12
// Only a scoring change invalidates an existing analysis, regardless of depth.
const isReviewed=row=>row?.version===gradingVersion&&!!row.counts
const monthKey=m=>'archive:'+key(job.name)+':'+m
const cursorKey=name=>'cursor:'+key(name)
const position=row=>({url:row.url,end_time:row.end_time})
const order=(a,b)=>b.end_time-a.end_time||b.url.localeCompare(a.url)
export const scanState=()=>job
export function watchScan(fn){listeners.add(fn);fn(job);return()=>listeners.delete(fn)}
export function ownSide(g,name){
 return g.white?.username?.toLowerCase()===key(name)?'w':g.black?.username?.toLowerCase()===key(name)?'b':null
}
export function gamesInRange(games,name,since,until){
 const unique=new Map()
 for(const g of games)if(g.url&&g.white?.username&&g.black?.username&&ownSide(g,name)&&(!g.rules||g.rules==='chess')&&Number.isFinite(g.end_time)&&g.end_time>=since&&g.end_time<=until)unique.set(g.url,g)
 return [...unique.values()].sort(order)
}
function database(){
 return dbPromise??=new Promise((resolve,reject)=>{
  const q=indexedDB.open('van-co-scans',2)
  q.onupgradeneeded=()=>{
   const db=q.result
   if(!db.objectStoreNames.contains('jobs'))db.createObjectStore('jobs')
   if(!db.objectStoreNames.contains('games'))db.createObjectStore('games',{keyPath:'url'}).createIndex('players','players',{multiEntry:true})
  }
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 })
}
function read(q){return new Promise((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
// Write each month once. Per-game checkpoints only update the small task record.
// The engine result itself is the durable marker for a completed review.
async function persist(month,completeMonth){
 const db=await database()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(month?['jobs','games']:['jobs'],'readwrite')
  if(month)for(const g of month)tx.objectStore('games').put(g)
  if(completeMonth)tx.objectStore('jobs').put(month.map(g=>g.url),monthKey(completeMonth))
  if(job.status==='complete'&&!job.failed&&job.scope&&job.boundary){
   tx.objectStore('jobs').put(job.boundary,cursorKey(job.name))
  }
  tx.objectStore('jobs').put(job,'current')
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
 })
}
function compact(g){
 const {url,white,black,end_time,time_class,pgn,eco}=g
 return {url,white,black,end_time,time_class,pgn,eco,players:[key(white.username),key(black.username)]}
}
function addGame(data,g){
 const side=ownSide(g,data.name)
 if(!side||!g.url||g.rules&&g.rules!=='chess')return
 const {url,white,black,end_time,time_class}=g,old=data.games.get(url)
 const row={...old,url,white,black,end_time:end_time??old?.end_time,time_class:time_class??old?.time_class,side}
 applyChessOpening(row,g)
 data.games.set(url,row)
 return row
}
function reviewed(data,{item,r}){
 if(!r?.moves?.length||!r.moves[0].move?.fenBefore)return
 // The latest archive owns the result and ratings. An older stored
 // review can supply the moves without rolling those fields back on reload.
 const row=data.games.get(item.url)||addGame(data,item)
 if(!row||row.version===r.gradingVersion&&row.depth>r.depth)return
 const next={...row}
 summarize(next,r)
 if(!next.opening)applyChessOpening(next,item)
 data.games.set(item.url,next)
 data.version++
}
// Keep only lightweight summaries in memory. Read PGN and full lines on demand.
export async function accountData(name){
 const id=key(name)
 if(!accounts.has(id)){
  const data={name,games:new Map(),version:0}
  accounts.set(id,data)
  data.ready=(async()=>{
   const db=await database()
   const q=db.transaction('games').objectStore('games').index('players').openCursor(id)
   await new Promise((resolve,reject)=>{
    q.onerror=()=>reject(q.error)
    q.onsuccess=()=>{if(!q.result)return resolve();addGame(data,q.result.value);q.result.continue()}
   })
   await visitReviews(game=>reviewed(data,game))
   data.cursor=await read(db.transaction('jobs').objectStore('jobs').get(cursorKey(name)))
   data.version++
  })()
 }
 const data=accounts.get(id)
 try{await data.ready;return data}catch(e){accounts.delete(id);throw e}
}
export async function initScan(get,open){
 fetcher=get;openDetails=open
 try{
  const db=await database()
  job=await read(db.transaction('jobs').objectStore('jobs').get('current'))||null
  if(job?.schema!==2)job=null
  if(running()){job.status='paused';job.share=0;job.note='Đã lưu tiến trình, có thể quét tiếp';await persist()}
 }catch{job=null}
 addEventListener('vanco-reviewed',e=>{
  for(const data of accounts.values())reviewed(data,e.detail)
  emit()
 })
 addEventListener('vanco-foreground',e=>{
  foreground=Math.max(0,foreground+(e.detail?1:-1))
  if(foreground&&engine&&running()){engine.abort();job.note='Ưu tiên ván đang mở';emit()}
 })
 emit()
}
async function save(){
 try{await persist()}
 catch{job.status='paused';job.note='Không lưu được tiến trình. Hãy kiểm tra dung lượng trống.'}
 emit()
}
export function scanBounds(data){
 const saved=[...data.games.values()].filter(g=>g.counts&&Number.isFinite(g.end_time)).sort(order)
 return {
  newest:data.cursor?.newest||saved[0],
  oldest:data.cursor?.oldest||saved.at(-1)
 }
}
export async function startScan(name,scope,limit){
 name=name.trim()
 if(!/^[\w-]{1,50}$/.test(name)||!['recent','older','new','all'].includes(scope)||
    (['recent','older'].includes(scope)&&![10,20,30].includes(limit)))throw Error('Kiểm tra tài khoản và phạm vi quét.')
 if(runner||running()||job?.status==='paused')throw Error('Hãy hoàn tất lượt quét hiện tại trước.')
 const data=await accountData(name)
 const {newest,oldest}=scanBounds(data)
 const anchor=scope==='older'?oldest:scope==='new'?newest:null
 if(['older','new'].includes(scope)&&!anchor)throw Error('Hãy quét các ván gần nhất trước.')
 if(runner||running()||job?.status==='paused')throw Error('Đang có lượt quét khác.')
 const until=Math.floor(Date.now()/1000)
 const label={recent:limit+' ván gần nhất',older:limit+' ván tiếp theo',new:'Ván mới',all:'Toàn bộ lịch sử'}[scope]
 job={schema:2,name,scope,limit,label,anchor:anchor&&position(anchor),days:0,since:0,until,
  urls:scope==='all'?null:[],status:'loading',months:null,index:0,total:0,done:0,failed:0,share:0,note:'Đang tải lịch sử'}
 await launch()
}
async function launch(){
 emit()
 await save()
 if(!running()||runner)return
 const signal=new AbortController()
 request=signal
 runner=work(signal.signal).catch(async e=>{
  if(!running())return
  job.status='paused';job.note=(e.message||'Lỗi tải dữ liệu')+' · Bấm tiếp tục để thử lại';await save()
 }).finally(()=>{runner=request=engine=null;emit()})
}
export async function pauseScan(stop=false){
 if(!running()&&job?.status!=='paused')return
 job.status=stop?'stopped':'paused';job.note=stop?'Đã kết thúc lượt quét':'Đã tạm dừng';job.share=0
 request?.abort();engine?.abort();emit()
 await runner
 await save()
}
export async function resumeScan(){
 if(job?.status!=='paused'&&!(job?.status==='complete'&&job.failed))return
 await runner
 job.status='loading';job.note='Đang tiếp tục';job.dismissed=false
 await launch()
}
const monthOf=time=>new Date(time*1000).toISOString().slice(0,7).replace('-','/')
// Remember only fully downloaded, closed UTC months. Allow an extra day
// for late games. A partial time range must never seal a whole month.
function closedMonth(m){
 const [year,month]=m.split('/').map(Number)
 return job.since<=Date.UTC(year,month-1,1)/1000&&job.until>=Date.UTC(year,month,2)/1000
}
async function missingMonths(months,data){
 if(!months.length)return []
 const db=await database()
 const store=db.transaction('jobs').objectStore('jobs')
 const saved=await Promise.all(months.map(m=>closedMonth(m)?read(store.get(monthKey(m))):null))
 return months.filter((m,i)=>!saved[i]?.length||!saved[i].every(url=>data.games.has(url)))
}
async function work(signal){
 const data=await accountData(job.name),base='/pub/player/'+encodeURIComponent(key(job.name))+'/games/'
 if(signal.aborted)return
 if(!job.months){
  const {archives}=await fetcher(base+'archives',{signal})
  if(signal.aborted)return
  const months=[...new Set(archives.map(a=>a.match(/\d{4}\/\d{2}$/)?.[0]).filter(m=>m&&m>=monthOf(job.since)&&m<=monthOf(job.until)))].sort().reverse()
  const bounded=job.anchor?months.filter(m=>job.scope==='older'?m<=monthOf(job.anchor.end_time):m>=monthOf(job.anchor.end_time)):months
  const missing=job.urls?bounded:await missingMonths(bounded,data)
  if(signal.aborted)return
  job.months=missing
  await persist()
 }
 while(job.index<job.months.length){
  if(signal.aborted)return
  const m=job.months[job.index]
  job.note='Đang tải '+m+' · '+(job.index+1)+'/'+job.months.length+' tháng';emit()
  const {games}=await fetcher(base+m,{signal})
  if(signal.aborted)return
  const archive=gamesInRange(games,job.name,job.since,job.until)
  let selected=archive
  if(job.urls){
   const seen=new Set(job.urls)
   selected=archive.filter(g=>!seen.has(g.url))
   if(job.scope==='older')selected=selected.filter(g=>order(g,job.anchor)>0)
   if(job.scope==='new')selected=selected.filter(g=>order(g,job.anchor)<0&&!isReviewed(data.games.get(g.url)))
   if(job.limit)selected=selected.slice(0,job.limit-job.urls.length)
   job.urls.push(...selected.map(g=>g.url))
  }
  const rows=selected.map(compact)
  const previousIndex=job.index
  job.index=job.limit&&job.urls.length===job.limit?job.months.length:job.index+1
  try{await persist(rows,!job.urls&&closedMonth(m)&&rows.length&&rows.every(g=>g.pgn)?m:null)}catch(e){
   job.index=previousIndex
   if(job.urls)job.urls.length-=rows.length
   throw e
  }
  for(const account of accounts.values()){
   for(const row of rows)addGame(account,row)
   account.version++
  }
  emit()
  if(job.index<job.months.length)await wait(350)
 }
 if(signal.aborted)return
 const list=job.urls?job.urls.map(url=>data.games.get(url)):gamesInRange(data.games.values(),job.name,job.since,job.until)
 const pending=list.filter(row=>!isReviewed(row))
 job.total=list.length;job.done=list.length-pending.length;job.failed=0;job.status='running'
 emit()
 const db=await database()
 for(const row of pending){
  while(!signal.aborted){
   if(foreground){job.note='Ưu tiên ván đang mở';emit();await wait(300);continue}
   const item=await read(db.transaction('games').objectStore('games').get(row.url))||
     (await reviewByUrl(row.url))?.item
   if(signal.aborted)return
   if(foreground)continue
   const cached=isReviewed(data.games.get(row.url))
   job.note=row.white.username+' · '+row.black.username
   job.share=0;emit()
   if(!cached){
    engine=new AbortController()
    let result
    try{
     if(!item?.pgn)throw Error('Thiếu biên bản')
     result=await analyze(item,scanDepth,p=>{
      if(signal.aborted||!engine||engine.signal.aborted)return
      job.share=p.share
      if(p.checkingOffers)job.note='Đang kiểm tra đòn thí quân'
      paintDock()
     },{background:true,signal:engine.signal})
    }catch(e){
     if(signal.aborted)return
     if(engine.signal.aborted)continue
     job.failed++;job.share=0;await persist();emit();break
    }finally{engine=null}
    if(signal.aborted)return
    if(!result?.moves?.length){job.failed++;job.share=0;await persist();emit();break}
    if(!await record(item,result,true))throw Error('Không lưu được kết quả trên máy')
   }
   if(signal.aborted)return
   job.done++;job.share=0;await persist();emit();break
  }
  if(signal.aborted)return
 }
 job.status='complete'
 if(job.scope&&list.length&&!job.failed){
  const {newest,oldest}=scanBounds(data)
  const first=list[0],last=list.at(-1)
  // A recent batch that overlaps the previous range keeps its older checkpoint.
  const overlaps=job.scope==='recent'&&data.cursor&&order(last,data.cursor.newest)>=0&&order(first,data.cursor.oldest)<=0
  job.boundary={
   newest:position(job.scope==='older'||overlaps&&order(newest,first)<0?newest:first),
   oldest:position(job.scope==='new'||overlaps&&order(oldest,last)>0?oldest:last)
  }
 }
 job.note=job.failed?job.failed+' ván chưa phân tích được':!job.total?(job.scope==='new'?'Không có ván mới':'Không còn ván để quét'):'Đã quét xong '+job.total+' ván'
 await save()
 if(job.status==='complete'&&job.boundary)data.cursor=job.boundary
}
export function paintDock(){
 let dock=document.querySelector('.scanDock')
 const inline=document.querySelector('.scanSheet[open] .scanProgress')
 if(inline)inline.hidden=!job||job.dismissed||!['loading','running','paused'].includes(job.status)
 if(!job||job.dismissed){dock?.remove();return}
 if(!dock){
  dock=document.createElement('div');dock.className='scanDock';dock.setAttribute('role','region');dock.setAttribute('aria-label','Tiến trình quét lịch sử')
  dock.innerHTML='<button class="scanOpen"><b></b><span></span><progress max="1"></progress></button><button class="scanPause"></button>'
  document.body.append(dock)
  dock.querySelector('.scanOpen').onclick=()=>openDetails(job.name)
  dock.querySelector('.scanPause').onclick=()=>{
   if(job.status==='paused')void resumeScan()
   else if(running())void pauseScan()
   else{job.dismissed=true;void save()}
  }
 }
 dock.querySelector('b').textContent=job.name+' · '+(job.status==='loading'?'Tải lịch sử':job.done+' / '+job.total+' ván')
 dock.querySelector('span').textContent=job.note
 const bar=dock.querySelector('progress')
 if(job.status==='loading'&&!job.months)bar.removeAttribute('value')
 else bar.value=job.status==='loading'?job.index/(job.months.length||1):(job.done+job.share)/(job.total||1)
 if(inline){if(bar.hasAttribute('value'))inline.value=bar.value;else inline.removeAttribute('value')}
 dock.querySelector('.scanPause').textContent=job.status==='paused'?'Tiếp tục':running()?'Tạm dừng':'Đóng'
}
