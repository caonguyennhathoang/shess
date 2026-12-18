import {Chess} from 'chess.js'
import {ChartNoAxesCombined,ArrowRight,ChevronRight,GraduationCap,History,Search,X,UsersRound} from 'lucide'

const valid=/^[\w-]{1,50}$/
export function recent(){
 try{return JSON.parse(localStorage.recentPlayers||'[]').filter(p=>p&&valid.test(p.name)).slice(0,8)}
 catch{return []}
}
export function remember(name,photo){
 if(!valid.test(name))return
 const list=recent(),same=p=>p.name.toLowerCase()===name.toLowerCase()
 const src=photo||list.find(same)?.photo
 try{localStorage.recentPlayers=JSON.stringify([{name,photo:src},...list.filter(p=>!same(p))].slice(0,8))}catch{}
}
export function menu({root,esc,icon,button,item,r,demo}){
 const list=recent()
 const rows=list.map(({name,photo},j)=>{
  const src=/^https:\/\/(images\.chesscomfiles\.com|images\.chess\.com|www\.chess\.com)\//.test(photo)?photo:'/pieces/wP.svg'
  return '<div class="recentRow">'+button('recent'+j,'<img alt="" src="'+esc(src)+'"><b>'+esc(name)+'</b>'+icon(ChevronRight,18))+
    button('forget'+j,icon(X,16),'Bỏ '+esc(name)+' khỏi danh sách')+'</div>'
 }).join('')
 const board=new Chess(r.moves.at(-1).move.fenAfter).board().flat().map(p=>'<span>'+(p?'<img alt="" src="/pieces/'+p.color+p.type.toUpperCase()+'.svg">':'')+'</span>').join('')
 const player=(p,c)=>'<div><img alt="" src="/pieces/'+c+'P.svg"><b>'+esc(p.username)+'</b><span>'+(p.result==='win'?'1':p.result==='checkmated'||[item.black,item.white].some(x=>x.result==='win')?'0':'½')+'</span></div>'
 root.innerHTML=`<header class="homeTop"><div class="brand"><img alt="" src="/brand/shess-192.png"><span class="brandWordmark"><strong>Shess</strong><small>by Shadrowsily</small></span></div>
 ${button('scanStats',icon(ChartNoAxesCombined,21)+'<span>Thống kê</span>','Thống kê lịch sử')}
 ${button('train',icon(GraduationCap,21)+'Luyện tập')}</header>
 <div class="home">
 <div class="welcome">
 <div class="art" aria-hidden="true"><div></div><img src="/pieces/bR.svg"><img src="/pieces/wN.svg"><img src="/pieces/bP.svg"></div>
 <div class="lookup"><h1>Tìm người chơi</h1>
 <form>${icon(Search,22)}<input aria-label="Username Chess.com" placeholder="Tên người dùng Chess.com" required maxlength="50" pattern="[a-zA-Z0-9_\\-]{1,50}" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
 <button aria-label="Tìm người chơi"><span>Tìm</span>${icon(ArrowRight,20)}</button></form></div>
 </div>
 <div class="homeGrid"><div><h2>${icon(History,21)} Đã xem gần đây</h2>
 <div class="roster">${rows||'<div class="noPlayers">'+icon(UsersRound,32)+'Chưa có hồ sơ nào được xem</div>'}</div></div>
 <div><h2>${demo?'Ván mẫu':'Ván gần nhất'}</h2>
 <button class="resume" data-a="resume"><div class="miniBoard" aria-hidden="true">${board}</div>
 <div class="gameNames">${player(item.white,'w')}${player(item.black,'b')}<strong>${demo?'Xem ván mẫu':'Xem lại ván đấu'} ${icon(ArrowRight,18)}</strong></div></button>
 <div class="library"></div></div></div>
 </div>`
 root.querySelectorAll('.recentRow img').forEach(img=>img.onerror=()=>{img.onerror=null;img.src='/pieces/wP.svg'})
}
