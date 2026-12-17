const fs=require('fs')
let s=fs.readFileSync('app.js','utf8')
s=`import {lab} from './lab'
import {share} from './card'
import {report,stats} from './stats'
import {Share2, Plus, ChevronDown, Undo2, ScanSearch} from 'lucide'
`+s.replace("book:['Theo lý thuyết'","book:['Chủ đề sách'").replace('Thiếu chính xác','Không chính xác')
.replace("function summary(){",`function summary(){
 const fold=localStorage.fold==='1'
`)
.replace('· Phân loại bằng Stockfish 19</small><section>',`· Stockfish 19 · Độ sâu '+r.depth+'</small>'+button('lab',icon(ScanSearch)+'Phân tích thế cờ','','deep')+'<section class="'+(fold?'folded':'')+'">`)
.replace("'line stat'+(count","'line stat'+(['good','book','inaccuracy'].includes(k)?' minor':'')+(count")
.replace("+'</section>'+button('start'",`+'<button class="fold" data-a="fold" aria-expanded="'+!fold+'" aria-label="'+(fold?'Mở rộng':'Thu gọn')+'">'+icon(ChevronDown,27)+'</button></section>'+report(item,r,badge)+'<div class="pair">'+button('share',icon(Share2,18)+'Chia sẻ')+button('find',icon(Plus,18)+'Ván cờ mới')+'</div>'+button('start'`)
.replace("Tổng kết':'Tiếp tục','','green')+'</footer>'",`Tổng kết':'Tiếp tục','','green')+'</footer><div class="pair">'+button('lab',icon(ScanSearch,18)+'Phân tích')+button('retry',icon(Undo2,18)+'Thử lại')+button('show','Hiển thị')+'</div>'`)
.replace("if(a.startsWith('go'))",`if(a==='fold'){
  const folded=$('.score section').classList.toggle('folded')
  localStorage.fold=folded?'1':'0'
  $('.fold').setAttribute('aria-expanded',String(!folded))
  $('.fold').setAttribute('aria-label',folded?'Mở rộng':'Thu gọn')
  return
 }
 if(a==='share')return share(item,r,types,avatars)
 if(['retry','show','lab'].includes(a)){
   return lab({item,r,ply:mode==='score'?0:a==='retry'||(hint&&a!=='show')?i:i+1,flip,depth,fmt,practice:a==='retry',explain:a==='show'})
 }
 if(a.startsWith('go'))`)
.replace("document.onkeydown=e=>{if(","document.onkeydown=e=>{if(document.querySelector('dialog[open]')||")
.replace("const data=JSON.stringify({game:item,analysis:r}","const data=JSON.stringify({game:item,analysis:r,statistics:stats(item,r)}")
.replace(/async function profiles\(\)[\s\S]*?function save\(\)/,`async function profiles(){
 const x=item
 for(const [j,p] of [x.white,x.black].entries())try{
  const src=(await get('/pub/player/'+p.username.toLowerCase())).avatar
  if(!src)continue
  const url=new URL(src)
  if(url.protocol!=='https:'||!['images.chesscomfiles.com','images.chess.com','www.chess.com'].includes(url.hostname))continue
  const img=new Image();img.crossOrigin='anonymous';img.src=url.href
  await img.decode()
  avatars[p.username]=url.href
  if(item===x){
   document.querySelectorAll('.avatar')[j]?.replaceChildren(img)
   document.querySelectorAll('.bar')[(flip?j:1-j)]?.querySelector('img')?.replaceWith(img.cloneNode())
  }
 }catch{}
}
function save()`)
.replace("'+piece(b?'bK':'wK')+'<b>","'+(avatars[name(b)]?'<img src=\"'+esc(avatars[name(b)])+'\">':piece(b?'bK':'wK'))+'<b>")
.replace("Áp dụng cho lần phân tích tiếp theo. Độ sâu cao hơn cần nhiều thời gian hơn.","Ván đang mở dùng mức '+r.depth+'. Chọn mức mới rồi bấm Phân tích lại trên bảng điểm để chấm lại. Mỗi lớp tương ứng một lượt đi của một bên.")
.replace("['Nhanh','Tiêu chuẩn','Kỹ','Chuyên sâu'][j]+' · '+n","['Nhanh','Tiêu chuẩn','Kỹ','Chuyên sâu'][j]+' · '+n+' / '+(n+4)+' · '+['Xem lướt','Hằng ngày','Ôn chiến thuật','Kiểm tra kỹ'][j]")
.replace("Stockfish 19 kiểm tra lại các thế quan trọng sâu thêm 4 lớp.","Hai số là độ sâu mục tiêu cho lượt đầu và lượt kiểm tra lại các thế quan trọng. Máy có thể dừng sớm khi chạm giới hạn tìm kiếm.")
fs.writeFileSync('app.js',s)
fs.appendFileSync('public/style.css','\n'+fs.readFileSync('more.css','utf8'))

