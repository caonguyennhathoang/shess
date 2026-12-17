const fs=require('fs'),assert=require('node:assert/strict'),{Chess}=require('chess.js')
const old=require('./benchmark-192.json'),now=require('./benchmark-193.json'),deep=require('./deep-39-18.json'),audit=require('./audit-39.json')
const reason={84:'Bị loại từ bước xét nhãn hoặc phong cấp',89:'Điểm sơ bộ thấp hoặc tụt quá ngưỡng',95:'Không thấy quân thí mới khi xét đổi quân tĩnh',110:'Điểm sau khi xét phòng thủ không đạt ngưỡng',113:'Không vượt kiểm tra phương án giữ quân',126:'Biến nhận thí cho điểm thấp hơn dự kiến',153:'Không bắt lại ngay trên cùng ô',157:'Tụt trên ngưỡng và chưa đủ bằng chứng về bẫy',158:'Thiếu dấu hiệu khi đối phương từ chối thí',undefined:'Thu hồi quân ngay'}
const name={best:'Tốt nhất',great:'Tuyệt',excellent:'Tuyệt vời',good:'Tốt',miss:'Bỏ lỡ',inaccuracy:'Không chính xác',brilliant:'Thiên tài'}
const motif={continuedOffer:'Thí tiếp trong chuỗi đổi quân',openLine:'Mở đường cho quân khác',matingAttack:'Ép chiếu bí',materialInvestment:'Chấp nhận thiệt quân',initiative:'Giành quyền chủ động',intermediate:'Nước trung gian',deflection:'Đánh lạc hướng',clearance:'Giải phóng ô hoặc đường đi',trap:'Bẫy nhận quân',promotionThreat:'Đe dọa phong cấp',promotionSkewer:'Phong cấp rồi xiên quân',compensation:'Có bù đắp sau khi thí'}
const unresolved={
 143542139438:'Nhận thí dẫn đến chiếu bí ngay. Ở độ sâu 18 máy còn tìm thấy một đường chiếu bí trong ba nước khác. Phương án thay thế khiến app giữ nhãn Tốt nhất.',
 146437900190:'Lần tìm nông cho nhãn Bỏ lỡ, nên bước kiểm tra thí quân bị bỏ qua. Ở độ sâu 18, cả Qc1+ và Rxg2+ đều dẫn đến chiếu bí trong bốn nước. Nhãn sơ bộ chưa phản ánh kết quả tìm sâu.',
 171093760062:'Xe e6 đã bị đe dọa từ trước. Sau khi Đen bắt xe, Trắng có thể bắt lại tượng trên b2. Chưa tách được đòn thí mới khỏi việc thu hồi quân đã bị đe dọa.',
 117364247477:'Khi xét nước thủ mạnh nhất ở độ sâu 18, máy cho Trắng −0,81. Chưa xác nhận Trắng có đủ bù đắp sau khi thí hậu.',
 5635142486:'Trắng vẫn thắng lớn. Sau Nxg5 fxg5, chuỗi đổi quân chưa cho thấy ý tưởng thí khác biệt so với cách giữ lợi thế.',
 142192836190:'Ở độ sâu 18, phương án đầu cho Trắng +4,00. Sau h3 và nước phòng thủ mạnh nhất, điểm còn +2,94. Mức giảm vượt ngưỡng trong lần chấm.'
}
const fmt=e=>e.kind==='mate'?(e.winner==='w'?'+':'−')+'M'+e.moves:(e.cp>0?'+':'')+(e.cp/100).toFixed(2).replace('.',',')
const rows=['# Kiểm tra 39 nước Thiên tài từng bị bỏ sót','','Bản 1.9.2 khớp 61/100 mẫu của [Chessigma](https://www.chessigma.com/benchmarks/brilliant). Bản 1.9.3 giữ đủ 61 mẫu và nhận thêm 33, tổng cộng **94/100**. Cả hai nhóm đã được dùng để chỉnh thuật toán. Bộ này chỉ chứa các nước được cộng đồng báo là Thiên tài, nên chưa đo được tỉ lệ gắn nhầm hoặc độ chính xác trên ván mới.','','Hai bản chấm riêng từng thế ở mức 12, có kiểm tra sâu bổ sung. Cả 39 thế được khảo sát thêm ở mức 16 và 18. Cột điểm là đánh giá sau nước đi ở mức 18, dấu dương nghiêng về Trắng. M là số nước dẫn tới chiếu bí. Biến nhận thí là ví dụ hợp lệ do máy tính, có thể khác diễn biến thực tế. Bấm số thứ tự để mở ván gốc.','','| Ván | Nước | 1.9.2 → 1.9.3 | Lý do bản cũ dừng | Ví dụ khi nhận thí | Điểm | Kết luận |','|---|---|---|---|---|---|---|']
assert.equal(old.filter(x=>x.cls==='brilliant').length,61)
assert.equal(now.filter(x=>x.cls==='brilliant').length,94)
assert(old.every(x=>now.some(y=>y.id===x.id&&y.ply===x.ply&&y.move.uci===x.move.uci&&(x.cls!=='brilliant'||y.cls==='brilliant'))))
assert.equal(new Set(audit.map(x=>x.id)).size,39)
for(const [i,a] of audit.entries()){
 const x=old.find(o=>o.id===a.id),y=now.find(o=>o.id===a.id),d=deep.find(o=>o.id===a.id),c=new Chess(x.move.fenAfter)
 const line=(y.sacrifice?.acceptance||d.take.pv.slice(0,4)).concat(y.sacrifice?.finish||[]).map(u=>c.move(u).san).join(' ')
 assert.equal(y.cls!=='brilliant',!!unresolved[x.id])
 const note=unresolved[x.id]||motif[y.motif]||(y.sacrifice?.mate?'Bẫy chiếu bí':null)
 assert(note&&reason[a.stop]&&name[x.cls]&&name[y.cls])
 const label=x.move.moveNumber+(x.move.color==='w'?'. ':'... ')+x.san
 rows.push('| '+['['+(i+1)+'](https://www.chess.com/game/live/'+x.id+')',label,name[x.cls]+' → '+name[y.cls],reason[a.stop],line,fmt(d.reply.eval),note].join(' | ')+' |')
}
rows.push('','## Ván abagnale7 – Theadzz26','','Ván này được kiểm tra riêng. [Biên bản ván đấu](https://www.chess.com/game/live/189792868036) có 25...Rxg2+ 26.Kxg2 Qd2+ 27.Re2 Qxe2+. App chấm 25...Rxg2+ là Thiên tài vì Đen thí xe kéo vua Trắng sang g2, mở đường cho hậu chiếu và ép bí. Ảnh tổng kết chỉ xác nhận Đen có một nước Thiên tài. Chưa có nhãn từng nước từ Chess.com để xác nhận chính xác vị trí đó.','')
fs.writeFileSync('BRILLIANT-39.md',rows.join('\n'))
