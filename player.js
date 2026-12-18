import {remember} from './home'
import {gradingVersion} from './sacrifice'
import {ChartNoAxesCombined,ArrowLeft,Search,Star,Timer,Zap,Flame,Sun,ChevronRight,History} from 'lucide'

const formats={rapid:['Nhanh',Timer,'#96cb56'],blitz:['Chớp',Zap,'#ffd54a'],bullet:['Siêu chớp',Flame,'#ff9655'],daily:['Hằng ngày',Sun,'#76bade']}
const cache=new Map()
function portrait(src){
 try{
  const u=new URL(src)
  if(u.protocol==='https:'&&['images.chesscomfiles.com','images.chess.com','www.chess.com'].includes(u.hostname))return u.href
 }catch{}
}

export function playerView({box,user,get,esc,icon,button,avatars,migrate,run,depth}){
 const key=user.toLowerCase(),base='/pub/player/'+encodeURIComponent(key)
 const $=s=>box.querySelector(s)
 let months=[],games=[],month='',full=false,query='',format='',revision=0,observer
 const speed=k=>{
  const [name,image,color]=formats[k]||formats.daily
  return '<span class="speed" style="color:'+color+'" title="'+name+'" aria-label="'+name+'">'+icon(image,24)+'</span>'
 }
 const photo=name=>'<span class="portrait" data-player="'+esc(name)+'"><img alt="" src="/pieces/wP.svg"></span>'
 const loadPhoto=(el,src)=>{
  if(!src||!el)return
  const img=new Image()
  img.onload=()=>{if(el.isConnected)el.replaceChildren(img)}
  img.alt='';img.src=src
 }
 box.innerHTML='<div class="identity"><div class="cover">'+[...'PPPPPRQKBN'].map(p=>'<img alt="" src="/pieces/w'+p+'.svg">').join('')+'</div>'+
 button('home',icon(ArrowLeft,25),'Quay lại','profileBack')+
 '<div class="who">'+photo(user)+'<div><h1>'+esc(user)+'</h1><div class="realName"></div></div></div><div class="facts"></div><div class="ratings"></div></div>'+
 '<div class="archive"></div>'
 const identity=$('.identity'),archive=$('.archive')
 scrollTo(0,0)
 loadPhoto($('.who .portrait'),portrait(avatars[user]))
 get(base).then(p=>{
  if(!box.isConnected)return
  const country=p.country?.split('/').pop()
  let region=''
  if(/^[A-Z]{2}$/.test(country))region=new Intl.DisplayNames(['vi'],{type:'region'}).of(country)
  $('.who h1').textContent=[p.title,p.username||user].filter(Boolean).join(' ')
  $('.realName').textContent=[p.name,region].filter(Boolean).join(' · ')
  const src=portrait(p.avatar)
  remember(user,src)
  if(src){avatars[user]=src;cache.set(key,src);loadPhoto($('.who .portrait'),src)}
  const date=t=>t?new Date(t*1000).toLocaleDateString('vi-VN'):null
  $('.facts').innerHTML=[[date(p.joined),'Đã tham gia'],[p.followers,'Người theo dõi'],[date(p.last_online),'Lần cuối online']].filter(([v])=>v!=null).map(([v,k])=>'<div>'+esc(v)+'<span>'+k+'</span></div>').join('')
 }).catch(()=>{})
 get(base+'/stats').then(data=>{
  if(!box.isConnected)return
  $('.ratings').innerHTML=Object.entries(formats).map(([k,[title]])=>{
   const rating=data['chess_'+k]?.last?.rating
   return rating?'<div>'+speed(k)+'<b>'+esc(rating)+'</b><span>'+title+'</span></div>':''
  }).join('')
 }).catch(()=>{})

 // Fetch each visible opponent once, serially, including repeated pairings.
 let loading=false
 const queue=new Set()
 async function pump(){
  if(loading)return
  loading=true
  while(queue.size&&box.isConnected){
   const el=queue.values().next().value
   queue.delete(el)
   if(!el.isConnected)continue
   const name=el.dataset.player,k=name.toLowerCase()
   if(!cache.has(k)){
    try{cache.set(k,portrait((await get('/pub/player/'+encodeURIComponent(k))).avatar)||null)}
    catch{continue}
   }
   loadPhoto(el,cache.get(k))
  }
  loading=false
 }
 const sides=g=>g.white.username.toLowerCase()===key?['white','black']:['black','white']
 function row(g,index){
  const [side,other]=sides(g),opp=g[other]
  const result=g[side].result==='win'?0:opp.result==='win'?1:2
  const status=['Thắng','Thua','Hòa'][result]
  let accuracy=g.accuracies?.[side]
  if(accuracy==null)for(const d of new Set([depth,18,14,12,10]))try{
   const stored=JSON.parse(localStorage.getItem('review:'+g.url+':'+d))
   if(stored?.gradingVersion===gradingVersion){
    accuracy=stored.accuracy?.[side[0]]
    if(accuracy!=null)break
   }
  }catch{}
  const value=accuracy==null?'<span class="reviewStar">'+icon(Star,22)+'</span>':Number(accuracy).toFixed(1).replace('.',',')
  const date=g.end_time?new Date(g.end_time*1000).toLocaleDateString('vi-VN'):''
  return button('pick'+index,speed(g.time_class)+photo(opp.username)+'<span class="rival"><b>'+esc(opp.username)+'</b> <span>('+esc(opp.rating??'—')+')</span></span><span class="outcome res'+result+'" aria-label="'+status+'">'+['+','−','='][result]+'</span><span class="reviewValue">'+value+'</span>',esc(opp.username+' · '+status+' · '+date+' · '+(accuracy==null?'Phân tích':'Độ chính xác '+value)),'gameRow')
 }
 function list(){
  const rows=[]
  games.forEach((g,j)=>{
   if(!full&&j>=4)return
   if(full&&((format&&format!==g.time_class)||!g[sides(g)[1]].username.toLowerCase().includes(query)))return
   rows.push(row(g,j))
  })
  $('.games').innerHTML=rows.join('')||'<p>Không có ván phù hợp.</p>'
  observer?.disconnect()
  queue.clear()
  observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(isIntersecting){queue.add(target);observer.unobserve(target)}
   }
   pump()
  })
  box.querySelectorAll('.games .portrait').forEach(el=>observer.observe(el))
 }
 function show(){
  identity.hidden=full
  const head=full?'<div class="archiveHead">'+button('profile',icon(ArrowLeft,25),'Hồ sơ')+'<h1>Lịch sử ván đấu</h1>'+button('filter',icon(Search,24),'Tìm đối thủ')+'</div>'+
   '<div class="filters"><select aria-label="Tháng">'+months.map(m=>'<option value="'+m+'" '+(m===month?'selected':'')+'>'+m.slice(5)+'/'+m.slice(0,4)+'</option>').join('')+'</select><select aria-label="Thể loại"><option value="">Tất cả</option>'+Object.entries(formats).map(([k,[v]])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></div><input type="search" aria-label="Tìm đối thủ" placeholder="Tên đối thủ" hidden>':
   button('history',icon(History,21)+'Lịch sử ván đấu'+icon(ChevronRight),'Lịch sử ván đấu','green historyLink')
  archive.innerHTML=head+button('scanStats',icon(ChartNoAxesCombined,20)+'Thống kê lịch sử','','statsLink')+'<div class="games"></div>'
  if(full){
   const [dates,speeds]=archive.querySelectorAll('select')
   dates.onchange=()=>load(dates.value)
   speeds.value=format
   speeds.onchange=()=>{format=speeds.value;list()}
   const input=$('.filters + input')
   input.hidden=!query;input.value=query
   input.oninput=()=>{query=input.value.trim().toLowerCase();list()}
  }
  list()
 }
 async function load(selected){
  const id=++revision
  archive.innerHTML='<p>Đang tải lịch sử…</p>'
  try{
   if(!months.length)months=(await get(base+'/games/archives')).archives.map(u=>u.slice(-7)).filter(m=>/^\d{4}\/\d{2}$/.test(m)).reverse()
   if(!box.isConnected)return
   remember(user,avatars[user])
   if(!months.length){archive.innerHTML='<p>Chưa có ván đấu công khai.</p>';return}
   const target=selected||months[0]
   const data=await get(base+'/games/'+target)
   if(!box.isConnected||id!==revision)return
   month=target
   games=data.games.filter(x=>x.rules==='chess'&&/(?:^|\n)\s*1\.\s*\S/.test(x.pgn)).reverse()
   migrate(games);show()
  }catch(e){
   archive.innerHTML='<p>'+esc(e.message)+'</p><button>Thử lại</button>'
   archive.querySelector('button').onclick=()=>load(selected)
   if(full)archive.insertAdjacentHTML('beforeend',button('profile','Hồ sơ'))
  }
 }
 archive.onclick=e=>{
  const a=e.target.closest('button')?.dataset.a
  if(!a)return
  if(a.startsWith('pick')){run(games[Number(a.slice(4))]);return}
  if(a==='filter'){
   const input=$('.filters + input')
   input.hidden=!input.hidden
   if(input.hidden){query=input.value='';list()}else input.focus()
  }
  if(a==='history'||a==='profile'){
   full=a==='history';query=format='';scrollTo(0,0)
   if(!full&&month!==months[0]){identity.hidden=false;load()}else show()
  }
 }
 load()
}
