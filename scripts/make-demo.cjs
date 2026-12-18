const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core')
const root=path.resolve(__dirname,'..')
const item={url:'shess:demo',pgn:'[Event "Shess demonstration"]\n[White "ShessWhite"]\n[Black "ShessBlack"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0',time_control:'600',end_time:1767225600,rated:false,time_class:'rapid',rules:'chess',white:{username:'ShessWhite',rating:0,result:'win'},black:{username:'ShessBlack',rating:0,result:'checkmated'}}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.SHESS_BROWSER||'chrome'})
 try{
  const page=await browser.newPage()
  await page.route('**/*',route=>{
   const u=new URL(route.request().url())
   if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Generate Shess demo</title>'})
   const file=path.join(root,'public',u.pathname)
   return fs.existsSync(file)?route.fulfill({path:file}):route.abort()
  })
  await page.goto('http://127.0.0.1:17864')
  const code=require('esbuild').buildSync({absWorkingDir:root,entryPoints:['engine.js'],bundle:true,write:false,format:'iife',globalName:'DemoEngine',alias:{'@':'./upstream/src'}}).outputFiles[0].text
  await page.addScriptTag({content:code})
  const review=await page.evaluate(item=>DemoEngine.analyze(item,12,null,{background:true}),item)
  if(review.moves.length!==7)throw Error('Incomplete demonstration review')
  fs.writeFileSync(path.join(root,'public/sample.json'),JSON.stringify(item))
  fs.writeFileSync(path.join(root,'public/review.json'),JSON.stringify(review))
  console.log('Generated fictional 7-ply demo with a local depth-12 review.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
