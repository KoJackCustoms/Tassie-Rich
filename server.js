'use strict';
// PropertyLord online server. No dependencies: plain HTTP + Server-Sent Events.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const G=require('./game.js');
const Accounts=require('./accounts.js');
const DEV_NAME=process.env.DEV_NAME||'Developer_Ko',RAT_NAME='RAT_BAG';
const PORT=process.env.PORT||3000,PUB=path.join(__dirname,'public');
const NICON=18,rooms=new Map();
const ACC=Accounts({crypto,fs,path,env:process.env,dir:process.env.DATA_DIR||path.join(__dirname,'data'),saveOn:process.env.TR_SAVE!=='0'&&typeof fs.mkdirSync==='function'&&typeof fs.renameSync==='function',reserved:[process.env.DEV_NAME||'Developer_Ko','RAT_BAG'],
 roomOf:uid=>{for(const r of rooms.values())if(r.players.some(p=>p.uid===uid))return{code:r.code};return null},roomInfo:c=>{const r=rooms.get(c);return r?{started:r.started}:null}});
const ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'};
const newCode=()=>{for(;;){let c='';for(let i=0;i<5;i++)c+=ALPHA[crypto.randomInt(ALPHA.length)];if(!rooms.has(c))return c}};
const newPid=()=>crypto.randomBytes(12).toString('hex');
const clean=s=>String(s||'').replace(/[<>&"'`]/g,'').trim().slice(0,16);
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
const isConn=(room,p)=>p.bot||room.clients.some(c=>c.pid===(p.px||p.pid));
const ownerIdx=(room,p)=>p.px?room.players.findIndex(q=>q.pid===p.px):-1;
function fixPx(room){const c=teamCfg(room);for(const p of room.players.slice()){if(!p.px)continue;const ow=room.players.find(q=>q.pid===p.px);if(!ow||!c){room.players.splice(room.players.indexOf(p),1);continue}if(p.team===ow.team)continue;const q=room.players.find(z=>z!==ow&&z!==p&&!z.px&&z.team===ow.team&&!room.players.some(y=>y.px===z.pid));if(q){q.team=p.team}p.team=ow.team}}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>{d+=c;if(d.length>20000){req.destroy()}});req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch(e){r({})}})})}
const specsOf=room=>room.specs||(room.specs=[]);
function uniqueName(room,n){let b=n||'Player',x=b,k=2;const used=y=>room.players.some(p=>p.name.toLowerCase()===y.toLowerCase())||specsOf(room).some(p=>p.name.toLowerCase()===y.toLowerCase());while(used(x))x=b.slice(0,13)+' '+k++;return x}
function addSpec(room,name,uid){const sp={pid:newPid(),uid:uid||null,name:uniqueName(room,name),icon:Math.floor(Math.random()*NICON),seen:Date.now()};specsOf(room).push(sp);return sp}
const specConn=(room,s)=>room.clients.some(c=>c.pid===s.pid);
function postChat(room,who,isSpec,text,pid){const m=String(text||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,200);if(!m)return 'Type a message first.';
 const now=Date.now(),ca=room.chatAt||(room.chatAt={});if(ca[pid]&&now-ca[pid]<700)return 'Slow down a little.';ca[pid]=now;
 const ch=room.chat||(room.chat=[]);ch.push({n:who.name,c:isSpec?'#64748b':who.color,s:isSpec?1:0,m,t:now});if(ch.length>100)ch.splice(0,ch.length-100);room.last=now;return null}
function addPlayer(room,name,bot,uid){const p={uid:uid||null,pid:bot?null:newPid(),name:uniqueName(room,name),color:G.COLORS.find(c=>!room.players.some(p=>p.color===c)),icon:(()=>{const fr=Array.from({length:NICON},(_,i)=>i).filter(i=>!room.players.some(q=>q.icon===i));const a=fr.length?fr:Array.from({length:NICON},(_,i)=>i);return a[Math.floor(Math.random()*a.length)]})(),bot:!!bot,afk:false,dev:!bot&&name===DEV_NAME,rat:!bot&&name===RAT_NAME,team:-1};room.players.push(p);placeTeam(room,p);return p}
function teamCfg(room){return G.TEAMCFG[room.rules.teams]||null}
function placeTeam(room,p){const c=teamCfg(room);if(!c){p.team=-1;return}const n=Array.from({length:c[0]},(_,k)=>room.players.filter(q=>q!==p&&q.team===k).length);let b=-1;n.forEach((v,k)=>{if(v<c[1]&&(b<0||v<n[b]))b=k});p.team=b}
function assignTeams(room,force){assignTeams0(room,force);fixPx(room)}
function assignTeams0(room,force){const c=teamCfg(room);if(!c){room.players.forEach(p=>p.team=-1);return}if(force)room.players.forEach((p,i)=>p.team=i%c[0]);else{const seen={};room.players.forEach(p=>{if(p.team>=0&&p.team<c[0]&&(seen[p.team]=(seen[p.team]||0)+1)<=c[1])return;p.team=-1});room.players.forEach(p=>{if(p.team<0)placeTeam(room,p)})}}
const FUNNY=['The Bin Chickens','Rego Rebels','Smoko Legends','Roundabout Rookies','Snag Squad','Goon Bag Gang','Sunday Drivers','Cane Toad Cartel','Dunny Roll Dynasty','Esky Warriors','Servo Sandwiches','Thong Throwers'];
function teamMembers(room,k){return room.players.filter(p=>p.team===k)}
function syncTeamCols(room){const c=teamCfg(room);
 if(!c){const seen=new Set();room.players.forEach(p=>{if(seen.has(p.color))p.color=G.COLORS.find(x=>!seen.has(x))||p.color;seen.add(p.color);p.cap=false});return}
 const used=new Set();for(let k=0;k<c[0];k++){const m=teamMembers(room,k);m.forEach(p=>{p.cap=false});if(!m.length)continue;const cap=m.find(p=>!p.bot&&!p.px);if(cap)cap.cap=true;const lead=cap||m[0];let col=lead.color;if(used.has(col))col=G.COLORS.find(x=>!used.has(x))||col;used.add(col);m.forEach(p=>{p.color=col})}}
