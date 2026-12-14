function ok(v,k){if(!v)throw Error(k+' '+w.clock)}
w=willowbend();advance(250);add(1,Math.max(0,35-w.stock[1]))
ok(build(lots.find(i=>!house(i)),34),'harbor')
advance(270)
for(let j=0;j<4;j++){
 let r=manifest(w)
 // Seed the four recipes, leaving capacity and explicit debit history.
 if(w.stock[r.give]<r.units)add(r.give,r.units-w.stock[r.give])
 spend(r.take,Math.min(40,w.stock[r.take]))
 ok(launchTrade()&&!launchTrade(),'only one boat')
 ok(!dismantle(house(w.ship.port)),'dock retained')
 for(let t=0;t<84;t++){
  step()
  ok(valid(w)&&space().every(n=>n>=0),'balanced')
  if(t===22||t===49)w=migrate(JSON.parse(JSON.stringify(w)))
 }
 ok(w.isle.trips===j+1&&!w.ship,'arrival')
}
advance(7200)
ok(valid(w)&&w.years.length&&w.maps.length>=12,'yearbook')
'PASS four exchange routes, guarded port, save on each crossing, 1 year'

w=willowbend()
let atTick=0,sent=0
for(let i=0;i<6000;i++){
 step()
 if(!atTick&&allowed(34)&&build(24,34))atTick=w.clock
 if(w.isle&&!house(26))build(26,4)
 if(!sent&&launchTrade())sent=w.clock
 if(w.isle?.trips)break
}
ok(atTick&&sent&&w.isle.trips===1&&valid(w),'ordinary shipping')
'PASS 4 exchange routes, guarded port, mid-voyage saves, yearbook and ordinary Willowbend trade '+[atTick,sent,w.clock].join('/')
