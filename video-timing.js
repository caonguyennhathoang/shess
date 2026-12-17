// One clock for seeking, canvas animation, preview audio and encoded samples.
export function videoTiming(moves,baseSeconds,flex={},fixed=false){
 const n=moves.length,base=baseSeconds/n
 const extra=moves.map(({cls,move})=>{
  if(flex.opponent===false&&flex.owner&&move.color!==flex.owner)return 0
  if(flex.brilliant&&cls==='brilliant')return Math.max(1.35,2.35-base)
  if(flex.mate&&(move.isMate||move.san.endsWith('#')))return Math.max(.85,1.85-base)
  return flex.great&&cls==='great'?Math.max(.6,1.3-base):0
 })
 const total=extra.reduce((a,b)=>a+b,0)
 // For an exact duration borrow time from the whole game, retaining at
 // least two frames per ordinary move even at the shortest allowed length.
 const scale=fixed&&total?Math.min(1,baseSeconds*.4/total,(base-2/30)*n/total):1
 const regular=fixed?base-total*scale/n:base
 const seconds=baseSeconds+(fixed?0:total)
 let time=0
 const slots=extra.map((bonus,i)=>{
  const start=time
  time=i===n-1?seconds:start+regular+bonus*scale
  const length=time-start,slow=bonus>0
  const motion=slow?Math.min(length*.34,.48):Math.min(length*.42,.24)
  return {start,length,motion,slow,cue:start+motion/2}
 })
 function locate(fraction){
  const now=Math.max(0,Math.min(1,fraction))*seconds
  let lo=0,hi=n
  while(lo+1<hi){
   const mid=(lo+hi)>>1
   if(slots[mid].start<=now)lo=mid
   else hi=mid
  }
  const slot=slots[lo],elapsed=now-slot.start
  const phase=(elapsed-slot.motion*.74)/Math.min(slot.slow?1.58:.99,slot.length*.95-slot.motion*.74)
  return {index:lo,progress:elapsed/slot.length,t:Math.min(1,elapsed/slot.motion),phase}
 }
 function position({index,progress}){
  const slot=slots[index]
  return (slot.start+progress*slot.length)/seconds
 }
 return {seconds,slots,locate,position,count:extra.filter(Boolean).length}
}
