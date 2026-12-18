import {timeline} from './motion'
import {bubble,brief} from './ideas'
import {gameAccuracy} from './upstream/src/lib/review/accuracy'
import {expectedScore} from './upstream/src/lib/review/classify'
import {mateMarks} from './marks'
import {Chess} from 'chess.js'
import {sideOpenings} from './openings'
import {brilliantFrame} from './brilliance'

// Only the moves already played contribute. Archive accuracy is a whole-game
// metric, so never substitute it for a running score, even on the last frame.
export function checkpoints(r,types){
 const rows=[],counts=Object.fromEntries(Object.keys(types).map(k=>[k,[0,0]]))
 const snapshot=()=>({accuracy:gameAccuracy(rows),counts:{...counts}})
 const states=[snapshot()]
 r.moves.forEach((e,i)=>{
  const {move,cls,bestUci}=e
  const before=expectedScore(r.scores[i],move.color)
  const after=Number.isFinite(e.loss)?before-e.loss:bestUci===move.uci?before:expectedScore(r.scores[i+1],move.color)
  rows.push({move,cls,bestUci,before,after,evalBefore:r.scores[i],evalAfter:r.scores[i+1]})
  counts[cls]=counts[cls].slice()
  counts[cls][move.color==='w'?0:1]++
  states.push(snapshot())
 })
 return states
}

