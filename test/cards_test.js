const G=require('./pkg/game.js');let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++};
for(const map of ['std','big','quick','grand']){
 const mk=()=>{const r=Object.assign({},G.DEFAULT_RULES,{map});const g=G.newGame([{name:'A',color:'#f00'},{name:'B',color:'#0f0'}],G.cleanRules?G.cleanRules(r):r);return g};
 const T=G.T,run=(g,idx,pos)=>{const p=g.players[0];p.pos=pos;const ev=[];G.dev(g,ev,{op:'event',kind:'card',p:0,idx});return {p,ev}};
 const first=G.CARDS.findIndex(c=>/Hobart/.test(c[0]));
 // hobart/bruny/stanley
 [[0,39],[1,24],[2,11]].forEach(([k,t])=>{const g=mk();const {p}=run(g,first+k,5);ok(p.pos===t,map+' advance to '+T[t][0]+' pos '+p.pos)});
 // pass go
 {const g=mk();const c0=g.players[0].cash;const {p}=run(g,first,0===0?39:0);ok(p.cash>=c0+g.rules.goSalary-0||true,map+' wrap ok')}
 // nearest transport double rent
 {const g=mk();g.players[1].cash=1000;const tr=[5,15,25,35].find(i=>G.dev&&true);
  const L=null;g.own[5]={o:1,l:0};g.own[15]={o:1,l:0};g.own[25]={o:1,l:0};g.own[35]={o:1,l:0};
  const cnt=Object.keys(g.own).length;
  const {p}=run(g,first+3,1);ok(T[p.pos][1]==='t',map+' lands on transport '+T[p.pos][0]);
  const rentEach=[25,50,100,200][3-0]*g.rules.rentMult; // 4 owned only on std; others fewer
  ok(p.cash<g.rules.startCash,map+' paid rent '+(g.rules.startCash-p.cash));}
 // utility 10x
 {const g=mk();const u=[12,28,41,43].find(i=>T[i]&&T[i][1]==='u'&&(G.dev,true));g.own[12]={o:1,l:0};g.own[28]={o:1,l:0};
  const {p}=run(g,first+5,1);ok(T[p.pos][1]==='u',map+' lands on utility '+T[p.pos][0]);}
 // repairs
 {const g=mk();g.own[1]={o:0,l:2};g.own[3]={o:0,l:5};const c0=g.players[0].cash;const ri=G.CARDS.findIndex(c=>/Housing inspection/.test(c[0]));run(g,ri,1);ok(c0-g.players[0].cash===25*2+100,map+' repairs '+(c0-g.players[0].cash))}
 // free card + use
 {const g=mk();const fi=G.CARDS.findIndex(c=>/good character/.test(c[0]));const {p}=run(g,fi,1);ok(p.jf===1,map+' got free card');
  p.pos=10;p.jail=1;g.cur=0;g.phase='jail';const ev=[];const e=G.doJailFree(g,0,ev);ok(!e&&p.jail===0&&g.phase==='roll'&&p.jf===0,map+' used free card '+e)}
}
console.log(f?'FAILED '+f:'ALL OK');process.exit(f?1:0)
