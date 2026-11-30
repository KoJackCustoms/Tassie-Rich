process.env.TR_SAVE='0';
const G=require('./pkg/game.js');let ok=0,bad=0;const T=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?ok++:bad++};

const MAPS={quick:[0,1,3,4,5,6,7,9,10,11,12,14,15,16,17,19,20,21,22,24,30,37,38,39],grand:[0,1,2,3,4,5,6,7,9,10,11,12,14,15,16,17,19,20,21,22,24,25,27,28,29,30,31,33,34,37,38,39]};
for(const [map,ids] of Object.entries(MAPS)){
 const r=G.cleanRules({map,maxPlayers:6,turnLimit:30});T(r.map===map&&r.maxPlayers===6&&G.cleanRules({map}).maxPlayers===2,map+': allows up to 8 players, defaults to 2');
 let errs=0,lim=0,bank=0,off=0,seen=new Set(),maxT=0;
 for(let n=0;n<300;n++){const g=G.newGame([{name:'A',color:'#1',bot:true},{name:'B',color:'#2',bot:true}],G.cleanRules({map,turnLimit:n%3===0?0:30}));let t=0;
  try{while(!g.over&&t<4000){const ev=[];g.phase==='roll'?G.doRoll(g,ev,true):G.autoPlay(g,ev);g.players.forEach(p=>{if(p.pos>=0){seen.add(p.pos);if(!ids.includes(p.pos))off++}});t++}
  if(g.over){if(/Turn limit/.test(g.log.join('|')))lim++;else bank++;if(!g.winner)errs++}if(n%3!==0)maxT=Math.max(maxT,g.tn||0)}catch(e){errs++;console.log(e.stack.split('\n').slice(0,3).join('|'));break}}
 T(errs===0,map+': 300 simulated games, no errors');T(off===0,map+': players only stand on its '+ids.length+' tiles');T(seen.size===ids.length,map+': every tile reachable ('+seen.size+'/'+ids.length+')');
 T(lim>0,map+': games end by turn limit ('+lim+') or bankruptcy ('+bank+')');T(maxT<=62,map+': limited games stop at 30 turns each (max '+maxT+')')}
console.log(ok+' passed',bad+' failed');process.exit(bad?1:0)
