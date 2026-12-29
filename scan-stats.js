import {overview,highlights} from './scan-overview'
import {panel} from './panel'
import {reviewByUrl} from './coach'
import {paintDock,scanState,accountData,startScan,pauseScan,resumeScan,watchScan,scanBounds} from './scan'
import {gradingVersion} from './sacrifice'
import {sections,chart,series,number,percent,cursor,average} from './scan-charts'
import {tile,kinds} from './scan-clip'
import {ArrowLeft,ChevronDown,ChevronRight,ChartColumnIncreasing,Flame,Zap,Timer,Sun,Pencil,UserRound} from 'lucide'

const modes={summary:['Tổng quan chung',ChartColumnIncreasing,'#a4d877'],all:['Tất cả thống kê',ChartColumnIncreasing,'#58b7eb'],bullet:['Siêu chớp',Flame,'#ffae4d'],blitz:['Chớp',Zap,'#ffdb49'],rapid:['Nhanh',Timer,'#a6d778'],daily:['Hằng ngày',Sun,'#f4c650'],star:['Nước đi Thiên tài',null,'#24c2ab']}
const formats=['bullet','blitz','rapid','daily']
const tabs=['Tổng quan','Khai cuộc','Chiến lược','Chiến thuật','Tàn cuộc','Thiên tài']
const periods=[[1,'24h'],[7,'7N'],[30,'30N'],[90,'90N'],[365,'1 năm'],[0,'Tất cả']]
const result=g=>{
 const [a,b]=g.side==='w'?[g.white,g.black]:[g.black,g.white]
 return a.result==='win'?0:b.result==='win'?2:[a,b].some(p=>['agreed','repetition','stalemate','insufficient','50move','timevsinsufficient','draw'].includes(p.result))?1:3
}
const rating=g=>+(g.side==='w'?g.white:g.black).rating||null
const dateStamp=t=>new Date(t*1000).toLocaleDateString('vi-VN')
function trend(rows){
 const points=series(rows,rating)
 if(!points.length)return {points,label:'—'}
 const change=points.at(-1)[1]-points[0][1]
 return {points,label:points.at(-1)[1]+(change?'<em class="'+(change>0?'gain':'fall')+'">'+(change>0?'↑ ':'↓ ')+Math.abs(change)+'</em>':'')}
}
function results(rows){
 const wdl=[0,0,0,0]
 for(const g of rows)wdl[result(g)]++
 const [w,d,l,u]=wdl
 return '<div class="hsResult"><strong>'+number(rows.length)+' ván</strong> · Thắng '+percent(rows.length===u?null:w*100/(rows.length-u))+'</div><div class="scanBar">'+[w,d,l].map(v=>'<i style="flex:'+v+'"></i>').join('')+'</div><div class="scanLegend"><b>'+w+' thắng</b><b>'+d+' hòa</b><b>'+l+' thua</b></div>'+(u?'<small>'+u+' chưa rõ kết quả</small>':'')
}
export function showStats(name,ctx){
 const {esc,icon,badge,get,open,favorite}=ctx
 const dlg=panel('Thống kê')
 dlg.classList.add('scanSheet')
 const box=dlg.querySelector('.content'),$=s=>dlg.querySelector(s)
 const same=j=>j?.name.toLowerCase()===name.toLowerCase()
 const initial=scanState()
 let lazy
 let mode=favorite?'star':'all',days=favorite?0:same(initial)?initial.days:0
 let data,profile,previous='',generation=0,states={},moments=[],charts=[],color=''
 let restore=ctx.resume
 if(restore)({mode,days,states,color}=restore)
 const state=()=>states[mode]??={tab:0,choice:0,kind:'',limit:12}
 const symbol=k=>k==='star'?badge('brilliant'):'<span style="color:'+modes[k][2]+'">'+icon(modes[k][1],24)+'</span>'
 const options=obj=>Object.entries(obj).map(([key,val])=>'<option value="'+key+'">'+(Array.isArray(val)?val[0]:val)+'</option>').join('')
 $('.sheethead').insertAdjacentHTML('afterbegin','<button class="hsBack" aria-label="Quay lại">'+icon(ArrowLeft)+'</button>')
 box.innerHTML='<div class="hsProfile"><button class="hsWho"></button><button class="scanFavorites">Quét</button></div>'+
 '<form class="scanForm" hidden><input required maxlength="50" pattern="[a-zA-Z0-9_\\-]{1,50}" aria-label="Tài khoản thống kê" placeholder="Username Chess.com" autocapitalize="none" spellcheck="false"><button>Áp dụng</button></form>'+
 '<div class="scanStatus" hidden><div></div><button class="toggleScan"></button><button class="endScan">Kết thúc</button></div><progress class="scanProgress" aria-label="Tiến trình quét" max="1" hidden></progress><p role="alert" class="scanError"></p>'+
 '<label class="hsPicker"><span></span><select aria-label="Thể loại cờ">'+options(modes)+'</select>'+icon(ChevronDown)+'</label>'+
 '<div class="hsTabs"></div><div class="scanOverview"></div>'
 const input=$('.scanForm input'),start=$('.scanFavorites'),toggle=$('.toggleScan'),end=$('.endScan'),picker=$('.hsPicker select'),body=$('.scanOverview')
 function identity(){
  let src=''
  try{const u=new URL(profile?.avatar);if(u.protocol==='https:'&&['images.chesscomfiles.com','images.chess.com','www.chess.com'].includes(u.hostname))src=u.href}catch{}
  $('.hsWho').innerHTML='<span>'+(src?'<img src="'+esc(src)+'" alt="">':icon(UserRound,27))+'</span><span><strong>'+(profile?.title?'<b>'+esc(profile.title)+'</b> ':'')+esc(name||'Chọn tài khoản')+'</strong>'+(profile?.joined?'<small>Tham gia '+dateStamp(profile.joined)+'</small>':'')+'</span>'+icon(Pencil,15)
  const img=$('.hsWho img')
  if(img)img.onerror=()=>img.parentNode&&(img.parentNode.innerHTML=icon(UserRound,27))
 }
 const error=e=>$('.scanError').textContent=e.message
 async function load(){
  const current=++generation
  input.value=name;profile=null;identity()
  data=null;previous='';$('.scanError').textContent='';render()
  if(name)get('/pub/player/'+encodeURIComponent(name.toLowerCase())).then(p=>{
   if(current===generation&&dlg.open){profile=p;identity()}
  }).catch(()=>{})
  try{
   const loaded=await accountData(name)
   if(current!==generation||!dlg.open)return
   data=loaded;render()
   if(restore){
    dlg.scrollTop=restore.scroll
    const idx=moments.findIndex(m=>m.row.url===restore.url&&m.i===restore.i)
    const tile=$('[data-moment="'+idx+'"]')
    if(tile)dlg.scrollTop+=tile.getBoundingClientRect().top-restore.top
    restore=null
   }
  }catch(e){error(e)}
 }
 function controls(j){
  const active=['loading','running','paused'].includes(j?.status)
  start.disabled=active||!data
  start.textContent=j?.status==='paused'?'Đã dừng':active?'Đang quét':'Quét'
  const retry=j?.status==='complete'&&j.failed>0
  toggle.hidden=!active&&!retry;end.hidden=!active
  toggle.textContent=retry?'Thử lại':j?.status==='paused'?'Tiếp tục':'Tạm dừng'
  $('.scanStatus').hidden=!active&&!retry&&!same(j)
  const label=j?.label||periods.find(([k])=>k===j?.days)?.[1]
  $('.scanStatus div').textContent=j?j.name+' · '+label+' · '+(j.status==='loading'||j.status==='complete'?'':j.done+'/'+j.total+' ván · ')+j.note:''
 }
 function render(){
  const j=scanState();controls(j)
  const st=state(),{tab,choice,kind,limit}=st,detail=formats.includes(mode),gallery=mode==='star'||detail&&tab===5
  const sig=[mode,days,color,tab,choice,kind,limit,data?.version,j?.status].join('/')
  if(sig===previous)return
  previous=sig
  picker.value=mode
  $('.hsPicker>span').innerHTML=symbol(mode)
  $('.hsBack').style.visibility=mode==='all'?'hidden':'visible'
  $('.sheethead h2').textContent=mode==='all'?'Thống kê':modes[mode][0]
  const nav=$('.hsTabs')
  nav.hidden=!detail
  if(detail){
   nav.innerHTML=tabs.map((t,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+t+'</button>').join('')
   const selected=nav.children[tab]
   const center=()=>nav.scrollLeft=selected.offsetLeft-(nav.clientWidth-selected.offsetWidth)/2
   center()
   requestAnimationFrame(center)
  }
  if(!data){body.textContent='Đang đọc dữ liệu trên máy…';return}
  const until=same(j)&&j.days===days&&j.status!=='complete'?j.until:Math.floor(Date.now()/1000)
  const rows=[...data.games.values()].filter(g=>(!days||g.end_time>=until-86400*days&&g.end_time<=until)&&(!detail||g.time_class===mode)&&(!color||g.side===color)).sort((a,b)=>b.end_time-a.end_time)
  const reviewed=rows.filter(g=>g.counts)
  const old=reviewed.filter(g=>g.version!==gradingVersion).length
  const periodsHTML='<div class="hsPeriods" aria-label="Khoảng thời gian">'+periods.map(([k,t])=>'<button data-days="'+k+'" aria-pressed="'+(days===k)+'">'+t+'</button>').join('')+'</div>'
  const colors='<div class="hsSwitch">'+['','w','b'].map((k,i)=>'<button data-color="'+k+'" aria-pressed="'+(color===k)+'">'+['Tất cả','Trắng','Đen'][i]+'</button>').join('')+'</div>'
  const saved='<div class="hsCoverage"><span>Đã phân tích '+reviewed.length+'/'+rows.length+' ván</span><select aria-label="Màu quân">'+options({'':'Hai màu',w:'Trắng',b:'Đen'})+'</select></div>'+
   (old?'<small>'+old+' ván chấm bằng bản cũ. Quét lại để cập nhật.</small>':'')
  const filtered=reviewed.flatMap(row=>row.moments.map(m=>({...m,row})))
  const big=(v,unit='')=>'<div class="hsBig"><strong>'+v+'</strong><span>'+unit+'</span></div>'
  const notice='<p>Chưa có ván trong khoảng này. Chọn thời gian khác hoặc bấm Quét để tải lịch sử.</p>'
  let html=''
  if(mode==='summary'){
   const part=overview(rows,{...ctx,result})
   charts=part.charts
   html=periodsHTML+part.numbers+results(rows)+saved+
    '<button class="hsRow" data-mode="star">'+symbol('star')+'<span>Thiên tài</span><b>'+filtered.length+'</b>'+icon(ChevronRight,18)+'</button>'+
    '<div class="scanDetails">'+part.html+'</div>'
  }else if(mode==='all'){
   html=periodsHTML+'<div class="hsTotal">'+big(number(rows.length),'ván')+'<button data-mode="summary">Tổng quan chung '+icon(ChevronRight,16)+'</button></div>'+
    formats.concat('star').map(k=>{
     const a=rows.filter(g=>g.time_class===k)
     return '<button class="hsRow" data-mode="'+k+'">'+symbol(k)+'<span>'+modes[k][0]+(a.length?'<small>'+number(a.length)+' ván</small>':'')+'</span><b>'+(k==='star'?number(filtered.length):trend(a).label)+'</b>'+icon(ChevronRight,19)+'</button>'
    }).join('')+saved+(rows.length?'<details class="hsMore"><summary>Kết quả chung</summary>'+results(rows)+'</details>':notice)
  }else if(gallery){
   moments=filtered.filter(m=>!kind||m.kind===kind)
   html=big(number(moments.length),'nước Thiên tài')+periodsHTML+
    '<label class="hsPicker hsKind">'+badge('brilliant')+'<select aria-label="Loại nước Thiên tài">'+options(kinds)+'</select>'+icon(ChevronDown)+'</label>'+
    (moments.length?'<div class="hsGrid">'+moments.slice(0,limit).map((m,i)=>tile(m,i,esc)).join('')+'</div>'+(moments.length>limit?'<button class="moreMoments">Xem thêm</button>':''):rows.length?'<p>Chưa tìm thấy nước Thiên tài phù hợp trong các ván đã phân tích.</p>':notice)+saved
  }else{
   const {points,label}=trend(rows)
   const part=sections(rows,tab,st,{...ctx,result})
   charts=part.charts
   const metric=['','opening','strategy','','end'][tab]
   const pointsByTopic=metric?series(reviewed,g=>g.stats[0][metric]):[]
   const title=tab===0?big(label,'điểm'):metric?big(percent(average(pointsByTopic.map(x=>x[1]))),'độ chính xác'):big(number(reviewed.length),'ván đã phân tích')
   html=title+periodsHTML+(pointsByTopic.length>1?chart(pointsByTopic,'%'):'')+
    (rows.length?(tab===0?(points.length?chart(points,'',true):'')+colors+results(rows)+highlights(rows,{...ctx,rating,result},tabs,filtered.length):'')+'<div class="scanDetails"><h3>'+['Chất lượng nước đi','Thống kê khai cuộc','Độ chính xác chiến lược','Chiến thuật · lần/ván',''][tab]+'</h3>'+part.html+'</div>':notice)+saved
  }
  // Opening cards can change order as new games arrive.
  const cardKey=d=>d.classList.contains('hsCard')?d.querySelector('summary').firstChild.textContent:d.className
  const expanded=new Set([...body.querySelectorAll('details[open]')].map(cardKey))
  lazy?.disconnect()
  body.innerHTML=html
  const more=$('.hsGrid + .moreMoments')
  if(more&&window.IntersectionObserver){
   lazy=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting)||!more.isConnected)return
    const grid=$('.hsGrid'),offset=grid.childElementCount
    st.limit=offset+12
    grid.insertAdjacentHTML('beforeend',moments.slice(offset,st.limit).map((m,j)=>tile(m,j+offset,esc)).join(''))
    if(st.limit>=moments.length){lazy.disconnect();more.remove()}
   },{root:dlg,rootMargin:'100px'})
   lazy.observe(more)
  }
  if(gallery)$('.hsKind select').value=kind
  if(detail&&tab===0&&rows.length)$('[aria-label="Màu quân"]').hidden=true
  $('[aria-label="Màu quân"]').value=color
  for(const d of body.querySelectorAll('details')){
   d.ontoggle=()=>{if(d.isConnected&&d.open&&d.dataset.graph!=null)d.querySelector('.hsGraph').innerHTML=charts[d.dataset.graph]()}
   if(expanded.has(cardKey(d)))d.open=true
  }
 }
 function change(next){
  mode=next
  body.replaceChildren();previous='';render();dlg.scrollTop=0
 }
 dlg.statsBack=()=>{
  if(!$('.scanForm').hidden){$('.scanForm').hidden=true;return true}
  if(mode!=='all'){change('all');return true}
  return false
 }
 $('.hsBack').onclick=dlg.statsBack
 dlg.oncancel=e=>{if(dlg.statsBack())e.preventDefault()}
 picker.onchange=()=>change(picker.value)
 box.onclick=async e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset,st=state()
  if(d.mode)change(d.mode)
  else if(d.color!=null){color=d.color;render()}
  else if(d.tab!=null){
   st.tab=+d.tab;st.choice=0;st.limit=12
   body.replaceChildren();render()
   if(dlg.scrollTop>picker.offsetTop)dlg.scrollTop=0
  }else if(d.days!=null){days=+d.days;st.limit=12;render()}
  else if(d.switch!=null){st.choice=+d.switch;st.limit=12;render()}
  else if(b.matches('.moreMoments')){st.limit+=20;render()}
  else if(d.moment!=null){
   const m=moments[+d.moment]
   try{
    const g=await reviewByUrl(m.row.url)
    if(!g)throw Error('Không tìm thấy ván đã lưu.')
    if(!dlg.open)return
    if(g.r.moves[m.i]?.move.fenAfter!==m.fen)throw Error('Ván vừa được cập nhật. Vui lòng chọn lại.')
    const resume={name,mode,days,states,color,scroll:dlg.scrollTop,url:m.row.url,i:m.i,top:b.getBoundingClientRect().top}
    dlg.close()
    open(g,m.i,m.row.side,resume)
   }catch(e){error(e);dlg.scrollTop=0}
  }
 }
 body.oninput=e=>cursor(e.target)
 body.onchange=e=>{
  const st=state()
  if(e.target.matches('.hsKind select'))st.kind=e.target.value
  else if(e.target.matches('.hsCoverage select'))color=e.target.value
  else return
  st.limit=12;render()
 }
 $('.hsWho').onclick=()=>{
  const form=$('.scanForm')
  form.hidden=!form.hidden
  if(!form.hidden){input.value=name;input.select()}
 }
 function apply(){
  const n=input.value.trim()
  if(!/^[a-zA-Z0-9_-]{1,50}$/.test(n)){input.reportValidity();return false}
  $('.scanForm').hidden=true
  if(n!==name){name=n;states={};color='';void load()}
  return true
 }
 $('.scanForm').onsubmit=e=>{e.preventDefault();apply()}
 start.onclick=()=>{
  if(!name||!$('.scanForm').hidden){
   $('.scanForm').hidden=false
   input.focus()
   if(!apply())return
   if(!data)return
  }
  $('.scanError').textContent=''
  const menu=panel('Quét lịch sử')
  menu.classList.add('hsChooser','scanChoices')
  const content=menu.querySelector('.content')
  const {oldest,newest}=scanBounds(data)
  const counts=scope=>[10,20,30].map(n=>'<button data-scope="'+scope+'" data-limit="'+n+'">'+n+' ván</button>').join('')
  content.innerHTML='<strong>'+esc(name)+'</strong>'+
   '<h3>Gần nhất</h3><div class="scanCounts">'+counts('recent')+'</div>'+
   (oldest?'<h3>Quét tiếp về trước</h3><small>Trước ván ngày '+dateStamp(oldest.end_time)+'</small><div class="scanCounts">'+counts('older')+'</div>'+
    '<button data-scope="new">Ván mới chưa quét <small>Sau ngày '+dateStamp(newest.end_time)+'</small></button>':
    '<small>Quét lần đầu để mở thêm lựa chọn quét tiếp và quét ván mới.</small>')+
   '<button data-scope="all">Toàn bộ lịch sử</button>'+
   '<small>Shess dùng lại kết quả đã lưu trên thiết bị này.</small>'
  content.onclick=async event=>{
   const choice=event.target.closest('[data-scope]')
   if(!choice)return
   const {scope,limit}=choice.dataset
   menu.close()
   days=0;state().limit=12;dlg.scrollTop=0;render()
   try{await startScan(name,scope,Number(limit))}catch(e){error(e)}
  }
 }
 toggle.onclick=()=>['paused','complete'].includes(scanState().status)?resumeScan():pauseScan()
 end.onclick=()=>pauseScan(true)
 // Open after the touch is released. Opening on pointerdown lets the
 // matching click hit and dismiss the new menu. Keyboard uses native select.
 box.addEventListener('click',e=>{
  const sel=e.target.closest('.hsPicker select')
  if(!sel||e.button!==0||e.detail===0)return
  e.preventDefault()
  const isKind=sel!==picker
  const menu=panel(isKind?'Loại nước Thiên tài':'Thống kê')
  menu.classList.add('hsChooser')
  const content=menu.querySelector('.content')
  content.innerHTML=[...sel.options].map((op,i)=>{
   const k=op.value
   const mark=isKind?('qrbn'.includes(k)&&k?'<img src="/pieces/w'+k.toUpperCase()+'.svg" alt="">':badge('brilliant')):symbol(k)
   return '<button data-option="'+i+'" aria-pressed="'+op.selected+'">'+mark+'<span>'+esc(op.text)+'</span></button>'
  }).join('')
  content.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  content.onclick=event=>{
   const b=event.target.closest('button')
   if(!b)return
   sel.selectedIndex=+b.dataset.option
   menu.close()
   sel.dispatchEvent(new Event('change',{bubbles:true}))
  }
  menu.onclick=e=>{if(e.target===menu&&e.clientY<menu.getBoundingClientRect().top)menu.close()}
 })
 const alignTab=()=>{
  const nav=$('.hsTabs'),b=nav.querySelector('[aria-pressed=true]')
  if(b)nav.scrollLeft=b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2
 }
 const observer=new ResizeObserver(alignTab)
 observer.observe($('.hsTabs'))
 dlg.addEventListener('close',()=>{observer.disconnect();lazy?.disconnect()},{once:true})
 const unsubscribe=watchScan(render)
 paintDock()
 dlg.addEventListener('close',unsubscribe,{once:true})
 void load()
}
