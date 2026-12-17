const assert=require('node:assert/strict')
const {Chess}=require('chess.js')
const bundle=require('esbuild').buildSync({entryPoints:['sacrifice.js'],bundle:true,write:false,platform:'node',format:'cjs'})
const api={}
new Function('module','require',bundle.outputFiles[0].text)(api,require)
const {verifyOffer,offers}=api.exports
function move(fen,uci){
 const c=new Chess(fen),m=c.move(uci)
 return {fenBefore:fen,fenAfter:m.after,uci,color:m.color,piece:m.piece,from:m.from,to:m.to,captured:m.captured}
}
const fen='r1b1k1nr/pppp1Npp/2nb1q2/8/3pP3/2N5/PPP2PPP/R1BQKB1R b KQkq - 0 6'
const cp=cp=>({kind:'cp',cp})
 const base={move:move(fen,'d4c3'),cls:'inaccuracy',evalBefore:cp(-561),evalAfter:cp(-406),before:.887,after:.817,loss:.07,bestUci:'f6f7',bestLine:{pv:['f6f7'],eval:cp(-561),depth:18},secondLine:{pv:['d4c3'],eval:cp(-406),depth:18}}
const take={pv:['f7h8','c3b2'],eval:cp(-686),depth:18}
async function check(changes,result,expected=false){
 const e={...base,...changes}
 await verifyOffer(e,null,820,18,async()=>[result])
 assert.equal(e.cls,expected?'brilliant':changes.cls||base.cls)
 return e
}
;(async()=>{
 const original=await check({},take,true)
 assert.equal(original.sacrifice.trap,true)
 // Reflect ranks, swap colors, and flip every score. The award and the
 // tactical explanation must describe the same opportunity for White.
 const mirrorFen='r1bqkb1r/ppp2ppp/2n5/3Pp3/8/2NB1Q2/PPPP1nPP/R1B1K1NR w KQkq - 0 6'
 const white=await check({move:move(mirrorFen,'d5c6'),evalBefore:cp(561),evalAfter:cp(406),
  bestUci:'f3f2',bestLine:{pv:['f3f2'],eval:cp(561)},secondLine:{pv:['d5c6'],eval:cp(406),depth:18}},
  {pv:['f2h1','c6b7'],eval:cp(686),depth:18},true)
 assert.equal(white.sacrifice.trap,true)
 assert.equal(white.sacrifice.pieces[0].square,'h1')
 assert.deepEqual(white.sacrifice.acceptance,['f2h1','c6b7'])
 const outside={...base,secondLine:null}
 const paths=[]
 await verifyOffer(outside,null,820,18,async q=>{
  paths.push(q.fen)
  return [q.fen===fen?{...base.secondLine,depth:18}:take]
 })
 assert.deepEqual(paths,[fen,base.move.fenAfter])
 assert.equal(outside.cls,'brilliant')
 await check({secondLine:null},{...base.secondLine,eval:cp(200),depth:18})
 await check({secondLine:null},{...base.secondLine,depth:4})
 await check({loss:.2,cls:'blunder'},take)
 await check({cls:'forced'},take)
 await check({cls:'book'},take)
 await check({evalBefore:{kind:'mate',winner:'b'}},take)
 await check({after:.23},take)
 await check({}, {...take,eval:cp(400)})
 await check({}, {...take,eval:cp(-415)})
 await check({}, {...take,depth:5})
 await check({}, {...take,pv:['f7d6','f6d6']})
 await check({}, {...take,pv:['f7h8','a1a7']})
 await check({replyLine:{pv:['f7h8']}},take)
 const provisional={...base,cls:'brilliant',baseClass:'great',bestUci:'d4c3',secondLine:base.bestLine,
  evalBefore:cp(-406),loss:0,before:.817,replyLine:{pv:['f7h8']}}
 const verified={...provisional}
 await verifyOffer(verified,null,2000,18,async()=>[{...take,eval:cp(-406)}])
 assert.equal(verified.cls,'brilliant')
 assert.equal(verified.sacrifice.trap,false)
 // Search drift in the chosen top line does not create a fictitious lost
 // alternative. The actual defense and acceptance must both remain sound.
 const drift={...provisional,evalBefore:cp(-800),secondLine:{pv:['f6f7'],eval:cp(0),depth:18}}
 await verifyOffer(drift,null,2000,18,async()=>[{...take,eval:cp(-406)}])
 assert.equal(drift.cls,'brilliant')
 const refuted={...provisional}
 await verifyOffer(refuted,null,820,18,async()=>[{...take,eval:cp(200)}])
 assert.equal(refuted.cls,'great')
 // A tempting line ending in mate does not rescue a bad offer against
 // proper defense, even at the lowest rating and even with optimistic loss.
 for(const rating of [100,820,2000,2800,null]){
  const losing={...provisional,evalBefore:cp(130),evalAfter:cp(130),before:.38,after:.38,replyLine:null}
  await verifyOffer(losing,null,rating,18,async()=>[{...take,eval:{kind:'mate',winner:'b'}}])
  assert.equal(losing.cls,'great')
  const sound={...provisional}
  await verifyOffer(sound,null,rating,18,async()=>[{...take,eval:cp(-406)}])
  assert.equal(sound.cls,'brilliant')
 }
 // Opera game: the queen is genuinely offered for a forced mate. The
 // knight's only legal capture is compulsory, so this is not a trap.
 const opera={move:move('4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16','b3b8'),
  cls:'best',evalBefore:{kind:'mate',winner:'w',moves:2},evalAfter:{kind:'mate',winner:'w',moves:1},
  before:1,after:1,loss:0,bestUci:'b3b8',secondLine:{pv:['b3e6'],eval:cp(0)},replyLine:{pv:['d7b8']}}
 await verifyOffer(opera,null,null,18,async()=>[{depth:18,eval:opera.evalAfter,pv:['d7b8','d1d8']}])
 assert.equal(opera.cls,'brilliant')
 assert.equal(opera.sacrifice.trap,false)
 // A checking sacrifice can turn a material advantage into forced mate.
 // A second mate without the sacrifice or a refutation must veto it.
 for(const [alternative,accepted,expected] of [
  [cp(1800),opera.evalAfter,'brilliant'],
  [opera.evalBefore,opera.evalAfter,'best'],
  [cp(1800),cp(800),'best'],
  [cp(0),{kind:'mate',winner:'b',moves:2},'best']
 ]){
  const {sacrifice,quietLine,...entry}=opera
  entry.cls='best'
  entry.move={...opera.move,isCheck:true}
  entry.secondLine={pv:['b3e6'],eval:alternative,depth:18}
  await verifyOffer(entry,null,1400,18,async()=>[{depth:18,eval:accepted,pv:['d7b8','d1d8']}])
  assert.equal(entry.cls,expected)
 }
 // A checking move can win material on a different square by deflection
 // or clearance. A legal PV must demonstrate the specific mechanism.
 for(const [start,uci,alt,pv,motif] of [
  ['r2qk2r/2p2p1p/b1np1np1/1Nb1p3/p3P3/P4Q1P/BPPPNPP1/R1B1K2R w KQkq - 1 12','b5c7','b5c3',['d8c7','f3f6'],'deflection'],
  ['3rrk2/2p2p2/ppPb1n2/5N2/P3p3/2P5/1P1N1PPP/4RRK1 b - - 0 24','d6h2','e4e3',['g1h2','d8d2'],'clearance']
 ]){
  const entry={move:move(start,uci),cls:'best',evalBefore:cp(0),evalAfter:cp(0),
   before:.5,after:.5,loss:0,bestUci:uci,secondLine:{pv:[alt],eval:cp(0)},replyLine:{pv}}
  await verifyOffer(entry,null,1500,18,async()=>[{depth:18,eval:cp(0),pv}])
  assert.equal(entry.cls,'brilliant',uci)
  assert.equal(entry.sacrifice.motif,motif)
 }
 // Remove a guard without giving check, then recover on another square.
 // Repeat with colors swapped and on an unrelated file with a rook.
 for(const [start,uci,alt,pv,valid] of [
  ['rn1q1b1r/4k3/p1p1ppB1/3p3p/3P1BnP/2P1P3/PP1N1PP1/R2Q1RK1 w - - 1 14','g6h5','f2f3',['h8h5','d1g4'],true],
  ['r2q1rk1/pp1n1pp1/2p1p3/3p1bNp/3P3P/P1P1PPb1/4K3/RN1Q1B1R b - - 1 14','g3h4','f7f6',['h1h4','d8g5'],true],
  ['k4r2/8/8/5p2/4n3/7B/8/K3R3 w - - 0 1','h3f5','h3g2',['f8f5','e1e4'],true],
  ['k4r2/8/8/3p1p2/4n3/7B/8/K3R3 w - - 0 1','h3f5','h3g2',['f8f5','e1e4'],false],
  ['k4r2/8/8/5p2/3n4/7B/8/K2R4 w - - 0 1','h3f5','h3g2',['f8f5','d1d4'],false],
 ]){
  const entry={move:move(start,uci),cls:'best',evalBefore:cp(0),evalAfter:cp(0),
   before:.5,after:.5,loss:0,bestUci:uci,secondLine:{pv:[alt],eval:cp(0)},replyLine:{pv}}
  await verifyOffer(entry,null,1500,18,async()=>[{depth:18,eval:cp(0),pv}])
  assert.equal(entry.cls,valid?'brilliant':'best',start)
  if(valid)assert.equal(entry.sacrifice.motif,'removeGuard')
 }
 // A knight is attacked. Counterattacking a second knight with a pawn
 // permits an exchange in two orders. Losing that pawn is not a piece sac.
 for(const [start,uci,alt,accept,returns] of [
  ['r1b1kbnr/pp2pppp/8/3pN3/2Nn1B2/8/PPP1PPPP/2KR1B1R b kq - 2 9',
    'f7f6','d5c4','d1d4',[['d5c4','e5c4','e7e5'],['f6e5','f4e5','d5c4']]],
  ['2kr1b1r/ppp1pppp/8/2nN1b2/3Pn3/8/PP2PPPP/R1B1KBNR w KQ - 2 9',
    'f2f3','d4c5','d8d5',[['d4c5','e4c5','e2e4'],['f3e4','f5e4','d4c5']]]
 ]){
  for(const reply of returns){
   const pv=[accept,...reply],depth=20
   const test=move(start,uci)
   const board=new Chess(test.fenAfter)
   for(const u of pv)board.move(u)
   const entry={move:test,cls:'best',before:.5,after:.5,loss:0,evalBefore:cp(0),evalAfter:cp(0),
    bestUci:uci,bestLine:{pv:[uci,...pv],depth,eval:cp(0)},secondLine:{pv:[alt],depth,eval:cp(0)},
    replyLine:{pv,depth,eval:cp(0)}}
   let searched=false
   await verifyOffer(entry,null,610,depth,async req=>{
    assert.equal(req.fen,test.fenAfter)
    searched=true
    return [entry.replyLine]
   })
   assert(searched)
   assert.equal(entry.cls,'best')
  }
 }
 const c=new Chess()
 for(const s of ['e4','e5','Nf3','Nc6','Bb5'])c.move(s)
 assert.deepEqual(offers({move:move(c.fen(),'a7a6')}),[])
 c.move('a6')
 assert.deepEqual(offers({move:move(c.fen(),'b5c6')}),[])
 console.log('PASS')
})()

