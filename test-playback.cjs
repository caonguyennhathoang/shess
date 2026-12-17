const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [width,height] of [[1360,900],[1280,720],[390,844],[320,640]]){
 const p=await browser.newPage({viewport:{width,height}})
 await p.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.hostname!=='127.0.0.1')return route.abort()
  const path='public'+(url.pathname==='/'?'/index.html':url.pathname)
  return require('fs').existsSync(path)?route.fulfill({path}):route.abort()
 })
 await p.goto('http://127.0.0.1:17864')
 await p.evaluate(({item,saved})=>{
  localStorage.auditReview=JSON.stringify({...saved,gradingVersion:10})
  localStorage.last=JSON.stringify([item,'auditReview'])
 },{item:require('./public/sample.json'),saved:require('./public/review.json')})
 await p.reload()
 await p.click('[data-a=resume]')
 const labels=await p.locator('.person .sideBook').allTextContents()
 assert.equal(labels.length,2)
 await p.click('.scoreTitle [data-a=lab]')
 assert.deepEqual(await p.locator('.labProfiles .sideBook').allTextContents(),labels)
 await p.click('.analysis-sheet .sheethead button')
 await p.click('[data-a=start]')
 assert.equal(await p.locator('.bar .sideBook:visible').count(),2)
 const bars=await p.locator('.bar').allTextContents()
 await p.locator('[data-a=flip]').first().evaluate(el=>el.click())
 assert.deepEqual(await p.locator('.bar').allTextContents(),bars.reverse())
 await p.locator('[data-a=flip]').first().evaluate(el=>el.click())
 await p.evaluate(()=>document.fonts.ready)
 const speed=p.locator('[data-a=speed]')
 for(const x of [1.5,2,2.5,3,3.5,4,4.5,5,0.5,1,1.5,2]){
  await speed.click()
  assert.equal(await speed.innerText(),x+'×')
 }
 await p.click('[data-a=auto]')
 await p.waitForSelector('[data-a=go1].active')
 await p.evaluate(()=>{
  const positions=new Set(),sizes=new Set()
  window.stats={positions,sizes}
  function sample(){
   const r=document.querySelector('.board').getBoundingClientRect()
   positions.add([r.x,r.y,r.width,r.height,document.querySelector('.nav').getBoundingClientRect().top].join(','))
   sizes.add(document.querySelector('.coach').innerText.length)
   if(document.querySelector('.running')) requestAnimationFrame(sample)
  }
  sample()
 })
 for(let n=0;n<6;n++)await speed.click()
 await p.waitForFunction(()=>Number(document.querySelector('.track .active').dataset.a.slice(2))>=10,null,{timeout:7000})
 await p.click('[data-a=auto]')
 const stats=await p.evaluate(()=>[Array.from(stats.positions),stats.sizes.size])
 console.log(width,stats)
 assert.equal(stats[0].length,1)
 assert.ok(stats[1]>2)
 await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

