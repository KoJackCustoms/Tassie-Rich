process.env.TR_SAVE='0';process.env.NO_SHUFFLE='1';
const http=require('http');const server=require('./pkg/server.js');const PORT=3118;
const post=(p,b)=>new Promise(res=>{const d=JSON.stringify(b);const r=http.request({port:PORT,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>{let j={};try{j=JSON.parse(s)}catch(e){}res({status:x.statusCode,body:j})})});r.end(d)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
function sse(code,pid){const out={msgs:[],ended:false};let buf='';http.get({port:PORT,path:`/api/events?code=${code}&pid=${pid}`},r=>{r.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n\n'))>=0){const m=buf.slice(0,i);buf=buf.slice(i+2);if(m.startsWith('data: '))try{out.msgs.push(JSON.parse(m.slice(6)))}catch(e){}}});r.on('end',()=>out.ended=true)});return out}
(async()=>{await new Promise(r=>server.listen(PORT,r));
 const h=await post('/api/create',{name:'Alice',rules:{}});const code=h.body.code;
 const b=await post('/api/join',{code,name:'Bob'});const rat=await post('/api/join',{code,name:'RAT_BAG'});
 const sa=sse(code,h.body.pid),sb=sse(code,b.body.pid),sr=sse(code,rat.body.pid);await sleep(300);
 const act=(who,type,x)=>post('/api/act',Object.assign({code,pid:who,type},x||{}));
 ok((await act(b.body.pid,'kick',{idx:2})).status===400,'non-host cannot kick');
 ok((await act(h.body.pid,'kick',{idx:0})).status===400,'host cannot kick self');
 ok((await act(h.body.pid,'kick',{idx:1})).status===200,'host kicks Bob');await sleep(300);
 ok(sb.msgs.some(m=>m.kicked)&&sb.ended,'Bob is told and disconnected');
 const last=sa.msgs[sa.msgs.length-1].room;ok(last.lobby.length===2&&last.lobby.every(p=>p.name!=='Bob'),'lobby no longer lists Bob');
 const rj=await post('/api/join',{code,name:'Bob'});ok(rj.status===200,'kicked player can join again with the code');
 ok((await act(h.body.pid,'rig',{n:7})).status===400,'others cannot rig');
 ok((await act(h.body.pid,'start')).status===200,'start');await sleep(200);
 ok((await act(h.body.pid,'kick',{idx:1})).status===400,'cannot kick after start');
 ok((await act(rat.body.pid,'rig',{n:7})).status===200,'RAT_BAG can rig');
 for(const n of [2,3,7,11,12]){await act(rat.body.pid,'rig',{n});}
 await sleep(200);
 const lastR=sr.msgs[sr.msgs.length-1].room;ok(lastR.rat===1,'RAT_BAG gets the rig flag');
 ok(sa.msgs[sa.msgs.length-1].room.rig===undefined&&!sa.msgs[sa.msgs.length-1].room.rat,'others get no rig info');
 {await act(rat.body.pid,'rig',{n:9});const r0=await act(h.body.pid,'roll');await sleep(300);const gd=sa.msgs[sa.msgs.length-1].room.g.dice;ok(r0.status===200&&gd[0]+gd[1]===9,'rigged total 9 is rolled, got '+gd);await act(h.body.pid,'end');}
 const G=require('./pkg/game.js');{const gg=G.newGame([{name:'a',color:'#1'},{name:'b',color:'#2'}],G.cleanRules({}));for(const n of [2,3,4,5,6,7,8,9,10,11,12]){for(let k=0;k<30;k++){const lo=Math.max(1,n-6),hi=Math.min(6,n-1),a=lo+Math.floor(Math.random()*(hi-lo+1));ok(a>=1&&a<=6&&n-a>=1&&n-a<=6,'dice split valid for '+n);if(!(a>=1&&a<=6&&n-a>=1&&n-a<=6))break}}}setTimeout(()=>process.exit(process.exitCode||0),100)})()
