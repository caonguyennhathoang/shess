// Chess.com's public archives include ECOUrl in the PGN, even in older
// saved games that did not retain the JSON eco field. No engine is needed.
export function chessOpening(item){
 const pgn=typeof item?.pgn==='string'?item.pgn:''
 const tag=key=>pgn.match(new RegExp('(?:^|\\n)\\['+key+' "([^"\\r\\n]+)"\\]'))?.[1]
 let url
 for(const value of [item?.eco,tag('ECOUrl')]){
  try{
   const u=new URL(value)
   if(u.protocol==='https:'&&['www.chess.com','chess.com'].includes(u.hostname)&&/^\/openings\/[^/]+\/?$/.test(u.pathname)){
    url=u;break
   }
  }catch{}
 }
 if(!url)return null
 let slug
 try{slug=decodeURIComponent(url.pathname.split('/')[2])}catch{return null}
 // Only remove the move sequence from the URL. Preserve its named variation.
 const name=(tag('Opening')||slug.replace(/(?:\.\.\.)?-\d+\..*$|\.\.\.\d+\..*$/, '').replace(/-/g,' '))
  .replace(/\b(Queen|King|Owen)s\b/g,"$1's").replace(/\bReti\b/g,'Réti').replace(/\s+with$/,'').trim()
 if(!name)return null
 // Use the explicit system in the source label, never infer one from moves.
 const system=name.match(/\b(?:Accelerated )?London System\b|\bColle System\b|\bRapport Jobava System\b/)
 const family=system?.[0]||name.match(/^.*?\b(?:Defense|Opening|System|Gambit(?: Accepted| Declined)?|Game|Attack)\b/)?.[0]||name
 return {name,group:family,eco:/^[A-E]\d\d$/.test(tag('ECO'))?tag('ECO'):'',url:url.href,source:'Chess.com'}
}

// Update metadata independently of the engine result and grading version.
export function syncChessOpening(item,review){
 const opening=chessOpening(item)
 if(!opening||JSON.stringify(review.opening)===JSON.stringify(opening))return false
 review.opening=opening
 return true
}

export function applyChessOpening(row,item){
 const opening=chessOpening(item)
 if(!opening)return false
 row.opening=opening
 row.book=opening.group
 return true
}
