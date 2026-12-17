const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.log(e))
 const x={...require('./public/sample.json'),url:'offer-test',pgn:'[White "BobbyD_Fischer"]\n[Black "zanzouuu"]\n[WhiteElo "613"]\n[BlackElo "820"]\n\n1. e4 e5 2. Nf3 Nc6 3. Nc3 Bd6 4. d4 Qf6 5. Ng5 exd4 6. Nxf7 dxc3 7. Nxh8 cxb2 *'}
 x.white.rating=613;x.black.rating=820
 await p.route('**/games/archives',r=>r.fulfill({json:{archives:['2026/12']}}))
 await p.route('**/games/2026/12',r=>r.fulfill({json:{games:[x]}}))
 const depth=Number(process.argv[2]||12)
 await p.addInitScript(d=>localStorage.depth=d,depth)
 await p.goto('http://127.0.0.1:17864');await p.click('[data-a=resume]')
 await p.click('form button')
 await p.click('[data-a=pick0]')
 await p.click('.depthPicker [data-a=level'+depth+']')
 await p.waitForSelector('.stat,.page [data-a=find]',{timeout:180000})
 const r=await p.evaluate(d=>JSON.parse(localStorage['review:offer-test:'+d]),depth)
 if(!r)throw Error(await p.innerText('.page'))
 const e=r.moves[11]
 console.log(depth,e.cls,e.bestSan,r.scores.slice(11,13),e.sacrifice,r.moves.filter(x=>x.cls==='brilliant').map(x=>x.move.san))
 assert.equal(e.cls,'brilliant')
 assert.equal(e.sacrifice.pieces[0].square,'h8')
 assert.equal(e.bestSan,'Qxf7')
 await p.click('[data-a=start]')
 await p.click('[data-a=go11]')
 await p.click('[data-a=coach]')
 const info=await p.innerText('.tutor article')
 console.log(info)
 assert.match(info,/Nxh8.*cxb2/)
 assert.doesNotMatch(info,/Máy chọn chính/)
 }finally{await b.close()}
})()
