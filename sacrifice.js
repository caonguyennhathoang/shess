import {Chess} from 'chess.js'
import {unsafePieces,see,wasFreeMaterial,guardTargets,detectSacrifice} from './upstream/src/lib/review/safety'
import {placementFromFen} from './upstream/src/lib/chess/fen'
import {PIECE_VALUE} from './upstream/src/lib/chess/types'
import {expectedScore,decisiveSlope,expectedScoreAt} from './upstream/src/lib/review/classify'
import {reviewNodes} from './upstream/src/lib/review/depths'

// All scores are from the mover's perspective. These are local policy choices.
export const gradingVersion=11
const eligible=new Set(['best','great','excellent','good','inaccuracy'])
const NEAR_BEST=.02, TRAP_GAIN=.05, CLEAR_EDGE=.75, DECIDED=.93
// A losing offer never qualifies, even if accepting it gets the opponent mated.
// Only an objectively winning trap gets extra latitude, at most 3 points for Elo.
function trapLimit(rating){
 const novice=rating>0?Math.max(0,Math.min(1,(2000-rating)/1200)):0
 return .05+.03*novice
}

// A rook with no safe square may still be saved by taking its attacker.
// Require a legal alternative that saves the material instead of testing
// only moves of the rook itself.
export function offers(entry,previous){
 const m=entry.move,c=new Chess(m.fenAfter)
 const taken=PIECE_VALUE[m.captured]||0
 const targets=unsafePieces(m.fenAfter,m.color,taken)
 if(!targets.length)return []
 const old=previous?unsafePieces(previous.move.fenBefore,m.color):[]
 const board=placementFromFen(m.fenAfter)
 const captures=c.moves({verbose:true}).filter(x=>x.captured)
 const found=[]
 for(const pc of targets){
  if(old.some(p=>p.square===(pc.square===m.to?m.from:pc.square)&&p.type===pc.type))continue
  const ways=captures.filter(x=>x.to===pc.square&&see(board,pc.square,c.turn(),[x.from])>taken)
  if(ways.length)found.push({pc,ways})
 }
 return found
}

function saves(m,pc,uci){
 const board=new Chess(m.fenBefore)
 let alt
 try{alt=board.move(uci)}catch{return false}
 const origin=pc.square===m.to?m.from:pc.square
 const square=alt.from===origin?alt.to:origin
 // A fair trade also saves the material (e.g. swapping queens instead of
 // giving the queen away to force a mate).
 return !unsafePieces(alt.after,m.color,PIECE_VALUE[alt.captured]||0).some(p=>p.square===square)
}

// With two sacrifices in MultiPV, the runner-up may also leave this piece
// hanging. Require a searched alternative that actually keeps the material.
async function savingLine(m,pc,alt,depth,search){
 if(saves(m,pc,alt.pv[0]))return alt
 const options=new Chess(m.fenBefore).moves({verbose:true})
  .filter(a=>a.lan!==m.uci&&saves(m,pc,a.lan))
  .map(a=>a.lan)
 if(!options.length)return null
 const [line]=await search({fen:m.fenBefore,depth,multipv:1,searchmoves:options,nodes:reviewNodes(depth),fresh:true})
 return line?.depth>=Math.min(12,depth)&&options.includes(line.pv[0])?line:null
}

// A capture elsewhere counts only if the offer created the opportunity.
function tacticalRecovery(m,take,reply){
 if(take.to===reply.to||wasFreeMaterial(m.fenBefore,reply.to))return
 const before=new Chess(m.fenBefore)
 if(take.to===m.to&&guardTargets(m).includes(reply.to)&&
    before.attackers(reply.to,m.color).includes(reply.from)&&
    see(placementFromFen(take.after),reply.to,m.color,[reply.from])>0)return 'removeGuard'
 const offered=new Chess(m.fenAfter)
 const checking=offered.inCheck()
 const gain=see(placementFromFen(take.after),reply.to,m.color,[reply.from])
 const opens=reply.from!==m.to&&!before.attackers(reply.to,m.color).includes(reply.from)
 if(!checking&&gain<=0)return
 if(offered.attackers(reply.to,take.color).includes(take.from)&&
    (checking||before.attackers(reply.to,m.color).includes(reply.from)))return 'deflection'
 if(opens)return checking?'clearance':'openLine'
}

