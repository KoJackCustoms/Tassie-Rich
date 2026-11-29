const G=require('./pkg/game.js');const assert=require('assert');
let ok=0;const t=(n,f)=>{try{f();console.log('PASS',n);ok++}catch(e){console.log('FAIL',n,e.message);process.exitCode=1}};
const mk=n=>G.newGame(Array.from({length:n},(_,i)=>({name:'P'+i,color:'#'+i})),G.cleanRules({map:'wild',maxPlayers:3,startCash:2000,goSalary:300}));
t('wild rules: max 3 players',()=>{assert.equal(G.cleanRules({map:'wild',maxPlayers:6}).maxPlayers,3);assert.equal(G.cleanRules({map:'wild'}).map,'wild')});
t('wild loop: 60 unique tiles, corners 0/10/20/30 at quarters',()=>{const g=mk(3),L=G.LOOP.wild;assert.equal(L.length,60);assert.equal(new Set(L).size,60);[0,15,30,45].forEach((k,j)=>assert.equal(L[k],[0,10,20,30][j]))});
t('wild: exactly 12 property sets, each contiguous (no other set inside)',()=>{const L=G.LOOP.wild,T=G.T,seq=L.map(i=>T[i][1]==='p'?T[i][3]:null);const groups=[...new Set(seq.filter(Boolean))];assert.equal(groups.length,12);
 for(const gr of groups){const idx=seq.map((x,k)=>x===gr?k:-1).filter(k=>k>=0);const a=idx[0],b=idx[idx.length-1];for(let k=a;k<=b;k++){const x=seq[k];assert.ok(x===null||x===gr,'set '+gr+' interleaved with '+x+' at '+k)}}});
t('wild: every property has rent table and building cost',()=>{G.LOOP.wild.forEach(i=>{const x=G.T[i];if(x[1]==='p'){assert.ok(G.RT[i]&&G.RT[i].length===6,'rent '+x[0]);assert.ok(G.BC[x[3]],'bc '+x[3])}})});
t('wormhole teleports to the other wormhole',()=>{const g=mk(3),p=g.players[0],L=G.LOOP.wild,w=L.filter(i=>G.T[i][1]==='w');assert.equal(w.length,2);p.pos=w[0];G.land(g,p,[],false,0);assert.equal(p.pos,w[1])});
t('devil lane moves the player',()=>{const g=mk(3),p=g.players[0],v=G.LOOP.wild.find(i=>G.T[i][1]==='v');p.pos=v;G.land(g,p,[],true,0);assert.notEqual(p.pos,v)});
t('weather changes every 6 turns on the mega map and shifts rent',()=>{const g=mk(3);for(let i=0;i<6;i++)G.endTurn(g);assert.ok(g.wx&&G.WX[g.wx.k]);g.wx={k:'heat'};g.own[5]={o:1,l:0,m:false};const r1=G.rent(g,5);g.wx={k:'clear'};assert.equal(r1,G.rent(g,5)*2)});
t('wild bot games run to the end without errors',()=>{let fin=0,total=0,turns=[];for(let n=0;n<60;n++){const np=2+(n%2);const g=G.newGame(Array.from({length:np},(_,i)=>({name:'P'+i,color:'#'+i,bot:true})),G.cleanRules({map:'wild',maxPlayers:3,startCash:2000,goSalary:300}));let c=0;const seen=new Set();while(!g.over&&c<4000){const ev=[];if(g.auction)G.auctionSettle(g,Infinity);g.phase==='roll'?G.doRoll(g,ev,true):G.autoPlay(g,ev);g.players.forEach(p=>{if(p.pos>=0)seen.add(p.pos)});c++}
 total++;if(g.over)fin++;turns.push(g.tn||0);for(const p of seen)assert.ok(G.LOOP.wild.includes(p),'off-map pos '+p)}
 console.log('  finished',fin+'/'+total,'median turns',turns.sort((a,b)=>a-b)[turns.length>>1]);assert.ok(fin>=total*0.6)});
console.log(ok,'passed');
