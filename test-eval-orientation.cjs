const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1360,height:900}})
 const item=require('./public/sample.json'),saved=require('./public/review.json')
 for(const score of [{kind:'cp',cp:-1315},{kind:'cp',cp:-1224},{kind:'cp',cp:1224},{kind:'cp',cp:0},{kind:'mate',winner:'b',moves:2}]){
  await p.goto('http://127.0.0.1:17864')
  await p.evaluate(({item,saved,score})=>{
   localStorage.user=item.black.username
   const r={...saved,gradingVersion:10,scores:saved.scores.map(()=>score)}
   localStorage.auditReview=JSON.stringify(r)
   localStorage.last=JSON.stringify([item,'auditReview'])
  },{item,saved,score})
  await p.reload()
  await p.click('[data-a=resume]')
  await p.waitForSelector('.scoreTitle h1')
  assert.equal(await p.locator('.scoreTitle h1').innerText(),'Xem lại ván đấu')
  const measure=()=>p.locator('.meter div').evaluate(el=>{
   const style=getComputedStyle(el),r=el.getBoundingClientRect(),box=el.parentElement.getBoundingClientRect()
   return {ratio:r.height/box.height,top:Math.abs(r.top-box.top)<1,bottom:Math.abs(r.bottom-box.bottom)<1}
  })
  const a=await measure()
  assert.ok(a.top,'White fill must start at top when Black is below')
  if(score.cp<0||score.winner==='b')assert.ok(a.ratio<.1)
  if(score.cp>0)assert.ok(a.ratio>.9)
  if(score.cp===0)assert.ok(Math.abs(a.ratio-.5)<.001)
  await p.click('article [data-a=flip]')
  const c=await measure()
  assert.ok(c.bottom,'White fill must start at bottom when White is below')
  assert.ok(Math.abs(c.ratio-a.ratio)<.001,'Flipping must preserve color proportions')
  await p.click('[data-a=start]')
  await p.click('[data-a=go9]')
  assert.ok(await p.locator('.coach > div').innerText())
  assert.equal(await p.locator('.coach li').count(),0)
  await p.click('[data-a=go3]')
  assert.equal(await p.locator('.coach li').count(),2)
  await p.click('[data-a=go30]')
  await p.click('.tools [data-a=flip]')
  const flipped=await measure()
  assert.ok(flipped.top&&Math.abs(flipped.ratio-a.ratio)<.001)
  await p.click('.tools [data-a=flip]')
  const restored=await measure()
  assert.ok(restored.bottom&&Math.abs(restored.ratio-a.ratio)<.001)
  await p.click('.tools [data-a=score]')
 }
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>document.fonts.ready)
 await p.locator('.scoreTitle').screenshot({path:'title-fixed.png'})
 console.log('Both orientations, both advantages, equal position, mate and heading PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
