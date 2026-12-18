import {gameAccuracy} from './upstream/src/lib/review/accuracy'
import {placementFromFen} from './upstream/src/lib/chess/fen'
import {attacksFrom,attackersOf,toSquare,fileIndex,rankIndex} from './upstream/src/lib/chess/board'
import {phase} from './stats'
import {openingGroup} from './openings'

const value={p:1,n:3,b:3,r:5,q:9,k:99}
const opposite=c=>c==='w'?'b':'w'
const hits=(b,s,c)=>attackersOf(b,s,c).length
function behind(b,a,t){
 const dx=Math.sign(fileIndex(t)-fileIndex(a)),dy=Math.sign(rankIndex(t)-rankIndex(a))
 for(let i=1;i<8;i++){
  const s=toSquare(fileIndex(t)+i*dx,rankIndex(t)+i*dy)
  if(!s||b[s])return b[s]
 }
}
function motifs(e,b,a){
 const m=e.move,{from,to,color:c,captured}=m,enemy=opposite(c),out=new Set()
 if(m.isMate)out.add('mate')
 if(e.cls==='brilliant'&&e.sacrifice?.pieces?.length)out.add('sac')
 if(captured&&captured!=='p'&&!hits(b,to,enemy))out.add('loose')
 const targets=attacksFrom(a,to).filter(s=>a[s]?.color===enemy)
 let n=0
 for(const s of targets){
  const t=a[s].type,protectedBy=hits(a,s,enemy)
  if(t!=='p'&&(value[t]>value[a[to].type]||!protectedBy))n++
  if('brq'.includes(a[to].type)){
   const p=behind(a,to,s)
   if(p?.color===enemy&&value[p.type]>value[t])out.add('pin')
   if(p?.color===enemy&&value[p.type]<value[t]&&p.type!=='p')out.add('skewer')
  }
  if(!'pk'.includes(t)&&!protectedBy&&!attacksFrom(a,s).some(q=>a[q]?.color!==enemy&&!hits(a,q,c)))out.add('trapped')
 }
 if(n>=2)out.add('fork')
 // Look along lines unblocked by the departing piece.
 for(const s of attackersOf(b,from,c)){
  if(!'rbq'.includes(b[s].type))continue
  const p=behind(b,s,from)
  if(p?.color===enemy&&p.type!=='p'&&attacksFrom(a,s).some(q=>a[q]?.color===enemy&&a[q].type!=='p'&&!attacksFrom(b,s).includes(q)))out.add('discovered')
 }
 if(captured&&b[to]&&attacksFrom(b,to).some(s=>b[s]?.color===enemy&&!'pk'.includes(b[s].type)&&hits(a,s,c)&&!hits(a,s,enemy)))out.add('guard')
 if(!out.size&&m.isCheck)out.add('check')
 return out
}
export function category(e){
 if(['r','b','n'].includes(e.move.promotion))return 'promo'
 return e.sacrifice?.pieces?.[0]?.type||'other'
}
export function metrics(r){
 const sides={w:{},b:{}},groups={},firstEnd={w:null,b:null}
 const add=(key,e)=>(groups[key]??=[]).push(e)
 let last
 for(const [i,x] of r.moves.entries()){
  const m=x.move,c=m.color,player=sides[c],ph=phase(x)
  const b=last||placementFromFen(m.fenBefore),a=last=placementFromFen(m.fenAfter)
  if(ph===2&&firstEnd.w==null){
   const ev=x.evalBefore||r.scores?.[i]
   const cp=ev?.kind==='mate'?(ev.winner==='w'?1:-1)*9999:ev?.cp
   if(Number.isFinite(cp)){firstEnd.w=cp;firstEnd.b=-cp}
  }
  if(ph===0){
   player.openMoves=(player.openMoves||0)+1
   if(x.cls==='book')player.books=(player.books||0)+1
   if(['mistake','miss','blunder'].includes(x.cls))player.errors=(player.errors||0)+1
  }
  if(!['book','forced','mistake','miss','blunder','inaccuracy'].includes(x.cls)&&a[m.to]){
   for(const k of motifs(x,b,a))player[k]=(player[k]||0)+1
  }
  if(!Number.isFinite(x.loss)||x.cls==='forced')continue
  const e={...x,before:1,after:1-x.loss}
  if(ph===0)add('opening',e)
  if(ph===1){
   add('strategy',e)
   const enemy=opposite(c)
   if(m.isCheck||attacksFrom(a,m.to).some(s=>a[s]?.color===enemy&&a[s].type!=='p'))add('attack',e)
   if(r.moves[i-1]?.move.isCheck||hits(b,m.from,enemy))add('defense',e)
   if(m.piece==='p')add('pawn',e)
   if('nbrq'.includes(m.piece)&&attacksFrom(a,m.to).length>attacksFrom(b,m.from).length)add('active',e)
   if(c==='w'?+m.to[1]>=5:+m.to[1]<=4)add('space',e)
  }
  if(ph===2){
   add('end',e)
   const pieces=m.fenBefore.split(' ')[0].replace(/[^qnrb]/gi,'').toLowerCase()
   add(!pieces?'kings':/^r+$/.test(pieces)?'rooks':pieces.includes('q')?'queens':'mixed',e)
  }
 }
 for(const c of ['w','b']){
  const s=sides[c]
  if(s.openMoves){s.errors??=0;s.books??=0}
  s.entry=firstEnd[c]
  s.overall=r.accuracy?.[c]
 }
 for(const [k,rows] of Object.entries(groups)){
  const a=gameAccuracy(rows)
  for(const c of ['w','b'])if(a[c]!=null)sides[c][k]=a[c]
 }
 return sides
}
export function summarize(row,r){
 const metricsByColor=r.insights||metrics(r)
 row.stats=[metricsByColor[row.side],metricsByColor[opposite(row.side)]]
 row.depth=r.depth||0;row.version=r.gradingVersion
 row.acc=r.accuracy?.[row.side];row.counts={};row.moments=[]
 row.phases=[0,0,0];row.errors=[0,0,0];row.book=row.opening?.group||openingGroup(r)
 r.moves.forEach((e,i)=>{
  const {move,cls}=e
  if(move.color!==row.side)return
  row.counts[cls]=(row.counts[cls]||0)+1
  if(cls==='brilliant')row.moments.push({i,kind:category(e),fen:move.fenAfter,from:move.from,to:move.to,san:move.moveNumber+(row.side==='w'?'. ':'… ')+move.san})
  if(move.fenBefore){
   const n=phase(e);row.phases[n]++
   if(['blunder','mistake','miss'].includes(cls))row.errors[n]++
  }
 })
}
