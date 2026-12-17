import {panel} from './panel'
import {history,record} from './coach'
import {analyze,stop} from './engine'
import {gradingVersion} from './sacrifice'
const read=()=>{try{return JSON.parse(localStorage.favoriteAccounts||'[]')}catch{return []}}
export function favorites(host,{esc,open,get}){
 host.innerHTML='<h2>★ Tài khoản yêu thích</h2><form class="favoriteForm"><input required maxlength="50" pattern="[a-zA-Z0-9_-]{1,50}" placeholder="Username Chess.com" aria-label="Tài khoản yêu thích"><button>Thêm</button></form><div class="favoriteList"></div>'
 function list(){
  host.querySelector('.favoriteList').innerHTML=read().map((name,i)=>'<div><button data-favorite="'+i+'">'+esc(name)+' · Thiên tài</button><button data-remove="'+i+'" aria-label="Bỏ yêu thích '+esc(name)+'">×</button></div>').join('')
 }
 host.querySelector('form').onsubmit=e=>{
  e.preventDefault();e.stopPropagation()
  const input=e.target.querySelector('input'),name=input.value.trim(),all=read()
  if(!/^[\w-]{1,50}$/.test(name))return
  if(!all.some(n=>n.toLowerCase()===name.toLowerCase()))all.push(name)
  localStorage.favoriteAccounts=JSON.stringify(all);input.value='';list()
 }
 host.onclick=e=>{
  const b=e.target.closest('button')
  if(b?.dataset.remove!==undefined){const all=read();all.splice(+b.dataset.remove,1);localStorage.favoriteAccounts=JSON.stringify(all);list()}
  if(b?.dataset.favorite!==undefined)collection(read()[+b.dataset.favorite])
 }
 async function collection(name){
  const dlg=panel('Thiên tài · '+esc(name)),box=dlg.querySelector('.content')
  box.innerHTML='<p class="collectionState">Đang tổng hợp…</p><button class="scanFavorites">Tìm trong toàn bộ lịch sử · Mức 12</button><button class="stopFavorites" hidden>Dừng</button><div class="collectionRows"></div>'
  const state=box.querySelector('p'),rows=box.querySelector('.collectionRows'),scan=box.querySelector('.scanFavorites'),cancel=box.querySelector('.stopFavorites')
  let cancelled=false,running=false
  dlg.addEventListener('close',()=>{cancelled=true;if(running)stop()})
  cancel.onclick=()=>{cancelled=true;cancel.disabled=true;stop()}
  async function render(){
   const data=(await history()).filter(g=>[g.item.white,g.item.black].some(p=>p.username.toLowerCase()===name.toLowerCase()))
   const moments=data.flatMap(g=>g.r.moves.flatMap((e,i)=>e.cls==='brilliant'&&g.item[e.move.color==='w'?'white':'black'].username.toLowerCase()===name.toLowerCase()?[{g,e,i}]:[]))
   rows.innerHTML=moments.map(({g,e},j)=>'<button data-moment="'+j+'"><b>!! '+e.move.moveNumber+(e.move.color==='w'?'. ':'… ')+esc(e.move.san)+'</b><span>'+esc(g.item.white.username)+' · '+esc(g.item.black.username)+'</span><small>'+new Date(g.item.end_time*1000).toLocaleDateString('vi-VN')+'</small></button>').join('')
   rows.onclick=e=>{const b=e.target.closest('[data-moment]');if(!b)return;const {g,e:entry,i}=moments[+b.dataset.moment];dlg.close();open(g,i,entry.move.color)}
   return moments.length
  }
  state.textContent=(await render())+' nước Thiên tài trong các ván đã phân tích trên máy. Nhãn do Ván Cờ chấm.'
  scan.onclick=async()=>{
   cancelled=false;running=true;scan.disabled=true;cancel.disabled=false;cancel.hidden=false
   let completed=0
   try{
    const known=new Set((await history()).filter(g=>g.r.gradingVersion===gradingVersion).map(g=>g.item.url))
    const {archives}=await get('/pub/player/'+encodeURIComponent(name)+'/games/archives')
    for(const archive of archives.slice().reverse()){
     if(cancelled)break
     const month=archive.match(/\d{4}\/\d{2}$/)?.[0]
     if(!month)continue
     state.textContent='Đang tải tháng '+month+' · Đã phân tích '+completed+' ván mới'
     const {games}=await get('/pub/player/'+encodeURIComponent(name)+'/games/'+month)
     for(const game of games){
      if(cancelled)break
      if(known.has(game.url)||!game.pgn||game.rules&&game.rules!=='chess')continue
      state.textContent='Đang phân tích '+game.white.username+' · '+game.black.username+' · '+completed+' ván mới'
      const result=await analyze(game,12)
      await record(game,result)
      known.add(game.url);completed++
      await render()
     }
    }
    state.textContent=(cancelled?'Đã dừng. ':'Đã kiểm tra toàn bộ lịch sử. ')+(await render())+' nước Thiên tài · Nhãn do Ván Cờ chấm.'
   }catch(e){state.textContent=(cancelled?'Đã dừng.':e.message)+' Các ván đã hoàn tất được giữ lại để tiếp tục lần sau.'}
   finally{running=false;scan.disabled=false;cancel.hidden=true}
  }
 }
 list()
}
