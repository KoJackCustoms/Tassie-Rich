const G=require('./pkg/game.js');let ok=1;const chk=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=0};
for(const [th,amt,txt] of [['bne',200,/boob job/],['tassie',50,/payslips/]]){
 const g=G.newGame(['A','B'],{theme:th,map:'std'});G.useTheme(g);const p=g.players[0];p.cash=1500;const c0=1500,ev=[];
 G.dev?0:0;
 // draw card 9 via dev-free path: engine doesn't export drawCard, so use the card event text
 const d=require('./pkg/game.js');
 const idx=9;
 const r=G.dev(g,ev,{op:'event',kind:'card',idx:9,p:0,tile:0});if(r)console.log('dev err',r);
 const t=(ev.find(e=>e.t==='card')||{}).text||'';
 chk(th+' card 9 text',txt.test(t));chk(th+' card 9 charged $'+amt,c0-p.cash===amt);
}
G.useTheme(G.newGame(['A','B'],{theme:'tassie',map:'std'}));process.exit(ok?0:1)
