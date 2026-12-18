import reference from './cat-reference'
const ns='http://www.w3.org/2000/svg'
let serial=0
const parts=new WeakMap()
function shape(parent,type,attrs){
 const el=document.createElementNS(ns,type)
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
 parent.append(el)
 return el
}
export function catDrawing(){
 const wrapper=document.createElement('div');wrapper.innerHTML=reference
 const svg=wrapper.firstElementChild;svg.classList.add('catVector');svg.setAttribute('role','img');svg.setAttribute('aria-label','Mèo bình luận')
 return svg
}
export function prepare(svg){
 if(parts.has(svg))return
 const id='kitten'+(++serial),defs=shape(svg,'defs',{})
 function gradient(name,colors){
  const g=shape(defs,'linearGradient',{id:id+name,x2:0,y2:1})
  colors.forEach((color,i)=>shape(g,'stop',{offset:i/(colors.length-1),'stop-color':color}))
  return 'url(#'+id+name+')'
 }
 const iris=gradient('iris',['#37381f','#63623b','#81774d'])
 const pupil=gradient('pupil',['#17180f','#2c2719'])
 const fur=gradient('fur',['#f0ded2','#efdfd4','#ead6c9'])
 const eyes=[]
 for(const [side,cx] of [['l',63],['r',130]]){
  const group=shape(svg,'g',{transform:'translate('+cx+' 127)'})
  // Hide the static traced eye, including its original specular highlight.
  shape(group,'path',{d:'M-23 0 Q-23 -27 0 -26 Q24 -26 23 1 Q23 21 0 21 Q-23 21 -23 0',fill:fur})
  const clip=shape(defs,'clipPath',{id:id+side})
  const aperture=shape(clip,'path',{})
  const eye=shape(group,'g',{'data-eye':side,'clip-path':'url(#'+id+side+')'})
  shape(eye,'rect',{x:-22,y:-22,width:44,height:44,fill:iris})
  const disc=shape(eye,'circle',{fill:pupil})
  const glint=shape(eye,'circle',{fill:'#fffefa'})
  const reflection=shape(eye,'circle',{fill:'#fffdf0'})
  const lid=shape(group,'path',{'data-lid':side,fill:'none',stroke:'#b89b82','stroke-width':1.6,'stroke-linecap':'round'})
  eyes.push({eyeOpacity:eye,side,aperture,disc,glint,reflection,lid})
 }
 const muzzle=shape(svg,'g',{transform:'translate(96 167)'})
 shape(muzzle,'ellipse',{cx:0,cy:1,rx:13,ry:10,fill:'#f4e8df'})
 shape(muzzle,'path',{d:'M0 -9 V0',stroke:'#ac5961','stroke-width':2,fill:'none'})
 const lips=shape(muzzle,'path',{'data-mouth':'',fill:'#854952',stroke:'#ad5e66','stroke-width':1.6,'stroke-linejoin':'round'})
 const tongue=shape(muzzle,'ellipse',{cx:0,fill:'#f093a2'})
 shape(svg,'path',{d:'M86 152 C86 146 106 146 106 152 Q105 155 102 155 Q99 157 96 161 Q93 157 90 155 Q87 155 86 152',fill:gradient('nose',['#f8b7b8','#ef999f','#ae525c'])})
 parts.set(svg,{eyes,lips,tongue})
}
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
function curve(t,keys){
 for(let i=1;i<keys.length;i++){
  const [end,y]=keys[i],[start,x]=keys[i-1]
  if(t<=end)return x+(y-x)*ease((t-start)/(end-start))
 }
 return keys.at(-1)[1]
}
// Times relative to the change of move. The two reflections outlast the
// short open-mouth reaction in the second Bxg6 sequence of the recording.
const praiseLight=[[0,0],[.19,.04],[.36,.75],[.52,1],[2.36,1],[2.56,.96],[2.87,0]]
const praiseMouth=[[0,0],[.12,0],[.25,.63],[.39,1],[.63,.94],[.86,.01],[1.05,0],[1.18,.18],[1.34,0]]
const speech=[[0,0],[.12,.42],[.28,.62],[.59,.55],[.78,.15],[1.04,0],[1.97,0],[2.11,.22],[2.29,0]]
const curious=[[0,0],[.23,1],[1.58,.98],[2.32,0]]
const blinkTimes=[2.95,6.61,6.94,11.36,16.23,20.81,24.07,28.62]
const glance=[[0,0],[1.25,0],[1.4,1.15],[2.65,.95],[3.06,-.4],[5.6,-.32],[5.77,-1.1],[6.82,0],[10,0],[10.18,.94],[11.61,.1],[13.18,0],[13.39,1.6],[15.4,1.3],[16.35,-.2],[19,-.2],[19.19,-1.4],[20.94,0],[26.1,0],[26.27,.8],[28.71,0]]
export function catExpression(kind,t,ambient=t){
 const praise=['brilliant','great','summaryWon'].includes(kind)
 const a=ambient%31,light=praise?curve(t,praiseLight):0
 const focus=praise?light:curve(t,curious)
 const idle=ease((t-2.45)/.45)
 const wink=idle*curve(a,[[0,0],[12.8,0],[13.01,1],[14.89,.96],[15.25,0]])
 const soft=idle*curve(a,[[0,0],[4.34,0],[4.66,.2],[5.15,.18],[5.42,0],[12.67,0],[12.87,.29],[13.11,.29],[13.29,0],[22,0],[22.28,.2],[23.16,0]])
 function lid(delay){
  let closed=0
  for(const at of blinkTimes)if(a>=at&&a<at+.36)closed=Math.max(closed,curve(a-at-delay,[[0,0],[.082,1],[.119,1],[.25,.06],[.31,0]]))
  return closed*(1-light)*ease((t-.1)/.2)
 }
 return {left:clamp(1-soft-wink*.39-lid(0)),right:clamp(1-soft-lid(.011)),sparkle:light,focus,
  mouth:curve(t,praise?praiseMouth:speech),x:curve(a,glance)*1.45*(1-focus*.8)+curve(t,[[0,0],[.21,1.3],[.53,1.22],[.87,0]]),
  y:Math.sin(a*1.41)*.29-focus*.75+soft*2+curve(t,[[0,0],[.22,-.95],[.66,0],[1.36,.7],[1.8,0]]),
  pupil:14.35+1.5*light-3.2*(focus-light)+.32*Math.sin(a*1.58)}
}
export function renderCat(svg,pose){
 const {eyes,lips,tongue}=parts.get(svg)
 const {sparkle,focus,mouth}=pose
 for(const {eyeOpacity,side,aperture,disc,glint,reflection,lid} of eyes){
  const open=pose[side==='l'?'left':'right'],dir=side==='l'?1:-1
  // Only the lids cover the eye. The pupil stays round during every blink.
  const h=15.2+focus*2.8,w=19,top=2-(h+2)*open,base=2+(h-2)*Math.min(1,open*1.65)
  const edge=2-8*open*(1-open),inner=edge+(5-4*focus)*open
  const upper='M'+(-w*dir)+' '+edge+' C'+(-w*dir)+' '+(top*1.40)+' '+(w*dir)+' '+(top*1.40)+' '+(w*dir)+' '+inner
  aperture.setAttribute('d',upper+' C'+(w*dir*.7)+' '+(base*1.28)+' '+(-w*dir*.92)+' '+(base*1.4)+' '+(-w*dir)+' '+edge+'Z')
  eyeOpacity.style.opacity=ease(open/.16)
  lid.setAttribute('d','M-16 1 Q-1 5 16 1')
  lid.style.opacity=1-ease(open/.18)
  const x=dir*(2.5-focus*1.1)+pose.x,y=pose.y-.8
  disc.setAttribute('r',pose.pupil);disc.setAttribute('cx',x);disc.setAttribute('cy',y)
  glint.setAttribute('r',2.85+1.24*focus+1.81*sparkle)
  glint.setAttribute('cx',x*.5+4.2);glint.setAttribute('cy',y*.5-4)
  reflection.setAttribute('cx',x*.55-4.7);reflection.setAttribute('cy',y*.6+6.5)
  reflection.setAttribute('r',sparkle*3.12)
 }
 const w=9-2.6*mouth,h=mouth*10
 lips.setAttribute('d','M0 -1 Q'+w+' '+(2-h*.12)+' '+w+' '+(2+h*.4)+' Q0 '+(h*1.55-2)+' '+(-w)+' '+(2+h*.4)+' Q'+(-w)+' '+(2-h*.12)+' 0 -1Z')
 tongue.setAttribute('cy',h*.8);tongue.setAttribute('rx',5.1*mouth);tongue.setAttribute('ry',2.7*mouth)
}
const idleStart=performance.now()
let previousPose,lastFrame=0
export function animateCat(){
 const host=document.querySelector('.catFrames')
 if(!host)return
 const svg=catDrawing();host.replaceChildren(svg);prepare(svg)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,kind=host.dataset.kind,start=performance.now()
 const from=start-lastFrame<400?previousPose:null
 function frame(now){
  if(!host.isConnected)return
  const t=reduced?0:Math.max(0,(now-start)/1000),pose=catExpression(kind,t,reduced?0:(now-idleStart)/1000)
  if(from&&!reduced&&t<.19){
   const weight=ease(t/.19)
   for(const k of Object.keys(pose))pose[k]=from[k]+(pose[k]-from[k])*weight
  }
  previousPose=pose;lastFrame=now
  renderCat(svg,pose)
  host.dataset.frame=reduced?'idle0':String(Math.floor(t*60))
  host.dataset.state=reduced?'idle':t<2.87?(['brilliant','great','summaryWon'].includes(kind)?'celebrating':'speaking'):'idle'
  if(!reduced)requestAnimationFrame(frame)
 }
 frame(start)
}
