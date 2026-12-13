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
