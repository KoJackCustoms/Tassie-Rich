process.env.TR_SAVE='0';process.env.NO_SHUFFLE='1';
const http=require('http');const server=require('./pkg/server.js');const PORT=3128;
const post=(p,b)=>new Promise(res=>{const d=JSON.stringify(b);const r=http.request({port:PORT,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({status:x.statusCode,body:JSON.parse(s||'{}')}))});r.end(d)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{await new Promise(r=>server.listen(PORT,r));
 const h=await post('/api/create',{name:'Hosty',rules:{}}),j=await post('/api/join',{code:h.body.code,name:'Joiny'});
 const got={a:[],b:[]},st={};
 const ev=(pid,k)=>http.get({port:PORT,path:`/api/events?code=${h.body.code}&pid=${pid}`},x=>x.on('data',d=>{for(const m of String(d).split('\n\n'))if(m.startsWith('data: ')){const o=JSON.parse(m.slice(6));if(o.nudge)got[k].push(o.nudge);if(o.room)st[k]=o.room}}));
 const ea=ev(h.body.pid,'a'),eb=ev(j.body.pid,'b');await sleep(200);
 const act=(p,type,x)=>post('/api/act',Object.assign({code:h.body.code,pid:p,type},x||{}));
 await act(h.body.pid,'start');await sleep(150);
 let r=await act(j.body.pid,'nudge');ok(r.status===400,'cannot nudge before the roll phase');
 await act(h.body.pid,'roll');
 for(let i=0;i<200&&!(st.b.g.phase==='act'&&!st.b.g.auction);i++){await sleep(250);if(st.b.g.phase==='buy')await act(h.body.pid,'pass')}
 console.log(st.b.g.phase,JSON.stringify(st.b.g.auction).slice(0,200));ok(st.b.g.phase==='act'&&!st.b.g.auction,'host reached end-turn phase');
 r=await act(h.body.pid,'nudge');ok(r.status===400,'cannot nudge yourself');
 r=await act(j.body.pid,'nudge');await sleep(150);ok(r.status===200&&got.a.length===1&&got.a[0]==='Joiny'&&got.b.length===0,'nudge reaches only the current player');
 r=await act(j.body.pid,'nudge');ok(r.status===400,'nudge has a cooldown');
 ea.destroy();eb.destroy();setTimeout(()=>process.exit(process.exitCode||0),100)})()
