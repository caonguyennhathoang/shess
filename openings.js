import data from './opening-index.json'
import {chessOpening} from './chess-opening'
import {hash} from './upstream/src/lib/review/positionKey'

// Lichess conventions: family: variation, subvariation. A move qualifier
// distinguishes a line without introducing another named variation.
export function openingPath(name){
 const [family,variation]=name.split(': ')
 return variation?[family,...variation.split(/, (?!with |\d+\.)/)]:[family]
}

function lookup(move){
 const fen=move.fenAfter
 return fen&&data.index[hash(fen.split(' ').slice(0,4).join(' '))]
}

// A rare reply can leave the position book before White completes the
// London. Only infer the setup from early development in generic lines.
function londonPly(r,name){
 if(!/^(Queen's Pawn Game|Indian Defense|Zukertort Opening)(: (Zukertort Variation|Knights Variation|Kingside Fianchetto|Rossolimo Variation|Symmetrical Variation))?$/.test(name))return 0
 const white=new Set()
 for(const [i,{move:m}] of r.moves.slice(0,9).entries()){
  if(m.color!=='w')continue
  if(!['d4','Bf4','Nf3','e3','c3','Nbd2','Nd2'].includes(m.san))return 0
  white.add(m.san)
  if(white.has('d4')&&white.has('Bf4')&&(white.has('Nf3')||white.has('c3')&&white.has('e3')))return i+1
 }
 return 0
}

// Group system names across ECO families, retaining the full book line in review.
export function openingGroup(r){
 if(r.opening?.source==='Chess.com')return r.opening.group
 const hit=openingInfo(r)
 const name=hit.ply?hit.name:r.opening?.name
 if(!name)return
 if(/(?:^|: )(?:Accelerated )?London System(?:$|[:,])/.test(name)||londonPly(r,name))return 'London System'
 const [family,branch]=openingPath(name)
 if(branch?.endsWith(' System')&&["Queen's Pawn Game","Indian Defense"].includes(family))return branch
 return family
}

// ECO describes a shared position. Only attribute distinct book choices
// to a player, and show their actual moves when no separate name exists.
const notation=m=>m.moveNumber+(m.color==='w'?'.':'…')+m.san
const sideName={w:'Trắng',b:'Đen'}
function choices(r){
 const labels={},seen=new Set(),history=[]
 let lastName
 for(const {move} of r.moves.slice(0,data.max)){
  const name=lookup(move)?.split('|')[1]
  if(!name)continue
  lastName=name
  if(seen.has(name))continue
  seen.add(name)
  const branch=openingPath(name).at(-1)
  if(/^(Main Line|Normal Variation|Classical Variation|Modern Variations?|Traditional Line|Normal Line)$/i.test(branch))continue
  // Some reference lines only acquire their name after the reply.
  // A defence (except a reversed one) belongs to Black even then.
  const defense=/\bDefen[cs]e$/.test(branch)&&!/(Reversed |, with )/.test(branch)
  const side=defense?'b':data.side[hash(name)]
  if(side&&labels[side==='w'?'b':'w']!==branch){
   labels[side]=branch
   history.push({side,branch,move})
  }
 }
 const setup=londonPly(r,lastName)
 if(setup){
  labels.w='London System'
  history.push({side:'w',branch:labels.w,move:r.moves[setup-1].move})
 }
 return {labels,history,setup}
}
export function sideOpenings(r,item){
 const source=chessOpening(item)||(r.opening?.source==='Chess.com'?r.opening:null)
 if(source)return {w:source.group,b:source.group}
 const {labels}=choices(r)
 for(const side of ['w','b']){
  labels[side]||=r.moves.filter(e=>e.move.color===side).slice(0,2)
   .map(({move:m})=>notation(m)).join(' · ')||'Chưa đi quân'
 }
 return labels
}

export function openingInfo(r,item){
 const source=chessOpening(item)||(r.opening?.source==='Chess.com'?r.opening:null)
 if(source)return {...source,ply:0}
 // Match the last known position, including castling rights and legal en passant.
 // Cached labels used to ignore those fields, so re-evaluate saved games too.
 const moves=r.moves
 for(let i=Math.min(data.max,moves.length)-1;i>=0;i--){
  const hit=lookup(moves[i].move)
  if(!hit)continue
  const [eco,name]=hit.split('|')
  return {eco,name,ply:i+1}
 }
 return {name:'Chưa xác định',eco:'',ply:0}
}
export function openingPanel(r,esc,item){
 const source=chessOpening(item)
 if(source)return '<details class="opening"><summary><span>Khai cuộc '+esc(source.eco)+'</span>'+esc(source.name)+'</summary><a href="'+esc(source.url)+'" target="_blank" rel="noopener">Chess.com ↗</a></details>'
 const info=openingInfo(r),path=openingPath(info.name)
 const {history,setup}=choices(r)
 const ply=Math.max(info.ply,setup)
 const sides=['w','b'].map(side=>{
  const entries=history.filter(e=>e.side===side)
  const last=entries.at(-1)
  const parent=setup&&side==='w'?[]:path.filter(part=>part!==last?.branch&&entries.some(e=>e.branch===part))
  const sequence=r.moves.slice(0,Math.max(ply,4)).filter(e=>e.move.color===side)
   .map(({move})=>notation(move)).join(' · ')
  const label=last?[...parent,last.branch].join(' → '):sequence||'Chưa đi quân'
  const detail=last?sequence:sequence?'Chưa có tên riêng cho thế này':''
  return '<span class="bookSide"><b>'+sideName[side]+'</b><span>'+esc(label)+'<small>'+esc(detail)+'</small></span></span>'
 }).join('')
 const tree=path.length>1?'<ol class="openingPath">'+path.map((part,i)=>{
  const owner=history.find(e=>e.branch===part)
  const detail=owner?' · '+sideName[owner.side]+(owner.move.color===owner.side?' '+notation(owner.move):''):''
  return '<li><small>'+(i===0?'Khai cuộc gốc':i===1?'Nhánh':'Biến')+esc(detail)+'</small>'+esc(part)+'</li>'
 }).join('')+'</ol>':''
 const moves=r.moves.slice(0,ply).map(({move:m},i)=>
  (m.color==='w'?m.moveNumber+'. ':i===0?m.moveNumber+'…':'')+m.san).join(' ')
 const line=moves?'<p>Trình tự trong ván</p><p>'+esc(moves)+'</p>':'<p>Chưa tìm thấy thế cờ có tên trong kho khai cuộc.</p>'
 return '<details class="opening"><summary><span>Khai cuộc '+esc(info.eco)+'</span>'+sides+'</summary>'+tree+line+'</details>'
}
