const http=require('http'), fs=require('fs'),path=require('path')
process.chdir(__dirname)
const types={js:'text/javascript',html:'text/html',css:'text/css',wasm:'application/wasm',svg:'image/svg+xml',json:'application/json',woff2:'font/woff2'}
http.createServer(async(req,res)=>{
 const send=(code,body,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-cache'});res.end(body)}
 const p=req.url.split('?')[0]
 if(/^\/pub\/player\/[a-z0-9_-]{1,50}(\/stats|\/games\/(archives|\d{4}\/\d{2}))?$/.test(p)){
 try{const r=await fetch('https://api.chess.com'+p,{headers:{'User-Agent':'VanCo/1.0 (local game analysis)'},signal:AbortSignal.timeout(25000)})
 if(!r.ok)return send(r.status,'{}')
 if(p.includes('/games/')||p.endsWith('/stats'))return send(200,await r.text())
 const profile=await r.json()
 if(!profile.avatar&&Number.isSafeInteger(profile.player_id)){
  try{
   const page=await fetch('https://www.chess.com/member/'+p.split('/').pop(),{headers:{'User-Agent':'VanCo/1.0 (local game analysis)'},signal:AbortSignal.timeout(6500)})
   if(page.ok){
    const urls=(await page.text()).match(/https:\/\/images\.chesscomfiles\.com\/uploads\/v1\/user\/[\w.@-]+\.(?:png|jpg|jpeg|webp)/gi)||[]
    const avatar=urls.find(u=>u.includes('/user/'+profile.player_id+'.'))
    if(avatar)profile.avatar=avatar
   }
  }catch{}
 }
 return send(200,JSON.stringify(profile))}catch{return send(502,'{}')}}
 if(p!=='/'&&!/^\/[\w.-]+(\/[\w.-]+)?$/.test(p)||p.includes('..'))return send(404,'{}')
 const f='public'+(p==='/'?'/index.html':p)
 fs.readFile(f,(e,b)=>e?send(404,'{}'):send(200,b,types[f.split('.').pop()]||'application/octet-stream'))
}).listen(17864,'127.0.0.1')
