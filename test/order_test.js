const G=require('./pkg/game.js');const assert=require('assert');let n=0;const t=(m,f)=>{try{f();console.log('PASS',m);n++}catch(e){console.log('FAIL',m,e.message);process.exitCode=1}};
const mk=(k,r)=>G.newGame(Array.from({length:k},(_,i)=>({name:'P'+i,color:'#'+i})),G.cleanRules(Object.assign({startCash:1500},r||{})));
t('off by default: everyone gets the same cash',()=>{const g=mk(3);assert.ok(g.players.every(p=>p.cash===1500));assert.ok(!g.bal)});
t('on: later seats get more, first gets nothing',()=>{const g=mk(4,{orderCash:true});assert.equal(g.players[0].cash,1500);for(let i=1;i<4;i++)assert.ok(g.players[i].cash>g.players[i-1].cash,'seat '+i);assert.equal(g.bal.length,4);assert.ok(g.log[0].includes('Player Order Cash Balancing'))});
t('amounts are multiples of $5 and scale with start cash',()=>{const a=mk(3,{orderCash:true,startCash:1000}),b=mk(3,{orderCash:true,startCash:3000});assert.ok(a.bal.every(x=>x%5===0));assert.ok(b.bal[2]>a.bal[2]*2.5)});
t('not used in team games',()=>{const g=mk(4,{orderCash:true,teams:'2v2'});assert.ok(!g.bal)});
t('all maps and player counts produce sane amounts',()=>{for(const map of ['std','big','quick','grand','wild'])for(let k=2;k<=8;k++){const g=mk(k,{orderCash:true,map});assert.ok(g.bal[k-1]>0&&g.bal[k-1]<1500,map+k+' '+g.bal[k-1])}});
t('rule survives cleanRules and rejects junk',()=>{assert.equal(G.cleanRules({orderCash:true}).orderCash,true);assert.equal(G.cleanRules({orderCash:'yes'}).orderCash,false)});
t('amounts shown to players',()=>{const g=mk(2,{orderCash:true,map:'grand',startCash:1250});console.log('  grand 2p +$'+g.bal[1]);assert.ok(g.bal[1]>=50&&g.bal[1]<=90)});
