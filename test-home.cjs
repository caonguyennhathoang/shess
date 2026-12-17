const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6000)
 await p.goto('http://127.0.0.1:17864')
 await p.waitForSelector('.home')
 for(const width of [390,1200]){
 await p.setViewportSize({width,height:800})
 await p.screenshot({path:process.env.TEMP+'/home'+width+'.png'})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.route('**/pub/player/*',r=>r.fulfill({json:{username:'Example'}}))
 await p.route('**/games/archives',r=>r.fulfill({json:{archives:[]}}))
 await p.fill('form input','Example');await p.click('form button')
 await p.waitForFunction(()=>localStorage.recentPlayers)
 await p.reload();await p.click('[data-a=recent0]');await p.waitForSelector('.who')
 await p.keyboard.press('Escape');await p.click('[data-a=forget0]')
 assert.equal(await p.locator('.recentRow').count(),0)
 await p.click('.resume');await p.waitForSelector('.stat');await p.keyboard.press('Escape')
 await p.waitForSelector('.home')
 assert.deepEqual(errors,[]);console.log('Home PASS')
 }finally{await b.close()}
})()
