import {animateCat} from './cat-motion'
import {favorites} from './favorites'
import {initScan} from './scan'
import {showStats} from './scan-stats'
import {catMarkup,catAction,catSettings} from './cat'
import {bookmark,loadLibrary,editBookmark,keepGame,shelf,reviewTitle} from './library'
import {menu,recent} from './home'
import {gradingVersion} from './sacrifice'
import {celebrate} from './brilliance'
import {playerView} from './player'
import {openingPanel,sideOpenings} from './openings'
import {syncChessOpening} from './chess-opening'
import {bubble} from './ideas'
import {coach,record,migrate,attempt} from './coach'
import {GraduationCap} from 'lucide'
import {lab} from './lab'
import {panel} from './panel'
import {share} from './card'
import {report,stats} from './stats'
import {Share2, Plus, ChevronDown, Undo2, ScanSearch} from 'lucide'
import {position,centerMove} from './motion'
import {guide} from './guide'
import {analyze,stop} from './engine'
import {importReview} from './import-review'
import {Play,Pause} from 'lucide'
import {createElement,Search,ChevronLeft,ChevronRight,ArrowLeft,RotateCw,Star,ThumbsUp,BookOpen,Check,X,ArrowRight,Download,ChartNoAxesCombined,ChevronsLeft,ChevronsRight,RefreshCw} from 'lucide'
const icon=(i,size=21)=>createElement(i,{width:size,height:size,'stroke-width':2.4}).outerHTML
const types={brilliant:['Thiên tài','#21b9aa','!!'],great:['Tuyệt','#77a4ce','!'],best:['Tốt nhất','#86b850',Star],excellent:['Tuyệt vời','#99be61',ThumbsUp],good:['Tốt','#78a77e',Check],book:['Chủ đề sách','#c49873',BookOpen],forced:['Bắt buộc','#8995a5',ArrowRight],inaccuracy:['Không chính xác','#eabb46','?!'],mistake:['Sai lầm','#ff9f53','?'],miss:['Bỏ lỡ','#fa766a',X],blunder:['Sai lầm nghiêm trọng','#f74e40','??']}
const badge=k=>'<i style="background:'+types[k][1]+'">'+(typeof types[k][2]==='string'?types[k][2]:icon(types[k][2],16))+'</i>'
const $=s=>document.querySelector(s),root=$('main'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let item,r,i=0,flip=false,mode='score',hint=false,user=localStorage.user||'',sample,initial,epoch=0,depth=Number(localStorage.depth)||12,avatars={}
const button=(a,c,title='',cl='')=>'<button class="'+cl+'" data-a="'+a+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+c+'</button>'
const name=b=>esc((b?item.black:item.white).username)
const player=b=>b?item.black:item.white
const piece=p=>'<img alt="" src="/pieces/'+p+'.svg">'
const ev=e=>e.kind==='cp'?e.cp/100:e.winner==='w'?20:-20
const fmt=e=>e.kind==='cp'?(e.cp>0?'+':'')+ev(e).toFixed(2):e.moves?(e.winner==='w'?'+':'−')+'M'+e.moves:'Chiếu hết'
const num=m=>m.moveNumber+(m.color==='w'?'. ':'... ')+m.san
function header(review=true){return '<header>'+(review&&statsOrigin?button('backStats',icon(ArrowLeft,20)+' Thống kê','Quay lại thống kê'):'')+button('home','<img alt="" src="/brand/shess-192.png">Shess','Trang chủ','brand')+(review?button('train',icon(GraduationCap,22)+'<span>Luyện tập</span>','Luyện tập','train'):'')+'<form><input aria-label="Username Chess.com" value="'+esc(user)+'" placeholder="Username Chess.com" required pattern="[a-zA-Z0-9_\\-]{1,50}"><button title="Tìm ván" aria-label="Tìm ván">'+icon(Search)+'</button></form></header>'}
function graph(){
 let d=r.scores.map((e,j)=>[j*600/r.moves.length,52-49*Math.tanh(ev(e)/4)])
 return '<svg id="graph" viewBox="0 0 600 104" preserveAspectRatio="none" role="img" aria-label="Diễn biến lợi thế, bấm để xem nước đi"><path fill="#f3f3ef" d="M0 104L'+d.join(' L')+' V104Z"/><path stroke="#92928e" d="M0 52H600"/>'+d.map(([x,y],j)=>{let c=r.moves[j-1];return c&&['brilliant','great','mistake','miss','blunder'].includes(c.cls)?'<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+types[c.cls][1]+'"><title>'+num(c.move)+' · '+types[c.cls][0]+'</title></circle>':''}).join('')+(mode==='play'?'<path stroke="#5ea233" stroke-width="3" style="transform:translateX('+d[hint?i:i+1][0]+'px)" d="M0 0v104"/>':'')+'</svg>'
}
function brilliantLinks(){
 const sides={w:[],b:[]}
 r.moves.forEach(({cls,move},index)=>{
  if(cls!=='brilliant')return
  const label=esc(num(move))
  sides[move.color].push(button('go'+index,label,'Xem nước Thiên tài '+label))
 })
 if(!sides.w.length&&!sides.b.length)return ''
 return '<div class="brilliantLinks"><div>'+sides.w.join('')+'</div><div>'+sides.b.join('')+'</div></div>'
}
function summaryCat(){
 const mine=item[owner==='b'?'black':'white'],other=item[owner==='b'?'white':'black']
 const cls=mine.result==='win'?'summaryWon':other.result==='win'?'summaryLost':'summaryDraw'
 return catMarkup(item,{cls,move:{ply:'summary'}},esc,'','')
}
function summary(){
 const fold=localStorage.fold==='1'
 const compact=new Set(['great','best','mistake','miss','blunder',r.moves.some(x=>x.cls==='brilliant')?'brilliant':'excellent'])

 let src=item.accuracies,score=b=>{let a=src?.[b?'black':'white']??r.accuracy[b?'b':'w'];return a==null?'—':a.toFixed(1).replace('.',',')}
 const openings=sideOpenings(r,item)
 let profile=b=>'<div class="person"><strong title="'+name(b)+'">'+name(b)+'</strong><div class="avatar '+(player(b).result==='win'?'winner':'')+'">'+(avatars[name(b)]?'<img src="'+esc(avatars[name(b)])+'">':piece(b?'bP':'wP'))+'</div>'+player(b).rating+'<small class="sideBook">'+esc(openings[b?'b':'w'])+'</small></div>'
 return '<div class="scoreTitle">'+bookmark(item,button,icon)+'<h1>'+esc(reviewTitle(item))+'</h1>'+button('lab',icon(ScanSearch,24),'Phân tích thế cờ')+'</div>'+summaryCat()+graph()+'<div class="line"><b>Người chơi</b>'+profile(false)+profile(true)+'</div><div class="line"><b>Độ chính xác</b><em>'+score(false)+'</em><em>'+score(true)+'</em></div><section class="'+(fold?'folded':'')+'">'+Object.entries(types).map(([k,[label,col]])=>{
 let count=c=>r.moves.filter(x=>x.cls===k&&x.move.color===c).length
 return button('type'+k,'<b>'+label+'</b><span style="color:'+col+'">'+count('w')+'</span>'+badge(k)+'<span style="color:'+col+'">'+count('b')+'</span>',count('w')+count('b')?'Xem nước '+label:'Không có nước '+label,'line stat'+(!compact.has(k)?' minor':'')+(count('w')+count('b')?'':' empty'))+(k==='brilliant'?brilliantLinks():'')
 }).join('')+'<button class="fold" data-a="fold" aria-expanded="'+!fold+'" aria-label="'+(fold?'Mở rộng':'Thu gọn')+'">'+icon(ChevronDown,27)+'</button></section>'+report(item,r,badge)+openingPanel(r,esc,item)+'<div class="pair">'+button('share',icon(Share2,18)+'Chia sẻ')+button('find',icon(Plus,18)+'Ván cờ mới')+'</div>'+button('start','Xem lại','','green')+'<footer>'+button('redo',icon(RefreshCw,16)+' Phân tích lại')+button('save',icon(Download,16)+' Xuất kết quả')+'</footer>'+guide(types,badge)
}
function meter(){
 const fraction=.5+.46*Math.tanh(ev(r.scores[hint?i:i+1])/5)
 return 'scaleY('+fraction+')'
}
function board(){
 const openings=sideOpenings(r,item)
 const bar=b=>'<div class="bar">'+(avatars[name(b)]?'<img src="'+esc(avatars[name(b)])+'">':piece(b?'bK':'wK'))+'<span><b>'+name(b)+'</b> '+player(b).rating+'<small class="sideBook">'+esc(openings[b?'b':'w'])+'</small></span><strong>'+(player(b).result==='win'?'1':player(!b).result==='win'?'0':player(b).result==='unknown'?'—':'½')+'</strong></div>'
 const squares=Array.from({length:64},(_,j)=>{
  const n=flip?63-j:j,sq='abcdefgh'[n%8]+(8-(n>>3))
  return '<div data-sq="'+sq+'" class="sq '+((n+(n>>3))%2?'dark':'')+'">'+(j%8?'':'<sup>'+sq[1]+'</sup>')+(j<56?'':'<sub>'+sq[0]+'</sub>')+'</div>'
 }).join('')
 return '<article>'+bar(!flip)+'<div class="field"><div class="meter'+(flip?' flipped':'')+'"><div style="transform:'+meter()+'"></div></div><div class="board">'+squares+'<div class="men"></div></div></div>'+bar(flip)+'<div class="under">'+button('flip',icon(RotateCw),'Đảo bàn cờ')+'<span aria-hidden="true"></span>'+button('prev',icon(ChevronLeft),'Nước trước')+button('next',icon(ChevronRight),'Nước sau')+'</div></article>'
}
function paint(delta,instant=false){
 const board=$('.board'),{move:m,cls,bestUci}=r.moves[i]
 const [a,b]=hint&&bestUci?[bestUci.slice(0,2),bestUci.slice(2,4)]:[m.from,m.to]
 const mate=position(board,r.moves,i+(hint?0:1),flip,delta,instant)
 board.querySelectorAll('.marked').forEach(el=>el.classList.remove('marked'))
 board.querySelectorAll('.arrow,.sq i,.brilliantPop').forEach(el=>el.remove())
 for(const sq of [a,b]){
  const cell=board.querySelector('[data-sq="'+sq+'"]')
  cell.style.setProperty('--tint',hint?'#a6dd48':types[cls][1])
  cell.classList.add('marked')
  if(sq===b&&!hint&&!mate){
   cell.insertAdjacentHTML('beforeend',badge(cls))
   if(cls==='brilliant'&&mode==='play'&&delta&&!instant)celebrate(board,cell,timer?1400/rate:1400)
  }
 }
 if(hint&&bestUci)board.insertAdjacentHTML('beforeend',arrow(a,b))
 const take=r.moves[i].sacrifice?.acceptance?.[0]||r.moves[i].sacrifice?.drawLine?.[0]
 if(!hint&&mode==='play'&&cls==='brilliant'&&take)board.insertAdjacentHTML('beforeend',arrow(take.slice(0,2),take.slice(2,4)).replace('#19723d','#ed9d14'))
 $('.meter div').style.transform=meter()
}

function arrow(a,b){
 const xy=s=>{let x=s.charCodeAt(0)-96.5,y=8.5-Number(s[1]);return flip?[8-x,8-y]:[x,y]}
 let [x,y]=xy(a),[u,v]=xy(b),ang=Math.atan2(v-y,u-x)
 return '<svg class="arrow" viewBox="0 0 8 8"><g fill="#19723d" transform="translate('+x+' '+y+') rotate('+ang*180/Math.PI+')"><path d="M0 -.09 H'+(Math.hypot(v-y,u-x)-.35)+' v-.19 l.45 .28 -.45 .28 v-.19 H0Z"/></g></svg>'
}
function play(){
 const {move:m,cls,bestSan}=r.moves[i]
 const enabled=localStorage.catEnabled!=='0'
 const heading=badge(hint?'best':cls)+'<b>'+(hint?'Tốt nhất · '+bestSan:num(m)+' · '+types[cls][0])+'</b><strong>'+fmt(r.scores[hint?i:i+1])+'</strong>'
 return '<div class="tools">'+button('score',icon(ArrowLeft)+' Bảng điểm')+button('coach',icon(GraduationCap,18)+' Vì sao?')+bookmark(item,button,icon)+button('flip',icon(RotateCw),'Đảo bàn cờ')+button('catSettings','⚙','Cài đặt nhận xét')+'</div>'+catMarkup(item,r.moves[i],esc,heading,bubble(r,i,hint))
}
function controls(){
 return '<div class="track">'+r.moves.map(({move,cls},j)=>button('go'+j,(move.color==='w'?move.moveNumber+'. ':'')+move.san+badge(cls),'',i===j?'active':'')).join('')+'</div><div class="nav">'+button('first',icon(ChevronsLeft),'Về đầu')+button('prev',icon(ChevronLeft),'Lùi')+button('auto',icon(Play),'Tự phát')+button('next',icon(ChevronRight),'Tiến')+button('last',icon(ChevronsRight),'Về cuối')+button('speed',rate+'×','Tốc độ phát')+'</div><footer>'+button('hint',icon(Star)+(hint?'Nước đã đi':'Tốt nhất'))+button('continue',i===r.moves.length-1?'Tổng kết':'Tiếp tục','','green')+'</footer><div class="pair">'+button('lab',icon(ScanSearch,18)+'Phân tích')+button('retry',icon(Undo2,18)+'Thử lại')+button('show','Hiển thị')+'</div>'
}
function draw(){
 const changed=syncChessOpening(item,r)
 // The stored review can be deeper than this view. Update only its metadata.
 try{
  const last=JSON.parse(localStorage.last||'null')
  if(last?.[0]?.url===item.url){
   const cached=JSON.parse(localStorage.getItem(last[1])||'null')
   if(cached&&syncChessOpening(item,cached))localStorage.setItem(last[1],JSON.stringify(cached))
  }
 }catch{}
 if(changed)void record(item,r,true)
 root.innerHTML=header()+'<div class="layout '+mode+'">'+board()+'<aside>'+(mode==='score'?summary():play()+graph()+controls())+'</aside></div>'
 paint()
 animateCat()
 let el=$('.active');if(el)centerMove(el,false)
}
function go(j,showHint=false,instant=false){
 const prev=i-(hint?1:0),target=Math.min(r.moves.length-1,Math.max(0,j))
 const original=i
 i=target;hint=showHint
 if(mode!=='play'||!$('.play')){mode='play';hint=true;draw();window.scrollTo(0,0);go(i,false,instant);return}
 const current=i-(hint?1:0),delta=current-prev
 const next=document.createElement('template')
 paint(delta,instant)
 const track=$('.track')
 track.children[original].classList.remove('active')
 track.children[i].classList.add('active')
 $('#graph path:last-child').style.transform='translateX('+(current+1)*600/r.moves.length+'px)'
 next.innerHTML=play()
 $('.reviewComment').replaceWith(next.content.querySelector('.reviewComment'))
 animateCat()
 $('[data-a=hint]').lastChild.textContent=hint?'Nước đã đi':'Tốt nhất'
 $('[data-a=continue]').textContent=i===r.moves.length-1?'Tổng kết':'Tiếp tục'
 centerMove(track.children[i],!instant&&Math.abs(delta)<=2)
}

let owner
function profileSide(x){return x.black.username.toLowerCase()===user.toLowerCase()?'b':'w'}
function home(){
 statsOrigin=null
 epoch++;stop();playback(false)
 menu({root,esc,icon,button,item,r,demo:r===initial})
 shelf($('.library'),esc,button,icon,({item:x,r:value,flip:side,owner:stored},moment)=>{
  const player=stored||profileSide(x)
  if(value.gradingVersion!==gradingVersion&&x.url!==sample.url&&x.pgn)return run(x,false,player)
  owner=player;item=x;r=value.gradingVersion==null&&x.url===sample.url?initial:value;flip=side;i=0;hint=false;mode='score'
  if(moment===null)draw()
  else go(moment)
  profiles();scrollTo(0,0)
 })
 const host=document.createElement('div');host.className='favorites';$('.home').append(host)
 favorites(host,{esc,stats:openStats})
 scrollTo(0,0)
}
let statsOrigin
function openStats(name=user,favorite=false,resume){
 showStats(name,{esc,badge,types,favorite,get,icon,resume,open:(g,moment,side,snapshot)=>{
  playback(false)
  statsOrigin=snapshot
  item=g.item;r=g.r;owner=side;flip=side==='b';i=moment;hint=false;mode='score';go(moment);profiles();scrollTo(0,0)
 }})
}
async function get(url,{signal}={}){
 let res=await fetch(location.hostname==='vanco.local'&&url.startsWith('/pub/')?'https://api.vanco.local'+url:url,{signal})
 if(!res.ok)throw Error(res.status===404?'Không tìm thấy người chơi. Kiểm tra lại username.':'Không tải được dữ liệu Chess.com. Kiểm tra mạng rồi thử lại.')
 const data=await res.json();if(data.error)throw Error(data.error);return data
}
function find(){
 statsOrigin=null
 epoch++
 root.innerHTML=header(false)+'<div class="playerView"></div>'
 playerView({box:$('.playerView'),user,get,esc,icon,button,avatars,migrate,run,depth})
}
const depths=[[10,'Nhanh'],[12,'Tiêu chuẩn'],[14,'Kỹ'],[18,'Chuyên sâu']]
function cachedReview(key){
 try{
  const value=JSON.parse(localStorage.getItem(key))
  if(value?.moves?.length&&value.gradingVersion===gradingVersion)return value
 }catch{}
}
function run(x,force=false,player=profileSide(x)){
 const dlg=panel(force?'Phân tích lại':'Chọn độ sâu phân tích')
 dlg.classList.add('depthPicker')
 const heading=dlg.querySelector('h2'),box=dlg.querySelector('.content')
 heading.id='reviewHeading'
 dlg.setAttribute('aria-labelledby',heading.id)
 const names='<p class="matchTitle">'+esc(x.white.username)+' · '+esc(x.black.username)+'</p>'
 const options=depths.map(([n,label])=>{
  const key='review:'+x.url+':'+n
  const cached=cachedReview(key)
  return {n,key,cached,label}
 })
 box.innerHTML=names+'<div class="depthOptions">'+options.map(({n,cached,label})=>
  button('level'+n,'<b>'+n+'</b><span>'+label+'<small>Kiểm tra sâu đến '+(n+4)+'</small></span>'+
   (cached?'<strong>'+(force?'Đã lưu':'Mở bản lưu')+'</strong>':'')+icon(ChevronRight,18))
 ).join('')+'</div><p class="depthNote">'+(force?'Máy sẽ tính lại ở mức bạn chọn.':'Mức càng cao, máy càng cần nhiều thời gian.')+'</p>'
 dlg.querySelector('[data-a=level'+depth+']')?.focus({preventScroll:true})
 box.onclick=ev=>{
  const action=ev.target.closest('button')?.dataset.a
  const option=options.find(o=>action==='level'+o.n)
  // A double-click on a game can land on the new picker on its second click.
  if(!option||ev.detail>1)return
  depth=option.n
  try{localStorage.depth=depth}catch{}
  startReview(x,option.key,force?null:option.cached,dlg,box,heading,names,player)
 }
}
async function startReview(x,key,value,dlg,box,heading,names,player){
 const token=++epoch
 dlg.classList.replace('depthPicker','reviewWork')
 dlg.setAttribute('closedby','none')
 heading.textContent='Đang phân tích · Mức '+depth
 const close=dlg.querySelector('.sheethead button')
 close.style.display='none'
 box.innerHTML=names+'<progress aria-label="Tiến độ phân tích" max="100" value="0"></progress><p id="state">Đang khởi động Stockfish…</p><div class="stopReview"></div>'
 const controls=box.querySelector('.stopReview')
 function confirmStop(asking){
  controls.innerHTML=asking?'<p>Hủy phân tích ván này?</p>'+button('stopReview','Hủy phân tích')+button('keep','Tiếp tục'):button('cancel','Hủy phân tích')
  controls.querySelector('[data-a=keep],[data-a=cancel]').focus({preventScroll:true})
 }
 confirmStop(false)
 dlg.oncancel=ev=>{ev.preventDefault();confirmStop(!controls.querySelector('[data-a=keep]'))}
 box.onclick=ev=>{
  const action=ev.target.closest('button')?.dataset.a
  if(action==='cancel'||action==='keep')confirmStop(action==='cancel')
  if(action==='stopReview'){epoch++;stop();dlg.close()}
 }
 try{
 if(!value)value=await analyze(x,depth,p=>{if(token===epoch){box.querySelector('progress').value=p.share*100;box.querySelector('#state').textContent=p.checkingOffers?'Đang kiểm tra các đòn thí quân…':p.analysed+' / '+p.total+' thế cờ · Đã kiểm tra sâu '+p.verified+' thế'}})
 if(token!==epoch)return
 if(!value.moves.length)throw Error('Ván này chưa có nước đi.')
 try{localStorage.setItem(key,JSON.stringify(value));localStorage.last=JSON.stringify([x,key,player])}catch{}
 record(x,value)
 await keepGame(x,value,player==='b',player)
 if(token!==epoch)return
 owner=player;item=x;r=value;i=0;flip=owner==='b';mode='score';hint=false;draw();profiles()
 dlg.close();scrollTo(0,0)
 }catch(e){
  if(token!==epoch)return
  dlg.classList.remove('reviewWork');dlg.removeAttribute('closedby');dlg.oncancel=null;close.style.display=''
  heading.textContent='Không thể phân tích'
  box.innerHTML='<p>'+esc(e.message)+'</p>'+button('retryAnalysis','Thử lại')
  box.onclick=ev=>{if(ev.target.closest('button')){dlg.close();run(x,true,player)}}
  close.focus()
 }
}
async function profiles(){
 const x=item
 if(x.rules==='imported')return
 for(const [j,p] of [x.white,x.black].entries())try{
  const profile=await get('/pub/player/'+p.username.toLowerCase())
  let src=profile.avatar
  if(!src&&profile.player_id){
   const cached=await get('/avatars/'+profile.player_id+'.json').catch(()=>null)
   if(cached&&cached.until>Date.now())src=cached.avatar
  }
  if(!src)continue
  const url=new URL(src)
  if(url.protocol!=='https:'||!['images.chesscomfiles.com','images.chess.com','www.chess.com'].includes(url.hostname))continue
  const img=new Image();img.crossOrigin='anonymous';img.src=url.href
  await img.decode()
  avatars[p.username]=url.href
  if(item===x){
   document.querySelectorAll('.avatar')[j]?.replaceChildren(img)
   document.querySelectorAll('.bar')[(flip?j:1-j)]?.querySelector('img')?.replaceWith(img.cloneNode())
  }
 }catch{}
}
function save(){
 const data=JSON.stringify({game:item,analysis:r,statistics:stats(item,r)},null,2)
 if(window.VanCo){window.VanCo.save(data);return}
 const a=document.createElement('a');a.download=item.white.username+'-'+item.black.username+'.json';a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
const speeds=[0.5,1,1.5,2,2.5,3,3.5,4,4.5,5]
let timer=0,rate=1
function playback(on){
 clearTimeout(timer);timer=0
 const btn=$('[data-a=auto]')
 if(!btn)return
 $('.play').classList.toggle('quickPlayback',on&&rate>=3)
 if(on){
  if(i===r.moves.length-1)go(0)
  timer=setTimeout(()=>{go(i+1);playback(i<r.moves.length-1)},1400/rate)
 }
 btn.innerHTML=icon(on?Pause:Play)
 btn.title=on?'Tạm dừng':'Tự phát'
 btn.setAttribute('aria-label',btn.title)
 btn.classList.toggle('running',on)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)playback(false)})
let touch
root.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&e.target.closest('.play .board')&&e.pointerType!=='mouse')touch={x:e.clientX,y:e.clientY,id:e.pointerId}
})
root.addEventListener('pointercancel',()=>touch=null)
root.addEventListener('pointerup',e=>{
 if(!touch||touch.id!==e.pointerId)return
 const dx=e.clientX-touch.x,dy=e.clientY-touch.y
 touch=null
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){
  playback(false);go(i-Math.sign(dx))
 }
})

