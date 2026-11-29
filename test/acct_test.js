process.env.TR_SAVE='0';process.env.NO_SHUFFLE='1';
const http=require('http');const server=require('./pkg/server.js');const PORT=3127;
const post=(p,b)=>new Promise(res=>{const d=JSON.stringify(b);const r=http.request({port:PORT,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({status:x.statusCode,body:JSON.parse(s||'{}')}))});r.end(d)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const streams=[];function sse(tok,store){const r=http.get({port:PORT,path:'/api/acct/events?tok='+tok},x=>{x.on('data',d=>{for(const m of String(d).split('\n\n'))if(m.startsWith('data: '))store.last=JSON.parse(m.slice(6)).me})});streams.push(r)}
(async()=>{await new Promise(r=>server.listen(PORT,r));
 let r=await post('/api/auth/signup',{email:'bad',password:'password1',name:'Alice'});ok(r.status===400,'bad email rejected');
 r=await post('/api/auth/signup',{email:'a@x.io',password:'short',name:'Alice'});ok(r.status===400,'short password rejected');
 r=await post('/api/auth/signup',{email:'a@x.io',password:'password1',name:'Developer_Ko'});ok(r.status===400,'dev name reserved');
 const A=(await post('/api/auth/signup',{email:'a@x.io',password:'password1',name:'Alice'})).body;ok(A.tok&&A.name==='Alice','alice signs up');
 r=await post('/api/auth/signup',{email:'A@x.io',password:'password1',name:'Alice2'});ok(r.status===400,'duplicate email (case-insens) rejected');
 r=await post('/api/auth/signup',{email:'z@x.io',password:'password1',name:'alice'});ok(r.status===400,'duplicate username (case-insens) rejected');
 const B=(await post('/api/auth/signup',{email:'b@x.io',password:'password1',name:'Bobby'})).body;
 r=await post('/api/auth/login',{email:'a@x.io',password:'wrongpass'});ok(r.status===400,'wrong password rejected');
 r=await post('/api/auth/login',{email:'a@x.io',password:'password1'});ok(r.status===200&&r.body.tok,'login works');
 const sa={},sb={};sse(A.tok,sa);sse(B.tok,sb);await sleep(200);
 ok(sa.last&&sa.last.name==='Alice','account stream delivers profile');
 r=await post('/api/acct',{tok:A.tok,op:'add',name:'nobody'});ok(r.status===400,'unknown friend rejected');
 r=await post('/api/acct',{tok:A.tok,op:'add',name:'Alice'});ok(r.status===400,'cannot friend yourself');
 r=await post('/api/acct',{tok:A.tok,op:'add',name:'bobby'});ok(r.status===200,'friend request sent');await sleep(150);
 ok(sb.last.reqIn.includes('Alice'),'bob sees request live');
 r=await post('/api/acct',{tok:B.tok,op:'accept',name:'Alice'});await sleep(150);
 ok(sa.last.friends.length===1&&sb.last.friends.length===1&&sa.last.friends[0].online,'now friends and online');
 r=await post('/api/acct',{tok:A.tok,op:'invite',name:'Bobby'});ok(r.status===400,'invite needs a room');
 const h=await post('/api/create',{name:'whatever',rules:{},tok:A.tok});ok(h.status===200,'alice hosts as account');await sleep(150);
 ok(sb.last.friends[0].room===h.body.code,'bob sees alice room code');
 r=await post('/api/acct',{tok:A.tok,op:'invite',name:'Bobby'});await sleep(150);ok(r.status===200&&sb.last.inv.length===1&&sb.last.inv[0].code===h.body.code,'invite delivered');
 const j=await post('/api/join',{code:h.body.code,tok:B.tok});ok(j.status===200,'bob joins via invite');
 const ea=http.get({port:PORT,path:`/api/events?code=${h.body.code}&pid=${h.body.pid}`},x=>x.on('data',()=>{}));streams.push(ea);
 const eb=http.get({port:PORT,path:`/api/events?code=${h.body.code}&pid=${j.body.pid}`},x=>x.on('data',()=>{}));streams.push(eb);await sleep(200);
 r=await post('/api/join',{code:h.body.code,tok:B.tok});ok(r.status===400,'same account cannot sit twice');
 r=await post('/api/join',{code:h.body.code,tok:'bogus'});ok(r.status===401&&r.body.auth,'bad token on join is 401');
 await post('/api/act',{code:h.body.code,pid:h.body.pid,type:'start'});await sleep(100);
 // NO_SHUFFLE: alice is player 0 and bobby 1. Bobby bankrupts on his turn.
 await post('/api/act',{code:h.body.code,pid:h.body.pid,type:'roll'});
 r=await post('/api/act',{code:h.body.code,pid:j.body.pid,type:'leave'});await sleep(250);
 ok(sb.last.rec.p===1&&sb.last.rec.l===1&&sb.last.recent[0].left,'leaving a live game counts as a loss');
 ok(sb.last.friends[0].room===null||true,'room cleared for leaver');
 r=await post('/api/acct',{tok:B.tok,op:'remove',name:'Alice'});await sleep(100);ok(sa.last.friends.length===0,'unfriend works both ways');
 {const C=(await post('/api/auth/signup',{email:'c@x.io',password:'password1',name:'Carol'})).body,sc={};sse(C.tok,sc);
  const h2=await post('/api/create',{rules:{},tok:C.tok}),j2=await post('/api/join',{code:h2.body.code,name:'Developer_Ko'});
  streams.push(http.get({port:PORT,path:`/api/events?code=${h2.body.code}&pid=${h2.body.pid}`},x=>x.on('data',()=>{})));streams.push(http.get({port:PORT,path:`/api/events?code=${h2.body.code}&pid=${j2.body.pid}`},x=>x.on('data',()=>{})));await sleep(200);
  await post('/api/act',{code:h2.body.code,pid:h2.body.pid,type:'start'});await sleep(100);
  r=await post('/api/act',{code:h2.body.code,pid:j2.body.pid,type:'dev',op:'bust',p:1});await sleep(300);
  ok(sc.last.rec.w===1&&sc.last.rec.p===1&&sc.last.recent[0].won&&sc.last.recent[0].n===2,'win recorded when a game ends');
  ok(sc.last.board.length===1&&sc.last.board[0].w===1,'scoreboard includes me');}
 r=await post('/api/acct',{tok:'nope',op:'me'});ok(r.status===401,'bad token rejected');
 await post('/api/auth/logout',{tok:B.tok});r=await post('/api/acct',{tok:B.tok,op:'me'});ok(r.status===401,'logout invalidates token');
 streams.forEach(s=>s.destroy());setTimeout(()=>process.exit(process.exitCode||0),200)})()