function cleanTeamName(n){return String(n==null?'':n).replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,20)}
function nameErr(room,k,nm){if(nm.length<2)return 'Team names need at least 2 characters.';if((room.tn||[]).some((x,i)=>i!==k&&x&&x.toLowerCase()===nm.toLowerCase()))return 'Another team already has that name.';return null}
function autoNameBots(room){const c=teamCfg(room);if(!c)return;room.tn=room.tn||[];const pool=FUNNY.filter(x=>!room.tn.includes(x));for(let k=0;k<c[0];k++){if(room.tn[k])continue;if(!teamMembers(room,k).some(p=>!p.bot)){room.tn[k]=pool.splice(Math.floor(Math.random()*pool.length),1)[0]||('Team '+(k+1))}}}
function namesDone(room){const c=teamCfg(room);if(!c)return true;for(let k=0;k<c[0];k++)if(!(room.tn||[])[k])return false;return true}
function finishNaming(room){if(!room.nm)return;clearTimeout(room.nmT);room.nm=false;room.holdUntil=process.env.NO_SHUFFLE?0:Date.now()+8000;if(room.g)room.g.tnames=room.tn}
function startNaming(room){room.nm=true;autoNameBots(room);if(namesDone(room)){room.nm=false;return}clearTimeout(room.nmT);room.nmT=setTimeout(()=>{if(!room.nm)return;const c=teamCfg(room);const pool=FUNNY.filter(x=>!room.tn.includes(x));for(let k=0;k<c[0];k++)if(!room.tn[k])room.tn[k]=pool.splice(0,1)[0]||('Team '+(k+1));finishNaming(room);broadcast(room);ensureTurn(room)},75000)}
function setTeamColour(room,p,col){const c=teamCfg(room);if(!c)return 'Not a team game.';if(!G.COLORS.includes(col))return 'Pick one of the colours.';if(!p.cap)return 'Your team captain picks the team colour.';
 if(room.players.some(q=>q.team!==p.team&&q.color===col))return 'Another team already has that colour.';room.players.forEach((q,i)=>{if(q.team===p.team){q.color=col;if(room.g&&room.g.players[i])room.g.players[i].color=col}});return null}
function viewG(room,vi){const g=room.g;if(!g)return null;const vis=t=>t.stage!=='prep'||(vi>=0&&!!g.players[vi]&&G.TO(g,vi)===G.TO(g,t.from));
 const own={};for(const i of Object.keys(g.own))own[i]={o:g.own[i].o,l:g.own[i].l,m:!!g.own[i].m,r:G.rent(g,+i)};
 return{rules:g.rules,players:g.players.map((p,i)=>({px:room.players[i].px?ownerIdx(room,room.players[i]):-1,tm:g.nt?p.team:undefined,cap:g.nt?!!room.players[i].cap:undefined,name:p.name,color:p.color,icon:room.players[i].icon,bot:room.players[i].bot,connected:isConn(room,room.players[i]),cash:p.cash,pos:p.pos,jail:p.jail,jt:p.jt||0,jf:p.jf||0,out:p.out,debt:!!p.debt})),
  own,cur:g.cur,bal:g.bal||null,dice:g.dice,phase:g.phase,pending:g.pending,log:g.log,over:g.over,winner:g.winner,wt:g.winTeam,wx:g.wx&&g.wx.k&&G.WX[g.wx.k]?{k:g.wx.k,n:G.WX[g.wx.k].n,d:G.WX[g.wx.k].d}:null,st:g.over&&g.st?g.st:{nw:(g.st&&g.st.nw)||[]},bt:(g.st&&g.st.bt)||{},gs:g.phase==='gamble'&&g.gs?{n:g.gs.n,bet:g.gs.bet}:null,
  auction:g.auction?{tile:g.auction.tile,bid:g.auction.bid,lead:g.auction.lead,left:Math.max(0,g.auction.ends-Date.now())}:null,ch:g.ch||[],tn:g.tn||0,trades:g.trades.filter(vis),th:Object.values(g.th||{}).filter(vis),dbl:g.dbl||0,ff:g.ff?Math.max(1,Math.round(G.ffFrac(g)*100)):0,
  dr:Object.entries(room.drafts||{}).filter(([k,v])=>v&&Date.now()-v.t<25000).map(([k,v])=>({from:+k,to:v.to,age:Date.now()-v.t})),
  gd:g.phase==='gamble'&&room.gd&&room.gd.p===g.cur?{bet:room.gd.bet}:null}}
function view(room,me){const idx0=room.players.findIndex(p=>p.pid===me);let idx=idx0;if(idx0>=0&&room.g&&room.started&&!room.g.over){const cs=room.players[room.g.cur];if(cs&&cs.px&&cs.px===room.players[idx0].pid)idx=room.g.cur}const dev=idx0>=0&&!!room.players[idx0].dev,isSpec=idx<0&&specsOf(room).some(x=>x.pid===me);
 const v={code:room.code,started:room.started,host:room.players.findIndex(p=>p.pid===room.hostPid),you:idx,
 tn:room.tn||[],nm:!!room.nm,rules:room.rules,lobby:room.players.map(p=>({px:p.px?ownerIdx(room,p):-1,tm:teamCfg(room)?p.team:undefined,cap:!!p.cap,name:p.name,color:p.color,icon:p.icon,bot:p.bot,connected:isConn(room,p)})),spec:isSpec||undefined,specs:specsOf(room).filter(x=>specConn(room,x)).map(x=>({name:x.name,icon:x.icon})),chat:(room.chat||[]).slice(-80),g:viewG(room,idx),rs:room.rs&&room.started&&room.g&&!room.g.over?{by:room.rs.by,yes:room.rs.yes,no:room.rs.no,need:room.rs.need,exp:room.rs.exp}:null,dev};
 if(idx>=0&&room.players[idx].rat){v.rat=1;const f=room.g&&room.g.force;v.rig=f?f[0]+f[1]:0}
 if(dev)v.devInfo={cards:G.CARDS.map(c=>c[0])};return v}
