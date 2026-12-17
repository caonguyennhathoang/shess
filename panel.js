import {createElement,X} from 'lucide'
export function panel(title,wide=false){
 const el=document.createElement('dialog')
 el.className=wide?'sheet wide':'sheet'
 el.innerHTML='<div class="sheethead"><h2>'+title+'</h2><button aria-label="Đóng">'+createElement(X).outerHTML+'</button></div><div class="content"></div>'
 document.body.append(el)
 el.querySelector('button').onclick=()=>el.close()
 el.onclose=()=>el.remove()
 el.showModal()
 return el
}
