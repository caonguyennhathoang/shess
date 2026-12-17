// Deterministic sweeps over scores, not a list of preferred moves.
const assert=require('node:assert/strict')
const {Chess}=require('chess.js')
const api={}
const {outputFiles}=require('esbuild').buildSync({
 entryPoints:['upstream/src/lib/review/classify.ts'],platform:'node',bundle:true,write:false
})
new Function('module','require',outputFiles[0].text)(api,require)
const {lossClass,classRank,expectedScore,classifyMove}=api.exports
const cp=cp=>({kind:'cp',cp})
const mate=(winner,moves)=>({kind:'mate',winner,moves})
let pairs=0
for(let start=-1200;start<=1200;start+=10){
 let previous=Infinity
 for(let end=start;end>=-1200;end-=5){
  const grade=lossClass(cp(start),cp(end),'w')
  assert.equal(grade,lossClass(cp(-start),cp(-end),'b'))
  assert.ok(classRank(grade)<=previous)
  previous=classRank(grade)
  const loss=expectedScore(cp(start),'w')-expectedScore(cp(end),'w')
  assert.equal(grade,loss===0?'best':loss<.02?'excellent':loss<.05?'good':loss<.10?'inaccuracy':loss<.20?'mistake':'blunder')
  pairs++
 }
}
for(const color of ['w','b']){
 const opposite=color==='w'?'b':'w'
 for(let n=1;n<=15;n++){
  assert.equal(lossClass(mate(color,3),mate(opposite,n),color),'blunder')
  assert.equal(lossClass(cp(0),mate(opposite,n),color),'blunder')
 }
}
const m=new Chess().move('e4')
const move={...m,fenBefore:m.before,fenAfter:m.after,uci:m.lan}
const line=(uci,value,depth=18)=>({pv:[uci],eval:cp(value),depth})
const position=(...lines)=>({eval:lines[0].eval,depth:lines[0].depth,lines})
for(const delta of [0,5,30,60,110,400,900]){
 const best=line('d2d4',0),played=line(m.lan,-delta)
 const after=position(line('c7c5',-delta))
 const input={move,before:position(best,played),after,legalMoves:20,inBook:false}
 const ref=classifyMove(input)
 for(const rating of [null,100,650,1100,1600,2000,2800,3200]){
  const sample=classifyMove({...input,rating})
  for(const key of ['loss','accuracy','cls'])assert.equal(sample[key],ref[key])
  const forced=classifyMove({...input,legalMoves:1,rating})
  assert.equal(forced.cls,'forced')
  assert.equal(forced.loss,0)
  const top=classifyMove({...input,before:position(line(m.lan,0),best),rating})
  assert.equal(top.loss,0)
  assert.equal(top.cls,'best')
  assert.equal(top.accuracy,forced.accuracy)
 }
}
console.log('PASS',pairs,'CP pairs, both colors, mate reversals, forced moves, Elo and drift')
