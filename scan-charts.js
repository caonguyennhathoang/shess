export const number=n=>Number.isFinite(n)?n.toLocaleString('vi-VN',{maximumFractionDigits:2}):'—'
const date=t=>t?new Date(t*1000).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'2-digit'}):'—'
export const percent=n=>number(n)+(Number.isFinite(n)?'%':'')
export const average=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null
export function series(rows,read){
 const a=[]
 for(let i=rows.length-1;i>=0;i--){
  const v=read(rows[i])
  if(Number.isFinite(v))a.push([rows[i].end_time,v])
 }
 return a
}
// Chronological samples. Compact long series in successive blocks of games.
let serial=0
export function chart(points,unit='',rating=false){
 if(points.length<2)return '<p>'+(points.length?'Cần thêm một ván để vẽ biểu đồ.':'Chưa có dữ liệu cho chỉ số này.')+'</p>'
 const size=Math.ceil(points.length/60),a=[]
 for(let i=0;i<points.length;i+=size){
  const chunk=points.slice(i,i+size),last=chunk.at(-1)
  a.push([last[0],rating?last[1]:average(chunk.map(x=>x[1]))])
 }
 const ys=a.map(x=>x[1]),min=Math.min(...ys),max=Math.max(...ys)
 const id='hsLine'+serial++,path=a.map(([,v],i)=>[(i*318/(a.length-1)).toFixed(1),(max===min?66:117-102*(v-min)/(max-min)).toFixed(1)])
 return '<div class="hsChart" data-values="'+JSON.stringify(a)+'" data-unit="'+unit+'"><output></output><svg viewBox="0 0 320 136" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#80defb" stop-opacity=".65"/><stop offset="1" stop-color="#80defb" stop-opacity=".02"/></linearGradient></defs>'+
 '<path d="M0 15H320M0 66H320M0 117H320M80 0V136M160 0V136M240 0V136" fill="none" stroke="#ffffff22" stroke-dasharray="2 3"/>'+
 '<path d="M0 136L'+path.join(' L')+' L318 136Z" fill="url(#'+id+')"/><polyline points="'+path.join(' ')+'" stroke-linejoin="round" stroke-width="3" stroke="#86def9" fill="none"/></svg>'+
 '<span>'+number(max)+unit+'</span>'+(min===max?'':'<span>'+number(min)+unit+'</span>')+
 '<input aria-label="Xem từng mốc" type="range" min="0" max="'+(a.length-1)+'" value="'+(a.length-1)+'">'+
 '<div>'+date(a[0][0])+'<span>'+date(a.at(-1)[0])+'</span></div></div>'+
 (size>1?'<small>'+(rating?'Điểm cuối':'Trung bình')+' mỗi nhóm tối đa '+size+' ván</small>':'')
}
export function cursor(el){
 const parent=el.closest('.hsChart')
 if(!parent)return
 const [t,v]=JSON.parse(parent.dataset.values)[+el.value]
 parent.querySelector('output').textContent=date(t)+' · '+number(v)+parent.dataset.unit
 parent.style.setProperty('--cursor',100*el.value/el.max+'%')
}
const strategies=[
 ['strategy','Độ chính xác trung cuộc','Mọi nước ở trung cuộc, trừ nước bắt buộc.'],
 ['attack','Tấn công','Nước chiếu hoặc đưa quân đến ô tấn công quân khác tốt của đối phương.'],
 ['defense','Phòng thủ','Nước hóa giải chiếu hoặc di chuyển quân đang bị tấn công.'],
 ['active','Hoạt động quân','Mã, tượng, xe hoặc hậu tăng số ô kiểm soát sau khi đi.'],
 ['pawn','Cấu trúc tốt','Các nước đi tốt ở trung cuộc.'],
 ['space','Chiếm không gian','Các nước kết thúc trên nửa bàn cờ của đối thủ.']
]
const tactics=[
 ['fork','Bắt đôi','Cùng lúc tấn công ít nhất hai quân có giá trị cao hơn hoặc không được bảo vệ, trừ tốt.'],
 ['pin','Ghim quân','Một quân đứng chắn trước quân có giá trị cao hơn trên đường tấn công.'],
 ['skewer','Xiên quân','Quân có giá trị cao hơn đứng trước một quân khác trên cùng đường tấn công.'],
 ['trapped','Quân bị kẹt','Quân bị tấn công không có quân bảo vệ và không thấy ô thoát an toàn trên bản đồ kiểm soát.'],
 ['loose','Bắt quân treo','Bắt một quân không được bảo vệ, trừ tốt.'],
 ['discovered','Tấn công mở','Di chuyển quân để mở đường tấn công cho xe, tượng hoặc hậu.'],
 ['guard','Loại bỏ quân phòng thủ','Bắt quân bảo vệ khiến mục tiêu khác bị tấn công mà không còn ai bảo vệ.'],
 ['sac','Thí quân','Đòn thí quân được Shess chấm Thiên tài.'],
 ['mate','Chiếu hết','Kết thúc ván bằng nước chiếu hết.'],
 ['check','Đòn chiếu khác','Nước chiếu ngoài các nhóm trên.']
]
const endings=[['end','Tất cả tàn cuộc'],['kings','Vua và tốt'],['rooks','Xe và tốt'],['queens','Có hậu'],['mixed','Tàn cuộc khác']]
const opening=[['errors','Lỗi khai cuộc trung bình','Gồm sai lầm, bỏ lỡ và sai lầm nghiêm trọng mỗi ván.',''],['opening','Độ chính xác khai cuộc','10 nước đầu hoặc các nước còn trong sách, trước tàn cuộc.'],['books','Số nước theo sách','Số nước khớp với thư viện khai cuộc mỗi ván.','']]
export function sections(rows,tab,state,{esc,result,types,badge}){
 const games=rows.filter(g=>g.stats)
 if(!rows.length)return {html:'<p>Quét ván để xem phân tích chi tiết.</p>',charts:[]}
 const charts=[]
 function card(title,explain,read,unit='%',extra='',list=games){
  const pts=series(list,g=>read(g,0)),opp=series(list,g=>read(g,1))
  const id=charts.push(()=>chart(pts,unit))-1
  const cell=(arr,label)=>'<span>'+label+'<strong>'+number(average(arr.map(x=>x[1])))+(arr.length?unit:'')+'</strong></span>'
  return '<details class="hsCard" data-graph="'+id+'"><summary>'+title+extra+'<span class="hsPair">'+cell(pts,'Người chơi')+cell(opp,'Đối thủ')+'</span></summary><p>'+explain+'</p><div class="hsGraph"></div></details>'
 }
 const cards=a=>a.map(([k,title,why,unit])=>card(title,why,(g,i)=>g.stats?.[i]?.[k],unit)).join('')
 const toggle=(a,b)=>'<div class="hsSwitch">'+[a,b].map((label,i)=>'<button data-switch="'+i+'" aria-pressed="'+(i===state.choice)+'">'+label+'</button>').join('')+'</div>'
 let html=''
 if(tab===0){
  const counts={},ph=[0,0,0],err=[0,0,0]
  for(const g of games){
   for(const [k,n] of Object.entries(g.counts))counts[k]=(counts[k]||0)+n
   for(let j=0;j<3;j++){ph[j]+=g.phases[j];err[j]+=g.errors[j]}
  }
  html=card('Độ chính xác trung bình','Điểm Shess tính cho từng ván, bỏ qua nước bắt buộc.',(g,i)=>g.stats[i].overall)+
   '<h3>Phân loại nước đi</h3><div class="scanTypes">'+Object.entries(types).map(([k,[label]])=>'<div>'+badge(k)+'<span>'+label+'</span><b>'+number(counts[k]||0)+'</b></div>').join('')+'</div>'+
   '<h3>Giai đoạn</h3><table><thead><tr><th></th><th>Nước đi</th><th>Lỗi</th></tr></thead><tbody>'+['Khai cuộc','Trung cuộc','Tàn cuộc'].map((title,i)=>'<tr><td>'+title+'</td><td>'+number(ph[i])+'</td><td>'+number(err[i])+'</td></tr>').join('')+'</tbody></table>'
 }
 if(tab===1){
  const byName=new Map()
  for(const g of rows)if(g.side===(state.choice?'b':'w')&&g.book){
   if(!byName.has(g.book))byName.set(g.book,[])
   byName.get(g.book).push(g)
  }
  const sorted=[...byName].sort((a,b)=>b[1].length-a[1].length)
  html=cards(opening)+'<h3>Khai cuộc thường gặp</h3>'+toggle('Cầm Trắng','Cầm Đen')+
   (sorted.length?sorted.slice(0,state.limit).map(([book,list])=>{
    const known=list.filter(g=>result(g)<3),wins=known.filter(g=>result(g)===0).length
    const source=list.find(g=>g.opening)?.opening
    const link=source?'<a href="'+esc(source.url)+'" target="_blank" rel="noopener">Chess.com ↗</a>':'Thư viện Shess'
    return card(esc(book),'<span class="openingSource">'+link+'</span>',(g,i)=>g.stats?.[i]?.opening,'%','<small>'+list.length+' ván · Thắng '+percent(known.length?100*wins/known.length:null)+'</small>',list)
   }).join('')+(sorted.length>state.limit?'<button class="moreMoments">Xem thêm</button>':''):'<p>Chưa ghi nhận khai cuộc cho màu này.</p>')
 }
 if(tab===2)html=cards(strategies)
 if(tab===3){
  html=toggle('Tìm được','Để đối thủ đánh')+
   tactics.map(([k,title,why])=>card(title,why,(g,i)=>g.stats[state.choice?1-i:i][k]||0,'')).join('')
 }
 if(tab===4){
  html='<h3>Tỉ lệ thắng khi vào tàn cuộc</h3>'+['Hơn thế','Cân bằng','Kém thế'].map((title,index)=>card(title,'Điểm khi vào tàn cuộc tính theo bên cầm quân. Từ −1 đến +1 tốt được xem là cân bằng.',(g,i)=>{
   const cp=g.stats[i].entry,res=result(g)
   if(cp==null||res===3||index!==(cp>100?0:cp< -100?2:1))return null
   return res===2*i?100:0
  })).join('')+'<h3>Độ chính xác tàn cuộc</h3>'+cards(endings.map(([k,v])=>[k,v,'Tổng giá trị hai bên tối đa 24 điểm, bỏ qua vua và tốt. Phân loại theo quân còn trên bàn ở mỗi nước.']))
 }
 return {html,charts}
}
