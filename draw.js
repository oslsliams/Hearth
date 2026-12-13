function click(a){callbacks.click({target:{closest:()=>({dataset:{do:a}})}})}
function expect(ok,s){if(!ok)throw Error(s)}
render(100)
click('Name');$('#name').value='Hill';click('named');expect(w.name=='Hill','name')
for(let i of [0,1,2]){
 click('Build');click('buy'+i);click('auto');advance(120);expect(built(i),'construction')
}
click('People');click('see0');$('#person').value='Tala';click('rename');click('save')
click('slot2');expect(w.name!='Hill','slot switch');click('slot1');expect(w.people[0].name=='Tala','restored')
click('Focus');$('#task').value='Study';click('add');click('done0');expect(w.tasks[0].done,'task')
click('start15');click('hold');expect(w.timer.left>0,'pause');click('hold');expect(w.timer.end>0,'resume');click('cancel')
click('save');click('save');db.hearth1='{';loadSlot(1);expect(w.name=='Hill','recovery')
for(let p of ['Journal','Economy','Study','Options','Build','People','Focus'])show(p)
for(let m of ['tiny','strip','island','town'])hostMode(m,false)
for(let i of [0,400,1900,3601,5402]){w.clock=i;draw(canvas,i,.2,true)}
'PASS UI logic and drawing smoke tests (mock DOM, canvas and storage)'
let legacy=fresh();legacy.v=1;legacy.people.forEach(c=>delete c.memories);delete legacy.milestones
legacy.tasks=[{name:'Biology',done:false}];legacy.sessions=[125]
legacy.timer={left:76000,rest:false};legacy.name='Founders'
let original=JSON.stringify(legacy)
db.hearth3=original;loadSlot(3);save()
expect(db['hearth3-original-v1']===original&&w.v===2,'pre-migration copy')
expect(w.timer.left===76000&&w.sessions[0]===125&&w.tasks[0].name==='Biology','personal data survived')
expect(w.people[0].name==='Rowan'&&w.houses.length===2&&w.stock[0]===85,'founders and resources migrated')
click('People');click('see0');click('favorite');click('follow');expect(w.people[0].favorite&&watch===0&&zoom>1,'follow')
click('home');expect(zoom===1&&watch===-1,'camera restored')
click('Options');click('sky3');expect(w.sky==='Rain','weather')
click('Journal');click('Study');click('Build')
'PASS: interface, backup, migration, camera, favorite and weather tests'
window.tours=[fresh(),fresh()]
let prior=w.name
click('Tours');click('tour1');expect(!save()&&parked.name===prior,'isolated tour')
click('returnTour');expect(w.name===prior&&!parked,'tour exit')
click('Economy');click('Districts');$('#ward0').value='Pine';$('#kind0').value='2';click('wardSave0')
expect(w.wards[0].kind===2&&wardName(0)==='Pine','district edit')
click('prop48');click('decor1');expect(house(48).decor==1,'landscaping')
'PASS: UI, save recovery, migration, camera, weather, tour isolation, districts and landscaping'
let homeWorld=w
click('tour2');expect(w.routines&&w.people.length===10&&parked===homeWorld,'Willowbend opens')
advance(130);click('pantry');expect(w.fullStock,'more resources')
for(let m of ['tiny','strip','island','town']){
 hostMode(m,false)
 expect(canvas.width===(m==='strip'?1720:1968),'canvas width '+m)
}
click('returnTour');expect(w===homeWorld&&!parked,'original world restored')
'PASS live tour entry and exit, resizing and stock drawer'