function recordGame(room){const g=room.g;if(!g||!g.over||room.rec)return;room.rec=1;const n=g.players.length;if(n<2)return;
 for(let i=0;i<n;i++){const p=room.players[i];if(!p||!p.uid||p.bot)continue;
  let nw=0;try{nw=g.players[i].out?0:G.netWorth(g,i)}catch(e){}
  ACC.record(p.uid,{won:g.winTeam!=null?g.players[i].team===g.winTeam:g.winner!=null&&g.players[i].name===g.winner,nw,n,map:g.rules&&g.rules.map,who:g.winner||''})}}
function touchRoom(room){for(const p of room.players)if(p.uid)ACC.touch(p.uid)}
function broadcast(room,events,xtra){if(!room.started)syncTeamCols(room);if(room.g){G.useTheme(room.g);G.autoSettle(room.g);G.chkSets(room.g)}if(room.g&&room.g.over&&!room.rec)recordGame(room);scheduleSave(room);for(const c of room.clients.slice()){try{if(c.res.destroyed||c.res.writableEnded)throw 0;c.res.write('data: '+JSON.stringify(Object.assign({room:view(room,c.pid),events:events||[]},xtra||{}))+'\n\n')}catch(e){dropClient(room,c)}}}
function dropClient(room,c){room.clients=room.clients.filter(x=>x!==c);try{c.res.destroy()}catch(e){}}
function auctionTick(room){const g=room.g;if(!g||!g.auction)return;G.useTheme(g);
 const now=Date.now();let ch=false;
 if(G.auctionSettle(g,now))ch=true;else if(G.botAuction(g,now))ch=true;
 if(ch)broadcast(room);ensureTurn(room)}
function botTrade(room,id){setTimeout(()=>{const g=room.g;if(!g||g.over||!rooms.has(room.code))return;G.useTheme(g);let t=g.trades.find(x=>x.id===id);if(!t||t.stage!=='open')return;
 for(const k of G.tmem(g,t.to)){if(!g.players[k].bot)continue;t=g.trades.find(x=>x.id===id);if(!t)break;if((t.acc||[]).includes(k))continue;const r=G.botTradeReply(g,t,k);if(!r)continue;if(r==='accept'){if(G.tradeAccept(g,k,id))G.tradeDecline(g,k,id)}else{G.tradeDecline(g,k,id);break}}
 broadcast(room);ensureTurn(room)},2500)}
function ensureTurn(room,extra){clearTimeout(room.timer);const g=room.g;if(!room.started||!g||g.over||room.nm)return;
 if(g.auction){room.timer=setTimeout(()=>auctionTick(room),600+(extra||0));return}
 const idx=g.cur,pl=room.players[idx];if(!(pl.bot||!isConn(room,pl)||g.ff))return;
 room.timer=setTimeout(()=>autoTurn(room,idx),(g.ff?40:(pl.bot||pl.afk)?1100:15000)+(extra||0)+Math.max(0,(room.holdUntil||0)-Date.now()))}
function ffHumans(room){return room.clients.filter(c=>room.players.some(p=>p.pid&&p.pid===c.pid)).map(c=>c.pid)}
function ffNext(room){clearTimeout(room.ffT);const hs=ffHumans(room);if(!hs.length){room.ffT=0;return ensureTurn(room,350)}
 const go=()=>{clearTimeout(room.ffT);room.ffT=0;room.ffGo=null;ensureTurn(room,0)};room.ffGo=go;room.ffT=setTimeout(go,4500)}
function ffAck(room,pid,sq){room.ffAck=room.ffAck||{};room.ffAck[pid]=Math.max(room.ffAck[pid]||0,sq);if(!room.ffT||!room.ffGo)return;const hs=ffHumans(room);if(hs.every(x=>(room.ffAck[x]||0)>=(room.ffSeq||0))){const go=room.ffGo;room.ffGo=null;clearTimeout(room.ffT);room.ffT=setTimeout(go,160)}}
function autoTurn(room,idx){const g=room.g;if(!g||g.over||g.cur!==idx)return;G.useTheme(g);const pl=room.players[idx];if(!(pl.bot||!isConn(room,pl)||g.ff))return;
 const ffw=!!g.ff;if(!pl.bot&&!ffw)pl.afk=true;let ev=[];G.autoPlay(g,ev);room.last=Date.now();if(ffw){ev=ev.filter(e=>e.t==='move');if(g.ff){room.ffSeq=(room.ffSeq||0)+1;room.ffAck={};broadcast(room,ev,{ffs:room.ffSeq});ffNext(room)}else{broadcast(room,ev);ensureTurn(room,1100)}}else{broadcast(room,ev);ensureTurn(room,G.animMs(ev))}}
function removeRoom(room){clearTimeout(room.timer);const us=room.players.map(p=>p.uid).filter(Boolean);setTimeout(()=>us.forEach(u=>ACC.touch(u)),0);for(const c of room.clients){try{c.res.end()}catch(e){}}rooms.delete(room.code);try{clearTimeout(saveT.get(room.code));saveT.delete(room.code)}catch(e){}if(saveOk)try{fs.unlinkSync(saveFile(room.code))}catch(e){}}
async function create(req,res){const b=await body(req);let ac=null;if(b.tok){ac=ACC.byTok(b.tok);if(!ac)return send(res,401,{error:'Please sign in again.',auth:1})}const name=ac?ac.name:clean(b.name);if(!name)return send(res,400,{error:'Enter a name first.'});
 if(rooms.size>=500)return send(res,503,{error:'The server is full. Try again later.'});
 const room={code:newCode(),tn:[],players:[],specs:[],chat:[],hostPid:null,rules:G.cleanRules(b.rules),started:false,g:null,clients:[],timer:null,last:Date.now()};
 const p=addPlayer(room,name,false,ac&&ac.id);room.hostPid=p.pid;rooms.set(room.code,room);send(res,200,{code:room.code,pid:p.pid});if(ac)ACC.touch(ac.id)}
