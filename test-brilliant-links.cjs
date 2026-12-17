const {chromium}=require('playwright-core')
const fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  await p.route('**/*',route=>{
   const u=new URL(route.request().url())
   const file='public'+(u.pathname==='/'?'/index.html':u.pathname)
   return u.hostname==='127.0.0.1'&&fs.existsSync(file)?route.fulfill({path:file}):route.abort()
  })
  await p.goto('http://127.0.0.1:17864')
  for(const [id,d] of [[610,18],[624,12],[624,18]]){
   const item={...require('./public/sample.json'),accuracies:null,url:'test-'+id,pgn:fs.readFileSync('zanzouuu-'+id+'.pgn','utf8'),
    white:{username:'Bobby_DFischer',rating:id===610?606:573,result:id===610?'win':'checkmated'},
    black:{username:'zanzouuu',rating:id,result:id===610?'checkmated':'win'}}
   const saved=require('./zanzouuu-'+id+'-v10-'+d+'.json')
   await p.evaluate(({item,saved})=>{
    localStorage.reviewTest=JSON.stringify(saved)
    localStorage.last=JSON.stringify([item,'reviewTest'])
   },{item,saved})
   await p.reload()
   await p.click('[data-a=resume]')
   await p.waitForSelector('.stat')
   const links=p.locator('.brilliantLinks button')
   const expected=saved.moves.filter(x=>x.cls==='brilliant').map(x=>x.move.moveNumber+'. '+x.move.san)
   assert.equal(expected.length,id===610?0:1)
   assert.deepEqual(await links.allTextContents(),expected)
   if(!expected.length)continue
   console.log(id,d,expected)
   for(const width of [1360,320,390]){
    await p.setViewportSize({width,height:844})
    assert(await links.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   }
   if(d===18)await p.screenshot({path:'zanzouuu-score.png'})
   await links.click()
   assert((await p.innerText('.coach')).includes(expected[0]))
   console.log(await p.innerText('.coach'))
   if(d===18)await p.screenshot({path:'zanzouuu-review.png'})
  }
  assert.deepEqual(errors,[])
  console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
