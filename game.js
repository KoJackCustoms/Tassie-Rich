'use strict';
// Tassie Rich game engine (server side, no dependencies)
const T=[["START","s"],["Zeehan","p",60,"br"],["PAYG Instalment","y"],["Queenstown","p",60,"br"],["Parks and Wildlife","n"],["Spirit of Tasmania","t",200],
["Bicheno","p",100,"lb"],["Centrelink","c"],["Swansea","p",100,"lb"],["Orford","p",120,"lb"],["Risdon","j"],
["Stanley","p",140,"pk"],["TasWater","u",150],["Smithton","p",140,"pk"],["Burnie","p",160,"pk"],["De Bruyns Transport","t",200],
["Devonport","p",180,"or"],["Mystery Box","m"],["Ulverstone","p",180,"or"],["Penguin","p",200,"or"],["Launceston Casino","f"],
["Richmond","p",220,"rd"],["Centrelink","c"],["Port Arthur","p",220,"rd"],["Bruny Island","p",240,"rd"],["Launceston Airport","t",200],
["Cataract Gorge","p",260,"yl"],["Bay of Fires","p",260,"yl"],["Aurora Energy","u",150],["Maria Island","p",280,"yl"],["Breath Test","g"],
["Deloraine","p",300,"gr"],["Battery Point","p",300,"gr"],["Mystery Box","m"],["Launceston","p",320,"gr"],["Wells Waggons","t",200],
["Centrelink","c"],["Salamanca","p",350,"bl"],["Tax Return","x",75],["Hobart","p",400,"bl"]];
const KN=[["Bayonet | Safari Mesh",60],["Gut Knife | Case Hardened",100],["Huntsman | Forest",85],["Flip Knife | Fade",140],["M9 Bayonet | Doppler",190],["Butterfly | Slaughter",220],["Karambit | Fade",250]];
const RAR=[["Mil-Spec","#4b69ff",7992],["Restricted","#8847ff",1598],["Classified","#d32ce6",320],["Covert","#eb4b4b",64],["Rare Special","#e4ae39",26]];
const MB=[[["MP7 | Cirrus",20],["MAC-10 | Heat",25],["SG 553 | Pulse",30],["Five-SeveN | Fowl Play",35]],[["M4A4 | Buzz Kill",75],["Desert Eagle | Ocean Drive",80],["AWP | Neo-Noir",90],["Glock-18 | Fade",120]],[["AK-47 | Redline",140],["M4A1-S | Cyrex",150],["USP-S | Neo-Noir",160]],[["AK-47 | Asiimov",260],["AWP | Hyper Beast",300],["M4A4 | Howl",400]],[["Karambit | Doppler",650],["Sport Gloves | Pandora's Box",750],["Butterfly Knife | Fade",900]]];
function rItem(){let r=rnd(10000),k=0;while(k<4&&r>=RAR[k][2]){r-=RAR[k][2];k++}const it=MB[k][rnd(MB[k].length)];return{n:it[0],v:it[1],c:RAR[k][1],rn:RAR[k][0]}}
const TC=[
[["Pocket money in an old Driza-Bone",{c:20}],["Pademelon returns your wallet",{c:30}],["Sold a trailer of firewood",{c:40}],["Parking fine in Salamanca",{c:-20}],["Scallop pie goes cold, you buy another",{c:-30}],["Possum chews through the ute wiring",{c:-40}],["Puggsy nicks your ute again",{c:-30}],["Puggsy returns your ute with a full tank",{c:30}],["Tax refund lands and it is actually correct",{c:20}],["Consultancy gig: you told a mate to 'just add a deck'",{c:25}],["Second prize at the Agfest best-groomed sheep (you entered the sheep)",{c:10}],["You sell your Tassie Salmon shares right before the pen collapses",{c:50}],["Bulk-billing clinic is now a $50 gap fee",{c:-50}],["Your mum raids your wallet to buy smokes",{c:-50}],["Your birthday: the Hadspen pub chips in $10 each",{each:10}]],
[["Raffle win at the footy",{c:80}],["Abalone side hustle",{c:100}],["Ute needs a new tyre",{c:-80}],["Huon flood clean-up",{c:-100}],["Mates owe you a carton",{c:90}],["Speeding fine on the Midland Hwy",{c:-90}],["Holiday fund matures: you can finally afford the Bruny ferry",{c:100}],["Life insurance matures. The funeral director looks very sad",{c:100}],["Great-aunt in Evandale leaves you $100 and a cat",{c:100}],["Ambulance ride down from Cradle Mountain",{c:-100}]],
[["Power bill refund",{c:180}],["Wine tour tips",{c:220}],["Tourist hits your ute on the Tasman Hwy",{c:-180}],["Devil gets into the shed",{c:-220}],["Leatherwood honey sells out",{c:200}],["Your grown-up daughter wants a boob job and you're the guarantor",{c:-200}],["Bank error in your favour. The teller just shrugs",{c:200}],["Council makes you fix the road outside every property you own: $40 per house, $115 per hotel",{rep:[40,115]}],["Puggsy's mate owes you a favour. Keep this card to get out of Risdon free",{free:1}]],
[["Crayfish boat comes in",{c:250}],["Your birthday: every player chips in $50",{each:50}],["Bushfire season, insurance won't cover it",{c:-250}],["Caught at the border with an apple. Go to Gaol",{jail:1}],["Puggsy names you as his getaway driver. Go to Gaol",{jail:1}],["Spirit of Tasmania gets you home early. Advance to Start and have a spin",{go:1}],["Shout the whole pub: pay $50 to each player",{each:-50}]],
[["You found a living thylacine!",{c:250}],["The pokies eat your whole pay packet",{c:-250}],["Hobart land boom: you bought in 1998",{c:250}],["Ute swept off the Bridgewater Causeway",{c:-250}]]];

const BNE={jail:'Wacol',won:'Brisbane',casino:'Queens Wharf',
names:{1:'Inala',3:'Woodridge',4:'Service QLD',5:'SeaLink',6:'Goodna',8:'Leichhardt',9:'Booval',10:'Wacol',11:'North Lakes',12:'Urban Utilities',13:'Chermside',14:'Aspley',15:'Brisbane Airport',16:'Eaglyby',18:'Beenleigh',19:'Daisy Hill',20:'Queens Wharf',21:'Redland Bay',23:'Cleveland',24:'Capalaba',25:'Roma Street Station',26:'Fortitude Valley',27:'South Bank',28:'Energex',29:'Kangaroo Point',31:'Manly',32:'Cannon Hill',34:'Sunnybank',35:'TransLink',37:'New Farm',39:'Hamilton',40:'Wynnum',42:'Strathpine',43:'Seqwater',45:'Bribie Island',46:'Coorparoo',47:'Ascot',48:'Redcliffe',49:'Ipswich',50:'Moreton Island',51:'Lota',52:'Redbank',60:'Clem7 Tunnel',61:'Service QLD',62:'Service QLD',63:'Mt Coot-tha',64:'Mt Gravatt',65:'Mt Ommaney',66:'Story Bridge',67:'Victoria Bridge',68:'Go Between Bridge',69:'Stradbroke Island'},
cards:{9:"Your grown-up daughter wants a boob job and you're the guarantor. Pay $200.",27:"Mandatory interview at the Gold Coast office. Take the first Public Transport after Start. If you pass Start, collect salary.",6:"Family reunion in Inala. Everyone is a cousin on the same claim. Collect $20 from each.",11:"Two hours in the queue at the Woolloongabba office. Miss a turn.",14:"Your mate borrows your ute and the cops blame you. Go to Risdon.",15:"Your mate shouts you a pie to say sorry for the ute. Collect $40.",17:"Centrelink wants to see you in person at head office. Advance to Hamilton. If you pass Start, collect salary.",18:"Your appointment has been moved to the Capalaba bus stop. Advance to Capalaba. If you pass Start, collect salary.",19:"Mandatory job interview in North Lakes. Advance to North Lakes. If you pass Start, collect salary.",23:"Dividend arrives from your $2 of Moreton Bay bug shares. Collect $50.",26:"Pinged for doing 63 in a 60 zone on the Gateway Motorway. Pay $15.",28:"You are elected chairman of the Broncos supporters club. Pay each player $50."},
nature:["Your rego sticker has been expired since March. Pay $20 for the reminder notice.", "Service QLD finds an unclaimed refund in your name. Collect $60.", "You lost your licence at the pub. Pay $40 for a replacement card.", "You forgot to renew your rego on time. Pay $50 late fee.", "\"Mate, that's not a roadworthy, that's a hazard!\" The inspector fails your ute. Pay $150 in repairs.", "You sell a personalised plate that reads BNE-LEGEND. Collect $80.", "The photo on your licence looks like a hostage video. Pay $30 to retake it.", "You pass your driving test first go without crying. Collect $120.", "Your CTP green slip refund finally clears. Collect $100.", "Your queue ticket is 214 numbers away. Miss a turn.", "You help the whole street fill out their forms and they chip in $20 each. Collect $20 from each player.", "Come back with proof of address. Go back 3 spaces.", "Your toll road debt is waived after a lucky error. Collect $150.", "Your CTP green slip is due again. Pay $25 for the paperwork.", "The self-service kiosk eats your $10 note. Pay $10.", "You pay $60 for a personalised plate that Service QLD rejects as offensive.", "Your paperwork is finally approved. Advance to Start.", "A mate vouches for you with a glowing character reference. Keep this card to get out of Wacol free.", "Council compliance audit: every property you own needs a fresh certificate. Pay $40 per house and $115 per hotel.", "Your rego refund gets processed twice. Bank error in your favour. Collect $200.", "Blue Card application fee. Pay $50.", "Your car is impounded and the release fee is steep. Pay $100.", "Your great-uncle leaves you $100 and his vintage number plates. Collect $100.", "Your birthday: the whole queue sings and each player gives you $10."],
tc:[["Pocket money in an old Rip Curl hoodie","A friendly bin chicken returns your wallet","Sold a trailer of mulch at the Rocklea markets","Parking fine in Fortitude Valley","Smashed avo and a flat white. Ouch","Brush turkey wrecks your veggie patch","The SeaLink ferry leaves without you. Taxi home","Go card refund hits your account","Tax refund lands and it is actually correct","Consultancy gig: you told a mate to 'just add a pool'","Second prize at the Ekka best-groomed sheep (you entered the sheep)","You sell your Olympic-hype shares at the peak","Bulk-billing clinic is now a $50 gap fee","Your mum raids your wallet to buy smokes","Your birthday: the pub in Paddington chips in $10 each"],
["Raffle win at the Broncos game","Mud crab side hustle","Ute needs a new tyre","Brisbane River flood clean-up","Mates owe you a carton of XXXX","Speeding fine on the Gateway Motorway","Holiday fund matures: you can finally afford the Straddie barge","Life insurance matures. The funeral director looks very sad","Great-aunt in Toowoomba leaves you $100 and a cat","Ambulance ride back from Mount Coot-tha"],
["Power bill refund from Energex","Brewery tour tips","Tourist hits your ute on the Pacific Motorway","Flying foxes get into the mango tree","Macadamia honey sells out at the West End markets","Council rates catch up with you","Bank error in your favour. The teller just shrugs","Council makes you fix the road outside every property you own: $40 per house, $115 per hotel","A mate from the Valley owes you a favour. Keep this card to get out of Wacol free"],
["Moreton Bay bug boat comes in","Your birthday: every player chips in $50","Flood season, insurance won't cover it","Caught at the airport with an apple. Go to Wacol","A mate names you as his getaway driver. Go to Wacol","The SeaLink ferry gets you home early. Advance to Start and have a spin","Shout the whole pub: pay $50 to each player"],
["You found a tradie who shows up on time!","The pokies eat your whole pay packet","Brisbane land boom: you bought in 1998","Ute swept off Breakfast Creek Road in a flash flood"]]};
const tcEff=e=>e.free?'Get Out of Risdon Free card':e.rep?'Pay $'+e.rep[0]+' per house, $'+e.rep[1]+' per hotel':e.c>0?'Collect $'+e.c:e.c<0?'Pay $'+(-e.c):e.each>0?'Collect $'+e.each+' from each player':e.each<0?'Pay $'+(-e.each)+' to each player':e.jail?'Go to Gaol':'Advance to Start and have a spin';
const tcGood=e=>e.c>0||e.each>0||!!e.go||!!e.free;
function tcFill(){let r=Math.floor(Math.random()*10000),k=0;while(k<4&&r>=RAR[k][2]){r-=RAR[k][2];k++}const c=TC[k][Math.floor(Math.random()*TC[k].length)];return{n:c[0],e:c[1],k,c:RAR[k][1],rn:RAR[k][0]}}
function tcPick(th){const all=[];TC.forEach((t,k)=>t.forEach((c,j)=>all.push([k,c,j])));const[k,c,j]=all[Math.floor(Math.random()*all.length)];return{n:(th&&BNE.tc[k]&&BNE.tc[k][j])||c[0],e:c[1],k,c:RAR[k][1],rn:RAR[k][0]}}
function tcPickOld(){let r=Math.floor(Math.random()*10000),k=0;while(k<4&&r>=RAR[k][2]){r-=RAR[k][2];k++}const c=TC[k][Math.floor(Math.random()*TC[k].length)];return{n:c[0],e:c[1],k,c:RAR[k][1],rn:RAR[k][0]}}

