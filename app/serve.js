const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
module.exports=ready=>{
 const files=new Map([['/','text/html'],['/effects.png','image/png'],['/people.png','image/png'],['/style.css','text/css'],['/voice.js','text/javascript'],['/platform.js','text/javascript'],['/ui.js','text/javascript']])
 const server=http.createServer((req,res)=>{
 if(req.headers.host!=='127.0.0.1:'+server.address().port||!files.has(req.url)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':files.get(req.url)+'; charset=utf-8','Cache-Control':req.url.endsWith('.png')?'private, max-age=3600':'no-store','Content-Security-Policy':"frame-ancestors 'none'"})
 res.end(fs.readFileSync(path.join(__dirname,req.url==='/'?'index.html':req.url)))
 })
 server.listen(0,'127.0.0.1',()=>ready('http://127.0.0.1:'+server.address().port+'/'))
 return server
}
