import {number,percent,average,series,sections} from './scan-charts'
import {ChevronRight} from 'lucide'

export function overview(rows,ctx){
 const {esc,result}=ctx
 const list=rows.filter(g=>g.stats),scores=series(list,g=>g.acc)
 const known=rows.filter(g=>result(g)<3)
 const books=new Map()
 for(const g of rows){
  if(!g.book)continue
  if(!books.has(g.book))books.set(g.book,[0,0,0,0])
  books.get(g.book)[result(g)]++
 }
 const top=[...books].sort((a,b)=>b[1].reduce((x,y)=>x+y)-a[1].reduce((x,y)=>x+y)).slice(0,6)
 const openings=top.length?'<h3>Khai cuộc thường gặp</h3><table><thead><tr><th>Khai cuộc</th><th>Thắng</th><th>Hòa</th><th>Thua</th></tr></thead><tbody>'+top.map(([title,a])=>'<tr><td>'+esc(title)+'</td><td>'+a[0]+'</td><td>'+a[1]+'</td><td>'+a[2]+'</td></tr>').join('')+'</tbody></table>':''
 const numbers='<div class="scanNumbers"><div><strong>'+number(rows.length)+'</strong>ván đã tải</div><div><strong>'+percent(known.length?100*known.filter(g=>result(g)===0).length/known.length:null)+'</strong>tỉ lệ thắng</div><div><strong>'+percent(average(scores.map(x=>x[1])))+'</strong>chính xác TB</div></div>'
 const stats=sections(rows,0,{},ctx)
 return {numbers,html:stats.html+openings,charts:stats.charts}
}
export function highlights(rows,{esc,result,rating,icon},tabs,stars){
 const opponent=g=>g.side==='w'?g.black:g.white
 const opp=g=>Number(opponent(g).rating)||null
 let peak,best,streak=0,longest=0
 for(const g of rows){
  if(rating(g)&&(!peak||rating(g)>rating(peak)))peak=g
  if(result(g)===0){
   if(opp(g)&&(!best||opp(g)>opp(best)))best=g
   longest=Math.max(longest,++streak)
  }else streak=0
 }
 const line=(title,n,note='')=>'<div><span>'+title+(note?'<small>'+esc(note)+'</small>':'')+'</span><b>'+(n??'—')+'</b></div>'
 return '<details class="hsHighlights"><summary>Thống kê chi tiết</summary><h3>Điểm nổi bật</h3>'+
 line('Điểm cao nhất',peak&&rating(peak),peak?.end_time?new Date(peak.end_time*1000).toLocaleDateString('vi-VN'):'')+
 line('Đối thủ mạnh nhất đã thắng',best&&opp(best),best&&opponent(best).username)+line('Chuỗi thắng dài nhất',longest)+
 '<h3>Điểm trung bình của đối thủ</h3>'+['Tất cả ván','Khi thắng','Khi hòa','Khi thua'].map((title,i)=>{
  const a=average(series(rows,g=>!i||result(g)===i-1?opp(g):null).map(x=>x[1]))
  return line(title,a==null?null:Math.round(a))
 }).join('')+'</details><h3>Thống kê nâng cao</h3>'+
 tabs.slice(1).map((t,i)=>{
  const k=['opening','strategy',null,'end'][i]
  const values=k?series(rows,g=>g.stats?.[0][k]):[]
  const v=k?percent(average(values.map(x=>x[1]))):i===4?number(stars):''
  return '<button class="hsRow" data-tab="'+(i+1)+'"><span>'+t+'</span><b>'+v+'</b>'+icon(ChevronRight,18)+'</button>'
 }).join('')
}
