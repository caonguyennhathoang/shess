import {markBoard} from './marks'
import {Chess} from 'chess.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const frames=new WeakMap()
const index=s=>8*(8-Number(s[1]))+s.charCodeAt(0)-97
// Keep a physical identity for each piece, including a pawn after promotion.
export function timeline(moves){
 if(frames.has(moves))return frames.get(moves)
 const pieces=[]
 new Chess(moves[0].move.fenBefore).board().flat().forEach((p,at)=>{
  if(p)pieces.push({at,kind:p.color+p.type.toUpperCase()})
 })
 const all=[pieces]
 for(const {move:m} of moves){
  if(!m.from)break // practice diagram without game moves
  const a=index(m.from),b=index(m.to)
  const state=all.at(-1).slice(),find=at=>state.findIndex(p=>p.at===at)
  const moving=find(a)
  const captured=find(m.piece==='p'&&m.captured&&find(b)<0?index(m.to[0]+m.from[1]):b)
  if(captured>=0)state[captured]={...state[captured],at:-1}
  if(m.piece==='k'&&Math.abs(b-a)===2){
   const rook=find(b>a?a+3:a-4)
   state[rook]={...state[rook],at:(a+b)/2}
  }
  state[moving]={at:b,kind:m.color+(m.promotion||m.piece).toUpperCase()}
  all.push(state)
 }
 frames.set(moves,all)
 return all
}
let last=0
export function position(board,moves,ply,flip,delta,instant=false){
 const view=n=>flip?63-n:n
 const states=timeline(moves),now=performance.now()
 const skip=reduced.matches||instant||delta===undefined
 if(skip)board.getAnimations({subtree:true}).forEach(a=>a.cancel())
 const jump=Math.abs(delta)>4
 const fast=now-last<145
 last=now
 board.classList.toggle('snap',skip||jump)
 board.classList.toggle('fast',fast)
 const layer=board.querySelector('.men')
 const previous=states[ply-delta]
 const old=jump&&!skip?layer.cloneNode(true):null
 board.querySelectorAll('.outgoing').forEach(n=>n.remove())
 states[ply].forEach(({kind,at},id)=>{
  let el=layer.children[id]
  if(!el){
   el=new Image()
   el.alt='';el.draggable=false
   layer.append(el)
  }
  const was=previous?.[id]
  if(was&&at===was.at&&kind===was.kind){
   if(el.style.zIndex==="3")el.style.zIndex="1"
   return
  }
  const n=view(at)
  if(el.dataset.kind!==kind){
   el.src='/pieces/'+kind+'.svg'
   el.dataset.kind=kind
  }
  el.dataset.at=at<0?'-1':String(n)
  el.style.opacity=at<0?'0':'1'
  el.style.zIndex=at<0?'0':was&&was.at>=0?'3':'1'
  if(at>=0){
   el.style.transform='translate3d('+(n%8)*100+'%,'+(n>>3)*100+'%,0)'
  }else if(!was||was.at<0){
   // Hold hidden pieces on their own capture square for reverse replay.
   let j=ply-1
   while(j>=0&&states[j][id].at<0)j--
   const p=view(states[j][id].at)
   el.style.transform='translate3d('+(p%8)*100+'%,'+(p>>3)*100+'%,0)'
  }
 })
 if(old){
  old.className='outgoing'
  board.append(old)
  old.animate([{opacity:1},{opacity:0}],{duration:145,fill:'forwards'}).onfinish=()=>old.remove()
 }
 if(skip||jump)layer.getBoundingClientRect()
 return markBoard(board,moves[ply-1]?.move,flip)
}
export function centerMove(el,smooth){
 const t=el.parentNode
 const horizontal=t.scrollWidth>t.clientWidth
 const dist=horizontal?el.offsetLeft+(el.offsetWidth-t.clientWidth)/2:el.offsetTop+(el.offsetHeight-t.clientHeight)/2
 if(!horizontal&&smooth&&Math.abs(dist-t.scrollTop)<t.clientHeight*.3)return
 t.scrollTo({left:horizontal?dist:0,top:horizontal?0:dist,behavior:smooth&&!reduced.matches?'smooth':'instant'})
}

