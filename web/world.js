'use strict'
const goods=['Wood','Stone','Food','Coins','Lore','Planks','Grain','Flour','Bread','Spark']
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
const great=k=>[12,15,19,23,26].includes(k)
const era=()=>w.tech.includes(7)?5:w.tech.includes(6)?4:w.tech.includes(5)?3:w.tech.includes(4)?2:village()?1:0
const capacity=()=>[30,30,40,55,75,100][era()]
const gates=[9,15,19,23]
const blocked=i=>i>=4&&(!village()||!built(gates[i-4]))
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
function memory(c,msg){
 c.memories??=[];c.memories.push('Day '+(1+Math.floor(w.clock/600))+' · '+msg)
 if(c.memories.length>12)c.memories.splice(1,1)
}
function migrate(a){
 if(a.v===1){
  a.v=2;a.people.forEach((c,i)=>{c.memories=[i<3?'Founding settler':'Resident of the original village']})
  a.milestones=a.log.filter(l=>/completed|Discovered|village at last/.test(l))
 }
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
 w.stock[3]-=35;w.bank=true;log('Opened six new plots along the river.');w.milestones.push(w.log[0]);return true
}
function bonus(h,k){
 let mode=w.wards?.[district(h.i)]?.kind
 return (mode==1&&[2,6].includes(+k)||mode==2&&k==3||mode==3&&k==4)?1:0
}
const traits=['Curious','Sociable','Steady','Quiet','Inventive','Cheerful']
function person(i){
 return {memories:[i<3?'Founding settler':'Joined the settlement'],name:'Rowan Mira Finn Iris Luis Nell Maia Jasper Orla Remy Ash Kai Lily Tomas Ivy Pio Alma River Theo Rue Flora Ada Leo Olive Bay Jo Hazel Kit Faye Luca'.split(' ')[i]||['June','Nico','Luz','Vera','Noel','Kira','Milo'][i%7]+' '+['Pine','Bell','Frost','Ash','Fern','Oaks','Reed','Rye','Dawn','Lake'][Math.floor((i-30)/7)],trait:traits[i%6],at:60,route:[],work:0,job:'Settler',task:'Resting',deliveries:0,friend:{},prefer:-1}
}
function fresh(){return {v:2,milestones:[],name:'Willowbend',seed:Math.floor(Math.random()*50000),clock:0,stock:[85,32,36,0,0,0,0,0,0,0],people:[0,1,2].map(person),houses:[48,70].map(i=>({i,k:14,left:0,level:1})),tech:[],log:['Day 1 · Three friends lit the first fire.'],tasks:[],sessions:[],tutorial:true,volume:0,fps:30,weather:true,stamp:Date.now(),speed:1}}
let w=fresh()
function log(s){w.log.unshift('Day '+(1+Math.floor(w.clock/600))+' · '+s);w.log.length=Math.min(180,w.log.length)}
const house=i=>w.houses.find(h=>h.i==i),built=k=>w.houses.some(h=>!h.left&&h.k==k)
const beds=()=>w.houses.reduce((a,h)=>a+(h.left?0:({1:3,10:6,14:2,20:10,22:18}[h.k]||0)*h.level),0)
const limit=()=>120+w.houses.reduce((a,h)=>a+(h.k==4&&!h.left?150*h.level:0),0)
const village=()=>w.founded||(built(1)&&built(2)&&built(0))
function learn(i){
 let t=studies[i]
 if(!t||blocked(i)||w.tech.includes(i)||w.stock[4]<t[1]||(t[3]!=null&&!w.tech.includes(t[3])))return false
 w.stock[4]-=t[1];w.tech.push(i);log('Discovered '+t[0]);w.milestones.push(w.log[0]);return true
}
function allowed(k){let p=plans[k];return p&&(p[7]==null||w.tech.includes(p[7]))&&w.stock[0]>=p[1]&&w.stock[1]>=p[2]&&(k!=10||w.stock[5]>=5)}
function build(i,k){
 if(!plots().includes(i)||house(i)||!allowed(k))return false
 w.stock[0]-=plans[k][1];w.stock[1]-=plans[k][2];if(k==10)w.stock[5]-=5
 w.houses.push({k,i,left:great(k)?180:10,total:great(k)?180:10,level:1});return true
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
function findRoute(a,b){
 let q=[a],prev={[a]:-1}
 for(let i=0;i<q.length;i++){
  let n=q[i]
  if(n==b){let r=[];while(n!=a){r.unshift(n);n=prev[n]}return r}
  for(let j of [n-1,n+1,n-11,n+11])if(j>=0&&j<121&&Math.abs(x(n)-x(j))<=1&&prev[j]==null&&!water(j)&&(!house(j)||j==b)&&(!wild(j)||j==b||(w.bank&&x(j)==10&&y(j)>0&&y(j)<10))){
   prev[j]=n;q.push(j)
  }
 }
 return []
}
function add(k,n){w.stock[k]=Math.min(limit(),w.stock[k]+n)}
function available(p){return Object.entries(p[5]).every(([k,n])=>w.stock[k]>=n)&&Object.keys(p[6]).some(k=>w.stock[k]<limit())}
function willowbend(){
 let a=fresh()
 Object.assign(a,{seed:1792,named:true,routines:true,tutorial:false,censusLimit:10,tech:[0,1,2],
  stock:[36,22,20,0,4,5,4,0,0,0],log:['Day 1 · The mill opened its doors.'],
  houses:[[13,6],[35,2],[15,1],[48,7],[28,1],[94,8],[90,10],[68,13],[101,0],[39,4]].map(([i,k])=>({i,k,left:0,level:1,decor:[48,90,28].includes(i)?2:1})),
  people:Array.from({length:10},(_,i)=>Object.assign(person(i),{prefer:[2,6,7,8,13,0,2,7,6,8][i],at:i<3?15:i<6?28:90}))})
 return a
}
const rainNow=()=>w.sky=='Rain'||((!w.sky||w.sky=='Auto')&&w.weather&&w.clock%420>348)
function homeOf(id){
 for(let h of w.houses){
  if(h.left)continue
  id-=({1:3,10:6,14:2,20:10,22:18}[h.k]||0)*h.level
  if(id<0)return h.i
 }
 return 60
}
function travel(c,dest){
 c.origin=c.at;c.route=route(c.at,dest);c.distance=c.route.length
}
function routine(c,id){
 let d=w.clock%600
 if(c.breakTime){
  if(c.breakTime=='Sleeping'&&w.routines&&d>=492)return true
  if(c.breakTime=='Supper'&&w.routines&&d>=444&&d<492){
   let j=w.people.findIndex(o=>o!==c&&o.at===c.at&&o.breakTime=='Supper')
   if(j>=0&&c.dinnerDay!==Math.floor(w.clock/600)){
    c.dinnerDay=Math.floor(w.clock/600);c.friend[j]=(c.friend[j]||0)+1
    memory(c,'Shared supper with '+w.people[j].name);c.mood='♥';c.until=w.clock+8
   }
   return true
  }
  c.breakTime=null;c.work=0
 }
 if(!w.routines||d<444+id%13)return false
 let bed=d>=492+id%13, site=bed?homeOf(id):60
 c.breakTime=bed?'Sleeping':'Supper';c.site=site;travel(c,site)
 return true
}
function assign(c,id){
 let sites=w.houses.filter(h=>h.left>0),h=id<Math.max(3,sites.length*3)?sites[id%sites.length]:null
 let list=w.houses.filter(h=>!h.left&&plans[h.k][4]&&available(plans[h.k]))
 if(!h&&list.length){
  let favored=[9,8,5,13,12,2][id%6]
  h=list.find(h=>h.k==c.prefer)||(c.deliveries%3===1&&list.find(h=>h.k==favored))||list[(id+c.deliveries)%list.length]
  if(id>2&&id%3==1&&w.people.some(o=>o!==c&&o.site==h.i&&o.task!='Returning'))h=null
 }
 if(!rainNow()&&!sites.length&&c.deliveries>0&&(c.deliveries+id)%(c.trait=='Sociable'?4:9)==0){
  let venues=w.houses.filter(t=>!t.left&&[8,13,17,21,26].includes(t.k)),target=venues[(id+c.deliveries)%venues.length]
  c.site=target?.i??(id%2?27:93);c.task='Visiting';travel(c,c.site);c.work=3;c.job=target?'Visiting '+plans[target.k][0]:'Taking a walk';c.kind=-2;return
 }
 let fallback=(id+c.deliveries)%4
 // Maintain a route to basic resources even with a continuously busy mill.
 if(!sites.length&&id===0&&Math.min(...w.stock.slice(0,3))<10){
  h=null;fallback=w.stock.indexOf(Math.min(...w.stock.slice(0,3)))
 }
 let dest=h?h.i:[[33,11,55],[7,3,5],[77,99,44],[115,113,117]][fallback][(id+Math.floor(c.deliveries/4))%3]
 c.job=h?(h.left?'Builder':plans[h.k][4]):['Woodcutter','Stone picker','Forager','Explorer'][fallback]
 if(h&&!h.left&&Object.keys(plans[h.k][5]).length){
  c.inputs={...plans[h.k][5]}
  for(let [k,n] of Object.entries(c.inputs))w.stock[k]-=n
 }
 c.site=dest;c.kind=h?h.k:-1;travel(c,dest);c.task='Outbound';c.work=0;c.fallback=fallback
}
function step(){
 w.clock++
 if(w.clock%30==0&&w.people.length<Math.min(capacity(),beds(),w.censusLimit||100)&&w.stock[2]>=5&&village()){
  w.stock[2]-=4;let c=person(w.people.length);w.people.push(c);log(c.name+' settled in '+w.name)
 }
 if(w.clock%90==0){let n=Math.ceil(w.people.length/5),b=Math.min(n,w.stock[8]);w.stock[8]-=b;w.stock[2]=Math.max(0,w.stock[2]-n+b)}
 for(let [id,c] of w.people.entries()){
  if(c.route.length){
   let j=c.route.shift()
   if(house(j)&&j!=c.site){travel(c,c.task=='Returning'?60:c.site);continue}
   c.at=j;continue
  }
  if(c.task=='Resting'){
   if(routine(c,id)||c.work-->0)continue
   assign(c,id);continue
  }
  if(c.task=='Returning'){
   if(c.cargo)for(let [k,n] of Object.entries(c.cargo))add(k,n)
   if(c.cargo){
    c.hauls=(c.hauls||0)+1
    if(c.hauls==25){memory(c,'Earned a copper courier badge');log(c.name+' carried 25 loads for the village.')}
   }
   c.cargo=null;c.deliveries++;c.task='Resting';c.work=(id+c.deliveries)%4
   if(c.deliveries===1||c.deliveries%100===0)memory(c,'Finished trip '+c.deliveries+' as '+c.job.toLowerCase())
   if(c.trait=='Sociable')c.work+=2
   let friend=w.people.findIndex(o=>o!=c&&o.at==60)
   if(friend>=0){c.friend[friend]=(c.friend[friend]||0)+1;if(c.friend[friend]==10){let o=w.people[friend];log(c.name+' and '+o.name+' became friends.');memory(c,'Befriended '+o.name);memory(o,'Befriended '+c.name);c.mood='♥';c.until=w.clock+5}}
   continue
  }
  if(c.task=='Visiting'){
   c.mood='♪';c.until=w.clock+2
   if(c.work-->0)continue
   c.task='Returning';travel(c,60);continue
  }
  let h=house(c.site)
  c.task='Working'
  if(h&&h.left){
   h.left=Math.max(0,h.left-(c.trait=='Steady'?2:1))
   if(h.left)continue
   log((h.name||plans[h.k][0])+' completed by '+c.name)
   memory(c,'Completed '+(h.name||plans[h.k][0]))
   if(great(h.k)){w.milestones.push(w.log[0]);w.party=w.clock+18}
   if(village()&&!w.founded){w.founded=true;log('A medieval village at last!')}
  }else if(++c.work<(c.trait=='Curious'?3:4))continue
  else if(h&&h.k==c.kind&&plans[h.k][4]){
   let p=plans[h.k]
   if(c.inputs||available(p)){
    if(!c.inputs)
    for(let [k,n] of Object.entries(p[5]))w.stock[k]-=n
    c.inputs=null;h.batch=w.clock;h.batches=(h.batches||0)+1
    c.cargo=Object.fromEntries(Object.entries(p[6]).map(([k,n])=>[k,n*h.level+bonus(h,k)]))
   }
  }else if(c.kind==-1)c.cargo=[{0:4},{1:3},{2:4},{4:2}][c.fallback]
  c.task='Returning';travel(c,60)
 }
 if(w.clock%43==0){
  let id=w.people.findIndex(c=>c.at===60&&!c.route.length&&!c.breakTime),c=w.people[id]
  if(c&&!rainNow()){
   w.pet={id,kind:Math.floor(w.clock/43)%2,end:w.clock+4};c.mood='♥';c.until=w.pet.end
   memory(c,w.pet.kind?'Tossed a stick for Pip':'Scratched Fig behind the ears')
  }
 }
 if(w.clock%60==0)add(4,2)
 if(w.clock%600==480&&village()){
  const event=['First fire','Lantern walk','Printer’s fair','Railway jubilee','Museum night','Festival of gardens'][era()]
  w.party=w.clock+22;log(event+' • neighbors gathered for supper')
  w.people.filter(c=>c.at===60||c.trait=='Sociable').forEach(c=>{c.mood='♪';c.until=w.party;memory(c,'Joined the '+event.toLowerCase())})
 }
 if(w.clock%25==0&&era()>1){
  const k=[0,0,16,19,21,25][era()]
  if(built(k)){add(3,2*era());w.lastTrade=w.clock}
 }
 if(w.clock%600==0)log(['Apple blossoms opened by the brook.','Fireflies returned to the orchard.','The harvest dance brought everyone together.','Snow dusted the bridge.'][Math.floor(w.clock/1800)%4])
}
function advance(n){for(let i=0;i<n;i++)step()}
function offline(now){
 let elapsed=Math.min(1800,Math.max(0,Math.floor((now-w.stamp)/4000)))
 if(elapsed>=6&&!w.paused){let food=w.stock[2];advance(elapsed);w.stock[2]=Math.max(food,w.stock[2]);log('Welcome back • '+elapsed+' seconds of village activity.')}
 w.stamp=now
}
function focusCheck(now){if(w.timer?.end&&now>=w.timer.end){if(!w.timer.rest){add(9,1);w.sessions.push(now);if(w.sessions.length===1){log('A lantern was raised for your first focus session.');w.milestones.push(w.log[0])}log('A moment of inspiration.')}w.timer=null;return true}}
function valid(a){
 try{
 if(!a||![1,2].includes(a.v)||!Array.isArray(a.people)||!Array.isArray(a.stock)||!Array.isArray(a.houses)||!Array.isArray(a.log)||a.log.some(t=>typeof t!='string'))return false
 if(a.wards&&(!Array.isArray(a.wards)||a.wards.some(d=>d&&(!Number.isInteger(d.kind)||!specialties[d.kind]||typeof d.name!='string'))))return false
 if(a.v==2&&(!Array.isArray(a.milestones)||a.people.some(c=>!Array.isArray(c.memories))))return false
 if(new Set(a.houses.map(h=>h.i)).size!==a.houses.length||a.houses.some(h=>!Number.isFinite(h.left)))return false
 if(a.people.some(c=>c.origin!=null&&(!cells.includes(c.origin)||!Number.isInteger(c.distance)||c.distance<0||c.distance>121)))return false
 if(a.people.some(c=>c.inputs&&(!['Working','Outbound'].includes(c.task)||JSON.stringify(c.inputs)!==JSON.stringify(plans[c.kind]?.[5])||!a.houses.some(h=>h.i===c.site&&h.k===c.kind&&!h.left))))return false
 if(a.timer&&![a.timer.left,a.timer.end].some(n=>Number.isFinite(n)&&n>0))return false
 if(a.people.some(c=>!['Resting','Outbound','Working','Visiting','Returning'].includes(c.task)||typeof c.friend!='object'||Object.keys(c.friend).some(i=>!a.people[i])))return false
 return [1,2,5].includes(a?.speed)&&Number.isInteger(a.seed)&&a.tasks?.every(t=>typeof t?.name=='string')&&a.tech?.every(k=>Number.isInteger(k)&&studies[k])&&a.people?.every(c=>Number.isFinite(c?.work)&&Number.isInteger(c.deliveries)&&(!c.cargo||Object.entries(c.cargo).every(([k,v])=>goods[k]&&Number.isInteger(v)&&v>0)))&&a.houses?.every(h=>Number.isInteger(h?.k)&&[1,2].includes(h?.level))&& typeof a.name=='string'&&a.stock?.length===10&&a.stock.every(n=>Number.isFinite(n)&&n>=0)&&a.people?.length>=3&&a.people.length<=100&&a.people.every(c=>cells.includes(c.at)&&Array.isArray(c.route)&&c.route.every(i=>cells.includes(i))&&typeof c.name=='string'&&c.friend)&&Array.isArray(a.houses)&&a.houses.every(h=>(lots.includes(h.i)||(a.bank&&bank.includes(h.i)))&&plans[h.k]&&h.level>=1&&h.left>=0)&&['log','tasks','tech','sessions'].every(k=>Array.isArray(a[k]))&&Number.isFinite(a.clock)&&Number.isFinite(a.stamp)&&[15,30,60].includes(a.fps)
 }catch{return false}
}

