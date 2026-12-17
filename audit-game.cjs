const fs=require('fs'),path=require('path'),{buildSync}=require('esbuild'),{chromium}=require('playwright-core')
const depth=Number(process.argv[2]||14),name=process.argv[3]||'before'
const code=buildSync({stdin:{resolveDir:__dirname,contents:
 "import {createEnginePool} from './upstream/src/lib/engine/pool';import {parseGame} from './upstream/src/lib/review/pgn';import {runReview,classifyGame} from './upstream/src/lib/review/review';import {loadBook} from './upstream/src/lib/review/book';import {gameAccuracy} from './upstream/src/lib/review/accuracy';window.inspect=async(pgn,depth)=>{const g=parseGame(pgn),p=createEnginePool();try{const book=loadBook();const pos=await runReview(g,p.searchers,{depth,verifyDepth:depth+4,book});const r=classifyGame(g,pos,await book);return {pos,moves:r.moves,accuracy:gameAccuracy(r.moves)}}finally{p.dispose()}}"
 },bundle:true,write:false,alias:{'@':path.resolve('upstream/src')}}).outputFiles[0].text
;(async()=>{
 const [g]=require('./audit-wembanyama-games.json')
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 await p.goto('http://127.0.0.1:17864')
 await p.addScriptTag({content:code})
 const result=await p.evaluate(({pgn,depth})=>window.inspect(pgn,depth),{pgn:g.pgn,depth})
 fs.writeFileSync('audit-game-'+name+'.json',JSON.stringify(result))
 console.log(result.accuracy)
 console.log(result.moves.map(e=>[e.move.ply,e.move.san,e.cls,e.evalBefore.cp??'M'+e.evalBefore.moves,e.evalAfter.cp??'M'+e.evalAfter.moves,(e.loss*100).toFixed(2),e.bestSan].join('\t')).join('\n'))
 }finally{await b.close()}
})()
