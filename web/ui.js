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
 try{
  let original=k+'-original-v'+a.v
  if(!localStorage.getItem(original))localStorage.setItem(original,localStorage.getItem(k))
 }catch{notice('Original backup unavailable. Export your world.')}
 return migrate(a)
}}catch{}}
function save(){
 if(parked||booting||damaged||titleOpen)return false
 if(!valid(w)){notice('Save check failed. Previous copy retained.');return false}
 try{
  let k='hearth'+slot;w.stamp=Date.now()
  if(read(k))localStorage.setItem(k+'bak',localStorage.getItem(k))
  localStorage.setItem(k,JSON.stringify(w));localStorage.setItem('slot',slot);return true
 }catch{notice('Save unavailable • export a backup');return false}
}
function loadSlot(i){
 resetCamera();slot=i;let k='hearth'+slot,a=read(k),backup=!a&&read(k+'bak')
 damaged=!!(!a&&!backup&&(localStorage.getItem(k)||localStorage.getItem(k+'bak')))
 if(!a&&backup&&localStorage.getItem(k)){
  try{localStorage.setItem(k+'-damaged-'+Date.now(),localStorage.getItem(k))}catch{damaged=true}
 }
 w=a||backup||fresh();repairRoutes();offline(Date.now());focusCheck(Date.now());last=Date.now();acc=0;who=0;choice=-1;tab='';key=''
 if(backup)notice('Recovered the previous save')
 else if(a&&w.log[0]?.includes('Welcome back'))notice(w.log[0])
}
const channels=['Music','Nature','Weather','Citizens','Buildings','Interface','Alerts']
let mixer=[],masterBus
function syncSound(){
 if(!ac)return
 if(!masterBus){
  masterBus=ac.createGain();masterBus.connect(ac.destination)
  mixer=channels.map(()=>{let gain=ac.createGain();gain.connect(masterBus);return gain})
 }
 masterBus.gain.setTargetAtTime(w.volume&&!document.hidden&&!titleOpen?w.volume*.48:0,ac.currentTime,.02)
 mixer.forEach((v,i)=>v.gain.setTargetAtTime((w.mix?.[i]??.7)*(i<5&&(!w.ambience||w.paused||w.timer)?0:1),ac.currentTime,.04))
}
function bell(bus,hz,secs,amp,when=0,end=hz,pan=0){
 let start=ac.currentTime+when,o=ac.createOscillator(),v=ac.createGain()
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,start+secs)
 v.gain.setValueAtTime(.00001,start);v.gain.exponentialRampToValueAtTime(amp,start+.016);v.gain.exponentialRampToValueAtTime(.00001,start+secs)
 o.connect(v)
 if(ac.createStereoPanner){let p=ac.createStereoPanner();p.pan.value=pan;v.connect(p);p.connect(mixer[bus])}
 else v.connect(mixer[bus])
 o.start(start);o.stop(start+secs+.02)
}
function wash(bus,frequency,amp,duration,type){
 let t=ac.currentTime,b=ac.createBuffer(1,Math.floor(ac.sampleRate*duration),ac.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 let src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 src.buffer=b;filter.type=type;filter.frequency.value=frequency
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amp,t+.3);gain.gain.linearRampToValueAtTime(0,t+duration)
 src.connect(filter);filter.connect(gain);gain.connect(mixer[bus]);src.start()
}
function soundscape(){
 if(document.hidden||booting||titleOpen||!w.ambience||!w.volume||!ac||w.paused||w.timer)return
 syncSound()
 let phase=w.clock%600,night=phase>480,season=Math.floor(w.clock/1800)%4
 wash(1,400,.036,6,'lowpass')
 if(rainNow())wash(2,1600,.014,6,'highpass')
 else if(night){for(let i=0;i<5;i++)bell(1,3220,.12,.005,i*.18,3350,-.6)}
 else if(phase%28<10)for(let j=0;j<3;j++)bell(1,1640+j*220,.19,.011,j*.23,2350,.7)
 if(!night&&phase%18<9){
  let notes=[196,246.94,293.66,392,440,493.88,587.33]
  for(let i=0;i<4;i++)bell(0,notes[(season+i+Math.floor(phase/13))%notes.length],3.4,.023,.6*i)
 }
 if(phase<6||phase>=470&&phase<476)bell(4,440,2,.035)
 let walker=w.people.find(c=>c.route.length)
 if(walker)for(let i=0;i<3;i++)bell(3,w.paving?.includes(walker.at)?310:185,.11,.012,i*.34,68,(x(walker.at)-5)/6)
 for(let h of w.houses.filter(active).slice(0,5)){
  let pan=(x(h.i)-5)/6
  if(h.k===7)wash(4,800,.012,1,'bandpass')
  if(h.k===6||h.left)for(let i=0;i<3;i++)bell(4,h.left?480:130,.21,.015,i*.52,83,pan)
  if(h.k===8)for(let i=0;i<4;i++)bell(3,240+i*17,.3,.009,i*.27,190,pan)
 }
}
setInterval(soundscape,5600)
function tone(hz=523){
 if(!w.volume||w.timer||typeof AudioContext==='undefined')return
 try{ac??=new AudioContext();ac.resume();syncSound();bell(hz===784?6:5,hz,.42,.043)}catch{}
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
let hoverLot=-1,quiet=false
function topbar(){
 $('#stats').className=w.fullStock?'expanded':''
 let name=esc(w.name),info=eras[era()]+' · Day '+(1+Math.floor(w.clock/600))+' · '+['Spring','Summer','Autumn','Winter'][Math.floor(w.clock/1800)%4]
 let dayPart=w.clock%600;info+=' · '+(dayPart<140?'Morning':dayPart<414?'Afternoon':dayPart<500?'Evening':'Night')
 $('#pauseMark').hidden=!w.paused||mode!=='town'||observing||!!tab
 $('#title').innerHTML='<svg class="seal" viewBox="0 0 48 52"><path fill="#47283a" d="M24 1L45 11V35L24 51 3 35V11Z"/><path fill="#b95a38" d="M24 7Q27 17 34 21L37 30Q36 40 24 43Q7 39 12 24L18 16V25Z"/><path fill="#ffd279" d="M16 32L24 24 32 32H29V38H25V33H22V38H18V32Z"/></svg><div><h1>'+name+'</h1><small>'+info+'</small></div>'
 $('#stats').innerHTML=goods.map((s,i)=>i>=5&&!w.fullStock?'':'<span><i>'+['▰','◆','❧','◉','✧','▤','♧','◒','◓','✦','●','▤','▧','▥','⌑','⚙','☀'][i]+'</i>'+s+' <b>'+w.stock[i]+'</b></span>').join('')+'<span><i>⌂</i>Beds <b>'+w.people.length+'/'+beds()+'</b></span>'+btn('pantry',w.fullStock?'Fewer goods':'All goods +')
 $('#ribbon').innerHTML=mode=='strip'?name+'　 •　 '+info+'　 •　 '+w.people.length+' residents　 •　 '+w.stock[2]+' food　 •　 '+w.stock[8]+' bread':''
 let toolbar=(parked&&mode=='town'?btn('returnTour','End tour','gold'):'')+(native?'<button id="grip" title="Move window">⠿</button>':'')+(mode=='town'?btn('pause',w.paused?'Play':'Pause')+btn('speed',w.speed+'×')+btn('mode5','Island')+btn('mode6','Strip')+btn('mode7','Tiny')+btn('photo','Postcard'):btn('mode4','Town'))+(w.timer?btn('timer',timerText(),'gold'):'')
 if(mode==='strip'){
  let pinned=w.people.find(c=>c.favorite)
  $('#ribbon').textContent=(pinned?'★ '+pinned.name+' · '+(pinned.breakTime||pinned.job):w.name)+' · '+Math.min(w.houses.length,11*(stripPage+1))+'/'+w.houses.length+' sites · '+w.stock[2]+' food'
  toolbar=btn('pause',w.paused?'Play':'Pause')+btn('speed',w.speed+'×')+btn('wardCycle',w.streetDistrict==null?'All areas':wards[w.streetDistrict])+(w.houses.length>11?btn('street','Street '+(stripPage+1)+' / '+Math.ceil(w.houses.length/11)+' ›'):'')+(native?btn('height','Height'):'')+btn('quiet','Hide')+toolbar
 }
 if(toolbar!==previousToolbar){$('#tools').innerHTML=toolbar;previousToolbar=toolbar}
 let hint=$('#guide')
 hint.hidden=!w.tutorial||!!tab||choice>=0||!!w.timer
 let next=[0,1,2,6,7,8].find(i=>!built(i))
 if(!hint.hidden){
  let msg,action
  if(w.paused){msg='Time is paused. Your neighbors will pick up where they left off.';action=btn('pause','Resume village','gold')}
  else if(!w.named){msg='I’m Kile. Let’s name this place and give our three settlers a home.';action=btn('Name','Name village','gold')+btn('Tours','Tour only')}
  else if(!w.ledger?.loads){msg='Watch a gatherer return. Supplies count when they reach the fire.';action=btn('People','Follow a settler')}
  else if((next>=6||next==null)&&!w.tech.includes(1)){msg='Study Harvest to turn grain into flour, then bread. Lore grows as you play.';action=btn('Study','Study Harvest','gold')}
  else if(next!=null){
   let busy=w.houses.some(h=>h.k===next)
   msg=busy?'Builders are finishing the '+plans[next][0].toLowerCase()+'.':plans[next][0]+' · '+plans[next][3]+'. '+(allowed(next)?'Choose an open plot.':'Gather '+plans[next][1]+' wood and '+plans[next][2]+' stone.')
   action=busy?btn('People','Meet the crew'):btn('buy'+next,'Place '+plans[next][0],'gold',!allowed(next))
  }else if(!w.lastTrade){msg='Follow the bread to market. Two loaves earn six coins when the trader returns.';action=btn('Economy','Track deliveries')}
  else{msg='Your first sale is in. Try Strip while you work, or pin a favorite neighbor in People.';action=btn('skip','Finish','gold')}
  let html=btn('skip','×','close')+companion()+'<b>Kile’s field notes</b><p>'+msg+'</p>'+action+(!w.named?'<br><small>An Unseen Interactive game</small>':'')
  if(hint.dataset?.last!==msg+action){hint.innerHTML=html;if(hint.dataset)hint.dataset.last=msg+action}
 }
}
function companion(){return '<img class="companion" alt="Kile" src="'+$(w.reduced||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'#kile':'#wave').src+'">'}
const lessons=[
 'Gathering · Wood and stone arrive at the fire. A sawmill turns three wood into two planks.',
 'Housing · Tents shelter two. A cabin shelters three. Without a bed, neighbors rest longer by the fire.',
 'Deliveries · Goods leave storage on departure. Incoming loads reserve room. When stores fill, neighbors take time off.',
 'Market · Farm grain goes to the mill, then flour to the bakery. A trader sells two bread for six coins.',
 'Research · Earn lore over time. Study Harvest for the market. Each new era needs working institutions.',
 'Desktop · Strip shows eleven buildings per page. Town brings you back. Use Show & interact in the menu bar to recover clicks.',
 'Focus · Finish a focus session to earn a spark. Only your village keeps personal tasks. Export a backup from Options.'
]
function lessonsFor(q){return lessons.filter(s=>s.toLowerCase().includes(q.toLowerCase())).map(card).join('')||'<p>No matching notes</p>'}
document.addEventListener('input',e=>{if(e.target.id==='search')$('#answers').innerHTML=lessonsFor(e.target.value)})
function historyChart(i){
 let rows=ledger().series||[]
 if(rows.length<2)return ''
 let base=rows[0],last=rows.at(-1),span=last.t-base.t
 let lines=['made','used'].map(key=>rows.slice(1).map((r,j)=>r[key][i]-rows[j][key][i]))
 let peak=Math.max(1,...lines.flat())
 let chart=lines.map((values,j)=>{
  let coords=values.map((v,t)=>(3+224*t/Math.max(1,values.length-1))+','+(41-36*v/peak)).join(' ')
  return '<polyline fill="none" stroke="'+['#206352','#953d26'][j]+'" stroke-width="2.4" points="'+coords+'"/>'
 }).join('')
 return '<svg viewBox="0 0 230 45" role="img" aria-label="Rates over '+span+' ticks"><path d="M2 41H228 M2 23H228 M2 5H228" stroke="#a77d4d55"/>'+chart+'</svg><small>Last '+(rows.length-1)+' min at 1× · <strong style="color:#206352">+'+(last.made[i]-base.made[i])+'</strong> / <strong style="color:#953d26">−'+(last.used[i]-base.used[i])+'</strong></small>'
}
document.addEventListener('input',e=>{
 if(e.target.dataset?.bus==null)return
 w.mix??=channels.map(()=>.7);w.mix[+e.target.dataset.bus]=Number(e.target.value)/100;syncSound()
})
document.addEventListener('visibilitychange',syncSound)
function pantry(){
 let l=ledger(),{inbound,outbound}=claims()
 return (w.salvage?card(w.salvage+' recovered timber waiting for room'):'')+goods.map((g,i)=>card('<b>'+g+' · '+w.stock[i]+' / '+limit()+'</b><br>Reserved inbound '+inbound[i]+' · Out '+outbound[i]+'<br>Made '+l.made[i]+' · Used '+l.used[i]+(l.short[i]?'<br>Unmet '+l.short[i]:'')+historyChart(i))).join('')
}
function checkpoint(){
 if(parked||damaged)return false
 try{localStorage.setItem('hearth'+slot+'-restore',JSON.stringify(w));return true}
 catch{notice('Backup failed. No changes made.');return false}
}
const thumbnails=[]
function thumb(k){
 if(thumbnails[k])return thumbnails[k]
 let img=document.createElement('canvas');img.width=100;img.height=114
 let prev=g;g=img.getContext('2d');at(50,95,()=>building({k,level:1}));g=prev;return thumbnails[k]='<img alt="" src="'+img.toDataURL()+'">'
}
function listPeople(){return w.people.map((c,i)=>({c,i})).sort((a,b)=>Number(!!b.c.favorite)-Number(!!a.c.favorite)).map(({c,i})=>card((c.favorite?'★ ':'')+portrait(i)+btn('see'+i,esc(c.name))+' '+esc(c.job)+'<br><small>'+esc(c.trait)+' · '+esc(c.task)+'</small>')).join('')}
function biography(c){
 let l=identity(c),roommates=w.people.filter(o=>o!==c&&o.home===c.home&&c.home!==60)
 let mentor=w.people.find(o=>o.uid===l.teacher),worksite=house(l.workplace)
 let pet=w.animals?.find(a=>a.owner===c.uid)
 return card('<b>'+esc(l.interest)+'</b> · Keeps a '+esc(l.keepsake)+'<br>Dream · '+plans[l.goal][4]+' '+Math.min(6,c.skills?.[l.goal]||0)+' / 6 loads'+
 '<br>Home · '+(c.home===60?'Campfire':roommates.map(o=>esc(o.name)).join(', ')||'Living alone')+(pet?' · '+esc(pet.name):'')+
 (mentor?'<br>Teacher · '+esc(mentor.name):'')+'<br>'+(w.routines?'Wake '+l.wake+' · Supper '+l.supper+' · Bed '+l.bed+'<br><small>Village seconds after dawn</small>':'Daily routines paused')+
 (worksite?'<br>'+btn('prop'+worksite.i,'Last workplace'):'')+
 (!builtByGoal(l.goal)?'<p>“Could we build a '+plans[l.goal][0].toLowerCase()+'?”</p>':''))
}
function builtByGoal(k){return built(k)}
function letters(){
 return (w.letters||[]).map(l=>card('<b>Day '+l.day+' · '+esc(w.people.find(c=>c.uid===l.uid)?.name)+'</b><p>'+esc(l.text)+'</p>')).join('')||'<p>Neighbors will write as they learn a trade.</p>'
}
let mapPage=-1,replaying=false
function historyPage(){
 let a=w.maps||[],j=mapPage<0?a.length-1:Math.min(mapPage,a.length-1),m=a[j]
 if(!m)return 'Your first map appears after one second of village life.'
 let diagram='<svg viewBox="0 0 244 140" width="100%"><path fill="#8ba16a" d="M6 75L122 17 238 75 122 133Z"/><path stroke="#92d7df" stroke-width="8" d="M202 64L102 114"/>'
 for(let [i,k] of m.sites){
  let a=122+10*(x(i)-y(i)),b=24+5*(x(i)+y(i))
  diagram+='<path transform="translate('+a+' '+b+')" fill="'+(k>=35?'#ffcf52':plans[k][4]?'#ac5042':'#fff1c2')+'" stroke="#523c32" d="M-5 0V-6L0-11 5-6V0Z"/>'
 }
 return diagram+'</svg>'+card(eras[m.era]+' · Day '+(1+Math.floor(m.t/600))+'<br>'+m.people+' neighbors · '+m.sites.length+' buildings<br>'+m.loads+' loads · '+m.trips+' crossings')+btn('older','Earlier','',j===0)+btn('replayMaps',replaying?'Stop':'Replay')+btn('newer','Later','',j===a.length-1)+'<h3>Yearbook</h3>'+(w.years?.map(y=>card('Year '+y.year+' · '+y.population+' neighbors<br>'+y.buildings+' buildings · '+y.loads+' loads · '+y.trips+' crossings')).join('')||'The first year closes after 12 days.')
}
function harborPage(){
 let r=manifest(w),msg=portStatus()
 if(!r)return card('Fern Key · unlock Town charter, then build a harbor for 55 wood and 35 stone.')+btn('buy34','Place harbor','gold',!allowed(34))
 return '<h3>Fern Key</h3>'+(w.scenario==='Merchant'?card(w.challengeWon?'Merchant voyage complete':w.isle.trips+' / 4 orders completed'):'')+card(w.isle.trips+' round trips<br>Send '+r.units+' '+goods[r.give]+' · have '+w.stock[r.give]+'<br>Receive '+r.receive+' '+goods[r.take]+' · room for '+space()[r.take]+'<p>'+msg+'</p>')+btn('sail','Send boat','gold',!!msg)+btn('autoShip',w.isle.auto?'Stop automatic trips':'Trade when ready')+'<p>Next orders</p>'+[1,2,3].map(n=>{let q=routesBySeason[(w.isle.trips+n)%4];return q.units+' '+goods[q.give]+' → '+q.receive+' '+goods[q.take]}).join('<br>')
}
function body(){
 switch(tab){
 case 'Ledger':return '<small>Stock on hand · per-good limit. Green shows production and rust shows consumption each minute at 1×. Totals start with this ledger.</small>'+pantry()+btn('Economy','Back')
 case 'Guide':return companion()+'<p>Ask Kile about your village.</p>'+input('search','','Search field notes')+'<div id="answers">'+lessonsFor('')+'</div>'+btn('guide','Replay tutorial')
 case 'Name':return input('name',w.name)+(!w.named?'<p>Region</p><select id="biome"><option>River valley</option><option>Pine ridge</option><option>Reed marsh</option><option>Orchard hills</option></select><p>Play style</p><select id="scenario"><option value="Classic">Classic</option><option value="Studio">Studio · replenishing materials</option><option value="Merchant">Merchant · fill four island orders</option></select>':'')+btn('named','Settle here','gold')
 case 'Build':return '<small>Choose a building, then a meadow plot. Construction uses shared supplies.</small>'+plans.slice(0,35).map((p,i)=>([0,15,18,21,24,27].includes(i)?'<h3>'+({0:'Village',15:'Renaissance',18:'Industrial',21:'Modern',24:'Garden age',27:'Crafts & industry'})[i]+'</h3>':'')+btn('buy'+i,thumb(i)+'<div>'+p[0]+'<br><small>'+p[1]+' wood · '+p[2]+' stone<br>'+p[3]+'</small>'+(p[7]!=null&&!w.tech.includes(p[7])?'<br><b>Needs '+studies[p[7]][0]+'</b>':'')+'</div>','item',!allowed(i))).join('')
 case 'People':return listPeople()
 case 'Resident':{
  let c=w.people[who],f=favoriteOf(c)
  let home=house(homeOf(who))
  return portrait(who)+'<h3>'+esc(c.name)+'</h3><p>'+esc(home?.name||plans[home?.k]?.[0]||'Campfire')+' · '+esc(wardName(district(homeOf(who))))+'</p>'+btn('follow','Follow','gold')+btn('favorite',c.favorite?'★ Pinned':'☆ Pin')+btn('locate','Locate')+biography(c)+input('person',c.name)+btn('rename','Rename')+card(esc(c.trait)+'<p id="job"></p>'+'<span id="bio">'+(c.hauls>=25?'✦ Copper courier':'Courier goal · '+(c.hauls||0)+' / 25 loads')+'<br>Favorite company · '+(f?esc(f.name):'Meeting neighbors')+'</span>')+card('<div id="mem">'+c.memories.slice(-3).reverse().map(esc).join('<br>')+'</div>')+'<p>Preferred work</p><select id="pref"><option value="-1">Help anywhere</option>'+plans.map((p,i)=>p[4]&&built(i)?'<option value="'+i+'" '+(c.prefer==i?'selected':'')+'>'+p[4]+'</option>':'').join('')+'</select>'+btn('assign','Assign')+btn('People','Directory')
 }
 case 'Property':{
  let h=house(lot),p=plans[h.k]
  return '<small>'+esc(wardName(district(h.i)))+'</small><br>'+thumb(h.k)+input('property',h.name||p[0])+btn('retitle','Rename')+card(p[0]+' · Level '+h.level+'<br>'+p[3]+'<p id="progress"></p>')+(h.left?(great(h.k)?btn('spark','Spend 1 spark • 30 work','',!w.stock[9]):''):h.level==1?btn('upgrade','Upgrade • 25 wood + 5 coins','',w.stock[0]<25||w.stock[3]<5):'')+card('Front garden<br>'+['Plain','Flowers','Lamp','Flag'].map((n,i)=>btn('decor'+i,n,(h.decor||0)==i?'on':'')).join(''))+(p[4]&&!h.left?btn('factory',h.paused?'Resume production':'Pause production'):'')+btn('remove','Dismantle')
 }
 case 'Dismantle':{
  let h=house(lot),blocked=h.k===4&&!h.left&&space().some(v=>v<h.level*150)
  return '<p>'+esc(h.name||plans[h.k][0])+' · Recover '+Math.floor(plans[h.k][1]/2)+' wood.</p>'+
   (bedsIn(h)?card('Remaining beds · '+(beds()-bedsIn(h))+' for '+w.people.length+' residents. Neighbors without a bed rest by the fire.'):'')+
   (blocked?card('Stored goods and incoming loads need this space. Build another storehouse first.'):'')+
   btn('confirmRemove','Remove','gold',blocked)+btn('Property','Keep')
 }
 case 'Study':return btn('lock',w.lockEra?'Unlock era changes':'Stay in this era')+'<p>Earn 2 lore each minute. Build a library for faster research.</p>'+studies.map(([n,c,d,r],i)=>card('<b>'+n+'</b><br>'+d+'<br>'+(w.tech.includes(i)?'Learned':blocked(i)?needs(i).join(' · '):r!=null&&!w.tech.includes(r)?'Requires '+studies[r][0]:btn('learn'+i,c+' lore','',w.stock[4]<c)))).join('')+'<p>The observatory is a Great Work. Builders finish it over time. Focus sparks can speed it up.</p>'
 case 'Letters':return letters()+btn('Journal','Back')
 case 'History':return historyPage()
 case 'Museum':return card(eras[era()]+' · '+w.people.length+' neighbors<br>'+w.sessions.length+' focus sessions · '+(w.projects||[]).filter(p=>p.finished).length+' landmarks')+'<h3>Discoveries</h3>'+w.tech.map(k=>card(studies[k][0]+'<br>'+studies[k][2])).join('')+'<h3>Town collection</h3>'+[...new Set(w.houses.filter(h=>!h.left).map(h=>h.k))].map(k=>thumb(k)+plans[k][0]+'<br>').join('')
 case 'Journal':return btn('Museum','Collections')+btn('History','Historic maps')+(parked?'':btn('Projects','Project landmarks'))+btn('Letters','Letters · '+(w.letters?.length||0))+'<h3>Milestones</h3>'+w.milestones.slice().reverse().map(s=>card(esc(s))).join('')+'<h3>Daily life</h3>'+w.log.map(s=>card(esc(s))).join('')
 case 'Projects':return workshop()
 case 'Production':return production()
 case 'Focus':return btn('Projects','Project landmarks','gold')+card(w.sessions.filter(t=>t>Date.now()-604800000).length+' sessions in the last seven days')+(w.timer?'<h2 id="clock"></h2>'+btn('hold',w.timer.left?'Resume':'Pause')+btn('cancel','Cancel'): '<small>Finish a focus session for one spark.</small><p>'+[15,25,45,60].map(n=>btn('start'+n,n+'m')).join('')+'</p><input id="mins" type="number" value="25" min="1" max="240">'+btn('custom','Start focus','gold')+btn('break','5m break'))+card(w.sessions.length+' sessions complete')+'<h3>Local tasks</h3>'+'<select aria-label="Task category" id="taskType">'+categories.map(t=>'<option>'+t+'</option>').join('')+'</select>'+input('task','','New task')+btn('add','Add task')+w.tasks.map((t,i)=>card(btn('done'+i,t.done?'✓':'○')+' '+esc(t.name)+' '+esc(t.category||'')+' '+btn('del'+i,'×','close'))).join('')
 case 'Tours':return '<p>Explore a working town. Changes here disappear when you end the tour. Your own world stays in its slot.</p>'+btn('tour2','Willowbend · 10 · Living world','gold')+btn('tour0','Orchard Reach · 30')+btn('tour1','Highgarden · 100')
 case 'Mixer':return card(btn('sound',['Muted','Soft','Full'][w.volume])+btn('music',w.ambience?'Ambience on':'Ambience off'))+channels.map((name,i)=>card('<label>'+name+'<input type="range" min="0" max="100" data-bus="'+i+'" value="'+Math.round((w.mix?.[i]??.7)*100)+'"></label>')).join('')+btn('Options','Back')
 case 'Options':if(parked)return btn('returnTour','Return to my village')+btn('music',w.ambience?'Ambience on':'Ambience off')+btn('sound',['Off','Soft','Full'][w.volume])+card('Light & weather<br>'+['Auto','Sunset','Night','Rain','Day'].map((n,i)=>btn('sky'+i,n,(w.sky||'Auto')==n?'on':'')).join(''))
 return btn('title','Main menu')+btn('Mixer','Sound mixer')+btn('Guide','Kile’s guide','gold')+btn('large',w.large?'Regular text':'Larger text')+btn('caption',w.caption?'Postcard caption on':'Postcard caption off')+btn('brand',w.brand?'Postcard credit on':'Postcard credit off')+btn('restore','Restore before reset or import')+signature()+btn('rhythm',w.routines?'Daily routines on':'Daily routines off')+(window.tours?btn('Tours','Tour a sample village'):'')+card('Light & weather<br>'+['Auto','Sunset','Night','Rain','Day'].map((n,i)=>btn('sky'+i,n,(w.sky||'Auto')==n?'on':'')).join(''))+ btn('Name','Rename town')+btn('guide','Replay tips')+card('Sound '+btn('sound',['Off','Soft','Full'][w.volume])+' '+btn('rain',w.weather?'Rain on':'Rain off'))+btn('music',w.ambience?'Ambience on':'Ambience off')+card(btn('motion',w.reduced?'Restore motion':'Reduce motion')+btn('fps',({15:'Battery',30:'Balanced',60:'High'})[w.fps]+' · '+w.fps+' fps'))+(native?card(btn('mode3',pin?'Unpin':'Pin on top')+btn('mode2','Click through')+'<br><small>Recover with ♨ → Show & interact in the menu bar or tray.</small>'):'')+card('Save slot '+[1,2,3].map(i=>btn('slot'+i,i,i==slot?'on':'')).join('')+'<br>'+btn('save','Save now')+btn('export','Private backup')+btn('share','Share copy')+btn('import','Import')+btn('Reset','Reset')+'<input id="file" type="file" accept=".json" hidden>')+'<p>Hearth · Unseen Interactive</p>'
 case 'Reset':return '<p>Start over in slot '+slot+'?</p>'+btn('resetNow','Start over')+btn('Options','Cancel')
 case 'Districts':return btn('pennant','Town flag · '+(['Amber','Blue','Rose','Mint'][w.flag]||'Amber'))+'<small>Specialties add one unit to each matching batch. Gardens grow food and grain. Commerce earns coins. Academies write lore.</small>'+wards.map((n,i)=>card('<b>'+n+'</b> · '+w.houses.filter(h=>district(h.i)==i).length+' buildings'+input('ward'+i,wardName(i))+'<select id="kind'+i+'">'+specialties.map((v,j)=>'<option value="'+j+'" '+(w.wards?.[i]?.kind===j?'selected':'')+'>'+v+'</option>').join('')+'</select>'+btn('wardSave'+i,'Apply'))).join('')+card(w.bank?'Riverbank open':btn('expand','Open 6 plots · 35 coins','gold',era()<2||w.stock[3]<35)+'<br>Requires Renaissance town')
 case 'Harbor':return harborPage()
 case 'Economy':return btn('Harbor','Fern Key')+btn('Production','Production chains','gold')+(w.censusLimit?card('Arrival limit · '+w.censusLimit+' residents'+btn('population','Allow more arrivals')):'')+btn('Districts','Districts & expansion','gold')+btn('Ledger','Warehouse ledger')+card(goods.map((g,i)=>g+' '+w.stock[i]).join(' · '))+'<p>Storage limit per good · '+limit()+'</p><p>Settlers return supplies to the fire. Idle workers gather basic goods. Food supports new arrivals, up to '+capacity()+' people.</p>'+w.houses.map(h=>card(btn('prop'+h.i,esc(h.name||plans[h.k][0]))+'<br>'+plans[h.k][3]+(h.left?' · Building':' · Level '+h.level))).join('')
 default:return ''
 }
}
function outputStatus(h){
 if(h.left&&h.materials&&!h.supplied)return 'Waiting for construction supplies'
 if(h.k===33&&w.clock%600>=440)return 'Waiting for daylight'
 if(h.left)return h.left+' work left'+(w.routines&&w.clock%600>=492?' · Builders return at sunrise':'')
 if(h.paused)return 'Production paused'
 let p=plans[h.k],reasons=Object.entries(p[5]||{}).filter(([k,n])=>n>w.stock[k]).map(([k,n])=>'Needs '+(n-w.stock[k])+' more '+goods[k])
 let pending=w.people.filter(c=>c.site===h.i&&c.order)
 if(pending.length)return pending.map(c=>c.name+(c.cargo?' delivering':' on duty')).join(', ')+' · Next batch '+(reasons.join(' · ')||'pending')
 if(reasons.length)return reasons.join(' · ')
 if(p[4]&&!batch(h,space()))return 'Output storage full'
 let active=w.people.filter(c=>c.site==h.i&&['Working','Outbound'].includes(c.task))
 return active.length?'On duty · '+active.map(c=>c.name).join(', '):p[4]?'Ready for a worker':'Complete'
}
function refresh(){
 syncSound()
 document.body.classList?.toggle('large',!!w.large)
 document.body.classList?.toggle('still',!!w.reduced)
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
 if(tab==='Projects')for(let p of w.projects||[]){
  let label=$('#work'+p.id),h=projectSite(p)
  if(label&&h)label.textContent=p.finished?'Completed on day '+(1+Math.floor(p.finished/600)):Math.round(100*(1-h.left/h.total))+'% · '+outputStatus(h)
  let meter=$('#meter'+p.id)
  if(meter&&h)meter.value=100*(1-h.left/h.total)
 }
 if(tab==='Ledger'&&panel.matches(':hover')){let old=panel.scrollTop;panel.innerHTML=btn('close','×','close')+'<h2>Ledger</h2>'+body();panel.scrollTop=old}
 if(tab==='Resident'&&$('#bio')){
  let c=w.people[who],f=favoriteOf(c)
  $('#bio').innerHTML=(c.hauls>=25?'✦ Copper courier':'Courier goal · '+(c.hauls||0)+' / 25 loads')+'<br>Favorite company · '+esc(f?.name||'Meeting neighbors')+'<br>'+Object.entries(c.skills||{}).map(([k,n])=>esc(plans[k]?.[4])+' · '+n+(n>=12?' ✦':'')).join('<br>')
  $('#mem').innerHTML=c.memories.slice(-3).reverse().map(esc).join('<br>')
 }
 if($('#clock'))$('#clock').textContent=timerText()
 if($('#job')){let c=w.people[who];$('#job').textContent=c.job+' · '+(c.breakTime?(c.route.length?'Walking to ':'')+c.breakTime:c.task)+' · '+c.deliveries+' trips'+(c.inputs||c.cargo?' • Carrying '+Object.entries(c.inputs||c.cargo).map(([k,n])=>n+' '+goods[k]).join(', '):'')}
 if($('#progress'))$('#progress').textContent=house(lot)?outputStatus(house(lot)):''
}
function show(t=''){if(t!=='History'){mapPage=-1;replaying=false}choice=-1;tab=t;panel.scrollTop=0;refresh()}
window.hostMode=(m,p)=>{if(titleOpen){if(m==='town')return;enter()}if(mode!==m){
  if(mode==='town')w.view={zoom,panX,panY}
  if(mode==='strip')w.street=stripPage
  resetCamera();quiet=false
  if(m==='town'&&w.view){zoom=w.view.zoom;panX=w.view.panX;panY=w.view.panY}
  if(m==='strip')stripPage=w.street||0
 }mode=m;pin=p;document.body.className=(native?'':'browser ')+(m=='town'?'':'compact '+m);show()}
function postcard(){
 draw(canvas,w.clock+frac,frac,false)
 let out=surface(canvas.width,canvas.height),ctx=out.getContext('2d')
 ctx.drawImage(canvas,0,0)
 if(w.caption&&ctx.fillText){
  ctx.fillStyle='#271c24db';ctx.fillRect(out.width-680,out.height-130,680,130)
  ctx.fillStyle='#ffedbe';ctx.font='bold 42px Georgia';ctx.fillText(w.name,out.width-649,out.height-74,615)
  ctx.font='28px Georgia';ctx.fillText(eras[era()]+'   ·   Day '+(1+Math.floor(w.clock/600))+'   ·   '+w.people.length+' neighbors',out.width-649,out.height-30)
 }
 if(w.brand){ctx.fillStyle='#0b0b0c';ctx.fillRect(0,out.height-152,320,152);ctx.drawImage($('#studio'),10,out.height-146,300,140)}
 return out.toDataURL()
}
function download(url,name){let a=document.createElement('a');a.download=name;a.href=url;a.click()}
function begin(n,rest=false){w.timer={end:Date.now()+60000*n,rest};show('Focus')}
document.addEventListener('pointerdown',e=>{if(e.target.id=='grip')send('drag')})
document.addEventListener('keydown',e=>{if(!booting&&!titleOpen&&e.key=='Escape'){resetCamera();show()}})
document.addEventListener('click',e=>{
 let a=e.target.closest('button')?.dataset.do
 if(!a)return
 let i=Number(a.match(/\d+$/)?.[0]),h=house(lot)
 if(booting)return
 if(titleOpen){
  if(['gallery','about','credits','main','willow'].includes(a))menu(a)
  if(a==='enter')enter()
  if(a.startsWith('resume')){loadSlot(i);enter()}
  if(a==='settle'){
   try{
    let free=[1,2,3].find(j=>!localStorage.getItem('hearth'+j)&&!localStorage.getItem('hearth'+j+'bak'))
    if(!free)throw Error('All slots are occupied. Export a backup before resetting a slot.')
    let town=willowbend()
    localStorage.setItem('hearth'+free,JSON.stringify(town))
    loadSlot(free);save();enter()
   }catch(err){$('#menu').innerHTML='<p>'+esc(err.message)+'</p>'+btn('main','Back')}
  }
  return
 }
 if(parked&&['Projects','commission','share','export','add','break','custom','Focus','import','resetNow','restore','title'].includes(a)){notice('End the tour to use personal features.');return}
 tone()
 if(a.startsWith('mode')){if(native)send(i);else hostMode(['town','island','strip','tiny'][i-4],false);return}
 if(a.startsWith('assist')){let p=w.projects[i];p.assist=!p.assist}
 else if(a.startsWith('forget'))w.projects.splice(i,1)
 else if(a.startsWith('wardSave')){
  w.wards??=[];w.wards[i]={name:$('#ward'+i).value.trim()||wards[i],kind:+$('#kind'+i).value}
  log(wardName(i)+' adopted a '+specialties[w.wards[i].kind].toLowerCase()+' plan.')
  notice('District updated')
 }
 else if(a.startsWith('decor'))h.decor=i
 else if(a.startsWith('sky'))w.sky=['Auto','Sunset','Night','Rain','Day'][i]
 else if(a.startsWith('buy')){resetCamera();observing=false;tab='';choice=i;notice('Select a + plot or let the settlers choose')}
 else if(a.startsWith('see')){who=i;show('Resident')}
 else if(a.startsWith('prop')&&Number.isFinite(i)){lot=i;show('Property')}
 else if(a.startsWith('learn'))learn(i)
 else if(a.startsWith('start'))begin(i)
 else if(a.startsWith('done'))w.tasks[i].done=!w.tasks[i].done
 else if(a.startsWith('del'))w.tasks.splice(i,1)
 else if(a.startsWith('slot')){if(!parked&&(damaged||save()))loadSlot(i)}
 else switch(a){
 case 'commission':
  if(!commission($('#project').value,$('#category').value,$('#goal').value,+$('#design').value,$('#assist').checked)){notice('Enter a name and check wood, stone and free plots.');return}
  notice('Builders called. Your note stays private.');break
 case 'height':send('height');break
 case 'quiet':quiet=true;document.body.classList?.add('quiet');break
 case 'wardCycle':w.streetDistrict=w.streetDistrict==null?0:w.streetDistrict===2?null:w.streetDistrict+1;stripPage=0;break
 case 'caption':w.caption=!w.caption;break
 case 'pennant':w.flag=((w.flag||0)+1)%4;break
 case 'sail':launchTrade();break
 case 'autoShip':w.isle.auto=!w.isle.auto;break
 case 'older':replaying=false;mapPage=Math.max(0,(mapPage<0?w.maps.length-1:mapPage)-1);break
 case 'newer':replaying=false;mapPage=Math.min(w.maps.length-1,mapPage+1);break
 case 'replayMaps':replaying=!replaying;if(replaying)mapPage=0;break
 case 'street':stripPage=(stripPage+1)%Math.ceil(w.houses.length/11);break
 case 'title':if(save()||damaged){resetCamera();titleScene()}return
 case 'restore':{let old=read('hearth'+slot+'-restore');if(old&&checkpoint()){w=old;resetCamera();show()}else notice('No available restore point');break}
 case 'large':w.large=!w.large;break
 case 'brand':w.brand=!w.brand;break
 case 'lock':w.lockEra=!w.lockEra;break
 case 'population':delete w.censusLimit;break
 case 'pantry':w.fullStock=!w.fullStock;break
 case 'rhythm':w.routines=!w.routines;break
 case 'tour2':case 'tour0':case 'tour1':{
  if(parked||!window.tours)break
  if(!save())return;parked=w;w=i==2?willowbend():migrate(JSON.parse(JSON.stringify(window.tours[i])));repairRoutes();w.paused=false;w.sky=i==2?'Auto':'Sunset'
  resetCamera();who=0;acc=0;last=Date.now();show();return
 }
 case 'returnTour':if(parked){w=parked;parked=null;focusCheck(Date.now());resetCamera();acc=0;last=Date.now();who=0;show()}break
 case 'auto':{
  let free=plots().filter(i=>!house(i)).sort((a,b)=>route(60,a).length-route(60,b).length)
  if(build(free[0],choice)){notice('Builders called to '+plans[choice][0]);show()}else notice('No free plot or supplies')
  break
 }
 case 'in':zoom=Math.min(2.8,zoom+.4);break
 case 'out':zoom=Math.max(1,zoom-.4);if(zoom==1)resetCamera();break
 case 'observe':observing=!observing;show();break
 case 'favorite':w.people[who].favorite=!w.people[who].favorite;break
 case 'locate':watch=who;zoom=1.8;observing=false;show();break
 case 'follow':watch=who;zoom=2.1;observing=true;show();break
 case 'home':resetCamera();break
 case 'expand':if(survey()){key='';notice('Six riverbank plots opened')}break
 case 'pause':w.paused=!w.paused;break
 case 'speed':w.speed=w.speed==1?2:w.speed==2?5:1;break
 case 'timer':if(mode!='town'){native?send(4):hostMode('town',false)}else show('Focus');break
 case 'named':if(!w.named&&$('#biome')){w.biome=$('#biome').selectedIndex;w.scenario=$('#scenario').value||'Classic'}w.name=$('#name').value.trim()||w.name;w.named=true;w.routines??=true;show();break
 case 'rename':w.people[who].name=$('#person').value.trim()||w.people[who].name;break
 case 'assign':w.people[who].prefer=+$('#pref').value;notice('Preference saved for the next trip');break
 case 'retitle':h.name=$('#property').value.trim();break
 case 'upgrade':if(w.stock[0]>=25&&w.stock[3]>=5&&h.level==1){h.level++;settleHomes();spend(0,25);spend(3,5);log('Upgraded '+plans[h.k][0])}break
 case 'spark':if(w.stock[9]&&h.left){spend(9,1);h.left=Math.max(1,h.left-30)}break
 case 'factory':
  h.paused=!h.paused
  if(h.paused)for(let c of w.people)if(c.site===h.i&&c.order&&!c.cargo)cancelOrder(c)
  break
 case 'remove':show('Dismantle');break
 case 'confirmRemove':
  if(dismantle(h))show();else notice('Keep this storehouse until stock and reserved loads fit.');break
 case 'custom':begin(Math.max(1,Math.min(240,+$('#mins').value||25)));break
 case 'break':begin(5,true);break
 case 'hold':if(w.timer.left)w.timer={end:Date.now()+w.timer.left,rest:w.timer.rest};else w.timer={left:Math.max(1,w.timer.end-Date.now()),rest:w.timer.rest};break
 case 'cancel':w.timer=null;break
 case 'add':if($('#task').value.trim())w.tasks.push({name:$('#task').value.trim(),category:$('#taskType').value||'Personal',done:false});break
 case 'skip':w.tutorial=false;break
 case 'guide':w.tutorial=true;show();break
 case 'sound':w.volume=(w.volume+1)%3;syncSound();tone(660);break
 case 'music':w.ambience=!w.ambience;if(w.ambience){w.volume=w.volume||1;tone(392);soundscape()}break
 case 'motion':w.reduced=!w.reduced;break
 case 'rain':w.weather=!w.weather;break
 case 'fps':w.fps=w.fps==60?15:w.fps*2;break
 case 'save':if(save())notice('Village saved');break
 case 'photo':{let url=postcard();native?send(url):download(url,'Hearth.png');break}
 case 'share':case 'export':{let data=JSON.stringify(a==='share'?publicWorld():w);native?send('json'+data):download('data:application/json;charset=utf-8,'+encodeURIComponent(data),'Hearth.json');break}
 case 'import':if(native)send('import');else {let f=$('#file');f.onchange=async()=>{if(f.files[0])receive(await f.files[0].text())};f.click()}return
 case 'resetNow':if(!checkpoint())return;resetCamera();w=fresh();key='';show();break
 case 'close':show();break
 default:show(tab==a?'':a)
 }
 save();refresh()
})
window.receive=s=>{if(parked||booting||titleOpen)return;try{let a=JSON.parse(s);if(!valid(a))throw Error();if(!damaged&&!checkpoint())return;if(damaged){localStorage.setItem('hearth'+slot+'-damaged-'+Date.now(),localStorage.getItem('hearth'+slot));damaged=false}resetCamera();w=migrate(a);repairRoutes();choice=-1;key='';offline(Date.now());show();save();notice('Village imported')}catch{notice('Could not read that village')}}
let dragStart=null,moved=false
canvas.onpointerdown=e=>{moved=false;if(zoom>1&&mode=='town'){dragStart=[e.clientX,e.clientY,panX,panY];canvas.setPointerCapture(e.pointerId)}}
canvas.onwheel=e=>{
 if(mode==='strip'&&w.houses.length>11){
  let pages=Math.ceil(w.houses.length/11)
  stripPage=(stripPage+pages+Math.sign(e.deltaY||e.deltaX))%pages;refresh();e.preventDefault()
 }
}
canvas.onpointermove=e=>{
 if(choice>=0&&mode==='town'){
  let r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)*W/r.width,v=(e.clientY-r.top)*H/r.height
  hoverLot=plots().find(i=>{let [a,b]=xy(i);return !house(i)&&Math.abs(a-u)+2*Math.abs(b-v)<42})??-1
  if(w.paused)draw(canvas,w.clock,0,true)
 }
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
 if(quiet){quiet=false;document.body.classList.remove('quiet');return}
 if(moved||observing)return
 if(mode!='town'){native?send(4):hostMode('town',false);return}
 let r=canvas.getBoundingClientRect(),a=((e.clientX-r.left)*W/r.width-492-panX)/zoom+492,b=((e.clientY-r.top)*H/r.height-332-panY)/zoom+332
 let d=i=>{let [u,v]=xy(i);return Math.abs(u-a)+2*Math.abs(v-b)}
 let i=cells.filter(j=>d(j)<=42).sort((a,b)=>d(a)-d(b))[0]
 if(choice>=0){if(build(i,choice)){tone(730);notice('Builders called to '+plans[choice][0]);show();save()}else notice(house(i)?'This plot is occupied.':!plots().includes(i)?'Choose a marked meadow plot.':'Check materials and study requirements.');return}
 let id=visiblePeople.slice().reverse().find(p=>Math.abs(p.a-a)<13&&Math.abs(p.b-14-b)<15)?.id??-1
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
 if(booting||titleOpen){requestAnimationFrame(render);return}
 if(!document.hidden&&(!w.paused||ms-frame>500)&&ms-frame>=1000/(w.timer?15:w.fps)-1){
  frame=ms;tick();draw(canvas,w.paused?w.clock:w.clock+frac,w.reduced?0:frac,choice>=0)
 }
 requestAnimationFrame(render)
}
let titleOpen=false,booting=typeof Image!=='undefined',damaged=false
const signature=()=>'<img class="signature" alt="Unseen Interactive" src="'+$('#studio').src+'">'
function miniature(a){
 let dots=a.houses.map(h=>'<rect x="'+(x(h.i)*4)+'" y="'+(y(h.i)*4)+'" width="3.6" height="3.6" fill="'+(h.left?'#87694b':bedsIn(h)?'#ffbe7a':'#fff4c9')+'"/>').join('')
 return '<svg style="float:left;width:48px" viewBox="0 0 44 44" aria-label="Town layout"><rect width="44" height="44" rx="6" fill="#436650"/><path stroke="#79cddd" stroke-width="3" d="M34 0V44"/>'+dots+'</svg>'
}
function menu(page='main'){
 titleOpen=true;syncSound()
 document.body.classList.add('title')
 $('main').inert=true
 $('#cover').hidden=false
 let content=''
 if(page==='main'){
  content='<small>LIVING WORLD　 /　 PREVIEW</small><h2>Hearth</h2><p>Build a world while you build your life.</p>'+btn('enter',damaged?'Open recovery':w.clock?'Continue · '+esc(w.name):'Light the first fire','gold')+'<div>'+btn('gallery','Saved worlds')+btn('willow','Start Willowbend')+'</div><div>'+btn('about','About')+btn('credits','Credits')+'</div>'
 }else if(page==='gallery'){
  content='<h3>Saved worlds</h3>'
  for(let i=1;i<=3;i++){
   let a=read('hearth'+i)||read('hearth'+i+'bak')
   content+=btn('resume'+i,(a?miniature(a):'')+i+'　'+(a?esc(a.name)+' · Day '+(1+Math.floor(a.clock/600))+'<br>'+new Date(a.stamp).toLocaleString():'Open slot'),'gold')
  }
 }else if(page==='willow'){
  content='<h3>Settle in Willowbend</h3><article>Begin with ten neighbors, a bakery and a working market. The town will live in the first empty slot. All occupied slots stay intact.</article>'+btn('settle','Find an empty slot','gold')
 }else{
  content='<h3>'+(page==='credits'?'Credits':'About Hearth')+'</h3><article>Developed by <b>Unseen Interactive</b><br>Hearth 3.5.0 · Living World preview · Build 35<br><br>'+(page==='credits'?'Studio identity and Kile artwork supplied by Unseen Interactive.<br>Hearth icon and world illustrations created with AI assistance.<br>Procedural scenery, motion and sound run locally.<br><br>© 2026 Unseen Interactive.':'Three settlers, a river and a fire. Help your neighbors grow a village while you work.<br><br>Use Options to export a copy of your world. Tasks and focus sessions stay on this device.')+'</article>'
 }
 $('#menu').innerHTML=content+(page==='main'?'':btn('main','Back'))+signature()+'<span>An Unseen Interactive game</span>'
 $('#menu button')?.focus?.()
}
function enter(){
 if(!damaged)try{localStorage.setItem('slot',slot)}catch{notice('Storage unavailable')}
 titleOpen=false;$('#cover').hidden=true;document.body.classList.remove('title');$('main').inert=false
 last=Date.now();acc=0;key='';show(damaged?'Options':'')
 if(damaged)notice('Damaged save protected. Import a backup or use another slot.')
}
function titleScene(){
 let own=w
 try{w=willowbend();advance(130);w.sky='Sunset';draw(canvas,w.clock)}finally{w=own;key=''}
 menu()
}
function start(){
 hostMode('town',true)
 if(booting){
  if(w.reduced)document.body.classList.add('still')
  titleScene();$('#launch').hidden=true;booting=false
 }
 send('ready')
}
// WebKit can suspend animation frames for an occluded or background window.
function afterPaint(run){
 let pending=true
 function once(){if(pending){pending=false;run()}}
 requestAnimationFrame(once)
 setTimeout(once,90)
}
function boot(){
 $('#stage').textContent='Checking saved worlds…'
 try{loadSlot(Number(localStorage.getItem('slot'))||1)}catch{damaged=true;notice('Storage unavailable')}
 if(!booting){start();return}
 reveal()
 $('#stage').textContent='Preparing landscape…'
 afterPaint(()=>loadArt((done,name)=>{
  $('#stage').textContent='Preparing village art · '+done+' of 5'
  if(done===5){
   $('#stage').textContent='Opening the valley…'
   afterPaint(start)
  }
 }))
}
if(booting)afterPaint(()=>afterPaint(boot))
else boot()
setInterval(()=>{if(booting||titleOpen)return;tick();if(document.hidden)return;
 if(tab==='History'&&replaying){if(++mapPage>=w.maps.length-1){mapPage=-1;replaying=false}refresh()}
 if(tab==='Harbor'&&!panel.matches(':focus-within'))refresh()
 if(!document.hidden&&performance.now()-frame>500)draw(canvas,w.clock+frac,frac,choice>=0);topbar();live();if(['Build','Study','Journal','Economy','Ledger'].includes(tab)&&!panel.matches(':hover')&&!panel.matches(':focus-within'))refresh()},1000)
