// Community positives only. Run with the local app server and a downloaded
// https://www.chessigma.com/benchmarks/brilliant/data file in the temp directory.
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const {Chess}=require('chess.js')
const {createHash}=require('node:crypto')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const file=path.join(require('node:os').tmpdir(),'vanco-benchmark-chessigma.json')
const source=fs.readFileSync(file)
assert.equal(createHash('sha256').update(source).digest('hex'),
 '1fa9f85e0037f0e402539689a6f4aaab9d23c37c488b61c97dedcbda9d486731',
 'Dataset changed. Verify the new source before comparing results.')
const rows=JSON.parse(source),ids=new Set(),groups={dev:[],hold:[]}
for(const {pgn,ply} of rows){
 const game=new Chess()
 game.loadPgn(pgn)
 const h=game.getHeaders(),id=h.Link.split('/').at(-1)
 assert.ok(h.Link.startsWith('https://www.chess.com/game/live/')&&!ids.has(id))
 assert.equal(h.Site,'Chess.com')
 ids.add(id)
 const moves=game.history({verbose:true})
 const m=moves[ply-1]
 assert.ok(m&&Number.isInteger(ply))
 assert.equal(h.CurrentPosition.split(' ')[0],game.fen().split(' ')[0],id)
 const group=createHash('sha256').update(id).digest()[0]%2?'hold':'dev'
 groups[group].push({pgn,ply,id,san:m.san})
}
console.log('SHA256',createHash('sha256').update(source).digest('hex'),ids.size,groups.dev.length,groups.hold.length)
const which=process.argv[2]||'dev'
if(which==='verify'){
 // The official archive can verify the game but does not contain the
 // community's per-move labels. Compare moves and metadata independently.
 ;(async()=>{
  for(const i of [0,8,17,34,50,66,81,94,99]){
   const game=new Chess()
   game.loadPgn(rows[i].pgn)
   const h=game.getHeaders()
   const url='https://api.chess.com/pub/player/'+encodeURIComponent(h.White.toLowerCase())+
    '/games/'+h.UTCDate.substring(0,7).replace('.','/')
   const res=await fetch(url,{headers:{'User-Agent':'VanCo game validation 1.0'},signal:AbortSignal.timeout(25000)})
   assert.equal(res.status,200,url)
   const orig=(await res.json()).games.find(d=>d.url===h.Link)
   assert.ok(orig,h.Link)
   const compare=new Chess()
   compare.loadPgn(orig.pgn)
   assert.deepEqual(compare.history(),game.history(),h.Link)
   for(const k of ['White','Black','Result'])assert.equal(compare.getHeaders()[k],h[k],h.Link)
   console.log('Verified',h.Link,'public scores present',!!orig.accuracies)
  }
 })()
 return
}
assert.ok(['dev','hold'].includes(which))
const baseline=process.argv.includes('--baseline')
const root=baseline?path.join(__dirname,'releases/VanCo-1.9.1-Windows-x64/source'):__dirname
const code=buildSync({stdin:{resolveDir:root,contents:
 "import {createEnginePool} from './upstream/src/lib/engine/pool';"+
 "import {parseGame} from './upstream/src/lib/review/pgn';"+
 "import {classifyMove,terminalEval} from './upstream/src/lib/review/classify';"+
 "import {verifyOffer,offers} from './sacrifice';import {Chess} from 'chess.js';"+
 "import {reviewNodes} from './upstream/src/lib/review/depths';"+
 "window.audit=("+evaluate.toString()+")"
},alias:{'@':path.join(root,'upstream/src')},bundle:true,write:false}).outputFiles[0].text
// Isolate the flagged move. This is a fixed-depth check, not full game analysis.
async function evaluate({data,depth}){
 const pool=createEnginePool(3),out=[]
 try{
 await Promise.all(pool.searchers.map(async search=>{
  while(data.length){
   const {pgn,ply,id,san}=data.shift(),g=parseGame(pgn),move=g.moves[ply-1]
   if(move.san!==san)throw Error('PGN mismatch '+id)
   const rating=Number(move.color==='w'?g.whiteElo:g.blackElo)
   const position=async fen=>{
    const end=terminalEval(fen)
    if(end)return {eval:end,lines:[],depth:0}
    const lines=await search({fen,multipv:2,depth,nodes:reviewNodes(depth),fresh:true})
    return {lines,eval:lines[0].eval,depth:lines[0].depth}
   }
   const before=await position(move.fenBefore),after=await position(move.fenAfter)
   const previous=ply>1?{move:g.moves[ply-2],evalBefore:before.eval,cls:'unknown'}:undefined
   const e=classifyMove({move,before,after,rating,previous,legalMoves:new Chess(move.fenBefore).moves().length,inBook:false})
   const searches=[]
   await verifyOffer(e,previous,rating,depth+4,async req=>{
    const result=await search(req)
    searches.push({fen:req.fen,depth:req.depth,multipv:req.multipv,options:req.searchmoves,line:result[0],second:result[1]})
    return result
   })
   out.push({id,ply,san,rating,cls:e.cls,loss:e.loss,top:e.bestUci===move.uci,before,after,searches,move,
    offered:offers(e,previous).map(x=>x.pc.square),sacrifice:e.sacrifice,motif:e.sacrifice?.motif})
  }
 }))
 }finally{pool.dispose()}
 return out
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 await p.route('**/*',route=>{
  const pathname=new URL(route.request().url()).pathname
  if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
  return pathname.startsWith('/engine/')?route.fulfill({path:'public'+pathname}):route.abort()
 })
 await p.goto('http://127.0.0.1:17864')
 await p.addScriptTag({content:code})
 const depth=Number(process.argv[3]||12)
 assert.ok(Number.isInteger(depth)&&depth>=10&&depth<=18)
 const results=await p.evaluate(req=>window.audit(req),{data:groups[which],depth})
 assert.equal(results.length,groups[which].length)
 const counts={}
 for(const r of results)counts[r.cls]=(counts[r.cls]||0)+1
 console.log(which,depth,results.length,counts)
 fs.writeFileSync(file+'.'+which+(depth===12?'':'.'+depth)+(baseline?'.old':''),JSON.stringify(results))
 }finally{await b.close()}
})()

