'use strict';
// Accounts, friends, invites and win/loss records for Tassie Rich.
// A factory so the preview page can run it in memory; the real server gives it fs + a data folder.
module.exports=function Accounts(o){
 const crypto=o.crypto,fs=o.fs,path=o.path,env=o.env||{},roomOf=o.roomOf||(()=>null),roomInfo=o.roomInfo||(()=>null);
 const file=o.dir&&path&&fs&&o.saveOn?path.join(o.dir,'accounts.json'):null;
 const RESERVED=(o.reserved||[]).map(s=>s.toLowerCase());
 let db={v:1,acc:{},tok:{}};
 const byEmail=new Map(),byName=new Map(),byG=new Map(),streams=new Map(),tickets=new Map(),states=new Map(),fails=new Map();
 let saveT=null;
 const now=()=>Date.now(),rid=n=>crypto.randomBytes(n).toString('hex');
 function index(){byEmail.clear();byName.clear();byG.clear();for(const a of Object.values(db.acc)){if(a.email)byEmail.set(a.email,a);byName.set(a.name.toLowerCase(),a);if(a.gsub)byG.set(a.gsub,a)}}
 function load(){if(!file)return;try{const s=JSON.parse(fs.readFileSync(file,'utf8'));if(s&&s.v===1&&s.acc){db=s;db.tok=db.tok||{}}}catch(e){}index()}
 function persist(){if(!file||saveT)return;saveT=setTimeout(()=>{saveT=null;flush()},500)}
 function flush(){if(!file)return;try{fs.mkdirSync(o.dir,{recursive:true});const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(db));fs.renameSync(tmp,file)}catch(e){console.error('could not save accounts:',e.message)}}
 load();
 const pwHash=(pw,salt)=>typeof crypto.scryptSync==='function'?crypto.scryptSync(pw,salt,32).toString('hex'):(()=>{let h=5381;const s=salt+pw;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return 'x'+h.toString(16)})();
 const same=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
 const goodName=n=>/^[A-Za-z0-9_]{3,16}$/.test(n)&&!RESERVED.includes(n.toLowerCase());
 const nameTaken=(n,except)=>{const a=byName.get(n.toLowerCase());return !!a&&a!==except};
 function freeName(base){let b=String(base||'Player').replace(/[^A-Za-z0-9_]/g,'').slice(0,13);if(b.length<3)b=(b+'Player').slice(0,13);let x=b,k=2;while(nameTaken(x)||!goodName(x))x=b.slice(0,12)+k++;return x}
 function mk(fields){const a=Object.assign({id:rid(8),email:null,name:'',pw:null,gsub:null,friends:[],inReq:[],outReq:[],rec:{p:0,w:0,l:0,best:0,worst:0},recent:[],inv:[],created:now()},fields);db.acc[a.id]=a;index();persist();return a}
 function issue(a){const t=rid(24);db.tok[t]={id:a.id,t:now()};persist();return t}
 function byTok(t){if(!t)return null;const k=db.tok[String(t)];if(!k)return null;if(now()-k.t>60*864e5){delete db.tok[String(t)];return null}return db.acc[k.id]||null}
 const pub=a=>({name:a.name,p:a.rec.p,w:a.rec.w,l:a.rec.l});
 const online=id=>streams.has(id)&&streams.get(id).size>0;
 function me(a){
  const inv=a.inv.filter(i=>now()-i.t<10*60*1000&&roomInfo(i.code)&&!roomInfo(i.code).started);
  const fr=a.friends.map(id=>db.acc[id]).filter(Boolean).map(f=>{const r=roomOf(f.id),ri=r&&roomInfo(r.code);return Object.assign(pub(f),{online:online(f.id),room:ri&&!ri.started?r.code:null,playing:!!(ri&&ri.started)})});
  const board=fr.concat([pub(a)]).sort((x,y)=>y.w-x.w||x.l-y.l||x.name.localeCompare(y.name));
  const mr=roomOf(a.id);
  return{name:a.name,email:a.email,google:!!a.gsub,rec:a.rec,recent:a.recent,friends:fr,reqIn:a.inReq.map(id=>db.acc[id]&&db.acc[id].name).filter(Boolean),reqOut:a.outReq.map(id=>db.acc[id]&&db.acc[id].name).filter(Boolean),inv:inv.map(i=>({from:i.from,code:i.code})),board,room:mr?mr.code:null}}
 function push(id){const s=streams.get(id),a=db.acc[id];if(!s||!a)return;const m='data: '+JSON.stringify({me:me(a)})+'\n\n';for(const r of s){try{r.write(m)}catch(e){}}}
 function pushWith(a){push(a.id);for(const f of a.friends)push(f)}
 function touch(id){const a=db.acc[id];if(a)pushWith(a)}
 /* ----- game results ----- */
 function record(id,r){const a=db.acc[id];if(!a)return;const c=a.rec;c.p++;if(r.won)c.w++;else c.l++;
  if(typeof r.nw==='number'){if(c.p===1||r.nw>c.best)c.best=r.nw;if(c.p===1||r.nw<c.worst)c.worst=r.nw}
  a.recent.unshift({t:now(),won:!!r.won,nw:r.nw||0,n:r.n||0,map:r.map||'std',who:r.who||'',left:!!r.left});if(a.recent.length>12)a.recent.length=12;persist();pushWith(a)}
 /* ----- http ----- */
 function sessionFor(a){return{tok:issue(a),name:a.name}}
 async function route(req,res,u,helpers){
  const send=helpers.send,body=helpers.body,p=u.pathname;
  if(!p.startsWith('/api/auth')&&!p.startsWith('/api/acct')&&!p.startsWith('/auth/'))return false;
  const gOn=!!(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET);
  if(req.method==='GET'&&p==='/api/auth/config'){send(res,200,{google:gOn});return true}
  if(req.method==='GET'&&p==='/auth/google'){
   if(!gOn){res.writeHead(302,{Location:'/#ge='+encodeURIComponent('Google sign-in is not set up on this server.')});res.end();return true}
   const st=rid(12);states.set(st,now());for(const[k,t]of states)if(now()-t>10*60*1000)states.delete(k);
   const q=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:base(req),response_type:'code',scope:'openid email profile',state:st,prompt:'select_account'});
   res.writeHead(302,{Location:'https://accounts.google.com/o/oauth2/v2/auth?'+q});res.end();return true}
  if(req.method==='GET'&&p==='/auth/google/callback'){
   const bad=m=>{res.writeHead(302,{Location:'/#ge='+encodeURIComponent(m)});res.end();return true};
   try{
    const st=u.searchParams.get('state'),code=u.searchParams.get('code');
    if(!gOn||!st||!states.has(st)||!code)return bad('Google sign-in failed. Please try again.');states.delete(st);
    const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:base(req),grant_type:'authorization_code'}).toString()});
    const j=await r.json();if(!j.id_token)return bad('Google sign-in failed. Please try again.');
    const c=JSON.parse(Buffer.from(j.id_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'),'base64').toString('utf8'));
    if(c.aud!==env.GOOGLE_CLIENT_ID||!c.sub)return bad('Google sign-in failed. Please try again.');
    let a=byG.get(c.sub);
    if(!a&&c.email&&c.email_verified){a=byEmail.get(String(c.email).toLowerCase());if(a){a.gsub=c.sub;index();persist()}}
    if(!a)a=mk({email:c.email&&c.email_verified?String(c.email).toLowerCase():null,gsub:c.sub,name:freeName(c.given_name||c.name||String(c.email||'').split('@')[0])});
    const t=rid(16);tickets.set(t,{id:a.id,t:now()});for(const[k,v]of tickets)if(now()-v.t>2*60*1000)tickets.delete(k);
    res.writeHead(302,{Location:'/#gt='+t});res.end();return true
   }catch(e){console.error('google sign-in:',e.message);return bad('Google sign-in failed. Please try again.')}}
  if(req.method==='GET'&&p==='/api/acct/events'){
   const a=byTok(u.searchParams.get('tok'));if(!a){send(res,401,{error:'auth'});return true}
   res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});
   res.write('retry: 3000\n\n');if(!streams.has(a.id))streams.set(a.id,new Set());streams.get(a.id).add(res);
   req.on('close',()=>{const s=streams.get(a.id);if(s){s.delete(res);if(!s.size){streams.delete(a.id);pushWith(a)}}});
   pushWith(a);return true}
  if(req.method!=='POST'){send(res,404,{error:'Not found'});return true}
  const b=await body(req);
  if(p==='/api/auth/signup'){
   const email=String(b.email||'').trim().toLowerCase(),pw=String(b.password||''),name=String(b.name||'').trim();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)||email.length>120)return send(res,400,{error:'Enter a valid email address.'}),true;
   if(!goodName(name))return send(res,400,{error:'Username must be 3 to 16 letters, numbers or underscores.'}),true;
   if(pw.length<8||pw.length>100)return send(res,400,{error:'Password must be at least 8 characters.'}),true;
   if(byEmail.has(email))return send(res,400,{error:'There is already an account with that email. Try signing in.'}),true;
   if(nameTaken(name))return send(res,400,{error:'That username is taken.'}),true;
   const salt=rid(12),a=mk({email,name,pw:{s:salt,h:pwHash(pw,salt)}});send(res,200,sessionFor(a));return true}
  if(p==='/api/auth/login'){
   const email=String(b.email||'').trim().toLowerCase(),pw=String(b.password||''),f=fails.get(email)||{n:0,t:now()};
   if(now()-f.t>10*60*1000){f.n=0;f.t=now()}
   if(f.n>=8)return send(res,429,{error:'Too many tries. Wait a few minutes and try again.'}),true;
   const a=byEmail.get(email);
   if(!a||!a.pw||!same(pwHash(pw,a.pw.s),a.pw.h)){f.n++;fails.set(email,f);return send(res,400,{error:a&&!a.pw?'That account uses Google sign-in.':'Wrong email or password.'}),true}
   fails.delete(email);send(res,200,sessionFor(a));return true}
  if(p==='/api/auth/ticket'){
   const t=tickets.get(String(b.t||''));if(!t||now()-t.t>2*60*1000)return send(res,400,{error:'That sign-in link has expired. Try again.'}),true;
   tickets.delete(String(b.t));const a=db.acc[t.id];if(!a)return send(res,400,{error:'Account not found.'}),true;send(res,200,sessionFor(a));return true}
  if(p==='/api/auth/logout'){if(b.tok&&db.tok[String(b.tok)]){delete db.tok[String(b.tok)];persist()}send(res,200,{ok:1});return true}
  if(p==='/api/acct'){
   const a=byTok(b.tok);if(!a)return send(res,401,{error:'Please sign in again.',auth:1}),true;
   const nm=String(b.name||'').trim(),t=nm&&byName.get(nm.toLowerCase());
   const fin=(extra)=>{persist();send(res,200,Object.assign({me:me(a)},extra||{}))};
   switch(b.op){
    case 'me':return fin(),true;
    case 'rename':{if(!goodName(nm))return send(res,400,{error:'Username must be 3 to 16 letters, numbers or underscores.'}),true;
     if(nameTaken(nm,a))return send(res,400,{error:'That username is taken.'}),true;if(roomOf(a.id))return send(res,400,{error:'Leave your game before changing your username.'}),true;
     a.name=nm;index();pushWith(a);return fin(),true}
    case 'add':{if(!t)return send(res,400,{error:'No player with that username.'}),true;if(t===a)return send(res,400,{error:'That is you.'}),true;
     if(a.friends.includes(t.id))return send(res,400,{error:'You are already friends.'}),true;
     if(a.outReq.includes(t.id))return send(res,400,{error:'Request already sent.'}),true;
     if(a.inReq.includes(t.id)){befriend(a,t);return fin(),true}
     if(a.outReq.length>=50||t.inReq.length>=50)return send(res,400,{error:'Too many pending requests.'}),true;
     a.outReq.push(t.id);t.inReq.push(a.id);pushWith(a);push(t.id);return fin({note:'Friend request sent to '+t.name+'.'}),true}
    case 'accept':{if(!t||!a.inReq.includes(t.id))return send(res,400,{error:'No such request.'}),true;befriend(a,t);return fin(),true}
    case 'decline':case 'cancel':{if(!t)return send(res,400,{error:'No such request.'}),true;
     a.inReq=a.inReq.filter(x=>x!==t.id);a.outReq=a.outReq.filter(x=>x!==t.id);t.inReq=t.inReq.filter(x=>x!==a.id);t.outReq=t.outReq.filter(x=>x!==a.id);push(a.id);push(t.id);return fin(),true}
    case 'remove':{if(!t)return send(res,400,{error:'No such friend.'}),true;
     a.friends=a.friends.filter(x=>x!==t.id);t.friends=t.friends.filter(x=>x!==a.id);persist();push(a.id);push(t.id);return fin(),true}
    case 'invite':{if(!t||!a.friends.includes(t.id))return send(res,400,{error:'Not a friend.'}),true;
     const mr=roomOf(a.id),ri=mr&&roomInfo(mr.code);if(!ri||ri.started)return send(res,400,{error:'Host or join a game lobby first.'}),true;
     const tr=roomOf(t.id);if(tr&&tr.code===mr.code)return send(res,400,{error:t.name+' is already in your room.'}),true;
     if(!online(t.id))return send(res,400,{error:t.name+' is offline.'}),true;
     t.inv=t.inv.filter(i=>i.from!==a.name);t.inv.push({from:a.name,code:mr.code,t:now()});if(t.inv.length>10)t.inv.shift();push(t.id);return fin({note:'Invite sent to '+t.name+'.'}),true}
    case 'clearInv':{a.inv=a.inv.filter(i=>i.code!==String(b.code||''));push(a.id);return fin(),true}
   }
   send(res,400,{error:'Unknown request.'});return true}
  send(res,404,{error:'Not found'});return true}
 function befriend(a,t){for(const[x,y]of[[a,t],[t,a]]){x.inReq=x.inReq.filter(i=>i!==y.id);x.outReq=x.outReq.filter(i=>i!==y.id);if(!x.friends.includes(y.id))x.friends.push(y.id)}persist();push(a.id);push(t.id)}
 function base(req){const h=req.headers||{},host=h['x-forwarded-host']||h.host||'localhost',proto=(h['x-forwarded-proto']||(/^localhost|^127\./.test(host)?'http':'https')).split(',')[0];return String(env.PUBLIC_URL||proto+'://'+host).replace(/\/$/,'')+'/auth/google/callback'}
 return{route,byTok,record,touch,flush,streams,get google(){return !!(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET)},_db:()=>db,_pub:pub};
};
