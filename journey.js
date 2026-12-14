// Integration test. All buildings are paid for using simulation earnings.
function ensure(ok,what){if(!ok)throw Error(what+' at '+w.clock+' stock '+w.stock)}
let bench=[]
function until(fn,what){
 for(let n=0;n<360&&!fn();n++)advance(10)
 ensure(fn(),what)
}
function erect(k){
 let i=lots.find(j=>!house(j))
 until(()=>allowed(k),'funding '+plans[k][0])
 ensure(build(i,k),'placing '+k)
 until(()=>!house(i).left,'building '+k)
}
function study(i){until(()=>w.tech.includes(i)||learn(i),'learning '+i)}
function measure(target){
 until(()=>w.people.length==target,'growing to '+target)
 let snapshot=JSON.stringify(w);w.censusLimit=target;let past=w.people.map(c=>c.deliveries),start=Date.now()
 advance(1800)
 bench.push(target+' people / 1800 ticks in '+(Date.now()-start)+' ms')
 ensure(w.people.every((c,i)=>c.deliveries>past[i]||c.job==='At leisure'),'all walkers active')
 ensure(valid(JSON.parse(JSON.stringify(w))),'valid long-running save')
 w=JSON.parse(snapshot);ensure(w.stock.every(n=>n>=0&&n<=limit()),'bounded stock')
}
w=fresh()
for(let k of [0,1,2,3,4,1])erect(k)
measure(10)
study(0);study(1);erect(9);erect(5);study(2);erect(6);erect(7);erect(8)
for(let j=0;j<4;j++)erect(10)
measure(30)
study(4);ensure(era()==2&&!learn(5),'university gate')
erect(15);study(5);erect(19);erect(20);erect(20)
measure(50)
study(6);erect(23)
ensure(!learn(7),'must trade before living cities')
erect(34);erect(4)
until(()=>w.ship||launchTrade(),'send boat')
until(()=>w.isle.trips,'return cargo')
ensure(dismantle(w.houses.find(h=>h.k===34)),'retire port')
ensure(dismantle(w.houses.find(h=>h.k===3)),'retire quarry')
study(7)
ensure(era()==5,'future reached')
for(let i=0;i<3;i++)erect(22)
erect(26)
measure(100)
ensure(w.people.some(c=>c.memories.length>1),'histories retained')
ensure(w.milestones.some(l=>l.includes('Cloud gardens')),'landmark preserved')
ensure(new Set(w.people.map(c=>c.name)).size==100,'unique resident names')
ensure(!valid({...w,houses:[...w.houses,w.houses[0]]}),'reject duplicate')
ensure(!valid({...w,timer:{end:'bad'}}),'reject broken timer')
'PASS • '+bench.join(' • ')
ensure(survey()&&!survey(),'survey only once')
for(let i of bank){
 ensure(build(i,14),'expand onto bank')
 until(()=>!house(i).left,'riverbank construction')
}
for(let i of [...plots(),33,11,55,7,3,5,77,99,44,115,113,117]){
 ensure(route(60,i).at(-1)===i&&route(i,60).at(-1)===60,'reachable '+i)
}
w.wards=[{name:'Old quarter',kind:1}]
ensure(bonus({i:24},2)===1&&bonus({i:24},3)===0,'specialty')
ensure(valid(w),'expanded save')
'PASS progression, district and 32-plot map • '+bench.join(' • ')
