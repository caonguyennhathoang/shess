const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:17864');await p.click('[data-a=resume]')
 await p.click('aside > details:last-child summary')
 assert.match(await p.innerText('aside > details:last-child'),/Great/)
 await p.click('[data-a=start]')
 await p.waitForTimeout(300)
 for(const width of [1360,390]){
 await p.setViewportSize({width,height:844})
 if(width===390)await p.click('.tools [data-a=flip]')
 const result=await p.evaluate(async flip=>{
 const {moves}=await (await fetch('/review.json')).json()
 const $=s=>document.querySelector(s),base=$('.board')
 function verify(fen){
 let arr=fen.split(' ')[0].replaceAll('/','').replace(/[1-8]/g,n=>'.'.repeat(+n)).split('')
 if(flip)arr.reverse()
 const actual=Array(64).fill('.')
 for(const img of base.querySelectorAll('.men img')){
  if(img.dataset.at==='-1')continue
  const id=img.src.slice(-6,-4)
  actual[img.dataset.at]=id[0]==='w'?id[1]:id[1].toLowerCase()
 }
 if(arr.join('')!==actual.join('')||base!==$('.board'))throw Error('Mismatch '+fen)
 }
 let animated=0
 for(let j=1;j<moves.length;j++){
 $('.nav [data-a=next]').click()
 verify(moves[j].move.fenAfter)
 if(document.querySelector('.board img:not(.ghost):is(img)')&&base.getAnimations({subtree:true}).some(a=>a.effect.target.tagName==='IMG'))animated++
 }
 for(let j=moves.length-2;j>=0;j--){
 $('.nav [data-a=prev]').click()
 verify(moves[j].move.fenAfter)
 }
 $('[data-a=go38]').click()
 $('[data-a=hint]').click();verify(moves[38].move.fenBefore)
 $('[data-a=hint]').click();verify(moves[38].move.fenAfter)
 return {animated,count:moves.length,overflow:document.body.scrollWidth-innerWidth}
 },width===390)
 console.log(width,result)
 await p.waitForTimeout(550)
 assert.equal(await p.locator('.outgoing').count(),0)
 assert.equal(result.overflow,0)
 await p.screenshot({path:'motion-'+width+'.png'})
 await p.click('.nav [data-a=first]')
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.click('.nav [data-a=next]')
 assert.equal(await p.evaluate(()=>document.querySelector('.board').getAnimations({subtree:true}).length),0)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

