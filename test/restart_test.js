process.env.TR_SAVE='0';process.env.NO_SHUFFLE='1';
const http=require('http');const server=require('./pkg/server.js');const PORT=3131;
const post=(p,b)=>new Promise(res=>{const d=JSON.stringify(b);const r=http.request({port:PORT,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>{let j={};try{j=JSON.parse(s)}catch(e){}res({status:x.statusCode,body:j})})});r.end(d)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{await new Promise(r=>server.listen(PORT,r));
 const h=await post('/api/create',{name:'Host',rules:{}});const code=h.body.code,st={},streams=[];
 const ev=(pid,k)=>streams.push(http.get({port:PORT,path:`/api/events?code=${code}&pid=${pid}`},x=>x.on('data',d=>{for(const m of String(d).split('\n\n'))if(m.startsWith('data: ')){try{st[k]=JSON.parse(m.slice(6)).room}catch(e){}}})));
 ev(h.body.pid,'h');const j=await post('/api/join',{code,name:'Pal'});ev(j.body.pid,'p');await sleep(200);
 const act=(pid,type,x)=>post('/api/act',Object.assign({code,pid,type},x||{}));
 let r=await act(h.body.pid,'restartReq');ok(r.status===400,'cannot request before the game starts');
 await act(h.body.pid,'start');await sleep(200);
 r=await act(j.body.pid,'restartReq');ok(r.status===400,'only the host can request');
 r=await act(h.body.pid,'restartReq');await sleep(150);ok(r.status===200&&st.p.rs&&st.p.rs.need.length===1,'host request opens a vote');
 r=await act(h.body.pid,'restartReq');ok(r.status===400,'second request refused while open');
 r=await act(j.body.pid,'restartVote',{ok:false});await sleep(150);ok(r.status===200&&!st.h.rs&&st.h.started,'a decline cancels and the game continues');
 await act(h.body.pid,'restartReq');await sleep(100);
 r=await act(j.body.pid,'restartVote',{ok:true});await sleep(200);ok(r.status===200&&!st.h.started&&st.h.lobby.length===2,'all agree -> back to the lobby with the same players');
 r=await act(h.body.pid,'rules',{rules:{map:'quick'}});ok(r.status===200,'host can change rules after the restart');
 await act(h.body.pid,'start');await sleep(150);ok(st.h.started&&st.h.g.log.length>0,'new game starts');
 await act(h.body.pid,'restartReq');await sleep(100);r=await act(h.body.pid,'restartCancel');await sleep(100);ok(r.status===200&&!st.p.rs,'host can cancel');
 {const h2=await post('/api/create',{name:'Solo',rules:{}});await post('/api/act',{code:h2.body.code,pid:h2.body.pid,type:'addBot'});await post('/api/act',{code:h2.body.code,pid:h2.body.pid,type:'start'});const q=await post('/api/act',{code:h2.body.code,pid:h2.body.pid,type:'restartReq'});ok(q.status===200,'vs bots, restart is immediate')}
 streams.forEach(s=>s.destroy());setTimeout(()=>process.exit(process.exitCode||0),100)})()
