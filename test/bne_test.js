const G=require('./pkg/game.js');let ok=1;const chk=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=0};
const names0=G.T.map(t=>t[0]);
for(const map of ['std','big','quick','grand','wild']){
 const g=G.newGame?G.newGame(['A','B','C'],{map,theme:'bne',startCash:1500}):null;
 if(!g){console.log('no newGame export',Object.keys(G).join());process.exit(1)}
}
const g=G.newGame(['A','B'],{theme:'bne',map:'std'});G.useTheme(g);
chk('bne tile 10',G.T[10][0]==='Wacol');chk('bne tile 39',G.T[39][0]==='Hamilton');
const t=G.newGame(['A','B'],{theme:'tassie',map:'std'});G.useTheme(t);
chk('tassie restored',G.T.every((x,i)=>x[0]===names0[i]));chk('tassie 39',G.T[39][0]==='Hobart');
// bot games both themes
for(const th of ['bne','tassie'])for(const map of ['std','wild','quick']){
 const gg=G.newGame(['A','B','C'],{theme:th,map,startCash:1500});gg.players.forEach(p=>p.bot=1);G.useTheme(gg);let n=0;
 try{while(!gg.over&&n++<4000){G.useTheme(gg);const ev=[];if(gg.auction){G.botAuction&&G.botAuction(gg);G.auctionSettle&&G.auctionSettle(gg,1e12);}else G.autoTurn?G.autoTurn(gg,ev):G.doRoll(gg,ev,true)}chk(th+' '+map+' bot game ran',true)}catch(e){chk(th+' '+map+' '+e.message,false)}
 if(th==='bne')chk('no Tassie words in log',!gg.log.some(l=>/Tasmania|Risdon|Puggsy|Launceston Casino/.test(l)));
}
G.useTheme(t);process.exit(ok?0:1)
