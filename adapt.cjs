const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
let a=read('app.js').replace('updateBoard,centerMove','position,centerMove').replace("import {Chess} from 'chess.js'","import {Play,Pause} from 'lucide'")
.replace(/function board\(\)[\s\S]*?function arrow/,read('board.tmp')+'\nfunction arrow')
.replace("button('next',icon(ChevronRight),'Tiến')","button('auto',icon(Play),'Tự phát')+button('next',icon(ChevronRight),'Tiến')")
.replace("button('last',icon(ChevronsRight),'Về cuối')","button('last',icon(ChevronsRight),'Về cuối')+button('speed',rate+'×','Tốc độ phát')")
.replace(" let el=$('.active')"," paint()\n let el=$('.active')")
.replace('function go(j,showHint=false){','function go(j,showHint=false,instant=false){')
.replace("if(mode!=='play'||!$('.play')){mode='play';draw();return}","if(mode!=='play'||!$('.play')){mode='play';hint=true;draw();go(i,false,instant);return}")
.replace(/ next.innerHTML=board\(\)[\s\S]*? const track=/," paint(delta,instant)\n const track=")
.replace("centerMove(track.children[i],Math.abs(delta)<=2)","centerMove(track.children[i],!instant&&Math.abs(delta)<=2)")
.replace('root.onsubmit=e=>{',read('auto.tmp')+'\nroot.onsubmit=e=>{playback(false);')
.replace(" if(e.target.closest('#graph'))",` if(a==='auto')return playback(!timer)
 if(a==='speed'){
  rate=rate===1?1.5:rate===1.5?2:rate===2?.5:1
  $('[data-a=speed]').textContent=rate+'×'
  if(timer)playback(true)
  return
 }
 if(timer&&(a||e.target.closest('#graph')))playback(false)
 if(e.target.closest('#graph'))`)
.replace("if(e.key==='ArrowLeft')go(i-1);if(e.key==='ArrowRight')go(i+1)","if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(timer)playback(false);go(i+(e.key==='ArrowLeft'?-1:1),false,true)}")
.replace("d[i+1][0]","d[hint?i:i+1][0]")
fs.writeFileSync('app.js',a)
let css=read('public/style.css').split('.sq .ghost')[0].replace('.meter div{background:#fafafa;width:100%}', '.meter div{background:#fafafa;width:100%;height:100%;transform-origin:bottom}').replace(/^\.sq img.*$/m,'').replace(/^button:hover.*$/m,'').replace(/^\.green:hover.*$/m,'').replace('.track button:hover,.track .active','.track .active')
fs.writeFileSync('public/style.css',css+read('motion.tmp'))
let test=read('test-motion.cjs').replace(/const actual=[\s\S]*?if\(arr.join/,`const actual=Array(64).fill('.')
 for(const img of base.querySelectorAll('.men img')){
  if(img.dataset.at==='-1')continue
  const id=img.src.slice(-6,-4)
  actual[img.dataset.at]=id[0]==='w'?id[1]:id[1].toLowerCase()
 }
 if(arr.join`).replace("'.ghost'","'.outgoing'")
fs.writeFileSync('test-motion.cjs',test)
