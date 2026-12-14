import {financeApi} from './finance-api.mjs'
import {createServer} from "node:http";
import {realpath,readFile} from "node:fs/promises";
import {extname,resolve,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {spawn} from "node:child_process";
const root=await realpath(fileURLToPath(new URL("./dist/",import.meta.url)))
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".woff":"font/woff",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png",".wav":"audio/wav",".txt":"text/plain"}
const app=createServer(async(req,res)=>{
 try{
 if(!["127.0.0.1:3281","localhost:3281"].includes(req.headers.host))throw Error()
 if(req.url.startsWith('/api/')) return await financeApi(req,res)
 if(!['GET','HEAD'].includes(req.method)) throw Error()
 const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
 const file=await realpath(resolve(root,'.'+(path==='/'?'/index.html':path)))
 if(!file.startsWith(root+sep)||!mime[extname(file)])throw Error()
 const body=await readFile(file)
 res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
 res.end(req.method==='HEAD'?null:body)
 }catch{res.writeHead(404);res.end()}
})
app.on('error',err=>{console.error(err.code==='EADDRINUSE'?'3281 portu artıq istifadə olunur. Digər serveri bağlayın.':err.message);process.exitCode=1})
app.listen(3281,'127.0.0.1',()=>{
 const url='http://127.0.0.1:3281/'
 console.log('PocketOption · '+url+' · Dayandırmaq üçün Ctrl+C')
 if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',[url],{stdio:'ignore'}).on('error',()=>console.log(url))
})
