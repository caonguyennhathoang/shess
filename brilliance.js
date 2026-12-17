// The DOM board and video both use an 800-unit board and the same clock.
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>x*x*(3-2*x)
export function brilliantFrame(ctx,square,phase){
 if(phase<0||phase>=1)return
 const col=square%8,row=square>>3,x=col*100+50,y=row*100+50
 const enter=clamp(phase/.28),exit=ease(clamp((phase-.68)/.32))
 const pop=1-(1-enter)**3+.115*Math.sin(enter*Math.PI)
 const endX=col===7?776:x+39,endY=row===0?24:y-39
 const cx=x+(endX-x)*exit,cy=y+(endY-y)*exit
 const color='#15bca6'
 ctx.save()
 ctx.globalAlpha=clamp(phase*12)*(1-exit)*.76
 ctx.fillStyle=color
 ctx.fillRect(x-50,y-50,100,100)
 ctx.globalAlpha=clamp(phase*10)
 ctx.shadowColor='#10483e55';ctx.shadowBlur=3;ctx.shadowOffsetY=2
 const radius=23+(1-exit)*(17*pop)
 ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.fill()
 ctx.shadowColor='transparent'
 ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='1000 '+(radius*1.55)+'px Nunito,sans-serif'
 ctx.fillText('!!',cx,cy+radius*.07,radius*1.5)
 const scale=pop*(1-exit)
 const tx=Math.min(714,Math.max(86,x))
 ctx.translate(tx+(endX-tx)*exit,cy+(row===0?1:-1)*73*scale)
 ctx.scale(scale,scale)
 ctx.shadowColor='#16382c55';ctx.shadowBlur=6;ctx.shadowOffsetY=3
 ctx.beginPath();ctx.roundRect(-76,-22,152,44,22);ctx.fill()
 ctx.shadowColor='transparent';ctx.fillStyle='#089782';ctx.font='1000 27px Nunito,sans-serif'
 ctx.fillText('Thiên tài!',0,2,135)
 ctx.restore()
}

export function celebrate(board,cell,interval){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const square=Array.prototype.indexOf.call(board.querySelectorAll('.sq'),cell)
 const canvas=document.createElement('canvas'),badge=cell.querySelector('i')
 canvas.className='brilliantPop'
 canvas.setAttribute('aria-hidden','true')
 canvas.width=canvas.height=1200
 const ctx=canvas.getContext('2d')
 ctx.scale(1.5,1.5)
 board.append(canvas)
 badge.style.visibility='hidden'
 const delay=Math.min(190,interval*.32),duration=Math.min(990,interval-delay-12)
 const start=performance.now()+delay
 function frame(now){
  if(!canvas.isConnected)return
  const phase=(now-start)/duration
  if(phase>=1){canvas.remove();badge.style.visibility='';return}
  ctx.clearRect(0,0,800,800)
  brilliantFrame(ctx,square,phase)
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
