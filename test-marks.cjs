const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1400,height:980}})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:17864');await p.click('[data-a=resume]')
 const click=a=>p.locator('[data-a='+a+']').last().click()
 await click('share')
 await p.waitForSelector('.preview canvas')
 await p.locator('.preview').screenshot({path:process.env.TEMP+'/mate.png'})
 for(const ratio of ['16:9','1:1','4:5','9:16']){
  await p.click('[data-ratio="'+ratio+'"]')
  const marks=await p.locator('canvas').evaluate(c=>{
   const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   return [[243,54,54],[135,189,75],[255,202,57]].map(([r,g,b])=>{
    let count=0;for(let i=0;i<data.length;i+=4)if(data[i]===r&&data[i+1]===g&&data[i+2]===b)count++
    return count
   })
  })
  assert(marks.every(n=>n>20),marks.join())
 }
 await p.click('.sheethead button')
 await click('start')
 await click('last')
 async function check(board){
  const imgs=p.locator(board+' .resultMark')
  assert.equal(await imgs.count(),2)
  assert(await imgs.evaluateAll(els=>els.every(el=>{
    const a=el.getBoundingClientRect(),b=el.parentNode.getBoundingClientRect()
    return a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1
  })))
 }
 await check('.board')
 await click('flip')
 await check('.board')
 await click('prev')
 assert.equal(await p.locator('.resultMark').count(),0)
 await click('next')
 await click('lab')
 await check('.labboard')
 await p.click('[data-op=turn]')
 await check('.labboard')
 await p.click('[data-op=back]')
 assert.equal(await p.locator('.labboard .resultMark').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})()
