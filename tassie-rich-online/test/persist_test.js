const {spawn}=require('child_process'),http=require('http'),fs=require('fs'),os=require('os'),path=require('path');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tr-'));const PORT=3987;let ok=0,bad=0;const T=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?ok++:bad++};
const start=()=>spawn('node',[path.join(__dirname,'pkg/server.js')],{env:Object.assign({},process.env,{PORT,DATA_DIR:dir,TR_SAVE:'1'}),stdio:['ignore','pipe','inherit']});
const post=(u,b)=>new Promise(r=>{const d=JSON.stringify(b),q=http.request({port:PORT,path:u,method:'POST',headers:{'Content-Type':'application/json'}},s=>{let x='';s.on('data',c=>x+=c);s.on('end',()=>r(JSON.parse(x||'{}')))});q.end(d)});
const sse=(code,pid)=>new Promise(r=>{let buf='';const q=http.get({port:PORT,path:`/api/events?code=${code}&pid=${pid}`},s=>{s.on('data',c=>{buf+=c;const i=buf.indexOf('data: ');if(i>=0&&buf.indexOf('\n\n',i)>0){const m=buf.slice(i+6,buf.indexOf('\n\n',i));q.destroy();r(JSON.parse(m))}})});q.on('error',()=>{});setTimeout(()=>r(null),3000)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let s=start();await wait(900);
 const c=await post('/api/create',{name:'Alice'});await post('/api/act',{code:c.code,pid:c.pid,type:'addBot'});await post('/api/act',{code:c.code,pid:c.pid,type:'start'});await wait(1200);
 const before=await sse(c.code,c.pid);T(before&&before.room.started,'game running before the crash');
 const cash0=JSON.stringify(before.room.g.players.map(p=>[p.cash,p.pos]));
 s.kill('SIGKILL');await wait(500);T(fs.existsSync(path.join(dir,c.code+'.json')),'save file exists after a hard kill');
 s=start();await wait(900);
 const after=await sse(c.code,c.pid);T(after&&after.room.started&&after.room.lobby[after.room.you].name==='Alice','room restored and Alice rejoins as herself');
 T(after&&after.room.g.players.length===2&&after.room.g.log.length>0,'game state, players and log restored');
 const l=await post('/api/act',{code:c.code,pid:c.pid,type:'leave'});await wait(600);
 T(!fs.existsSync(path.join(dir,c.code+'.json')),'save file deleted when the last human leaves');
 s.kill('SIGKILL');fs.rmSync(dir,{recursive:true,force:true});console.log(ok+' passed',bad+' failed');process.exit(bad?1:0)})()