function joinSpec(room,res,name,ac){if(specsOf(room).length>=20)return send(res,400,{error:'That game has too many spectators.'});const sp=addSpec(room,name,ac&&ac.id);room.last=Date.now();send(res,200,{code:room.code,pid:sp.pid,spec:1});broadcast(room)}
async function join(req,res){const b=await body(req);let ac=null;if(b.tok){ac=ACC.byTok(b.tok);if(!ac)return send(res,401,{error:'Please sign in again.',auth:1})}const name=ac?ac.name:clean(b.name),room=rooms.get(String(b.code||'').trim().toUpperCase());
 if(!name)return send(res,400,{error:'Enter a name first.'});
 if(!room)return send(res,404,{error:'No game with that code.'});
 if(ac){const es=specsOf(room).find(x=>x.uid===ac.id);if(es){if(specConn(room,es))return send(res,400,{error:'You are already in that game on another tab.'});es.seen=Date.now();send(res,200,{code:room.code,pid:es.pid,rejoin:1,spec:1});return broadcast(room)}}
 if(ac){const ex=room.players.find(p=>p.uid===ac.id&&!p.bot);if(ex){if(isConn(room,ex))return send(res,400,{error:'You are already in that game on another tab.'});room.last=Date.now();send(res,200,{code:room.code,pid:ex.pid,rejoin:1});return broadcast(room)}}
 if(room.started){const rp=room.players.find(p=>!p.bot&&p.name.toLowerCase()===name.toLowerCase()&&!isConn(room,p));
  if(rp){room.last=Date.now();send(res,200,{code:room.code,pid:rp.pid,rejoin:1});return broadcast(room)}
  return joinSpec(room,res,name,ac)}
 if(room.players.length>=room.rules.maxPlayers)return joinSpec(room,res,name,ac);
 const p=addPlayer(room,name,false,ac&&ac.id);room.last=Date.now();send(res,200,{code:room.code,pid:p.pid});broadcast(room);if(ac)touchRoom(room)}
function doRestart(room){clearTimeout(room.timer);clearTimeout(room.rsT);room.rs=null;room.players=room.players.filter(p=>!p.left&&(p.bot||isConn(room,p)));room.started=false;room.nm=false;clearTimeout(room.nmT);room.g=null;room.rec=0;room.players.forEach(p=>p.afk=false)}
function rsClear(room){clearTimeout(room.rsT);room.rs=null}
function specAct(room,sp,b,res){const err=m=>send(res,400,{error:m});sp.seen=Date.now();
 if(b.type==='chat'){const e=postChat(room,sp,true,b.text,sp.pid);if(e)return err(e);broadcast(room);return send(res,200,{ok:1})}
 if(b.type==='sit'){if(room.started)return err('Wait for the next game to take a seat.');if(room.players.length>=room.rules.maxPlayers)return err('The game is full.');
  room.specs=specsOf(room).filter(x=>x!==sp);const p=addPlayer(room,sp.name,false,sp.uid);p.pid=sp.pid;room.last=Date.now();broadcast(room);if(sp.uid)touchRoom(room);return send(res,200,{ok:1})}
 if(b.type==='leave'){room.specs=specsOf(room).filter(x=>x!==sp);for(const c of room.clients.filter(x=>x.pid===sp.pid)){try{c.res.end()}catch(e){}}room.clients=room.clients.filter(x=>x.pid!==sp.pid);broadcast(room);return send(res,200,{ok:1})}
 return err('Spectators can only chat.')}
