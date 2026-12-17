import {replay} from './replay'
import {encode,deliver} from './encode'
import {soundtrack} from './soundtrack'
import {videoTiming} from './video-timing'

const sizes={'16:9':[1280,720],'4:3':[1120,840],'1:1':[960,960],'4:5':[864,1080],'3:4':[840,1120],'2:3':[768,1152],'9:16':[720,1280],'3:2':[1152,768]}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function choices(key,items,initial){
 return '<div class="ratios">'+Object.entries(items).map(([v,s])=>'<button data-'+key+'="'+v+'" aria-pressed="'+(v===initial)+'">'+s+'</button>').join('')+'</div>'
}
export function videoStudio(dialog,png,opts){
 const {r,rate,speeds}=opts,n=r.moves.length,normal=n*1.4
 const tabs=document.createElement('div'),ui=document.createElement('div')
 tabs.className='mediaTabs'
 tabs.innerHTML=choices('format',{photo:'Ảnh',video:'Video'},'photo')
 png.before(tabs);png.after(ui);ui.hidden=true;ui.className='movie'
 const min=Math.max(1,Math.ceil(n/10))
 ui.innerHTML='<div class="composer"><div class="monitor"><div class="preview"><canvas></canvas></div>'+
 '<div class="scrubber"><button data-op="play">Phát</button><input type="range" aria-label="Tua video" min="0" max="1" step="any" value="0"><output></output></div></div>'+
 '<fieldset class="cardSettings"><b>Tỉ lệ video</b>'+choices('ratio',Object.fromEntries(Object.keys(sizes).map(x=>[x,x])),'16:9')+
 '<b>Trọng tâm</b>'+choices('focus',{board:'Bàn cờ',moves:'Nước đi'},'board')+
 '<b>Thời gian phát</b>'+choices('timing',{speed:'Tốc độ',duration:'Thời lượng'},'speed')+
 '<select aria-label="Tốc độ video">'+speeds.map(x=>'<option value="'+x+'" '+(x===rate?'selected':'')+'>'+x+'×</option>').join('')+'</select>'+
 '<label hidden>Thời lượng (giây)<input type="number" min="'+min+'" max="'+Math.max(600,min)+'" step="1" value="'+Math.max(30,min)+'"></label>'+
 '<p></p><div class="movieFields">'+
 '<label><input type="checkbox" name="elo" checked>Elo</label>'+
 '<label><input type="checkbox" name="opening" checked>Khai cuộc</label>'+
 '<label><input type="checkbox" name="explain" checked>Giải thích</label>'+
 '<label><input type="checkbox" name="sound" checked>Âm thanh</label>'+
 '<div class="flexMode" role="group" aria-labelledby="flexHeading">'+
 '<b id="flexHeading">Flex</b>'+
 '<label><input type="checkbox" name="great">Tuyệt</label>'+
 '<label><input type="checkbox" name="brilliant">Thiên tài</label>'+
 '<label><input type="checkbox" name="mate">Chiếu bí</label>'+
 '<label><input type="checkbox" name="opponent" checked>Cả đối thủ</label></div></div>'+
 '</fieldset></div><div class="sharebar"><button data-op="export">Tạo video</button><button data-op="cancel" hidden>Hủy</button>'+
 '<button data-op="save" hidden>Tải video</button><button data-op="share" hidden>Chia sẻ</button></div><small role="status"></small>'
 const $=s=>ui.querySelector(s),canvas=$('canvas'),slider=$('[type=range]'),duration=$('[type=number]'),speed=$('select')
 const action=k=>$('[data-op='+k+']'),status=$('small'),timing=$('label')
 let render,seconds,focus,show,plan,pos=0,id=0,file=null,job=null
 const selected=k=>$('[data-'+k+'][aria-pressed=true]').dataset[k]
 function paint(value){
  pos=value;slider.value=value
  $('output').textContent=clock(seconds*value)+' / '+clock(seconds)
  render(value,plan,focus,show)
 }
 let audio,silence
 function stop(){silence?.();silence=null;cancelAnimationFrame(id);id=0;action('play').textContent='Phát'}
 function toggle(){
  if(id)return stop()
  if(pos>=1)pos=0
  if(show.sound){
   audio??=new AudioContext()
   audio.resume()
   silence=soundtrack(r.moves,plan).play(audio,audio.destination,pos*seconds)
  }
  const start=performance.now()-pos*seconds*1000
  function loop(now){
   paint(Math.min(1,Math.max(0,(now-start)/seconds/1000)))
   if(pos===1)stop()
   else id=requestAnimationFrame(loop)
  }
  action('play').textContent='Dừng';id=requestAnimationFrame(loop)
 }
 function controls(){
  const busy=!!job
  $('fieldset').disabled=slider.disabled=busy
  tabs.querySelectorAll('button').forEach(b=>b.disabled=busy)
  action('play').disabled=busy
  action('export').hidden=busy||!!file
  action('cancel').hidden=!busy
  action('share').hidden=action('save').hidden=busy||!file
  if(file)action('save').textContent='Tải '+file.name.split('.').pop().toUpperCase()
 }
 function update(){
  const resume=!!id
  stop();file=null;status.textContent='';controls()
  show=Object.fromEntries([...ui.querySelectorAll('[type=checkbox]')].map(el=>[el.name,el.checked]))
  show.owner=opts.owner
  const custom=selected('timing')==='duration'
  timing.hidden=!custom;speed.hidden=custom
  const ok=!custom||duration.value!==''&&duration.validity.valid
  action('export').disabled=action('play').disabled=!ok
  const previous=plan?.locate(pos)
  plan=videoTiming(r.moves,custom&&ok?duration.valueAsNumber:normal/Number(speed.value),show,custom)
  seconds=plan.seconds
  if(previous&&pos>0&&pos<1)pos=plan.position(previous)
  focus=selected('focus')
  const rateText=!custom?speed.value:Number((normal/seconds).toFixed(2))
  $('p').textContent=ok?Number(seconds.toFixed(2))+' giây  ·  '+rateText+'×  ·  '+n+' lượt đi'+
   (show.brilliant||show.great||show.mate?'  ·  '+(plan.count?plan.count+' điểm nhấn':'Không có nước phù hợp'):''):'Nhập từ '+min+' đến '+duration.max+' giây.'
  const [w,h]=sizes[selected('ratio')]
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  render??=replay(canvas,opts)
  paint(pos)
  if(resume&&ok)toggle()
 }
 function press(el){for(const b of el.parentElement.children)b.setAttribute('aria-pressed',String(b===el))}
 tabs.onclick=e=>{
  if(!e.target.dataset.format||job)return
  press(e.target);stop()
  png.hidden=e.target.dataset.format==='video';ui.hidden=!png.hidden
  if(!ui.hidden&&!render){update();toggle()}
 }
 slider.oninput=()=>{stop();paint(slider.valueAsNumber)}
 speed.onchange=duration.oninput=update
 $('.movieFields').onchange=update
 ui.onclick=async e=>{
  const el=e.target,op=el.dataset.op
  if(op==='cancel'){job?.abort();return}
  if(job)return
  if(el.matches('button[aria-pressed]')){press(el);update();return}
  if(op==='play')return toggle()
  if(!['export','save','share'].includes(op))return
  stop();job=new AbortController();controls()
  const {signal}=job
  try{
   if(op==='export'){
    status.textContent='Đang chuẩn bị video…'
    const track=show.sound?soundtrack(r.moves,plan):null
    file=await encode(canvas,seconds,f=>{paint(f);status.textContent='Đang tạo video · '+Math.floor(f*100)+'%'},signal,track)
    status.textContent='Video đã sẵn sàng · '+(file.size/1048576).toFixed(1)+' MB'
   }else status.textContent=await deliver(file,op==='share',signal)
  }catch(err){
   if(!signal.aborted)console.warn(err)
   status.textContent=signal.aborted?'Đã hủy.':err.name==='AbortError'?'':'Không thể tạo hoặc lưu video. '+err.message
  }finally{job=null;controls()}
 }
 dialog.addEventListener('close',()=>{stop();audio?.close();job?.abort();file=null})
}
