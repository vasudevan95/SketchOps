const http=require('node:http'),fs=require('node:fs')
const analyze=require('./api/analyze')
http.createServer((req,res)=>{
 if(req.url==='/api/analyze')return analyze(req,res)
 const file={'/':'index.html','/app.js':'app.js','/engine.js':'engine.js'}[req.url]
 if(!file||typeof file!=='string'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('js')?'text/javascript':'text/html; charset=utf-8')
 res.end(fs.readFileSync(file))
}).listen(4173,'127.0.0.1')
