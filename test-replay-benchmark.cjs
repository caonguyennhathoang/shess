const fs=require('fs'),{Chess}=require('chess.js'),{buildSync}=require('esbuild'),assert=require('node:assert/strict')
const raw=JSON.parse(fs.readFileSync(process.argv[2]))
const data=require('./benchmark-193.json')
const api={}
const code=buildSync({stdin:{resolveDir:process.cwd(),contents:"export {verifyOffer} from './sacrifice';export {classifyMove} from './upstream/src/lib/review/classify';export {parseGame} from './upstream/src/lib/review/pgn'"},bundle:true,write:false,platform:'node'}).outputFiles[0].text
new Function('module','require',code)(api,require)
const {classifyMove,parseGame,verifyOffer}=api.exports
;(async()=>{
 let count=0
 for(const r of data){
  const g=parseGame(raw.find(d=>d.pgn.includes('/'+r.id+'"')).pgn)
  const {move,ply,before,after,rating}=r,previous={move:g.moves[ply-2],evalBefore:before.eval,cls:'unknown'}
  const e=classifyMove({move,before,after,rating,previous,legalMoves:new Chess(move.fenBefore).moves().length,inBook:false})
  const q=r.searches.slice()
  await verifyOffer(e,previous,rating,16,async req=>{
   const s=q.shift()
   assert.deepEqual(s.options,req.searchmoves)
   assert.equal(s.fen,req.fen)
   assert.equal(s.depth,req.depth)
   return [s.line,s.second].filter(Boolean)
  })
  assert.equal(e.cls,r.cls,r.id)
  assert.equal(q.length,0)
  if(e.cls==='brilliant')count++
 }
 console.log('replay',count,'/',data.length,'without changes')
})()
