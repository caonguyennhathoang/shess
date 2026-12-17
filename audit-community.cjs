// Reproduce the previous benchmark using its saved engine evidence.
// No community label is used by the classifier.
const fs=require('node:fs'),path=require('node:path'),{Chess}=require('chess.js')
const {buildSync}=require('esbuild')
const root=process.env.VANCO_DATA||'C:/Users/LEGION/AppData/Local/Temp/vanco-benchmark-chessigma.json'
const suffix=process.argv[2]||''
const rows=JSON.parse(fs.readFileSync(root))
const source=fs.readFileSync('sacrifice.js','utf8')
const instrumented=source.split('\n').map((line,i)=>{
 if(i<source.split('\n').findIndex(x=>x.startsWith('export async function verifyOffer(')))return line
 if(line.includes('continue')&&!line.trim().startsWith('//')){
  return line.replace(/continue/g,'{e.auditReason='+JSON.stringify('L'+(i+1)+' '+line.trim())+';continue}')
 }
 if(line.includes('return')&&!line.trim().startsWith('//')){
  return line.replace(/return(?!\w)/g,'return (e.auditReason='+JSON.stringify('L'+(i+1)+' '+line.trim())+')')
 }
 return line
}).join('\n')
const temp=path.join(__dirname,'audit-offer.tmp.js')
fs.writeFileSync(temp,instrumented)
const code=buildSync({stdin:{resolveDir:__dirname,contents:"export {classifyMove} from './upstream/src/lib/review/classify';export {parseGame} from './upstream/src/lib/review/pgn';export {verifyOffer} from './audit-offer.tmp.js'"},
 bundle:true,write:false,platform:'node',format:'cjs'}).outputFiles[0].text
fs.unlinkSync(temp)
const api={}
new Function('module','require',code)(api,require)
;(async()=>{
 const report=[]
 const original=JSON.parse(fs.readFileSync('community-before.json'))
 for(const r of JSON.parse(fs.readFileSync(root+'.hold'+suffix))){
  const g=api.exports.parseGame(rows.find(d=>d.pgn.includes('/'+r.id+'"')).pgn)
  const move=g.moves[r.ply-1]
  const previous=r.ply>1?{move:g.moves[r.ply-2],evalBefore:r.before.eval,cls:'unknown'}:undefined
  const e=api.exports.classifyMove({move,before:r.before,after:r.after,rating:r.rating,previous,
   legalMoves:new Chess(move.fenBefore).moves().length,inBook:false})
  const queries=[]
  await api.exports.verifyOffer(e,previous,r.rating,16,async req=>{
   const found=r.searches.find(s=>JSON.stringify(s.options)===JSON.stringify(req.searchmoves))
   if(!found)throw Error('Missing saved search '+r.id)
   queries.push(found)
   return [found.line]
  })
  const old=original.find(x=>x.id===r.id)
  if(old.cls!=='brilliant')report.push({id:r.id,ply:r.ply,san:r.san,old:old.cls,current:e.cls,loss:r.loss,reason:e.cls==='brilliant'?'Verified acceptance':e.auditReason||'No qualifying acceptance',before:r.before.eval,after:r.after.eval})
 }
 fs.writeFileSync('community-diagnosis'+suffix+'.json',JSON.stringify(report,null,2))
 const table=report.map(r=>'| ['+r.id+'](https://www.chess.com/game/live/'+r.id+') | '+r.ply+' | '+r.san+' | '+r.old+' | '+r.current+' | '+(r.loss*100).toFixed(2)+' | '+r.reason+' |')
 fs.writeFileSync('COMMUNITY-AUDIT.md','# Chẩn đoán các thế cộng đồng\n\nCó 27 thế từng mang nhãn khác Thiên tài ở mức 12. Bảng này dùng dữ liệu máy lưu sau khi tính lại ở mức '+(suffix?16:12)+'. Lý do là điều kiện trong mã. Chúng chưa xác nhận nhãn cộng đồng đúng hay sai. Mỗi thế có thể vướng nhiều điều kiện, bảng ghi điều kiện cuối đã kiểm tra.\n\n| Ván | Lượt | Nước | Nhãn cũ | Nhãn mới | Mất điểm /100 | Điều kiện |\n|---|---|---|---|---|---|---|\n'+table.join('\n')+'\n')
 console.log(report)
})().catch(e=>{console.error(e);process.exitCode=1})
