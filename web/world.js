'use strict'
const goods=['Wood','Stone','Food','Coins','Lore','Planks','Grain','Flour','Bread','Spark','Clay','Bricks','Paper','Books','Furniture','Parts','Power']
const plans=[
 // name, timber, stone, description, occupation, inputs, outputs, study
 ['Lumber yard',15,0,'Cut 7 wood','Forester',{}, {0:7}],
 ['Cabin',25,10,'Room for 3 neighbors'],
 ['Farm',20,0,'Harvest 4 food & 3 grain','Farmer',{}, {2:4,6:3}],
 ['Quarry',20,10,'Gather 6 stone','Mason',{}, {1:6}],
 ['Storehouse',25,0,'Raise each storage limit by 150'],
 ['Sawmill',40,20,'3 wood → 2 planks','Sawyer',{0:3},{5:2},0],
 ['Windmill',35,15,'2 grain → 2 flour','Miller',{6:2},{7:2},1],
 ['Bakery',35,18,'2 flour → 4 bread','Baker',{7:2},{8:4},1],
 ['Market',40,20,'2 bread → 6 coins','Trader',{8:2},{3:6},1],
 ['Library',60,40,'Write 5 lore','Scholar',{}, {4:5},0],
 ['Cottage',50,28,'Room for 6 • costs 5 extra planks',null,null,null,2],
 ['Guildhall',55,35,'4 planks → 8 coins','Carpenter',{5:4},{3:8},2],
 ['Observatory',80,60,'Great Work • earn 8 lore per visit','Astronomer',{}, {4:8},3],
 ['Orchard',15,0,'Gather 6 food','Gardener',{}, {2:6}],
 ['Tent',10,0,'Room for 2 neighbors']
]
const studies=[['Joinery',8,'Sawmill & library'],['Harvest',10,'Windmill, bakery & market'],['Town charter',24,'Cottages & guildhall',0],['Star charts',45,'Observatory',2]]
const eras=['Founding camp','Medieval village','Renaissance town','Industrial city','Modern city','Garden age']
const great=k=>k>=35&&k<=39||[12,15,19,23,26].includes(k)
const era=()=>w.tech.includes(7)?5:w.tech.includes(6)?4:w.tech.includes(5)?3:w.tech.includes(4)?2:village()?1:0
const capacity=()=>[30,30,40,55,75,100][era()]
const gates=[9,15,19,23]
function needs(i){
 if(i<4)return []
 let list=[]
 if(i===7&&!w.isle?.trips)list.push('Return from Fern Key with cargo')
 if(w.lockEra)list.push('Unlock era changes')
 if(!village()||beds()<w.people.length)list.push('House everyone in a village')
 for(let k of [5,8,...gates.slice(0,i-3)])if(!w.houses.some(h=>h.k===k&&!h.left&&!h.paused&&h.served>0))list.push('Deliver from '+plans[k][0])
 return list
}
const blocked=i=>needs(i).length>0
studies.push(['Humanism',48,'University, merchants & glasshouses',2],['Steam power',65,'Foundry, rail & terraces',4],['Public transit',85,'Cafés, apartments & museum',5],['Living cities',110,'Sky farms, solar labs & floating gardens',6])
plans.push(
 ['University',75,60,'3 coins → 12 lore','Professor',{3:3},{4:12},4],
 ['Merchant house',45,35,'2 planks → 10 coins','Merchant',{5:2},{3:10},4],
 ['Glasshouse',40,30,'Grow 8 food','Botanist',{}, {2:8},4],
 ['Foundry',70,55,'3 stone → 7 planks','Toolmaker',{1:3},{5:7},5],
 ['Central station',90,75,'2 planks → 14 coins','Conductor',{5:2},{3:14},5],
 ['Brick terrace',60,50,'Room for 10 neighbors',null,null,null,5],
 ['Corner café',50,45,'1 bread → 10 coins','Barista',{8:1},{3:10},6],
 ['Apartments',85,60,'Room for 18 neighbors',null,null,null,6],
 ['City museum',100,90,'4 coins → 16 lore','Curator',{3:4},{4:16},6],
 ['Sky farm',80,65,'Harvest 18 food & 6 grain','Grower',{}, {2:18,6:6},7],
 ['Solar lab',105,90,'4 lore → 15 coins','Engineer',{4:4},{3:15},7],
 ['Cloud gardens',115,105,'3 coins → 18 food & 10 lore','Ecologist',{3:3},{2:18,4:10},7])
plans.push(
 ['Clay pit',20,8,'Dig 4 clay','Digger',{}, {10:4},0],
 ['Brick kiln',30,16,'3 clay + 1 wood → 3 bricks','Potter',{0:1,10:3},{11:3},0],
 ['Paper mill',35,15,'2 wood → 4 paper','Papermaker',{0:2},{12:4},1],
 ['Bookbindery',45,22,'3 paper → 2 books','Bookbinder',{12:3},{13:2},2],
 ['Joiner’s shop',40,20,'3 planks → 2 furniture','Joiner',{5:3},{14:2},2],
 ['Machinery works',75,40,'3 stone + 2 planks → 2 parts','Mechanic',{1:3,5:2},{15:2},5],
 ['Sun pavilion',85,60,'1 part → 12 power in daylight','Technician',{15:1},{16:12},6])
