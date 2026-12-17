const fs=require('fs'),{Chess}=require('chess.js'),assert=require('node:assert/strict')
function load(file){
 const src=require('esbuild').buildSync({entryPoints:[file],bundle:true,platform:'node',write:false}).outputFiles[0].text
 const mod={};new Function('module','exports','require',src)(mod,{},require);return mod.exports
}
const {bookKey,hash}=load('upstream/src/lib/review/positionKey.ts')
const old=require('./upstream/src/data/openings.json').names
const index={},entries=[],mismatches=[],positions=new Set()
let max=0
for(const f of 'abcde'){
 for(const row of fs.readFileSync('audit-opening-'+f+'.tsv','utf8').trim().split(/\r?\n/).slice(1)){
 const [eco,name,pgn]=row.split('\t'),c=new Chess(),moves=[]
 for(const san of pgn.replace(/\d+\.(\.\.)?/g,' ').trim().split(/\s+/)){
 const m=c.move(san)
 moves.push({move:{color:m.color,san:m.san,fenAfter:c.fen(),moveNumber:Math.ceil((moves.length+1)/2)}})
 }
 max=Math.max(max,moves.length)
 const epd=c.fen().split(' ').slice(0,4).join(' '),id=hash(epd),label=eco+'|'+name
 positions.add(epd)
 if(index[id]&&index[id]!==label)console.log('collision',index[id],label)
 index[id]=label
 if(old[bookKey(epd)]!==label)mismatches.push([label,old[bookKey(epd)]])
 entries.push({eco,name,moves})
 }
}
console.log({lines:entries.length,epd:positions.size,keys:Object.keys(index).length,max,changed:mismatches.length},mismatches.slice(0,3))
assert.equal(positions.size,Object.keys(index).length)
if(process.argv.includes('--build')){
 // The same name can span several plies. Record who introduced it in
 // its shortest reference line, independent of the user's move order.
 const first=new Map(),side={}
 for(const {name,moves} of entries){
  if(first.has(name)&&first.get(name)<=moves.length)continue
  first.set(name,moves.length)
  side[hash(name)]=moves.at(-1).move.color
 }
 assert.equal(Object.keys(side).length,first.size)
 fs.writeFileSync('opening-index.json',JSON.stringify({max,index,side}))
}
const {openingInfo,openingPath,sideOpenings}=load('openings.js')
let branches=0
for(const e of entries){
 const {eco,name,ply}=openingInfo({...e,opening:{name:'stale'}})
 assert.deepEqual([eco,name,ply],[e.eco,e.name,e.moves.length])
 const sides=sideOpenings(e)
 assert.ok(sides.w&&sides.b&&sides.w!==sides.b,name)
 const path=openingPath(name)
 assert.equal(path.length===1?path[0]:path[0]+': '+path.slice(1).join(', '),name)
 if(path.length>1)branches++
}
function check(seq,expected){
 const c=new Chess()
 const moves=seq.split(' ').map(san=>{c.move(san);return {move:{fenAfter:c.fen()}}})
 assert.deepEqual(openingPath(openingInfo({moves}).name),expected)
}
function checkSides(seq,w,b){
 const c=new Chess()
 const moves=seq.split(' ').map((san,i)=>{
  const m=c.move(san)
  return {move:{color:m.color,san:m.san,moveNumber:1+(i>>1),fenAfter:c.fen()}}
 })
 assert.deepEqual(sideOpenings({moves}),{w,b})
}
checkSides('d4 d5 Bf4 Nf6 e3','Accelerated London System','1…d5 · 2…Nf6')
checkSides('d4 Nf6 Bf4','Accelerated London System','Indian Defense')
checkSides('d4 d5 c4 e6',"Queen's Gambit","Queen's Gambit Declined")
checkSides('e4 e5 Nc3 Nf6','Vienna Game','Falkbeer Variation')
checkSides('e4 e5 Nc3 Nc6','Vienna Game','Max Lange Defense')
checkSides('e4 e5 Nc3 Nc6 d4 Nxd4','Fyfe Gambit','Max Lange Defense')
checkSides('d4 Nf6 c4 g6 Nc3 Bg7 e4 d6',"Queen's Pawn Game","King's Indian Defense")
checkSides('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3','English Attack','Najdorf Variation')
check('d4 d5 Bf4',["Queen's Pawn Game",'Accelerated London System'])
check('d4 Nf6 Bf4',['Indian Defense','Accelerated London System'])
check('e4 e5 Nc3 Nf6',['Vienna Game','Falkbeer Variation'])
check('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3',['Sicilian Defense','Najdorf Variation','English Attack'])
check('Nc3 e5 f4 exf4 e4',['Van Geet Opening','Nowokunski Gambit'])
check('e4 e5 f4 exf4 Nc3',["King's Gambit Accepted",'Mason-Keres Gambit'])
console.log('PASS',entries.length,branches)
