process.env.TR_SAVE='0';
process.env.NO_SHUFFLE='1';
const http=require('http');
const server=require('./pkg/server.js');const GM=require('./pkg/game.js');
const PORT=3111;
const post=(p,b)=>new Promise((res)=>{const d=JSON.stringify(b);const r=http.request({port:PORT,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({status:x.statusCode,body:JSON.parse(s)}))});r.end(d)});
const get=p=>new Promise(res=>http.get({port:PORT,path:p},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({status:x.statusCode,body:s,type:x.headers['content-type']}))}));
function sse(code,pid){const msgs=[];let buf='';const req=http.get({port:PORT,path:`/api/events?code=${code}&pid=${pid}`},r=>{r.on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\n\n'))>=0){const m=buf.slice(0,i);buf=buf.slice(i+2);if(m.startsWith('data: '))msgs.push(JSON.parse(m.slice(6)))}})});return{msgs,close:()=>req.destroy()}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{
 await new Promise(r=>server.listen(PORT,r));
 ok((await get('/healthz')).body==='ok','healthz');
 const idx=await get('/');ok(idx.status===200&&/Tassie Rich/.test(idx.body)&&idx.type.includes('html'),'serves index.html');
 ok((await get('/../server.js')).status!==500,'path traversal does not crash');
 // host + join
 const h=await post('/api/create',{name:'Alice',rules:{startCash:2000,goSalary:300,maxPlayers:3,rentMult:1.5}});
 ok(h.status===200&&h.body.code.length===5,'create room '+h.body.code);
 const code=h.body.code;
 ok((await post('/api/join',{code:'ZZZZZ',name:'X'})).status===404,'bad code rejected');
 const j=await post('/api/join',{code:code.toLowerCase(),name:'<b>Bob</b>'});
 ok(j.status===200,'join with lowercase code');
 const a=sse(code,h.body.pid),b=sse(code,j.body.pid);await sleep(200);
 let v=a.msgs[a.msgs.length-1].room;
 ok(v.lobby.length===2&&v.lobby[1].name==='bBob/b','names are sanitised: '+v.lobby[1].name);
 ok(v.rules.startCash===2000&&v.rules.goSalary===300&&v.rules.rentMult===1.5&&v.rules.maxPlayers===3,'rules applied');
 ok(v.you===0&&v.host===0&&!v.dev,'host index, no dev flag for Alice');
 const act=(who,type,x)=>post('/api/act',Object.assign({code,pid:who,type},x||{}));
 ok((await act(j.body.pid,'start')).status===400,'non-host cannot start');
 ok((await act(h.body.pid,'addBot')).status===200,'host adds bot');
 ok((await act(h.body.pid,'addBot')).status===400,'room full at max players');
 ok((await post('/api/join',{code,name:'Late'})).body.spec===1,'joining a full room makes you a spectator');
 ok((await act(h.body.pid,'rules',{rules:{maxPlayers:4,startCash:1000}})).status===200,'host edits rules in lobby');
 ok((await act(h.body.pid,'start')).status===200,'host starts');
 await sleep(200);
 v=a.msgs[a.msgs.length-1].room;
 ok(v.started&&v.g.players.length===3&&v.g.players.every(p=>p.cash===1000),'game started with edited rules');
 ok((await act(j.body.pid,'roll')).status===400,"Bob cannot roll on Alice's turn");
 const n0=a.msgs.length;
 ok((await act(h.body.pid,'roll')).status===200,'Alice rolls');
 await sleep(200);
 const last=a.msgs[a.msgs.length-1];
 ok(last.events.some(e=>e.t==='roll')&&last.events.some(e=>e.t==='move'),'roll broadcast has roll+move events');
 ok(b.msgs.length>0&&b.msgs[b.msgs.length-1].room.you===1,'second client gets its own view (you=1)');
 ok((await act(h.body.pid,'dev',{op:'move',p:0,tile:5})).status===400,'dev action rejected for normal name');
 // finish Alice's turn so bots play
 let s=a.msgs[a.msgs.length-1].room.g;
 if(s.cur===0){if(s.phase==='buy')await act(h.body.pid,'pass');await act(h.body.pid,'end')}
 // developer
 a.close();b.close();
 const d=await post('/api/create',{name:'Developer_Ko'});
 const dc=d.body.code,ds=sse(dc,d.body.pid);await sleep(150);
 const da=(type,x)=>post('/api/act',Object.assign({code:dc,pid:d.body.pid,type},x||{}));
 await da('addBot');await da('start');await sleep(150);
 let dv=ds.msgs[ds.msgs.length-1].room;
 ok(dv.dev===true&&Array.isArray(dv.devInfo.cards)&&dv.devInfo.cards.length===29,'Developer_Ko gets dev flag + card list');
ok((await da('dev',{op:'move',p:0,tile:20,trigger:true})).status===200,'dev: move + trigger casino');
 await sleep(150);dv=ds.msgs[ds.msgs.length-1];
 ok(dv.events.some(e=>e.t==='warp')&&dv.room.g.phase==='gamble'&&dv.room.g.players[0].pos===20,'landing on the casino opens the gamble phase');
 ok((await da('gamble',{bet:5,pick:'red'})).status===400,'bet under $10 rejected');
 ok((await da('gamble',{bet:50,pick:'purple'})).status===400,'bad pick rejected');
 ok((await da('gamble',{bet:999999,pick:'red'})).status===400,'bet over cash rejected');
 const before=ds.msgs[ds.msgs.length-1].room.g.players[0].cash;
 ok((await da('gamble',{bet:50,pick:'hearts'})).status===200,'gamble accepted');
 await sleep(200);dv=ds.msgs[ds.msgs.length-1];
 const ge=dv.events.find(e=>e.t==='gamble');
 ok(ge&&['clubs','spades','hearts','diamonds'].includes(ge.suit)&&(ge.win===150||ge.win===-50)&&dv.room.g.players[0].cash===before+ge.win&&dv.room.g.phase===(ge.win>0&&GM.RIDE_MAX>1?'gamble':'act')&&(ge.win>0&&GM.RIDE_MAX>1?(dv.room.g.gs&&dv.room.g.gs.n===1&&dv.room.g.gs.bet===200):true),'gamble draws a card; a win can ride the whole payout when enabled, a loss ends it');
 if(ge.win>0&&GM.RIDE_MAX>1)ok((await da('skipGamble')).status===200&&true,'collect winnings ends the gamble');
 await da('dev',{op:'dice',a:3,b:4});await da('dev',{op:'turn',p:0});
 await da('roll');await sleep(150);dv=ds.msgs[ds.msgs.length-1];
 ok(dv.room.g.dice[0]===3&&dv.room.g.dice[1]===4,'forced dice used (3+4)');
 const rs=await da('dev',{op:'set',p:0,group:'all'});await sleep(200);const own=Object.keys(ds.msgs[ds.msgs.length-1].room.g.own).length;console.log('   owned tiles after give-all:',own,'status',rs.status);ok(rs.status===200&&own>=20,'dev: give all properties');
 ok((await da('dev',{op:'event',p:0,kind:'box'})).status===200,'dev: trigger mystery box');
 await sleep(150);ok(ds.msgs[ds.msgs.length-1].events.some(e=>e.t==='case'&&e.kind==='box'&&e.win.rn),'mystery box event has rarity');
 ok((await da('dev',{op:'reset'})).status===200,'dev: restart game');
 // bot turns advance on their own
 await da('dev',{op:'turn',p:1});await sleep(2500);
 dv=ds.msgs[ds.msgs.length-1].room.g;ok(dv.cur===0||dv.log.some(l=>/rolled|misses/.test(l)),'bot played its turn automatically');
 // mortgage / trade / auction
 const dz=async(t,x)=>{const r=await da(t,x);await sleep(90);return r};
 const gs=()=>ds.msgs[ds.msgs.length-1].room.g;
 await dz('dev',{op:'turn',p:0});
 await dz('dev',{op:'give',p:0,tile:1});await sleep(100);
 const c0=gs().players[0].cash;
 ok((await dz('mortgage',{i:1})).status===200&&gs().own[1].m===true&&gs().players[0].cash>c0,'mortgage pays out and flags tile');
 ok(gs().own[1].r===0,'mortgaged tile has no rent');
 ok((await dz('mortgage',{i:1})).status===400,'cannot mortgage twice');
 ok((await dz('unmortgage',{i:1})).status===200&&!gs().own[1].m,'unmortgage');
 ok((await dz('mortgage',{i:3})).status===400,"cannot mortgage someone else's/unowned tile");
 await dz('dev',{op:'give',p:1,tile:3});await sleep(100);
 ok((await dz('tradeOffer',{to:1,give:{cash:900,tiles:[]},get:{cash:0,tiles:[3]}})).status===200&&gs().trades.length===1,'trade offer created');
 ok((await dz('tradeOffer',{to:1,give:{cash:0,tiles:[3]},get:{cash:0,tiles:[]}})).status===400,'cannot offer a tile you do not own');
 await sleep(3200);
 ok(gs().own[3]&&gs().own[3].o===0&&gs().trades.length===0,'bot accepted a generous trade');
 ok((await dz('tradeOffer',{to:1,give:{cash:1,tiles:[]},get:{cash:0,tiles:[1]}})).status===400,'cannot ask for a tile the bot does not own');
 await dz('dev',{op:'give',p:-1,tile:6});await sleep(100);
 ok((await dz('dev',{op:'auction',tile:6})).status===200&&gs().auction&&gs().auction.tile===6,'dev: auction started');
 ok((await dz('roll')).status===400,'cannot roll during an auction');
 ok((await dz('bid',{amount:5})).status===400,'bid must be at least $10');
 ok((await dz('bid',{amount:20})).status===200,'human bids');
 ok((await dz('bid',{amount:30})).status===400,'cannot outbid yourself');
 await sleep(14500);
 ok(!gs().auction&&(gs().own[6]||gs().log.some(l=>/Nobody bought/.test(l))),'auction ended with a sale or no sale');
 // debt: human can't pay rent but owns something -> debt phase, then settle
 await dz('dev',{op:'give',p:-1,tile:1});await dz('dev',{op:'give',p:-1,tile:3});await dz('dev',{op:'give',p:-1,tile:5});
 await dz('dev',{op:'give',p:0,tile:5});await dz('dev',{op:'give',p:1,tile:3});
 await dz('dev',{op:'move',p:0,tile:0,trigger:false});await dz('dev',{op:'cash',p:0,mode:'set',amount:3});
 await dz('dev',{op:'turn',p:0});await dz('dev',{op:'dice',a:1,b:2});
 await dz('roll');await sleep(200);
 ok(gs().phase==='debt'&&gs().players[0].cash<0,'rent you cannot afford puts you in debt phase');
 ok((await dz('settle')).status===400,'cannot settle while short');
 ok((await dz('mortgage',{i:5})).status===200&&gs().players[0].cash>=0,'mortgage raises cash');
 ok(gs().phase==='act','debt settles automatically once back at $0');
 ok((await dz('end')).status===200,'end turn after debt');
 // even build rule
 await dz('dev',{op:'turn',p:0});await dz('dev',{op:'set',p:0,group:'br'});await dz('dev',{op:'cash',p:0,mode:'set',amount:5000});
 ok((await dz('build',{i:1})).status===200,'build first house on Zeehan');
 ok((await dz('build',{i:1})).status===400,'even build: cannot add a second house before the other tile has one');
 ok((await dz('build',{i:3})).status===200,'build on the other tile');
 ok((await dz('build',{i:1})).status===200,'second house now allowed');
 ok((await dz('sellHouse',{i:3})).status===400,'even sell: must sell from the tile with most houses');
 ok((await dz('sellHouse',{i:1})).status===200,'sell from the tallest tile');
 // parks and wildlife nature card
 await dz('dev',{op:'turn',p:0});
 ok((await dz('dev',{op:'event',p:0,kind:'nature'})).status===200&&ds.msgs[ds.msgs.length-1].events.some(e=>e.t==='card'&&e.deck==='nature'),'Parks and Wildlife draws a nature card');
 // official rent table
 ok(GM.rent({own:{39:{o:0,l:5}},dice:[1,1],rules:{rentMult:1,fullSetDouble:true}},39)===2000&&GM.rent({own:{1:{o:0,l:0}},dice:[1,1],rules:{rentMult:1,fullSetDouble:false}},1)===2&&GM.bcost(39)===200&&GM.bcost(1)===50,'official rent table: Hobart hotel $2000, Zeehan base $2, house costs by colour');
 // reconnect + leave
 ds.close();await sleep(100);const ds2=sse(dc,d.body.pid);await sleep(150);ok(ds2.msgs.length>0&&ds2.msgs[0].room.started,'reconnect restores the game state');
 ok((await post('/api/act',{code:dc,pid:'nope',type:'roll'})).status===404,'bad pid rejected');
 await da('leave');await sleep(100);ok((await post('/api/join',{code:dc,name:'x'})).status===404,'room is removed once the last human leaves');
 ds2.close();process.exit(process.exitCode||0)
})().catch(e=>{console.error('CRASH',e);process.exit(1)});
