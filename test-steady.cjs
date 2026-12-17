const {chromium}=require('playwright-core'), assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:17864');await p.click('[data-a=resume]')
 for(const width of [1360,390]){
 await p.setViewportSize({width,height:844})
 await p.click('[data-a=lab]')
 await p.waitForSelector('.pvs button:nth-child(2)')
 const measure=await p.evaluate(async()=>{
  const board=document.querySelector('.labboard'),square=board.firstElementChild
  const results=[]
  const frame=()=>new Promise(r=>requestAnimationFrame(r))
  const pos=()=>['.labboard','[data-op=next]'].flatMap(s=>{let {x,y}=document.querySelector(s).getBoundingClientRect();return [x,y]})
  for(const op of ['next','next','next','next','back','back','back','back']){
   document.querySelector('[data-op='+op+']').click()
   for(let i=0;i<9;i++){await frame();results.push(pos())}
  }
  return {shift:pos().map((_,i)=>Math.max(...results.map(a=>a[i]))-Math.min(...results.map(a=>a[i]))),same:square===board.firstElementChild}
 })
 console.log(width,measure)
 await p.waitForSelector('.pvs button:nth-child(2)')
 await p.screenshot({path:'stable-'+width+'.png'})
 await p.evaluate(async()=>{
 const {moves}=await (await fetch('/review.json')).json()
 const board=document.querySelector('.labboard')
 function check(fen){
 const state=Array(64).fill('.')
 for(const el of board.querySelectorAll('.men img')){
 const kind=el.dataset.kind
 if(el.dataset.at!=='-1')state[el.dataset.at]=kind[0]==='w'?kind[1]:kind[1].toLowerCase()
 }
 if(state.join('')!==fen.split(' ')[0].replaceAll('/','').replace(/[1-8]/g,x=>'.'.repeat(+x)))throw Error(fen)
 }
 for(const x of moves){document.querySelector('[data-op=next]').click();check(x.move.fenAfter)}
 for(const x of moves.reverse()){document.querySelector('[data-op=back]').click();check(x.move.fenBefore)}
 })
 await p.click('.sheethead button')
 if(process.argv[2]){assert(measure.same);assert(Math.max(...measure.shift)<1)}
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
