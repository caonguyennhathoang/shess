const fs=require('fs'),{Chess}=require('chess.js'),{buildSync}=require('esbuild')
const raw=JSON.parse(fs.readFileSync(require('os').tmpdir()+'/vanco-benchmark-chessigma.json'))
const root='releases/VanCo-1.9.2-Windows-x64/source'
const src=fs.readFileSync(root+'/sacrifice.js','utf8').split('\n')
const code=src.map((s,i)=>i>src.findIndex(x=>x.startsWith('export async function verifyOffer('))&&i<src.findIndex(x=>x.startsWith('export async function verifyOffers('))?s.replace(/\)(return|continue)\s*$/,(_,v)=>'){e.stop='+(i+1)+';'+v+'}'):s).join('\n')
const bundle=buildSync({stdin:{resolveDir:require('path').resolve(root),contents:code+"\nexport {classifyMove} from './upstream/src/lib/review/classify';export {parseGame} from './upstream/src/lib/review/pgn';export {unsafePieces,see,placementFromFen}"},bundle:true,platform:'node',write:false,format:'cjs'})
const api={};new Function('module','require',bundle.outputFiles[0].text)(api,require)
const {classifyMove,parseGame,verifyOffer,unsafePieces,see,placementFromFen}=api.exports
function san(fen,pv){const c=new Chess(fen);return pv.slice(0,6).map(x=>c.move(x).san).join(' ')}
function ev(l){return l?.eval?.cp??(l?.eval?.winner+'M'+l?.eval?.moves)}
;(async()=>{
const out=[]
for(let r of require('./benchmark-192.json').filter(x=>x.cls!=='brilliant')){
 const g=parseGame(raw.find(d=>d.pgn.includes('/'+r.id+'"')).pgn)
 const {move,ply,before,after,rating}=r,previous={move:g.moves[ply-2],evalBefore:before.eval,cls:'unknown'}
 const e=classifyMove({move,before,after,rating,previous,legalMoves:new Chess(move.fenBefore).moves().length,inBook:false})
 const q=r.searches.slice(),lines=[]
 await verifyOffer(e,previous,rating,16,async req=>{let s=q.shift();require('assert').deepStrictEqual(s.options,req.searchmoves);lines.push([ev(s.line),san(req.fen,s.line.pv)]);return [s.line]})
 require('assert').equal(e.cls,r.cls)
 const c=new Chess(move.fenAfter)
 const ways=c.moves({verbose:true}).filter(t=>t.captured&&t.captured!=='p').map(t=>t.san+'/'+see(placementFromFen(move.fenAfter),t.to,t.color,[t.from]))
 const old=unsafePieces(previous.move.fenBefore,move.color).map(p=>p.square)
 out.push({id:r.id,stop:e.stop,lines,ways,old})
 console.log(e.stop,r.id,rating,r.san,ev(before),ev(after),Math.round(e.loss*1000)/10,r.top?'top':before.lines[0].pv[0],ways.join(),old.join(),san(move.fenAfter,after.lines[0].pv),'|',lines.flat().join(' '))
}
fs.writeFileSync('audit-39.json',JSON.stringify(out,null,2))
})()