// A pawn collecting an equal piece elsewhere can itself be recaptured.
// That leaves at most a pawn invested, not a second piece sacrifice.
// Preserve forcing checks, mates and tactics created by removing a guard.
function simpleCounterTrade(m,take,reply){
 if(m.isCheck||m.captured||take.to===m.to||reply.to===take.to||
    reply.piece!=='p'||!reply.captured||reply.promotion||/[+#]/.test(reply.san))return false
 if(PIECE_VALUE[reply.captured]<PIECE_VALUE[take.captured])return false
 return reply.from===m.to||wasFreeMaterial(m.fenBefore,reply.to)
}

async function verifyDirect(e,previous,rating,depth,search){
 // A static sacrifice tag is provisional. Require the same evidence whether
 // the initial search picked this move first, second, or outside MultiPV.
 if(e.cls==='brilliant')e.cls=e.baseClass||'best'
 const m=e.move,limit=trapLimit(rating)
 if(!eligible.has(e.cls)||m.isMate||m.promotion||!e.bestUci)return
 const score=ev=>expectedScore(ev,m.color)
 const before=score(e.evalBefore),after=score(e.evalAfter)
 if(e.evalBefore.kind==='mate'&&(e.evalBefore.winner!==m.color||e.evalAfter.kind!=='mate'))return
 const top=m.uci===e.bestUci
 if(Math.min(e.after,after)<.5-NEAR_BEST||e.loss>limit||(!top&&before-after>limit))return
 const alt=top?(e.quietLine||e.secondLine):e.bestLine
 if(!alt?.pv.length||alt.pv[0]===m.uci)return
 // The played move has to hold up both in the same-root comparison and
 // against the opponent's strongest reply, not only the reply in the PGN.
 const candidates=offers(e,previous)
 if(!candidates.length)return
 const minDepth=Math.min(12,depth)
 let defended=after
 if(!top){
  let played=e.secondLine
  if(played?.pv[0]!==m.uci||!(played.depth>=minDepth)){
   // MultiPV can omit a sound sacrifice when several moves are close.
   ;[played]=await search({fen:m.fenBefore,depth,multipv:1,searchmoves:[m.uci],nodes:reviewNodes(depth),fresh:true})
   if(played?.pv[0]!==m.uci||!(played.depth>=minDepth))return
  }
  defended=Math.min(after,score(played.eval))
 }
 // For the top move compare the independently searched reply with the
 // runner-up. A lower score than its own old PV is not a missed opportunity.
 const loss=Math.max(e.loss,(top?Math.min(before,score(alt.eval)):before)-defended)
 if(defended<.5-NEAR_BEST||loss>limit||(loss>NEAR_BEST&&defended<CLEAR_EDGE))return
 for(const {pc,ways} of candidates.sort((a,b)=>PIECE_VALUE[b.pc.type]-PIECE_VALUE[a.pc.type])){
  const safe=await savingLine(m,pc,alt,depth,search)
  if(!safe)continue
  // A large centipawn score can cross the conversion cutoff at high depth.
  // A forcing sacrifice that changes this into a proven mate is distinct.
  const decided=expectedScoreAt(safe.eval,m.color,decisiveSlope(rating))>=DECIDED
  if(decided&&!(top&&m.isCheck&&pc.square===m.to&&safe.eval.kind==='cp'&&
     e.evalAfter.kind==='mate'&&e.evalAfter.winner===m.color))continue
  const [line]=await search({fen:m.fenAfter,depth,multipv:1,searchmoves:ways.map(x=>x.lan),nodes:reviewNodes(depth),fresh:true})
  if(!line||line.pv.length<2)continue
  const take=ways.find(x=>x.lan===line.pv[0])
  if(!take)continue
  let reply
  try{reply=new Chess(take.after).move(line.pv[1])}catch{continue}
  const mate=line.eval.kind==='mate'&&line.eval.winner===m.color
  if(!mate&&simpleCounterTrade(m,take,reply))continue
  if(decided&&!mate)continue
  // A short search can terminate early on a proven forced mate in one.
  if(!(line.depth>=minDepth)&&!(mate&&ways.length===1&&new Chess(reply.after).isCheckmate()))continue
  const accepts=score(line.eval)
  const bestTakes=ways.some(x=>x.lan===e.replyLine?.pv[0])
  const sameDefense=take.lan===e.replyLine?.pv[0]&&reply.lan===e.replyLine?.pv[1]
  if(accepts<.5-NEAR_BEST||(!sameDefense&&accepts<after-NEAR_BEST))continue
  // Count only material the reply actually secures. A recapture of a
  // defended rook can itself be the second sacrifice in a combination.
  let motif
  const recovers=reply.captured?see(placementFromFen(take.after),reply.to,m.color,[reply.from]):0
  const remaining=PIECE_VALUE[pc.type]-(PIECE_VALUE[m.captured]||0)
  if(!mate&&reply.captured&&recovers>=remaining){
   motif=tacticalRecovery(m,take,reply)
   if(!motif){
    // Ignoring a threatened piece to fork a more valuable target is a
    // counterattack. Verify the gain against the engine's best defense.
    if(top&&e.cls==='best'&&e.replyLine?.pv[0]===take.lan&&e.replyLine?.pv[1]===reply.lan&&
       take.to!==m.to&&reply.from===m.to&&PIECE_VALUE[reply.captured]>PIECE_VALUE[pc.type]&&
       !wasFreeMaterial(m.fenBefore,reply.to)&&!new Chess(m.fenBefore).attackers(reply.to,m.color).includes(m.from)&&
       see(placementFromFen(take.after),reply.to,m.color,[reply.from])>PIECE_VALUE[pc.type]&&
       score(safe.eval)<Math.min(before,after)){
     e.cls='great';e.highlight='counterattack'
    }
    continue
   }
  }
  if(!mate&&reply.captured&&PIECE_VALUE[reply.captured]>=remaining&&recovers<remaining){
   // Confirm a real, legal recapture in the principal variation. A pinned
   // defender in the static exchange calculation alone is insufficient.
   if(!line.pv[2])continue
   let next
   try{next=new Chess(reply.after).move(line.pv[2])}catch{continue}
   if(next.to!==reply.to||!next.captured||PIECE_VALUE[reply.captured]-PIECE_VALUE[next.captured]>=remaining)continue
   motif='continuedOffer'
  }
  const trap=!bestTakes&&((mate&&e.evalAfter.kind!=='mate')||accepts-after>=TRAP_GAIN)
  if(loss>NEAR_BEST&&(!trap||accepts<before-NEAR_BEST))continue
  if(!trap&&!bestTakes&&!motif&&!mate&&!e.sacrifice?.pieces.some(p=>p.square===pc.square))continue
  e.sacrifice={pieces:[pc],acceptance:[take.lan,reply.lan],trap,motif,
   ...(mate?{mate:line.eval.moves}:{})}
  e.cls='brilliant'
  e.quietLine=safe
  return
 }
}

// SEE counts pinned defenders. A legal capture can still win material when
// none of those defenders can actually recapture the checking piece.
function combinationOffers(m,previous){
 const board=new Chess(m.fenAfter),cost=PIECE_VALUE[m.captured]||0
 const old=previous?unsafePieces(previous.move.fenBefore,m.color):[]
 const groups=new Map(),position=placementFromFen(m.fenAfter)
 for(const take of board.moves({verbose:true})){
  if(!take.captured||take.captured==='p'||PIECE_VALUE[take.captured]<=cost)continue
  const pc={square:take.to,type:take.captured,color:m.color}
  const pinned=see(position,take.to,take.color,[take.from])<=cost
  if(pinned&&(!m.isCheck||take.to!==m.to||
    new Chess(take.after).moves({verbose:true}).some(x=>x.to===take.to)))continue
  if(!groups.has(take.to))groups.set(take.to,{pc,ways:[],pinned,
    repeated:old.some(p=>p.square===pc.square&&p.type===pc.type)})
  const group=groups.get(take.to)
  group.ways.push(take)
  group.pinned&&=pinned
 }
 return [...groups.values()]
}

// A legal continuation, not an attack map alone, must demonstrate the
// compensation. In particular distinguish an ordinary recapture from
// deflection, an intermediate check and a second material investment.
function combination(m,offer,line,trap,critical){
 const c=new Chess(m.fenAfter),moves=[]
 try{for(const u of line.pv.slice(0,5))moves.push(c.move(u))}catch{return}
 const [take,reply,next,follow]=moves
 if(!reply||!offer.ways.some(t=>t.lan===take.lan))return
 const mate=line.eval.kind==='mate'&&line.eval.winner===m.color
 const check=x=>x?.san.includes('+')||x?.san.includes('#')
 const val=t=>PIECE_VALUE[t]||0
 const risk=val(take.captured)-val(m.captured)
 // The pawn itself was worth only one. A captured promotion qualifies
 // only when a forcing check demonstrably skewers its capturer.
 if(m.promotion){
  if(m.isCheck&&take.to===m.to&&check(reply)&&next?.piece==='k'&&
     follow?.to===take.to&&follow.captured===take.piece&&val(take.piece)>1)
   return 'promotionSkewer'
  return
 }
 // A new defender can turn a previously loose rook into a deliberate
 // exchange sacrifice. Require the moved defender itself to recapture.
 const newDefense=offer.repeated&&reply.from===m.to&&reply.to===take.to&&
  val(reply.captured)<risk&&!new Chess(m.fenBefore).attackers(take.to,m.color).includes(m.from)
 if(offer.repeated&&!trap&&!mate&&!newDefense)return
 // Leaving the same exchange on the board for several turns does not
 // create a new offer. Keep new intermediate moves and mating tactics.
 if(offer.repeated&&!mate&&!newDefense&&m.to!==take.to&&reply.to===take.to&&reply.from!==m.to&&
    new Chess(m.fenBefore).attackers(take.to,m.color).includes(reply.from))return
 if(mate)return 'matingAttack'
 if(simpleCounterTrade(m,take,reply))return
 if(offer.pinned&&critical)return 'pinnedDefense'
 if(!reply.captured){
  if(trap)return 'trap'
  if(offer.repeated)return
  // A pawn fork after a sacrifice must attack at least two pieces.
  const b=new Chess(reply.after)
  const fork=b.board().flat().filter(p=>p&&p.color!==m.color&&val(p.type)>1&&
    b.attackers(p.square,m.color).includes(reply.to)).length>=2
  if(fork||critical||check(reply))return 'initiative'
  if((offer.pc.square===m.to||m.san==='O-O'||m.san==='O-O-O')&&next&&follow)return 'compensation'
  return
 }
 if(next?.to===reply.to&&next.captured&&val(reply.captured)-val(next.captured)<risk){
  if(follow?.captured&&follow.to!==reply.to)return 'intermediate'
  return 'continuedOffer'
 }
 if(take.to===reply.to){
  // Giving up a piece for one or two pawns on the same square is
  // different from a routine recapture of equal material.
  if(val(reply.captured)<risk&&next&&follow)return 'materialInvestment'
  return
 }
 if(check(reply)&&follow?.captured&&follow.to===take.to&&critical)return 'intermediate'
 if(reply.piece==='p'&&'27'.includes(reply.to[1])&&critical&&trap)return 'promotionThreat'
 if(check(reply)&&trap&&follow?.captured)return 'intermediate'
 const recovery=tacticalRecovery(m,take,reply)
 if(recovery)return recovery
 if(m.isCheck&&check(reply)&&take.to===m.to&&critical)return 'intermediate'
 if(val(reply.captured)<risk&&(critical||trap||check(reply)||m.to===take.to&&next&&follow))return 'compensation'
}

// If the alternative is itself a sacrifice (e.g. a second mating line),
// compare against the best way to keep *all* the material instead.
async function nonSacrificialLine(m,pc,safe,previous,d,search){
 const declined=previous?unsafePieces(previous.move.fenBefore,m.color):[]
 const gives=u=>detectSacrifice(m.fenBefore,u,declined)?.pieces.length
 if(!gives(safe.pv[0]))return safe
 const options=new Chess(m.fenBefore).moves({verbose:true}).map(a=>a.lan)
  .filter(u=>u!==m.uci&&saves(m,pc,u)&&!gives(u))
 if(!options.length)return
 const [line]=await search({fen:m.fenBefore,multipv:1,depth:d,nodes:reviewNodes(d),searchmoves:options,fresh:true})
 if(line?.depth>=d&&options.includes(line.pv[0]))return line
}

// Recheck ambiguous offers with a common search budget. Keep this separate
// from the initial fast path so ordinary moves do not require another pass.
async function verifyCombination(e,previous,rating,depth,search){
 const m=e.move
 if(!eligible.has(e.cls)||e.highlight==='counterattack'||!e.bestLine?.pv.length||
    !e.replyLine?.pv.length||m.isMate||m.promotion&&!m.isCheck||e.loss>.085)return
 const score=ev=>expectedScore(ev,m.color)
 if(score(e.evalAfter)<.44||score(e.evalBefore)<.44)return
 const candidates=combinationOffers(m,previous)
 if(!candidates.length)return
 const d=Math.max(e.loss>.05?18:16,depth,e.bestLine.depth||0,e.replyLine.depth||0)
 const query=(fen,multipv,searchmoves)=>search({fen,multipv,depth:d,searchmoves,nodes:reviewNodes(d),fresh:true})
 const root=e.bestLine.depth>=d&&e.secondLine?.depth>=d?[e.bestLine,e.secondLine]:await query(m.fenBefore,2)
 if(root.length<2||!root.every(l=>l.depth>=d&&l.pv.length))return
 const top=root[0].pv[0]===m.uci
 const played=root.find(l=>l.pv[0]===m.uci)||(await query(m.fenBefore,1,[m.uci]))[0]
 if(!played||played.depth<d||played.pv[0]!==m.uci)return
 const [defense]=e.replyLine.depth>=d?[e.replyLine]:await query(m.fenAfter,1)
 if(!defense?.pv.length||defense.depth<d)return
 const best=score(root[0].eval),held=Math.min(score(played.eval),score(defense.eval))
 const alt=root[top?1:0],critical=top&&held-score(alt.eval)>.09
 // A small disadvantage is playable. A forced loss or a missed mate is not.
 const playable=ev=>expectedScoreAt(ev,m.color,decisiveSlope(rating))>=.45
 if(!playable(played.eval)||!playable(defense.eval)||root[0].eval.kind==='mate'&&
    (played.eval.kind!=='mate'||defense.eval.kind!=='mate'))return
 const loss=Math.max(0,(top?score(alt.eval):best)-held)
 const allowance=trapLimit(rating)
 if(loss>allowance){
  // Reconcile conflicting searches only near a decision boundary.
  // Never select the more favourable of the two scores.
  if(d<18&&loss<=allowance+.02&&Math.abs(score(played.eval)-score(defense.eval))>.025)
   return verifyCombination(e,previous,rating,18,search)
  return
 }
 for(const offer of candidates){
  let safe=await savingLine(m,offer.pc,alt,d,search)
  if(safe?.eval.kind==='mate'&&defense.eval.kind==='mate')
   safe=await nonSacrificialLine(m,offer.pc,safe,previous,d,search)
  if(!safe||expectedScoreAt(safe.eval,m.color,decisiveSlope(rating))>=DECIDED)continue
  const options=offer.ways.map(t=>t.lan)
  const [line]=await query(m.fenAfter,1,options)
  if(!line||line.depth<d||line.pv.length<2)continue
  const accepts=score(line.eval)
  if(!playable(line.eval)||accepts<held-.05)continue
  const mate=line.eval.kind==='mate'&&line.eval.winner===m.color
  const trap=!options.includes(defense.pv[0])&&accepts>=score(defense.eval)+TRAP_GAIN
  const motif=combination(m,offer,line,trap,critical)
  if(!motif)continue
  const forcing=mate||['clearance','openLine','deflection','removeGuard','intermediate'].includes(motif)
  // Extra tolerance only for a verified tactic with compensation, never
  // for a merely tempting offer when there is a stronger defense.
  if(!trap&&!(forcing&&held>=CLEAR_EDGE)&&loss>Math.min(.05,allowance-.02))continue
  e.sacrifice={pieces:[offer.pc],acceptance:line.pv.slice(0,2),trap,motif,
   ...(mate?{mate:line.eval.moves}:{}),...(motif==='promotionSkewer'?{finish:line.pv.slice(2,4)}:{})}
  e.cls='brilliant'
  e.quietLine=safe
  return
 }
}

// A capture ending the game by stalemate has no second ply to verify.
function escapeByStalemate(e){
 const m=e.move,take=e.replyLine?.pv[0]
 if(!take||!eligible.has(e.cls)||m.uci!==e.bestUci||m.promotion||!e.secondLine?.eval||
    e.evalAfter.kind!=='cp'||e.evalAfter.cp!==0||e.evalBefore.kind!=='cp'||e.evalBefore.cp!==0||
    expectedScore(e.secondLine.eval,m.color)>.35||!e.bestLine?.pv[1])return
 const c=new Chess(m.fenAfter)
 let t
 try{t=c.move(take)}catch{return}
 if(t.to!==m.to||!t.captured||t.captured==='p'||(PIECE_VALUE[m.captured]||0)>=PIECE_VALUE[t.captured]||!c.isStalemate())return
 const other=new Chess(m.fenAfter)
 try{other.move(e.bestLine.pv[1])}catch{return}
 if(!other.isStalemate())return
 e.sacrifice={pieces:[{color:m.color,type:t.captured,square:t.to}],motif:'stalemate',drawLine:[take]}
 e.cls='brilliant'
}

// A lower promotion can win a tempo or avoid stalemate without offering a piece.
// Require a unique benefit over BOTH the next best move and a queen on this square.
async function underpromotion(e,rating,depth,search){
 const m=e.move
 if(!['n','r','b'].includes(m.promotion)||m.uci!==e.bestUci||!eligible.has(e.cls)||e.loss>.02)return
 const d=Math.max(16,depth),q=m.uci.slice(0,4)+'q'
 const query=(fen,multipv,searchmoves)=>search({fen,multipv,depth:d,nodes:reviewNodes(d),searchmoves,fresh:true})
 const [first,second]=await query(m.fenBefore,2)
 const valid=l=>l?.pv?.length&&(l.depth>=d||l.eval.kind==='mate'&&l.eval.moves<=2)
 if(!valid(first)||!valid(second)||first.pv[0]!==m.uci||second.pv[0]===m.uci)return
 const queen=second.pv[0]===q?second:(await query(m.fenBefore,1,[q]))[0]
 if(!valid(queen)||queen.pv[0]!==q)return
 const defense=m.isMate?first:(await query(m.fenAfter,1))[0]
 if(!valid(defense))return
 const score=ev=>expectedScoreAt(ev,m.color,decisiveSlope(rating))
 const held=Math.min(score(first.eval),score(defense.eval),score(e.evalAfter))
 const other=Math.max(score(second.eval),score(queen.eval))
 if(held<.48||other>=DECIDED||held-other<.09)return
 e.cls='brilliant'
 e.sacrifice=null
 e.promotionProof={pv:queen.pv.slice(0,4),eval:queen.eval}
}

export async function verifyOffer(e,previous,rating,depth,search){
 const cache=new Map()
 const lookup=req=>{
  const key=JSON.stringify([req.fen,req.depth,req.multipv,req.searchmoves])
  if(!cache.has(key))cache.set(key,search(req))
  return cache.get(key)
 }
 await verifyDirect(e,previous,rating,depth,lookup)
 if(e.cls!=='brilliant')escapeByStalemate(e)
 if(e.move.promotion&&e.move.promotion!=='q')await underpromotion(e,rating,depth,lookup)
 if(e.cls!=='brilliant')await verifyCombination(e,previous,rating,depth,lookup)
}

export async function verifyOffers(moves,item,depth,pool){
 let index=0
 await Promise.all(pool.searchers.map(async search=>{
  while(index<moves.length){
   const i=index++,e=moves[i]
   const rating=item[e.move.color==='w'?'white':'black']?.rating
   await verifyOffer(e,moves[i-1],rating,Math.min(20,depth+4),search)
  }
 }))
}