function expandInventory(a){
 const extend=t=>{if(t.length===10)t.push(...Array(goods.length-10).fill(0))}
 extend(a.stock)
 if(a.ledger){
  for(let key of ['start','made','used','short'])extend(a.ledger[key])
  for(let row of a.ledger.series||[])for(let key of ['stock','made','used'])extend(row[key])
 }
}
function memory(c,msg){
 c.memories??=[];c.memories.push('Day '+(1+Math.floor(w.clock/600))+' · '+msg)
 if(c.memories.length>12)c.memories.splice(1,1)
}
function migrate(a){
 if(a.v===1){
  a.v=2;a.people.forEach((c,i)=>{c.memories=[i<3?'Founding settler':'Resident of the original village']})
  a.milestones=a.log.filter(l=>/completed|Discovered|village at last/.test(l))
 }
 a.people.forEach((c,i)=>{c.uid??=i+1})
 expandInventory(a)
 a.households=false
 return a
}
const cells=Array.from({length:121},(_,i)=>i), x=i=>i%11,y=i=>Math.floor(i/11)
const water=i=>x(i)==8&&y(i)!=5&&y(i)!=1&&y(i)!=9
const wild=i=>x(i)==0||x(i)==10||y(i)==0||y(i)==10
const lots=cells.filter(i=>!wild(i)&&!water(i)&&x(i)!=8&&x(i)!=5&&y(i)!=5&&(x(i)%2==0||x(i)==9&&(y(i)==1||y(i)==9)))
const bank=[31,42,53,75,86,97]
const plots=()=>w.bank?lots.concat(bank):lots
const district=i=>x(i)>5?2:y(i)>5?1:0
const wards=['Hilltop','West meadow','Riverwalk']
const specialties=['Mixed','Gardens','Commerce','Academy']
const wardName=d=>w.wards?.[d]?.name||wards[d]
function survey(){
 if(w.bank||era()<2||w.stock[3]<35)return false
 spend(3,35);w.bank=true;log('Opened six new plots along the river.');w.milestones.push(w.log[0]);return true
}
function bonus(h,k){
 let mode=w.wards?.[district(h.i)]?.kind
 return (mode==1&&[2,6].includes(+k)||mode==2&&k==3||mode==3&&k==4)?1:0
}
const traits=['Curious','Sociable','Steady','Quiet','Inventive','Cheerful']
function person(i){
 return {uid:i+1,memories:[i<3?'Founding settler':'Joined the settlement'],name:'Rowan Mira Finn Iris Luis Nell Maia Jasper Orla Remy Ash Kai Lily Tomas Ivy Pio Alma River Theo Rue Flora Ada Leo Olive Bay Jo Hazel Kit Faye Luca'.split(' ')[i]||['June','Nico','Luz','Vera','Noel','Kira','Milo'][i%7]+' '+['Pine','Bell','Frost','Ash','Fern','Oaks','Reed','Rye','Dawn','Lake'][Math.floor((i-30)/7)],trait:traits[i%6],at:60,route:[],work:0,job:'Settler',task:'Resting',deliveries:0,friend:{},prefer:-1}
}
function fresh(){return {v:2,routines:true,milestones:[],name:'First Light',seed:Math.floor(Math.random()*50000),clock:0,stock:[85,32,36,...Array(goods.length-3).fill(0)],people:[0,1,2].map(person),houses:[48,70].map(i=>({i,k:14,left:0,level:1})),tech:[],log:['Day 1 · Three friends lit the first fire.'],tasks:[],sessions:[],tutorial:true,volume:0,fps:30,weather:true,stamp:Date.now(),speed:1}}
let w=fresh()
function log(s){w.log.unshift('Day '+(1+Math.floor(w.clock/600))+' · '+s);w.log.length=Math.min(180,w.log.length)}
const house=i=>w.houses.find(h=>h.i==i),built=k=>w.houses.some(h=>!h.left&&h.k==k)
const beds=()=>w.houses.reduce((a,h)=>a+(h.left?0:({1:3,10:6,14:2,20:10,22:18}[h.k]||0)*h.level),0)
const limit=()=>120+w.houses.reduce((a,h)=>a+(h.k==4&&!h.left?150*h.level:0),0)
const village=()=>w.founded||(built(1)&&built(2)&&built(0))
function learn(i){
 let t=studies[i]
 if(!t||blocked(i)||w.tech.includes(i)||w.stock[4]<t[1]||(t[3]!=null&&!w.tech.includes(t[3])))return false
 spend(4,t[1]);w.tech.push(i);log('Discovered '+t[0]);w.milestones.push(w.log[0]);return true
}
function allowed(k){let p=plans[k];return p&&(p[7]==null||w.tech.includes(p[7]))&&w.stock[0]>=p[1]&&w.stock[1]>=p[2]&&(k!=10||w.stock[5]>=5)}
function build(i,k){
 if(!plots().includes(i)||house(i)||!allowed(k))return false
 spend(0,plans[k][1]);spend(1,plans[k][2]);if(k==10)spend(5,5)
 w.houses.push({k,i,materials:[plans[k][1],plans[k][2]],left:great(k)?180:10,total:great(k)?180:10,level:1});repairRoutes();return true
}
// Routes are immutable in the cache. Each citizen consumes a private copy.
let previousWorld=null,lastLayout='',routes=new Map()
function route(a,b){
 let layout=String(!!w.bank)+w.houses.map(h=>h.i).join(',')
 if(w!==previousWorld||lastLayout!==layout){previousWorld=w;lastLayout=layout;routes.clear()}
 let k=a*121+b
 if(!routes.has(k))routes.set(k,findRoute(a,b))
 return routes.get(k).slice()
}
const high=i=>x(i)<=4&&y(i)<=4
const stairs=[[37,38],[47,58],[45,56]]
const legalStep=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))===1&&!water(b)&&(high(a)===high(b)||stairs.some(([i,j])=>a===i&&b===j||a===j&&b===i))
function findRoute(a,b){
 let q=[a],prev={[a]:-1}
 for(let i=0;i<q.length;i++){
  let n=q[i]
  if(n==b){let r=[];while(n!=a){r.unshift(n);n=prev[n]}return r}
  for(let j of [n-1,n+1,n-11,n+11])if(j>=0&&j<121&&Math.abs(x(n)-x(j))<=1&&prev[j]==null&&legalStep(n,j)&&(!house(j)||j==b)&&(!wild(j)||j==b||(w.bank&&x(j)==10&&y(j)>0&&y(j)<10))){
   prev[j]=n;q.push(j)
  }
 }
 return []
}
// Stock leaves the store on dispatch. Orders reserve space, never physical goods.
const emptyCounts=()=>goods.map(()=>0)
function physical(){
 let a=w.stock.map((n,k)=>n+regionalUnits(w,k));a[0]+=w.salvage||0
 for(let c of w.people)for(let bag of [c.inputs,c.cargo])for(let [k,n] of Object.entries(bag||{}))a[k]+=n
 return a
}
function ledger(){
 return w.ledger??={start:physical(),made:emptyCounts(),used:emptyCounts(),short:emptyCounts(),next:0,loads:0,cancelled:0,reroutes:0,history:[]}
}
function spend(k,n){if(n>w.stock[k])throw Error('Insufficient '+goods[k]);ledger().used[k]+=n;w.stock[k]-=n}
function add(k,n){ledger().made[k]+=n;w.stock[k]+=n}
function claims(){
 let inbound=emptyCounts(),outbound=emptyCounts()
 for(let c of w.people){
  for(let [k,n] of Object.entries(c.order?.output||c.cargo||{}))inbound[k]+=n
  for(let [k,n] of Object.entries(c.inputs||{}))outbound[k]+=n
 }
 if(w.ship){let r=manifest(w);inbound[r.take]+=r.receive;if(w.ship.left>42)outbound[r.give]+=r.units}
 return {inbound,outbound}
}
function space(){
 let {inbound,outbound}=claims(),cap=limit()
 return w.stock.map((n,i)=>cap-n-inbound[i]-outbound[i])
}
const gather=[{0:4},{1:3},{2:4},{4:2}]
function batch(h,room){
 let p=plans[h.k]
 if(h.k===33&&w.clock%600>=440)return
 if(!p[4]||h.left||h.paused||!Object.entries(p[5]).every(([k,n])=>w.stock[k]>=n))return
 let out={}
 for(let [k,n] of Object.entries(p[6])){
  let q=n*h.level+bonus(h,k)+(h.k===2&&Math.floor(w.clock/1800)%4===2?1:0)
  if(room[k]>=q)out[k]=q
  else if(Object.keys(p[5]).length)return
 }
 if(Object.keys(out).length)return out
}
function available(p){let h=w.houses.find(h=>h.k===plans.indexOf(p)&&!h.left);return h&&batch(h,space())}
function cancelOrder(c){
 if(!c.order&&!c.inputs)return false
 if(c.cargo)return false
 for(let [k,n] of Object.entries(c.inputs||{}))w.stock[k]+=n
 c.inputs=c.order=null;ledger().cancelled++;c.task='Returning';travel(c,60);return true
}
function collectTimber(){
 if(!w.salvage)return
 let n=Math.min(w.salvage,Math.max(0,space()[0]))
 w.salvage-=n;w.stock[0]+=n
}
function dismantle(h){
 if(!h||!w.houses.includes(h)||w.ship?.port===h.i)return false
 if(!h.left&&h.k===4&&space().some(v=>v<150*h.level))return false
 for(let c of w.people)if(c.site===h.i&&!c.cargo){
  delete c.kit
  if(!cancelOrder(c)){c.breakTime=null;c.task='Returning';travel(c,60)}
 }
 w.houses.splice(w.houses.indexOf(h),1);settleHomes()
 let refund=Math.floor(plans[h.k][1]/2)
 ledger().made[0]+=refund;w.salvage=(w.salvage||0)+refund
 collectTimber();return true
}
function produce(c,h){
 let o=c.order
 if(!o||c.cargo)return false
 for(let [k,n] of Object.entries(c.inputs||{}))ledger().used[k]+=n
 for(let [k,n] of Object.entries(o.output))ledger().made[k]+=n
 c.inputs=null;c.cargo=o.output
 if(h){h.batch=w.clock;h.batches=(h.batches||0)+1}
 return true
}
function deliver(c){
 if(!c.cargo||c.at!==60)return false
 let l=ledger(),h=house(c.site)
 for(let [k,n] of Object.entries(c.cargo))w.stock[k]+=n
 if(c.order){
  if(h&&h.k===c.kind&&!h.left&&h.serial===c.order.serial){
   h.served=(h.served||0)+1
   if(c.kind===8)w.lastTrade=w.clock
   if([2,8].includes(c.kind)){
    let key=c.kind===8?'firstSale':'firstHarvest'
    if(!w[key]){
     w[key]=w.clock;w.party=w.clock+12
     let note=c.kind===8?'brought home the first market sale':'gathered the first harvest'
     memory(c,note);log(c.name+' '+note+'.');w.milestones.push(w.log[0])
    }
   }
   c.skills??={};c.skills[c.kind]=(c.skills[c.kind]||0)+1;apprenticeship(c,h)
  }
  l.history.unshift({id:c.order.id,t:w.clock,site:c.site,kind:c.kind,output:c.cargo})
  if(l.history.length>48)l.history.pop()
 }
 l.loads++;c.cargo=c.order=null
 return true
}
function willowbend(){
 let a=fresh()
 Object.assign(a,{name:'Willowbend',seed:1792,named:true,routines:true,tutorial:false,censusLimit:10,tech:[0,1,2],
  stock:[36,22,20,0,4,5,4,...Array(goods.length-7).fill(0)],log:['Day 1 · The mill opened its doors.'],
  houses:[[13,6],[35,2],[15,1],[48,7],[28,1],[94,8],[90,10],[68,13],[101,0],[39,4]].map(([i,k])=>({i,k,left:0,level:1,decor:[48,90,28].includes(i)?2:1})),
  people:Array.from({length:10},(_,i)=>Object.assign(person(i),{prefer:[2,6,7,8,13,0,2,7,6,8][i],at:i<3?15:i<6?28:90}))})
 return a
}
const rainNow=()=>w.sky=='Rain'||((!w.sky||w.sky=='Auto')&&w.weather&&w.clock%420>348)
const bedsIn=h=>h.left?0:({1:3,10:6,14:2,20:10,22:18}[h.k]||0)*h.level
function settleHomes(){
 let free=new Map(w.houses.filter(bedsIn).map(h=>[h.i,bedsIn(h)]))
 for(let [i,c] of w.people.entries()){
  c.uid??=i+1
  c.look??=Math.imul(c.uid,7919)^w.seed
  if(free.get(c.home)>0)free.set(c.home,free.get(c.home)-1)
  else c.home=60
 }
 for(let c of w.people)if(c.home===60){
  for(let [i,n] of free)if(n){c.home=i;free.set(i,n-1);break}
 }
}
function homeOf(id){
 if(w.people[id]?.home==null)settleHomes()
 return w.people[id]?.home??60
}
function favoriteOf(c){
 let candidates=w.people.filter(o=>o!==c&&c.friend[o.uid-1]>0)
 let tie=o=>Math.imul((w.seed^Math.imul(c.uid,12347)^o.uid),2654435761)>>>0
 return candidates.sort((a,b)=>c.friend[b.uid-1]-c.friend[a.uid-1]||tie(a)-tie(b))[0]
}
function travel(c,dest){
 c.origin=c.at;c.route=route(c.at,dest);c.distance=c.route.length
}
function routine(c,id){
 let d=w.clock%600,life=identity(c)
 if(c.breakTime){
  if(c.breakTime=='Sleeping'&&w.routines&&(d>=life.bed||d<life.wake))return true
  if(c.breakTime=='Supper'&&w.routines&&d>=life.supper&&d<life.bed){
   return true
  }
  c.breakTime=null;c.work=0
 }
 if(!w.routines||d<life.supper)return false
 let bed=d>=life.bed, site=bed?homeOf(id):60
 c.breakTime=bed?'Sleeping':'Supper';c.site=site;travel(c,site)
 return true
}
function assign(c,id){
 let sites=w.houses.filter(h=>h.left>0),h=sites[id%sites.length],room=space()
 if(h&&id<Math.max(3,sites.length*3)){
  if(h.materials&&!h.supplied&&!w.people.some(o=>o.kit===h.i)){
   if(c.at!==60){c.task='Returning';travel(c,60);return}
   c.kit=h.i
  }
  c.job='Builder';c.site=h.i;c.kind=h.k;c.task='Outbound';c.work=0;travel(c,h.i);return
 }
 if(w.routines&&c.deliveries>0&&w.clock%600>70&&(c.deliveries+c.uid)%(c.trait==='Sociable'?5:10)===0&&chooseVisit(c))return
 let best=-Infinity,output,dest,fallback,role
 h=null
 for(let t of w.houses){
  let q=batch(t,room)
  if(!q)continue
  let score=Math.max(...Object.keys(q).map(k=>room[k]/limit()))+(t.k===c.prefer?.65:0)+(!t.served?2:0)
  if(t.k===identity(c).goal&&(c.skills?.[t.k]||0)<6)score+=.14
  if(score>best){h=t;output=q;best=score;dest=t.i;role=plans[t.k][4]}
 }
 for(let j=0;j<4;j++){
  let f=(id+c.deliveries+j)%4,k=[0,1,2,4][f],n=gather[f][k]
  if(room[k]<n)continue
  let score=room[k]/limit()-.32+(w.stock[k]<10&&id===0?2:0)
  if(score<=best)continue
  best=score;fallback=f;h=null;output=gather[f]
  dest=[[33,11,55],[7,3,5],[77,99,44],[115,113,117]][f][(id+Math.floor(c.deliveries/4))%3]
  role=['Woodcutter','Stone picker','Forager','Explorer'][f]
 }
 if(!output||dest!==c.at&&!route(c.at,dest).length||!route(dest,60).length){
  if(chooseVisit(c))return
  c.job='At leisure';c.work=5+id%7;c.site=c.at;return
 }
 let l=ledger()
 if(h)h.serial??=++l.next
 c.order={id:++l.next,output,serial:h?.serial}
 if(h&&[5,6,7,18,28,29,32].includes(h.k)&&w.stock[16]){spend(16,1);c.order.powered=true}
 if(h&&Object.keys(plans[h.k][5]).length){
  c.inputs={...plans[h.k][5]}
  for(let [k,n] of Object.entries(c.inputs))w.stock[k]-=n
 }
 c.job=role;c.site=dest;c.kind=h?h.k:-1;travel(c,dest);c.task='Outbound';c.work=0;c.fallback=fallback??null
}
// Each encounter matches two present neighbors once. Shuffle before pairing.
function bond(a,b){
 let i=a.uid-1,j=b.uid-1
 if(w.clock-(a.lastMet?.[j]??-999)<85)return
 let n=Math.min(99,Math.max(a.friend[j]||0,b.friend[i]||0)+1)
 a.friend[j]=b.friend[i]=n
 ;(a.lastMet??={})[j]=w.clock;(b.lastMet??={})[i]=w.clock
 if(n===10&&!a.known?.includes(j)&&!b.known?.includes(i)){
  ;(a.known??=[]).push(j);(b.known??=[]).push(i)
  log(a.name+' and '+b.name+' became friends.')
  memory(a,'Befriended '+b.name);memory(b,'Befriended '+a.name)
 }
 if(a.breakTime==='Supper'&&b.breakTime==='Supper')for(let [c,o] of [[a,b],[b,a]]){
  let day=Math.floor(w.clock/600)
  if(c.dinnerDay===day)continue
  c.dinnerDay=day;memory(c,'Shared supper with '+o.name);c.mood='♥';c.until=w.clock+8
 }
}
function meet(){
 let groups=new Map()
 for(let c of w.people){
  if(c.route.length||c.breakTime==='Sleeping'||!['Working','Resting','Visiting'].includes(c.task))continue
  if(!groups.has(c.at))groups.set(c.at,[])
  groups.get(c.at).push(c)
 }
 for(let [site,pool] of groups){
  pool.sort((a,b)=>a.uid-b.uid)
  let seed=(w.seed^site^Math.imul(w.clock,2654435761))>>>0
  for(let i=pool.length-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   let j=Math.floor(seed/4294967296*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]
  }
  while(pool.length>1)bond(pool.pop(),pool.pop())
 }
}
function repairRoutes(){
 for(let c of w.people){
  if(!c.route?.length)continue
  let dest=c.task==='Returning'?60:c.site
  if(c.route.at(-1)!==dest||c.route.some((j,i)=>!legalStep(i?c.route[i-1]:c.at,j)||house(j)&&j!==dest)){
   ledger().reroutes++
   travel(c,dest)
  }
 }
}
function step(){
 ledger()
 if(!w.households){settleHomes();w.households=true}
 collectTimber()
 w.clock++
 dailyLife();seaTick();recordSeason()
 if(w.scenario==='Studio'&&w.clock%30===1){
  let room=space()
  for(let k of [0,1,5,10,11])add(k,Math.max(0,Math.min(room[k],100-w.stock[k])))
 }
 if(w.scenario==='Merchant'&&!w.challengeWon&&w.isle?.trips>=4){
  w.challengeWon=w.clock
  log('Merchant voyage complete · all four orders returned safely.')
  w.milestones.push(w.log[0])
 }
 if(rainNow())w.wetTick=w.clock
 if(w.clock%30==0&&w.people.length<Math.min(capacity(),beds(),w.censusLimit||100)&&w.stock[2]>=5&&village()){
  spend(2,4);let c=person(w.people.length);w.people.push(c);settleHomes();log(c.name+' settled in '+w.name)
 }
 if(w.clock%90==0){let n=Math.ceil(w.people.length/5),b=Math.min(n,w.stock[8]);spend(8,b);let food=Math.min(n-b,w.stock[2]);spend(2,food);ledger().short[2]+=n-b-food}
 for(let [id,c] of w.people.entries()){
  if(c.task==='Returning'&&c.at!==60&&!c.route.length){travel(c,60);if(!c.route.length)continue}
  if(c.route.length){
   let j=c.route.shift()
   if(!legalStep(c.at,j)||house(j)&&j!=(c.task=='Returning'?60:c.site)){ledger().reroutes++;travel(c,c.task=='Returning'?60:c.site);continue}
   c.at=j;w.traffic??={};w.traffic[j]=Math.min(255,(w.traffic[j]||0)+1);continue
  }
  if(c.task=='Resting'){
   if(routine(c,id)||c.work-->0)continue
   assign(c,id);continue
  }
  if(c.task=='Returning'){
   if(deliver(c)){
    c.handoff=w.clock
    c.hauls=(c.hauls||0)+1
    if(c.hauls==25){memory(c,'Earned a copper courier badge');log(c.name+' carried 25 loads for the village.')}
   }
   c.cargo=null;c.deliveries++;c.task='Resting';c.work=(id+c.deliveries)%4
   if(c.deliveries===1||c.deliveries%100===0)memory(c,'Finished trip '+c.deliveries+' as '+c.job.toLowerCase())
   if(c.trait=='Sociable')c.work+=2
   if(homeOf(id)===60)c.work+=5
   if(house(c.home)?.furnished)c.work=Math.max(0,c.work-2)
   continue
  }
  if(c.task=='Visiting'){
   c.mood='♪';c.until=w.clock+2
   if(c.work-->0)continue
   finishVisit(c)
   c.task='Returning';travel(c,60);continue
  }
  let h=house(c.site)
  c.task='Working';tutor(c)
  if(h&&h.left){
   if(c.kit===h.i){h.supplied=true;delete c.kit}
   if(!h.supplied&&h.materials)continue
   h.left=Math.max(0,h.left-(c.trait=='Steady'?2:1))
   if(h.left)continue
   if(bedsIn(h))settleHomes()
   log((h.name||plans[h.k][0])+' completed by '+c.name)
   memory(c,'Completed '+(h.name||plans[h.k][0]))
   let linked=w.projects?.find(p=>p.id===h.workId);if(linked)linked.finished=w.clock
   if(great(h.k)){w.milestones.push(w.log[0]);w.party=w.clock+18}
   if(village()&&!w.founded){w.founded=true;log('A medieval village at last!')}
  }else if(++c.work<(c.trait=='Curious'?3:4)-(c.skills?.[c.kind]>=12?1:0)-(c.order?.powered?1:0))continue
  else if(c.order){
   if(c.kind===-1||h&&h.k===c.kind&&!h.paused&&h.serial===c.order.serial)produce(c,h)
   else {cancelOrder(c);continue}
  }else if(c.inputs){cancelOrder(c);continue}
  c.task='Returning';travel(c,60)
 }
 if(w.clock%43==0){
  let id=w.people.findIndex(c=>c.at===60&&!c.route.length&&!c.breakTime),c=w.people[id]
  if(c&&!rainNow()){
   w.pet={id,kind:Math.floor(w.clock/43)%2,end:w.clock+4};c.mood='♥';c.until=w.pet.end
   memory(c,w.pet.kind?'Tossed a stick for Pip':'Scratched Fig behind the ears')
  }
 }
 if(w.clock%60==0)add(4,Math.max(0,Math.min(2,space()[4])))
 if(w.clock%120===0){
  let home=w.houses.find(h=>bedsIn(h)&&!h.furnished)
  if(home&&w.stock[14]){spend(14,1);home.furnished=true}
  if(w.stock[11]>=2){
   let i=cells.find(i=>w.traffic?.[i]>=8&&!w.paving?.includes(i)&&!house(i)&&!wild(i))
   if(i!=null){spend(11,2);(w.paving??=[]).push(i)}
  }
  if(built(9)&&w.stock[13]&&space()[4]>=8){spend(13,1);add(4,8)}
  // Public readings make room for a new institution's inaugural publication.
  let opening=w.houses.find(t=>gates.includes(t.k)&&!t.left&&!t.served&&!t.paused&&plans[t.k][6][4])
  if(opening&&Object.entries(plans[opening.k][5]).every(([k,n])=>w.stock[k]>=n)&&!w.people.some(c=>c.order&&c.site===opening.i)&&space()[4]<34&&w.stock[4]>=34){spend(4,34);log('Neighbors shared 34 lore at a public reading.')}
  // Households pay for repairs and furnishings from available surplus.
  for(let k of [0,1,3,5])spend(k,Math.min(Math.ceil(w.people.length/4),Math.max(0,w.stock[k]-Math.min(100,limit()/2))))
 }
 if(w.clock%600==480&&village()){
  const event=['First fire','Lantern walk','Printer’s fair','Railway jubilee','Museum night','Festival of gardens'][era()]
  w.party=w.clock+22;log(event+' • neighbors gathered for supper')
  w.people.filter(c=>c.at===60&&!c.route.length&&c.breakTime==='Supper').forEach(c=>{c.mood='♪';c.until=w.party;memory(c,'Joined the '+event.toLowerCase())})
 }
 if(w.clock%17===0)meet()
 if(w.clock%60===0){
  let l=ledger()
  l.series??=[]
  l.series.push({t:w.clock,stock:w.stock.slice(),made:l.made.slice(),used:l.used.slice()})
  if(l.series.length>30)l.series.shift()
 }
 if(w.clock%600==0)log(['Apple blossoms opened by the brook.','Fireflies returned to the orchard.','The harvest dance brought everyone together.','Snow dusted the bridge.'][Math.floor(w.clock/1800)%4])
}
function advance(n){for(let i=0;i<n;i++)step()}
function offline(now){
 let elapsed=Math.min(1800,Math.max(0,Math.floor((now-w.stamp)/4000)))
 if(elapsed>=6&&!w.paused){let loads=ledger().loads,count=w.people.length,sites=w.houses.filter(h=>h.left).length
 advance(elapsed)
 log('Welcome back • '+(ledger().loads-loads)+' deliveries, '+(w.people.length-count)+' arrivals and '+(sites-w.houses.filter(h=>h.left).length)+' finished buildings.')}
 w.stamp=now
}
function focusCheck(now){if(w.timer?.end&&now>=w.timer.end){if(!w.timer.rest){add(9,1);inspire();w.sessions.push(now);if(w.sessions.length===1){log('A lantern was raised for your first focus session.');w.milestones.push(w.log[0])}log('A moment of inspiration.')}w.timer=null;return true}}
function valid(a){
 try{
 if(!a||![1,2].includes(a.v)||!Array.isArray(a.people)||!Array.isArray(a.stock)||!Array.isArray(a.houses)||!Array.isArray(a.log)||a.log.some(t=>typeof t!='string'))return false
 if(!tradeCheck(a)||!validateExtras(a))return false
 if(a.wards&&(!Array.isArray(a.wards)||a.wards.some(d=>d&&(!Number.isInteger(d.kind)||!specialties[d.kind]||typeof d.name!='string'))))return false
 if(a.v==2&&(!Array.isArray(a.milestones)||a.people.some(c=>!Array.isArray(c.memories))))return false
 if(new Set(a.houses.map(h=>h.i)).size!==a.houses.length||a.houses.some(h=>!Number.isFinite(h.left)))return false
 if(a.people.some(c=>c.origin!=null&&(!cells.includes(c.origin)||!Number.isInteger(c.distance)||c.distance<0||c.distance>121)))return false
 if(a.people.some(c=>c.inputs&&(!['Working','Outbound'].includes(c.task)||JSON.stringify(c.inputs)!==JSON.stringify(plans[c.kind]?.[5])||!a.houses.some(h=>h.i===c.site&&h.k===c.kind&&!h.left))))return false
 if(a.people.some(c=>c.uid!=null)&&a.people.some(c=>c.uid==null))return false
 if(a.people.some(c=>c.uid!=null)&&new Set(a.people.map(c=>c.uid)).size!==a.people.length)return false
 if(a.people.some(c=>c.uid!=null&&(!Number.isInteger(c.uid)||c.uid<1||c.uid>a.people.length)))return false
 if(a.salvage!=null&&(!Number.isSafeInteger(a.salvage)||a.salvage<0))return false
 if(a.people.some(c=>c.cargo&&c.task!=='Returning'||typeof c.job!=='string'||c.home!=null&&c.home!==60&&!a.houses.some(h=>h.i===c.home&&bedsIn(h))))return false
 if(a.houses.some(h=>h.served!=null&&(!a.ledger||!Number.isSafeInteger(h.served)||h.served<0||h.served>h.batches||!h.serial)))return false
 if(a.people.some(c=>c.life&&(!c.life.visits||!Number.isInteger(c.life.goal)||!plans[c.life.goal]||!Number.isFinite(c.life.count)||!Number.isFinite(c.life.bed)||!Number.isFinite(c.life.wake)||!Number.isFinite(c.life.supper))))return false
 if(a.ledger){
  let l=a.ledger,ids=new Set()
  if(l.series&&(!Array.isArray(l.series)||l.series.length>30||!l.series.every(row=>[row.stock,row.made,row.used].every(list=>Array.isArray(list)&&list.length===a.stock.length&&list.every(v=>Number.isSafeInteger(v)&&v>=0)))))return false
  if(!Number.isSafeInteger(l.next)||!Array.isArray(l.history)||![l.start,l.made,l.used,l.short].every(t=>Array.isArray(t)&&t.length===a.stock.length&&t.every(n=>Number.isSafeInteger(n)&&n>=0)))return false
  for(let c of a.people)if(c.order){
   let o=c.order
   if(ids.has(o.id)||!Number.isSafeInteger(o.id)||o.id>l.next||!o.output||!Object.keys(o.output).length||!Object.entries(o.output).every(([k,v])=>goods[k]&&Number.isSafeInteger(v)&&v>0&&v<=40))return false
   if(c.cargo){
    if(JSON.stringify(c.cargo)!==JSON.stringify(o.output))return false
   }else{
    if(!['Outbound','Working'].includes(c.task))return false
    if(c.kind===-1){
     if(JSON.stringify(o.output)!==JSON.stringify(gather[c.fallback]))return false
    }else{
     let h=a.houses.find(h=>h.i===c.site&&h.k===c.kind&&h.serial===o.serial&&!h.left)
     if(!h||!plans[h.k][4]||JSON.stringify(c.inputs||{})!==JSON.stringify(plans[h.k][5]))return false
     if(!Object.entries(o.output).every(([k,n])=>{
      let amount=plans[h.k][6][k]
      return amount&&[amount,amount+1,amount*2,amount*2+1,amount+2,amount*2+2].includes(n)
     }))return false
    }
   }
   ids.add(o.id)
  }
  if(a.stock.some((n,k)=>n+regionalUnits(a,k)+(k===0?a.salvage||0:0)+a.people.reduce((sum,c)=>sum+(c.inputs?.[k]||0)+(c.cargo?.[k]||0),0)!==l.start[k]+l.made[k]-l.used[k]))return false
 }else if(a.people.some(c=>c.order))return false
 if(a.timer&&![a.timer.left,a.timer.end].some(n=>Number.isFinite(n)&&n>0))return false
 if(a.people.some(c=>!['Resting','Outbound','Working','Visiting','Returning'].includes(c.task)||typeof c.friend!='object'||Object.keys(c.friend).some(i=>!a.people[i])))return false
 return [1,2,5].includes(a?.speed)&&Number.isInteger(a.seed)&&a.tasks?.every(t=>typeof t?.name=='string')&&a.tech?.every(k=>Number.isInteger(k)&&studies[k])&&a.people?.every(c=>Number.isFinite(c?.work)&&Number.isInteger(c.deliveries)&&(!c.cargo||Object.entries(c.cargo).every(([k,v])=>goods[k]&&Number.isInteger(v)&&v>0)))&&a.houses?.every(h=>Number.isInteger(h?.k)&&[1,2].includes(h?.level))&& typeof a.name=='string'&&[10,goods.length].includes(a.stock?.length)&&a.stock.every(n=>Number.isFinite(n)&&n>=0)&&a.people?.length>=3&&a.people.length<=100&&a.people.every(c=>cells.includes(c.at)&&Array.isArray(c.route)&&c.route.every(i=>cells.includes(i))&&typeof c.name=='string'&&c.friend)&&Array.isArray(a.houses)&&a.houses.every(h=>(lots.includes(h.i)||(a.bank&&bank.includes(h.i)))&&plans[h.k]&&h.level>=1&&h.left>=0)&&['log','tasks','tech','sessions'].every(k=>Array.isArray(a[k]))&&Number.isFinite(a.clock)&&Number.isFinite(a.stamp)&&[15,30,60].includes(a.fps)
 }catch{return false}
}


