// The editable sprite workshop. All coordinates are in world pixels.
let g,seed=1,T=0,dusk=0,ground,key='',sprites=new Map()
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const R=(n)=>Math.floor(rand()*n), pick=a=>a[R(a.length)]
const xy=i=>[492+(x(i)-y(i))*42,94+(x(i)+y(i))*21]
const ink='#483e39',bark='#805035',wheat='#ffce68',cream='#ffe6b4'
function box(c,a,b,d,e){g.fillStyle=c;g.fillRect(Math.round(a),Math.round(b),d,e)}
function poly(c,...a){g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
function oval(c,a,b,d,e=d){g.fillStyle=c;g.beginPath();g.ellipse(a,b,d,e,0,0,7);g.fill()}
function line(c,a,b,d,e,s=2){g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.stroke()}
function at(a,b,fn){g.save();g.translate(Math.round(a),Math.round(b));fn();g.restore()}
function diamond(c,a,b,r){poly(c,a-r,b,a,b-r/2,a+r,b,a,b+r/2)}
function sprite(id,fn){
 if(!sprites.has(id)){
  let old=g,n=document.createElement('canvas');n.width=140;n.height=160;g=n.getContext('2d');at(70,125,fn);g=old;sprites.set(id,n)
 }
 g.drawImage(sprites.get(id),-70,-125)
}
function land(){
 let old=g;ground=document.createElement('canvas');ground.width=984;ground.height=590;g=ground.getContext('2d')
 let season=Math.floor(w.clock/1800)%4
 seed=w.seed
 for(let i of cells){
  let [a,b]=xy(i)
  if(x(i)==10||y(i)==10){
   for(let z=28;z>=0;z-=2)diamond(z>24?'#543942':z>10?'#915236':'#ab7544',a,b+z,43)
   for(let j=0;j<55;j++){let u=R(80)-40;box(pick(['#744334','#c18454','#633e35']),a+u,b+22-Math.abs(u/2)+R(21),3+R(6),2+R(5))}
  }
  let stream=x(i)==8
  diamond(stream?'#499da9':season==3?'#d6e3ce':pick(['#a6bd60','#a4bb5f','#a6bd60','#a8bf64']),a,b,43)
  for(let j=0;j<100;j++){
   let u=R(76)-38,v=(R(100)/100-.5)*(39-Math.abs(u))
   box(stream?pick(['#57b6b4','#448e9b','#71c7b8']):season==3?'#eef1dc':pick(['#90ad50','#b8ca69','#c2d476','#9ab152']),a+u,b+v,2+R(4),1+R(2))
  }
  if(stream)for(let j=0;j<42;j++){let u=R(40),v=pick([-1,1]);oval(pick(['#e9d594','#608556','#87ae50']),a+v*u,b+v*(21-u/2),3,2)}
 }
 for(let i of cells){
  let [a,b]=xy(i)
  if((x(i)==5||y(i)==5||[1,9].includes(y(i))&&x(i)>5)&&!wild(i)){
   let dir=x(i)==5?-1:1
   for(let j=-22;j<=22;j++){
    let u=a+2*j,v=b+dir*j
    oval('#c5a262',u,v,14,8);oval('#e8c483',u,v,13,7)
    if(R(2))box(pick(['#f5da98','#caa261']),u-5,v+R(9)-4,4,2)
   }
  }
  if(!wild(i)&&x(i)!=8&&x(i)!=5&&y(i)!=5)for(let n=0;n<4;n++){
   let u=a+R(40)-20,v=b+R(12)-6
   line('#769949',u,v,u-2,v-4,2);box(pick(['#fff6c4','#ffac59','#f58257']),u-3,v-5,3,3)
  }
 }
 for(let i of [19,63,107])at(...xy(i),()=>{
  for(let j=-10;j<=10;j++){
   line(ink,j*4-12,j*2+5,j*4+12,j*2-7,5)
   line(j%2?'#ce9258':'#edb86c',j*4-12,j*2+4,j*4+12,j*2-8,3)
  }
  for(let j of [-1,1]){for(let u of [-40,0,40])box(bark,u+j*12,u/2-j*6-13,4,13);line('#945632',-40+j*12,-31-j*6,40+j*12,9-j*6,3)}
 })
 g=old
}
function tree(id){
 sprite('tree'+id,()=>{
  seed=id+123
  let pal=[['#294f43','#407450','#629748','#96b951','#c2d466'],['#214944','#316850','#4c8760','#75ae66','#a7cb70'],['#683d42','#b45443','#de7738','#f5a942','#ffda71'],['#693f50','#ae5b66','#d87679','#f69b90','#ffcfab'],['#2d4c50','#436964','#7ea390','#c0d8c7','#fff6db']][id%5]
  oval('#31493355',4,1,23,8)
  poly(ink,-9,2,-4,-10,-5,-36,6,-36,5,-8,10,2,3,0,0,4,-3,0)
  box('#ae7241',-3,-26,4,25)
  for(let j of [-1,1])line(bark,0,-12,14*j,-29,4)
  let h=R(12)
  for(let [a,b,r] of [[0,-32,20],[12,-31,14],[-13,-33,15],[8,-45,15],[-7,-47,16],[0,-56,12]]){
   b-=h
   oval(pal[0],a,b,r+1);oval(pal[1],a,b-2,r);oval(pal[2],a-2,b-5,r-3)
   for(let n=0;n<34;n++){
    let u=R(r*2)-r,v=R(r*2)-r
    if(u*u+v*v<r*r)oval(pal[v+u/2< -5?3+R(2):1+R(2)],a+u,b+v,2+R(3),2+R(2))
   }
  }
 })
}
function barrel(a,b){
 oval(ink,a,b,7,3);box('#ae6834',a-6,b-11,12,11);box('#e0a353',a-4,b-10,3,9)
 for(let v of [-8,-3])box('#594941',a-6,b+v,12,2)
 oval(ink,a,b-11,7,3);oval('#db9a54',a,b-12,5,2)
}
function logs(a,b){
 for(let j=0;j<3;j++){let u=a+j*4,v=b-j*5;line(ink,u,v,u+15,v-7,7);line('#af6438',u,v,u+15,v-7,5);oval('#f9c379',u,v,3)}
}
function tent(){
 poly(ink,-34,-3,-17,-39,7,-50,32,-10,4,6)
 poly('#d48947',-31,-4,-16,-37,2,3)
 poly('#ffd889',-31,-4,-16,-37,-20,-2)
 poly('#754232',-23,-1,-16,-30,-6,1)
 poly('#ecae54',-15,-37,7,-47,29,-11,4,3)
 for(let j of [0,15])line('#ffe6a1',-14+j,-37-j/2,6+j,1-j/2,3)
 line(bark,-20,-36,11,-51,3);barrel(22,0)
}
function field(k){
 diamond('#fff0aa',0,-3,37);diamond('#8b5234',0,-4,34)
 for(let j=-3;j<=3;j++)for(let n=-3;n<=3;n++){
  let a=(j-n)*5,b=(j+n)*2.5-4
  line('#657732',a,b,a-1,b-7)
  oval(k==2?pick([wheat,'#ffea8a','#e99834']):'#94b342',a-1,b-8,2,5)
 }
 for(let j of [-1,1]){line(bark,0,9,j*35,-8,3);for(let u of [0,17,34])box(bark,j*u-1,5-u/2,3,10)}
 if(k==13){g.save();g.scale(.64,.64);at(0,-20,()=>tree(2));g.restore()}
}
function home(k,l){
 let [dark,mid,light]=[['#7e392d','#c55939','#fa9251'],['#2e4852','#377780','#6eb4a7'],['#443955','#636193','#a39aca'],['#804623','#d18236','#ffc958']][[3,0,1,2,3,1,3,0,0,2,1,3,2][k]??0]
 let H=([9,10,11,12].includes(k)?43:27)+(l-1)*12
 if(k==14)return tent()
 if(k==2||k==13)return field(k)
 if(k==3){for(let j=0;j<12;j++){let a=R(44)-22,b=R(14)-9;poly('#62616a',a-9,b,a-6,b-12,a+3,b-16,a+10,b-3,a+5,b+2);poly('#bbb8a1',a-9,b,a-6,b-12,a+3,b-16,a,b-4)}}
 poly(ink,-27,-13,0,-26,27,-13,27,-H-12,0,-H-28,-27,-H-12)
 poly(ink,-27,-14,0,0,27,-14,27,-H-14,0,-H-2,-27,-H-14)
 poly('#f7da9c',-25,-14,-1,-2,-1,-H, -14,-H-25,-25,-H-12)
 poly('#bc8659',1,-2,25,-14,25,-H-13,1,-H)
 for(let j of [-24,-2,22])box(bark,j,-H-Math.abs(j)/2,3,H-1)
 for(let v=5;v<H;v+=18)for(let j of [-1,1])line(bark,0,-v,j*25,-v-12,3)
 for(let v=0;v<H-17;v+=19){
  for(let a of [6,16,-18]){
   box(ink,a,-v-17-Math.abs(a)/2,8,11)
   box(a<0?'#80503a':'#ffcc67',a+1,-v-16-Math.abs(a)/2,5,8)
   box('#fce4a2',a,-v-8-Math.abs(a)/2,8,1)
  }
 }
 box(ink,-20,-24,12,16);box('#a06037',-18,-22,8,15);box(wheat,-13,-16,2,2)
 at(0,-H,()=>{
  poly(ink,-33,-10,-15,-38,12,-52,34,-14,1,3,-15,-30)
  poly(dark,-15,-36,12,-49,31,-15,2,0)
  for(let j=0;j<8;j++){
   let a=-14+2*j,b=-35+4*j
   line(mid,a,b,a+26,b-13,4)
   for(let n=0;n<6;n++)if(R(3)==0)line(light,a+n*4,b-n*2,a+n*4+3,b-n*2-1,2)
  }
  line(light,-31,-11,-15,-36,4);line(cream,-15,-36,3,1,3);line(light,-15,-36,12,-49,4)
  box(ink,10,-53,9,17);box('#ba7353',11,-51,6,13);box('#ffe1ac',9,-54,11,4)
  if(k==12){oval('#294469',0,-41,19,22);oval('#588a98',-3,-45,13,16);line(wheat,0,-69,0,-39);oval(wheat,0,-68,4)}
  if(l>1){line(ink,-14,-38,-14,-61);poly('#eb6845',-14,-61,5,-56,-14,-50)}
 })
 if([0,5,11].includes(k))logs(5,4)
 else if(k==8){for(let j=0;j<6;j++)line(j%2?cream:'#da5443',-23+j*4,-25+j*2,-34+j*4,-20+j*2,5);barrel(-28,1)}
 else barrel(21,-1)
}
function building(h){
 oval('#263f3659',1,-4,35,13)
 if(h.left){
  diamond('#9e7449',0,-5,33)
  for(let a of [-24,0,24])box(bark,a,-19-Math.abs(a)/2,4,25)
  logs(-20,0)
  if(h.left>h.total*.7)return
 }
 sprite('b'+h.k+'-'+h.level,()=>{seed=h.k+12;home(h.k,h.level)})
 if(h.left){for(let a of [-29,-5,20])box(bark,a,-46,3,46);for(let j of [-33,-18])line('#edb966',-31,j,25,j+8,4);box(ink,-24,5,48,5);box(wheat,-23,6,46*(1-h.left/h.total),3)}
 if(h.k==6){
  at(-14,-42,()=>{g.rotate(T*.63);for(let j=0;j<4;j++){g.rotate(Math.PI/2);box(ink,-2,-31,4,32);box(bark,-7,-32,10,22);box(cream,-6,-31,7,19);for(let u=-27;u<-11;u+=5)box(bark,-6,u,7,1)}oval(bark,0,0,4)})
 }
 if([1,7,10].includes(h.k))smoke(14,-h.level*12-(h.k==10?86:68))
}
function smoke(a,b){for(let n=0;n<4;n++){let d=(T*9+n*7)%28;oval('#fff4da66',a+d*.3+Math.sin(d*.36)*3,b-d,2+d*.13)}}
function citizen(c,id){
 let bounce=c.route.length?Math.sin(T*12+id)*2:Math.sin(T*4+id)
 oval('#43353566',0,0,7,3)
 let coat=['#c45439','#247985','#6b5797','#bd7423','#427353'][id%5]
 box(ink,-4,-6,3,7+bounce);box(ink,2,-6,3,7-bounce)
 at(0,bounce,()=>{
  box(ink,-6,-14,12,10);box(coat,-5,-13,10,8);box(cream,-5,-12,10,2)
  box(ink,-6,-22,12,11);box('#ffc089',-5,-20,10,8);box(ink,-4,-17,2,2);box(ink,2,-17,2,2)
  box(['#753c26','#4a3032','#b86328'][id%3],-6,-22,12,4)
  box(ink,-7,-23,14,3);box(coat,-5,-26,10,4);box(wheat,-6,-23,12,2)
  if(c.cargo||c.job=='Builder'&&c.task=='Outbound'){box(bark,2,-13,10,9);box(wheat,3,-12,8,2)}
  if(c.task=='Working')line(ink,-5,-10,-11,-15+5*Math.sin(T*8),3)
 })
}
function draw(canvas,t,frac=0,placing=false){
 T=w.reduced?0:t;g=canvas.getContext('2d')
 let k=w.seed+'-'+Math.floor(w.clock/1800)
 if(k!=key){land();key=k}
 g.clearRect(0,0,984,590);g.drawImage(ground,0,0)
 seed=w.seed
 let queue=[],lights=[]
 function put(a,b,fn,z=0){queue.push([b+z,()=>at(a,b,fn)])}
 for(let i of cells){
  let [a,b]=xy(i)
  seed=w.seed+i*17239
  if(water(i)){for(let j=0;j<7;j++)box('#a3ead2',a+((j*17-T*6%42+42)%42)-22,b+j*3-9,3+j%5,1);continue}
  let h=house(i)
  if(h){put(a,b,()=>building(h));lights.push([a,b-20]);continue}
  if(i==60){
   put(a,b,()=>{oval('#a87749',0,0,18,8);for(let n=0;n<9;n++)oval('#6a6154',Math.cos(n*.7)*15,Math.sin(n*.7)*7,4,3)
    for(let n=0;n<7;n++)oval(n%2?'#ffe77a':'#ff7832',-6+2*n,-7-n%3*3,3,7+4*Math.sin(T*8+n));smoke(0,-20)});lights.push([a,b-9]);continue
  }
  if(i==49){put(a,b,()=>{logs(-17,0);barrel(14,1);barrel(4,-2)});continue}
  if(i==71){put(a,b,()=>{box(ink,-15,-18,28,15);box('#c98a42',-14,-17,26,10);logs(-14,-13);line(bark,10,-9,28,-2,3);oval(ink,0,-5,8);oval('#d59857',0,-5,5);oval(ink,0,-5,2)});continue}
  if(placing&&lots.includes(i)){diamond('#fff2b6',a,b,34);diamond('#71976d',a,b,30);box(cream,a-6,b-1,12,2);box(cream,a-1,b-6,2,12);continue}
  if(wild(i)||lots.includes(i)&&R(4)==0){
   let id=5*R(4)+pick([[0,1,0,3,1],[1,0,1,0,1],[2,0,2,1,3],[4,4,1,4,4]][Math.floor(w.clock/1800)%4])
   let size=wild(i)&&y(i)+x(i)>12?.62+R(4)*.1:.85+R(5)*.07
   if(R(6)!=0)put(a+R(12)-6,b,()=>{g.scale(size,size);g.rotate(Math.sin(T*1.5+i)*.023);tree(id)})
   else put(a,b,()=>{oval('#76695b',0,0,14,6);oval('#b5b4a1',-2,-4,11,6);oval('#d7d2ac',-6,-6,5,3)})
  }
 }
 w.people.forEach((c,id)=>{
  let [a,b]=xy(c.at),[u,v]=xy(c.route[0]??c.at)
  let dx=(id%5-2)*6,dy=Math.floor(id/5)*3
  put(a+(u-a)*frac+dx,b+(v-b)*frac+dy+6,()=>citizen(c,id),8)
 })
 queue.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]())
 for(let i=0;i<3;i++){let a=155+(T*23+i*47)%650,b=120+i*36+Math.sin(T+i)*12;line(ink,a-5,b+Math.sin(T*7)*3,a,b+2);line(ink,a,b+2,a+5,b+Math.sin(T*7)*3)}
 dusk=Math.max(0,-Math.cos((w.clock/600-.15)*6.283))*.58
 if(dusk>0){
  g.globalCompositeOperation='source-atop';g.globalAlpha=dusk;box('#172553',0,0,984,590);g.globalAlpha=1
  for(let [a,b] of lights){for(let n=5;n>0;n--)oval('#ffb33919',a,b,n*7);box('#ffe388',a+5,b,5,6)}
  g.globalCompositeOperation='source-over'
 }
 if(w.weather&&!w.reduced&&w.clock%420>360){seed=11;for(let j=0;j<110;j++){let a=R(760)+100,b=(R(400)+t*110)%400+80;if(Math.abs(a-492)+2*Math.abs(b-304)<425)line('#efffff99',a,b,a-2,b+7,1)}}
}
