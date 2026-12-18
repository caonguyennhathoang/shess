const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'public')
const types={js:'text/javascript',html:'text/html',css:'text/css',wasm:'application/wasm',svg:'image/svg+xml',json:'application/json',woff2:'font/woff2',png:'image/png',ico:'image/x-icon',gz:'application/gzip'}
const port=Number(process.env.PORT||17864)
http.createServer(async(req,res)=>{
 const send=(code,body,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:body)}
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return send(405,'{}')}
 const host=req.headers.host||''
 if(!new RegExp('^(127\\.0\\.0\\.1|localhost)(:'+port+')?$','i').test(host))return send(403,'{}')
 const p=req.url.split('?')[0]
 if(/^\/pub\/player\/[a-z0-9_-]{1,50}(\/stats|\/games\/(archives|\d{4}\/\d{2}))?$/.test(p)){
  const origin=req.headers.origin
  if(origin&&!['http://localhost:'+port,'http://127.0.0.1:'+port].includes(origin))return send(403,'{}')
  try{
   const upstream=await fetch('https://api.chess.com'+p,{headers:{'User-Agent':'Shess/1.12.1 (local game analysis)'},signal:AbortSignal.timeout(25000)})
   if(!upstream.ok)return send(upstream.status,'{}')
   return send(200,await upstream.text())
  }catch{return send(502,'{}')}
 }
 // Only public assets are served. Encoded paths, dotfiles and parent traversal
 // never reach the filesystem. There is no upload or local file-reading API.
 if(p!=='/'&&!/^\/[\w-][\w.-]*(\/[\w-][\w.-]*)*$/.test(p)||p.includes('..'))return send(404,'{}')
 const f=path.join(root,p==='/'?'index.html':p.slice(1))
 fs.readFile(f,(err,data)=>err?send(404,'{}'):send(200,data,types[path.extname(f).slice(1)]||'application/octet-stream'))
}).listen(port,'127.0.0.1')