async function actH(req,res){const b=await body(req),room=rooms.get(String(b.code||'').toUpperCase());
 let me=room?room.players.findIndex(p=>p.pid&&p.pid===b.pid):-1;
 if(room&&me<0&&b.pid){const sp=specsOf(room).find(x=>x.pid===b.pid);if(sp)return specAct(room,sp,b,res)}
 if(!room||me<0)return send(res,404,{error:'That game is no longer available.'});
 room.last=Date.now();const g=room.g;G.useTheme(g||{rules:room.rules});const isHost=room.players[me].pid===room.hostPid,err=m=>send(res,400,{error:m});
 if(g&&!g.over&&room.started){const cs=room.players[g.cur];if(cs&&cs.px&&cs.px===room.players[me].pid&&['roll','buy','pass','end','jailRoll','jailPay','jailFree','spin','gamble','skipGamble','settle','bankrupt','hold','build','mortgage','unmortgage','sellHouse'].includes(b.type))me=g.cur}
 if(room.nm&&!['teamname','teamcolor','chat','hold','sit','leave','restartReq','restartVote','restartCancel'].includes(b.type))return err('Waiting for team names.');
 if(g&&g.ff&&!g.over&&['roll','buy','pass','build','spin','gamble','skipGamble','end','jailRoll','jailPay','jailFree','mortgage','unmortgage','sellHouse','settle','bankrupt','bid','tradeOffer','tradeApprove','tradeAmend','tradeAccept','tradeDecline','bail'].includes(b.type))return err('Fast start is running. Hang tight.');
  switch(b.type){
  case 'rules':{if(!isHost||room.started)return err('Only the host can change rules.');const r=G.cleanRules(b.rules);if(G.TEAMCFG[r.teams]){if(room.players.length>r.maxPlayers)return err('That team size only fits '+r.maxPlayers+' players. Remove some first.')}else r.maxPlayers=Math.max(r.maxPlayers,room.players.length);const was=room.rules.teams,wc=G.TEAMCFG[was];room.rules=r;assignTeams(room,was!==r.teams&&!!G.TEAMCFG[r.teams]);break}
  case 'theme':{if(!isHost||!room.started||!g||g.over)return err('Only the host can change the theme during a game.');const k=b.theme==='bne'?'bne':'tassie';if(g.rules.theme===k)break;g.rules.theme=k;room.rules.theme=k;G.log(g,'The host switched the board to '+(k==='bne'?'Brisbane':'Tassie Rich')+'.');break}
  case 'team':{if(room.started||!teamCfg(room))return err('Not now.');const c=teamCfg(room),ti=b.idx!==undefined?+b.idx:me,tp=room.players[ti];if(!tp||(ti!==me&&!isHost))return err('Only the host can move other players.');if(tp.px)return err('A second seat moves with its player.');const t=Math.trunc(+b.t);if(!(t>=0&&t<c[0]))return err('Pick a team.');tp.team=t;room.players.forEach(q=>{if(q.px===tp.pid)q.team=t});syncTeamCols(room);break}
  case 'autoteam':{if(!isHost||room.started||!teamCfg(room))return err('Not now.');assignTeams(room,true);syncTeamCols(room);break}
  case 'teamname':{const c=teamCfg(room);if(!c||!(!room.started||room.nm))return err('Not now.');const k=Math.trunc(+b.t);if(!(k>=0&&k<c[0]))return err('Pick a team.');const me2=room.players[me],cap=teamMembers(room,k).find(p=>p.cap);if(!(cap===me2||(!cap&&isHost)))return err('Only the team captain can name the team.');const nm=cleanTeamName(b.name),e=nameErr(room,k,nm);if(e)return err(e);room.tn=room.tn||[];room.tn[k]=nm;if(room.nm&&namesDone(room)){finishNaming(room);broadcast(room);ensureTurn(room);return send(res,200,{ok:1})}break}
  case 'teamcolor':{if(!teamCfg(room)||!(!room.started||room.nm))return err('Not now.');const e=setTeamColour(room,room.players[me],b.color);if(e)return err(e);break}
  case 'bail':{if(!g)return err('Not now.');const e=G.doBail(g,me,Math.trunc(+b.to));if(e)return err(e);break}
  case 'ffAck':{ffAck(room,b.pid,+b.s||0);return send(res,200,{ok:1})}
  case 'hold':{if(g&&!g.over&&g.cur===me)ensureTurn(room);return send(res,200,{ok:1})}
  case 'setLook':{if(room.started)return err('The game has already started.');const p=room.players[me];
   if(b.icon!==undefined){const ic=Math.trunc(+b.icon);if(!(ic>=0&&ic<NICON))return err('Pick one of the icons.');if(room.players.some((q,i)=>i!==me&&q.icon===ic))return err('Someone already has that icon.');p.icon=ic}
   if(b.color!==undefined){if(teamCfg(room)){const e=setTeamColour(room,p,b.color);if(e)return err(e);break}if(!G.COLORS.includes(b.color))return err('Pick one of the colours.');if(room.players.some((q,i)=>i!==me&&q.color===b.color))return err('Someone already has that colour.');p.color=b.color}break}
  case 'addBot':{if(!isHost||room.started)return err('Not now.');if(room.players.length>=room.rules.maxPlayers)return err('The game is full.');
   const nm=G.BOT_NAMES.find(n=>!room.players.some(p=>p.name===n))||'Bot';addPlayer(room,nm,true);break}
  case 'addSeat':{if(room.started||!teamCfg(room))return err('Second seats only work in team games, before the game starts.');const ow=room.players[b.idx!==undefined&&isHost?+b.idx:me];if(!ow||ow.bot||ow.px)return err('Not available.');if(room.players.some(p=>p.px===ow.pid))return err('That player already has a second seat.');if(room.players.length>=room.rules.maxPlayers)return err('The game is full.');
   if(teamMembers(room,ow.team).length>=teamCfg(room)[1])return err('That team is full. Move to a team with a free spot first.');const sp=addPlayer(room,ow.name+' II',false);sp.px=ow.pid;sp.team=ow.team;syncTeamCols(room);break}
  case 'removeSeat':{if(room.started)return err('Not now.');const k=+b.idx,sp=room.players[k];if(!sp||!sp.px)return err('Not a second seat.');const ow=room.players.find(q=>q.pid===sp.px);if(!(isHost||ow===room.players[me]))return err('Not allowed.');room.players.splice(k,1);syncTeamCols(room);break}
  case 'kick':{if(!isHost||room.started)return err('Not now.');const k=+b.idx,t=room.players[k];if(!t||t.bot||k===me)return err('You cannot kick that player.');
   room.players.splice(k,1);room.players=room.players.filter(q=>q.px!==t.pid);syncTeamCols(room);if(t.uid)ACC.touch(t.uid);for(const c of room.clients.filter(x=>x.pid===t.pid)){try{c.res.write('data: '+JSON.stringify({kicked:1})+'\n\n');c.res.end()}catch(e){}}room.clients=room.clients.filter(x=>x.pid!==t.pid);break}
  case 'rig':{const q=room.players[me];if(!q||!q.rat||!g||g.over)return err('Not allowed.');const n=Math.trunc(+b.n);
   if(!n){g.force=null;return send(res,200,{ok:1})}if(!(n>=2&&n<=12))return err('2 to 12.');const lo=Math.max(1,n-6),hi=Math.min(6,n-1),a=lo+Math.floor(Math.random()*(hi-lo+1));g.force=[a,n-a];return send(res,200,{ok:1})}
  case 'removeBot':{if(!isHost||room.started)return err('Not now.');const p=room.players[+b.idx];if(!p||!p.bot)return err('Not a bot.');room.players.splice(+b.idx,1);break}
  case 'start':{if(!isHost||room.started)return err('Not now.');if(room.players.length<2)return err('You need at least 2 players.');
   const tc=teamCfg(room);room.tn=room.tn||[];let startNm=false;
   const sh=a=>{for(let i=a.length-1;i>0&&!process.env.NO_SHUFFLE;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
   if(tc){
    if(room.rules.teamPick==='random'){if(room.players.length!==tc[0]*tc[1])return err('Random teams need exactly '+tc[0]*tc[1]+' players. Add or remove players first.');
     sh(room.players.slice()).forEach((p,i)=>{p.team=i%tc[0]});fixPx(room);room.tn=[];syncTeamCols(room);startNm=true}
    else{const cnt=Array.from({length:tc[0]},(_,k)=>teamMembers(room,k).length),bad=cnt.map((n,k)=>n!==tc[1]?'Team '+(k+1)+' has '+n+' (needs '+tc[1]+')':null).filter(Boolean);if(bad.length)return err('Teams must be even before the game can start: '+bad.join(', ')+'.');
     autoNameBots(room);const un=[];for(let k=0;k<tc[0];k++)if(!room.tn[k])un.push('Team '+(k+1));if(un.length)return err('Name your teams first: '+un.join(', ')+'.')}
    const ts=sh(Array.from({length:tc[0]},(_,k)=>sh(room.players.filter(q=>q.team===k))));if(!process.env.NO_SHUFFLE)sh(ts);const o=[];for(let r=0;r<tc[1];r++)for(const t of ts)o.push(t[r]);room.players.length=0;o.forEach(x=>room.players.push(x))}
   else for(let i=room.players.length-1;i>0&&!process.env.NO_SHUFFLE;i--){const j=Math.floor(Math.random()*(i+1));[room.players[i],room.players[j]]=[room.players[j],room.players[i]]}
   room.started=true;room.g=G.newGame(room.players,room.rules);room.g.tnames=room.tn;room.nm=false;room.holdUntil=process.env.NO_SHUFFLE?0:Date.now()+8000;room.players.forEach(p=>p.afk=false);
   if(startNm){startNaming(room);if(room.nm)room.holdUntil=0}break}
  case 'rematch':{if(!isHost||!room.started||!room.g.over)return err('Not now.');clearTimeout(room.timer);room.nm=false;
   room.players=room.players.filter(p=>!p.left&&(p.bot||isConn(room,p)));
   room.started=false;room.g=null;room.rec=0;room.players.forEach(p=>p.afk=false);break}
  case 'boxSkip':{if(!g||g.over)return err('Not now.');broadcast(room,[{t:'boxskip'}]);return send(res,200,{ok:1})}
  case 'chat':{const e=postChat(room,room.players[me],false,b.text,b.pid);if(e)return err(e);room.last=Date.now();broadcast(room);return send(res,200,{ok:1})}
  case 'restartReq':{if(!isHost||!room.started||!g||g.over)return err('Not now.');if(room.rs)return err('A restart vote is already open.');
   const need=room.players.map((p,i)=>i).filter(i=>i!==me&&!room.players[i].bot&&!room.players[i].left&&isConn(room,room.players[i]));
   if(!need.length){doRestart(room);break}
   room.rs={by:me,yes:[me],no:[],need,exp:Date.now()+30000};clearTimeout(room.rsT);room.rsT=setTimeout(()=>{if(room.rs&&room.g){room.rs=null;G.log(room.g,'The restart vote timed out.');broadcast(room)}},30000);G.log(g,room.players[me].name+' asked to restart the game.');break}
  case 'restartVote':{const rs=room.rs;if(!rs||!rs.need.includes(me)||rs.yes.includes(me)||rs.no.includes(me))return err('Nothing to vote on.');
   if(b.ok){rs.yes.push(me);if(rs.need.every(i=>rs.yes.includes(i))){doRestart(room);break}}else{rs.no.push(me);rsClear(room);if(g)G.log(g,room.players[me].name+' declined the restart.')}break}
  case 'restartCancel':{if(!isHost||!room.rs)return err('Not now.');rsClear(room);if(g)G.log(g,'The restart request was cancelled.');break}
  case 'lobby':{if(!isHost||!room.started||!room.g.over)return err('Not now.');room.started=false;room.g=null;clearTimeout(room.timer);break}
  case 'roll':{if(g&&!g.over&&g.cur===me&&g.phase==='act'&&g.dbl>0&&!g.auction&&!(g.players[me]&&(g.players[me].jail||g.players[me].out)))G.endOrAgain(g);if(!g||g.over||g.cur!==me||g.phase!=='roll'||g.auction)return err('Not now.');const ev=[],e=G.doRoll(g,ev,false);if(e)return err(e);broadcast(room,ev);ensureTurn(room,G.animMs(ev));return send(res,200,{ok:1})}
  case 'buy':{if(!g||g.over||g.cur!==me||g.phase!=='buy'||g.pending==null)return err('Not now.');G.buy(g,g.players[me]);g.phase='act';break}
  case 'pass':{if(!g||g.over||g.cur!==me||g.phase!=='buy')return err('Not now.');G.declineBuy(g,me);break}
  case 'build':{if(!g)return err('Not now.');const e=G.doBuild(g,me,b.i);if(e)return err(e);break}
  case 'spin':{if(!g)return err('Not now.');const ev=[],e=G.doSpin(g,me,ev);if(e)return err(e);broadcast(room,ev);ensureTurn(room,G.animMs(ev));return send(res,200,{ok:1})}
  case 'gamble':{if(!g)return err('Not now.');const ev=[],e=G.doGamble(g,me,ev,b.bet,b.pick);if(e)return err(e);room.gd=null;broadcast(room,ev);ensureTurn(room,G.animMs(ev));return send(res,200,{ok:1})}
  case 'skipGamble':{if(!g)return err('Not now.');room.gd=null;const e=G.skipGamble(g,me);if(e)return err(e);break}
  case 'nudge':{if(!g||g.over||g.cur===me||g.phase!=='act'||g.auction)return err('Not now.');const tp=room.players[g.cur];if(!tp||tp.bot||tp.afk)return err('They will move on their own.');
   const w=Date.now();if(room.nudgeAt&&w-room.nudgeAt<15000)return err('Give them a moment before nudging again.');room.nudgeAt=w;
   for(const c of room.clients.filter(x=>x.pid===(tp.px||tp.pid))){try{c.res.write('data: '+JSON.stringify({nudge:room.players[me].name})+'\n\n')}catch(e){}}
   return send(res,200,{ok:1})}
  case 'end':{if(!g||g.over||g.cur!==me||g.phase!=='act')return err('Not now.');if(g.auction)return err('Wait for the auction to finish.');room.gd=null;G.endOrAgain(g);break}
  case 'jailRoll':case 'jailPay':case 'jailFree':{if(!g)return err('Not now.');const ev=[],e=(b.type==='jailRoll'?G.doJailRoll:b.type==='jailFree'?G.doJailFree:G.doJailPay)(g,me,ev,false);if(e)return err(e);broadcast(room,ev);ensureTurn(room,G.animMs(ev));return send(res,200,{ok:1})}
  case 'tradeDraft':{if(!g||g.over)return send(res,200,{ok:1});room.drafts=room.drafts||{};const to=Math.trunc(+b.to);if(to>=0&&to<room.players.length&&to!==me)room.drafts[me]={to,t:Date.now()};else delete room.drafts[me];broadcast(room);return send(res,200,{ok:1})}
  case 'gdraft':{if(!g||g.over||g.cur!==me||g.phase!=='gamble')return send(res,200,{ok:1});room.gd={p:me,bet:Math.max(10,Math.min(1e6,Math.trunc(+b.bet)||100))};broadcast(room);return send(res,200,{ok:1})}
  case 'mortgage':case 'unmortgage':case 'sellHouse':{if(!g)return err('Not now.');
   const e=(b.type==='mortgage'?G.doMortgage:b.type==='unmortgage'?G.doUnmortgage:G.doSellHouse)(g,me,b.i);if(e)return err(e);break}
  case 'settle':{if(!g)return err('Not now.');const e=G.doSettle(g,me);if(e)return err(e);break}
  case 'bankrupt':{if(!g)return err('Not now.');const e=G.doBankrupt(g,me);if(e)return err(e);break}
  case 'bid':{if(!g)return err('Not now.');const e=G.auctionBid(g,me,b.amount);if(e)return err(e);break}
  case 'tradeOffer':{if(!g)return err('Not now.');const e=G.tradeOffer(g,me,Math.trunc(+b.to),b.give,b.get,undefined,b.counter,b.note);if(e)return err(e);if(room.drafts)delete room.drafts[me];
   const t=g.trades[g.trades.length-1];if(t&&t.stage==='open')botTrade(room,t.id);break}
  case 'tradeApprove':{if(!g)return err('Not now.');const e=G.tradeApprove(g,me,b.id);if(e)return err(e);const t=g.trades.find(x=>x.id===+b.id);if(t&&t.stage==='open')botTrade(room,t.id);break}
  case 'tradeAmend':{if(!g)return err('Not now.');const e=G.tradeAmend(g,me,b.id,b.give,b.get,b.note);if(e)return err(e);const t=g.trades.find(x=>x.id===+b.id);if(t&&t.stage==='open')botTrade(room,t.id);break}
  case 'tradeAccept':{if(!g)return err('Not now.');const e=G.tradeAccept(g,me,b.id);if(e)return err(e);break}
  case 'tradeDecline':{if(!g)return err('Not now.');const e=G.tradeDecline(g,me,b.id);if(e)return err(e);break}
  case 'dev':{if(!room.players[me].dev||!g)return err('Not allowed.');
   if(b.op==='reset'){room.g=G.newGame(room.players,room.rules);broadcast(room);ensureTurn(room);return send(res,200,{ok:1})}
   const ev=[],e=G.dev(g,ev,b);if(e)return err(e);broadcast(room,ev);ensureTurn(room,G.animMs(ev));return send(res,200,{ok:1})}
  case 'leave':{const lv=room.players[me],lu=lv.uid;
   if(lu&&room.started&&g&&!g.over&&g.players.length>1){let nw=0;try{nw=G.netWorth(g,me)}catch(e){}ACC.record(lu,{won:false,left:true,nw,n:g.players.length,map:g.rules&&g.rules.map,who:''})}
   if(lu)lv.uid=null;
   {const pxs=room.players.map((p,i)=>i).filter(i=>room.players[i].px===lv.pid);
    if(!room.started){const rm=new Set([me,...pxs]);room.players=room.players.filter((p,i)=>!rm.has(i))}
    else{[me,...pxs].forEach(i=>{const q=room.players[i];q.bot=true;q.left=true;q.px=null;if(g&&!g.over){G.useTheme(g);G.forfeit(g,i)}})}}
   if(lu)ACC.touch(lu);
   const humans=room.players.filter(p=>!p.bot&&!p.px);
   if(!humans.length){send(res,200,{ok:1});return removeRoom(room)}
   if(lv.pid===room.hostPid)room.hostPid=humans[0].pid;
   break}
  default:return err('Unknown action.')}
 if(g)G.autoSettle(g);broadcast(room);if(b.type==='start'||b.type==='rematch'||b.type==='lobby'||b.type==='restartReq'||b.type==='restartVote')touchRoom(room);ensureTurn(room);send(res,200,{ok:1})}
function events(req,res,u){const room=rooms.get((u.searchParams.get('code')||'').toUpperCase()),pid=u.searchParams.get('pid'),pl=room&&pid&&(room.players.find(p=>p.pid===pid)||specsOf(room).find(p=>p.pid===pid));
 if(!pl)return send(res,404,{error:'gone'});
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});
 res.write('retry: 2000\n\n');const c={res,pid};room.clients.push(c);pl.afk=false;pl.seen=Date.now();room.last=Date.now();
 req.on('close',()=>{room.clients=room.clients.filter(x=>x!==c);room.last=Date.now();pl.seen=Date.now();if(rooms.has(room.code)){broadcast(room);ensureTurn(room)}});
 broadcast(room);ensureTurn(room)}
