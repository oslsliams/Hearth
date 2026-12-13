'use strict'
const $=s=>document.querySelector(s),canvas=$('#map'),panel=$('aside')
let parked=null,observing=false,previousToolbar='',mode='town',tab='',choice=-1,who=0,lot=0,slot=1,pin=true,flash,ac,last=Date.now(),acc=0,frame=0,frac=0
const native=window.webkit?.messageHandlers?.host||window.hearth
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(a,s,c='',off=false)=>'<button data-do="'+a+'" class="'+c+'" '+(off?'disabled':'')+'>'+s+'</button>'
const card=s=>'<div class="card">'+s+'</div>'
const input=(id,v='',p='Name')=>'<input id="'+id+'" maxlength="55" placeholder="'+p+'" value="'+esc(v)+'">'
function notice(s){clearTimeout(flash);$('#notice').hidden=false;$('#notice').textContent=s;flash=setTimeout(()=>$('#notice').hidden=true,3400)}
function send(s){native?.postMessage(String(s))}
function read(k){try{let a=JSON.parse(localStorage.getItem(k));if(valid(a)){
 if(a.v===2&&!localStorage.getItem(k+'-original-v2'))localStorage.setItem(k+'-original-v2',JSON.stringify(a))
 if(a.v===1&&!localStorage.getItem(k+'-original-v1'))localStorage.setItem(k+'-original-v1',JSON.stringify(a))
 return migrate(a)
}}catch{}}
function save(){
 if(parked)return false
 try{
  let k='hearth'+slot;w.stamp=Date.now()
  if(read(k))localStorage.setItem(k+'bak',localStorage.getItem(k))
  localStorage.setItem(k,JSON.stringify(w));localStorage.setItem('slot',slot);return true
 }catch{notice('Save unavailable • export a backup');return false}
}
function loadSlot(i){
 resetCamera();slot=i;let k='hearth'+slot,a=read(k),backup=!a&&read(k+'bak')
 w=a||backup||fresh();offline(Date.now());focusCheck(Date.now());last=Date.now();acc=0;who=0;choice=-1;tab='';key=''
 if(backup)notice('Recovered the previous save')
 else if(a&&w.log[0]?.includes('Welcome back'))notice(w.log[0])
}
function soundscape(){
 if(!w.ambience||!w.volume||!ac||w.paused||w.timer||document.hidden)return
 const notes=[196,246.94,293.66,392,440,493.88,587.33]
 let t=ac.currentTime
 // A fresh filtered noise bed under each phrase, with softer wind in dry weather.
 let buf=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 let src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=buf;filter.type='lowpass';filter.frequency.value=rainNow()?1900:360
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.022*w.volume,t+.6);gain.gain.linearRampToValueAtTime(0,t+6)
 src.connect(filter);filter.connect(gain);gain.connect(ac.destination);src.start()
 if(rainNow())return
 for(let j=0;j<3;j++){
  let o=ac.createOscillator(),v=ac.createGain(),a=t+j*.51
  o.frequency.value=notes[(Math.floor(w.clock/12)+j*2)%notes.length]
  v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(.009*w.volume,a+.12);v.gain.exponentialRampToValueAtTime(.0001,a+3.6)
  o.connect(v);v.connect(ac.destination);o.start(a);o.stop(a+3.7)
 }
}
setInterval(soundscape,5600)
function tone(hz=523){
 if(!w.volume||w.timer||typeof AudioContext=='undefined')return
 try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=hz;v.gain.value=.045*w.volume;v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.42);o.connect(v);v.connect(ac.destination);o.start();o.stop(ac.currentTime+.44)}catch{}
}
function timerText(){
 if(!w.timer)return ''
 let n=Math.max(0,Math.ceil((w.timer.left??(w.timer.end-Date.now()))/1000))
 return (w.timer.rest?'Break ':'Focus ')+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function resetCamera(){panX=panY=0;zoom=1;watch=-1;observing=false}
const portraits=[]
function portrait(i){
 if(portraits[i%12])return portraits[i%12]
 if(!sheets.folk)return ''
 let prev=g,c=surface(128,128);g=c.getContext('2d');stamp('folk',i%12,64,128,128);g=prev
 return portraits[i%12]='<img alt="" class="portrait" src="'+c.toDataURL()+'">'
}
function topbar(){
 let name=esc(w.name),info=eras[era()]+' · Day '+(1+Math.floor(w.clock/600))+' · '+['Spring','Summer','Autumn','Winter'][Math.floor(w.clock/1800)%4]
 let dayPart=w.clock%600;info+=' · '+(dayPart<140?'Morning':dayPart<414?'Afternoon':dayPart<500?'Evening':'Night')
 $('#title').innerHTML='<svg class="seal" viewBox="0 0 48 52"><path fill="#47283a" d="M24 1L45 11V35L24 51 3 35V11Z"/><path fill="#b95a38" d="M24 7Q27 17 34 21L37 30Q36 40 24 43Q7 39 12 24L18 16V25Z"/><path fill="#ffd279" d="M16 32L24 24 32 32H29V38H25V33H22V38H18V32Z"/></svg><div><h1>'+name+'</h1><small>'+info+'</small></div>'
 $('#stats').innerHTML=goods.map((s,i)=>i>=5&&!w.fullStock?'':'<span><i>'+['▰','◆','❧','◉','✧','▤','♧','◒','◓','✦'][i]+'</i>'+s+' <b>'+w.stock[i]+'</b></span>').join('')+'<span><i>⌂</i>Homes <b>'+w.people.length+'/'+beds()+'</b></span>'+btn('pantry',w.fullStock?'Fewer goods':'All goods +')
 $('#ribbon').innerHTML=mode=='strip'?name+'　 •　 '+info+'　 •　 '+w.people.length+' residents　 •　 '+w.stock[2]+' food　 •　 '+w.stock[8]+' bread':''
 let toolbar=(parked&&mode=='town'?btn('returnTour','End tour','gold'):'')+(native?'<button id="grip" title="Move window">⠿</button>':'')+(mode=='town'?btn('pause',w.paused?'Play':'Pause')+btn('speed',w.speed+'×')+btn('mode5','Island')+btn('mode6','Strip')+btn('mode7','Tiny')+btn('photo','Postcard'):btn('mode4','Town'))+(w.timer?btn('timer',timerText(),'gold'):'')
 if(toolbar!==previousToolbar){$('#tools').innerHTML=toolbar;previousToolbar=toolbar}
 let hint=$('#guide')
 hint.hidden=!w.tutorial||!!tab||choice>=0||!!w.timer
 let next=[0,1,2].find(i=>!built(i))
 if(!hint.hidden)hint.innerHTML=btn('skip','×','close')+'<b>Welcome to Hearth</b><p>'+(w.named?(next==null?'Your village is growing. Try Island while you work, or start a focus session.':w.houses.some(h=>h.k==next)?'Watch your builders finish the '+plans[next][0].toLowerCase()+'. Supplies arrive at the fire.':'Choose a glowing plot to build a '+plans[next][0].toLowerCase()+'.'):'Three settlers have lit a fire by the brook. Give their new home a name.')+'</p>'+(!w.named?btn('Name','Name village','gold')+(window.tours?btn('tour2','Visit Willowbend'):''):next==null?btn('skip','Finish','gold'):w.houses.some(h=>h.k==next)?btn('People','Meet settlers'):btn('buy'+next,'Place '+plans[next][0],'gold'))
}
const thumbnails=[]
function thumb(k){
 if(thumbnails[k])return thumbnails[k]
 let img=document.createElement('canvas');img.width=100;img.height=114
 let prev=g;g=img.getContext('2d');at(50,95,()=>building({k,level:1}));g=prev;return thumbnails[k]='<img alt="" src="'+img.toDataURL()+'">'
}
function listPeople(){return w.people.map((c,i)=>({c,i})).sort((a,b)=>Number(!!b.c.favorite)-Number(!!a.c.favorite)).map(({c,i})=>card((c.favorite?'★ ':'')+portrait(i)+btn('see'+i,esc(c.name))+' '+c.job+'<br><small>'+c.trait+' · '+c.task+'</small>')).join('')}
function body(){
 switch(tab){
 case 'Name':return input('name',w.name)+btn('named','Settle here','gold')
 case 'Build':return '<small>Choose a building, then a meadow plot. Construction uses shared supplies.</small>'+plans.map((p,i)=>([0,15,18,21,24].includes(i)?'<h3>'+({0:'Village',15:'Renaissance',18:'Industrial',21:'Modern',24:'Garden age'})[i]+'</h3>':'')+btn('buy'+i,thumb(i)+'<div>'+p[0]+'<br><small>'+p[1]+' wood · '+p[2]+' stone<br>'+p[3]+'</small>'+(p[7]!=null&&!w.tech.includes(p[7])?'<br><b>Needs '+studies[p[7]][0]+'</b>':'')+'</div>','item',!allowed(i))).join('')
 case 'People':return listPeople()
 case 'Resident':{
  let c=w.people[who],f=Object.keys(c.friend).sort((a,b)=>c.friend[b]-c.friend[a])[0]
  let home=house(homeOf(who))
  return portrait(who)+'<h3>'+esc(c.name)+'</h3><p>'+esc(home?.name||plans[home?.k]?.[0]||'Campfire')+' · '+esc(wardName(district(homeOf(who))))+'</p>'+btn('follow','Follow','gold')+btn('favorite',c.favorite?'★ Pinned':'☆ Pin')+input('person',c.name)+btn('rename','Rename')+card(c.trait+' · '+c.job+'<p id="job"></p>'+(c.hauls>=25?'✦ Copper courier':'Courier goal · '+(c.hauls||0)+' / 25 loads')+'<br>Favorite company · '+(f?esc(w.people[f].name):'Meeting neighbors'))+card(c.memories.slice(-3).reverse().map(esc).join('<br>'))+'<p>Preferred work</p><select id="pref"><option value="-1">Help anywhere</option>'+plans.map((p,i)=>p[4]&&built(i)?'<option value="'+i+'" '+(c.prefer==i?'selected':'')+'>'+p[4]+'</option>':'').join('')+'</select>'+btn('assign','Assign')+btn('People','Directory')
 }
 case 'Property':{
  let h=house(lot),p=plans[h.k]
  return '<small>'+esc(wardName(district(h.i)))+'</small><br>'+thumb(h.k)+input('property',h.name||p[0])+btn('retitle','Rename')+card(p[0]+' · Level '+h.level+'<br>'+p[3]+'<p id="progress"></p>')+(h.left?(great(h.k)?btn('spark','Spend 1 spark • 30 work','',!w.stock[9]):''):h.level==1?btn('upgrade','Upgrade • 25 wood + 5 coins','',w.stock[0]<25||w.stock[3]<5):'')+card('Front garden<br>'+['Plain','Flowers','Lamp','Flag'].map((n,i)=>btn('decor'+i,n,(h.decor||0)==i?'on':'')).join(''))+btn('remove','Dismantle')
 }
 case 'Dismantle':return '<p>Remove this building and recover half the original wood? Existing residents stay.</p>'+btn('confirmRemove','Remove','gold')+btn('Property','Keep')
 case 'Study':return '<p>Earn 2 lore each minute. Build a library for faster research.</p>'+studies.map(([n,c,d,r],i)=>card('<b>'+n+'</b><br>'+d+'<br>'+(w.tech.includes(i)?'Learned':blocked(i)?'Requires a village and '+plans[gates[i-4]][0]:r!=null&&!w.tech.includes(r)?'Requires '+studies[r][0]:btn('learn'+i,c+' lore','',w.stock[4]<c)))).join('')+'<p>The observatory is a Great Work. Builders finish it over time. Focus sparks can speed it up.</p>'
 case 'Journal':return '<h3>Milestones</h3>'+w.milestones.slice().reverse().map(s=>card(esc(s))).join('')+'<h3>Daily life</h3>'+w.log.map(s=>card(esc(s))).join('')
 case 'Focus':return (w.timer?'<h2 id="clock"></h2>'+btn('hold',w.timer.left?'Resume':'Pause')+btn('cancel','Cancel'): '<small>Finish a focus session for one spark.</small><p>'+[15,25,45,60].map(n=>btn('start'+n,n+'m')).join('')+'</p><input id="mins" type="number" value="25" min="1" max="240">'+btn('custom','Start focus','gold')+btn('break','5m break'))+card(w.sessions.length+' sessions complete')+'<h3>Local tasks</h3>'+input('task','','New task')+btn('add','Add task')+w.tasks.map((t,i)=>card(btn('done'+i,t.done?'✓':'○')+' '+esc(t.name)+' '+btn('del'+i,'×','close'))).join('')
 case 'Tours':return '<p>Explore a working town. Changes here disappear when you end the tour. Your own world stays in its slot.</p>'+btn('tour2','Willowbend · 10 · Living world','gold')+btn('tour0','Orchard Reach · 30')+btn('tour1','Highgarden · 100')
 case 'Options':if(parked)return btn('returnTour','Return to my village')+btn('music',w.ambience?'Ambience on':'Ambience off')+btn('sound',['Off','Soft','Full'][w.volume])+card('Light & weather<br>'+['Auto','Sunset','Night','Rain','Day'].map((n,i)=>btn('sky'+i,n,(w.sky||'Auto')==n?'on':'')).join(''))
 return btn('rhythm',w.routines?'Daily routines on':'Daily routines off')+(window.tours?btn('Tours','Tour a sample village'):'')+card('Light & weather<br>'+['Auto','Sunset','Night','Rain','Day'].map((n,i)=>btn('sky'+i,n,(w.sky||'Auto')==n?'on':'')).join(''))+ btn('Name','Rename town')+btn('guide','Replay tips')+card('Sound '+btn('sound',['Off','Soft','Full'][w.volume])+' '+btn('rain',w.weather?'Rain on':'Rain off'))+btn('music',w.ambience?'Ambience on':'Ambience off')+card(btn('motion',w.reduced?'Restore motion':'Reduce motion')+btn('fps',({15:'Battery',30:'Balanced',60:'High'})[w.fps]+' · '+w.fps+' fps'))+(native?card(btn('mode3',pin?'Unpin':'Pin on top')+btn('mode2','Click through')+'<br><small>Recover with ♨ → Show & interact in the menu bar or tray.</small>'):'')+card('Save slot '+[1,2,3].map(i=>btn('slot'+i,i,i==slot?'on':'')).join('')+'<br>'+btn('save','Save now')+btn('export','Export')+btn('import','Import')+btn('Reset','Reset')+'<input id="file" type="file" accept=".json" hidden>')+'<p>Hearth · Unseen Interactive</p>'
 case 'Reset':return '<p>Start over in slot '+slot+'?</p>'+btn('resetNow','Start over')+btn('Options','Cancel')
 case 'Districts':return '<small>Specialties add one unit to each matching batch. Gardens grow food and grain. Commerce earns coins. Academies write lore.</small>'+wards.map((n,i)=>card('<b>'+n+'</b> · '+w.houses.filter(h=>district(h.i)==i).length+' buildings'+input('ward'+i,wardName(i))+'<select id="kind'+i+'">'+specialties.map((v,j)=>'<option value="'+j+'" '+(w.wards?.[i]?.kind===j?'selected':'')+'>'+v+'</option>').join('')+'</select>'+btn('wardSave'+i,'Apply'))).join('')+card(w.bank?'Riverbank open':btn('expand','Open 6 plots · 35 coins','gold',era()<2||w.stock[3]<35)+'<br>Requires Renaissance town')
 case 'Economy':return card(goods.map((n,i)=>n+' '+w.stock[i]).join(' · '))+btn('Districts','Districts & expansion','gold')+'<p>Storage limit per good · '+limit()+'</p><p>Settlers return supplies to the fire. Idle workers gather basic goods. Food supports new arrivals, up to '+capacity()+' people.</p>'+w.houses.map(h=>card(btn('prop'+h.i,esc(h.name||plans[h.k][0]))+'<br>'+plans[h.k][3]+(h.left?' · Building':' · Level '+h.level))).join('')
 default:return ''
 }
}
function outputStatus(h){
 if(h.left)return h.left+' work left'
 let p=plans[h.k],reasons=Object.entries(p[5]||{}).filter(([k,n])=>n>w.stock[k]).map(([k,n])=>'Needs '+(n-w.stock[k])+' more '+goods[k])
 if(reasons.length)return reasons.join(' · ')
 if(p[4]&&!available(p))return 'Output storage full'
 let active=w.people.filter(c=>c.site==h.i&&['Working','Outbound'].includes(c.task))
 return active.length?'On duty · '+active.map(c=>c.name).join(', '):p[4]?'Ready for a worker':'Complete'
}
function refresh(){
 draw(canvas,w.clock+frac,frac,choice>=0)
 topbar()
 $('main').className=observing?'observing':tab?'open':''
 $('#lens').innerHTML=btn('out','−')+btn('home',watch>=0?'Stop':Math.round(zoom*100)+'%')+btn('in','+')+btn('observe',observing?'Return':'View')
 panel.hidden=!tab
 let scroll=panel.scrollTop
 if(tab)panel.innerHTML=btn('close','×','close')+'<h2>'+tab+'</h2>'+body()
 panel.scrollTop=scroll
 $('footer').innerHTML=choice>=0?'<b>Place '+plans[choice][0]+'</b>'+btn('auto','Pick a plot','gold')+btn('close','Cancel'):['Build','People','Economy','Study','Journal','Focus','Options'].map(n=>btn(n,n,n==tab?'on':n=='Build'?'gold':'')).join('')
 live()
}
function live(){
 if($('#clock'))$('#clock').textContent=timerText()
 if($('#job')){let c=w.people[who];$('#job').textContent=(c.breakTime?(c.route.length?'Walking to ':'')+c.breakTime:c.task)+' · '+c.deliveries+' trips'+(c.inputs||c.cargo?' • Carrying '+Object.entries(c.inputs||c.cargo).map(([k,n])=>n+' '+goods[k]).join(', '):'')}
 if($('#progress'))$('#progress').textContent=house(lot)?outputStatus(house(lot)):''
}
function show(t=''){choice=-1;tab=t;panel.scrollTop=0;refresh()}
window.hostMode=(m,p)=>{if(mode!=m)resetCamera();mode=m;pin=p;document.body.className=(native?'':'browser ')+(m=='town'?'':'compact '+m);show()}
function download(url,name){let a=document.createElement('a');a.download=name;a.href=url;a.click()}
function begin(n,rest=false){w.timer={end:Date.now()+60000*n,rest};show('Focus')}
document.addEventListener('pointerdown',e=>{if(e.target.id=='grip')send('drag')})
document.addEventListener('keydown',e=>{if(e.key=='Escape'){resetCamera();show()}})
document.addEventListener('click',e=>{
 let a=e.target.closest('button')?.dataset.do
 if(!a)return
 let i=Number(a.match(/\d+$/)?.[0]),h=house(lot)
 tone()
 if(a.startsWith('mode')){if(native)send(i);else hostMode(['town','island','strip','tiny'][i-4],false);return}
 if(a.startsWith('wardSave')){
  w.wards??=[];w.wards[i]={name:$('#ward'+i).value.trim()||wards[i],kind:+$('#kind'+i).value}
  log(wardName(i)+' adopted a '+specialties[w.wards[i].kind].toLowerCase()+' plan.')
  notice('District updated')
 }
 else if(a.startsWith('decor'))h.decor=i
 else if(a.startsWith('sky'))w.sky=['Auto','Sunset','Night','Rain','Day'][i]
 else if(a.startsWith('buy')){tab='';choice=i;notice('Select a + plot or let the settlers choose')}
 else if(a.startsWith('see')){who=i;show('Resident')}
 else if(a.startsWith('prop')&&Number.isFinite(i)){lot=i;show('Property')}
 else if(a.startsWith('learn'))learn(i)
 else if(a.startsWith('start'))begin(i)
 else if(a.startsWith('done'))w.tasks[i].done=!w.tasks[i].done
 else if(a.startsWith('del'))w.tasks.splice(i,1)
 else if(a.startsWith('slot')){if(!parked&&save())loadSlot(i)}
 else switch(a){
 case 'pantry':w.fullStock=!w.fullStock;break
 case 'rhythm':w.routines=!w.routines;break
 case 'tour2':case 'tour0':case 'tour1':{
  if(parked||!window.tours)break
  save();parked=w;w=i==2?willowbend():migrate(JSON.parse(JSON.stringify(window.tours[i])));w.paused=false;w.sky=i==2?'Auto':'Sunset'
  resetCamera();who=0;acc=0;last=Date.now();show();return
 }
 case 'returnTour':if(parked){w=parked;parked=null;resetCamera();acc=0;last=Date.now();who=0;show()}break
 case 'auto':{
  let free=plots().filter(i=>!house(i)).sort((a,b)=>route(60,a).length-route(60,b).length)
  if(build(free[0],choice)){notice('Builders called to '+plans[choice][0]);show()}else notice('No free plot or supplies')
  break
 }
 case 'in':zoom=Math.min(2.8,zoom+.4);break
 case 'out':zoom=Math.max(1,zoom-.4);if(zoom==1)resetCamera();break
 case 'observe':observing=!observing;show();break
 case 'favorite':w.people[who].favorite=!w.people[who].favorite;break
 case 'follow':watch=who;zoom=2.1;observing=true;show();break
 case 'home':resetCamera();break
 case 'expand':if(survey()){key='';notice('Six riverbank plots opened')}break
 case 'pause':w.paused=!w.paused;break
 case 'speed':w.speed=w.speed==1?2:w.speed==2?5:1;break
 case 'timer':if(mode!='town'){native?send(4):hostMode('town',false)}else show('Focus');break
 case 'named':w.name=$('#name').value.trim()||w.name;w.named=true;w.routines??=true;show();break
 case 'rename':w.people[who].name=$('#person').value.trim()||w.people[who].name;break
 case 'assign':w.people[who].prefer=+$('#pref').value;notice('Preference saved for the next trip');break
 case 'retitle':h.name=$('#property').value.trim();break
 case 'upgrade':if(w.stock[0]>=25&&w.stock[3]>=5&&h.level==1){h.level++;w.stock[0]-=25;w.stock[3]-=5;log('Upgraded '+plans[h.k][0])}break
 case 'spark':if(w.stock[9]&&h.left){w.stock[9]--;h.left=Math.max(1,h.left-30)}break
 case 'remove':show('Dismantle');break
 case 'confirmRemove':
  for(let c of w.people)if(c.site==lot&&c.inputs){for(let [k,n] of Object.entries(c.inputs))add(k,n);c.inputs=null}
  w.houses.splice(w.houses.indexOf(h),1);w.stock=w.stock.map(n=>Math.min(limit(),n));add(0,Math.floor(plans[h.k][1]/2));show();break
 case 'custom':begin(Math.max(1,Math.min(240,+$('#mins').value||25)));break
 case 'break':begin(5,true);break
 case 'hold':if(w.timer.left)w.timer={end:Date.now()+w.timer.left,rest:w.timer.rest};else w.timer={left:Math.max(1,w.timer.end-Date.now()),rest:w.timer.rest};break
 case 'cancel':w.timer=null;break
 case 'add':if($('#task').value.trim())w.tasks.push({name:$('#task').value.trim(),done:false});break
 case 'skip':w.tutorial=false;break
 case 'guide':w.tutorial=true;w.named=false;show();break
 case 'sound':w.volume=(w.volume+1)%3;tone(660);break
 case 'music':w.ambience=!w.ambience;if(w.ambience){w.volume=w.volume||1;tone(392);soundscape()}break
 case 'motion':w.reduced=!w.reduced;break
 case 'rain':w.weather=!w.weather;break
 case 'fps':w.fps=w.fps==60?15:w.fps*2;break
 case 'save':if(save())notice('Village saved');break
 case 'photo':{draw(canvas,w.clock+frac,frac,false);let url=canvas.toDataURL();native?send(url):download(url,'Hearth.png');break}
 case 'export':{let data=JSON.stringify(w);native?send('json'+data):download('data:application/json;charset=utf-8,'+encodeURIComponent(data),'Hearth.json');break}
 case 'import':if(native)send('import');else {let f=$('#file');f.onchange=async()=>{if(f.files[0])receive(await f.files[0].text())};f.click()}return
 case 'resetNow':resetCamera();w=fresh();key='';show();break
 case 'close':show();break
 default:show(tab==a?'':a)
 }
 save();refresh()
})
window.receive=s=>{try{let a=JSON.parse(s);if(!valid(a))throw Error();resetCamera();w=migrate(a);choice=-1;key='';offline(Date.now());show();save();notice('Village imported')}catch{notice('Could not read that village')}}
let dragStart=null,moved=false
canvas.onpointerdown=e=>{moved=false;if(zoom>1&&mode=='town'){dragStart=[e.clientX,e.clientY,panX,panY];canvas.setPointerCapture(e.pointerId)}}
canvas.onpointermove=e=>{
 if(!dragStart)return
 let [u,v,a,b]=dragStart,dx=e.clientX-u,dy=e.clientY-v
 if(Math.abs(dx)+Math.abs(dy)<5)return
 moved=true;watch=-1
 let r=canvas.getBoundingClientRect()
 panX=Math.max(-480*zoom,Math.min(480*zoom,a+dx*W/r.width))
 panY=Math.max(-300*zoom,Math.min(300*zoom,b+dy*H/r.height))
}
canvas.onpointercancel=canvas.onpointerup=()=>dragStart=null
canvas.onclick=e=>{
 if(moved||observing)return
 if(mode!='town'){native?send(4):hostMode('town',false);return}
 let r=canvas.getBoundingClientRect(),a=((e.clientX-r.left)*W/r.width-492-panX)/zoom+492,b=((e.clientY-r.top)*H/r.height-332-panY)/zoom+332
 let d=i=>{let [u,v]=xy(i);return Math.abs(u-a)+2*Math.abs(v-b)}
 let i=cells.filter(j=>d(j)<=42).sort((a,b)=>d(a)-d(b))[0]
 if(choice>=0){if(build(i,choice)){tone(730);notice('Builders called to '+plans[choice][0]);show();save()}else notice('Choose an open + plot with enough materials');return}
 let id=w.people.findIndex((c,n)=>{let [u,v]=position(c,n,w.reduced?0:frac);return Math.abs(u-a)<13&&Math.abs(v-14-b)<15})
 if(id>=0){who=id;show('Resident');return}
 let h=w.houses.find(h=>{let [u,v]=xy(h.i);return Math.abs(u-a)<27&&v-b>=0&&v-b<58})||house(i)
 if(h){lot=h.i;show('Property')}else show()
}
function tick(){
 let now=Date.now(),dt=now-last;last=now
 if(!w.paused){
  if(dt>15000){w.stamp=now-dt;offline(now)}
  else{acc+=Math.max(0,dt)*w.speed;advance(Math.floor(acc/1000));acc%=1000}
 }
 frac=acc/1000
 if(focusCheck(now)){tone(784);notice('Session complete');save();refresh()}
}
function render(ms){
 if(!document.hidden&&(!w.paused||ms-frame>500)&&ms-frame>=1000/(w.timer?15:w.fps)-1){
  frame=ms;tick();draw(canvas,w.paused?w.clock:w.clock+frac,w.reduced?0:frac,choice>=0)
 }
 requestAnimationFrame(render)
}
try{loadSlot(Number(localStorage.getItem('slot'))||1)}catch{notice('Storage unavailable')}
loadArt();hostMode('town',true);send('ready');draw(canvas,0)
setInterval(()=>{tick();if(!document.hidden&&performance.now()-frame>500)draw(canvas,w.clock+frac,frac,choice>=0);topbar();live();if(['Build','Study','Journal','Economy'].includes(tab)&&!panel.matches(':hover')&&!panel.matches(':focus-within'))refresh()},1000)
setInterval(save,10000);window.addEventListener('pagehide',save);requestAnimationFrame(render)
if(window.hearth){
 document.body.style.setProperty('--drag','drag')
 window.addEventListener('message',e=>{
  if(e.source!==window)return
  if(e.data?.type=='hearth-window')hostMode(e.data.m,e.data.p)
  if(e.data?.type=='hearth-import')receive(e.data.data)
 })
}
