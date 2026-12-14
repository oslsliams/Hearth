const press=a=>callbacks.click({target:{closest:()=>({dataset:{do:a}})}})
function verifyUI(ok,what){if(!ok)throw Error(what)}
w=willowbend();advance(31);w.name='Keep';w.tasks=[{name:'Personal'}];w.timer={left:5000};save()
let stored=db.hearth1,write=localStorage.setItem
delete db['hearth1-original-v2']
localStorage.setItem=()=>{throw Error('quota')}
loadSlot(1);verifyUI(w.name==='Keep'&&!save()&&db.hearth1===stored,'quota-safe read')
localStorage.setItem=write
press('resetNow');save();save();press('restore')
verifyUI(w.name==='Keep'&&w.tasks[0].name==='Personal'&&w.timer.left===5000,'restore across autosaves')
receive('{"v":1}');verifyUI(w.name==='Keep','invalid import')
window.tours=[fresh(),fresh()]
press('tour2');press('Focus');verifyUI(parked&&!w.tasks.length&&!w.timer&&tab!=='Focus','tour isolation')
press('returnTour');verifyUI(w.name==='Keep'&&w.timer.left===5000,'tour return')
w=willowbend();advance(3)
let employee=w.people.find(c=>c.inputs)
verifyUI(employee,'dispatch');lot=employee.site
press('factory');verifyUI(house(lot).paused&&!employee.inputs&&!employee.order&&valid(w),'release reservations on pause')
press('factory');verifyUI(!house(lot).paused,'unpause')
w=fresh();press('skip');verifyUI(w.routines&&!w.tutorial,'skip routines')
let orig=w
db.hearth2='corrupt';db.hearth2bak='corrupt';loadSlot(2)
verifyUI(damaged&&!save()&&db.hearth2==='corrupt','protect corrupt slot')
loadSlot(1);verifyUI(!damaged,'recover slot')
w=willowbend();w.houses=lots.map((i,k)=>({i,k:k%15,left:0,level:1}))
let seenLots=new Set(),original=building
building=h=>{seenLots.add(h.i)}
hostMode('strip',true)
press('street');press('street')
verifyUI(seenLots.size===lots.length,'all Strip pages')
building=original
hostMode('town',true);w=willowbend();advance(551);draw(canvas,w.clock)
verifyUI(visiblePeople.length===0,'sleepers absent from hit list')
let before=JSON.stringify(w)
press('brand');press('photo');verifyUI(w.brand,'postcard')
'PASS quota, rollback, isolation, pause production, tutorial, damaged save, Strip pages, sleeping, postcard toggle'
w=fresh()
verifyUI(commission('Private project','Learning','Secret goal',1,true),'commission')
w.tasks.push({name:'Private homework'})
w.timer={end:200}
verifyUI(focusCheck(201)&&!focusCheck(201)&&w.projects[0].contributions===1,'focus once')
advance(400)
verifyUI(w.projects[0].finished&&valid(w)&&valid(publicWorld()),'landmark finished')
verifyUI(!/Private|Secret/.test(JSON.stringify(publicWorld())),'private data excluded')
w=fresh();verifyUI(commission('No timer','Creative','',2),'no timer required')
advance(400);verifyUI(w.projects[0].finished&&!w.sessions.length,'ordinary builders')
show('Projects');show('Mixer');show('Production')
zoom=1.8;panX=53;hostMode('strip',true);hostMode('town',true)
verifyUI(zoom===1.8&&panX===53,'camera')
'PASS project privacy, ordinary construction, optional contribution and camera'
