import {Chess} from 'chess.js'

// Coordinates in board squares, shared by the live board and exported PNG.
export function mateMarks(game,flip=false){
 if(!game.isCheckmate())return []
 return game.board().flat().flatMap((p,n)=>{
  if(p?.type!=='k')return []
  const j=flip?63-n:n
  const lost=p.color===game.turn()
  return [{kind:lost?'checkmate':'winner',title:lost?'Chiếu bí':'Chiến thắng',
   x:Math.min(7.44,j%8+.72),y:Math.max(0,(j>>3)-.28)}]
 })
}
export function markBoard(board,m,flip){
 board.querySelectorAll('.resultMark').forEach(el=>el.remove())
 if(!m?.isMate&&!m?.san?.endsWith('#'))return false
 const marks=mateMarks(new Chess(m.fenAfter||m.after),flip)
 for(const {kind,title,x,y} of marks){
  const img=new Image()
  img.className='resultMark '+kind
  img.alt=title;img.src='/'+kind+'.svg'
  img.style.left=x*12.5+'%';img.style.top=y*12.5+'%'
  board.append(img)
 }
 return marks.length>0
}
