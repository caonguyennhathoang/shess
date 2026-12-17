const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:17864')
 const click=a=>p.click('[data-a="'+a+'"]')
 await p.click('form button')
 await p.locator('.games button').filter({hasText:'JLechess1'}).first().click()
 await p.waitForSelector('.stat',{timeout:90000})
 await p.locator('.opening summary').click()
 console.log(await p.innerText('.opening'))
 await p.screenshot({path:'ui-score.png',fullPage:true})
 assert.equal(await p.locator('.report button span').count(),0)
 await p.getByRole('button',{name:/Trung cuộc · Trắng/}).click()
 console.log(await p.innerText('.coach'))
 assert.match(await p.innerText('.coach'),/Nxf3/)
 await p.waitForTimeout(360)
 await p.screenshot({path:'ui-bubble.png'})
 for(const width of [320,390,1360]){
 await p.setViewportSize({width,height:844})
 const result=await p.evaluate(()=>{
 const cells=Array.from(document.querySelectorAll('.track button'))
 let clipped=[],positions=new Set()
 for(const el of cells){
 el.click()
 positions.add(document.querySelector('.nav').getBoundingClientRect().top)
 let d=document.querySelector('.coach div')
 if(d.scrollHeight>d.clientHeight+2)clipped.push(d.innerText)
 }
 return {positions:[...positions],clipped:clipped.slice(0,2),overflow:document.body.scrollWidth-innerWidth}
 })
 console.log(width,result)
 assert.equal(result.overflow,0)
 assert.equal(result.positions.length,1)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
})()
