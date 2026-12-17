const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
const {Input,ALL_FORMATS,BufferSource}=require('mediabunny')
async function run(){
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1440,height:940}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const real=process.argv.includes('--game')
 const audible=!process.argv.includes('--silent')
 const item=real?require('./audit-wembanyama-games.json')[0]:require('./public/sample.json')
 const saved=real?require('./audit-game-final.json'):require('./public/review.json')
 if(real){
  saved.scores=saved.pos.map(p=>p.eval)
  for(const e of saved.moves)Object.assign(e,{bestPV:e.bestLine?.pv,replyPV:e.replyLine?.pv,bestEval:e.bestLine?.eval,secondEval:e.secondLine?.eval,secondUci:e.secondLine?.pv[0]})
 }
 await p.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.hostname!=='127.0.0.1')return route.abort()
  const f='public'+(url.pathname==='/'?'/index.html':url.pathname)
  return fs.existsSync(f)?route.fulfill({path:f}):route.abort()
 })
 await p.goto('http://127.0.0.1:17864/')
 await p.addInitScript(()=>{
  window.cues=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   window.cues.push(this.buffer)
   return start.apply(this,args)
  }
 })
 await p.evaluate(({item,saved})=>{
  localStorage.auditReview=JSON.stringify({...saved,gradingVersion:10})
  localStorage.last=JSON.stringify([item,'auditReview'])
 },{item,saved})
 await p.reload()
 await p.click('[data-a=resume]')
 const names=await p.locator('.person .sideBook').allTextContents()
 assert.equal(names.length,2)
 if(real)assert.deepEqual(names,['Fyfe Gambit','Max Lange Defense'])
 await p.click('.opening summary')
 console.log(await p.innerText('.opening'))
 assert.deepEqual(await p.locator('.bookSide b').allTextContents(),['Trắng','Đen'])
 await p.setViewportSize({width:390,height:790})
 await p.locator('.opening').screenshot({path:'opening-mobile.png'})
 await p.setViewportSize({width:1440,height:940})
 await p.click('[data-a=share]')
 await p.click('[data-format=video]',{timeout:6000})
 const ui=p.locator('.movie')
 await ui.locator('[data-op=play]').click()
 const preview=await p.evaluate(()=>[window.cues.length,new Set(window.cues).size])
 const kinds=new Set(saved.moves.map(({move:m})=>m.isMate||m.san.endsWith('#')?'mate':m.isCheck||m.san.endsWith('+')?'check':m.san.includes('x')?'capture':'move'))
 assert.deepEqual(preview,[saved.moves.length,kinds.size])
 console.log('preview',preview,[...kinds])
 assert.ok(await ui.locator('[name=sound]').isChecked())
 if(!audible)await ui.locator('[name=sound]').uncheck()
 await ui.locator('canvas').evaluate(el=>{
  window.texts=[]
  const ctx=el.getContext('2d'),fill=ctx.fillText.bind(ctx)
  const draw=ctx.drawImage.bind(ctx)
  ctx.drawImage=(img,...args)=>{if(img.src.endsWith('/crown.svg'))window.texts.push('crown');draw(img,...args)}
  ctx.fillText=(...args)=>{window.texts.push(String(args[0]));fill(...args)}
 })
 for(let k=0;k<=saved.moves.length;k++){
  const labels=await ui.locator('[type=range]').evaluate((el,pos)=>{
   window.texts=[]
   el.value=pos;el.dispatchEvent(new Event('input'))
   return window.texts
  },k/saved.moves.length)
  assert.ok(labels.some(s=>s.endsWith(k+' / '+saved.moves.length)))
  assert.equal(labels.filter(s=>s==='crown').length,1)
  assert.deepEqual(labels.filter(s=>s.startsWith('Khai cuộc:')),names.map(n=>'Khai cuộc: '+n))
  if(k===0)assert.ok(!labels.some(s=>s.endsWith('%')))
  if(k&&real){
   const {move}=saved.moves[k-1]
   assert.ok(labels.includes(saved.accuracy.w.toFixed(1).replace('.',',')+'%')||k!==saved.moves.length)
   assert.ok(labels.includes(saved.accuracy.b.toFixed(1).replace('.',',')+'%')||k!==saved.moves.length)
   assert.ok(labels.some(s=>s.includes(move.san)))
  }
 }
 await ui.locator('[type=range]').evaluate(el=>{el.value=.39;el.dispatchEvent(new Event('input'))})
 for(const option of ['elo','opening','explain'])await ui.locator('[name='+option+']').uncheck()
 const hidden=await ui.locator('[type=range]').evaluate(el=>{
  window.texts=[];el.dispatchEvent(new Event('input'));return window.texts
 })
 assert.ok(!hidden.some(s=>s.startsWith('Khai cuộc:')||s.startsWith('Đen  ·')||s.startsWith('Lý do')))
 assert.ok(hidden.includes('crown'))
 for(const ratio of ['1:1','16:9','4:3','3:2','3:4','2:3','4:5','9:16']){
  await ui.locator('[data-ratio="'+ratio+'"]').click()
  for(const focus of ['board','moves']){
   await ui.locator('[data-focus='+focus+']').click()
   if(['9:16','16:9','1:1'].includes(ratio))await ui.locator('canvas').screenshot({path:'view-'+ratio.replace(':','-')+focus+'.png'})
  }
 }
 await p.setViewportSize({width:360,height:780})
 assert.ok(await ui.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await p.locator('.sharing').evaluate(el=>el.scrollTop=0)
 await p.screenshot({path:'movie-mobile.png'})
 await p.setViewportSize({width:1440,height:940})
 await ui.locator('[name=opening]').check()
 await ui.locator('[name=elo]').check()
 if(!real)await ui.locator('[name=explain]').check()
 if(real){
  await ui.locator('[data-ratio="16:9"]').click()
  await ui.locator('select').selectOption('5')
 }else{
  await ui.locator('[data-timing=duration]').click()
  await ui.locator('[type=number]').fill('15')
 }
 await p.screenshot({path:'studio.png'})
 const exp=ui.locator('[data-op=export]')
 await exp.click()
 await ui.locator('[data-op=cancel]').click()
 await exp.click()
 await ui.locator('[data-op=save]').waitFor({timeout:90000})
 const dl=p.waitForEvent('download')
 await ui.locator('[data-op=save]').click()
 const download=await dl,file=(!audible?'silent-':real?'game-':'demo-')+download.suggestedFilename()
 await download.saveAs(file)
 const src=fs.readFileSync(file)
 const input=new Input({formats:ALL_FORMATS,source:new BufferSource(src)})
 const track=await input.getPrimaryVideoTrack()
 const audio=await input.getPrimaryAudioTrack()
 assert.equal(!!audio,audible)
 if(audio){
  const levels=await p.evaluate(async({data,n})=>{
   const ctx=new OfflineAudioContext(1,1,48000)
   const decoded=await ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
   const x=decoded.getChannelData(0)
   return Array.from({length:n},(_,i)=>{
    const start=Math.round(i*48000*(n===56?1.4/5:15/n))
    return x.slice(start,start+Math.round(48000*(n===56?1.4/5:15/n))).reduce((a,b)=>Math.max(a,Math.abs(b)),0)
   })
  },{data:src.toString('base64'),n:saved.moves.length})
  console.log(audio.codec,levels.length,'audio peaks',Math.min(...levels),Math.max(...levels))
  assert.ok(Math.min(...levels)>.02&&Math.max(...levels)<1)
 }
 const duration=await input.computeDuration()
 console.log(file,src.length,track.codec,track.displayWidth,track.displayHeight,duration)
 assert.ok(Math.abs(duration-(real?56*1.4/5:15))<.05)
 assert.equal(track.displayWidth,real?1280:720);assert.equal(track.displayHeight,real?720:1280)
 // Decode the downloaded bytes and sample real frames, not the preview.
 const frames=await p.evaluate(async ({data,ext})=>{
  const v=document.createElement('video')
  v.muted=true;v.src='data:video/'+ext+';base64,'+data
  await new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=()=>reject(Error('decode'))})
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=96;canvas.height=96
  const samples=[]
  for(const t of [0.01,v.duration*.5,v.duration-.04]){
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
   ctx.drawImage(v,0,0,96,96)
   samples.push(canvas.toDataURL())
  }
  return new Set(samples).size
 },{data:src.toString('base64'),ext:file.split('.').pop()})
 assert.equal(frames,3)
 const sent=await p.evaluate(async()=>{
  const chunks=[]
  window.VanCo={
   beginMovie:ext=>['mp4','webm'].includes(ext),
   movieChunk:part=>{chunks.push(atob(part));return part.length<=262144},
   finishMovie:share=>{window.delivered=share;return true}
  }
  document.querySelector('.movie [data-op=share]').click()
  while(!window.delivered&&document.querySelector('.movie fieldset').disabled)await new Promise(res=>setTimeout(res,20))
  delete window.VanCo
  return window.delivered?btoa(chunks.join('')):''
 })
 assert.ok(sent===src.toString('base64'),'Android transfer must preserve all bytes')
 await p.click('[data-format=photo]')
 assert.ok(await p.locator('[data-c=save]').isEnabled())
 await p.click('[data-ratio="4:5"]:visible')
 const png=p.waitForEvent('download')
 await p.click('[data-c=save]')
 const data=fs.readFileSync(await (await png).path())
 assert.equal(data.readUInt32BE(16),1200)
 assert.equal(data.readUInt32BE(20),1500)
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
