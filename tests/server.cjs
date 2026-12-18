const {spawn}=require('node:child_process'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs')
const port=18765,child=spawn(process.execPath,['server.cjs'],{env:{...process.env,PORT:String(port)},stdio:'ignore'})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function request(url,options={}){
 return new Promise((resolve,reject)=>{
  const req=http.request({hostname:'127.0.0.1',port,path:url,...options},res=>{let s='';res.on('data',c=>s+=c);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:s}))})
  req.on('error',reject);req.end()
 })
}
;(async()=>{
 try{
  let ready=false
  for(let i=0;i<40;i++){try{await request('/');ready=true;break}catch{await wait(100)}}
  assert.ok(ready)
  assert.equal((await request('/')).status,200)
  assert.equal((await request('/brand/shess-192.png')).headers['content-type'],'image/png')
  for(const p of ['/../package.json','/%2e%2e/package.json','/.git/config','/.env','/Main.java','/api/files','/pub/player/a/games/../../x'])assert.equal((await request(p)).status,404,p)
  assert.equal((await request('/',{method:'POST'})).status,405)
  assert.equal((await request('/',{headers:{host:'untrusted.example'}})).status,403)
  assert.equal((await request('/pub/player/demo',{headers:{Origin:'https://untrusted.example'}})).status,403)
  assert.equal((await request('/')).headers['x-content-type-options'],'nosniff')
  console.log('PASS loopback host, methods, static boundary, asset types and foreign origins')
 }finally{child.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})
