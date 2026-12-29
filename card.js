import {mateMarks} from './marks'
import {Chess} from 'chess.js'
import {panel} from './panel'
import {stats} from './stats'
import {openingInfo} from './openings'
import {videoStudio} from './video'

const sizes={'16:9':[1600,900],'1:1':[1200,1200],'4:5':[1200,1500],'9:16':[1080,1920]}
const fields={board:'Bàn cờ',graph:'Biểu đồ',players:'Người chơi',accuracy:'Độ chính xác',rating:'Mức cờ',moves:'Loại nước đi',phases:'Theo giai đoạn',opening:'Khai cuộc'}
const symbols={brilliant:'!!',great:'!',best:'★',excellent:'✓',good:'✓',book:'▤',forced:'→',inaccuracy:'?!',mistake:'?',miss:'×',blunder:'??'}
async function image(src){
 const img=new Image();img.crossOrigin='anonymous';img.src=src
 await img.decode();return img
}
export async function share(item,r,types,avatars,playback){
 const dialog=panel('Chia sẻ đánh giá ván đấu',true)
 dialog.classList.add('sharing')
 const body=document.createElement('div')
 dialog.querySelector('.content').append(body)
 body.innerHTML='<div class="composer"><div class="preview">Đang tạo ảnh…</div><div class="cardSettings"><b>Tỉ lệ ảnh</b><div class="ratios">'+
 Object.keys(sizes).map(k=>'<button data-ratio="'+k+'" aria-pressed="'+(k==='16:9')+'">'+k+'</button>').join('')+
 '</div><b>Hiển thị</b><div class="cardFields">'+Object.entries(fields).map(([k,v])=>'<label><input type="checkbox" name="'+k+'" '+(['phases','opening'].includes(k)?'':'checked')+'>'+v+'</label>').join('')+
 '</div><select aria-label="Loại nước đi" name="detail"><option value="short">Nước nổi bật</option><option value="all">Tất cả nước đi</option></select></div></div>'+
 '<div class="sharebar"><button data-c="save" disabled>Tải PNG</button>'+(item.rules==='imported'?'':'<button data-c="copy" disabled>Sao chép link</button>')+'<button data-c="share" disabled>Chia sẻ</button></div><small role="status"></small>'
 const status=body.querySelector('small')
 try{
 await document.fonts.ready
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d')
 function rect(x,y,w,h,color,radius=0){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,radius);ctx.fill()}
 function label(s,x,y,size,color='#fff',align='center',max=600,weight=900){
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=weight+' '+size+'px Nunito, sans-serif';ctx.fillStyle=color;ctx.fillText(s,x,y,max)
 }
 const players=[item.white,item.black],game=new Chess(r.moves.at(-1).move.fenAfter),grid=game.board().flat(),pieces={}
 const marks=mateMarks(game)
 const crown=await image('/crown.svg'),brand=await image('/brand/shess-192.png')
 for(const mark of marks)mark.img=await image('/'+mark.kind+'.svg')
 await Promise.all(['w','b'].flatMap(side=>[...'KQRBNP'].map(async kind=>{
  const k=side+kind
  pieces[k]=await image('/pieces/'+k+'.svg')
 })))
 const photos=await Promise.all(players.map(p=>avatars[p.username]?image(avatars[p.username]).catch(()=>null):null))
 const {accuracy,phases}=stats(item,r),opening=openingInfo(r,item)
 const sides=['w','b']
 const counts=Object.keys(types).map(k=>({k,title:types[k][0],values:sides.map(c=>r.moves.filter(x=>x.cls===k&&x.move.color===c).length)}))
 function board(left,top,size){
  ctx.save();ctx.translate(left,top);ctx.scale(size/900,size/900)
  ctx.beginPath();ctx.rect(0,0,900,900);ctx.clip()
  grid.forEach((p,j)=>{
   const x=j%8*112.5,y=(j>>3)*112.5
   rect(x,y,113,113,(j+(j>>3))%2?'#779556':'#eeeed2')
   if(p)ctx.drawImage(pieces[p.color+p.type.toUpperCase()],x,y,112.5,112.5)
   const ink=(j+(j>>3))%2?'#eeeed2':'#779556'
   if(j%8===0)label(8-(j>>3),x+12,y+13,20,ink)
   if(j>=56)label('abcdefgh'[j%8],x+101,y+100,20,ink)
  })
  for(const {img,x,y} of marks)ctx.drawImage(img,x*112.5,y*112.5,63,63)
  ctx.restore()
 }
 function graph(x,y,w,h){
  rect(x,y,w,h,'#4b4a48',10)
  ctx.save();ctx.clip();ctx.beginPath();ctx.moveTo(x,y+h)
  r.scores.forEach((e,j)=>ctx.lineTo(x+w*j/r.moves.length,y+h/2*(1-Math.tanh((e.kind==='cp'?e.cp/100:e.winner==='w'?22:-22)/4))))
  ctx.lineTo(x+w,y+h);ctx.fillStyle='#efefeb';ctx.fill();rect(x,y+h/2,w,2,'#999');ctx.restore()
 }
 const inputs=[...body.querySelectorAll('.cardFields input')],detail=body.querySelector('select')
 function draw(){
  status.textContent=''
  const on=Object.fromEntries(inputs.map(el=>[el.name,el.checked]))
  const total=inputs.filter(el=>el.checked).length
  inputs.forEach(el=>el.disabled=total===1&&el.checked)
  detail.disabled=!on.moves
  const ratio=body.querySelector('[aria-pressed=true]').dataset.ratio
  const [w,h]=sizes[ratio]
  canvas.width=w;canvas.height=h
  rect(0,0,w,h,'#1e211d')
  const rows=[]
  if(on.accuracy)rows.push({title:'Độ chính xác',values:sides.map(c=>accuracy[c]?.toFixed(1)??'—')})
  if(on.rating)rows.push({title:'Mức cờ',values:players.map(p=>p.rating??'—')})
  if(on.phases)for(const phase of phases)if(phase.total)rows.push({title:phase.label,values:phase.values.map(v=>v.count?Math.round(v.value)+'%':'—')})
  if(on.moves)rows.push(...counts.filter(({k})=>detail.value==='all'||!['excellent','good','book','forced','inaccuracy'].includes(k)))
  // Fit the board independently so its squares always stay square.
  const side=on.board&&w>h
  const header=on.players?180:rows.length?58:0
  const footer=on.opening?66:header?54:0
  const units=header+rows.length*59+(on.graph?142:0)+footer
  if(!units){const s=Math.min(w,h);board((w-s)/2,(h-s)/2,s);return}
  const size=!on.board?0:side?Math.min(h,w*.56):Math.min(w,h*(units<350?.72:.52),Math.max(h*.34,h-units*.96))
  const areaW=w-(side?size:0),areaH=h-(side?0:size)
  const scale=Math.min((areaW-56)/640,(areaH-40)/units,2)
  const width=Math.min((areaW-56)/scale,1080)
  const gap=on.board&&!side?Math.min(30,areaH-units*scale):0
  const top=(areaH-units*scale-gap)/2
  if(on.board)board(side?0:(w-size)/2,side?(h-size)/2:top,size)
  ctx.save()
  ctx.translate(w-areaW/2-width*scale/2,h-areaH+top+gap)
  ctx.scale(scale,scale)
  const column=j=>width*(.54+j*.305)
  let y=0
  if(on.graph){graph(0,y,width,110);y+=142}
  if(header){
   if(on.players)y+=2
   players.forEach((p,j)=>{
    const x=column(j)
    if(!on.players){label(j?'Đen':'Trắng',x,y+29,27);return}
    rect(x-60,y,120,120,p.result==='win'?'#96cb50':'#090a09',16)
    ctx.save();rect(x-55,y+5,110,110,'#d9ded0',12);ctx.clip();ctx.drawImage(photos[j]||pieces[sides[j]+'P'],x-55,y+5,110,110);ctx.restore()
    if(p.result==='win')ctx.drawImage(crown,x-19,y-21,38,30)
    label(p.username,x,y+148,25,'white','center',width*.287,800)
   })
   y+=header-(on.players?2:0)
  }
  for(const {title,k,values} of rows){
   const cy=y+29,col=k&&types[k][1]
   label(title,0,cy,26,'#c1c2bc','left',width*.415,700)
   values.forEach((v,j)=>{
    const x=column(j)
    if(!k)rect(x-66,cy-23,132,46,j?'#090a09':'#f4f4f0',9)
    label(v,x,cy,31,col||(j?'white':'#191c18'))
   })
   if(k){rect(width*.6925-20,cy-20,40,40,col,20);label(symbols[k],width*.6925,cy,24)}
   y+=59
  }
  if(on.opening){
   rect(0,y+8,width,2,'#42473d')
   label('Khai cuộc: '+[opening.eco,opening.name].filter(Boolean).join(' · '),width/2,y+41,26,'#c6e9a4','center',width)
  }else if(footer){
   ctx.drawImage(brand,width/2-77,y+8,45,45)
   label('Shess',width/2+16,y+32,32)
  }
  ctx.restore()
 }
 draw()
 body.querySelector('.preview').replaceChildren(canvas)
 body.querySelectorAll('[data-c]').forEach(el=>el.disabled=false)
 body.onchange=draw
 body.onclick=async e=>{
  if(e.target.dataset.ratio){
   body.querySelectorAll('[data-ratio]').forEach(el=>el.setAttribute('aria-pressed',String(el===e.target)))
   draw();return
  }
  const a=e.target.dataset.c
  if(!a)return
  try{
   if(a==='copy'){
    if(window.VanCo)window.VanCo.copy(item.url)
    else await navigator.clipboard.writeText(item.url)
    status.textContent='Đã sao chép liên kết ván gốc.';return
   }
   const png=canvas.toDataURL('image/png')
   if(window.VanCo)return window.VanCo.picture(png.split(',')[1],a==='share')
   if(a==='share'){
    const file=new File([await new Promise(resolve=>canvas.toBlob(resolve))],'Shess.png',{type:'image/png'})
    if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file],title:'Shess'})
    status.textContent='Đã tải ảnh để bạn gửi.'
   }
   const link=document.createElement('a');link.href=png;link.download='Shess.png';link.click()
  }catch(err){if(err.name!=='AbortError')status.textContent='Không thể thực hiện. Bạn có thể tải ảnh PNG.'}
 }
 videoStudio(dialog,body,{item,r,types,pieces,photos,marks,symbols,crown,brand,...playback})
 }catch(e){body.textContent='Không tạo được ảnh. Hãy mở lại bảng chia sẻ.';console.error(e)}
}
