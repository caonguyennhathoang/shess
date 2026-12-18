const read=()=>{try{return JSON.parse(localStorage.favoriteAccounts||'[]')}catch{return []}}
export function favorites(host,{esc,stats}){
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
  if(b?.dataset.favorite!==undefined)stats(read()[+b.dataset.favorite],true)
 }
 list()
}
