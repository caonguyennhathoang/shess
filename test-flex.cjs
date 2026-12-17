const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const saved=require('./thead-final-18.json')
const item={...require('./public/sample.json'),end_time:Date.parse('2026-12-16T06:02:06Z')/1000,pgn:fs.readFileSync('abagnale7-Theadzz26.pgn','utf8'),url:'https://www.chess.com/game/live/189792868036',white:{username:'abagnale7',rating:1082,result:'abandoned'},black:{username:'Theadzz26',rating:1125,result:'win'}}
const api={}
new Function('module','require',require('esbuild').buildSync({entryPoints:['video-timing.js'],platform:'node',bundle:true,write:false}).outputFiles[0].text)(api,require)
const {videoTiming}=api.exports
for(const n of [1,2,3,74,300])for(const fixed of [true,false])for(const flex of [true,false]){
 const moves=Array.from({length:n},(_,i)=>({cls:['brilliant','best','great'][i%3],move:{san:i===n-1?'Rh1#':'e4'}}))
 const base=fixed?Math.ceil(n/10):n*.28,plan=videoTiming(moves,base,{great:flex,brilliant:flex,mate:flex},fixed)
 assert.ok(fixed||!flex?plan.seconds===base:plan.seconds>base)
 for(const [i,s] of plan.slots.entries()){
  assert(s.length>=2/30-1e-8)
  assert.equal(plan.locate(s.cue/plan.seconds).index,i)
  assert(Math.abs(plan.locate(s.cue/plan.seconds).t-.5)<1e-7)
 }
 assert.equal(plan.locate(1).t,1)
}
for(const owner of ['w','b'])for(const key of ['great','brilliant','mate']){
 const pair=['w','b'].map(color=>({cls:key==='mate'?'best':key,move:{color,san:key==='mate'?'Rh1#':'e4'}}))
 for(const opponent of [true,false])for(const fixed of [true,false]){
  const trial=videoTiming(pair,3,{owner,opponent,[key]:true},fixed)
  assert.equal(trial.count,opponent?2:1)
  assert.deepEqual(trial.slots.map(x=>x.slow),pair.map(x=>opponent||x.move.color===owner))
  if(fixed)assert.equal(trial.seconds,3)
 }
}
const plan=videoTiming(saved.moves,15,{brilliant:true,great:true},true),s=plan.slots[49]
assert.equal(plan.count,2)
console.log(s,plan.slots[51])
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:390,height:844}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',route=>{
 const u=new URL(route.request().url()),file='public'+(u.pathname==='/'?'/index.html':u.pathname)
 return u.hostname==='127.0.0.1'&&fs.existsSync(file)?route.fulfill({path:file}):route.abort()
})
await p.goto('http://127.0.0.1:17864/')
await p.evaluate(({item,saved})=>{
 localStorage.auditReview=JSON.stringify({...saved,gradingVersion:10})
 localStorage.user=item.black.username
 localStorage.last=JSON.stringify([item,'auditReview'])
},{item,saved})
await p.reload()
const click=a=>p.click('[data-a='+a+']:visible',{timeout:8000})
await click('resume'); await click('share');await p.click('[data-format=video]')
const ui=p.locator('.movie')
await ui.locator('[data-op=play]').click()
await ui.locator('[data-ratio="9:16"]').click()
await ui.locator('select').selectOption('5')
await ui.locator('[name=mate]').check()
assert.match(await ui.locator('p').innerText(),/Không có nước phù hợp/)
await ui.locator('[name=brilliant]').check()
assert.match(await ui.locator('p').innerText(),/1 điểm nhấn/)
await ui.locator('[name=great]').check()
await ui.locator('[name=mate]').uncheck()
await ui.locator('[name=opponent]').uncheck()
await ui.locator('[name=mate]').scrollIntoViewIfNeeded()
assert.match(await ui.locator('p').innerText(),/23.81 giây.*2 điểm nhấn/)
await ui.locator('[data-timing=duration]').click()
await ui.locator('[type=number]').fill('15')
assert.match(await ui.locator('p').innerText(),/15 giây.*2 điểm nhấn/)
assert(await ui.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
const seek=async t=>ui.locator('[type=range]').evaluate((el,pos)=>{el.value=pos;el.dispatchEvent(new Event('input'))},t/15)
await seek(s.start+1)
await p.screenshot({path:'flex-ui.png'})
await ui.locator('[data-op=export]').click()
await ui.locator('[data-op=save]').waitFor({timeout:150000})
const dl=p.waitForEvent('download')
await ui.locator('[data-op=save]').click()
const file=await dl
const path='Theadzz26-Flex.mp4'
await file.saveAs(path)
const result=await p.evaluate(async({data,s,cues})=>{
 const v=document.createElement('video')
 v.muted=true;v.src='data:video/mp4;base64,'+data
 await new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=reject})
 const c=document.createElement('canvas');c.width=360;c.height=640
 const shots=[]
 for(const t of [s.start+.9,s.start+s.length-.14]){
  // A seek can finish before Chrome has presented the decoded frame.
   await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Frame timeout at '+t)),5000)
    function presented(_,frame){
     if(Math.abs(frame.mediaTime-t)<=.05){clearTimeout(timer);resolve()}
     else v.requestVideoFrameCallback(presented)
    }
    v.requestVideoFrameCallback(presented)
    v.currentTime=t
   })
  c.getContext('2d').drawImage(v,0,0,360,640)
  shots.push(c.toDataURL().split(',')[1])
 }
 const audio=await new OfflineAudioContext(1,1,48000).decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
 const samples=audio.getChannelData(0)
 const levels=cues.map(t=>samples.slice(Math.round(t*48000),Math.round(t*48000)+2500).reduce((a,x)=>Math.max(a,Math.abs(x)),0))
 return {duration:v.duration,levels,shots}
},{data:fs.readFileSync(path).toString('base64'),s,cues:[s.cue,s.start+1,plan.slots[50].cue,plan.slots[51].cue]})
result.shots.forEach((x,i)=>fs.writeFileSync('flex-'+i+'.png',Buffer.from(x,'base64')))
console.log(result.duration,result.levels)
assert(Math.abs(result.duration-15)<.05)
assert(result.levels.every((v,i)=>i===1?v<.001:v>.01))
assert.deepEqual(errors,[])
console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

