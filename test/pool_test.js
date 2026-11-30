const G=require('./pkg/game.js');let ok=1;const chk=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)ok=0};
const mk=(pool)=>{const list=[{name:'A',team:0},{name:'B',team:0},{name:'C',team:1},{name:'D',team:1}].map((p,i)=>({...p,color:'#'+i}));
 const g=G.newGame(list,G.cleanRules({teams:'2v2',teamPool:pool,startCash:1500}));g.tnames=['Reds','Blues'];return g};
let g=mk(true);
chk('pool start 3000',g.players[0].cash===3000&&g.players[1].cash===3000&&g.players[2].cash===3000);
g.players[0].cash-=100;chk('shared change',g.players[1].cash===2900&&g.players[2].cash===3000);
chk('net worth splits pool',G.netWorth(g,0)+G.netWorth(g,1)===2900);
chk('bail refused',/pooled/.test(G.doBail(g,0,1)||''));
const g2=JSON.parse(JSON.stringify(g));G.fixPool(g2);g2.players[1].cash-=50;chk('survives save/load',g2.players[0].cash===2850&&g2.pool[0]===2850);
let h=mk(false);chk('off: own cash',h.players[0].cash===1500);h.players[0].cash-=100;chk('off: separate',h.players[1].cash===1500);
G.useTheme(g);
g.players[0].out=true;chk('net worth after one out',G.netWorth(g,1)===2900);
G.useTheme(h);process.exit(ok?0:1)