const ink='#f5f6ee',lime='#bce88c',muted='#bcc6b7'
const index=s=>8*(8-Number(s[1]))+s.charCodeAt(0)-97
export function replay(canvas,{r,item,pieces,photos,flip,types,symbols,marks,num,fmt,crown,brand}){
 const opening=sideOpenings(r,item)
 const ctx=canvas.getContext('2d',{alpha:false}),states=timeline(r.moves),n=r.moves.length
 const scores=checkpoints(r,types),tips=new Map(),players=[item.white,item.black]
 const resultMarks=mateMarks(new Chess(r.moves[n-1].move.fenAfter),flip)
 const view=j=>flip?63-j:j
 const rect=(x,y,w,h,c,d=0)=>{
  ctx.fillStyle=c
  if(!d)return ctx.fillRect(x,y,w,h)
  ctx.beginPath();ctx.roundRect(x,y,w,h,d);ctx.fill()
 }
 function text(s,x,y,size,c=ink,max=800,align='left',weight=850){
  ctx.font=weight+' '+size+'px Nunito, sans-serif'
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c
  ctx.fillText(s,x,y,max)
 }
 function badge(k,x,y,d){
  rect(x-d/2,y-d/2,d,d,types[k][1],d/2)
  text(symbols[k],x,y+1,d*.61,'white',d*.85,'center',1000)
 }
 function board(x,y,size,k,t,phase){
  ctx.save();ctx.translate(x,y);ctx.scale(size/800,size/800)
  const e=r.moves[k-1],m=e?.move
  const a=m?view(index(m.from)):-1,b=m?view(index(m.to)):-1
  for(let j=0;j<64;j++){
   const left=j%8*100,top=(j>>3)*100,dark=(j+(j>>3))%2
   rect(left,top,101,101,dark?'#779556':'#eeeed2')
   if(j===a||j===b)rect(left,top,101,101,types[e.cls][1]+'88')
   const c=dark?'#eeeed2':'#547337'
   if(!left)text(8-(view(j)>>3),left+5,top+13,18,c)
   if(top===700)text('abcdefgh'[view(j)%8],left+96,top+89,18,c,24,'right')
  }
  function draw(p,i){
   const old=states[Math.max(0,k-1)][i]
   if(old.at<0||p.at<0&&t===1)return
   const start=view(old.at),end=p.at<0?start:view(p.at)
   const xx=(start%8+(end%8-start%8)*t)*100,yy=((start>>3)+((end>>3)-(start>>3))*t)*100
   if(p.at<0)ctx.globalAlpha=1-t
   ctx.drawImage(pieces[t<.95?old.kind:p.kind],xx,yy,100,100)
   ctx.globalAlpha=1
  }
  const active=states[k].findIndex(p=>p.at===index(m?.to||'a1'))
  states[k].forEach((p,i)=>{if(i!==active)draw(p,i)})
  if(active>=0)draw(states[k][active],active)
  if(e?.cls==='brilliant'&&phase<1)brilliantFrame(ctx,b,phase)
  else if(m&&t>.85)badge(e.cls,Math.min(776,b%8*100+91),Math.max(24,(b>>3)*100+9),46)
  if(k===n&&t===1)for(const mark of resultMarks){
   const img=marks.find(x=>x.kind===mark.kind)?.img
   if(img)ctx.drawImage(img,mark.x*100,mark.y*100,56,56)
  }
  ctx.restore()
 }
 function graph(x,y,w,h,k){
  const xx=j=>x+w*j/n,yy=j=>{
   const e=r.scores[j]
   return y+h*(.5-.46*Math.tanh((e.kind==='cp'?e.cp/100:e.winner==='w'?20:-20)/4))
  }
  ctx.save();rect(x,y,w,h,'#30362f',12);ctx.clip()
  rect(x,y,xx(k)-x,h,'#52564f')
  ctx.beginPath();ctx.moveTo(x,y+h)
  for(let j=0;j<=k;j++)ctx.lineTo(xx(j),yy(j))
  ctx.lineTo(xx(k),y+h);ctx.closePath();ctx.fillStyle='#edefe8';ctx.fill()
  rect(x,y+h/2,w,1.5,'#8a9086')
  for(let j=1;j<=k;j++){
   const key=r.moves[j-1].cls
   if(['great','brilliant','mistake','miss','blunder'].includes(key))rect(xx(j)-5,yy(j)-5,10,10,types[key][1],5)
  }
  rect(Math.min(x+w-4,xx(k)),y,4,h,lime);ctx.restore()
 }
 function table(x,y,w,h,k){
  const keys=Object.keys(types),row=h/(keys.length+1),font=Math.min(row*.56,w*.062,29)
  const left=x+w*.72,right=x+w*.93
  text('Loại nước đi',x,y+row/2,font,muted,w*.59)
  for(const [j,label] of ['Trắng','Đen'].entries())text(label,j?right:left,y+row/2,font*.86,muted,w*.17,'center')
  keys.forEach((key,i)=>{
   const cy=y+(i+1.5)*row,[title,c]=types[key]
   if(r.moves[k-1]?.cls===key)rect(x-6,cy-row*.48,w+12,row*.96,c+'28',9)
   badge(key,x+font*.7,cy,font*1.34)
   text(title,x+font*1.7,cy,font,ink,w*.545)
   scores[k].counts[key].forEach((v,j)=>text(v,j?right:left,cy,font*1.14,v?c:'#858e82',w*.14,'center'))
  })
 }
 function recent(x,y,w,h,k){
  const rows=Math.max(1,Math.floor(h/56)),rh=h/rows
  const start=Math.max(0,Math.ceil(k/2)-rows)*2
  for(let j=start;j<Math.min(k,start+2*rows);j++){
   const {move,cls}=r.moves[j],col=j%2
   const left=x+col*(w+8)/2,top=y+Math.floor((j-start)/2)*rh,width=(w-8)/2
   const size=Math.min(26,rh*.47,width*.16)
   rect(left,top,width,rh-6,j===k-1?'#405539':'#252c25',9)
   text(col?move.san:num(move),left+12,top+rh/2-3,size,ink,width-size*1.6-24)
   badge(cls,left+width-size,top+rh/2-3,size*1.32)
  }
 }
 function commentary(x,y,w,h,k){
  if(h>=370){
   const box=Math.min(h*.59,358)
   recent(x,y+box+18,w,h-box-18,k)
   h=box
  }
  const e=r.moves[k-1],fs=Math.min(39,h*.23,w*.068)
  rect(x,y,w,h,'#f4f5ef',16)
  if(!e){
   text('Bắt đầu ván đấu',x+20,y+h/2,fs,'#23291f',w-40)
   return
  }
  const cy=y+fs*.99
  badge(e.cls,x+fs*1.05,cy,fs*1.25)
  text(num(e.move)+' · '+types[e.cls][0],x+fs*1.95,cy,fs,'#23291f',w*.76-fs*2)
  text(fmt(r.scores[k]),x+w-16,cy,fs*.92,'#38432e',w*.21,'right')
  if(!tips.has(k)){
   const node=document.createElement('div')
   node.innerHTML=bubble(r,k-1,false)
   const list=[...node.querySelectorAll('li')].map(el=>el.textContent)
   tips.set(k,list.length?list:[node.textContent||brief(e,false,false)])
  }
  let lines=[],font=Math.min(34,fs*.94)
  const space=h-fs*1.87-10
  for(;font>10;font--){
   ctx.font='700 '+font+'px Nunito, sans-serif'
   lines=[]
   for(const s of tips.get(k)){
    let str=''
    for(const word of s.split(/\s+/)){
     const trial=str?str+' '+word:word
     if(str&&ctx.measureText(trial).width>w-38){lines.push(str);str=word}
     else str=trial
    }
    if(str)lines.push(str)
   }
   if(lines.length*font*1.32<=space)break
  }
  const lh=Math.min(space/lines.length,font*1.32)
  lines.forEach((s,i)=>text(s,x+19,y+fs*1.87+lh*(i+.5),font,'#30372f',w-38,'left',700))
 }
 function compact(x,y,w,h,k){
  const e=r.moves[k-1],size=Math.min(36,w*.064,h*.49)
  rect(x,y,w,h,'#293127',12)
  if(e){
   badge(e.cls,x+size,y+h/2,size*1.35)
   text(num(e.move)+' · '+types[e.cls][0],x+size*2,y+h/2,size,ink,w*.76-size*2)
  }else text('Bắt đầu ván đấu',x+16,y+h/2,size,ink,w*.7)
  text(fmt(r.scores[k]),x+w-16,y+h/2,size,lime,w*.21,'right')
 }
 return function render(fraction,plan,focus,show){
  const W=canvas.width,H=canvas.height,scale=Math.min(W,H)/960,w=W/scale,h=H/scale
  ctx.setTransform(scale,0,0,scale,0,0)
  rect(0,0,w,h,'#171c17')
  const {index,t,phase}=plan.locate(fraction)
  const ply=fraction===0?0:index+1,done=t>=.5?ply:Math.max(0,ply-1)
  const wide=w>h*1.28,tall=h>w*1.55,big=focus==='board'
  const bottom=h-52,pad=24,gap=24,top=show.opening?144:112,area=bottom-top
  players.forEach((p,j)=>{
   const x=pad+j*w/2,a=scores[done].accuracy[j?'b':'w']
   if(p.result==='win')rect(x-5,16,76,76,'#9cd05e',16)
   rect(x,21,66,66,j?'#555852':'#e6eddf',12)
   ctx.save();ctx.clip();ctx.drawImage(photos[j]||pieces[j?'bP':'wP'],x,21,66,66);ctx.restore()
   if(p.result==='win')ctx.drawImage(crown,x+14,0,38,29)
   text(p.username,x+80,42,29,ink,w/2-278)
   text((j?'Đen':'Trắng')+(show.elo&&p.rating?'  ·  '+p.rating:''),x+80,76,21,muted)
   const end=x+w/2-48
   text('Độ chính xác',end,32,19,muted,140,'right')
   text(a==null?'—':a.toFixed(1).replace('.',',')+'%',end,70,36,lime,144,'right')
   if(show.opening){
    const inset=w<1000?0:80
    text('Khai cuộc: '+opening[j?'b':'w'],x+inset,115,22,lime,end-x-inset)
   }
  })
  if(wide){
   const size=Math.min(area,w*(big?.56:.43)),x=size+pad+gap,width=w-x-pad
   board(pad,top+(area-size)/2,size,ply,t,phase)
   const split=Math.min(width*.47,410)
   if(!show.explain){
    const bar=72,gh=big?143:183
    compact(x,top,width,bar,done)
    graph(x,top+bar+16,width,gh,done)
    const y=top+bar+gh+32
    if(width>735){
     recent(x,y,width-split-gap,bottom-y,done)
     table(w-pad-split,y,split,bottom-y,done)
    }else table(x,y,width,bottom-y,done)
   }else if(width>735){
    table(w-pad-split,top,split,area,done)
    graph(x,top,width-split-gap,192,done)
    commentary(x,top+216,width-split-gap,area-216,done)
   }else{
    const ch=big?188:243
    commentary(x,top,width,ch,done)
    graph(x,top+ch+16,width,91,done)
    table(x,top+ch+117,width,area-ch-117,done)
   }
  }else if(tall){
   const size=big?w-pad*2:w*.78,base=top+size+gap
   board((w-size)/2,top,size,ply,t,phase)
   table(560,base,w-560-pad,bottom-base,done)
   if(show.explain){
    graph(pad,base,510,124,done)
    commentary(pad,base+144,510,bottom-base-144,done)
   }else{
    compact(pad,base,510,76,done)
    graph(pad,base+94,510,177,done)
    recent(pad,base+290,510,bottom-base-290,done)
   }
  }else{
   const size=Math.min(area-(show.explain?(big?240:314):(big?185:230)),w*(big?.63:.54))
   board(pad,top,size,ply,t,phase)
   table(pad+size+gap,top,w-size-2*pad-gap,size,done)
   const rest=area-size-gap,gh=show.explain?Math.min(128,rest*.27):Math.min(194,rest-90)
   graph(pad,top+size+gap,w-2*pad,gh,done)
   if(show.explain)commentary(pad,top+size+gap+gh+14,w-2*pad,rest-gh-14,done)
   else{
    const y=top+size+gap+gh+14
    compact(pad,y,w-2*pad,76,done)
    if(bottom-y>148)recent(pad,y+92,w-2*pad,bottom-y-92,done)
   }
  }
  if(brand)ctx.drawImage(brand,pad,h-42,34,34)
  text('Shess',pad+(brand?39:0),h-24,24,lime)
  rect(145,h-27,w-348,6,'#424a40',3)
  rect(145,h-27,(w-348)*fraction,6,lime,3)
  const result=done===n?(item.white.result==='win'?'1–0':item.black.result==='win'?'0–1':'½–½'):''
  text((result?result+'   ':'')+done+' / '+n,w-pad,h-24,23,ink,174,'right')
 }
}
