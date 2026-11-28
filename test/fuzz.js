const G=require('../game.js');
const rnd=n=>Math.floor(Math.random()*n);
let finished=0,capped=0,errs=0,evKinds={};
function check(g){
 for(const p of g.players){if(!Number.isFinite(p.cash))throw new Error('bad cash');if(p.out&&p.pos!==-1)throw new Error('out player has pos');if(!p.out&&(p.pos<0||p.pos>39))throw new Error('bad pos '+p.pos)}
 for(const i of Object.keys(g.own)){const w=g.own[i];if(!g.players[w.o]||g.players[w.o].out)throw new Error('owned by missing/out player');if(w.l<0||w.l>5)throw new Error('bad level')}
 if(!g.over&&g.players[g.cur].out)throw new Error('current player is out');
 if(g.phase==='buy'&&g.pending==null)throw new Error('buy without pending');if(g.phase==='gamble'&&!g.gamble)throw new Error('gamble flag');
 for(const i of Object.keys(g.own)){const w=g.own[i];if(w.m&&w.l>0)throw new Error('mortgaged with houses')}
 if(g.auction&&g.own[g.auction.tile])throw new Error('auction on owned tile');
 for(const t of g.trades)if(t.from===t.to||g.players[t.from].out||g.players[t.to].out)throw new Error('stale trade');
 for(const p of g.players)if(!p.out&&p.cash<0&&g.phase!=='debt'&&!(g.players[g.cur]===p))throw new Error('negative cash not in debt '+p.cash)}
for(let n=0;n<400;n++){
 const np=2+rnd(5),rules=G.cleanRules({startCash:[1000,1500,2000,3000][rnd(4)],goSalary:[100,200,300,500][rnd(4)],maxPlayers:6,rentMult:[.5,1,1.5,2][rnd(4)],fullSetDouble:rnd(2),casino:rnd(2),pokies:rnd(2)});
 const list=Array.from({length:np},(_,i)=>({name:'P'+i,color:G.COLORS[i],bot:true}));
 const g=G.newGame(list,rules);let turns=0;
 try{
  while(!g.over&&turns<3000){turns++;const ev=[];
   const human=Math.random()<.5; // exercise the human path too
   if(g.auction){for(let k=0;k<5;k++)G.botAuction(g,Date.now());
    const pl=rnd(np);if(rnd(2))G.auctionBid(g,pl,10+rnd(300));G.auctionSettle(g,Infinity)}
   if(human&&g.phase==='roll'){G.doRoll(g,ev,false);
    if(!g.over){const c=g.cur;
     if(g.phase==='debt'){
      for(const i of Object.keys(g.own)){if(g.players[c].cash>=0)break;G.doSellHouse(g,c,i);G.doMortgage(g,c,i)}
      if(rnd(5)===0)G.doBankrupt(g,c);else G.doSettle(g,c)}
     for(let q=0;q<5&&!g.over&&g.phase==='gamble';q++){if(rnd(4))G.doGamble(g,c,[],10+rnd(200),['red','black','clubs','spades','hearts','diamonds'][rnd(6)]);else G.skipGamble(g,c)}
     if(!g.over&&g.phase==='gamble')G.skipGamble(g,c);
     if(!g.over&&g.phase==='buy'){if(rnd(2))G.buy(g,g.players[g.cur]);else G.declineBuy(g,g.cur);g.phase='act';g.pending=null}
     if(!g.over&&g.phase==='act'){
      for(let k=0;k<4;k++){const i=rnd(40),r=rnd(6);
       if(r===0)G.doMortgage(g,c,i);else if(r===1)G.doUnmortgage(g,c,i);else if(r===2)G.doSellHouse(g,c,i);
       else if(r===3){const to=rnd(np),own=Object.keys(g.own).map(Number);const mk=o=>own.filter(t=>g.own[t].o===o&&rnd(3)===0);
        G.tradeOffer(g,c,to,{cash:rnd(200),tiles:mk(c)},{cash:rnd(200),tiles:mk(to)});
        const t=g.trades[g.trades.length-1];if(t&&rnd(2))G.tradeAccept(g,t.to,t.id)}
       else if(r===4&&g.trades.length)G.tradeDecline(g,g.trades[0].to,g.trades[0].id)
       else if(r===5)G.startAuction(g,i)}
      if(g.auction)G.auctionSettle(g,Infinity);
      for(const i of Object.keys(g.own))G.doBuild(g,g.cur,i);G.endTurn(g)}}}
   else G.autoPlay(g,ev);
   for(const e of ev)evKinds[e.t]=(evKinds[e.t]||0)+1;
   if(rnd(25)===0){const op=['move','cash','give','level','set','turn','dice','jail','event','bust'][rnd(10)];
    const b={op,p:rnd(np),tile:rnd(40),trigger:rnd(2),amount:rnd(3000)-500,mode:rnd(2)?'add':'set',l:rnd(4),group:['br','lb','pk','all','xx'][rnd(5)],a:1+rnd(6),b:1+rnd(6),on:rnd(2),kind:['slot','casino','box','card','zz'][rnd(5)],idx:rnd(16)-1};
    if(op==='bust'&&rnd(3))b.op='cash';
    G.dev(g,[],b)}
   check(g)}
  turns>=3000?capped++:finished++
 }catch(e){errs++;if(errs<4)console.log('ERR',e.message,'game',n,'turn',turns)}}
console.log({finished,capped,errs,evKinds});
// animation estimate sanity
console.log('animMs sample',G.animMs([{t:'roll'},{t:'move',n:7},{t:'case'}]));
