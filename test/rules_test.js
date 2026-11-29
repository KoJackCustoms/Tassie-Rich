process.env.TR_SAVE='0';
const G=require('./pkg/game.js');const assert=require('assert');
const mk=()=>{const g=G.newGame([{name:'A',color:'#111'},{name:'B',color:'#222'}],G.cleanRules({}));return g};
let ok=0;const t=(n,f)=>{try{f();console.log('PASS',n);ok++}catch(e){console.log('FAIL',n,e.message)}};
t('doubles: roll again',()=>{const g=mk();g.force=[2,2];const ev=[];G.doRoll(g,ev,false);assert.equal(g.cur,0);assert.equal(g.dbl,1);assert.equal(g.phase,'roll');});
t('three doubles -> Risdon without moving',()=>{const g=mk();for(const d of [[1,1],[2,2]]){g.force=d;G.doRoll(g,[],false);if(g.phase!=='roll'){G.endOrAgain(g)}}
 const pos=g.players[0].pos;g.force=[3,3];const ev=[];G.doRoll(g,ev,false);assert.equal(g.players[0].pos,10);assert.equal(g.players[0].jail,1);assert.equal(g.cur,1);assert.equal(g.phase,'roll');assert.equal(g.dbl,0)});
t('non-doubles resets and allows end',()=>{const g=mk();g.force=[1,1];G.doRoll(g,[],false);g.force=[1,2];G.doRoll(g,[],false);assert.equal(g.dbl,0);});
t('next player in Risdon gets jail phase',()=>{const g=mk();g.players[1].pos=10;g.players[1].jail=1;G.endTurn(g);assert.equal(g.cur,1);assert.equal(g.phase,'jail')});
t('pay $50: out, turn ends',()=>{const g=mk();g.cur=0;g.players[0].pos=10;g.players[0].jail=1;g.phase='jail';const c=g.players[0].cash;const e=G.doJailPay(g,0,[]);assert.equal(e,null);assert.equal(g.players[0].cash,c-50);assert.equal(g.players[0].jail,0);assert.equal(g.cur,1)});
t('jail doubles: leave and move',()=>{const g=mk();g.cur=0;g.players[0].pos=10;g.players[0].jail=1;g.phase='jail';g.force=[2,2];G.doJailRoll(g,0,[],false);assert.equal(g.players[0].jail,0);assert.equal(g.players[0].pos,14);assert.notEqual(g.cur,1&&-1)});
t('jail fail stays, turn ends; third fail pays and moves',()=>{const g=mk();g.cur=0;const p=g.players[0];p.pos=10;p.jail=1;g.phase='jail';
 g.force=[1,2];G.doJailRoll(g,0,[],false);assert.equal(p.jail,1);assert.equal(g.cur,1);g.cur=0;g.phase='jail';
 g.force=[1,2];G.doJailRoll(g,0,[],false);assert.equal(p.jail,1);g.cur=0;g.phase='jail';
 const c=p.cash;g.force=[1,2];G.doJailRoll(g,0,[],false);assert.equal(p.jail,0);assert.ok(p.pos!==10);assert.ok(p.cash<=c-50+200)});
t('cannot afford: buy popup not auction',()=>{const g=mk();const p=g.players[0];p.cash=10;p.pos=1;g.force=[1,0]; // land on tile 1? use direct land
 p.pos=0;g.force=[0,1];g.force=[1,2];G.doRoll(g,[],false);/* lands tile 3 */assert.equal(g.pending,3);assert.equal(g.phase,'buy');assert.ok(!g.auction)});
t('maxPlayers 8 allowed',()=>{assert.equal(G.cleanRules({maxPlayers:8,map:'std'}).maxPlayers,8);assert.equal(G.cleanRules({maxPlayers:7,map:'big'}).maxPlayers,7)});
t('trade note stored',()=>{const g=mk();g.own[1]={o:0,l:0};const e=G.tradeOffer(g,0,1,{cash:0,tiles:[1]},{cash:50,tiles:[]},undefined,0,'hello <b>');assert.equal(e,null);assert.equal(g.trades[0].note,'hello b')});
console.log(ok+' passed');
t('negative-balance player can receive cash and counter',()=>{const g=mk();g.players[1].cash=-200;const e=G.tradeOffer(g,0,1,{cash:300,tiles:[]},{cash:0,tiles:[]});assert.equal(e,null);const id=g.trades[0].id;
 const e2=G.tradeAccept(g,1,id);assert.equal(e2,null);assert.equal(g.players[1].cash,100);assert.equal(g.players[0].cash,1200);
 const g2=mk();g2.players[1].cash=-200;G.tradeOffer(g2,0,1,{cash:300,tiles:[]},{cash:0,tiles:[]});const e3=G.tradeOffer(g2,1,0,{cash:0,tiles:[]},{cash:350,tiles:[]},undefined,g2.trades[0].id);assert.equal(e3,null)});
t('paying more than you have still blocked',()=>{const g=mk();g.players[1].cash=100;const e=G.tradeOffer(g,1,0,{cash:500,tiles:[]},{cash:0,tiles:[]});assert.ok(e)});
