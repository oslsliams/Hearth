function verify(ok,label){if(!ok)throw Error(label+' at tick '+w.clock)}
w=willowbend()
verify(valid(w),'initial town')
let seen=new Set(),saved,night=false
for(let t=0;t<1200;t++){
 step()
 verify(valid(w),'valid tick')
 for(let [id,c] of w.people.entries()){
  if(c.breakTime)seen.add(c.breakTime)
  if(c.inputs){
   seen.add('in'+c.kind)
   if(!saved)saved=JSON.stringify(w)
  }
  if(c.cargo)seen.add('out'+c.kind)
  if(c.dinnerDay!=null)seen.add('shared')
  if(c.route.length)verify(!water(c.route[0]),'river')
 }
 if(w.pet)seen.add('pet')
 if(w.clock==545)night=w.people.every((c,id)=>c.at==homeOf(id)&&!c.route.length&&c.breakTime=='Sleeping')
 if(w.clock==655)verify(w.people.every(c=>!c.breakTime),'awake')
}
verify(night,'all residents home')
for(let k of ['in6','in7','in8','out2','out6','out7','out8','shared','Supper','Sleeping','pet'])verify(seen.has(k),k)
w=JSON.parse(saved)
let courier=w.people.find(c=>c.inputs),h=house(courier.site),recipe=plans[h.k]
verify(valid(w),'restore mid trip')
courier.inputs={0:500}
verify(!valid(w),'reject altered cargo recipe')
w=JSON.parse(saved)
advance(100)
let continued=JSON.stringify(w)
w=JSON.parse(saved);advance(100);verify(continued==JSON.stringify(w),'deterministic resume')
w=willowbend();w.people=w.people.slice(0,3);w.censusLimit=3
let baker=w.people[2];w.stock[7]=2;w.stock[8]=0;baker.at=60
assign(baker,2)
verify(w.stock[7]===0&&baker.inputs[7]===2,'flour on departure')
for(let i=0;i<22&&!baker.cargo;i++)step()
verify(!baker.inputs&&baker.cargo[8]===4&&w.stock[8]===0,'bread in transit')
while(baker.route.length)step()
step();verify(w.stock[8]===4&&!baker.cargo,'credit on return')
'PASS two Willowbend days, households, social and animal encounters, reservations, delivery, deterministic reload'
