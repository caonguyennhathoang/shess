import {Bookmark,BookmarkCheck,Pencil,Trash2} from 'lucide'
import {panel} from './panel'

// Separate the small list from full PGNs and reviews. History eviction
// cannot remove a saved game. A manual removal survives automatic reviews.
const entries=new Map()
let db,failed=false
function transaction(mode,action){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['list','reviews'],mode)
  const req=action(tx.objectStore('list'),tx.objectStore('reviews'))
  tx.oncomplete=()=>resolve(req?.result)
  tx.onabort=()=>reject(tx.error)
 })
}
export async function loadLibrary(){
 try{
  db=await new Promise((resolve,reject)=>{
   const q=indexedDB.open('van-co-library',1)
   q.onupgradeneeded=()=>{
    q.result.createObjectStore('list')
    q.result.createObjectStore('reviews')
   }
   q.onsuccess=()=>resolve(q.result)
   q.onerror=()=>reject(q.error)
  })
  for(const row of await transaction('readonly',list=>list.getAll()))entries.set(row.url,row)
 }catch{failed=true}
}
const saved=url=>!!entries.get(url)?.saved
export const reviewTitle=item=>entries.get(item.url)?.title||'Xem lại ván đấu'
export function bookmark(item,button,icon){
 return button('bookmark',icon(saved(item.url)?BookmarkCheck:Bookmark,21),
  saved(item.url)?'Sửa tên hoặc bỏ khỏi Ván hay':'Lưu vào Ván hay','bookmark'+(saved(item.url)?' markedGame':''))
}
function warn(){
 const dlg=panel('Ván hay')
 dlg.querySelector('.content').textContent='Không thể truy cập bộ nhớ trên thiết bị. Hãy kiểm tra dung lượng trống.'
}
let pending=Promise.resolve()
function update(url,change){
 pending=pending.then(async()=>{
  const data=change(entries.get(url))
  if(!data)return
  const {meta,review}=data
  await transaction('readwrite',(list,games)=>{
   list.put(meta,url)
   // Title edits only touch list metadata. Only explicit removal deletes a review.
   if(review===null)games.delete(url)
   else if(review)games.put(review,url)
  })
  entries.set(url,meta)
  return true
 }).catch(warn)
 return pending
}
export function keepGame(item,r,flip,owner,title){
 const url=item.url
 const highlights=r.moves.flatMap(({cls,move},i)=>cls==='brilliant'?[{i,label:move.moveNumber+(move.color==='w'?'. ':'... ')+move.san}]:[])
 return update(url,old=>{
  if(title===undefined&&!old?.saved&&(old||localStorage.autoBrilliant!=='1'||!highlights.length))return
  const meta={url,saved:old?.saved||Date.now(),white:item.white.username,black:item.black.username,
   date:item.end_time,highlights,title:title??old?.title??''}
  return {meta,review:{item,r,flip,owner}}
 })
}
function removeGame(url){return update(url,()=>({meta:{url},review:null}))}
function nameDialog(url,players,onChanged,saveNew){
 const row=entries.get(url),editing=!!row?.saved
 const dlg=panel(editing?'Sửa tên gợi nhớ':'Lưu vào Ván hay')
 dlg.classList.add('gameName')
 dlg.setAttribute('aria-labelledby','gameNameHeading')
 dlg.querySelector('h2').id='gameNameHeading'
 dlg.querySelector('.content').innerHTML='<form><p></p>'+
  '<label>Tên gợi nhớ <small>(tùy chọn)</small>'+
  '<input name="title" maxlength="80" placeholder="Thí xe lật ngược thế cờ" autocomplete="off" enterkeyhint="done"></label>'+
  '<div><button type="button" class="cancelName">Hủy</button>'+
  '<button type="submit">'+(editing?'Lưu tên':'Lưu ván')+'</button></div>'+
  (editing&&saveNew?'<button type="button" class="removeGame">Bỏ khỏi Ván hay</button>':'')+'</form>'
 const form=dlg.querySelector('form'),input=form.querySelector('input')
 form.querySelector('p').textContent=players
 input.value=row?.title||''
 input.focus()
 input.select()
 form.querySelector('.cancelName').onclick=()=>dlg.close()
 async function commit(remove){
  const title=input.value.trim()
  const controls=dlg.querySelectorAll('button,input')
  controls.forEach(el=>el.disabled=true)
  const ok=await (remove?removeGame(url):editing?
   update(url,old=>old?.saved&&{meta:{...old,title}}):saveNew(title))
  if(!ok){controls.forEach(el=>el.disabled=false);return}
  dlg.close()
  onChanged()
 }
 form.onsubmit=e=>{e.preventDefault();if(!input.disabled)commit(false)}
 const remove=form.querySelector('.removeGame')
 if(remove)remove.onclick=()=>commit(true)
}
export function editBookmark(el,item,r,flip,owner,button,icon){
 nameDialog(item.url,item.white.username+' · '+item.black.username,()=>{
  if(!el.isConnected)return
  const heading=el.closest('.scoreTitle')?.querySelector('h1')
  if(heading)heading.textContent=reviewTitle(item)
  el.outerHTML=bookmark(item,button,icon)
 },title=>keepGame(item,r,flip,owner,title))
}
export async function shelf(box,esc,button,icon,open){
 await pending
 if(!box.isConnected)return
 const games=[...entries.values()].filter(row=>row.saved).sort((a,b)=>b.saved-a.saved)
 const rows=games.map(({white,black,highlights,date,title},j)=>{
  const description=date?new Date(date*1000).toLocaleDateString('vi-VN'):''
  const players=esc(white)+' · '+esc(black)
  const badges=highlights.map(({i,label})=>button('jumpSaved'+j+'-'+i,'!! '+esc(label),'Xem nước '+esc(label),'savedMoment')).join('')
  return '<div class="savedRow"><div>'+button('openSaved'+j,'<b>'+esc(title||'')+'</b><span>'+players+'</span><small>'+description+'</small>','','savedMatch')+
   (badges?'<div class="moments">'+badges+'</div>':'')+'</div>'+
   button('editSaved'+j,icon(Pencil,17),'Sửa tên gợi nhớ của '+players)+
   button('removeSaved'+j,icon(Trash2,17),'Bỏ ván '+players+' khỏi Ván hay')+'</div>'
 }).join('')
 box.innerHTML='<h2>'+icon(Bookmark,20)+' Ván hay <small>'+games.length+'</small></h2>'+
  (failed?'<p>Không thể mở bộ nhớ trên thiết bị.</p>':
  '<div class="savedList">'+(rows||'<p>Bấm dấu trang khi xem một ván để lưu vào đây.</p>')+'</div>'+
  '<label><input type="checkbox" '+(localStorage.autoBrilliant==='1'?'checked':'')+'> Tự lưu ván có nước Thiên tài</label>')
 box.onchange=e=>{
  try{localStorage.autoBrilliant=e.target.checked?'1':'0'}catch{e.target.checked=!e.target.checked;warn()}
 }
 box.onclick=async ev=>{
  const el=ev.target.closest('button')
  if(!el)return
  const [,op,j,ply]=el.dataset.a.match(/^(open|remove|jump|edit)Saved(\d+)(?:-(\d+))?$/)
  const {url,white,black}=games[j]
  if(op==='edit')return nameDialog(url,white+' · '+black,()=>{
   el.closest('.savedRow').querySelector('.savedMatch b').textContent=entries.get(url).title
  })
  el.disabled=true
  try{
   if(op==='remove'){
    await removeGame(url)
    return shelf(box,esc,button,icon,open)
   }
   const value=await transaction('readonly',(_,games)=>games.get(url))
   if(box.isConnected&&value)open(value,ply===undefined?null:Number(ply))
  }catch{warn()}finally{el.disabled=false}
 }
}