function serveStatic(p,res){let f=p==='/'?'/index.html':decodeURIComponent(p);const fp=path.join(PUB,path.normalize(f));
 if(!fp.startsWith(PUB))return send(res,403,{error:'Forbidden'});
 fs.readFile(fp,(e,d)=>{if(e){fs.readFile(path.join(PUB,'index.html'),(e2,d2)=>{if(e2)return send(res,404,{error:'Not found'});res.writeHead(200,{'Content-Type':MIME['.html']});res.end(d2)});return}
  res.writeHead(200,{'Content-Type':MIME[path.extname(fp)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(d)})}
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://x');
 if(req.method==='GET'&&u.pathname==='/healthz'){res.end('ok');return}
 if(await ACC.route(req,res,u,{send,body}))return;
 if(req.method==='GET'&&u.pathname==='/api/events')return events(req,res,u);
 if(req.method==='POST'&&u.pathname==='/api/create')return await create(req,res);
 if(req.method==='POST'&&u.pathname==='/api/join')return await join(req,res);
 if(req.method==='POST'&&u.pathname==='/api/act')return await actH(req,res);
 if(req.method==='GET')return serveStatic(u.pathname,res);
 send(res,404,{error:'Not found'})}catch(e){console.error(e);try{send(res,500,{error:'Server error'})}catch(_){}}});
