const {Chess}=require('chess.js'),assert=require('node:assert/strict')
const src=require('esbuild').buildSync({stdin:{resolveDir:__dirname,contents:"export * from './openings'; export {summarize} from './scan-metrics'"},alias:{'@':require('path').resolve('upstream/src')},bundle:true,platform:'node',write:false}).outputFiles[0].text
const mod={}
new Function('module','exports','require',src)(mod,{},require)
const {openingGroup,sideOpenings,summarize}=mod.exports
function review(seq){
 const c=new Chess()
 const moves=seq.split(' ').map((san,i)=>{
  const m=c.move(san)
  return {move:{color:m.color,san:m.san,fenBefore:m.before,fenAfter:m.after,moveNumber:1+(i>>1)}}
 })
 return {moves,insights:{w:{},b:{}},opening:{name:"Queen's Pawn Game"}}
}
for(const seq of ['d4 d5 Nf3 Nf6 Bf4 Bf5 e3 e6','d4 d5 Nf3 Nf6 Bf4 Na6 c3','d4 Nf6 Bf4','d4 d5 Bf4 c5','d4 d5 Nf3 e6 Bf4','Nf3 g6 d4 Bg7 Bf4 d6 e3','d4 d5 Nf3 Bf5 Bf4 Nc6','d4 Nf6 Nf3 Nc6 Bf4 d5','d4 d6 Nf3 g6 Bf4 Bg7']){
 const r=review(seq)
 for(const side of ['w','b']){
  const row={side}
  summarize(row,r)
  assert.equal(row.book,'London System',seq)
 }
 assert.match(sideOpenings(r).w,/London System/,seq)
}
for(const seq of ['d4','d4 d5 Nf3 Nf6','d4 e5 dxe5 Bc5 Bf4','d4 d5 c4 e6 Nf3 Nf6 Bf4','d4 d5 Nc3 Nf6 Bf4','d4 d5 Nf3 Nf6 e3 e6 Bd3','g4 e5 h3 Nc6','Nf3 c5 d4 Qb6 Nbd2 cxd4 Nc4 Qe6 Qxd4 d5 Bf4']){
 assert.notEqual(openingGroup(review(seq)),'London System',seq)
}
assert.equal(openingGroup(review('d4 d5 Nf3 Nf6 e3 e6 Bd3')),'Colle System')
console.log('PASS London, accelerated & alternate orders, cached summaries, unrelated openings')