// Ambient visits use world coordinates. An interaction only counts after arrival.
const visits=[
 ['Read beneath the willow',27,'book',8],['Sketch the bridge',62,'ink',8],
 ['Watch the river',93,'fish',6],['Feed the ducks',62,'crumbs',7],
 ['Learn a song',60,'note',6],['Tend herbs',57,'leaf',8],
 ['Share lunch',60,'loaf',8,'company'],['Tell a story',60,'book',7,'company'],
 ['Set out lanterns',27,'light',6,'evening'],['Mend the fence',34,'hammer',7],
 ['Polish the mill',-6,'brush',7],['Sweep the stall',-8,'brush',6],
 ['Gather fallen fruit',-13,'apple',7],['Read the news',-9,'book',7],
 ['Water seedlings',-2,'water',6],['Sample a loaf',-7,'loaf',6],
 ['Sort timber',-5,'log',6],['Shelter by the fire',60,'light',6,'rain'],
 ['Visit a friend',60,'gift',7,'friend'],['Fold a paper bird',60,'paper',6],
 ['Press wildflowers',93,'leaf',7],['Practice lettering',57,'ink',7],
 ['Greet a customer',-8,'coin',6,'company'],['Check the rain gauge',27,'water',6,'rain'],
 ['Count the stars',93,'star',8,'evening'],['Play with Fig',60,'paw',6,'pet']
].map(([action,place,prop,duration,when],id)=>({id,action,place,prop,duration,when,cooldown:90+id*3}))
const interests=['Birdwatching','Stories','Woodcraft','Drawing','Gardening','Music']
function identity(c){
 if(c.life)return c.life
 const r=Math.abs(c.look??(c.uid*7919^w.seed))
 return c.life={interest:interests[r%6],keepsake:['pressed fern','red ribbon','brass bell','smooth pebble','carved bird','blue feather'][r%6],wake:r%21,supper:444+r%10,bed:492+r%12,visits:{},goal:[2,6,7,8,13,0][(c.uid-1)%6],count:0}
}
function chooseVisit(c){
 let life=identity(c),d=w.clock%600
 if(d>414||w.clock<(life.again||0))return false
 let start=(c.uid*7+life.count*5+Math.floor(w.clock/41))%visits.length
 for(let j=0;j<visits.length;j++){
  let v=visits[(start+j)%visits.length]
  if((life.visits[v.id]??-999)+v.cooldown>w.clock)continue
  if(v.when==='evening'&&d<354||v.when==='rain'&&!rainNow()||rainNow()&&v.when!=='rain'&&v.place>=0)continue
  let friend=v.when==='friend'?favoriteOf(c):null
  if(v.when==='friend'&&!friend)continue
  if(v.when==='pet'&&!w.animals?.some(p=>p.owner===c.uid))continue
  let site=friend?.at??(v.place<0?w.houses.find(h=>h.k===-v.place&&!h.left)?.i:v.place)
  if(site==null||site!==c.at&&!route(c.at,site).length)continue
  c.site=site;c.task='Visiting';c.job=v.action;c.work=v.duration;c.kind=-2
  life.visit=v.id;life.other=friend?.uid;life.again=w.clock+36
  travel(c,site);return true
 }
 return false
}
function finishVisit(c){
 let life=identity(c),v=visits[life.visit]
 if(!v)return
 delete life.visit
 let present=w.people.filter(o=>o!==c&&o.at===c.at&&!o.route.length&&o.breakTime!=='Sleeping'&&(!life.other||o.uid===life.other)).sort((a,b)=>a.uid-b.uid)
 let o=present[(Math.imul(w.clock+c.uid*197,2654435761)>>>0)%present.length]
 delete life.other
 if(!o&&['friend','company'].includes(v.when))return
 if(o)bond(c,o)
 if(v.when==='pet')w.pet={id:w.people.indexOf(c),kind:0,end:w.clock+5}
 life.visits[v.id]=w.clock;life.count++;life.spot=c.at
 let story=v.action+(o?' with '+o.name:'')
 if(life.count===1||life.count%5===0)memory(c,story)
 ;(w.encounters??=[]).unshift({at:c.at,people:o?[c.uid,o.uid]:[c.uid],event:v.id,tick:w.clock})
 w.encounters.length=Math.min(36,w.encounters.length)
}
function apprenticeship(c,h){
 let life=identity(c)
 life.workplace=h.i
 let n=c.skills[h.k]
 if(n===1||n===12)memory(c,(n===1?'First day as ':'Qualified as ')+plans[h.k][4])
 if(n===12||h.k===life.goal&&n===6){
  let text=n===12?'I can work faster at the '+plans[h.k][0].toLowerCase()+' now.':'I finished six loads as a '+plans[h.k][4].toLowerCase()+'. I kept my '+life.keepsake+' with me the whole way.'
  ;(w.letters??=[]).unshift({uid:c.uid,day:1+Math.floor(w.clock/600),text})
  w.letters.length=Math.min(w.letters.length,40)
 }
}
function tutor(c){
 let life=identity(c)
 if(!c.order||c.kind<0||(c.skills?.[c.kind]||0)>=12||life.lesson===c.order.id)return
 let teacher=w.people.find(o=>o!==c&&o.at===c.at&&!o.route.length&&o.kind===c.kind&&o.task==='Working'&&o.skills?.[c.kind]>=12)
 if(!teacher)return
 life.lesson=c.order.id;c.work++
 if(life.teacher!==teacher.uid){
  life.teacher=teacher.uid;memory(c,'Learned from '+teacher.name);memory(teacher,'Taught '+c.name);bond(teacher,c)
 }
}
function dailyLife(){
 let d=w.clock%600
 if(d===1||!w.animals)w.animals=['Fig','Pip','Dot'].map((name,i)=>({name,owner:w.people[i].uid}))
 if(d===0)for(let c of w.people){
  for(let k of Object.keys(c.friend))if((c.lastMet?.[k]??w.clock)<w.clock-1200&&c.friend[k]>1)c.friend[k]--
 }
 if(w.clock%41===0){
  for(let h of w.houses.filter(bedsIn)){
   let group=w.people.filter(c=>c.home===h.i&&c.at===h.i&&!c.route.length&&c.breakTime!=='Sleeping')
   if(group.length>=2)bond(group[0],group[1])
  }
 }
}

