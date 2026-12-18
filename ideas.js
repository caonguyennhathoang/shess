import {Chess} from 'chess.js'
import {detectSacrifice} from './upstream/src/lib/review/safety'
const value={p:1,n:3,b:3,r:5,q:9,k:99}
const name={p:'tốt',n:'mã',b:'tượng',r:'xe',q:'hậu',k:'vua'}
const piece=p=>name[p.type]+' '+p.square
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1)
export const glossary={
 'Ghim quân':'Quân phía trước che cho vua hoặc quân có giá trị cao hơn. Nếu che vua, nó không thể rời đường ghim để lộ vua.',
 'Xiên quân':'Quân giá trị hơn đứng trước. Khi nó tránh đòn, quân phía sau có thể bị bắt.',
 'Bắt đôi':'Một quân tấn công hai mục tiêu cùng lúc. Hãy kiểm tra xem đối thủ có thể cứu cả hai hoặc phản công bằng nước chiếu không.'
}
function geometry(c,color){
 const found=[],board=c.board().flat().filter(Boolean),targets=board.filter(p=>p.color!==color)
 const attacks=new Map()
 for(const p of targets)for(const s of c.attackers(p.square,color)){
  if(!attacks.has(s))attacks.set(s,[])
  attacks.get(s).push(p)
 }
 for(const a of board.filter(p=>attacks.has(p.square))){
  const hits=attacks.get(a.square)
  const major=hits.filter(p=>p.type!=='p'&&(value[p.type]>value[a.type]||!c.isAttacked(p.square,p.color)))
  if(major.length>=2)found.push(['Bắt đôi',cap(piece(a))+' cùng lúc nhắm vào '+major.map(piece).join(' và ')+'.'])
  if(!'brq'.includes(a.type))continue
  for(const b of hits){
   const dx=Math.sign(b.square.charCodeAt(0)-a.square.charCodeAt(0)),dy=Math.sign(b.square[1]-a.square[1])
   let x=b.square.charCodeAt(0)+dx,y=+b.square[1]+dy
   for(;x>=97&&x<=104&&y>=1&&y<=8;x+=dx,y+=dy){
    const square=String.fromCharCode(x)+y,p=c.get(square)
    if(!p)continue
    if(p.color!==color&&value[b.type]!==value[p.type]){
     const pin=value[b.type]<value[p.type]
     found.push([pin?'Ghim quân':'Xiên quân',cap(piece(a))+' nhắm vào '+piece(b)+', phía sau là '+name[p.type]+' '+square+'.'+(p.type==='k'?' '+cap(piece(b))+' không thể rời đường ghim.':'')])
    }
    break
   }
  }
 }
 return found
}
export function themes(fen,u){
 const c=new Chess(fen),old=geometry(c,c.turn()),m=c.move(u)
 return geometry(c,m.color).filter(t=>!old.some(x=>x[1]===t[1]))
}
const cache=new WeakMap()
export function idea(e,best=false){
 if(!cache.has(e))cache.set(e,{})
 const d=cache.get(e)
 if(d[best])return d[best]
 const f=e.move.fenBefore,c=new Chess(f),u=best&&e.bestUci||e.move.uci,m=c.move(u),motifs=themes(f,u)
 let why=cap(name[m.piece])+' từ '+m.from+' đến '+m.to
 if(m.captured)why=cap(name[m.piece])+' từ '+m.from+' bắt '+name[m.captured]+' ở '+(m.isEnPassant()?m.to[0]+m.from[1]:m.to)
 if(m.promotion)why+=' và phong thành '+name[m.promotion]
 if(m.isKingsideCastle()||m.isQueensideCastle())why='Nhập thành đưa vua về '+m.to+' và đưa xe ra '+(m.to[0]==='g'?'f':'d')+m.to[1]
 if(c.isCheckmate())why+=' chiếu hết. Vua đối phương không còn cách thoát.'
 else if(c.isCheck())why+=' chiếu vua, buộc đối thủ phải hóa giải.'
 else if(motifs.length)why=motifs[0].join(' · ')
 else{
  const target=c.board().flat().find(p=>p&&p.color!==m.color&&value[p.type]>value[m.piece]&&c.attackers(p.square,m.color).includes(m.to))
  const center=['e4','d4','e5','d5'].filter(s=>c.attackers(s,m.color).includes(m.to))
  why+=target?', uy hiếp '+piece(target)+'.':center.length?', kiểm soát '+center.join(' và ')+'.':'nb'.includes(m.piece)&&m.from[1]===(m.color==='w'?'1':'8')?' để phát triển quân.':'.'
 }
 if(e.sacrifice?.drawLine&&u===e.move.uci){
  why='Thí '+piece(e.sacrifice.pieces[0])+' để cứu hòa. Sau '+line(m.after,e.sacrifice.drawLine)+', bên thí quân hết nước đi hợp lệ nhưng vua không bị chiếu.'
 }else if(e.promotionProof&&u===e.move.uci){
  why=cap(why)+ ' Phong hậu kém hơn. Máy tính được biến '+line(f,e.promotionProof.pv)+'.'
 }else if(e.cls==='brilliant'&&!e.sacrifice?.acceptance&&u===e.move.uci){
  const pcs=e.sacrifice?.pieces||detectSacrifice(f,u)?.pieces||[]
  why=(pcs.length?'Chấp nhận thí '+pcs.map(piece).join(' và ')+'. ':'Đòn thí quân. ')+why
 }
 return d[best]={why,motifs}
}
export function brief(e,best,includeSuggestion=true){
 const {why}=idea(e,best)
 if(best||!e.bestSan||e.move.isMate)return why
 if(e.cls==='forced')return 'Đây là nước hợp lệ duy nhất. '+why
 if(e.cls==='brilliant'&&e.sacrifice?.acceptance){
  const c=new Chess(e.move.fenAfter)
  const [take,reply]=e.sacrifice.acceptance.map(u=>c.move(u))
  const side=reply.color==='w'?'Trắng':'Đen'
  if(e.sacrifice.mate){
   const offered=e.sacrifice.pieces[0]
   const plan=take.piece==='k'?name[offered.type]+' để kéo vua đối phương đến '+take.to:piece(offered)
   const finish=c.isCheckmate()?' chiếu hết ngay':' và có đường ép chiếu hết'
   return side+' thí '+plan+'. Nếu '+take.san+', '+side+' đáp '+reply.san+finish+'.'
  }
  if(e.sacrifice.motif==='promotionSkewer'){
   return 'Phong cấp để dụ '+name[take.piece]+' đến '+take.to+'. Sau '+take.san+', '+reply.san+
    ' buộc vua tránh đường. Ví dụ '+line(c.fen(),e.sacrifice.finish)+'.'
  }
  if(e.sacrifice.motif==='removeGuard'){
   return 'Thí '+name[e.move.piece]+' để bắt '+name[e.move.captured]+' ở '+e.move.to+' đang bảo vệ '+name[reply.captured]+' ở '+reply.to+'. Nếu '+take.san+', '+(reply.color==='w'?'Trắng':'Đen')+' đáp '+reply.san+'.'
  }
  const next=reply.piece==='p'&&reply.to[1]===(reply.color==='w'?'7':'2')?' và đưa tốt đến sát hàng phong cấp':''
  const purpose=e.sacrifice.motif==='deflection'?' để kéo quân bảo vệ khỏi '+reply.to:
   e.sacrifice.motif==='openLine'?' để mở đường tấn công '+reply.to:
   e.sacrifice.motif==='clearance'?' để mở đường tấn công '+reply.to+' kèm chiếu':''
  return 'Thí '+piece(e.sacrifice.pieces[0])+purpose+'. Nếu '+take.san+', '+(reply.color==='w'?'Trắng':'Đen')+' đáp '+reply.san+next+'.'
 }
 if(e.promotionProof||e.sacrifice?.drawLine)return why
 if(e.cls==='brilliant')return why+' Stockfish ưu tiên đòn thí này.'
 if(e.cls==='book')return why+' Đây là nước khai cuộc đã có trong sách.'
 return why+(includeSuggestion&&e.bestUci&&e.bestUci!==e.move.uci?' Máy ưu tiên '+e.bestSan+'.':'')
}
export function line(fen,pv){
 const c=new Chess(fen),out=[]
 for(const u of pv||[]){try{const m=c.move(u);out.push(m.san)}catch{break}}
 return out.join('  ')
}


