process.env.TR_SAVE='0';
const G=require('./pkg/game.js');let ok=0,bad=0;const T=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);c?ok++:bad++};
const r=G.cleanRules({map:'quick',maxPlayers:6,turnLimit:30,startCash:1000,goSalary:150,rentMult:1.5});
T(r.map==='quick'&&r.maxPlayers===2&&r.turnLimit===30&&r.goSalary===150,'quick rules clean: 2 players, limit 30, $150 salary');
let errs=0,lim=0,bank=0,off=0,reachedAll=new Set(),maxTurns=0;
for(let n=0;n<300;n++){const g=G.newGame([{name:'A',color:'#1',bot:true},{name:'B',color:'#2',bot:true}],G.cleanRules({map:'quick',turnLimit:n%3===0?0:30}));let t=0;
 try{while(!g.over&&t<4000){const ev=[];g.phase==='roll'?G.doRoll(g,ev,true):G.autoPlay(g,ev);g.players.forEach(p=>{if(p.pos>=0){reachedAll.add(p.pos);if(!([0,1,3,4,5,6,7,9,10,11,12,14,15,16,17,19,20,21,22,24,30,37,38,39].includes(p.pos)))off++}});t++}
 if(g.over){if(/Turn limit/.test(g.log.join('|')))lim++;else bank++;if(!g.winner)errs++}if(n%3!==0)maxTurns=Math.max(maxTurns,g.tn||0)}catch(e){errs++;console.log(e.stack.split('\n').slice(0,3).join('|'));break}}
T(errs===0,'300 simulated quick games, no errors');T(off===0,'players only ever stand on the 24 quick tiles');T(reachedAll.size===24,'every one of the 24 tiles is reachable ('+reachedAll.size+')');
T(lim>0&&bank>=0,'games end by turn limit ('+lim+') or bankruptcy ('+bank+')');T(maxTurns<=60+2,'limited games stop at 30 turns each (max total turns '+maxTurns+')');
console.log(ok+' passed',bad+' failed');process.exit(bad?1:0)
