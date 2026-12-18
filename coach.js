import {phase as phaseOf} from './stats'
import {panel} from './panel'
import {lab} from './lab'
import {brief,describe,idea,glossary,line,bubble} from './ideas'
import {getBrowserEngine} from './upstream/src/lib/engine/browser'
import {gradingVersion} from './sacrifice'
import {syncChessOpening} from './chess-opening'
import {mateTechniqueLoss} from './upstream/src/lib/review/accuracy'
const errors=['blunder','miss','mistake','inaccuracy']
let db,failed=false
function store(){
 return db??=new Promise((resolve,reject)=>{
  const req=indexedDB.open('van-co-coach',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('games',{keyPath:'item.url'})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>resolve(req.result)
 })
}
export async function record(item,r,onlyNew=false){
 if(!item.url||!r?.moves?.length)return
 syncChessOpening(item,r)
 try{
  const conn=await store(),tx=conn.transaction('games','readwrite'),s=tx.objectStore('games')
  const completed=new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error)})
  const game={item:{url:item.url,pgn:item.pgn,white:item.white,black:item.black,end_time:item.end_time,time_class:item.time_class,rules:item.rules,eco:item.eco},r}
  let changed=false,savedGame=game
  const q=s.get(item.url)
  q.onsuccess=()=>{
   const old=q.result?.r
   if(!old||old.gradingVersion!==gradingVersion&&r.gradingVersion===gradingVersion||
     old.gradingVersion===r.gradingVersion&&(r.depth>(old.depth||0)||!onlyNew&&r.depth===old.depth)){
    s.put(game);changed=true
   }else if(syncChessOpening(item,old)){
    savedGame={...q.result,r:old}
    savedGame.item={...savedGame.item,eco:item.eco||savedGame.item.eco}
    s.put(savedGame);changed=true
   }
  }
  await completed
  if(changed)dispatchEvent(new CustomEvent('vanco-reviewed',{detail:savedGame}))
  return true
 }catch{failed=true;return false}
}
export function migrate(items){
 for(const item of items)for(const d of [18,14,12,10]){
  try{const r=JSON.parse(localStorage.getItem('review:'+item.url+':'+d))
  if(r?.gradingVersion===gradingVersion){record(item,r,true);break}}catch{}
 }
}
export async function history(){
 try{
  const conn=await store()
  return await new Promise((resolve,reject)=>{
   const q=conn.transaction('games').objectStore('games').getAll()
   q.onerror=()=>reject(q.error)
   q.onsuccess=()=>resolve(q.result)
  })
 }catch{failed=true;return []}
}
const side=(x,user)=>x.white.username.toLowerCase()===user.toLowerCase()?'w':x.black.username.toLowerCase()===user.toLowerCase()?'b':null
const key=(x,e)=>'practice:'+x.url+':'+e.move.ply+':'+e.bestUci
function progress(x,e){try{return JSON.parse(localStorage.getItem(key(x,e)))||{}}catch{return {}}}
export function attempt(x,e,ok){
 const old=progress(x,e)
 try{localStorage.setItem(key(x,e),JSON.stringify({solved:ok,tries:(old.tries||0)+1}))}catch{failed=true}
}
const label=m=>m.moveNumber+(m.color==='w'?'. ':'… ')+m.san
function basis(e,fmt){
 if(!Number.isFinite(e.loss))return ''
 const reason={
  defense:'Nước này giữ được thế trận khi cách đỡ khác yếu hơn rõ rệt.',
  conversion:'Bạn đã tận dụng sai lầm vừa rồi để giành ưu thế.',
  only:'Phương án mạnh thứ hai kém hơn rõ rệt.',
  counterattack:'Bạn để đối thủ bắt quân để phản công và lấy một quân có giá trị cao hơn.',
  finish:'Đối thủ vừa mở ra cơ hội chiếu hết và bạn đã tận dụng ngay.'
 }[e.highlight]
 const alternative=e.alternative&&e.alternativeEval&&e.highlight!=='finish'
  ?' Nếu đi '+line(e.move.fenBefore,[e.alternative])+' thì máy đánh giá '+fmt(e.alternativeEval)+'.':''
 const note=e.cls==='brilliant'&&e.sacrifice?.trap?'Đối thủ có thể từ chối quân thí. Nhận quân khiến họ bất lợi hơn.':
  e.cls==='forced'?'Chỉ có một nước hợp lệ, nên nước này được loại khỏi điểm trung bình.':
  e.bestUci===e.move.uci?'Nước đi trùng lựa chọn đầu của máy, nên bạn không bị trừ điểm khi máy tính lại.':
  'Máy tính theo bên vừa đi và xét cách đáp mạnh nhất của đối thủ.'
 const loss=(100*e.loss).toFixed(1).replace('.',',')
 return (reason?'<p>'+reason+alternative+'</p>':'')+
  '<details><summary>Cơ sở đánh giá</summary><p>'+note+'</p>'+
  (e.cls==='forced'?'':'<p>Điểm kỳ vọng giảm '+loss+' trên 100 · Độ sâu đạt được '+e.depth+'</p>')+
  (mateTechniqueLoss(e)>0?'<p>Điểm kỹ thuật ép bí giảm '+(mateTechniqueLoss(e)*100).toFixed(1).replace('.',',')+' trên 100 vì kéo dài hoặc bỏ đường ép bí. Được tính riêng khi xác suất thắng đã bão hòa.</p>':'')+
  (e.uncertain?'<small>Hai lần tính còn chênh lệch đáng kể. Có thể kiểm tra lại ở mức sâu hơn.</small>':'')+'</details>'
}
export function coach({item,r,i,user,fmt,types,badge,esc,go,overview}){
 const dlg=panel(overview?'Luyện tập':'Giải thích nước đi'),body=dlg.querySelector('.content')
 body.classList.add('tutor')
 const who=side(item,user)==='b'?item.black.username:item.white.username
 const btn=(id,text)=>'<button data-study="'+id+'">'+text+'</button>'
 body.innerHTML=(overview?'<nav>'+btn('drills','Luyện lỗi sai')+btn('guide','Chiến thuật')+'</nav>':'')+'<article></article>'
 const box=body.querySelector('article')
 let games=[],tasks=[],tab='',job,serial=0,filter='all'
 const cancel=()=>{serial++;job?.cancel();job=null}
 dlg.addEventListener('close',cancel)
 function open(view){
  cancel();tab=view;dlg.scrollTop=0
  for(const b of body.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.dataset.study===view)
  if(view==='move')move()
  if(view==='drills')drills()
  if(view==='guide')guide()
 }
 function move(){
  const e=r.moves[i],m=e.move,top=!m.isMate&&e.cls!=='brilliant'&&e.bestUci&&e.bestUci!==m.uci
  const before=fmt(r.scores[i]),after=fmt(r.scores[i+1])
  const reason={mate:'Bạn đã bỏ qua một chuỗi chiếu hết.',material:'Bạn bỏ lỡ cơ hội giành thêm vật chất.',win:'Bạn bỏ lỡ cơ hội giành ưu thế thắng.',error:'Đối thủ vừa đi sai nhưng bạn chưa tận dụng được.'}[e.missed?.kind]
  box.innerHTML='<header>'+badge(e.cls)+'<b>'+label(m)+' · '+types[e.cls][0]+'</b></header>'+
   '<div class="impact">'+before+' → '+after+'</div><h3>Lý do và phương án tốt hơn</h3>'+bubble(r,i,false)+
   (reason?'<p>'+reason+'</p>':'')+basis(e,fmt)+
   (e.sacrifice?.drawLine?'<h3>Thí quân cứu hòa</h3><p>'+idea(e).why+'</p>':e.promotionProof?'<h3>Vì sao không phong hậu?</h3><p>'+idea(e).why+' Điểm nếu phong hậu là '+fmt(e.promotionProof.eval)+'.</p>':e.sacrifice?.acceptance?'<h3>Vì sao là nước thiên tài?</h3><p>'+idea(e,false).why+' '+(e.bestUci===m.uci?'Đây cũng là lựa chọn đầu tiên của máy.':'Máy ưu tiên '+e.bestSan+', nhưng '+m.san+' vẫn có đủ bù đắp cho quân thí.')+'</p>':e.cls==='brilliant'?'<h3>Vì sao là nước thiên tài?</h3><p>Máy chọn chính nước thí quân này. '+(e.quietLine?'Nếu giữ quân bằng '+line(m.fenBefore,e.quietLine.pv)+' thì điểm chỉ còn '+fmt(e.quietLine.eval)+', kém hơn cho bên đi.':'Trong các phương án được xét, máy không tìm được nước giữ quân hiệu quả tương đương.')+'</p>':'')+
   (top?'<h3>Vì sao nên đi '+e.bestSan+'?</h3><p>'+idea(e,true).why+'</p>':'')+
   '<div class="lines" aria-live="polite"></div><div class="actions">'+btn('test','Thử lại')+btn('explore','Thử biến khác')+'</div>'
  const lines=box.querySelector('.lines'),id=serial
  async function show(title,f,pv,required){
   if(!pv?.length){
    lines.insertAdjacentHTML('beforeend','<small>Đang tính biến…</small>')
    try{
     job=getBrowserEngine().analyze({fen:f,depth:Math.min(14,r.depth),multipv:1})
     pv=(await job.promise).lines[0]?.pv
    }catch{}finally{if(id===serial)lines.lastElementChild?.remove()}
   }
   if(id!==serial)return
   if(!pv?.length){lines.insertAdjacentHTML('beforeend','<small>Chưa có biến để minh họa.</small>');return}
   const path=required&&pv[0]!==required?[required]:pv.slice(0,6)
   lines.insertAdjacentHTML('beforeend','<h3>'+title+'</h3><div class="variation">'+line(f,path)+'</div><p>'+describe(f,path)+'</p>')
  }
  show('Đối thủ có thể đáp lại thế nào?',m.fenAfter,e.replyPV)
  if(e.promotionProof)show('Nếu phong hậu',m.fenBefore,e.promotionProof.pv)
  if(e.sacrifice?.drawLine)show('Nếu nhận quân thí',m.fenAfter,e.sacrifice.drawLine)
  if(e.sacrifice?.acceptance)show('Nếu đối thủ nhận quân thí',m.fenAfter,e.sacrifice.acceptance)
  if(e.quietLine?.pv?.length)show('Nếu giữ quân thay vì thí',m.fenBefore,e.quietLine.pv)
  if(top)show('Phương án đề xuất',m.fenBefore,e.bestPV,e.bestUci)
 }
 function guide(){
  box.innerHTML='<p>Chọn một ví dụ để thử tìm đòn chiến thuật trên bàn cờ.</p>'+Object.entries(glossary).map(([title,text],j)=>{
   const hits=r.moves.flatMap((e,k)=>idea(e).motifs.some(t=>t[0]===title)?[btn('jump'+k,label(e.move))]:[])
   return '<h3>'+title+'</h3><p>'+text+'</p><div class="actions">'+btn('demo'+j,'Bài mẫu')+hits.join('')+'</div>'
  }).join('')+'<small>Các nước được liệt kê tạo thế tấn công mới trong ván này. Hình thế chiến thuật chưa đảm bảo thắng quân.</small>'
 }
 function drills(){
  tasks=[]
  const all=games.filter(g=>side(g.item,who))
  const counts=errors.map(()=>0),phase=[0,0,0]
  for(const g of all)g.r.moves.forEach((e,k)=>{
   const n=errors.indexOf(e.cls)
   if(n<0||e.move.color!==side(g.item,who))return
   counts[n]++
   phase[phaseOf(e)]++
   if(e.bestUci&&e.bestUci!==e.move.uci)tasks.push({...g,k,e,...progress(g.item,e)})
  })
  tasks.sort((a,b)=>Number(!!a.solved)-Number(!!b.solved)||errors.indexOf(a.e.cls)-errors.indexOf(b.e.cls)||(b.item.end_time||0)-(a.item.end_time||0))
  const solved=tasks.filter(t=>t.solved).length,weak=phase.indexOf(Math.max(...phase))
  box.innerHTML='<h3>'+esc(who)+' · '+all.length+' ván đã phân tích</h3>'+
   (all.some(g=>g.r.gradingVersion&&g.r.gradingVersion!==gradingVersion)?'<small>Có ván đã chấm bằng bản cũ. Mở lại ván để cập nhật.</small>':'')+
   (failed?'<p>Không lưu được một phần lịch sử. Kiểm tra dung lượng thiết bị.</p>':'')+
   '<div class="counts">'+errors.map((k,n)=>btn(k,badge(k)+types[k][0]+' <b>'+counts[n]+'</b>')).join('')+'</div>'+
   (tasks.length?'<p>Khai cuộc '+phase[0]+' · Trung cuộc '+phase[1]+' · Tàn cuộc '+phase[2]+'</p><p>'+['Trước khi phát triển quân, kiểm tra các ô trung tâm và đường chiếu vào vua.','Trước mỗi nước trung cuộc, tìm nước chiếu, bắt quân và đe dọa của cả hai bên.','Ở tàn cuộc, đếm số bước đến ô phong cấp và kiểm tra vị trí hai vua.'][weak]+'</p>':'')+
   '<h3>Đã giải '+solved+' / '+tasks.length+'</h3><progress max="'+(tasks.length||1)+'" value="'+solved+'"></progress>'+
   (filter!=='all'?btn('all','Xem tất cả'):'')+
   tasks.map((t,n)=>filter==='all'||filter===t.e.cls?btn('task'+n,badge(t.e.cls)+'<span>Gặp '+esc(t.e.move.color==='w'?t.item.black.username:t.item.white.username)+' · Nước '+t.e.move.moveNumber+'<small>'+types[t.e.cls][0]+(t.tries?' · '+t.tries+' lần thử':'')+'</small></span><b>'+(t.solved?'Ôn lại':'Luyện')+'</b>'):'').join('')+
   (!tasks.length?'<p>Chưa có lỗi phù hợp. Phân tích thêm ván của bạn để tạo bài tập.</p>':'')+
   '<small>Lưu trên thiết bị này. Mỗi ván tính một lần. Đã giải khi tự tìm đúng lựa chọn đầu của máy trước khi xem đáp án.</small>'
  for(const b of box.querySelectorAll('.counts button')){b.disabled=!counts[errors.indexOf(b.dataset.study)];b.setAttribute('aria-pressed',b.dataset.study===filter)}
 }
 function practice(t){
  const {item,r,k}=t
  const d=lab({r,item,ply:k,depth:r.depth,flip:r.moves[k].move.color==='b',fmt,practice:true,onAttempt:ok=>attempt(item,r.moves[k],ok)})
  d.addEventListener('close',()=>{if(tab==='drills')drills()})
 }
 body.onclick=ev=>{
  const a=ev.target.closest('button')?.dataset.study
  if(!a)return
  if(['move','drills','guide'].includes(a))return open(a)
  if(errors.includes(a)||a==='all'){filter=a;return drills()}
  if(a.startsWith('task'))return practice(tasks[+a.slice(4)])
  if(a==='test')return practice({item,r,k:i})
  if(a==='explore')return lab({item,r,ply:i,depth:r.depth,flip:r.moves[i].move.color==='b',fmt})
  if(a.startsWith('jump')){dlg.close();go(+a.slice(4));return}
  if(a.startsWith('demo')){
   const [fen,u,san]=[
    ['4k3/8/2n5/8/8/8/8/5BK1 w - - 0 1','f1b5','Bb5'],
    ['4q3/8/8/4k3/8/8/7K/R7 w - - 0 1','a1e1','Re1+'],
    ['r3k3/8/8/1N6/8/8/8/6K1 w - - 0 1','b5c7','Nc7+']
   ][+a.slice(4)]
   lab({r:{moves:[{move:{fenBefore:fen},bestUci:u,bestSan:san}]},item:{white:{username:Object.keys(glossary)[+a.slice(4)]},black:{username:'Bài mẫu'}},ply:0,flip:false,depth:12,fmt,practice:true,demo:true})
  }
 }
 open(overview?'drills':'move')
 if(overview)history().then(list=>{
  games=[{item,r},...list.filter(g=>g.item.url!==item.url)]
  if(tab==='drills')drills()
 })
}


export async function visitReviews(visit){
 const conn=await store()
 return new Promise((resolve,reject)=>{
  const q=conn.transaction('games').objectStore('games').openCursor()
  q.onerror=()=>reject(q.error)
  q.onsuccess=()=>{
   if(!q.result)return resolve()
   try{visit(q.result.value);q.result.continue()}catch(e){reject(e)}
  }
 })
}
export async function reviewByUrl(url){
 const conn=await store()
 return new Promise((resolve,reject)=>{
  const q=conn.transaction('games').objectStore('games').get(url)
  q.onerror=()=>reject(q.error)
  q.onsuccess=()=>resolve(q.result)
 })
}
