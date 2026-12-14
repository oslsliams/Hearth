// JavaScriptCore integration test. Instrument transfers at the storage boundary.
function assert(ok,why){if(!ok)throw Error(why+' @ '+w.clock)}
const deposit=deliver
let total=0,partial=0,empty=0,units=0,tracked=false
deliver=function(c){
 const before=w.stock.slice(),bag=c.cargo
 let ok=deposit(c)
 if(ok&&tracked&&w.clock>1200){
  total++
  let credited=0,sent=0
  for(let [k,n] of Object.entries(bag)){sent+=n;credited+=w.stock[k]-before[k]}
  if(!credited)empty++
  else if(credited!==sent)partial++
  units+=credited
  assert(!deposit(c),'duplicate credit')
 }
 return ok
}
function audit(){
 let l=ledger()
 assert(physical().every((n,k)=>n===l.start[k]+l.made[k]-l.used[k]),'mass balance')
 assert(space().every(v=>v>=0),'overbooking')
 assert(valid(w),'save validation')
}
w=willowbend();tracked=true
let crossings=0,illegal=0,moves=0
for(let t=0;t<6000;t++){
 let prev=w.people.map(c=>c.at)
 step();audit()
 w.people.forEach((c,i)=>{
  if(c.at===prev[i])return
  moves++
  if(!legalStep(prev[i],c.at))illegal++
  if(high(c.at)!==high(prev[i]))crossings++
 })
}
tracked=false
let favorites=w.people.map(c=>Object.keys(c.friend).sort((a,b)=>c.friend[b]-c.friend[a])[0])
let pairs=w.log.filter(l=>l.includes('became friends')).map(l=>l.split(' · ')[1].split(' became')[0].split(' and ').sort().join('+'))
assert(total>0&&!empty&&!partial&&crossings&&!illegal,'delivery and stairs')
assert(new Set(favorites).size>2&&new Set(pairs).size===pairs.length,'social variety')
const results={total,empty,partial,units,crossings,illegal,moves,favorites,pairs:pairs.length,ledger:w.ledger.made,consumed:w.ledger.used}
w=willowbend();w.stock.fill(limit());advance(20)
assert(!w.ledger.loads&&!w.people.some(c=>c.order),'full stores')
w.stock[8]-=4;w.ledger.used[8]+=4
for(let [i,c] of w.people.entries())assign(c,i)
assert(w.people.filter(c=>c.order).length===1,'last slot')
let staff=w.people.find(c=>c.order)
assert(staff.inputs[7]===2,'outbound flour')
assert(dismantle(house(staff.site))&&!cancelOrder(staff),'cancel once')
assert(!dismantle(house(39)),'storehouse protection')
audit()
w=fresh();w.paused=true;let time=w.clock;offline(w.stamp+900000);assert(w.clock===time,'offline while paused')
w=willowbend();w.tech.push(3);w.stock[4]=120;w.founded=true
for(let k of [9,5,15,19,23])w.houses.push({k,i:lots.find(i=>!house(i)),left:0,level:1})
assert(!learn(4),'shell exploit')
for(let h of w.houses)h.served=1
w.lockEra=true;assert(!learn(4),'voluntary lock')
w.lockEra=false;assert(learn(4),'unlock')
w.houses.find(h=>h.k===15).served=0
assert(!learn(5),'university must operate')
for(let n=1;n<=12;n++){
 w=willowbend();w.seed=n
 let state=n
 for(let j=0;j<1500;j++){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  let c=w.people[state%10]
  if(state%29===0&&c.order)cancelOrder(c)
  if(state%37===0)c.prefer=state%10
  if(state%71===0)w=JSON.parse(JSON.stringify(w))
  if(state%137===0)w.routines=!w.routines
  if(state%103===0&&w.houses.length>6)dismantle(w.houses[state%w.houses.length])
  if(state%113===0)build(lots.find(i=>!house(i)),[0,1,2,3,4][state%5])
  step();audit()
 }
}
JSON.stringify(results)
function encounters(reverse){
 w=willowbend();settleHomes()
 for(let c of w.people)c.at=60
 if(reverse)w.people.reverse()
 for(let t=17;t<=1700;t+=17){w.clock=t;meet()}
 return JSON.stringify(w.people.map(c=>[c.uid,favoriteOf(c).uid,c.friend]).sort((a,b)=>a[0]-b[0]))
}
assert(encounters(true)===encounters(false),'relationship permutation')
'PASS '+JSON.stringify(results)