// A private note is linked by a construction ID, never by a public building name.
const categories=['Learning','Creative','Sport','Community','Personal']
const monuments=['Academy','Stadium','Art workshop','Botanical garden','Heritage museum']
plans.push(['Harbor',55,35,'Open a route to Fern Key',null,null,null,2])
for(let name of monuments)plans.push([name,45,20,'Great Work · 180 work'])
function commission(name,category,goal,design,assist=false){
 let i=plots().find(i=>!house(i))
 if(!name.trim()||!categories.includes(category)||!monuments[design]||i==null||!build(i,35+design))return false
 let h=house(i)
 h.workId=++ledger().next
 ;(w.projects??=[]).push({id:h.workId,name:name.trim().slice(0,55),category,goal:goal.trim().slice(0,55),design,assist:!!assist,contributions:0,started:w.clock})
 return true
}
function projectSite(p){return w.houses.find(h=>h.workId===p.id)}
function inspire(){
 for(let p of w.projects||[]){
  let h=projectSite(p)
  if(!p.assist||!h?.left||h.left<=1||!w.stock[9])continue
  spend(9,1);h.left=Math.max(1,h.left-15);p.contributions++;break
 }
}
function publicWorld(){
 let a=JSON.parse(JSON.stringify(w))
 delete a.projects;delete a.timer;delete a.calendar;delete a.weekly
 a.tasks=[];a.sessions=[]
 return a
}
function validateExtras(a){
 if(a.scenario!=null&&!['Classic','Studio','Merchant'].includes(a.scenario))return false
 if(a.projects&&(!Array.isArray(a.projects)||a.projects.some(p=>!Number.isInteger(p.id)||typeof p.name!=='string'||typeof p.goal!=='string'||!categories.includes(p.category)||!monuments[p.design]||!Number.isSafeInteger(p.contributions))))return false
 if(a.mix&&(!Array.isArray(a.mix)||a.mix.length!==7||a.mix.some(n=>!(n>=0&&n<=1))))return false
 if(a.traffic&&typeof a.traffic!=='object'||a.paving&&!Array.isArray(a.paving))return false
 if(a.letters&&!Array.isArray(a.letters)||a.encounters&&!Array.isArray(a.encounters)||a.animals&&!Array.isArray(a.animals))return false
 return true
}

