import {idea,themes,describe} from './ideas'
import {position} from './motion'
import {Chess} from 'chess.js'
import {loadBook} from './upstream/src/lib/review/book'
import {getLinesEngine} from './upstream/src/lib/engine/browser'
import {panel} from './panel'
import {sideOpenings} from './openings'
const colors=['#149fe6','#80bf3e','#ff9936']
const index=s=>8*(8-Number(s[1]))+s.charCodeAt(0)-97
const sq=n=>'abcdefgh'[n%8]+(8-(n>>3))
function vector(u,flip,color){
 const xy=s=>{const n=flip?63-index(s):index(s);return [n%8+.5,(n>>3)+.5]}
 let [x,y]=xy(u.slice(0,2)),[a,b]=xy(u.slice(2,4)),dx=a-x,dy=b-y
 let knee=''
 if(Math.abs(dx*dy)===2){
  if(Math.abs(dx)===2){knee=' L'+a+' '+y;dx=0}else{knee=' L'+x+' '+b;dy=0}
 }
 let t=Math.atan2(dy,dx),p=Math.cos(t),q=Math.sin(t)
 return '<g opacity=".82" fill="'+color+'"><path d="M'+x+' '+y+knee+' L'+(a-.25*p)+' '+(b-.25*q)+'" stroke="'+color+'" fill="none" stroke-width=".19"/><path transform="translate('+a+' '+b+') rotate('+t*180/Math.PI+')" d="M.08 0 L-.32 -.27 V.27Z"/></g>'
}
export function lab({r,item,ply,flip,depth,fmt,practice=false,explain=false,onAttempt,demo=false}){
 const dlg=panel(practice?'Thử lại nước đi':explain?'Xem cách đáp trả':'Phân tích thế cờ',true)
 dlg.classList.add('analysis-sheet')
 const body=dlg.querySelector('.content'),$=s=>body.querySelector(s)
 const fenAt=p=>p?r.moves[p-1].move.fenAfter:r.moves[0].move.fenBefore
 let start=ply,route=[],selected='',job,token=0,reveal=!practice,limit=Math.min(depth,18),lines=2,arrows=true,showAnswer=false
 let eligible=practice
 const entry=r.moves[start],book=loadBook().catch(()=>null)
 const answer=()=>demo?themes(fenAt(start),entry.bestUci)[0]?.join(' · ')||'':idea(entry,true).why
 const fen=()=>route.at(-1)?.after||fenAt(ply)
 const opt=(k,text)=>'<button data-op="'+k+'">'+text+'</button>'
 body.innerHTML='<div class="lab"><div class="labboard"></div><div class="enginepanel"><div class="players"></div><div class="labmeter"><div></div><b></b></div><div class="pvs"></div></div><div class="below"><div class="situation"></div><div class="labnav">'+opt('base','Ván gốc')+opt('back','Lùi')+opt('next','Tiếp')+opt('turn','Đảo bàn')+'</div><div class="feedback" aria-live="polite"></div><div class="options"></div><div class="database"></div></div></div>'
 if(!demo){
  const openings=sideOpenings(r,item)
  const profiles=[item.white,item.black].map((p,i)=>{
   const box=document.createElement('div'),book=document.createElement('small')
   box.textContent=p.username
   book.className='sideBook';book.textContent=openings[i?'b':'w']
   box.append(book)
   return box
  })
  $('.players').classList.add('labProfiles')
  $('.players').append(profiles[0],item.white.result==='win'?'1–0':item.black.result==='win'?'0–1':'½–½',profiles[1])
 }
 $('.options').innerHTML=(practice?opt('reset','Thử lại')+opt('answer','Xem đáp án'):'')+'<label>Độ sâu <select id="depth">'+[10,12,14,18,20].map(n=>'<option '+(n===limit?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Phương án <select id="lines"><option>1</option><option selected>2</option><option>3</option></select></label><label><input type="checkbox" checked> Mũi tên</label>'
 if(demo){$('.players').textContent=item.white.username+' · Tìm đòn chiến thuật';$('.labnav').hidden=true}
 const board=$('.labboard')
 board.classList.add('board')
 const cells=Array.from({length:64},(_,j)=>{
  const cell=document.createElement('button')
  cell.className='sq'+((j+(j>>3))%2?' dark':'')
  board.append(cell)
  return cell
 })
 board.insertAdjacentHTML('beforeend','<div class="men"></div><svg class="arrow" viewBox="0 0 8 8"></svg>')
 let vectors=[],oldFlip,oldPly,oldPath,launch,candidates=[]
 const cached=new Map()
 const meter=$('.labmeter'),fill=meter.querySelector('div'),caption=meter.querySelector('b')
 const number=m=>m.moveNumber+(m.color==='w'?'. ':'... ')+m.san
 function showScore(label,score,source,depth){
  meter.dataset.depth=depth??""
  caption.textContent=(score?fmt(score):'…')+' · '+label+(source?' · '+source:'')
  fill.style.width=(!score?50:score.kind==='mate'?(score.winner==='w'?100:0):50+46*Math.tanh(score.cp/500))+'%'
 }
 function paintArrows(){
  $('.labboard .arrow').innerHTML=arrows&&!selected?vectors.map((u,j)=>vector(u,flip,colors[j])).join(''):''
 }
 function drawBoard(){
  const legal=selected?new Chess(fen()).moves({square:selected,verbose:true}):[]
  const last=route.at(-1)||r.moves[ply-1]?.move
  const reversed=oldFlip!==flip
  cells.forEach((cell,j)=>{
   const k=sq(flip?63-j:j)
   if(reversed){
    cell.dataset.square=k
    cell.setAttribute('aria-label',k)
    cell.innerHTML=(j%8?'':'<sup>'+k[1]+'</sup>')+(j<56?'':'<sub>'+k[0]+'</sub>')
   }
   cell.classList.toggle('chosen',selected===k)
   cell.classList.toggle('played',selected!==k&&!!last&&[last.from,last.to].includes(k))
   cell.classList.toggle('legal',legal.some(m=>m.to===k))
  })
  const at=ply+route.length
  if(at!==oldPly||reversed||oldPath?.[at-1]?.move?.to!==last?.to){
   const path=route.length?r.moves.slice(0,ply).concat(route.map(m=>({move:{...m,fenBefore:m.before}}))):r.moves
   const delta=at-oldPly
   // Keep the outgoing branch for a reverse move, including captured pieces.
   const undo=delta===-1&&oldPath?.[at-1]?.move?.to===last?.to
   position(board,undo?oldPath:path,at,flip,reversed||Math.abs(delta)!==1?undefined:delta)
   oldPly=at;oldFlip=flip;oldPath=path
  }
  paintArrows()
 }

 function play(u){
  const c=new Chess(fen())
  let m
  try{m=c.move(u)}catch{return}
  if(practice&&ply===start&&!route.length){
   if(!reveal&&eligible)onAttempt?.(m.lan===entry.bestUci)
   eligible=false
   reveal=true
   showAnswer=false
  }
  // Retain the selected line's score while the engine searches replies.
  m.choice=candidates.find(l=>l.pv[0]===m.lan)
  m.moveNumber=c.moveNumber()-(m.color==='b'?1:0)
  route.push(m);update()
 }
 function explainTrial(reply=''){
  const box=$('.feedback'),trial=route[0]
  box.replaceChildren()
  function line(title,text,suggested){
   const row=document.createElement('div'),head=document.createElement('b'),detail=document.createElement('span')
   row.className='comparison'+(suggested?' suggested':'')
   head.textContent=title
   detail.textContent=text
   row.append(head,detail);box.append(row)
  }
  if(practice&&ply===start&&route.length===1){
   if(trial.lan===entry.bestUci)line('Đúng rồi! '+trial.san,answer(),true)
   else{
    line('Bạn thử '+trial.san,reply||describe(fenAt(start),[trial.lan]))
    if(entry.bestSan)line('Gợi ý '+entry.bestSan,answer(),true)
   }
  }else if(route.length)box.textContent=reply||''
  else if(showAnswer)line('Gợi ý '+entry.bestSan,answer(),true)
  else box.textContent='Chọn quân rồi chọn ô đích để thử một biến khác.'
 }
 function update(){
  const id=++token,f=fen(),c=new Chess(f),turn=c.turn()==='w'?'Trắng':'Đen'
  clearTimeout(launch);job?.cancel();selected='';vectors=[];candidates=[];drawBoard()
  $('.situation').textContent=(ply?'Sau '+r.moves[ply-1].move.san:'Vị trí bắt đầu')+(route.length?' · '+route.map(m=>m.san).join(' '):'')+' · '+turn+' đi'
  explainTrial()
  const db=$('.database')
  db.style.minHeight=db.offsetHeight+'px'
  db.replaceChildren()
  $('.pvs').style.setProperty('--lines',lines)
  $('.labnav [data-op=back]').disabled=!route.length&&!ply
  $('.labnav [data-op=next]').disabled=!route.length&&ply>=r.moves.length
  meter.hidden=!reveal
  $('.pvs').innerHTML=''
  if(!reveal){caption.textContent='';$('.pvs').textContent='Tìm nước tốt nhất cho '+turn+'.';return}
  const tried=route.at(-1)
  const played=!tried&&!demo?r.moves[ply]?.move:null
  const label=played?'Đã đi '+number(played):tried?'Thử '+number(tried):demo?'Thế bài tập':'Cuối ván'
  const pinned=tried?.choice?.depth===limit?tried.choice:null
  const saved=!tried&&!demo?r.scores?.[played?ply+1:ply]:null
  const renderLine=l=>showScore(label,l.eval,'',l.depth)
  if(pinned)renderLine(pinned)
  else showScore(label,saved,saved?'Bản chấm':'')
  if(c.isGameOver()){
   $('.pvs').textContent=c.isCheckmate()?'Chiếu hết':'Ván hòa'
   showScore(label,c.isCheckmate()?{kind:'mate',winner:c.turn()==='w'?'b':'w',moves:0}:{kind:'cp',cp:0})
   return
  }
  $('.pvs').textContent='Stockfish 19 đang tính…'
  book.then(b=>{
   if(id!==token)return
   const data=b?.masters?.get(f)
   let title=b?.name(f)?.name
   if(!title){
    const prior=r.moves.slice(0,ply).map(x=>x.move.fenAfter).concat(route.map(m=>m.after))
    for(const pos of prior.reverse()){title=b?.name(pos)?.name;if(title)break}
   }
   const rows=(data?.moves||[]).slice(0,10).map(x=>{
    let m;try{m=new Chess(f).move(x.uci)}catch{return ''}
    return '<button data-u="'+x.uci+'"><b>'+m.san+'</b><span>'+x.count.toLocaleString('vi-VN')+'</span><span class="wdl">'+[x.white,x.draw,x.black].map(v=>'<span style="width:'+v+'%">'+(v>=14?v+'%':'')+'</span>').join('')+'</span></button>'
   }).join('')
   $('.database').innerHTML='<h3></h3>'+(rows?'<small>Số ván · Trắng thắng / Hòa / Đen thắng</small>'+rows+'<small>Lichess Broadcast & Elite · '+data.total.toLocaleString('vi-VN')+' ván</small>':'<small>Chưa có thống kê cho thế cờ này.</small>')
   db.style.minHeight=''
   $('.database h3').textContent=title?'Khai cuộc · '+title:'Dữ liệu khai cuộc'
  })
  function display(result,final=false){
   if(id!==token||!result.lines.length||result.cancelled)return
   const list=result.lines.filter(l=>l.pv.length)
   candidates=list
   const match=played&&list.find(l=>l.pv[0]===played.uci)
   if(match)renderLine(match)
   else if(played)showScore(label,saved,saved?'Bản chấm':'')
   else if(!pinned)renderLine(result.lines[0])
   if(final&&route.length&&list.length&&!$('.feedback [data-u]'))explainTrial(describe(f,list[0].pv.slice(0,1)).replace(/^(Trắng|Đen) /,'$1 có thể '))
   const next=list.map(l=>l.pv[0])
   if(next.join()!==vectors.join()){vectors=next;paintArrows()}
   $('.pvs').innerHTML=list.map((l,j)=>{
    const game=new Chess(f),san=[]
    for(const u of l.pv.slice(0,12)){try{const n=game.moveNumber(),m=game.move(u);san.push((m.color==='w'?n+'. ':san.length?'':n+'… ')+m.san)}catch{break}}
    const mark=l===match?'<small>Đã đi</small>':''
    return '<button data-u="'+l.pv[0]+'"><b style="background:'+colors[j]+'">'+fmt(l.eval)+'</b>'+mark+'<span>'+san.join(' ')+'</span></button>'
   }).join('')
  }
  const key=[f,limit,lines].join('|')
  async function finish(result){
   if(id!==token||result.cancelled)return
   display(result,true)
   // A move outside MultiPV must be evaluated on its own at the selected depth.
   if(!played||result.lines.some(l=>l.pv[0]===played.uci))return
   const moveKey=[f,limit,played.uci].join('|')
   if(cached.has(moveKey))return renderLine(cached.get(moveKey))
   try{
    job=getLinesEngine().analyze({fen:f,depth:limit,multipv:1,searchmoves:[played.uci]})
    const only=await job.promise,line=only.lines[0]
    if(id!==token||only.cancelled||line?.pv[0]!==played.uci)return
    remember(moveKey,line)
    renderLine(line)
   }catch{} // Keep the original review score if a separate search fails.
  }
  function remember(k,value){
   if(cached.size>=100)cached.delete(cached.keys().next().value)
   cached.set(k,value)
  }
  if(cached.has(key))return finish(cached.get(key))
  launch=setTimeout(()=>{
   let published=0
   try{
    job=getLinesEngine().analyze({fen:f,depth:limit,multipv:lines},s=>{
     const now=performance.now()
     if(s.depth>=8&&(!published||now-published>350)){published=now;display(s)}
    })
    job.promise.then(result=>{
     if(id!==token||result.cancelled)return
     remember(key,result);return finish(result)
    }).catch(()=>{if(id===token)$('.pvs').textContent='Máy tính bị gián đoạn. Hãy chọn lại độ sâu.'})
   }catch{$('.pvs').textContent='Không mở được Stockfish.'}
  },90)
 }
 body.onchange=e=>{if(e.target.type==='checkbox'){arrows=e.target.checked;paintArrows();return}limit=+$('#depth').value;lines=+$('#lines').value;arrows=$('input').checked;update()}
 body.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return
  const {square:k,u,op}=btn.dataset
  if(u)return play(u)
  if(k){
   const c=new Chess(fen())
   if(selected){
    const legal=c.moves({square:selected,verbose:true}).filter(m=>m.to===k)
    if(legal.length>1){$('.feedback').innerHTML='Phong cấp '+legal.map(m=>'<button data-u="'+m.lan+'">'+({q:'Hậu',r:'Xe',b:'Tượng',n:'Mã'}[m.promotion])+'</button>').join('');return}
    if(legal.length)return play(legal[0].lan)
   }
   selected=c.get(k)?.color===c.turn()&&selected!==k?k:''
   drawBoard();return
  }
  if(op==='turn'){flip=!flip;drawBoard();return}
  if(['answer','base','back','next'].includes(op))eligible=false
  showAnswer=false
  if(op==='reset'){ply=start;route=[];reveal=false}
  if(op==='answer'){ply=start;route=[];reveal=true;showAnswer=true}
  if(op==='base'){route=[];ply=start;reveal=true}
  if(op==='back'){if(route.length)route.pop();else ply=Math.max(0,ply-1);reveal=true}
  if(op==='next'){
   if(route.length&&vectors[0])return play(vectors[0])
   if(route.length)return
   ply=Math.min(r.moves.length,ply+1);reveal=true
  }
  if(ply!==start)practice=false
  if(op==='reset')practice=true
  update()
 }
 dlg.onkeydown=e=>{
  if(!demo&&!e.target.matches('select,input')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();$('.labnav [data-op='+(e.key==='ArrowLeft'?'back':'next')+']').click()
  }
 }
 dlg.addEventListener('close',()=>{token++;clearTimeout(launch);job?.cancel()})
 update()
 return dlg
}
