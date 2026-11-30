process.env.TR_SAVE='0';
const http=require('http');const server=require('./pkg/server.js');const PORT=3131;
const post=(p,b)=>new Promise(res=>{const d=JSON.stringify(b);const r=http.request({port:PORT,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res(JSON.parse(s||'{}')))});r.end(d)});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{await new Promise(r=>server.listen(PORT,r));
 const h=await post('/api/create',{name:'Hosty'}),code=h.code;let hb=0,snaps=0;
 const req=http.get({port:PORT,path:`/api/events?code=${code}&pid=${h.pid}`},x=>x.on('data',d=>{for(const m of String(d).split('\n\n'))if(m.startsWith('data: ')){const o=JSON.parse(m.slice(6));if(o.hb)hb++;if(o.room)snaps++}}));
 await new Promise(r=>setTimeout(r,16500));
 ok(hb>=1,'heartbeat data message arrives within 16s');ok(snaps>=1,'snapshot sent on connect');
 req.destroy();await new Promise(r=>setTimeout(r,300));
 const j=await post('/api/join',{code,name:'Pal'});ok(!!j.pid,'room still works after a client drops');
 process.exit(process.exitCode||0)})()
