const {chromium}=require('playwright-core'),{Chess}=require('chess.js');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{let p=await b.newPage();await p.goto("http://127.0.0.1:17864")
for(let line of ['Nxg3','Nxg3 fxg3','Nxg3 fxg3 Bxg3','Nxg3 fxg3 Bxg3 hxg3 Qxg3+','']){
let c=new Chess('4rrk1/ppN2p2/2nb2p1/3P1pqp/4n2N/P2QP1P1/1PP2P1P/R1B2RK1 b - - 0 14')
if(line)line.split(' ').forEach(m=>c.move(m))
let s=await p.evaluate(fen=>new Promise(resolve=>{let w=new Worker('/engine/stockfish.js'),last;w.onmessage=({data})=>{if(data.includes(' pv '))last=data;if(data.startsWith('bestmove')){w.terminate();resolve(last)}};w.postMessage('position fen '+fen);w.postMessage('go depth 20')}),c.fen())
console.log(line,s.match(/score .+? nodes/)[0],s.split(' pv ')[1].split(' ').slice(0,10).map(m=>c.move(m).san).join(' '))
}}finally{await b.close()}})()
