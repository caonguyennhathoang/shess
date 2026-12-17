const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const item=JSON.parse(fs.readFileSync('audit-syskovtt.json','utf8').replace(/^\uFEFF/,''))
const saved=require('./sys-review-12.json')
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
  localStorage.last=JSON.stringify([item,'auditReview'])
 },{item,saved})
 await p.reload()
 const click=a=>p.click('[data-a='+a+']:visible',{timeout:8000})
 await click('resume')
 await click('typebrilliant')
 await p.waitForSelector('.brilliantPop',{timeout:3000})
 console.log(await p.innerText('.coach'))
 assert.match(await p.innerText('.coach'),/Qxg4/)
 await p.waitForTimeout(540)
 await p.screenshot({path:'brilliant-mobile.png'})
 await p.waitForSelector('.brilliantPop',{state:'detached'})
 assert.equal(await p.locator('.board .sq i').innerText(),'!!')
 await click('flip')
 await click('prev')
 await p.locator('.nav [data-a=next]').click()
 await p.waitForTimeout(490)
 await p.screenshot({path:'brilliant-flipped.png'})
 await click('score')
 await click('share')
 await p.click('[data-format=video]')
 const ui=p.locator('.movie')
 await ui.locator('[data-op=play]').click()
 await ui.locator('[data-ratio="9:16"]').click()
 await ui.locator('select').selectOption('2')
 const frame=async f=>ui.locator('[type=range]').evaluate((el,f)=>{el.value=f/99;el.dispatchEvent(new Event('input'))},f)
 await frame(26.53)
 await ui.locator('canvas').evaluate(el=>window.sample=el.toDataURL())
 await frame(26.98)
 assert.ok(await ui.locator('canvas').evaluate(el=>window.sample!==el.toDataURL()))
 await ui.locator('[data-op=export]').click()
 await ui.locator('[data-op=save]').waitFor({timeout:150000})
 const dl=p.waitForEvent('download')
 await ui.locator('[data-op=save]').click()
 const file=await dl
 await file.saveAs('Bobby_DFischer-SYSKOVTT.mp4')
 const bytes=fs.readFileSync('Bobby_DFischer-SYSKOVTT.mp4')
 const shots=await p.evaluate(async data=>{
  const v=document.createElement('video')
  v.muted=true;v.src='data:video/mp4;base64,'+data
  await new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=reject})
  const c=document.createElement('canvas');c.width=360;c.height=640
  const out=[]
  for(const k of [26.53,26.98]){
   await new Promise(r=>{v.onseeked=r;v.currentTime=(v.duration-.033)*k/99})
   c.getContext('2d').drawImage(v,0,0,360,640)
   out.push(c.toDataURL().split(',')[1])
  }
  return out
 },bytes.toString('base64'))
 assert.notEqual(shots[0],shots[1])
 shots.forEach((s,i)=>fs.writeFileSync('brilliant-video-'+i+'.png',Buffer.from(s,'base64')))
 assert.deepEqual(errors,[])
 console.log('PASS',bytes.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