const RT={1:[2,10,30,90,160,250],3:[4,20,60,180,320,450],6:[6,30,90,270,400,550],8:[6,30,90,270,400,550],9:[8,40,100,300,450,600],11:[10,50,150,450,625,750],13:[10,50,150,450,625,750],14:[12,60,180,500,700,900],16:[14,70,200,550,750,950],18:[14,70,200,550,750,950],19:[16,80,220,600,800,1000],21:[18,90,250,700,875,1050],23:[18,90,250,700,875,1050],24:[20,100,300,750,925,1100],26:[22,110,330,800,975,1150],27:[22,110,330,800,975,1150],29:[24,120,360,850,1025,1200],31:[26,130,390,900,1100,1275],32:[26,130,390,900,1100,1275],34:[28,150,450,1000,1200,1400],37:[35,175,500,1100,1300,1500],39:[50,200,600,1400,1700,2000]};
const BC={br:50,lb:50,pk:100,or:100,rd:150,yl:150,gr:200,bl:200};
const RIDE_MAX=3;

// ---- Large map (48 tiles): tiles 40..50 only exist on the large board
T.push(["Sheffield","p",100,"tl"],["Mystery Box","m"],["Wynyard","p",150,"pk"],["Tas Petroleum","u",150],["Mystery Box","m"],["Coles Bay","p",260,"cg"],["Elizabeth Town","p",310,"gr"],["Sandy Bay","p",375,"bl"],["Railton","p",100,"tl"],["Bicheno","p",130,"lb"],["Cataract Gorge","p",260,"cg"],["Latrobe","p",110,"tl"],["Swansea","p",120,"lb"]);
BC.tl=50;BC.cg=150;
{const pts=Object.keys(RT).map(i=>[T[i][2],RT[i]]).sort((a,b)=>a[0]-b[0]);
 const f=p=>{let lo=pts[0],hi=pts[pts.length-1];for(const q of pts)if(q[0]<=p)lo=q;for(const q of pts)if(q[0]>=p){hi=q;break}
  if(lo[0]===hi[0])return lo[1].slice();const t=(p-lo[0])/(hi[0]-lo[0]);return lo[1].map((v,k)=>{const x=v+(hi[1][k]-v)*t;return k?Math.round(x/5)*5:Math.round(x)})};
 [40,42,45,46,47,48,49,50,51,52].forEach(i=>{RT[i]=f(T[i][2])})}
// ---- Mega map (60 tiles, 3 players): 12 colour sets, wormholes, Devil's Lane and weather
T.push(["Centrelink","c"],["Centrelink","c"],["Centrelink","c"],["Mystery Box","m"],["Mystery Box","m"],["Wormhole","w"],["Wormhole","w"],["Devil's Lane","v"],["Parks and Wildlife","n"],["Parks and Wildlife","n"],
 ["Cradle Mountain","p",290,"pu"],["Lake St Clair","p",290,"pu"],["Strahan","p",310,"pu"],["Rosebery","p",330,"sv"],["Tullah","p",340,"sv"],["Mount Lyell","p",360,"sv"],["Freycinet","p",270,"cg"]);
BC.pu=150;BC.sv=200;
[53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69].forEach(i=>{if(T[i][1]==='p'){const p=T[i][2],pts=Object.keys(RT).map(k=>[T[k][2],RT[k]]).sort((a,b)=>a[0]-b[0]);let lo=pts[0],hi=pts[pts.length-1];for(const q of pts)if(q[0]<=p)lo=q;for(const q of pts)if(q[0]>=p){hi=q;break}
 RT[i]=lo[0]===hi[0]?lo[1].slice():lo[1].map((v,k)=>{const t=(p-lo[0])/(hi[0]-lo[0]);const x=v+(hi[1][k]-v)*t;return k?Math.round(x/5)*5:Math.round(x)})}});
const LOOP={std:[0,1,4,3,2].concat(Array.from({length:35},(_,i)=>i+5)),big:[0,1,4,3,2,40,5,48,51,7,52,49,10, 11,13,12,42,14,15,16,17,18,43,19,20, 21,22,23,44,24,25,50,45,28,27,29,30, 31,32,33,46,34,35,37,36,47,38,39],
 wild:[0,1,2,3,53,5,40,56,48,51,58,6,8,7,9, 10,11,12,13,14,15,17,16,18,19,61,45,69,59,54, 20,21,22,23,24,25,26,27,28,29,60,63,64,57,65, 30,31,32,33,34,35,36,66,67,68,62,37,38,39,55],
 quick:[0,1,7,3,5,6, 10,9,11,12,14,4, 20,16,17,19,15,21, 30,24,22,37,38,39],
 grand:[0,1,2,3,4,5,6,7, 10,9,11,12,14,15,16,17, 20,19,21,22,24,25,27,28, 30,29,31,33,34,37,38,39]};
const LIDX={},NXT={};for(const m in LOOP){LIDX[m]={};NXT[m]={};LOOP[m].forEach((t,k)=>{LIDX[m][t]=k;NXT[m][t]=LOOP[m][(k+1)%LOOP[m].length]})}
const mapOf=g=>{const m=g&&g.rules&&g.rules.map;return m==='big'||m==='quick'||m==='grand'||m==='wild'?m:'std'};
const nxt=(g,p)=>NXT[mapOf(g)][p];
const prv=(g,p,n)=>{const L=LOOP[mapOf(g)],k=LIDX[mapOf(g)][p];return L[((k-n)%L.length+L.length)%L.length]};
const onMap=(g,i)=>LIDX[mapOf(g)][i]!==undefined;
const setTiles=(g,grp)=>T.map((t,i)=>i).filter(i=>T[i][3]===grp&&onMap(g,i));

/* Player Order Cash Balancing: per-seat step as a fraction of start cash, calibrated by bot simulation (see BALTAB_NOTE) */
const BALTAB={"std":{"2":0.03,"3":0.035,"4":0.04,"5":0.045,"6":0.05,"7":0.055,"8":0.06},"big":{"2":0.014,"3":0.022,"4":0.029,"5":0.037,"6":0.044,"7":0.052,"8":0.06},"quick":{"2":0.063,"3":0.077,"4":0.091,"5":0.091,"6":0.091,"7":0.091,"8":0.091},"grand":{"2":0.047,"3":0.052,"4":0.057,"5":0.057,"6":0.057,"7":0.057,"8":0.057},"wild":{"2":0.019,"3":0.022,"4":0.022,"5":0.023,"6":0.025,"7":0.026,"8":0.028}};
function balBonus(r,n){n=Math.max(2,Math.min(8,n|0));const z=Array(n).fill(0);if(!r||!r.orderCash||(r.teams&&r.teams!=='off'))return z;const tab=BALTAB[r.map]||BALTAB.std;let f=tab[n];if(f==null){const ks=Object.keys(tab).map(Number).sort((a,b)=>a-b);if(!ks.length)return z;f=tab[ks[ks.length-1]]}return z.map((_,k)=>Math.round(k*f*r.startCash/5)*5)}

const COLORS=['#7c3aed','#e11d48','#0ea5e9','#65a30d','#f59e0b','#db2777','#14b8a6','#ea580c','#475569','#92400e'];
const BOT_NAMES=['Thylacine','Wombat','Quoll','Pademelon','Echidna','Bettong'];
const DEFAULT_RULES={startCash:1500,goSalary:200,maxPlayers:4,rentMult:1,fullSetDouble:true,casino:true,pokies:true,auctions:true,trading:true,jailDouble:false,fastStart:false,teams:'off',teamPool:false,teamPick:'choose',orderCash:false,map:'std',theme:'tassie',turnLimit:0};
const TEAMCFG={'2v2':[2,2],'2v2v2':[3,2],'2v2v2v2':[4,2],'3v3':[2,3],'4v4':[2,4]},TEAMNAMES=['Team Devils','Team Wallabies','Team Wombats','Team Platypus'];
const rnd=n=>Math.floor(Math.random()*n);
const pk=(v,a,d)=>a.includes(v)?v:d;
function cleanRules(r){r=r||{};const q=cleanRules0(r);if(TEAMCFG[q.teams])q.teamPool=true;if(TEAMCFG[q.teams]){q.maxPlayers=TEAMCFG[q.teams][0]*TEAMCFG[q.teams][1]}return q}
function cleanRules0(r){return{
 startCash:pk(+r.startCash,[1000,1250,1500,2000,3000],1500),goSalary:pk(+r.goSalary,[100,150,175,200,300,500],200),
 map:pk(r.map,['std','big','quick','grand','wild'],'std'),maxPlayers:pk(+r.maxPlayers,[2,3,4,5,6,7,8],r.map==='quick'||r.map==='grand'?2:r.map==='wild'?3:4),turnLimit:pk(+r.turnLimit,[0,20,30,40,50],0),rentMult:pk(+r.rentMult,[0.5,1,1.25,1.5,2],1),
 theme:pk(r.theme,['tassie','bne'],'tassie'),fullSetDouble:r.fullSetDouble!==false,casino:r.casino!==false,pokies:r.pokies!==false,auctions:r.auctions!==false,trading:r.trading!==false,jailDouble:r.jailDouble===true,fastStart:r.fastStart===true,teams:pk(r.teams,['off','2v2','2v2v2','2v2v2v2','3v3','4v4'],'off'),teamPool:r.teamPool===true,orderCash:r.orderCash===true,teamPick:pk(r.teamPick,['choose','random'],'choose')}}
