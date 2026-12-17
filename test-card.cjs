const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:17864');await p.click('[data-a=resume]')
 await p.click('[data-a=share]')
 await p.waitForSelector('.preview canvas')
 for(const [width,height] of [[1280,800],[390,844]]){
  await p.setViewportSize({width,height})
  for(const ratio of ['16:9','1:1','4:5','9:16']){
   await p.click('[data-ratio="'+ratio+'"]')
   const [a,b]=ratio.split(':').map(Number)
   assert.equal(await p.locator('canvas').evaluate(c=>c.width/c.height),a/b)
   assert.ok(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
  }
  await p.check('.cardFields [name=phases]')
  await p.check('.cardFields [name=opening]')
  await p.selectOption('.cardSettings select','all')
  await p.screenshot({path:process.env.TEMP+'/share'+width+'.png'})
 }
 const dl=p.waitForEvent('download')
 await p.click('[data-c=save]')
 const data=require('fs').readFileSync(await (await dl).path())
 assert.equal(data.readUInt32BE(16),1080)
 assert.equal(data.readUInt32BE(20),1920)
 await p.uncheck('.cardFields [name=board]')
 await p.uncheck('.cardFields [name=moves]')
 assert.ok(await p.isDisabled('.cardSettings select'))
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})()
