import {brief} from './ideas'
import {panel} from './panel'
const lines={
 summaryWon:['Meo. Ngươi đã dẫn cả bàn cờ vào một cái bẫy thật gọn.','Ván thắng này xứng đáng với một cái chớp mắt của ta.'],
 summaryLost:['Meo. Cất móng vuốt lại một lát, rồi cùng xem chỗ có thể chơi tốt hơn.'],
 summaryDraw:['Một ván hòa. Cả hai vị vua đều được ta cho về hôm nay.'],
 brilliant:['Meo. Một quân cờ biến mất, cả bàn cờ bắt đầu lo lắng.','Ta chỉ là mèo con thôi. Sao ngươi lại để ta nhìn thấy đòn này?','Một chút hi sinh, một chút hỗn loạn. Đúng sở thích của ta.'],
 blunder:['Meo… quân đó vừa tự bước vào chiếc hộp của ta.','Đừng lo. Ta cũng từng làm rơi hậu. Xuống gầm ghế.'],
 best:['Nước này vừa vặn như một chiếc hộp mới. Meo.','Rất gọn. Ta cho phép ngươi vuốt mèo một lần.'],
 book:['Ta đã nằm ngủ trên trang khai cuộc này rồi.','Khai cuộc quen thuộc. Móng vuốt vẫn còn giấu kỹ.'],
 other:['Meo. Ta đang quan sát từng ô cờ.','Cứ đi tiếp đi. Ta chưa hất quân xuống bàn đâu.','Trông ta dễ thương vậy thôi. Vua của ngươi vẫn nên cẩn thận.']
}
const oldCanned=new Set(Object.values(lines).flat())
const key=(item,e)=>'catComment:'+item.url+':'+e.move.ply
export function catText(item,e){
 const k=key(item,e)
 let s=localStorage.getItem(k)
 if(s===null||oldCanned.has(s)&&!localStorage.getItem(k+':custom')&&!localStorage.getItem(k+':v2')){
  const summary=e.cls.startsWith('summary')
  const fact=summary?'':brief(e,false,false).replace(/\s+/g,' ').trim()
  const phrases=summary?lines[e.cls]:e.cls==='brilliant'?[
   fact+' Một quân rời bàn, một cái bẫy vừa khép lại. Meo.',
   fact+' Ta thích cách ngươi nhìn xa hơn một nước.',
   'Một đòn thí đáng để dừng chân ngắm. '+fact
  ]:e.cls==='blunder'||e.cls==='mistake'||e.cls==='miss'?[
   fact+' Có vẻ bàn cờ vừa đổi chủ trong một nhịp.',
   fact+' Bình tĩnh nào. Hãy nhìn xem đối thủ đang nhắm vào đâu.',
   'Một khe hở nhỏ cũng đủ cho móng vuốt lách qua. '+fact
  ]:e.cls==='great'?[
   fact+' Giữa bao nhiêu ngả, ngươi đã thấy lối đi ấy.',
   'Tinh mắt đấy. Ta cũng đang nhìn đúng ô đó. '+fact
  ]:e.cls==='book'?[
   'Một lối mở đầu quen thuộc. Ta vẫn đang giấu móng vuốt.',
   fact+' Cứ thong thả, cuộc săn mới bắt đầu.'
  ]:[
   fact+' Gọn gàng đấy.',
   fact,
   'Ngươi đã giữ được nhịp điệu của bàn cờ. '+fact,
   'Ta đang nhìn những ô còn trống. Đôi khi chúng kể nhiều hơn quân cờ. '+fact
  ]
  s=phrases[Math.floor(Math.random()*phrases.length)];localStorage.setItem(k,s);localStorage.setItem(k+':v2','1')
 }
 return s
}
export function catMarkup(item,e,esc,heading,explanation){
 if(localStorage.catEnabled==='0')return '<div class="reviewComment"><div class="coach">'+heading+'<div>'+(localStorage.catDisplay==='details'&&explanation?explanation:'<p class="catQuip">'+esc(catText(item,e))+'</p>')+'</div></div></div>'
 const text=catText(item,e),duration=Math.min(12000,Math.max(1800,text.length*38))
 const words=esc(text)
 const content=localStorage.catDisplay==='details'&&explanation?'<div class="catExplanation">'+explanation+'</div>':'<p class="catQuip" aria-label="'+esc(text)+'">'+words+'</p>'
 return '<div class="reviewComment catCoach talking" style="--talk-time:'+duration+'ms;--talk-loops:'+Math.ceil(duration/700)+';--mouth-loops:'+Math.ceil(duration/240)+'"><div class="catAvatar"><div class="catFrames" data-kind="'+e.cls+'"></div></div><div class="coach catBubble">'+heading+'<div class="catSpeech">'+content+'</div></div></div>'
}
export function catAction(item,e,action,refresh){
 const k=key(item,e)
 if(action==='catReplay'){refresh();return}
 if(action==='catShuffle'){localStorage.removeItem(k);localStorage.removeItem(k+':custom');catText(item,e);refresh();return}
 const dlg=panel('Lời bình của mèo')
 const form=document.createElement('form')
 form.className='catEditor'
 form.innerHTML='<textarea maxlength="400" rows="5" aria-label="Lời bình"></textarea><button>Lưu lời bình</button>'
 form.querySelector('textarea').value=catText(item,e)
 form.onsubmit=ev=>{ev.preventDefault();const text=form.querySelector('textarea').value.trim();if(!text)return;localStorage.setItem(k,text);localStorage.setItem(k+':custom','1');dlg.close();refresh()}
 dlg.querySelector('.content').append(form)
 form.querySelector('textarea').focus()
}

export function catSettings(item,e,refresh){
 const dlg=panel('Hiển thị nhận xét'),box=dlg.querySelector('.content')
 box.classList.add('catPreferences')
 box.innerHTML='<fieldset><legend>Nội dung bong bóng</legend><label><input type="radio" name="display" value="cat">Lời mèo</label><label><input type="radio" name="display" value="details">Giải thích nước đi</label></fieldset><label><input type="checkbox" name="enabled">Hiện mèo</label><p>Giải thích đầy đủ luôn có trong mục Vì sao?</p><div class="catPrefActions"><button data-cat-option="catEdit">Sửa lời bình</button><button data-cat-option="catShuffle">Đổi câu</button><button data-cat-option="catReplay">Phát lại hoạt ảnh</button></div>'
 box.querySelector('[value="'+(localStorage.catDisplay==='details'?'details':'cat')+'"]').checked=true
 box.querySelector('[name=enabled]').checked=localStorage.catEnabled!=='0'
 box.onchange=ev=>{
  if(ev.target.name==='display')localStorage.catDisplay=ev.target.value
  else if(ev.target.name==='enabled')localStorage.catEnabled=ev.target.checked?'1':'0'
  refresh()
 }
 box.onclick=ev=>{
  const action=ev.target.closest('[data-cat-option]')?.dataset.catOption
  if(!action)return
  dlg.close();catAction(item,e,action,refresh)
 }
}