setInterval(()=>{const now=Date.now();for(const room of rooms.values()){
 for(const c of room.clients.slice()){try{if(c.res.destroyed||c.res.writableEnded)throw 0;c.res.write('data: {"hb":1}\n\n')}catch(e){dropClient(room,c)}}
 if(room.specs&&room.specs.length){const n0=room.specs.length;room.specs=room.specs.filter(x=>specConn(room,x)||now-(x.seen||0)<120000);if(room.specs.length!==n0)broadcast(room)}
 if(!room.clients.length&&now-room.last>(room.g&&room.g.over?2:15)*60*1000)removeRoom(room)}},15000);

/* ---------- saving: rooms survive a crash or restart ---------- */
const DATA_DIR=process.env.DATA_DIR||path.join(__dirname,'data'),SAVE_ON=process.env.TR_SAVE!=='0'&&typeof fs.mkdirSync==='function'&&typeof fs.renameSync==='function';
let saveOk=SAVE_ON;const saveT=new Map();
function saveFile(code){return path.join(DATA_DIR,code+'.json')}
function writeRoom(room){if(!saveOk)return;try{
 if(!rooms.has(room.code)||(room.g&&room.g.over)){try{fs.unlinkSync(saveFile(room.code))}catch(e){}return}
 fs.mkdirSync(DATA_DIR,{recursive:true});
 const snap={v:1,code:room.code,hostPid:room.hostPid,rules:room.rules,started:room.started,g:room.g,gd:room.gd||null,drafts:room.drafts||{},saved:Date.now(),
  tn:room.tn||[],nm:!!room.nm,players:room.players.map(p=>({px:p.px||null,cap:!!p.cap,team:p.team,uid:p.uid,pid:p.pid,name:p.name,color:p.color,icon:p.icon,bot:p.bot,dev:p.dev,rat:p.rat}))};
 const f=saveFile(room.code),tmp=f+'.tmp';fs.writeFileSync(tmp,JSON.stringify(snap));fs.renameSync(tmp,f)}catch(e){console.error('save failed, turning saving off:',e.message);saveOk=false}}
