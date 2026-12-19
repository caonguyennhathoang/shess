// Convert the isolated UI capture and prepare small README previews.
// Usage: node scripts/prepare-demo.cjs /path/to/ffmpeg
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const root=path.resolve(__dirname,'..'),dir=path.join(root,'test-results/demo')
const ffmpeg=path.resolve(process.argv[2]||'ffmpeg.exe')
const notes=JSON.parse(fs.readFileSync(path.join(dir,'capture-notes.json'),'utf8'))
function run(args){const p=cp.spawnSync(ffmpeg,['-hide_banner','-y',...args],{cwd:dir,encoding:'utf8',windowsHide:true});if(p.status!==0)throw Error(p.stderr);return p}
const probe=cp.spawnSync(ffmpeg,['-hide_banner','-i','walkthrough.webm'],{cwd:dir,encoding:'utf8',windowsHide:true})
const time=probe.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/)
if(!time)throw Error('Missing capture duration')
const raw=Number(time[1])*3600+Number(time[2])*60+Number(time[3])
const offset=Math.max(0,raw-notes.duration),length=notes.duration-.4
const stamp=s=>{const cs=Math.round(s*100);return Math.floor(cs/360000)+':'+String(Math.floor(cs/6000)%60).padStart(2,'0')+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0')}
const ass='[Script Info]\nScriptType: v4.00+\nPlayResX: 1360\nPlayResY: 976\n'+
 '[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'+
 'Style: Default,Arial,25,&H00FFFFFF,&H000000FF,&H00101510,&H00101510,0,0,0,0,100,100,0,0,1,0,0,2,30,30,24,1\n'+
 '[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'+
 notes.scenes.map((s,i)=>'Dialogue: 0,'+stamp(s.start)+','+stamp(Math.min(length,notes.scenes[i+1]?.start??length))+',Default,,0,0,0,,'+s.title).join('\n')+'\n'
fs.writeFileSync(path.join(dir,'captions.ass'),ass)
run(['-ss',offset.toFixed(3),'-i','walkthrough.webm','-t',length.toFixed(3),'-vf','pad=1360:976:0:0:color=0x101510,ass=captions.ass','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-an','-map_metadata','-1','-movflags','+faststart','Shess-demo-1.12.1.mp4'])
run(['-i','Shess-demo-1.12.1.mp4','-filter_complex','fps=5,scale=680:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',path.join(root,'docs/assets/demo.gif')])
fs.copyFileSync(path.join(dir,'flex-export.mp4'),path.join(dir,'Shess-flex-example-1.12.1.mp4'))
run(['-ss','14.1','-i','flex-export.mp4','-frames:v','1',path.join(root,'docs/assets/flex-output.png')])
console.log(JSON.stringify({trimStart:offset,demoSeconds:length,files:['Shess-demo-1.12.1.mp4','Shess-flex-example-1.12.1.mp4','docs/assets/demo.gif','docs/assets/flex-output.png']}))
