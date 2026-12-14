w=willowbend()
const seenVisits=new Set(),roles=new Set(),daily=[new Set(),new Set()]
let busy=0,leisure=0,rest=0
for(let n=0;n<6000;n++){
 step()
 for(let [i,c] of w.people.entries()){
  if(i<2&&n<600)daily[i].add(c.breakTime||(c.cargo?'Cargo':c.task))
  if(c.task==='Working')roles.add(c.job)
  if(c.breakTime)rest++
  else if(c.order)busy++
  else leisure++
 }
 for(let v of w.encounters||[])seenVisits.add(v.event)
 if(n===1755){
  let state=JSON.stringify(w);advance(50);let future=JSON.stringify(w)
  w=JSON.parse(state);advance(50)
  if(future!==JSON.stringify(w))throw Error('non-replayable life')
  w=JSON.parse(state)
 }
}
for(let day of daily)for(let name of ['Working','Cargo','Supper','Sleeping'])if(!day.has(name))throw Error(name)
if(!valid(w)||seenVisits.size<10||!w.letters?.length||!w.people.some(c=>c.life.teacher))throw Error(JSON.stringify([valid(w),seenVisits.size,w.letters?.length,w.people.map(c=>c.life.teacher)]))
JSON.stringify({roles:[...roles],daily:daily.map(s=>[...s]),visits:seenVisits.size,letters:w.letters.length,busy,leisure,rest,teachers:w.people.filter(c=>c.life.teacher).length})
