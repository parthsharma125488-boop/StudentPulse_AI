import './build.mjs'
import {createServer}from'node:http'
import {localdb}from'./localdb.mjs'
const {default:handler}=await import('./dist/server/index.js')
const DB=localdb()
const p=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||5173
createServer(async (req,res)=>{
 try{
 const data=[];for await(const c of req)data.push(c)
 const local='http://'+req.headers.host
 const headers=new Headers(req.headers)
 headers.delete('oai-authenticated-user-email')
 if(req.method==='POST')headers.set('Origin',local)
 const r=await handler.fetch(new Request(local+req.url,{method:req.method,headers,body:data.length?Buffer.concat(data):undefined}),{DB})
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
 }catch(e){res.writeHead(500);res.end('Preview unavailable')}
}).listen(p,'0.0.0.0',()=>console.log('Listening on '+p))
