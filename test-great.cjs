const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 const x={...require('./public/sample.json'),url:'great-test',pgn:'[White "ccomass2"]\n[Black "BobbyD_Fischer"]\n[WhiteElo "653"]\n[BlackElo "617"]\n\n1. d4 Nc6 2. Nf3 Nf6 3. Nc3 d5 4. e3 Bf5 5. Bd3 e6 6. Bxf5 exf5 7. O-O Bd6 8. g3 Ne4 9. Qd3 O-O 10. a3 h5 11. Nh4 Qg5 12. Nxd5 g6 13. Nxc7 Rae8 14. d5 Nxg3 15. fxg3 Bxg3 16. hxg3 Qxg3+ 17. Ng2 Rxe3 18. Qd2 Ne5 19. Qd4 Nf3+ 20. Kh1 Qh3# 0-1'}
 x.white.rating=653;x.black.rating=617
 const assert=require('node:assert/strict')
 await p.route('**/games/archives',r=>r.fulfill({json:{archives:['2026/12']}}))
 await p.route('**/games/2026/12',r=>r.fulfill({json:{games:[x]}}))
 await p.addInitScript(()=>localStorage.depth=18)
 await p.goto('http://127.0.0.1:17864')
 await p.fill('form input','BobbyD_Fischer')
 await p.click('form button')
 await p.click('[data-a=pick0]')
 await p.click('.depthPicker [data-a=level18]')
 await p.waitForSelector('.stat',{timeout:300000})
 const r=await p.evaluate(()=>JSON.parse(localStorage['review:great-test:18']))
 assert.equal(r.moves.length,40)
 const counts={w:{},b:{}}
 r.moves.forEach(({move:m,cls},i)=>{
  const c=counts[m.color]
  c[cls]=(c[cls]||0)+1
  console.log(i,m.san,cls)
 })
 console.log(counts)
 // These screenshots were seen during development, so report differences
 // separately. They are not an independent test of the algorithm.
 for(const [i,label] of [[22,'great'],[27,'miss'],[32,'great'],[39,'great']]){
  const entry=r.moves[i]
  console.log(entry.move.san,'Chess.com',label,'local',entry.cls,'loss',entry.loss)
 }
 assert.equal(r.depth,18)
 assert.equal(r.moves[39].move.san,'Qh3#')
 for(const e of r.moves){
  assert.ok(e.loss>=0&&e.loss<=1)
  if(e.move.uci===e.bestUci||e.cls==='forced')assert.equal(e.loss,0)
 }
 }finally{await b.close()}
})()
