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
const cells=Array.from({length:121},(_,i)=>i), x=i=>i%11,y=i=>Math.floor(i/11)
const water=i=>x(i)==8&&y(i)!=5&&y(i)!=1&&y(i)!=9
const wild=i=>x(i)==0||x(i)==10||y(i)==0||y(i)==10
const lots=cells.filter(i=>!wild(i)&&!water(i)&&x(i)!=8&&x(i)!=5&&y(i)!=5&&(x(i)%2==0||x(i)==9&&(y(i)==1||y(i)==9)))
const traits=['Curious','Sociable','Steady','Quiet','Inventive','Cheerful']
function person(i){
 return {name:'Rowan Mira Finn Iris Luis Nell Maia Jasper Orla Remy Ash Kai Lily Tomas Ivy Pio Alma River Theo Rue Flora Ada Leo Olive Bay Jo Hazel Kit Faye Luca'.split(' ')[i],trait:traits[i%6],at:60,route:[],work:0,job:'Settler',task:'Resting',deliveries:0,friend:{},prefer:-1}
}
function fresh(){return {v:1,name:'Willowbend',seed:Math.floor(Math.random()*50000),clock:0,stock:[85,32,36,0,0,0,0,0,0,0],people:[0,1,2].map(person),houses:[48,70].map(i=>({i,k:14,left:0,level:1})),tech:[],log:['Day 1 · Three friends lit the first fire.'],tasks:[],sessions:[],tutorial:true,volume:0,fps:30,weather:true,stamp:Date.now(),speed:1}}
let w=fresh()
function log(s){w.log.unshift('Day '+(1+Math.floor(w.clock/600))+' · '+s);w.log.length=Math.min(180,w.log.length)}
const house=i=>w.houses.find(h=>h.i==i),built=k=>w.houses.some(h=>!h.left&&h.k==k)
const beds=()=>w.houses.reduce((a,h)=>a+(h.left?0:({1:3,10:6,14:2}[h.k]||0)*h.level),0)
const limit=()=>120+w.houses.reduce((a,h)=>a+(h.k==4&&!h.left?150*h.level:0),0)
const village=()=>w.founded||(built(1)&&built(2)&&built(0))
function learn(i){
 let t=studies[i]
 if(!t||w.tech.includes(i)||w.stock[4]<t[1]||(t[3]!=null&&!w.tech.includes(t[3])))return false
 w.stock[4]-=t[1];w.tech.push(i);log('Discovered '+t[0]);return true
}
function allowed(k){let p=plans[k];return p&&(p[7]==null||w.tech.includes(p[7]))&&w.stock[0]>=p[1]&&w.stock[1]>=p[2]&&(k!=10||w.stock[5]>=5)}
function build(i,k){
 if(!lots.includes(i)||house(i)||!allowed(k))return false
 w.stock[0]-=plans[k][1];w.stock[1]-=plans[k][2];if(k==10)w.stock[5]-=5
 w.houses.push({k,i,left:k==12?180:10,total:k==12?180:10,level:1});return true
}
function route(a,b){
 let q=[a],prev={[a]:-1}
 for(let i=0;i<q.length;i++){
  let n=q[i]
  if(n==b){let r=[];while(n!=a){r.unshift(n);n=prev[n]}return r}
  for(let j of [n-1,n+1,n-11,n+11])if(j>=0&&j<121&&Math.abs(x(n)-x(j))<=1&&prev[j]==null&&!water(j)&&(!house(j)||j==b)&&(!wild(j)||j==b)){
   prev[j]=n;q.push(j)
  }
 }
 return []
}
function add(k,n){w.stock[k]=Math.min(limit(),w.stock[k]+n)}
function available(p){return Object.entries(p[5]).every(([k,n])=>w.stock[k]>=n)&&Object.keys(p[6]).some(k=>w.stock[k]<limit())}
function assign(c,id){
 let sites=w.houses.filter(h=>h.left>0),h=sites[id%sites.length]
 let list=w.houses.filter(h=>!h.left&&plans[h.k][4]&&available(plans[h.k]))
 if(!h&&list.length)h=list.find(h=>h.k==c.prefer)||list[(id+c.deliveries)%list.length]
 let fallback=(id+c.deliveries)%4
 // Maintain a route to basic resources even with a continuously busy mill.
 if(!sites.length&&id===0&&Math.min(...w.stock.slice(0,3))<10){
  h=null;fallback=w.stock.indexOf(Math.min(...w.stock.slice(0,3)))
 }
 let dest=h?h.i:[33,7,77,115][fallback]
 c.job=h?(h.left?'Builder':plans[h.k][4]):['Woodcutter','Stone picker','Forager','Explorer'][fallback]
 c.site=dest;c.kind=h?h.k:-1;c.route=route(c.at,dest);c.task='Outbound';c.work=0;c.fallback=fallback
}
function step(){
 w.clock++
 if(w.clock%30==0&&w.people.length<Math.min(30,beds())&&w.stock[2]>=5&&village()){
  w.stock[2]-=4;let c=person(w.people.length);w.people.push(c);log(c.name+' settled in '+w.name)
 }
 if(w.clock%90==0){let n=Math.ceil(w.people.length/5),b=Math.min(n,w.stock[8]);w.stock[8]-=b;w.stock[2]=Math.max(0,w.stock[2]-n+b)}
 for(let [id,c] of w.people.entries()){
  if(c.route.length){
   let j=c.route.shift()
   if(house(j)&&j!=c.site){c.route=route(c.at,c.task=='Returning'?60:c.site);continue}
   c.at=j;continue
  }
  if(c.task=='Resting'){
   if(c.work-->0)continue
   assign(c,id);continue
  }
  if(c.task=='Returning'){
   if(c.cargo)for(let [k,n] of Object.entries(c.cargo))add(k,n)
   c.cargo=null;c.deliveries++;c.task='Resting';c.work=2
   let friend=w.people.findIndex(o=>o!=c&&o.at==60)
   if(friend>=0){c.friend[friend]=(c.friend[friend]||0)+1;if(c.friend[friend]==10)log(c.name+' and '+w.people[friend].name+' became friends.')}
   continue
  }
  let h=house(c.site)
  c.task='Working'
  if(h&&h.left){
   h.left=Math.max(0,h.left-(c.trait=='Steady'?2:1))
   if(h.left)continue
   log((h.name||plans[h.k][0])+' completed by '+c.name)
   if(village()&&!w.founded){w.founded=true;log('A medieval village at last!')}
  }else if(++c.work<(c.trait=='Curious'?3:4))continue
  else if(h&&h.k==c.kind&&plans[h.k][4]){
   let p=plans[h.k]
   if(available(p)){
    for(let [k,n] of Object.entries(p[5]))w.stock[k]-=n
    c.cargo=Object.fromEntries(Object.entries(p[6]).map(([k,n])=>[k,n*h.level]))
   }
  }else if(c.kind==-1)c.cargo=[{0:4},{1:3},{2:4},{4:2}][c.fallback]
  c.task='Returning';c.route=route(c.at,60)
 }
 if(w.clock%60==0)add(4,2)
 if(w.clock%600==0)log(['Apple blossoms opened by the brook.','Fireflies returned to the orchard.','The harvest dance brought everyone together.','Snow dusted the bridge.'][Math.floor(w.clock/1800)%4])
}
function advance(n){for(let i=0;i<n;i++)step()}
function offline(now){
 let elapsed=Math.min(1800,Math.max(0,Math.floor((now-w.stamp)/4000)))
 if(elapsed>=6&&!w.paused){let food=w.stock[2];advance(elapsed);w.stock[2]=Math.max(food,w.stock[2]);log('Welcome back • '+elapsed+' seconds of village activity.')}
 w.stamp=now
}
function focusCheck(now){if(w.timer?.end&&now>=w.timer.end){if(!w.timer.rest){add(9,1);w.sessions.push(now);log('A moment of inspiration.')}w.timer=null;return true}}
function valid(a){return [1,2,5].includes(a?.speed)&&Number.isInteger(a.seed)&&a.tasks?.every(t=>typeof t?.name=='string')&&a.tech?.every(k=>Number.isInteger(k)&&studies[k])&&a.people?.every(c=>Number.isFinite(c?.work)&&Number.isInteger(c.deliveries)&&(!c.cargo||Object.entries(c.cargo).every(([k,v])=>goods[k]&&Number.isInteger(v)&&v>0)))&&a.houses?.every(h=>Number.isInteger(h?.k)&&[1,2].includes(h?.level))&& a?.v===1&&typeof a.name=='string'&&a.stock?.length===10&&a.stock.every(n=>Number.isFinite(n)&&n>=0)&&a.people?.length>=3&&a.people.length<=30&&a.people.every(c=>cells.includes(c.at)&&Array.isArray(c.route)&&c.route.every(i=>cells.includes(i))&&typeof c.name=='string'&&c.friend)&&Array.isArray(a.houses)&&a.houses.every(h=>lots.includes(h.i)&&plans[h.k]&&h.level>=1&&h.left>=0)&&['log','tasks','tech','sessions'].every(k=>Array.isArray(a[k]))&&Number.isFinite(a.clock)&&Number.isFinite(a.stamp)&&[15,30,60].includes(a.fps)}

