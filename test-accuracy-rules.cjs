const assert=require('node:assert/strict')
const api={}
new Function('module','require',require('esbuild').buildSync({
 entryPoints:['upstream/src/lib/review/accuracy.ts'],bundle:true,write:false,platform:'node',format:'cjs'
}).outputFiles[0].text)(api,require)
const {gameAccuracy,mateTechniqueLoss}=api.exports
const mate=(winner,moves)=>({kind:'mate',winner,moves})
const sample=(color,delay,top=false)=>({
 move:{color,uci:'a1a2'},bestUci:top?'a1a2':'b1b2',cls:top?'best':'good',
 before:color==='w'?1:1,after:1,evalBefore:mate(color,2),evalAfter:mate(color,1+delay)
})
for(const color of ['w','b']){
 const best=sample(color,0,true)
 assert.equal(gameAccuracy([best])[color],100)
 let prev=101
 for(const delay of [0,1,2,6,7,15]){
  const e=sample(color,delay)
  const score=gameAccuracy([e])[color]
  assert.ok(score<=prev)
  prev=score
  if(delay>0)assert.ok(score<100)
  assert.equal(mateTechniqueLoss({...e,move:{...e.move,color:color==='w'?'b':'w'}}),0)
 }
 const rows=Array.from({length:28},()=>best)
 rows[5]=sample(color,3)
 assert.ok(gameAccuracy(rows)[color]<100,'One real delay must survive aggregation')
 const escaped={...sample(color,3),evalAfter:{kind:'cp',cp:color==='w'?1200:-1200}}
 assert.ok(mateTechniqueLoss(escaped)>0)
 assert.ok(gameAccuracy([escaped])[color]<100)
}
console.log('Accuracy endpoints, mate delays, both colors PASS')