// Describe only the moves that can actually be replayed in this position.
export function describe(fen,path){
 const c=new Chess(fen),words=[]
 for(const u of path.slice(0,6)){
  let m
  try{m=c.move(u)}catch{break}
  const side=m.color==='w'?'Trắng':'Đen'
  let action=side+' '+(m.isKingsideCastle()||m.isQueensideCastle()?'nhập thành':'đưa '+name[m.piece]+' từ '+m.from+' đến '+m.to)
  if(m.captured)action=side+' dùng '+name[m.piece]+' bắt '+name[m.captured]+' ở '+(m.isEnPassant()?m.to[0]+m.from[1]:m.to)
  if(m.promotion)action+=' và phong '+name[m.promotion]
  if(c.isCheckmate())action+=' chiếu hết'
  else if(c.isCheck())action+=' chiếu vua'
  else if(c.isStalemate())action+= ', hết nước đi nên hòa'
  words.push(action)
  if(c.isGameOver())break
 }
 if(!words.length)return ''
 const limit=c.isCheckmate()?words.length:Math.min(2,words.length)
 return words.slice(0,limit).join('. ')+'.'
}


// Compare the two legal continuations. Older reviews have scores but no saved PV.
const tips=new WeakMap()
function compare(e,before,after){
 const m=e.move,f=m.fenBefore,side=m.color
 const alt=new Chess(f),best=alt.move(e.bestUci),actual=new Chess(m.fenAfter)
 const own=side==='w'?1:-1
 const mate=(score,color)=>score?.kind==='mate'&&score.winner===color
 const king=actual.board().flat().find(p=>p?.type==='k'&&p.color===side).square
 const near=s=>Math.abs(s.charCodeAt(0)-king.charCodeAt(0))<=1&&Math.abs(s[1]-king[1])<=1
 const shield=m.piece==='p'&&best.from!==m.from&&near(m.from)&&!near(m.to)&&m.from[1]===(side==='w'?'2':'7')&&king[1]===(side==='w'?'1':'8')
 const missedMate=mate(before,side)&&!mate(after,side)
 let reply
 const response=new Chess(m.fenAfter)
 if(e.replyPV?.[0])try{reply=response.move(e.replyPV[0])}catch{}
 const counter=reply&&!reply.captured&&!response.isCheck()&&response.board().flat().find(p=>
  p?.color===side&&p.type==='q'&&response.attackers(p.square,reply.color).includes(reply.to)&&!actual.attackers(p.square,reply.color).includes(reply.from))
 const cp=s=>s?.kind==='cp'?s.cp*own:undefined
 const targets=alt.board().flat().filter(p=>p&&p.color!==side&&value[p.type]>value[best.piece]&&alt.attackers(p.square,side).includes(best.to))
 let cost,benefit
 if(missedMate)cost='bỏ lỡ đòn chiếu hết'
 else if(mate(after,actual.turn())&&!mate(before,actual.turn()))cost='cho đối thủ cơ hội chiếu hết'
 else if(shield)cost='làm hở lá chắn tốt trước vua'
 else if(reply?.captured&&reply.to===m.to)cost='cho phép đối thủ bắt lại bằng '+reply.san
 else if(reply?.captured)cost='để đối thủ bắt '+name[reply.captured]+' bằng '+reply.san
 else if(reply?.san.endsWith('+'))cost='cho đối thủ nước chiếu '+reply.san
 else if(counter)cost='cho phép '+(reply.color==='w'?'Trắng':'Đen')+' đáp '+reply.san+', tấn công hậu ở '+counter.square
 else if(cp(before)>80&&cp(after)<-80)cost='khiến bạn từ ưu thế sang bất lợi'
 else if(cp(before)>=-60&&cp(after)<-120)cost='để đối thủ chiếm ưu thế'
 else if(e.missed?.kind==='material')cost='bỏ lỡ cơ hội hơn quân'
 else if(cp(before)>100&&cp(after)<=60)cost='đánh mất lợi thế'
 else if(cp(before)-cp(after)>10)cost='làm thế cờ kém đi '+((cp(before)-cp(after))/100).toFixed(1).replace('.',',')+' điểm'
 else cost=reply?'cho phép đối thủ đáp '+reply.san:'kém hiệu quả hơn theo Stockfish'
 const motif=idea(e,true).motifs[0]
 if(alt.isCheckmate())benefit='chiếu hết ngay'
 else if(missedMate)benefit='giữ được đường chiếu hết'
 else if(shield&&best.captured&&best.to===m.to)benefit='vẫn bắt được '+name[best.captured]+' mà giữ nguyên tốt '+m.from
 else if(motif)benefit='tạo đòn '+motif[0].toLowerCase()
 else if(best.captured)benefit='bắt '+name[best.captured]+' ở '+best.to+(alt.isCheck()?' kèm chiếu':'')
 else if(best.isKingsideCastle()||best.isQueensideCastle())benefit='đưa vua về '+best.to+' và phát triển xe'
 else if(best.promotion)benefit='phong '+name[best.promotion]
 else if(alt.isCheck())benefit='chiếu vua, buộc đối thủ phải đỡ'
 else if(targets.length)benefit='tấn công '+piece(targets[0])
 else if(reply?.captured&&reply.to===best.from)benefit='đưa '+name[best.piece]+' khỏi ô bị tấn công'
 else if(reply?.captured&&alt.attackers(reply.to,side).includes(best.to))benefit='bảo vệ quân ở '+reply.to
 else if('nb'.includes(best.piece)&&best.from[1]===(side==='w'?'1':'8'))benefit='phát triển '+name[best.piece]+' ra '+best.to
 else if(cp(before)>90)benefit='giữ ưu thế'
 else if(cp(before)>=-60&&cp(before)<=60)benefit='giữ thế cân bằng'
 else benefit='cho thế cờ tốt hơn theo máy'
 const responseLine=e.replyPV?.length?line(m.fenAfter,e.replyPV.slice(0,2)):''
 const bestLine=e.bestPV?.[0]===e.bestUci?line(f,e.bestPV.slice(0,3)):''
 return {
  reason:m.san+' '+cost+'.'+(responseLine?' Trong biến máy tính, đối thủ có thể tiếp tục '+responseLine+'.':''),
  alternative:best.san+' '+benefit+'.'+(bestLine?' Biến minh họa '+bestLine+'.':'')
 }
}
function bestReason(e,hint){
 const why=brief(e,hint,false)
 const board=new Chess(e.move.fenBefore)
 const inCheck=board.isCheck()
 const m=board.move(hint?e.bestUci:e.move.uci)
 if(board.isCheckmate()||board.isStalemate())return board.isStalemate()?'Nước này đưa ván đấu về hòa do hết nước đi hợp lệ.':why
 // Demonstrate a legal recapture, even when the opponent declined it.
 for(const take of board.moves({verbose:true})){
  if(take.to!==m.to||!take.captured||value[take.piece]<=value[m.promotion||m.piece])continue
  board.move(take)
  const reply=board.moves({verbose:true}).find(x=>x.to===m.to&&x.captured&&value[x.piece]<value[take.piece])
  board.undo()
  if(reply)return why+' '+cap(name[reply.piece])+' ở '+reply.from+' bảo vệ '+m.to+'. Nếu đối thủ chơi '+take.san+', '+(m.color==='w'?'Trắng':'Đen')+' có thể bắt lại '+name[take.piece]+' bằng '+reply.san+'.'
 }
 if(inCheck)return why+' '+(m.piece==='k'?'Vua thoát khỏi đường chiếu.':'Nước này hóa giải đòn chiếu.') 
 const {bestEval,secondEval,secondUci}=e
 if(secondUci&&secondUci!==e.bestUci&&bestEval?.kind==='cp'&&secondEval?.kind==='cp'&&(hint||e.bestUci===e.move.uci)){
  const gain=(bestEval.cp-secondEval.cp)*(m.color==='w'?1:-1)
  const other=line(e.move.fenBefore,[secondUci])
  if(other&&gain>=10)return why+' Máy đánh giá nước này cao hơn '+other+' khoảng '+(gain/100).toFixed(1).replace('.',',')+' điểm.'
 }
 const pv=e.bestPV?.[0]===(hint?e.bestUci:e.move.uci)?e.bestPV.slice(1,4):!hint?e.replyPV?.slice(0,3):null
 const next=line(board.fen(),pv)
 return why+(next?' Biến minh họa '+next+'.':'')
}
export function bubble(r,i,hint){
 const e=r.moves[i]
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 if(!hint&&e.cls==='brilliant'&&(e.sacrifice?.acceptance||e.promotionProof||e.sacrifice?.drawLine))return safe(brief(e,false))
 if((hint&&e.bestUci)||e.cls==='best'||e.bestUci===e.move.uci||e.move.isMate)
  return safe(bestReason(e,!!hint&&!!e.bestUci))
 let reason,alternative
 const hasAlternative=!hint&&e.bestUci&&e.bestUci!==e.move.uci&&e.bestSan&&e.bestSan!==e.move.san&&
  !e.move.isMate&&e.cls!=='forced'&&e.cls!=='best'
 if(!hasAlternative||e.loss===0)return ''
 if(['inaccuracy','mistake','miss','blunder'].includes(e.cls)){
  if(!tips.has(e))tips.set(e,compare(e,r.scores[i],r.scores[i+1]))
  ;({reason,alternative}=tips.get(e))
 }else{
  reason=brief(e,!!hint,false)
  alternative=e.bestSan+'. '+idea(e,true).why
 }
 return '<ul class="moveExplanation"><li><strong>Lý do</strong> — '+safe(reason)+'</li><li><strong>Nước tốt hơn</strong> — '+safe(alternative)+'</li></ul>'
}