function newGame(list,rules){const g0=newGame0(list,rules);if(g0.rules.fastStart){g0.ff=true;log(g0,'Fast start: auto-playing until 60% of properties are owned.')}{const b=balBonus(rules,g0.players.length);if(g0.players.length>=2&&b.some(x=>x>0)){g0.players.forEach((p,i)=>{p.cash+=b[i]});g0.bal=b;log(g0,'Player Order Cash Balancing: '+g0.players.map((p,i)=>b[i]>0?p.name+' +$'+b[i]:null).filter(Boolean).join(', ')+' to even out the first-move advantage')}}if(g0.nt&&rules.teamPool){g0.pool=Array(g0.nt).fill(0);g0.players.forEach(p=>{g0.pool[p.team]+=rules.startCash});fixPool(g0)}return g0}
function fixPool(g){if(!g||!g.nt||!g.rules||!g.rules.teamPool)return;if(!g.pool){g.pool=Array(g.nt).fill(0);const seen={};g.players.forEach(p=>{if(!seen[p.team]){seen[p.team]=1;g.pool[p.team]=+p.cash||0}})}
 g.players.forEach(p=>{const d=Object.getOwnPropertyDescriptor(p,'cash');if(d&&d.get)return;Object.defineProperty(p,'cash',{get(){return g.pool[p.team]},set(v){g.pool[p.team]=v},enumerable:true,configurable:true})})}
function newGame0(list,rules){return{rules,nt:TEAMCFG[rules.teams]?TEAMCFG[rules.teams][0]:0,players:list.map((p,i)=>({ct:p.px?Math.max(0,list.findIndex(q=>q.pid&&q.pid===p.px)):i,name:p.name,color:p.color,bot:p.bot,team:p.team>=0?p.team:0,cash:rules.startCash,pos:0,jail:0,out:false})),
 own:{},trades:[],th:{},tid:0,auction:null,soft:false,gamble:false,spin:false,gs:null,cur:0,dice:[0,0],phase:'roll',pending:null,log:['Roll the dice to start.'],over:false,winner:null}}
function ST(g){if(!g.st){const n=g.players.length,z=()=>g.players.map(()=>0);g.st={nw:[],land:{},rin:z(),rout:z(),big:null,dbl:z(),jl:z(),pk:z(),gam:z(),gbw:z(),gbl:z(),box:z(),tr:0,auc:0,bld:z(),bt:{}}}return g.st}
function snap(g){const st=ST(g);st.nw.push([g.tn||0,g.players.map((p,i)=>p.out||TO(g,i)!==i?0:netWorth(g,i))]);if(st.nw.length>240){st.nw=st.nw.filter((_,k)=>k%2===0||k===st.nw.length-1)}}
const BASE_NAMES=T.map(t=>t[0]);let CURTH='tassie';
function useTheme(g){fixPool(g);const k=g&&g.rules&&g.rules.theme==='bne'?'bne':'tassie';if(k===CURTH)return;CURTH=k;T.forEach((t,i)=>{t[0]=k==='bne'&&BNE.names[i]!==undefined?BNE.names[i]:BASE_NAMES[i]})}
const isB=g=>!!(g&&g.rules&&g.rules.theme==='bne');
function thx(g,m){if(!isB(g))return m;return String(m).replace(/Risdon/g,BNE.jail).replace(/the Devil hauls them 10 tiles ahead/,'the Clem7 tunnel is empty and they fly 10 tiles ahead').replace(/is dragged 5 tiles back by the Devil/,'is stuck in Clem7 traffic and dragged 5 tiles back').replace(/wins Tasmania!/,'wins Brisbane!').replace(/Puggsy/g,'Davo')}
function log(g,m){m=thx(g,m);g.log.unshift(m);if(g.log.length>120)g.log.length=120}
const SETNAME={br:'Brown',lb:'Light blue',pk:'Pink',or:'Orange',rd:'Red',yl:'Yellow',gr:'Green',bl:'Blue',tl:'Teal',pu:'Purple',sv:'Silver',cg:'Lime',t:'Transport',u:'Utilities'};
function chkSets(g){if(!g||!g.own)return;const m={};T.forEach((t,i)=>{if(!onMap(g,i))return;const k=t[1]==='p'?t[3]:(t[1]==='t'||t[1]==='u')?t[1]:null;if(k)(m[k]=m[k]||[]).push(i)});
 const fs=g.fs||(g.fs={});for(const k in m){if(m[k].length<2)continue;const f=g.own[m[k][0]],o=f?f.o:-1,done=o>=0&&m[k].every(i=>g.own[i]&&g.own[i].o===o);
  if(done&&fs[k]!==o){fs[k]=o;if(g.players[o]&&!g.players[o].out)log(g,g.players[o].name+' completed the '+SETNAME[k]+' set ★')}else if(!done&&fs[k]!==undefined)delete fs[k]}}
const tname=(g,k)=>(g.tnames&&g.tnames[k])||TEAMNAMES[k]||('Team '+(k+1));
const TO=(g,pi)=>{if(!g.nt||!g.rules||!g.rules.teamPool)return pi;const p=g.players[pi];if(!p)return pi;const i=g.players.findIndex(x=>x.team===p.team&&!x.out);return i<0?pi:i};
const tmem=(g,pi)=>{if(!g.nt||!g.rules||!g.rules.teamPool)return g.players[pi]&&!g.players[pi].out?[pi]:[];const t=g.players[pi].team;return g.players.map((x,k)=>k).filter(k=>g.players[k].team===t&&!g.players[k].out)};
const mates=(g,a,b)=>!!g.nt&&a!==b&&g.players[a]&&g.players[b]&&g.players[a].team===g.players[b].team;
const mine=(g,w,o)=>!!w&&(w.o===o||mates(g,w.o,o));
const full=(g,o,grp)=>T.every((t,i)=>t[3]!==grp||!onMap(g,i)||mine(g,g.own[i],o));
const count=(g,o,ty)=>{let n=0;T.forEach((t,i)=>{if(t[1]===ty&&mine(g,g.own[i],o))n++});return n};
const WX={snow:{n:'Snow damage on the highlands',d:'Rent on teal, purple and silver sets halved',m:t=>['tl','pu','sv'].includes(t[3])?.5:0},flood:{n:'Flood damage on the coast',d:'Rent on light blue, lime and orange sets halved',m:t=>['lb','cg','or'].includes(t[3])?.5:0},heat:{n:'Heatwave',d:'Transport and utilities rent halved',m:t=>t[1]==='t'||t[1]==='u'?.5:0},clear:{n:'Clear skies',d:'Normal rent',m:()=>0}};
function rent(g,i,o){const t=T[i],w=g.own[i],s=o&&o.s||g.dice[0]+g.dice[1];let r;if(w.m)return 0;
 if(t[1]==='t')r=[25,50,100,200][count(g,w.o,'t')-1]*(o&&o.rx||1);
 else if(t[1]==='u')r=s*(o&&o.u10?10:(n=>n>2?20:n>1?10:4)(count(g,w.o,'u')));
 else{const R=RT[i];r=w.l?R[w.l]:R[0]*(g.rules.fullSetDouble&&full(g,w.o,t[3])?2:1)}
 {const wk=g.wx&&g.wx.k;if(wk&&WX[wk]){const m=WX[wk].m(t);if(m)r*=m}}
 return Math.max(1,Math.round(r*g.rules.rentMult))}
const bcost=i=>BC[T[i][3]];
function bust(g,p,solo){if(p.out)return;const pi=g.players.indexOf(p),tp=g.nt&&g.rules.teamPool;
 const kin=tp?g.players.map((x,k)=>k).filter(k=>g.players[k].team===p.team&&!g.players[k].out):[pi];
 if(tp&&solo&&kin.length>1){const ni=kin.find(k=>k!==pi);for(const i of Object.keys(g.own))if(g.own[i].o===pi)g.own[i].o=ni;
  p.out=true;p.pos=-1;p.debt=false;g.trades=g.trades.filter(t=>{if(t.from===pi){tst(g,t,'cancelled');return false}if(t.to===pi)t.to=ni;t.acc=(t.acc||[]).filter(k=>k!==pi);t.ap=(t.ap||[]).filter(k=>k!==pi);return true});
  if(g.auction&&g.auction.lead===pi){g.auction.lead=null;g.auction.bid=0}
  log(g,p.name+' has left their team. '+g.players[ni].name+' carries on.');return}
 const gone=new Set(kin);
 for(const i of Object.keys(g.own))if(gone.has(g.own[i].o))delete g.own[i];
 kin.forEach(k=>{const x=g.players[k];x.out=true;x.pos=-1;x.debt=false});
 g.trades=g.trades.filter(t=>{const k=!gone.has(t.from)&&!gone.has(t.to);if(!k)tst(g,t,'cancelled');return k});
 if(g.auction&&gone.has(g.auction.lead)){g.auction.lead=null;g.auction.bid=0}
 log(g,tp&&kin.length>1?tname(g,p.team)+' is bankrupt.':p.name+' is bankrupt.');
 const al=g.players.filter(x=>!x.out);
 if(g.nt){const live=[...new Set(al.map(x=>x.team))];if(live.length<=1){g.over=true;if(live.length){g.winTeam=live[0];g.winner=tname(g,live[0]);log(g,g.winner+' wins Tasmania!')}else{g.winner=null;log(g,'Game over.')}snap(g)}return}
 if(al.length<=1){g.over=true;g.winner=al[0]?al[0].name:null;log(g,al[0]?al[0].name+' wins Tasmania!':'Game over.');snap(g)}}
function pay(g,p,to,a){if(p.out)return;p.cash-=a;if(to)to.cash+=a;if(p.cash>=0)return;
 if(g.players[g.cur]===p&&!g.over){
  const aid=g.nt&&!p.bot&&!g.auto&&!(g.rules&&g.rules.teamPool)&&g.players.some((x,k)=>x!==p&&!x.out&&x.team===p.team&&(x.cash>0||hasAssets(g,x)));
  if((g.soft&&hasAssets(g,p))||aid){p.debt=true;if(!g.soft){g.phase='debt';g.gamble=false;g.spin=false}
   log(g,p.name+' is $'+(-p.cash)+' short and must raise cash'+(aid?' (a teammate can bail them out)':'')+'.');return}}
 liquidate(g,p)}
