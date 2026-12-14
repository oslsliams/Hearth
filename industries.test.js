function demand(pass,label){if(!pass)throw Error(label+' at '+w.clock+' '+w.stock)}
w=willowbend();w.stock[0]=130;w.stock[1]=130;w.tech.push(4,5,6)
for(let k of [3,5,9,27,28,29,30,31,32,33]){
 let i=lots.find(i=>!house(i))
 for(let t=0;!allowed(k)&&t<2000;t++)step()
 demand(build(i,k),'start '+k)
 for(let t=0;house(i).left&&t<800;t++)step()
 demand(house(i).supplied&&!house(i).left,'builder brought materials '+k)
}
advance(2400)
demand(valid(w),'reload')
for(let i=10;i<17;i++)demand(ledger().made[i]&&ledger().used[i],goods[i]+' '+ledger().made[i]+' / '+ledger().used[i])
demand(w.paving.length>0&&w.houses.some(h=>h.furnished),'paving and comfort')
let old=willowbend();old.stock.length=10
demand(valid(old)&&migrate(old).stock.length===17,'legacy')
'PASS industries '+ledger().made.slice(10)+' used '+ledger().used.slice(10)
