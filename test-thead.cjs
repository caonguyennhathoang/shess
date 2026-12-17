const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const item={...require('./public/sample.json'),end_time:Date.parse('2026-12-16T06:02:06Z')/1000,pgn:fs.readFileSync('abagnale7-Theadzz26.pgn','utf8'),url:'https://www.chess.com/game/live/189792868036',white:{username:'abagnale7',rating:1082,result:'abandoned'},black:{username:'Theadzz26',rating:1125,result:'win'}}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1360,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',route=>{
  const u=new URL(route.request().url()),file='public'+(u.pathname==='/'?'/index.html':u.pathname)
  return u.hostname==='127.0.0.1'&&fs.existsSync(file)?route.fulfill({path:file}):route.abort()
 })
 await p.goto('http://127.0.0.1:17864/')
 await p.evaluate(({item,saved})=>{
  const k='review:'+item.url+':18'
  localStorage[k]=JSON.stringify(saved)
  localStorage.user=item.black.username
  localStorage.last=JSON.stringify([item,k])
 },{item,saved:require('./thead-192-18.json')})
 await p.reload()
 const click=a=>p.click('[data-a='+a+']:visible',{timeout:8000})
 await p.check('.library input')
 await click('resume')
 await click('level18')
 await p.waitForSelector('.stat',{timeout:300000})
 const r=await p.evaluate(url=>JSON.parse(localStorage['review:'+url+':18']),item.url)
 assert.equal(r.gradingVersion,10)
 assert.equal(r.moves.length,74)
 assert.deepEqual(r.moves.filter(e=>e.cls==='brilliant').map(e=>e.move.san),['Rxg2+'])
 console.log(r.accuracy,r.moves[49].sacrifice)
 fs.writeFileSync('thead-final-18.json',JSON.stringify(r))
 await click('typebrilliant')
 await p.waitForSelector('.brilliantPop',{timeout:3000})
 console.log(await p.innerText('.coach'))
 assert.match(await p.innerText('.coach'),/Kxg2.*Qd2\+.*chiếu hết/)
 await p.waitForTimeout(430)
 await p.screenshot({path:'Theadzz26-25.png'})
 await p.waitForSelector('.brilliantPop',{state:'detached'})
 assert.equal(await p.locator('.board .sq i').innerText(),'!!')
 await click('home')
 await p.waitForSelector('.savedMoment')
 assert.match(await p.innerText('.savedMoment'),/Rxg2/)
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
