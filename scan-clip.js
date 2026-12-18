export const kinds={'':'Mọi thể loại',q:'Thí hậu',r:'Thí xe',b:'Thí tượng',n:'Thí mã',promo:'Phong xe, tượng hoặc mã',other:'Khác'}
function board(fen,move,side,star){
 const point=s=>{let x=s.charCodeAt(0)-97,y=8-Number(s[1]);return side==='w'?[x,y]:[7-x,7-y]}
 let html='',index=0
 for(const ch of fen.split(' ')[0]){
  if(ch==='/')continue
  if(+ch){index+=+ch;continue}
  const id=side==='w'?index:63-index
  if(/[kqrbnp]/i.test(ch))html+='<img alt="" style="left:'+12.5*(id%8)+'%;top:'+12.5*Math.floor(id/8)+'%" src="/pieces/'+(ch.toLowerCase()===ch?'b':'w')+ch.toUpperCase()+'.svg">'
  index++
 }
 let svg=''
 if(move){
  const [x,y]=point(move.from),[u,v]=point(move.to)
  const shift=Math.abs(x-u)*Math.abs(y-v)===2
  const [p,q]=shift?(Math.abs(x-u)===2?[u,y]:[x,v]):[x,y]
  const angle=Math.atan2(v-q,u-p)*180/Math.PI
  svg='<svg viewBox="0 0 8 8" aria-hidden="true"><g fill="'+(star?'#26d4b9':'#ffdf54')+'" opacity=".62"><rect x="'+x+'" y="'+y+'" width="1" height="1"/><rect x="'+u+'" y="'+v+'" width="1" height="1"/></g></svg>'
  if(star)html+='<svg viewBox="0 0 8 8" aria-hidden="true"><g transform="translate(.5 .5)" opacity=".87"><path d="M'+x+' '+y+' L'+p+' '+q+' L'+u+' '+v+'" fill="none" stroke="#a2c63b" stroke-width=".17"/><path transform="translate('+u+' '+v+') rotate('+angle+')" d="M.05 0L-.31 -.24V.24Z" fill="#a2c63b"/></g></svg><strong style="left:'+Math.min(91,u*12.5+8)+'%;top:'+Math.max(0,v*12.5-2)+'%">!!</strong>'
 }
 return '<span class="hsBoard">'+svg+html+'</span>'
}
function player(row,own,esc){
 const p=(row.side==='w')===own?row.white:row.black
 return '<span class="hsPlayer"><b>'+esc(p.username)+'</b>'+(+p.rating?' ('+Number(p.rating)+')':'')+'</span>'
}
export function tile(m,i,esc){
 return '<button data-moment="'+i+'">'+player(m.row,false,esc)+board(m.fen,m,m.row.side,true)+player(m.row,true,esc)+'<span class="hsSan">'+esc(m.san)+' !!</span></button>'
}
