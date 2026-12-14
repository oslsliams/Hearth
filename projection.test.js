// Supply both v2 sample saves as window.tours before running.
let diagnostics=[],paint=citizen,place=building,streetLots=[],seen=new Set(),errors=0,samples=0
building=h=>{streetLots.push(h.i);seen.add(h.i);place(h)}
citizen=(c,id,left)=>{
 if(mode==='strip'&&c.route.length){
  let points=[41,111,181,251,321,467,537,607,677,747,817]
  const project=i=>points[streetLots.indexOf(i)]??(i===60?394:40+x(i)*74+y(i)*5)
  let from=project(c.origin??(c.task==='Returning'?c.site:60)),to=project(c.task==='Returning'?60:c.site??60)
  if(from!==to){samples++;if(left!==(to<from))errors++}
 }
 paint(c,id,left)
}
for(let a of [willowbend(),...window.tours]){
 if(!valid(a))throw Error('invalid fixture')
 w=migrate(a);seen.clear();samples=errors=0
 let clicks=0,wrong=0
 canvas.getBoundingClientRect=()=>({top:0,left:0,width:984,height:664})
 for(let t=0;t<180;t++){
  step()
  mode='strip';streetLots=[];stripPage=t%Math.ceil(w.houses.length/11);draw(canvas,w.clock+.5,.5)
  mode='town';frac=.5;draw(canvas,w.clock+.5,.5)
  let person=visiblePeople[t%visiblePeople.length]
  if(person){
   clicks++;who=-1;canvas.onclick({clientX:person.a,clientY:person.b-14})
   if(who!==person.id)wrong++
  }
 }
 if(errors||!samples||wrong||seen.size!==w.houses.length||!valid(w))throw Error(JSON.stringify({errors,samples,wrong,lots:seen.size,valid:valid(w)}))
 diagnostics.push({town:w.name,people:w.people.length,buildings:seen.size,samples,errors,clicks,wrong})
}
JSON.stringify(diagnostics)