setInterval(save,10000);window.addEventListener('pagehide',save);requestAnimationFrame(render)
if(window.hearth){
 document.body.style.setProperty('--drag','drag')
 window.addEventListener('message',e=>{
  if(e.source!==window)return
  if(e.data?.type=='hearth-window')hostMode(e.data.m,e.data.p)
  if(e.data?.type=='hearth-import')receive(e.data.data)
 })
}

function workshop(){
 let items=(w.projects||[]).map((p,i)=>{
  let h=projectSite(p),progress=h?Math.round(100*(1-h.left/h.total)):0
  return card(thumb(35+p.design)+'<b>'+esc(p.name)+'</b><br>'+esc(p.category)+' · '+monuments[p.design]+'<p>'+esc(p.goal)+'</p>'+
   (p.finished?'Completed on day '+(1+Math.floor(p.finished/600)):h?'<progress id="meter'+p.id+'" value="'+progress+'" max="100"></progress> <span id="work'+p.id+'"></span>':'Site removed')+
   '<br>'+p.contributions+' sparks used<br>'+(h?btn('prop'+h.i,'Visit'):'')+(h?.left?btn('assist'+i,p.assist?'Auto spark on':'Auto spark off'):'')+btn('forget'+i,'Erase note'))
 }).join('')
 return '<p>Private notes stay out of postcards and share copies. A builder completes every landmark without a timer.</p>'+items+
 '<h3>New landmark</h3>'+input('project','','Private project name')+input('goal','','Optional goal')+
 '<select aria-label="Project category" id="category">'+categories.map(v=>'<option>'+v+'</option>').join('')+'</select>'+
 '<select aria-label="Landmark" id="design">'+monuments.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select>'+
 '<label><input type="checkbox" id="assist"> Use one spark per completed focus session for 15 work</label>'+
 card('45 wood · 20 stone · one free plot<br>'+btn('commission','Begin building','gold'))+
 '<small>Erase note removes the private link and keeps the building. Existing backups may retain the original.</small>'
}
function production(){
 let chain=[2,6,7,8,0,5,31,27,28,29,30,32,33]
 return '<p>Choose a workshop to see the current crew or start building it.</p>'+chain.map(k=>{
  let h=w.houses.find(h=>h.k===k),p=plans[k]
  let tip=Object.keys(p[5]).find(key=>w.stock[key]<p[5][key])
  let source=tip&&plans.find(t=>t[6]?.[tip])
  return card(btn(h?'prop'+h.i:'buy'+k,thumb(k)+'<div>'+p[0]+'<br><small>'+p[3]+'</small></div>','item',!h&&!allowed(k))+
    (h?esc(outputStatus(h)):'Build · '+p[1]+' wood · '+p[2]+' stone')+(source?'<br><small>Check the '+source[0]+' for '+goods[tip].toLowerCase()+'.</small>':''))
 }).join('')
}