function scheduleSave(room){if(!saveOk||saveT.has(room.code))return;saveT.set(room.code,setTimeout(()=>{saveT.delete(room.code);writeRoom(room)},400))}
function loadRooms(){if(!SAVE_ON)return 0;let n=0;try{fs.mkdirSync(DATA_DIR,{recursive:true});
 for(const f of fs.readdirSync(DATA_DIR)){if(!/^[A-Z0-9]{5}\.json$/.test(f))continue;try{
  const s=JSON.parse(fs.readFileSync(path.join(DATA_DIR,f),'utf8'));if(!s||s.v!==1||!Array.isArray(s.players)||!s.players.length||(s.g&&s.g.over)||rooms.has(s.code))continue;
  if(s.started&&!(s.g&&Array.isArray(s.g.players)&&s.g.players.length===s.players.length))continue;
  const room={code:s.code,tn:s.tn||[],nm:false,players:s.players.map(p=>({px:p.px||null,cap:!!p.cap,team:p.team!=null?p.team:-1,uid:p.uid||null,pid:p.pid,name:p.name,color:p.color,icon:p.icon,bot:!!p.bot,afk:false,dev:!!p.dev,rat:!!p.rat})),hostPid:s.hostPid,rules:G.cleanRules(s.rules),started:!!s.started,g:s.g||null,gd:s.gd||null,drafts:s.drafts||{},clients:[],timer:null,last:Date.now()};
  if(room.g)room.g.tnames=room.tn;rooms.set(room.code,room);n++;if(room.started)ensureTurn(room)}catch(e){console.error('skipped bad save',f,e.message)}}}catch(e){console.error('could not read saves:',e.message)}
 return n}
if(require.main===module){const n=loadRooms();if(n)console.log('Restored '+n+' saved game'+(n>1?'s':''));server.listen(PORT,()=>console.log('PropertyLord listening on '+PORT+(SAVE_ON?' (saving games to '+DATA_DIR+')':'')))}
function flushSaves(){for(const room of rooms.values())writeRoom(room);ACC.flush()}
if(require.main===module)for(const sg of ['SIGTERM','SIGINT'])process.on(sg,()=>{try{flushSaves()}catch(e){}process.exit(0)});
module.exports=server;server._rooms=rooms;