root.onsubmit=e=>{playback(false);e.preventDefault();epoch++;stop();user=$('input').value.trim();localStorage.user=user;find()}
root.onclick=e=>{
 const a=e.target.closest('button')?.dataset.a
 if(a==='auto')return playback(!timer)
 if(a==='speed'){
  rate=speeds[(speeds.indexOf(rate)+1)%speeds.length]
  $('[data-a=speed]').textContent=rate+'×'
  if(timer)playback(true)
  return
 }
 if(timer&&(a||e.target.closest('#graph')))playback(false)
 if(e.target.closest('#graph'))return go(Math.round((e.clientX-$('#graph').getBoundingClientRect().left)/$('#graph').clientWidth*r.moves.length)-1)
 if(!a)return
 if(a==='catSettings')return catSettings(item,r.moves[i],draw)
 if(a==='catToggle'){localStorage.catEnabled=localStorage.catEnabled==='0'?'1':'0';draw();return}
 if(a==='catEdit'||a==='catShuffle'||a==='catReplay')return catAction(item,r.moves[i],a,draw)
 if(a==='bookmark')return editBookmark(e.target.closest('button'),item,r,flip,owner,button,icon)
 if(a==='backStats'&&statsOrigin)return openStats(statsOrigin.name,false,statsOrigin)
 if(a==='scanStats')return openStats()
 if(a==='home')return home()
 if(a.startsWith('recent')){
  const p=recent()[Number(a.slice(6))]
  if(p){user=p.name;localStorage.user=user;find()}
  return
 }
 if(a.startsWith('forget')){
  const list=recent();list.splice(Number(a.slice(6)),1)
  localStorage.recentPlayers=JSON.stringify(list);return home()
 }
 if(a==='resume'){
  if(r!==initial&&r.gradingVersion!==gradingVersion&&item.pgn)return run(item,false,owner)
  mode='score';hint=false;draw();profiles();scrollTo(0,0);return
 }
 if(a==='coach'||a==='train')return coach({item,r,i,user,fmt,types,badge,esc,go,overview:a==='train'})
 if(a==='fold'){
  const folded=$('.score section').classList.toggle('folded')
  localStorage.fold=folded?'1':'0'
  $('.fold').setAttribute('aria-expanded',String(!folded))
  $('.fold').setAttribute('aria-label',folded?'Mở rộng':'Thu gọn')
  return
 }
 if(a==='share')return share(item,r,types,avatars,{flip,rate,speeds,fmt,num,owner})
 if(['retry','show','lab'].includes(a)){
   return lab({item,r,ply:mode==='score'?0:a==='retry'||(hint&&a!=='show')?i:i+1,flip,depth,fmt,practice:a==='retry',onAttempt:ok=>attempt(item,r.moves[i],ok),explain:a==='show'})
 }
 if(a.startsWith('go'))return go(+a.slice(2))
 if(a.startsWith('type')){let j=r.moves.findIndex(m=>m.cls===a.slice(4));if(j>=0)go(j);return}
 const score=()=>{epoch++;stop();mode='score';hint=false;draw()}
 const actions={score,find:()=>{epoch++;stop();find()},redo:()=>run(item,true,owner),save,start:()=>go(0),prev:()=>go(i-1),next:()=>go(i+1),first:()=>go(0),last:()=>go(r.moves.length-1),continue:()=>i===r.moves.length-1?score():go(i+1),hint:()=>go(i,!hint),flip:()=>{flip=!flip;draw()}}
 actions[a]?.()
}
document.onkeydown=e=>{if(document.querySelector('dialog[open]')||!$('.layout')||e.target.matches('input'))return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(timer)playback(false);go(i+(e.key==='ArrowLeft'?-1:1),false,e.repeat)}}
async function boot(){
 await loadLibrary()
 await initScan(get,openStats)
 sample=await get('/sample.json');initial=await get('/review.json')
 item=sample;r=initial
 try{
  const last=JSON.parse(localStorage.last||'null')
  if(last){
   const value=JSON.parse(localStorage.getItem(last[1]))
   if(value?.moves?.length&&last[0]?.white&&last[0]?.black){
    item=last[0];r=value;owner=last[2];record(item,r,true)
   }
  }
 }catch{}
 owner??=profileSide(item)
 i=0;flip=owner==='b'
 home()
 if(new URLSearchParams(location.hash.slice(1)).has('pgn')){
  try{
   const game=await importReview(location.hash)
   history.replaceState(history.state,'',location.pathname+location.search)
   run(game.item,false,game.side)
  }catch(error){panel('Không thể nhập ván đấu').querySelector('.content').textContent=error.message}
 }
}
boot().catch(e=>root.textContent=e.message)









window.vanBack=()=>{
 const dlg=[...document.querySelectorAll('dialog[open]')].at(-1)
 if(dlg){if(dlg.statsBack?.())return true;if(dlg.classList.contains('reviewWork'))dlg.dispatchEvent(new Event('cancel',{cancelable:true}));else dlg.close();return true}
 if($('.home'))return false
 const back=$('[data-a=backStats]')||$('.archive [data-a=profile]')||$('.play [data-a=score]')
 if(back)back.click();else home()
 return true
}
document.addEventListener('keydown',e=>{
 if(e.repeat&&e.key==='Enter'&&document.querySelector('.depthPicker[open],.reviewWork[open]')){
  e.preventDefault();return
 }
 if(e.key==='Escape'||e.altKey&&e.key==='ArrowLeft'){
  const dlg=document.querySelector('dialog[open]')
  if(dlg&&!dlg.classList.contains('reviewWork'))return
  // Repeated native Escape can trigger a non-cancelable dialog dismissal.
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)window.vanBack()
 }
},true)
