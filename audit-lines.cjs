const {Chess}=require('chess.js')
let data=require('./deep-39.json')
function line(c,l){return (l.eval.cp??(l.eval.winner+'M'+l.eval.moves))+' '+l.pv.slice(0,7).map(s=>c.move(s).san).join(' ')}
for(let r of require('./benchmark-192.json').filter(x=>x.cls!=='brilliant')){
 let d=data.find(x=>x.id===r.id),m=r.move
 const print=l=>line(new Chess(m.fenAfter),l)
 console.log(m.moveNumber+(m.color==='w'?'.':'...')+m.san,d.root[0].eval.cp??'mate',d.played.eval.cp??'mate',print(d.reply),'|',print(d.take))
}
