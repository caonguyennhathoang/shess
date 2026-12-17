const fs=require('fs'),{chromium}=require('playwright-core'),{Chess}=require('chess.js'),{buildSync}=require('esbuild')
const data=require('./benchmark-192.json').filter(x=>x.cls!=='brilliant')
async function evaluate({data,depth}){
 const pool=createEnginePool(4),out=[]
 try{await Promise.all(pool.searchers.map(async search=>{
 while(data.length){
  const {move:m,id}=data.shift()
  const c=new Chess(m.fenAfter)
  const ways=c.moves({verbose:true}).filter(t=>t.captured&&t.captured!=='p').map(x=>x.lan)
  const run=async(fen,searchmoves,multipv=1)=> (await search({fen,depth,searchmoves,multipv,nodes:reviewNodes(depth),fresh:true}))
  const root=await run(m.fenBefore,undefined,2)
  const played=root.find(l=>l.pv[0]===m.uci)||(await run(m.fenBefore,[m.uci]))[0]
  const [reply]=await run(m.fenAfter)
  const [take]=ways.length?await run(m.fenAfter,ways):[]
  out.push({id,root,played,reply,take})
 }
 }))}finally{pool.dispose()}
 return out
}
const code=buildSync({stdin:{resolveDir:__dirname,contents:"import {createEnginePool} from './upstream/src/lib/engine/pool';import {Chess} from 'chess.js';import {reviewNodes} from './upstream/src/lib/review/depths';window.audit=("+evaluate.toString()+")"},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 await p.route('**/*',route=>{
  const pathname=new URL(route.request().url()).pathname
  if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
  return pathname.startsWith('/engine/')?route.fulfill({path:'public'+pathname}):route.abort()
 })
 await p.goto('http://127.0.0.1:17864')
 await p.addScriptTag({content:code})
 const results=await p.evaluate(req=>window.audit(req),{data,depth:18})
 fs.writeFileSync('deep-39-18.json',JSON.stringify(results))
 console.log(results.length)
}finally{await b.close()}
})()