const hasAssets=(g,p)=>{const o=TO(g,g.players.indexOf(p));return Object.keys(g.own).some(i=>g.own[i].o===o&&(g.own[i].l>0||!g.own[i].m))};
const mval=i=>Math.round(T[i][2]/2),umcost=i=>Math.round(T[i][2]/2*1.1),hrefund=i=>Math.floor(bcost(i)/2);
const grp=(i,g)=>T[i][1]==='p'?T.map((t,k)=>k).filter(k=>T[k][1]==='p'&&T[k][3]===T[i][3]&&onMap(g,k)):[i];
const glv=(g,pi,i)=>grp(i,g).map(k=>g.own[k]&&g.own[k].o===TO(g,pi)?g.own[k].l:0);
function tst(g,t,st){if(g.th&&g.th[t.id])g.th[t.id].st=st}
function sweep(g){g.trades=g.trades.filter(t=>{const ok=validTrade(g,t,false);if(!ok)tst(g,t,'expired');return ok})}
function liquidate(g,p){const pi=g.players.indexOf(p);
 while(p.cash<0){const mine=Object.keys(g.own).map(Number).filter(i=>g.own[i].o===TO(g,pi));
  const hs=mine.filter(i=>g.own[i].l>0&&g.own[i].l>=Math.max(...glv(g,pi,i))).sort((a,b)=>T[b][2]-T[a][2]);
  if(hs.length){const i=hs[0];g.own[i].l--;p.cash+=hrefund(i);log(g,p.name+' sells a house on '+T[i][0]+' (+$'+hrefund(i)+')');continue}
  const ms=mine.filter(i=>!g.own[i].m).sort((a,b)=>T[b][2]-T[a][2]);
  if(ms.length){const i=ms[0];g.own[i].m=true;p.cash+=mval(i);log(g,p.name+' mortgages '+T[i][0]+' (+$'+mval(i)+')');continue}
  break}
 p.debt=false;if(p.cash<0)bust(g,p)}
const busy=(g)=>g.auction?'Wait for the auction to finish.':null;
function ownTurnOnly(g,pi,debtOk){const p=g.players[pi];if(g.cur===pi)return null;if(debtOk&&p&&(p.cash<0||p.debt))return null;return 'You can only do that on your own turn.'}
function doMortgage(g,pi,i){i=+i;const p=g.players[pi],w=g.own[i];if(g.over||g.auction)return 'Not now.';{const e=ownTurnOnly(g,pi,true);if(e)return e}
 if(!p||p.out||!w||w.o!==TO(g,pi))return "That isn't yours.";if(w.m)return 'Already mortgaged.';
 if(grp(i,g).some(k=>g.own[k]&&g.own[k].o===TO(g,pi)&&g.own[k].l>0))return 'Sell the houses on that colour first.';
 w.m=true;p.cash+=mval(i);log(g,p.name+' mortgages '+T[i][0]+' (+$'+mval(i)+')');return null}
function doUnmortgage(g,pi,i){i=+i;const p=g.players[pi],w=g.own[i];if(g.over||g.auction)return 'Not now.';{const e=ownTurnOnly(g,pi,false);if(e)return e}
 if(!p||p.out||!w||w.o!==TO(g,pi)||!w.m)return 'Not mortgaged.';const c=umcost(i);if(p.cash<c)return 'Paying off the mortgage costs $'+c+'.';
 w.m=false;p.cash-=c;log(g,p.name+' pays off the mortgage on '+T[i][0]+' (-$'+c+')');return null}
function doSellHouse(g,pi,i){i=+i;const p=g.players[pi],w=g.own[i];if(g.over||g.auction)return 'Not now.';{const e=ownTurnOnly(g,pi,true);if(e)return e}
 if(!p||p.out||!w||w.o!==TO(g,pi)||!(w.l>0))return 'No houses to sell.';
 if(w.l<Math.max(...glv(g,pi,i)))return 'Sell evenly: sell from the tile with the most houses first.';const hot=w.l===5,bt=ST(g).bt,undo=(bt[i]||0)>0,amt=undo?bcost(i):hrefund(i);if(undo)bt[i]--;w.l--;p.cash+=amt;log(g,p.name+' sells '+(hot?'a hotel':'a house')+' on '+T[i][0]+' (+$'+amt+(undo?', undone':'')+')');return null}
function autoSettle(g){if(g&&g.phase==='debt'){const p=g.players[g.cur];if(p&&!p.out&&p.cash>=0){p.debt=false;g.phase='act'}}}
function doSettle(g,pi){const p=g.players[pi];if(g.cur!==pi||g.phase!=='debt')return 'Not now.';
 if(p.cash<0)return 'You are still $'+(-p.cash)+' short.';p.debt=false;g.phase='act';return null}
function doBail(g,pi,to){if(!g.nt)return 'Not a team game.';if(g.rules.teamPool)return 'Your team money is already pooled.';const p=g.players[pi],d=g.players[to];if(!p||!d||p.out||d.out||!mates(g,pi,to))return 'You can only help a teammate.';if(g.over||g.cur!==to||g.phase!=='debt'||d.cash>=0)return 'They are not in debt.';
 const a=Math.min(-d.cash,p.cash);if(a<=0)return "You don't have any cash to give.";p.cash-=a;d.cash+=a;log(g,p.name+' bails '+d.name+' out with $'+a);return null}
function forfeit(g,pi){const p=g.players[pi];if(!p||p.out||g.over)return;log(g,p.name+' left the game and forfeits.');const mine=g.cur===pi;bust(g,p,true);if(mine&&!g.over){g.pending=null;g.phase='act';g.dbl=0;endTurn(g)}}
function doBankrupt(g,pi){const p=g.players[pi];if(g.cur!==pi||g.phase!=='debt')return 'Not now.';bust(g,p);if(!g.over)endTurn(g);return null}
/* ---- auctions ---- */
function startAuction(g,i,now){now=now||Date.now();if(g.auction||!g.rules.auctions||g.own[i]||!'ptu'.includes(T[i][1]))return false;ST(g).auc++;
 const lim={};g.players.forEach((p,k)=>{if(!p.bot||p.out)return;
  const completes=T[i][1]==='p'&&grp(i,g).filter(j=>j!==i).every(j=>g.own[j]&&g.own[j].o===TO(g,k));
  lim[k]=Math.round(T[i][2]*(0.65+Math.random()*0.5)*(completes?1.7:1))});
 g.auction={tile:i,bid:0,lead:null,ends:now+12000,lim};g.pending=null;log(g,'Auction: '+T[i][0]+' (list price $'+T[i][2]+')');return true}
function declineBuy(g,pi){const i=g.pending;g.pending=null;if(g.phase==='buy')g.phase='act';if(i!=null)startAuction(g,i)}
function auctionBid(g,pi,amt,now){now=now||Date.now();const a=g.auction,p=g.players[pi];if(!a)return 'No auction right now.';if(!p||p.out)return 'Not now.';
 amt=Math.trunc(+amt);if(!isFinite(amt))return 'Bad bid.';if(a.lead===pi)return 'You already lead.';
 if(amt<a.bid+10)return 'Bid at least $'+(a.bid+10)+'.';if(amt>p.cash)return "You don't have that much.";
 a.bid=amt;a.lead=pi;a.ends=Math.max(a.ends,now+6000);log(g,p.name+' bids $'+amt+' for '+T[a.tile][0]);return null}
function botAuction(g,now){const a=g.auction;if(!a)return false;
 for(const k of Object.keys(a.lim)){const pi=+k,p=g.players[pi];if(p.out||a.lead===pi||Math.random()>0.4)continue;
  const top=Math.min(a.lim[k],p.cash-30),nb=a.bid+10*(1+rnd(3));const bid=Math.min(nb,top);
  if(bid>=a.bid+10){return !auctionBid(g,pi,bid,now)}}
 return false}
function auctionSettle(g,now){const a=g.auction;if(!a||(now||Date.now())<a.ends)return false;g.auction=null;
 const p=a.lead!=null?g.players[a.lead]:null;
 if(p&&!p.out&&p.cash>=a.bid&&!g.own[a.tile]){p.cash-=a.bid;g.own[a.tile]={o:TO(g,a.lead),l:0};log(g,p.name+' wins '+T[a.tile][0]+' at auction for $'+a.bid)}
 else log(g,'Nobody bought '+T[a.tile][0]+'.');
 sweep(g);return true}
/* ---- trades ---- */
function tradeWhy(g,t,cash){const F=g.players[t.from],O=g.players[t.to];if(!F||!O||F.out||O.out||t.from===t.to||mates(g,t.from,t.to))return 'One of the teams is no longer in the game.';
 if(!t.give.cash&&!t.get.cash&&!t.give.tiles.length&&!t.get.tiles.length)return 'The offer is empty.';
 const fo=TO(g,t.from),to=TO(g,t.to);
 const ok=(tiles,o)=>tiles.every(i=>g.own[i]&&g.own[i].o===o);
 if(!ok(t.give.tiles,fo)||!ok(t.get.tiles,to))return 'A property in this trade has changed hands.';
 const hb=(tiles,o)=>tiles.some(i=>grp(i,g).some(k=>g.own[k]&&g.own[k].o===o&&g.own[k].l>0));
 if(hb(t.give.tiles,fo)||hb(t.get.tiles,to))return 'Sell the houses on those colours first.';
 if(cash){if(t.give.cash>0&&F.cash<t.give.cash)return (g.nt?tname(g,F.team):F.name)+" doesn't have $"+t.give.cash+' any more.';if(t.get.cash>0&&O.cash<t.get.cash)return (g.nt?tname(g,O.team):O.name)+" doesn't have $"+t.get.cash+'.'}return null}
function validTrade(g,t,cash){return !tradeWhy(g,t,cash)}
function cleanSide(x){x=x||{};const c=Math.max(0,Math.min(1e6,Math.trunc(+x.cash)||0));
 const tl=[...new Set((Array.isArray(x.tiles)?x.tiles:[]).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<T.length&&'ptu'.includes(T[i][1])))].slice(0,12);return{cash:c,tiles:tl}}
const sd=(g,k)=>g.nt?tname(g,g.players[k].team):g.players[k].name;
function thRec(g,t){g.th=g.th||{};const F=g.players[t.from],O=g.players[t.to],o=g.th[t.id]||{};g.th[t.id]=Object.assign(o,{id:t.id,from:t.from,to:t.to,give:t.give,get:t.get,st:o.st&&o.st!=='open'&&o.st!=='prep'?o.st:(t.stage==='prep'?'prep':'open'),re:o.re||0,fn:g.nt?sd(g,t.from):F.name,tn:g.nt?sd(g,t.to):O.name,fc:F.color,tc:O.color,note:t.note,stage:t.stage,by:t.by,ap:t.ap||[],acc:t.acc||[]})}
function tradeOpen(g,t){t.stage='open';t.acc=[];thRec(g,t);const F=g.players[t.from];
 log(g,t.re?F.name+' counters '+sd(g,t.to)+"'s offer with a new [[T"+t.id+"]]":(g.nt?F.name+' ('+sd(g,t.from)+')':F.name)+' offers '+sd(g,t.to)+' a [[T'+t.id+']]')}
