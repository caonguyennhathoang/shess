const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto('http://127.0.0.1:17864');await p.click('[data-a=resume]')
await p.click('[data-a=start]')
await p.waitForTimeout(380)
const result=await p.evaluate(async()=>{
const knight=document.querySelector('.men [data-at="1"]')
const x=()=>knight.getBoundingClientRect().x
const initial=x()
document.querySelector('.nav [data-a=next]').click()
const transition=knight.getAnimations().find(a=>a.transitionProperty==='transform')
if(!transition)throw Error('No active move transition')
await transition.ready
transition.currentTime=90
const mid=x()
document.querySelector('.nav [data-a=prev]').click()
const reverse=x()
await new Promise(done=>setTimeout(done,350))
return {initial,mid,reverse,end:x()}
})
console.log(result)
assert.ok(result.mid>result.initial+1&&Math.abs(result.mid-result.reverse)<2&&result.end===result.initial)
const click=a=>p.click('.nav [data-a='+a+']')
await click('speed');await click('speed');await click('auto')
await p.waitForSelector('[data-a=go1].active',{timeout:3500})
await click('auto')
await p.waitForTimeout(900)
assert.equal(await p.locator('.active').getAttribute('data-a'),'go1')
const c=await p.context().newCDPSession(p)
for(const [type,x] of [['touchStart',300],['touchMove',210],['touchEnd',0]])await c.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:380}]:[]})
await p.waitForSelector('[data-a=go2].active',{timeout:2000})
await p.click('[data-a=go119]');await click('auto')
await p.waitForSelector('[data-a=go120].active',{timeout:3500})
assert.equal(await p.locator('[data-a=auto]').getAttribute('title'),'Tự phát')
assert.deepEqual(errors,[])
console.log('Reverse, autoplay, speed, pause, swipe and stop passed')
}finally{await b.close()}
})()

