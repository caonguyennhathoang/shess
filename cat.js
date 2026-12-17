import {panel} from './panel'
const lines={
 brilliant:['Meo. Một quân cờ biến mất, cả bàn cờ bắt đầu lo lắng.','Ta chỉ là mèo con thôi. Sao ngươi lại để ta nhìn thấy đòn này?','Một chút hi sinh, một chút hỗn loạn. Đúng sở thích của ta.'],
 blunder:['Meo… quân đó vừa tự bước vào chiếc hộp của ta.','Đừng lo. Ta cũng từng làm rơi hậu. Xuống gầm ghế.'],
 best:['Nước này vừa vặn như một chiếc hộp mới. Meo.','Rất gọn. Ta cho phép ngươi vuốt mèo một lần.'],
 book:['Ta đã nằm ngủ trên trang khai cuộc này rồi.','Khai cuộc quen thuộc. Móng vuốt vẫn còn giấu kỹ.'],
 other:['Meo. Ta đang quan sát từng ô cờ.','Cứ đi tiếp đi. Ta chưa hất quân xuống bàn đâu.','Trông ta dễ thương vậy thôi. Vua của ngươi vẫn nên cẩn thận.']
}
const key=(item,e)=>'catComment:'+item.url+':'+e.move.ply
export function catText(item,e){
 const k=key(item,e)
 let s=localStorage.getItem(k)
 if(s===null){const a=lines[e.cls]||lines.other;s=a[Math.floor(Math.random()*a.length)];localStorage.setItem(k,s)}
 return s
}
export function catMarkup(item,e,esc){
 const text=catText(item,e),duration=Math.min(12000,Math.max(1800,text.length*38))
 const mouth='<svg viewBox="0 0 1089 1444" aria-hidden="true"><g class="catLids" fill="#ead9c8"><ellipse cx="371" cy="620" rx="114" ry="76"/><ellipse cx="704" cy="620" rx="114" ry="76"/><path d="M287 622q80 30 166 0m170 0q80 30 166 0" fill="none" stroke="#987859" stroke-width="9"/></g><g class="catMouth"><ellipse cx="542" cy="797" rx="32" ry="25" fill="#efdcd1"/><ellipse cx="542" cy="797" rx="22" ry="15" fill="#753c43"/><ellipse cx="542" cy="804" rx="14" ry="6" fill="#df949c"/></g></svg>'
 const words=text.split(/(\s+)/).map((w,i)=>'<span aria-hidden="true" style="animation-delay:'+Math.min(i*65,duration-500)+'ms">'+esc(w)+'</span>').join('')
 return '<div class="catCoach talking" style="--talk-time:'+duration+'ms"><div class="catAvatar"><img src="/cat-mittens.png" alt="Mèo bình luận">'+mouth+'</div><div class="catBubble"><p aria-label="'+esc(text)+'">'+words+'</p><button data-a="catEdit">Sửa lời bình</button><button data-a="catShuffle">Đổi câu</button><button data-a="catReplay" aria-label="Phát lại hoạt ảnh mèo">↻</button></div></div>'
}
export function catAction(item,e,action,refresh){
 const k=key(item,e)
 if(action==='catReplay'){refresh();return}
 if(action==='catShuffle'){localStorage.removeItem(k);catText(item,e);refresh();return}
 const dlg=panel('Lời bình của mèo')
 const form=document.createElement('form')
 form.className='catEditor'
 form.innerHTML='<textarea maxlength="400" rows="5" aria-label="Lời bình"></textarea><button>Lưu lời bình</button>'
 form.querySelector('textarea').value=catText(item,e)
 form.onsubmit=ev=>{ev.preventDefault();const text=form.querySelector('textarea').value.trim();if(!text)return;localStorage.setItem(k,text);dlg.close();refresh()}
 dlg.querySelector('.content').append(form)
 form.querySelector('textarea').focus()
}