function tradeOffer(g,from,to,give,get,now,counter,note){if(g.over)return 'Not now.';if(!g.rules.trading)return 'Trading is switched off.';
 const F=g.players[from],O=g.players[to];if(!F||!O||F.out||O.out||from===to)return g.nt?'Pick another team.':'Pick another player.';if(mates(g,from,to))return 'Pick another team.';
 const t={id:++g.tid,from,to:TO(g,to),give:cleanSide(give),get:cleanSide(get),at:now||Date.now(),note:String(note||'').replace(/[<>&"'`]/g,'').trim().slice(0,80),stage:'open',by:from,ap:[from],acc:[]};
 {const why=tradeWhy(g,t,false);if(why)return why}
 if(t.give.cash>0&&F.cash<t.give.cash)return "You don't have that much cash.";
 if(g.trades.filter(x=>x.from===from).length>=3)return 'You already have 3 open offers.';
 const orig=counter?g.trades.find(x=>x.id===+counter&&x.stage!=='prep'&&TO(g,x.to)===TO(g,from)&&TO(g,x.from)===TO(g,to)):null;
 if(orig){g.trades=g.trades.filter(x=>x!==orig);tst(g,orig,'countered');t.re=orig.id}
 g.trades.push(t);g.th=g.th||{};
 const need=g.nt?tmem(g,from).filter(k=>k!==from&&!g.players[k].bot&&g.players[k].ct!==F.ct):[];
 if(need.length){t.stage='prep';t.need=need}
 thRec(g,t);if(orig)g.th[t.id].re=orig.id;
 const ks=Object.keys(g.th);if(ks.length>60)delete g.th[ks[0]];
 if(t.stage==='open')tradeOpen(g,t);
 return null}
const sib=(g,pi)=>g.players.map((x,k)=>k).filter(k=>!g.players[k].out&&g.players[k].team===g.players[pi].team&&g.players[k].ct===g.players[pi].ct);
function tradeApprove(g,pi,id){const t=g.trades.find(x=>x.id===+id);if(!t||t.stage!=='prep')return 'That proposal is gone.';
 if(TO(g,pi)!==TO(g,t.from)||g.players[pi].out)return 'That is not your team’s proposal.';
 {const why=tradeWhy(g,t,false);if(why)return why}
 t.ap=t.ap||[];sib(g,pi).forEach(k=>{if(!t.ap.includes(k))t.ap.push(k)});
 const need=tmem(g,t.from).filter(k=>!g.players[k].bot);
 if(need.every(k=>t.ap.includes(k)))tradeOpen(g,t);else thRec(g,t);return null}
function tradeAmend(g,pi,id,give,get,note){const t=g.trades.find(x=>x.id===+id);if(!t||t.stage!=='prep')return 'That proposal is gone.';
 if(TO(g,pi)!==TO(g,t.from)||g.players[pi].out)return 'That is not your team’s proposal.';
 const n={from:t.from,to:t.to,give:cleanSide(give),get:cleanSide(get)};
 {const why=tradeWhy(g,n,false);if(why)return why}
 if(n.give.cash>0&&g.players[t.from].cash<n.give.cash)return 'Your team does not have that much cash.';
 t.give=n.give;t.get=n.get;if(note!==undefined)t.note=String(note||'').replace(/[<>&"'`]/g,'').trim().slice(0,80);
 t.by=pi;t.ap=sib(g,pi);
 const need=tmem(g,t.from).filter(k=>!g.players[k].bot);
 if(need.every(k=>t.ap.includes(k)))tradeOpen(g,t);else thRec(g,t);return null}
function tradeAccept(g,pi,id){const t=g.trades.find(x=>x.id===+id);if(!t||t.stage==='prep'||TO(g,t.to)!==TO(g,pi)||g.players[pi].out)return 'That offer is gone.';
 {const why=tradeWhy(g,t,true);if(why)return why}
 t.acc=t.acc||[];sib(g,pi).forEach(k=>{if(!t.acc.includes(k))t.acc.push(k)});
 const need=tmem(g,t.to);
 if(!need.every(k=>t.acc.includes(k))){thRec(g,t);log(g,g.players[pi].name+' accepts [[T'+t.id+']]. Waiting for '+need.filter(k=>!t.acc.includes(k)).map(k=>g.players[k].name).join(' and ')+'.');return null}
 const F=g.players[t.from],O=g.players[t.to],fo=TO(g,t.from),to=TO(g,t.to);F.cash+=t.get.cash-t.give.cash;O.cash+=t.give.cash-t.get.cash;
 t.give.tiles.forEach(i=>{g.own[i].o=to});t.get.tiles.forEach(i=>{g.own[i].o=fo});
 g.trades=g.trades.filter(x=>x!==t);tst(g,t,'accepted');ST(g).tr++;
 const d=t=>t.length?t.map(i=>T[i][0]).join(', '):'';
 log(g,sd(g,t.from)+' and '+sd(g,t.to)+' agree a [[T'+t.id+']]: '+[d(t.give.tiles),t.give.cash?'$'+t.give.cash:''].filter(Boolean).join(' + ')+' for '+[d(t.get.tiles),t.get.cash?'$'+t.get.cash:''].filter(Boolean).join(' + '));
 sweep(g);return null}
function tradeDecline(g,pi,id){const t=g.trades.find(x=>x.id===+id);if(!t)return 'That offer is gone.';const fm=TO(g,t.from)===TO(g,pi),tm=TO(g,t.to)===TO(g,pi);if(!fm&&!tm)return 'That offer is gone.';
 if(t.stage==='prep'&&!fm)return 'That offer is gone.';
 g.trades=g.trades.filter(x=>x!==t);
 if(t.stage==='prep'){tst(g,t,'withdrawn');return null}
 if(tm&&!fm){tst(g,t,'declined');log(g,g.players[pi].name+' declines '+sd(g,t.from)+"'s [[T"+t.id+"]]")}
 else{tst(g,t,'withdrawn');log(g,g.players[pi].name+' withdraws their [[T'+t.id+']] to '+sd(g,t.to))}return null}
function tval(g,pi,i,gain){let v=T[i][2]*(g.own[i]&&g.own[i].m?0.6:1);
 if(T[i][1]==='p'){const gr=grp(i,g),mine=gr.filter(j=>j!==i&&g.own[j]&&g.own[j].o===TO(g,pi)).length;
  if(mine===gr.length-1)v*=1.8;else if(!gain&&mine>=1&&gr.length>2)v*=1.1}return v}
function botTradeReply(g,t,bi){if(bi==null)bi=t.to;const B=g.players[bi];if(!B||!B.bot||B.out)return null;
 const inn=t.give.cash+t.give.tiles.reduce((a,i)=>a+tval(g,bi,i,true),0);
 const out=t.get.cash+t.get.tiles.reduce((a,i)=>a+tval(g,bi,i,false),0);
 return inn>=out*1.15&&B.cash-t.get.cash>=50?'accept':'decline'}
function buy(g,p){const i=p.pos,t=T[i];if(!t||!'ptu'.includes(t[1])||g.own[i]||p.cash<t[2])return false;
 p.cash-=t[2];g.own[i]={o:TO(g,g.players.indexOf(p)),l:0};log(g,p.name+' buys '+t[0]+' ($'+t[2]+')');g.pending=null;return true}
function netWorth(g,i){const p=g.players[i];let v=p.cash;const oo=TO(g,i);for(const k of Object.keys(g.own)){const w=g.own[k];if(w.o!==oo)continue;const t=T[k];v+=w.m?Math.round(t[2]/2):t[2];if(t[1]==='p'&&w.l)v+=w.l*bcost(+k)}return v}
function limitEnd(g){const L=g.rules.turnLimit;if(!L||g.over)return;const alive=g.players.filter(p=>!p.out).length;if((g.tn||0)<L*alive)return;
 if(g.nt){const tw=Array.from({length:g.nt},()=>0);const sn={};g.players.forEach((p,i)=>{if(!p.out&&!sn[p.team]){sn[p.team]=1;tw[p.team]+=netWorth(g,i)}});let bt=0;tw.forEach((v,k)=>{if(v>tw[bt])bt=k});g.over=true;g.winTeam=bt;g.winner=tname(g,bt);log(g,'Turn limit reached. '+g.winner+' wins with $'+tw[bt]+' in cash and property.');snap(g);return}
 let best=-Infinity,bi=-1;g.players.forEach((p,i)=>{if(p.out)return;const v=netWorth(g,i);if(v>best){best=v;bi=i}});
 if(bi<0)return;g.over=true;g.winner=g.players[bi].name;log(g,'Turn limit reached. '+g.winner+' wins with $'+best+' in cash and property.')}
function endTurn(g){if(g.over)return;if(g.pending!=null&&!g.own[g.pending]&&!g.auction&&g.rules.auctions!==false){const i=g.pending;g.pending=null;startAuction(g,i)}{const st=ST(g),q0=g.players[g.cur];if(q0&&inRisdon(q0))st.jl[g.cur]++;st.bt={}}g.tn=(g.tn||0)+1;snap(g);if(g.rules.map==='wild'&&g.tn%6===0){const ks=Object.keys(WX).filter(k=>k!==(g.wx&&g.wx.k)),k=ks[rnd(ks.length)];g.wx={k};log(g,'Weather: '+WX[k].n+'. '+WX[k].d+'.')}limitEnd(g);if(g.over){snap(g);return}let n=0;do{g.cur=(g.cur+1)%g.players.length;n++}while(g.players[g.cur].out&&n<20);g.dbl=0;const q=g.players[g.cur];g.phase=q&&q.jail>0&&q.pos===10?'jail':'roll';g.pending=null;g.gamble=false;g.spin=false}
function endOrAgain(g){const p=g.players[g.cur];if(g.dbl>0&&!p.jail&&!p.out&&!g.over){g.phase='roll';g.pending=null;return}endTurn(g)}
const SLOT_PAY=[1000,50,100,200,300];
function slotRoll(){const r=Math.random(),R=n=>1+rnd(4);let sym=-1,pay=0;
 if(r>=.5){if(r<.75){sym=1}else if(r<.9){sym=2}else if(r<.95){sym=3}else if(r<.99){sym=4}else sym=0;pay=SLOT_PAY[sym]}
 const grid=[[0,0,0],[0,0,0],[0,0,0]];
 if(sym===0)return{res:[0,0,0],grid:[[0,0,0],[0,0,0],[0,0,0]],pay};
 const row=()=>{let a;do{a=[R(),R(),R()]}while(a[0]===a[1]&&a[1]===a[2]);return a};
 const top=row(),mid=sym>0?[sym,sym,sym]:row(),bot=row();
 for(let k=0;k<3;k++)grid[k]=[top[k],mid[k],bot[k]];
 return{res:mid,grid,pay}}
const BAC=[['00.00',8,1],['00.01',4,1],['00.02',9,1],['00.03',4,1],['00.05',8,0],['00.06',15,0],['00.08',20,0],['00.12',17,0],['00.20',15,0]];
function breathRoll(){let r=Math.random()*100;for(const b of BAC){if(r<b[1])return{bac:b[0],pass:!!b[2]};r-=b[1]}return{bac:'00.20',pass:false}}
const warp=(g,p,ev,to)=>{p.pos=to;ev.push({t:'warp',p:g.players.indexOf(p),to})};
const LP=g=>LOOP[mapOf(g)];
function advTo(g,p,ev,auto,d,to,o){if(to==null||!onMap(g,to))return;const a=LIDX[mapOf(g)][p.pos],b=LIDX[mapOf(g)][to];
 if(b<=a){p.cash+=g.rules.goSalary;log(g,p.name+' passes Start and collects $'+g.rules.goSalary)}
 warp(g,p,ev,to);land(g,p,ev,auto,d+1,o)}
function nearest(g,p,ty){const L=LP(g),a=LIDX[mapOf(g)][p.pos];for(let k=1;k<=L.length;k++){const i=L[(a+k)%L.length];if(T[i][1]===ty)return i}return null}
function repairs(g,p,h,ho){let a=0;Object.keys(g.own).forEach(i=>{const w=g.own[i];if(w.o===g.players.indexOf(p)&&T[i][1]==='p'&&w.l)a+=w.l>=5?ho:w.l*h});log(g,p.name+(a?' pays $'+a+' in repairs':' owns no buildings, so repairs cost nothing'));if(a)pay(g,p,null,a)}
const free=(g,p)=>{p.jf=(p.jf||0)+1;log(g,p.name+' keeps a Get Out of Risdon Free card')};
const CARDS=[
 ["Your payment is finally approved after 3 hours on hold. Collect $100.",(g,p)=>{p.cash+=100}],
 ["Baby bonus claimed for the 5th time. Collect $100.",(g,p)=>{p.cash+=100}],
 ["Centrelink overpays you by mistake. Collect $150.",(g,p)=>{p.cash+=150}],
 ["Youth Allowance backpay lands. Collect $200.",(g,p)=>{p.cash+=200}],
 ["Job Seeker appointment: you turn up in hi-vis for the photo. Collect $60.",(g,p)=>{p.cash+=60}],
 ["Mutual obligation: 20 job applications in a town with one street. Collect $40.",(g,p)=>{p.cash+=40}],
 ["Family reunion in Zeehan. Everyone is a cousin on the same claim. Collect $20 from each.",(g,p)=>{g.players.forEach(o=>{if(o!==p&&!o.out)pay(g,o,p,20)})}],
 ["An automated debt letter arrives for a job you never had. Pay $120.",(g,p)=>pay(g,p,null,120)],
 ["Your myGov code expires mid-login. Pay $30 for the call back.",(g,p)=>pay(g,p,null,30)],
 ["They want payslips from 2009. Pay $50 at the printer.",(g,p)=>pay(g,p,null,50)],
 ["Cash-in-hand shift at the pub goes undeclared. Pay $90 fine.",(g,p)=>pay(g,p,null,90)],
 ["Two hours in the queue at the Launceston office. Miss a turn.",(g,p)=>{p.jail=1}],
 ["Told to just try the website. Go back 3 spaces.",(g,p,ev,auto,d)=>{warp(g,p,ev,prv(g,p.pos,3));land(g,p,ev,auto,d+1)}],
 ["Caught claiming single parent payment from 4 addresses. Go to Risdon.",(g,p,ev)=>{warp(g,p,ev,10);p.jail=1}],
 ["Puggsy borrows your ute and the cops blame you. Go to Risdon.",(g,p,ev)=>{warp(g,p,ev,10);p.jail=1}],
 ["Puggsy shouts you a pie to say sorry for the ute. Collect $40.",(g,p)=>{p.cash+=40}],
 ["Family Tax Benefit lands early. Advance to Start and have a spin.",(g,p,ev,auto,d)=>{warp(g,p,ev,0);p.cash+=g.rules.goSalary;land(g,p,ev,auto,d+1)}],
 ["Centrelink wants to see you in person at head office. Advance to Hobart. If you pass Start, collect salary.",(g,p,ev,auto,d)=>advTo(g,p,ev,auto,d,39)],
 ["Your appointment has been moved to the Bruny Island ferry queue. Advance to Bruny Island. If you pass Start, collect salary.",(g,p,ev,auto,d)=>advTo(g,p,ev,auto,d,24)],
 ["Mandatory job interview at the Nut in Stanley. Advance to Stanley. If you pass Start, collect salary.",(g,p,ev,auto,d)=>advTo(g,p,ev,auto,d,11)],
 ["Work-for-the-dole placement starts across town. Advance to the nearest Public Transport. If owned, pay the owner double rent.",(g,p,ev,auto,d)=>advTo(g,p,ev,auto,d,nearest(g,p,'t'),{rx:2})],
 ["The bus is 40 minutes late but it is definitely coming. Advance to the nearest Public Transport. If owned, pay the owner double rent.",(g,p,ev,auto,d)=>advTo(g,p,ev,auto,d,nearest(g,p,'t'),{rx:2})],
 ["Your power gets cut off over a $4 overdue bill. Advance to the nearest Utility. If owned, roll the dice and pay the owner 10 times the roll.",(g,p,ev,auto,d)=>{const x=1+rnd(6),y=1+rnd(6);log(g,p.name+' rolls '+(x+y)+' for the utility');advTo(g,p,ev,auto,d,nearest(g,p,'u'),{u10:1,s:x+y})}],
 ["Dividend arrives from your $2 of Tassie Salmon shares. Collect $50.",(g,p)=>{p.cash+=50}],
 ["A kind caseworker writes you a letter of good character. Keep this card to get out of Risdon free.",(g,p)=>free(g,p)],
 ["Housing inspection: fix up every property you own. Pay $25 per house and $100 per hotel.",(g,p)=>repairs(g,p,25,100)],
 ["Pinged for doing 63 in a 60 zone on the Bass Highway. Pay $15.",(g,p)=>pay(g,p,null,15)],
 ["Mandatory interview on the mainland. Take the first Public Transport after Start. If you pass Start, collect salary.",(g,p,ev,auto,d)=>{advTo(g,p,ev,auto,d,LP(g).find(i=>T[i][1]==='t'))}],
 ["You are elected chairman of the Launceston footy club. Pay each player $50.",(g,p)=>{g.players.forEach(o=>{if(o!==p&&!o.out&&!p.out)pay(g,p,o,50)})}]];
const NATURE=[
 ["A pademelon steals your sandwich at Cradle Mountain. Pay $20.",(g,p)=>pay(g,p,null,20)],
 ["You spot a platypus in the Mersey River and the tourists tip you. Collect $60.",(g,p)=>{p.cash+=60}],
 ["A Tasmanian devil screams outside your tent. You flee to a motel. Pay $40.",(g,p)=>pay(g,p,null,40)],
 ["You forgot to display your parks pass. Pay a $50 fine.",(g,p)=>pay(g,p,null,50)],
 ["\"State??? This ain't no state property, this is PRIVATE property!\" The farmer fines you $150 for trespassing.",(g,p)=>pay(g,p,null,150)],
 ["You sell a wombat's perfect cube poo as art. Collect $80.",(g,p)=>{p.cash+=80}],
 ["Leeches on the Overland Track. Pay $30 for first aid.",(g,p)=>pay(g,p,null,30)],
 ["You finish the Three Capes Track without crying. Collect $120.",(g,p)=>{p.cash+=120}],
 ["A thylacine sighting goes viral. It was a dog. Collect $100 from the media.",(g,p)=>{p.cash+=100}],
 ["An echidna blocks the highway and nobody is brave enough to move it. Miss a turn.",(g,p)=>{p.jail=1}],
 ["You rescue a group of hikers and they chip in $20 each. Collect $20 from each player.",(g,p)=>{g.players.forEach(o=>{if(o!==p&&!o.out)pay(g,o,p,20)})}],
 ["There is a snake in the toilet block. Run back 3 spaces.",(g,p,ev,auto,d)=>{warp(g,p,ev,prv(g,p.pos,3));land(g,p,ev,auto,d+1)}],
 ["The fagus turns gold and everyone wants photos. Collect $150.",(g,p)=>{p.cash+=150}],
 ["Rain on the Tarkine. More rain. Pay $25 for a raincoat.",(g,p)=>pay(g,p,null,25)],
 ["A wedge-tailed eagle swoops and takes your hat. Pay $10.",(g,p)=>pay(g,p,null,10)],
 ["You pay $60 for a whale watching cruise and see nothing but fog.",(g,p)=>pay(g,p,null,60)],
 ["The rangers love your work. Advance to Start.",(g,p,ev,auto,d)=>{warp(g,p,ev,0);p.cash+=g.rules.goSalary;land(g,p,ev,auto,d+1)}],
 ["A ranger you once helped writes you a glowing character reference. Keep this card to get out of Risdon free.",(g,p)=>free(g,p)],
 ["A storm drops a tree on every roof you own. Pay $40 per house and $115 per hotel.",(g,p)=>repairs(g,p,40,115)],
 ["The parks refund gets processed twice. Bank error in your favour. Collect $200.",(g,p)=>{p.cash+=200}],
 ["Tiger snake bite at Lake St Clair. Doctor's fee, pay $50.",(g,p)=>pay(g,p,null,50)],
 ["You slip on Mount Wellington and take the ambulance down. Pay $100.",(g,p)=>pay(g,p,null,100)],
 ["Your great-uncle the ranger leaves you $100 and his hat. Collect $100.",(g,p)=>{p.cash+=100}],
 ["Your birthday: the campground sings and each player gives you $10.",(g,p)=>{g.players.forEach(o=>{if(o!==p&&!o.out)pay(g,o,p,10)})}]];
function drawNature(g,p,ev,auto,d,idx){const ni=idx>=0&&idx<NATURE.length?idx:rnd(NATURE.length),c=NATURE[ni],tx=thx(g,(isB(g)&&BNE.nature[ni])||c[0]);ev.push({t:'card',p:g.players.indexOf(p),text:tx,deck:'nature'});log(g,p.name+': '+tx);c[1](g,p,ev,auto,d)}
function doSlot(g,p,ev){const s=slotRoll();ev.push({t:'slot',p:g.players.indexOf(p),res:s.res,grid:s.grid,pay:s.pay});p.cash+=s.pay;ST(g).pk[g.players.indexOf(p)]+=s.pay;log(g,p.name+' wins $'+s.pay+' on the pokies')}
const SUITS=['clubs','spades','hearts','diamonds'],RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],PICKS=['red','black','clubs','spades','hearts','diamonds'];
function gambleDraw(g,p,ev,bet,pick,n){const suit=SUITS[rnd(4)],rank=RANKS[rnd(13)],red=suit==='hearts'||suit==='diamonds';
 const win=pick===suit?bet*3:((pick==='red'&&red)||(pick==='black'&&!red))?bet:-bet;
 ev.push({t:'gamble',p:g.players.indexOf(p),bet,pick,suit,rank,win,n:n||1});p.cash+=win;{const st=ST(g),k=g.players.indexOf(p);st.gam[k]+=win;if(win>st.gbw[k])st.gbw[k]=win;if(-win>st.gbl[k])st.gbl[k]=-win}(g.ch=g.ch||[]).unshift({p:g.players.indexOf(p),pick,suit,rank,win});g.ch.length=Math.min(g.ch.length,6);
 log(g,p.name+' bets $'+bet+' on '+pick+' at the casino. The card is the '+rank+' of '+suit+': '+(win>0?'wins $'+win:'loses $'+bet))}
function autoGamble(g,p,ev){let bet=Math.min(100,Math.floor(p.cash/20)*10);if(bet<10)return;
 for(let n=1;n<=RIDE_MAX;n++){const b0=p.cash;gambleDraw(g,p,ev,bet,PICKS[rnd(6)],n);const w=p.cash-b0;if(w<=0||rnd(2)===0)break;bet=bet+w;if(bet>p.cash)break}}
function doGamble(g,pi,ev,bet,pick){const p=g.players[pi];if(g.over||g.cur!==pi||g.phase!=='gamble')return 'Not now.';
 const gs=g.gs||(g.gs={n:0,bet:0});if(gs.n>0)bet=gs.bet;
 bet=Math.trunc(+bet);if(!(bet>=10))return 'Bet at least $10.';if(bet>p.cash)return "You don't have that much.";
 if(!PICKS.includes(pick))return 'Pick red, black or a suit.';
 gambleDraw(g,p,ev,bet,pick,gs.n+1);const win=ev[ev.length-1].win;
 if(win>0&&gs.n+1<RIDE_MAX){gs.n++;gs.bet=bet+win;return null}
 g.gamble=false;g.gs=null;g.phase='act';return null}
function skipGamble(g,pi){if(g.over||g.cur!==pi||g.phase!=='gamble')return 'Not now.';g.gamble=false;g.gs=null;g.phase='act';return null}
function doCasino(g,p,ev){const ws=KN.map(k=>1/k[1]),tot=ws.reduce((a,b)=>a+b);let r=Math.random()*tot,w=0;while((r-=ws[w])>0&&w<KN.length-1)w++;const k=KN[w];
 ev.push({t:'case',p:g.players.indexOf(p),kind:'casino',title:isB(g)?BNE.casino:'Launceston Casino',win:{n:k[0],v:k[1],c:'#e4ae39',rn:'Rare Special'}});p.cash+=k[1];log(g,p.name+' sells '+k[0]+' for $'+k[1])}
function doBox(g,p,ev,auto,d){const t=tcPick(isB(g)),e=t.e,eff=tcEff(e);if(e.c)ST(g).box[g.players.indexOf(p)]+=e.c;
 ev.push({t:'case',p:g.players.indexOf(p),kind:'box',title:'Mystery Box',win:{n:t.n,c:t.c,rn:t.rn,eff,good:tcGood(e),ef:e}});
 log(g,p.name+' opens a '+t.rn+' treasure: '+t.n+' ('+eff+')');
 if(e.c>0)p.cash+=e.c;else if(e.c<0)pay(g,p,null,-e.c);
 else if(e.rep)repairs(g,p,e.rep[0],e.rep[1]);
 else if(e.free)free(g,p);
 else if(e.each)g.players.forEach(o=>{if(o!==p&&!o.out&&!p.out){if(e.each>0)pay(g,o,p,e.each);else pay(g,p,o,-e.each)}});
 else if(e.jail){warp(g,p,ev,10);p.jail=1}
 else if(e.go){warp(g,p,ev,0);p.cash+=g.rules.goSalary;land(g,p,ev,auto,(d||0)+1)}}
function drawCard(g,p,ev,auto,d,idx){const ci=idx>=0&&idx<CARDS.length?idx:rnd(CARDS.length),c=CARDS[ci],tx=thx(g,(isB(g)&&BNE.cards[ci])||c[0]);ev.push({t:'card',p:g.players.indexOf(p),text:tx});log(g,p.name+': '+tx);(isB(g)&&ci===9?(g2,p2)=>pay(g2,p2,null,200):c[1])(g,p,ev,auto,d)}
function land(g,p,ev,auto,d,o){d=d||0;if(p.out)return;const pi=g.players.indexOf(p),i=p.pos,t=T[i];if(!t)return;{const st=ST(g);st.land[i]=(st.land[i]||0)+1}
 if('ptu'.includes(t[1])){const w=g.own[i];
  if(!w){if(auto){if(p.cash>=t[2]+(g.ff?0:120))buy(g,p);else if(!g.ff)startAuction(g,i)}
   else{g.pending=i;if(p.cash<t[2])log(g,p.name+" can't afford "+t[0]+' yet. Raise cash or send it to auction.')}}
  else if(w.o!==pi&&!mates(g,w.o,pi)){const r=rent(g,i,o),ow=g.players[w.o];
   if(!r)log(g,p.name+' pays no rent on '+t[0]+' (mortgaged)');else{log(g,p.name+' pays $'+r+' to '+ow.name+(o&&o.rx?' (double rent)':o&&o.u10?' (10 times the dice)':''));pay(g,p,ow,r);{const st=ST(g);st.rin[w.o]+=r;st.rout[pi]+=r;if(!st.big||r>st.big.a)st.big={a:r,f:pi,t:w.o,i}}}}}
 else if(t[1]==='x'){log(g,p.name+' pays $'+t[2]+' ('+t[0]+')');pay(g,p,null,t[2])}
 else if(t[1]==='y'){const a=Math.max(0,Math.round(p.cash*.1));log(g,p.name+' pays $'+a+' (PAYG Instalment)');pay(g,p,null,a)}
 else if(t[1]==='g'){const b=breathRoll();ev.push({t:'breath',p:pi,bac:b.bac,pass:b.pass});if(b.pass)log(g,p.name+' blows '+b.bac+' on the breath test and walks free');else{log(g,p.name+' blows '+b.bac+' and is sent to Risdon');warp(g,p,ev,10);p.jail=1}}
 else if(t[1]==='s'){if(g.rules.pokies){if(auto)doSlot(g,p,ev);else g.spin=true}}
 else if(t[1]==='f'){if(g.rules.casino){if(auto)autoGamble(g,p,ev);else if(p.cash>=10){g.gamble=true;g.gs={n:0,bet:0}}else log(g,p.name+' is too broke to gamble.')}}
 else if(t[1]==='m')doBox(g,p,ev,auto,d);
 else if(t[1]==='c'){if(d>3)return;drawCard(g,p,ev,auto,d,-1)}
 else if(t[1]==='j')ev.push({t:'visit',p:pi,j:rnd(6)});
 else if(t[1]==='w'){const o2=LP(g).find(x=>x!==i&&T[x][1]==='w');if(o2!=null){log(g,p.name+' falls into the wormhole and pops out at '+T[o2][0]+' (no rent, no cards)');warp(g,p,ev,o2)}}
 else if(t[1]==='v'){if(d>3)return;const L=LP(g),a=LIDX[mapOf(g)][i];if(rnd(2)){log(g,p.name+"'s luck is in: the Devil hauls them 10 tiles ahead");advTo(g,p,ev,auto,d,L[(a+10)%L.length])}else{log(g,p.name+" is dragged 5 tiles back by the Devil");warp(g,p,ev,L[(a-5+L.length)%L.length]);land(g,p,ev,auto,d+1)}}
 else if(t[1]==='n'){if(d>3)return;drawNature(g,p,ev,auto,d,-1)}}

// ---- developer tools (the server only allows these for the developer name) ----
function dev(g,ev,b){const r=dev0(g,ev,b);{const q=g.players[g.cur];if(q){if(g.phase==='roll'&&inRisdon(q))g.phase='jail';else if(g.phase==='jail'&&!inRisdon(q))g.phase='roll'}}if(g.gamble&&g.phase!=='gamble')g.gamble=false;if(g.auction&&g.own[g.auction.tile])g.auction=null;
 g.players.forEach((p,k)=>{if(p.out)return;if(p.cash<0&&!(k===g.cur&&g.phase==='debt'))liquidate(g,p);if(k!==g.cur)p.debt=false});
 if(!g.over&&g.players[g.cur].out)endTurn(g);sweep(g);return r}
function dev0(g,ev,b){const pi=Math.trunc(+b.p),P=g.players[pi],ti=Math.trunc(+b.tile);
 const noP=()=>!P||P.out;
 switch(b.op){
 case 'move':{if(noP())return 'Pick a player.';if(!(ti>=0&&ti<T.length&&onMap(g,ti)))return 'Pick a tile on this map.';
  warp(g,P,ev,ti);log(g,'[dev] '+P.name+' moved to '+T[ti][0]);
  if(b.trigger){const pp=g.pending,pg=g.gamble,ps=g.spin;land(g,P,ev,false);
   if(!g.over){if(P.out){if(pi===g.cur)endTurn(g)}else if(pi===g.cur)g.phase=g.pending!=null?'buy':g.gamble?'gamble':g.spin?'spin':'act';else{g.pending=pp;g.gamble=pg;g.spin=ps}}}
  else if(pi===g.cur&&(g.phase==='buy'||g.phase==='gamble'||g.phase==='spin')){g.pending=null;g.gamble=false;g.spin=false;g.phase='act'}
  return null}
 case 'cash':{if(noP())return 'Pick a player.';const a=Math.trunc(+b.amount);if(!isFinite(a)||Math.abs(a)>1e6)return 'Bad amount.';
  if(b.mode==='add')P.cash+=a;else P.cash=a;log(g,'[dev] '+P.name+' cash is now $'+P.cash);if(P.cash<0){bust(g,P);if(!g.over&&pi===g.cur)endTurn(g)}return null}
 case 'give':{if(!(ti>=0&&ti<T.length&&onMap(g,ti))||!'ptu'.includes(T[ti][1]))return 'That tile cannot be owned.';
  if(pi===-1)delete g.own[ti];else{if(noP())return 'Pick a player.';g.own[ti]={o:pi,l:0}}
  if(g.pending===ti)g.pending=null;log(g,'[dev] '+T[ti][0]+(pi===-1?' is unowned':' now belongs to '+P.name));return null}
 case 'level':{const w=g.own[ti];if(!w||T[ti][1]!=='p')return 'Pick an owned property.';if(w.m)return 'Pay off that mortgage first.';w.l=Math.max(0,Math.min(5,Math.trunc(+b.l)||0));log(g,'[dev] '+T[ti][0]+(w.l===5?' set to a hotel':' set to '+w.l+' houses'));return null}
 case 'set':{if(noP())return 'Pick a player.';let hit=0;
  T.forEach((t,i)=>{if(onMap(g,i)&&'ptu'.includes(t[1])&&(b.group==='all'||t[3]===b.group)){g.own[i]={o:pi,l:0};hit++}});
  if(!hit)return 'Unknown colour.';g.pending=null;log(g,'[dev] '+P.name+' was given '+hit+' tiles');return null}
 case 'turn':{if(noP())return 'Pick a player.';g.cur=pi;g.phase='roll';g.pending=null;log(g,"[dev] It is now "+P.name+"'s turn");return null}
 case 'dice':{const x=Math.trunc(+b.a),y=Math.trunc(+b.b);if(!(x>=1&&x<=6&&y>=1&&y<=6))return 'Dice are 1 to 6.';g.force=[x,y];log(g,'[dev] Next roll is '+x+' and '+y);return null}
 case 'jail':{if(noP())return 'Pick a player.';if(b.on){warp(g,P,ev,10);P.jail=1}else P.jail=0;log(g,'[dev] '+P.name+(b.on?' sent to Risdon':' released'));return null}
 case 'event':{if(noP())return 'Pick a player.';
  if(b.kind==='slot')doSlot(g,P,ev);else if(b.kind==='casino')autoGamble(g,P,ev);else if(b.kind==='box')doBox(g,P,ev,false,0);
  else if(b.kind==='nature')drawNature(g,P,ev,false,0,-1);else if(b.kind==='card')drawCard(g,P,ev,false,0,Math.trunc(+b.idx));else return 'Unknown event.';
  if(P.out&&pi===g.cur&&!g.over)endTurn(g);return null}
 case 'auction':{if(!(ti>=0&&ti<T.length&&onMap(g,ti))||!'ptu'.includes(T[ti][1])||g.own[ti])return 'Pick an unowned property.';if(g.auction)return 'Already running.';startAuction(g,ti,Date.now());return null}
 case 'bust':{if(noP())return 'Pick a player.';bust(g,P);if(!g.over&&pi===g.cur)endTurn(g);return null}
 default:return 'Unknown dev action.'}}
function botBuild(g,pi){const p=g.players[pi];
 for(const i of Object.keys(g.own)){const w=g.own[i];if(w.o===TO(g,pi)&&w.m&&p.cash>umcost(i)+400){w.m=false;p.cash-=umcost(i);log(g,p.name+' pays off the mortgage on '+T[i][0])}}
 for(const i of Object.keys(g.own)){const w=g.own[i];if(w.o===TO(g,pi)&&T[i][1]==='p'&&w.l<5&&full(g,pi,T[i][3])&&!grp(+i,g).some(k=>g.own[k].m)&&w.l<=Math.min(...glv(g,pi,+i))&&p.cash>bcost(i)+350){p.cash-=bcost(i);w.l++;log(g,p.name+' builds '+(w.l===5?'a hotel':'a house')+' on '+T[i][0])}}}
const inRisdon=p=>p.jail>0&&p.pos===10;
function rollDice(g){if(g.force){const d=g.force;g.force=null;return d}return[1+rnd(6),1+rnd(6)]}
function moveLand(g,p,pi,ev,auto,n){ev.push({t:'move',p:pi,from:p.pos,n});
 for(let k=0;k<n;k++){p.pos=nxt(g,p.pos);if(p.pos===0){p.cash+=g.rules.goSalary;log(g,p.name+' collects $'+g.rules.goSalary+' at Start')}}
 log(g,p.name+' lands on '+T[p.pos][0]);land(g,p,ev,auto)}
function afterMove(g,p,pi,ev,auto,dbl){g.soft=false;if(g.over)return;if(p.out){endTurn(g);return}
 if(auto){botBuild(g,pi);if(dbl&&!p.jail&&!g.auction&&!p.out&&!g.over){doRoll(g,ev,true);return}endTurn(g);return}
 g.phase=p.debt?'debt':g.pending!=null?'buy':g.gamble?'gamble':g.spin?'spin':'act';
 if(dbl&&g.phase==='act'&&!p.jail&&!g.auction)g.phase='roll'}
function doRoll(g,ev,auto){const pi=g.cur,p=g.players[pi];g.pending=null;g.soft=!auto;
 if(inRisdon(p)){if(auto)return doJailAuto(g,ev);return 'Choose to roll for doubles or pay $50.'}
 if(p.jail>0){p.jail--;log(g,p.name+' misses a turn.');ev.push({t:'jail',p:pi});endTurn(g);return}
 g.dice=rollDice(g);const n=g.dice[0]+g.dice[1],dbl=g.dice[0]===g.dice[1];
 ev.push({t:'roll',p:pi,d:g.dice.slice()});log(g,p.name+' rolled '+n+(dbl?' (doubles)':''));
 if(dbl){g.dbl=(g.dbl||0)+1;ST(g).dbl[pi]++;
  if(g.dbl>=3){log(g,p.name+' rolls doubles three times in a row and is sent to Risdon');warp(g,p,ev,10);p.jail=1;p.jt=0;ev.push({t:'jail',p:pi,m:'rolled doubles three times in a row. Straight to Risdon!'});g.soft=false;endTurn(g);return}
 }else g.dbl=0;
 moveLand(g,p,pi,ev,auto,n);afterMove(g,p,pi,ev,auto,dbl)}
function doJailRoll(g,pi,ev,auto){const p=g.players[pi];if(g.over||g.cur!==pi||g.phase!=='jail'||!inRisdon(p))return 'Not now.';if(g.auction)return 'Wait for the auction to finish.';
 g.pending=null;g.soft=!auto;g.dice=rollDice(g);const n=g.dice[0]+g.dice[1],dbl=g.dice[0]===g.dice[1];
 ev.push({t:'roll',p:pi,d:g.dice.slice()});p.jt=(p.jt||0)+1;g.dbl=0;
 if(dbl){log(g,p.name+' rolled '+n+' (doubles) and leaves Risdon');p.jail=0;p.jt=0;moveLand(g,p,pi,ev,auto,n);afterMove(g,p,pi,ev,auto,false);return null}
 if(p.jt>=3){const fn=g.rules.jailDouble?100:50;log(g,p.name+' rolled '+n+', fails a third time and pays $'+fn+' to leave Risdon');p.jail=0;p.jt=0;pay(g,p,null,fn);ev.push({t:'jail',p:pi,m:'fails a third time and pays $'+fn+' to get out.',ok:1});
  if(!p.out)moveLand(g,p,pi,ev,auto,n);afterMove(g,p,pi,ev,auto,false);return null}
 log(g,p.name+' rolled '+n+' and stays in Risdon (attempt '+p.jt+' of 3)');ev.push({t:'jail',p:pi,m:'fails to roll doubles and stays in Risdon.'});g.soft=false;endTurn(g);return null}
function doJailPay(g,pi,ev){const p=g.players[pi];if(g.over||g.cur!==pi||g.phase!=='jail'||!inRisdon(p))return 'Not now.';if(g.auction)return 'Wait for the auction to finish.';
 if(p.cash<50)return 'You need $50. Mortgage a property or sell houses first.';
 p.cash-=50;p.jail=0;p.jt=0;log(g,p.name+' pays $50 and leaves Risdon');ev.push({t:'jail',p:pi,m:'pays $50 and walks out of Risdon.',ok:1});endTurn(g);return null}
function doJailFree(g,pi,ev){const p=g.players[pi];if(g.over||g.cur!==pi||g.phase!=='jail'||!inRisdon(p))return 'Not now.';if(g.auction)return 'Wait for the auction to finish.';
 if(!(p.jf>0))return "You don't have a Get Out of Risdon Free card.";
 p.jf--;p.jail=0;p.jt=0;g.phase='roll';log(g,p.name+' plays a Get Out of Risdon Free card');ev.push({t:'jail',p:pi,m:'plays a Get Out of Risdon Free card and walks out. Roll the dice!',ok:1});return null}
function doJailAuto(g,ev){const pi=g.cur,p=g.players[pi];if(p.jf>0){doJailFree(g,pi,ev);if(g.phase==='roll'){doRoll(g,ev,true);return}}if(p.cash>=300)doJailPay(g,pi,ev);else{g.phase='jail';doJailRoll(g,pi,ev,true)}}
function ffFrac(g){let n=0,o=0;T.forEach((t,i)=>{if('ptu'.includes(t[1])&&onMap(g,i)){n++;if(g.own[i])o++}});return n?o/n:1}
function ffCheck(g){if(!g.ff)return;const fr=ffFrac(g);if(fr>(g.ffB||0)){g.ffB=fr;g.ffS=0}else g.ffS=(g.ffS||0)+1;if(fr>=.6)g.ffE=1;const fa=g.players.findIndex(p=>!p.out);if((g.ffE&&g.cur===fa)||g.over||g.players.filter(p=>!p.out).length<2||g.ffS>=60){g.ff=false;log(g,'Fast start finished: '+Math.round(ffFrac(g)*100)+'% of properties are owned. Over to you.')}}
function autoPlay(g,ev){g.auto=true;try{const c0=g.cur,t0=g.tn;let k=0;do{autoPlay0(g,ev);k++}while(g.ff&&!g.over&&g.cur===c0&&g.tn===t0&&k<8)}finally{g.auto=false;ffCheck(g)}}
function autoPlay0(g,ev){if(g.over)return;const pi=g.cur,p=g.players[pi];
 if(g.phase==='jail'){doJailAuto(g,ev);return}
 if(g.phase==='gamble'){g.gamble=false;g.phase='act'}
 if(g.phase==='spin'){g.spin=false;g.phase='act';doSlot(g,p,ev)}
 if(g.phase==='roll'){doRoll(g,ev,true);return}
 if(g.phase==='buy'&&g.pending!=null){const t=T[g.pending];if(p.cash>=t[2]+(g.ff?0:120))buy(g,p);else if(g.ff){g.pending=null;g.phase='act'}else declineBuy(g,pi)}
 if(p.debt||p.cash<0)liquidate(g,p);
 if(!p.out&&!g.ff)botBuild(g,pi);
 if(!g.over)endTurn(g)}
function doBuild(g,pi,i){const p=g.players[pi];i=+i;
 if(g.over||g.cur!==pi||!(g.phase==='roll'||g.phase==='act'))return 'Not now.';
 if(g.auction)return 'Wait for the auction to finish.';
 const w=g.own[i];if(!w||w.o!==TO(g,pi)||T[i][1]!=='p'||w.l>=5||!full(g,pi,T[i][3]))return "You can't build there.";
 if(grp(i,g).some(k=>g.own[k].m))return 'Pay off the mortgage on that colour first.';
 if(w.l>Math.min(...glv(g,pi,i)))return 'Build evenly: add to your other tiles in this colour first.';
 const c=bcost(i);if(p.cash<c)return 'Building costs $'+c+'.';
 {const st=ST(g);st.bt[i]=(st.bt[i]||0)+1;st.bld[pi]++}p.cash-=c;w.l++;log(g,p.name+' builds '+(w.l===5?'a hotel':'a house')+' on '+T[i][0]+' (-$'+c+')');sweep(g);return null}
function doSpin(g,pi,ev){if(g.over||g.cur!==pi||g.phase!=='spin')return 'Not now.';g.spin=false;g.phase='act';doSlot(g,g.players[pi],ev);return null}
function animMs(ev){let m=0;for(const e of ev){m+=e.t==='roll'?1500:e.t==='move'?e.n*120+300:e.t==='warp'?500:e.t==='jail'?900:e.t==='card'?3200:e.t==='case'?8800:e.t==='slot'?5200:e.t==='breath'?6800:e.t==='visit'?3300:e.t==='gamble'?4200:0}return m}
module.exports={TO,tmem,tradeApprove,tradeAmend,forfeit,ffFrac,ffCheck,pay,fixPool,tname,useTheme,chkSets,doBail,mates,TEAMCFG,TEAMNAMES,WX,LOOP,RT,BC,land,doJailFree,netWorth,autoSettle,doJailRoll,doJailPay,endOrAgain,doSpin,dev,CARDS,T,KN,COLORS,BOT_NAMES,DEFAULT_RULES,cleanRules,newGame,rent,doRoll,doBuild,buy,endTurn,animMs,log,bcost,doGamble,skipGamble,doMortgage,doUnmortgage,doSellHouse,doSettle,doBankrupt,startAuction,declineBuy,auctionBid,botAuction,auctionSettle,tradeOffer,tradeAccept,tradeDecline,botTradeReply,autoPlay,liquidate,RIDE_MAX,mval,umcost};
