const fs=require('fs'),path=require('path')
const file=path.join(require('os').tmpdir(),'vanco-benchmark-chessigma.json')
const all=['dev','hold'].flatMap(k=>JSON.parse(fs.readFileSync(file+'.'+k)))
const old=require('./benchmark-192.json')
console.log('total',all.filter(r=>r.cls==='brilliant').length,'lost',old.filter(x=>x.cls==='brilliant'&&all.find(z=>z.id===x.id).cls!=='brilliant').map(x=>x.id))
for(const x of old.filter(x=>x.cls!=='brilliant')){
 const y=all.find(z=>z.id===x.id)
 console.log(y.id,y.san,y.cls,y.motif||'',y.searches.length,y.searches.at(-1)?.line?.pv?.slice(0,3).join(' '))
}
fs.writeFileSync('benchmark-193.json',JSON.stringify(all))
