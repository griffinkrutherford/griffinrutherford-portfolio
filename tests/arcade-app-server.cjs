/*
 * A small web server for the tests of the arcade apps. It answers like the real one (every file is asked for again each time) and can stand for the next
 * release or a bad line: serve({port}) gives {url, port, asked: [paths], change: Map(path -> text or null for "missing"), down: false, stop()}.
 * PORT=8961 node tests/arcade-app-server.cjs serves the site as it is.
 */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ROOT=path.join(__dirname,'..'),TYPES={html:'text/html; charset=utf-8',js:'application/javascript; charset=UTF-8',css:'text/css; charset=UTF-8',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',webp:'image/webp',avif:'image/avif',mp3:'audio/mpeg',ttf:'font/ttf',woff2:'font/woff2',svg:'image/svg+xml',jpg:'image/jpeg'};
function serve({port=0}={}){
 const self={asked:[],change:new Map(),down:false},server=http.createServer((request,response)=>{
  const url=new URL(request.url,'http://x');let file=decodeURIComponent(url.pathname);self.asked.push(url.pathname+url.search);if(self.down){request.socket.destroy();return;}
  if(file.endsWith('/'))file+='index.html';file=path.normalize(file).replace(/^\/+/,'');const full=path.join(ROOT,file),none=()=>{response.writeHead(404,{'content-type':'text/html'});response.end('Not here');};
  if(!full.startsWith(ROOT+path.sep)||file.startsWith('.git'))return none();
  if(!self.change.has(file)&&fs.existsSync(full)&&fs.statSync(full).isDirectory()){response.writeHead(301,{location:`/${file}/`});response.end();return;}
  let data;if(self.change.has(file)){data=self.change.get(file);if(data===null)return none();data=Buffer.from(data);}else try{data=fs.readFileSync(full);}catch{return none();}
  const etag=`"${crypto.createHash('md5').update(data).digest('hex')}"`,head={'content-type':TYPES[file.split('.').pop()]||'application/octet-stream','cache-control':'public,max-age=0,must-revalidate',etag};
  if(request.headers['if-none-match']===etag){response.writeHead(304,head);response.end();return;}
  response.writeHead(200,{...head,'content-length':data.length});response.end(request.method==='HEAD'?undefined:data);
 });
 return new Promise(ready=>server.listen(port,'127.0.0.1',()=>{self.port=server.address().port;self.url=`http://127.0.0.1:${self.port}/`;self.stop=()=>{server.closeAllConnections();return new Promise(done=>server.close(done));};ready(self);}));
}
module.exports={serve,ROOT};
if(require.main===module)serve({port:Number(process.env.PORT||8961)}).then(({url})=>console.log(url));
