import {verifyOffers,gradingVersion} from './sacrifice'
import {createEnginePool} from './upstream/src/lib/engine/pool'
import {parseGame} from './upstream/src/lib/review/pgn'
import {runReview,classifyGame} from './upstream/src/lib/review/review'
import {loadBook} from './upstream/src/lib/review/book'
import {gameAccuracy} from './upstream/src/lib/review/accuracy'
let pool
export function stop(){pool?.dispose();pool=null}
export async function analyze(item,depth,progress){
 const g=parseGame(item.pgn),book=loadBook(),p=createEnginePool()
 // Imported PGN may omit Elo. Never borrow the opponent's rating.
 for(const side of ['white','black']){
  const elo=Number(g[side+'Elo'])||Number(item[side]?.rating)
  if(elo>0)g[side+'Elo']=String(elo)
 }
 pool=p
 try{
 const pos=await runReview(g,p.searchers,{depth,verifyDepth:depth+4,book,onProgress:q=>progress?.({...q,share:q.share*.96})})
 if(pos.some(x=>!x))throw Error('Thiếu kết quả. Hãy chạy lại.')
 const {moves,opening}=classifyGame(g,pos,await book)
 progress?.({share:.96,checkingOffers:true})
 await verifyOffers(moves,{white:{rating:Number(g.whiteElo)},black:{rating:Number(g.blackElo)}},depth,p)
 return {
  gradingVersion,depth,opening,accuracy:gameAccuracy(moves),scores:pos.map(x=>x.eval),
  moves:moves.map(({move,cls,bestSan,bestUci,bestLine,secondLine,replyLine,sacrifice,quietLine,missed,highlight,loss,disagreement,evalBefore,evalAfter},i)=>({
   move,cls,bestSan,bestUci,bestPV:bestLine?.pv.slice(0,6),replyPV:replyLine?.pv.slice(0,6),
   bestEval:bestLine?.eval,secondEval:secondLine?.eval,secondUci:secondLine?.pv[0],
   sacrifice,quietLine:quietLine&&{pv:quietLine.pv.slice(0,4),eval:quietLine.eval},missed,
   loss,evalBefore,evalAfter,depth:pos[i].depth,uncertain:disagreement>=.05||undefined,
   ...(cls==='great'?{highlight,alternative:secondLine?.pv[0],alternativeEval:secondLine?.eval}:{})
  }))
 }
 }finally{p.dispose();if(p===pool)pool=null}
}
