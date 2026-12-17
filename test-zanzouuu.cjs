const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const fs=require('node:fs'),assert=require('node:assert/strict')
const depth=Number(process.argv[2]||18)
const code=buildSync({stdin:{resolveDir:__dirname,contents:`
 import {analyze} from './engine'
 window.review=analyze`},bundle:true,write:false,alias:{'@':require('path').resolve('upstream/src')}}).outputFiles[0].text
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  await page.route('**/*',route=>{
   const u=new URL(route.request().url())
   if(u.hostname!=='127.0.0.1')return route.abort()
   if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
   const path='public'+u.pathname
   return fs.existsSync(path)?route.fulfill({path}):route.abort()
  })
  await page.goto('http://127.0.0.1:17864/')
  await page.addScriptTag({content:code})
  for(const id of [610,624]){
   const pgn=fs.readFileSync('zanzouuu-'+id+'.pgn','utf8')
   const r=await page.evaluate(({pgn,depth})=>window.review({pgn},depth),{pgn,depth})
   const marked=r.moves.filter(x=>x.cls==='brilliant')
   console.log(id,depth,r.accuracy,marked.map(x=>[x.move.moveNumber,x.move.san,x.sacrifice]))
   fs.writeFileSync('zanzouuu-'+id+'-v'+r.gradingVersion+'-'+depth+'.json',JSON.stringify(r))
   if(id===610&&r.gradingVersion>9)assert.equal(marked.length,0)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
