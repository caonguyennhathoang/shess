import {expectedScore} from './upstream/src/lib/review/classify'
import {gameAccuracy} from './upstream/src/lib/review/accuracy'
const sides=['w','b']
const labels=['Khai cuộc','Trung cuộc','Tàn cuộc']
export function phase({move,cls}){
 const material=[...move.fenBefore.split(' ')[0].toLowerCase()].reduce((s,k)=>s+({q:9,r:5,b:3,n:3}[k]||0),0)
 return material<=24?2:move.moveNumber<=10||cls==='book'?0:1
}
export function stats(item,r){
 const accuracy={w:item.accuracies?.white??r.accuracy.w,b:item.accuracies?.black??r.accuracy.b}
 const groups=labels.map(()=>[])
 r.moves.forEach(({move,cls,bestUci,loss},j)=>{
  const before=expectedScore(r.scores[j],move.color)
  const after=Number.isFinite(loss)?before-loss:bestUci===move.uci?before:expectedScore(r.scores[j+1],move.color)
  groups[phase({move,cls})].push({move,cls,bestUci,evalBefore:r.scores[j],evalAfter:r.scores[j+1],before,after,j,loss:Math.max(0,before-after)})
 })
 const phases=groups.map((rows,n)=>{
  const a=gameAccuracy(rows)
  return {label:labels[n],total:rows.length,values:sides.map(c=>{
   const list=rows.filter(x=>x.move.color===c&&x.cls!=='forced').sort((x,y)=>y.loss-x.loss)
   return {value:a[c],count:list.length,start:rows.find(x=>x.move.color===c)?.j,index:list[0]?.j,loss:list[0]?.loss,errors:list.filter(x=>['mistake','miss','blunder'].includes(x.cls)).length}
  })}
 })
 return {accuracy,phases}
}
export function report(item,r,badge){
 const {phases}=stats(item,r)
 const cell=({value,count,start},side,label)=>{
  if(!count)return '<span class="emptyPhase">Chưa có điểm</span>'
  const k=value>=94?'best':value>=84?'excellent':value>=70?'good':value>=55?'inaccuracy':value>=35?'mistake':'blunder'
  const percent=Math.round(value)+'%'
  const description=label+' · '+(side?'Đen':'Trắng')+' · '+percent+' · Đến đầu giai đoạn'
  return '<button data-a="go'+start+'" aria-label="'+description+'">'+badge(k)+percent+'</button>'
 }
 const rows=phases.map(x=>'<div class="line"><b>'+x.label+'</b>'+(x.total?x.values.map((v,side)=>cell(v,side,x.label)).join(''):'<span class="absent">'+(x.label==='Tàn cuộc'?'Ván kết thúc trước tàn cuộc':'Không có nước ở giai đoạn này')+'</span>')+'</div>').join('')
 return '<div class="report"><h2>Độ chính xác theo giai đoạn</h2><div class="line"><b></b><span>Trắng</span><span>Đen</span></div>'+rows+
 '<details><summary>Thống kê chi tiết</summary>'+phases.filter(x=>x.total).map(x=>'<div class="line"><b>'+x.label+'</b>'+x.values.map(v=>'<span>'+v.count+' nước<br>'+v.errors+' lỗi</span>').join('')+'</div>').join('')+'</details></div>'
}

