let observations=[]
for(let seed of [17,448,1792,2107,39123,49999]){
 w=willowbend();w.seed=seed;w.biome=seed%4
 for(let day=0;day<10;day++){
  advance(600)
  let copy=JSON.parse(JSON.stringify(w))
  if(!valid(copy)||space().some(n=>n<0)||w.people.some(c=>c.route.length&&!legalStep(c.at,c.route[0])))throw Error('invalid day '+day+' seed '+seed)
  w=migrate(copy)
 }
 observations.push([seed,ledger().loads,w.letters?.length,w.maps.length])
 if(!ledger().loads||!w.letters?.length||!w.lastTrade)throw Error('stalled '+seed)
}
w=willowbend();advance(155)
let old=JSON.parse(JSON.stringify(w)),ledgerWas=old.ledger
for(let row of [ledgerWas,...ledgerWas.series,old])for(let k of ['stock','start','made','used','short'])if(row[k])row[k].length=10
if(!valid(old))throw Error('legacy save')
w=migrate(old);advance(600);if(!valid(w))throw Error('legacy ledger')
'PASS 10 days x six seeds [seed,loads,letters,snapshots] '+JSON.stringify(observations)+' plus 10-column ledger migration'
