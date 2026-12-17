const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{buildSync}=require('esbuild')
const game=JSON.parse(fs.readFileSync('audit-syskovtt.json','utf8').replace(/^\uFEFF/,''))
const code=buildSync({stdin:{resolveDir:__dirname,contents:`
import {analyze} from './engine'
import {offers} from './sacrifice'
import {unsafePieces} from './upstream/src/lib/review/safety'
import {createEnginePool} from './upstream/src/lib/engine/pool'
import {parseGame} from './upstream/src/lib/review/pgn'
import {Chess} from 'chess.js'
window.audit=async (game,depth,requests)=>{
 const moves=parseGame(game.pgn).moves
 const rows=moves.map(move=>({move}))
 if(!requests){
  for(let i=0;i<rows.length;i+=2){
   const e=rows[i],m=e.move,c=new Chess(m.fenAfter),targets=unsafePieces(m.fenAfter,'w')
   const takes=c.moves({verbose:true}).filter(t=>t.captured&&t.captured!=='p')
   if(takes.length)console.log(m.moveNumber+'.'+m.san,'captures',takes.map(t=>t.san).join(','),'unsafe',targets.map(p=>p.square).join(','),'offers',offers(e,rows[i-1]).map(a=>a.pc.square).join(','))
  }
  return analyze(game,depth)
 }
 const pool=createEnginePool(3)
 try{
  return await Promise.all(requests.map(async ([num,seq],i)=>{
   let c=new Chess(moves[(num-1)*2].fenBefore)
   for (let s of seq.split(' ').filter(Boolean))c.move(s)
   const fen=c.fen()
   const lines=await pool.searchers[i%3]({fen,depth,multipv:3,nodes:5000000,fresh:true})
   return [num,seq,...lines.map(l=>{let b=new Chess(fen);return [l.depth,l.eval,l.pv.slice(0,9).map(u=>b.move(u).san).join(' ')]})]
  }))
 }finally{pool.dispose()}
}`},bundle:true,write:false,alias:{'@':path.resolve('upstream/src')}}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 p.on('console',msg=>console.log(msg.text()))
 p.on('pageerror',console.error)
 await p.route('**/*',route=>{
 const u=new URL(route.request().url())
 if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
 const f='public'+u.pathname
 return fs.existsSync(f)?route.fulfill({path:f}):route.abort()
 })
 await p.goto('http://127.0.0.1:17864/')
 await p.addScriptTag({content:code})
 const depth=+process.argv[2]||12,req=process.argv[3]?JSON.parse(process.argv[3]):null
 const r=await p.evaluate(([g,d,req])=>window.audit(g,d,req),[game,depth,req])
 if(req)return console.log(JSON.stringify(r))
 fs.writeFileSync('sys-review-'+depth+'.json',JSON.stringify(r))
 console.log(r.accuracy)
 for(const e of r.moves.filter(e=>e.move.color==='w'))console.log(e.move.moveNumber+'.'+e.move.san,e.cls,e.evalBefore.cp??'mate',e.evalAfter.cp??'mate',e.bestSan,e.secondUci,e.secondEval?.cp,e.replyPV?.slice(0,3).join(' '))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
