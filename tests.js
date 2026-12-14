let checks=0
function check(cond,label){if(!cond)throw Error(label+' @'+w.clock+' '+w.stock);checks++}
check(valid(w)&&w.people.length==3,'fresh')
check(!build(60,0)&&!build(48,0)&&!build(22,0)&&!build(24,12),'invalid')
w.name="Test";w.people[0].name="Pia"
function construct(k){
 let i=lots.find(j=>!house(j))
 for(let n=0;n<120&&!allowed(k);n++)advance(30)
 check(build(i,k),'can build '+k)
 for(let n=0;n<90&&house(i).left;n++)advance(10)
 check(!house(i).left,'built '+k)
}
for(let k of [0,1,2,3,4])construct(k)
check(village(),'village')
for(let i=0;i<4;i++){
 for(let j=0;j<100&&w.stock[4]<studies[i][1];j++)advance(30)
 check(learn(i)&&!learn(i),'study '+i)
 if(!i){construct(9);construct(5)}
}
for(let k of [6,7,8,10,10,10,10,11,12,13])construct(k)
advance(1500)
check(w.stock[3]>0&&w.stock[8]>0&&w.stock[5]>0,'chains')
check(w.people.length==30,'population')
while(w.houses.length<lots.length)construct(1)
for(let i of [...lots,33,7,77,115]){
 let path=route(60,i);check(path.at(-1)==i&&path.slice(0,-1).every(j=>!water(j)&&!house(j)),'route '+i)
}
let s=JSON.stringify(w)
w=JSON.parse(s)
check(valid(w)&&w.people[0].name=='Pia'&&w.name=='Test','load')
check(!valid({})&&!valid({...w,stock:[-1]}),'corrupt')
let start=w.clock;offline(w.stamp+1e9);check(w.clock==start+1800,'offline cap')
w.timer={end:900};check(!focusCheck(899)&&focusCheck(900)&&!focusCheck(901)&&w.stock[9]==1,'focus')
let before=Date.now()
for(let i=0;i<360;i++){
 let orders=w.people.map(c=>c.order?.id)
 advance(60)
 check(w.people.every(c=>c.route.length<=24&&cells.includes(c.at)),'map bounds')
 check(w.people.every((c,j)=>!orders[j]||c.order?.id!==orders[j]),'stale order')
 check(w.stock.every(n=>n>=0&&n<=limit()),'limits')
}
let elapsed=Date.now()-before
w=fresh();w.stock.fill(0);check(!build(24,1),'shortage');advance(600);check(allowed(1),'recovery')
'PASS '+checks+' assertions. 21,600 ticks at 30 residents in '+elapsed+' ms. Save '+s.length+' chars.'