// Fern Key is a second stock owner. Both inventories and the boat are physical.
const routesBySeason=[
 {give:8,units:4,take:3,receive:14},
 {give:5,units:3,take:1,receive:12},
 {give:13,units:2,take:3,receive:20},
 {give:11,units:4,take:0,receive:16}
]
function manifest(a){
 return a.isle?routesBySeason[a.isle.trips%routesBySeason.length]:null
}
function portStatus(){
 if(!w.houses.some(h=>h.k===34&&!h.left&&!h.paused)||!w.isle)return 'Finish or reopen the harbor.'
 if(w.ship)return (w.ship.left>42?'Outbound':'Coming home')+' · '+w.ship.left+' seconds left at 1×'
 if(!built(8)||!w.houses.some(h=>h.k===8&&h.served))return 'Complete a market sale first.'
 let r=manifest(w)
 if(w.stock[r.give]<r.units)return 'Need '+(r.units-w.stock[r.give])+' more '+goods[r.give]
 if(space()[r.take]<r.receive)return 'Make room for '+r.receive+' '+goods[r.take]+'. Build or upgrade a storehouse.'
 if(w.isle.stock[r.take]<r.receive)return 'Waiting on the island supply boat.'
 return ''
}
function launchTrade(){
 let port=w.houses.find(h=>h.k===34&&!h.left&&!h.paused)
 if(portStatus())return false
 let r=manifest(w)
 w.stock[r.give]-=r.units
 w.ship={port:port.i,left:84,id:++ledger().next}
 return true
}
function seaTick(){
 if(!w.isle&&built(34))w.isle={stock:emptyCounts(),trips:0}
 if(!w.isle)return
 let isle=w.isle
 if(w.clock%60===0){
  for(let [k,n] of [[0,8],[1,6],[3,10]]){
   let units=Math.min(n,Math.max(0,80-isle.stock[k]))
   ledger().made[k]+=units;isle.stock[k]+=units
  }
  for(let k of [5,8,11,13])if(isle.stock[k]){isle.stock[k]--;ledger().used[k]++}
  if(isle.auto)launchTrade()
 }
 if(!w.ship)return
 let ship=w.ship,r=manifest(w)
 --ship.left
 if(ship.left===42){
  isle.stock[r.give]+=r.units
  isle.stock[r.take]-=r.receive
 }
 if(ship.left===0){
  w.stock[r.take]+=r.receive
  isle.trips++;log('Fern Key received '+r.units+' '+goods[r.give]+'. The boat returned with '+r.receive+' '+goods[r.take]+'.')
  delete w.ship
 }
}
function regionalUnits(a,k){
 if(!a.isle)return 0
 let amount=a.isle.stock[k],r=manifest(a)
 if(a.ship)amount+=a.ship.left>42?(k===r.give?r.units:0):(k===r.take?r.receive:0)
 return amount
}
function recordSeason(){
 let t=w.clock
 if(t!==1&&t%600!==0)return
 let archive=w.maps??=[]
 archive.push({t,era:era(),people:w.people.length,sites:w.houses.filter(h=>!h.left).map(h=>[h.i,h.k]),loads:ledger().loads,trips:w.isle?.trips||0})
 if(archive.length>49)archive.splice(1,1)
 if(t%7200===0){
  let prior=archive.find(m=>m.t===Math.max(1,t-7200))
  let year={year:t/7200,population:w.people.length,buildings:archive.at(-1).sites.length,loads:ledger().loads-(prior?.loads||0),trips:(w.isle?.trips||0)-(prior?.trips||0)}
  ;(w.years??=[]).unshift(year);w.years.length=Math.min(12,w.years.length)
  log('Year '+year.year+' closed with '+year.population+' neighbors and '+year.loads+' deliveries.')
 }
}
function tradeCheck(a){
 if(a.isle&&(!a.ledger||!Array.isArray(a.isle.stock)||a.isle.stock.length!==goods.length||!a.isle.stock.every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isSafeInteger(a.isle.trips)||a.isle.trips<0))return false
 if(a.ship&&(!a.isle||!a.houses.some(h=>h.i===a.ship.port&&h.k===34&&!h.left)||!Number.isInteger(a.ship.left)||a.ship.left<1||a.ship.left>84))return false
 if(a.maps&&(!Array.isArray(a.maps)||a.maps.length>49||!a.maps.every(m=>m&&[m.t,m.era,m.people,m.loads,m.trips].every(Number.isSafeInteger)&&Array.isArray(m.sites)&&m.sites.length<=121&&m.sites.every(s=>Array.isArray(s)&&cells.includes(s[0])&&Number.isInteger(s[1])&&plans[s[1]]))))return false
 if(a.years&&(!Array.isArray(a.years)||a.years.length>12||a.years.some(y=>!y||![y.year,y.population,y.loads,y.trips,y.buildings].every(Number.isSafeInteger))))return false
 return true
}
