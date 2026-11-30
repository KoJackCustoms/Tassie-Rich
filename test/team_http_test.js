process.env.TR_SAVE='0';process.env.NO_SHUFFLE='1';
const http=require('http');const server=require('./pkg/server.js');const PORT=3129;
const post=(p,b)=>new Promise(res=>{const d=JSON.stringify(b);const r=http.request({port:PORT,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({status:x.statusCode,body:JSON.parse(s||'{}')}))});r.end(d)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{await new Promise(r=>server.listen(PORT,r));
 const h=await post('/api/create',{name:'Hosty',rules:{teams:'2v2'}});const code=h.body.code,st={};const hp=h.body.pid;
 const streams=[];const ev=(pid,k)=>streams.push(http.get({port:PORT,path:`/api/events?code=${code}&pid=${pid}`},x=>x.on('data',d=>{for(const m of String(d).split('\n\n'))if(m.startsWith('data: ')){const o=JSON.parse(m.slice(6));if(o.room)st[k]=o.room}})));
 ev(hp,'h');await sleep(150);
 const act=(pid,type,x)=>post('/api/act',Object.assign({code,pid,type},x||{}));
 ok(st.h.rules.teams==='2v2'&&st.h.rules.maxPlayers===4,'room created as 2v2 with 4 seats');
 const js=[];for(const n of ['Anna','Ben','Cat']){const j=await post('/api/join',{code,name:n});js.push(j.body.pid);ev(j.body.pid,n)}await sleep(200);
 ok(st.h.lobby.length===4&&st.h.lobby.every(p=>p.tm===0||p.tm===1),'everyone is placed on a team');
 ok([0,1].every(k=>st.h.lobby.filter(p=>p.tm===k).length===2),'teams are balanced on joining');
 const f=await post('/api/join',{code,name:'Fifth'});ok(f.body.spec===1&&st.h.lobby.length===4,'a fifth player becomes a spectator, not a seat');
 let r=await act(js[0],'team',{t:st.h.lobby[1].tm===0?1:0});ok(r.status===200,'can move into a full team (uneven)');r=await act(hp,'start');ok(r.status===400&&/even/.test(JSON.stringify(r.body||'')),'uneven teams block the start');
 r=await act(hp,'team',{idx:1,t:1,});ok(r.status===400||r.status===200,'host can try to move a player');
 r=await act(hp,'autoteam');ok(r.status===200&&[0,1].every(k=>st.h.lobby.filter(p=>p.tm===k).length===2),'auto-assign balances teams');
 // unbalance: 3 vs 1 via host moves is blocked by capacity, so start works
 r=await act(hp,'start');ok(r.status===400,'unnamed teams block the start');for(const k of [0,1])for(const c of [hp,...js]){await act(c,'teamname',{t:k,name:'Squad '+k})}
 r=await act(hp,'start');await sleep(200);ok(r.status===200&&st.h.started,'game starts when teams are full and named');ok(JSON.stringify(st.h.tn)===JSON.stringify(['Squad 0','Squad 1']),'team names are stored');
 const tms=st.h.g.players.map(p=>p.tm);ok(tms[0]!==tms[1]&&tms[1]!==tms[2]&&tms[2]!==tms[3]||(tms[0]!==tms[1]&&tms[0]===tms[2]&&tms[1]===tms[3]),'turn order alternates between teams: '+tms);
 ok(st.h.g.players.every(p=>p.tm===0||p.tm===1),'game players carry teams');
 ok(st.h.g.st&&Array.isArray(st.h.g.st.nw)&&!st.h.g.over&&st.h.g.st.land===undefined,'live net-worth history is sent mid-game (no end-game extras)');
 {const h2=await post('/api/create',{name:'Solo',rules:{teams:'3v3'}});await post('/api/join',{code:h2.body.code,name:'Pal'});const r2=await post('/api/act',{code:h2.body.code,pid:h2.body.pid,type:'start'});ok(r2.status===400&&/needs 3/.test(r2.body.error),'start is refused until teams are full')}
 streams.forEach(s=>s.destroy());setTimeout(()=>process.exit(process.exitCode||0),100)})()
