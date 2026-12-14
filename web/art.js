// The editable sprite workshop. All coordinates are in world pixels.
let g,seed=1,T=0,dusk=0,ground,key='',sprites=new Map()
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const R=(n)=>Math.floor(rand()*n), pick=a=>a[R(a.length)]
// Keep plot IDs stable across generations. The high pastures share a raised shelf.
let stripPage=0,visiblePeople=[]
const xy=i=>[492+(x(i)-y(i))*42,94+(x(i)+y(i))*21-(high(i)?32:0)]
const ink='#483e39',bark='#805035',wheat='#ffce68',cream='#ffe6b4'
function box(c,a,b,d,e){g.fillStyle=c;g.fillRect(Math.round(a),Math.round(b),d,e)}
function poly(c,...a){g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
function oval(c,a,b,d,e=d){g.fillStyle=c;g.beginPath();g.ellipse(a,b,d,e,0,0,7);g.fill()}
function line(c,a,b,d,e,s=2){g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.stroke()}
function at(a,b,fn){g.save();g.translate(Math.round(a),Math.round(b));fn();g.restore()}
function diamond(c,a,b,r){poly(c,a-r,b,a,b-r/2,a+r,b,a,b+r/2)}

// Atlas regions are measured in the 1254 px source. Retain the unmodified sheets.
const sheets={}, W=984,H=664
let zoom=1,panX=0,panY=0,watch=-1,lighting=0
function surface(width,height){
 let c=document.createElement('canvas');c.width=width;c.height=height;return c
}
function loadArt(done){
 let loaded=0
 if(typeof Image=='undefined')return
 for(let name of ['places','grove','folk','eras','crafts']){
  let img=new Image()
  img.onload=()=>{
   let c=surface(img.width,img.height),ctx=c.getContext('2d')
   ctx.drawImage(img,0,0)
   // Runtime matte for the white studio backdrop of the vegetation sheet.
   let im=ctx.getImageData(0,0,c.width,c.height),d=im.data
   for(let j=0;j<d.length;j+=4){
    if(name=='grove'){
     let v=Math.min(d[j],d[j+1],d[j+2])
     if(v>213&&Math.max(d[j],d[j+1],d[j+2])-v<35)d[j+3]*=Math.max(0,(238-v)/25)
    }
    if(d[j+3]<76)d[j+3]=0
   }
   ctx.putImageData(im,0,0);sheets[name]=c;key='';thumbnails.length=0;done(++loaded,name)
  }
  img.onerror=()=>failed('Could not load '+name+' artwork.')
  img.src=document.querySelector('#'+name).src
 }
}
function stamp(sheet,n,a,b,size,h=size){
 let img=sheets[sheet];if(!img)return
 let col=n%4,row=n>>2,ys=sheet=='eras'?[0,313,621,932,1254]:sheet=='folk'?[0,313,632,954,1254]:[0,315,629,940,1254]
 let xs=sheet=='places'?[0,314,627,935,1254]:[0,314,627,941,1254]
 let u=xs[col],v=ys[row]
 g.drawImage(img,u+2,v+1,xs[col+1]-u-4,ys[row+1]-v-2,a-size/2,b-h,size,h)
}
const plant=(...args)=>stamp('grove',...args)
function halo(a,b,r,color){
 if(!g.createRadialGradient)return
 let grad=g.createRadialGradient(a,b,0,a,b,r);if(!grad)return
 grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
 box(grad,a-r,b-r,r*2,r*2)
}
function rim(a){
 let u=a-492
 let cut=Math.max(0,1-Math.abs(a-408)/56)
 return 537-Math.abs(u)*.5+(1-cut)*(14*Math.sin(w.seed+a*.018)+9*Math.cos(a*.047+w.seed*.41))+(1-cut)*(13*Math.sin(a*.043)+7*Math.sin(a*.093)+4*Math.cos(a*.17)+16*Math.sin(a*.021))
}
function outline(){
 let pts=[]
 for(let a=41;a<=943;a+=4)pts.push(a,rim(a))
 for(let a=941;a>=41;a-=4)pts.push(a,68+Math.abs(a-492)*.5+12*Math.sin(a*.029+w.seed)+Math.sin(a*.051)*9)
 return pts
}
function cliff(){
 // Overlapping buttresses expose sandstone beneath the grass and taper into mist.
 for(let side of [-1,1]){
  for(let j=0;j<38;j++){
   let u=side*(452-j*12),a=492+u,b=rim(a)-6
   let depth=40+8*Math.sin(w.seed+j)+Math.sin(j*.43+side)*21+j*1.23+R(19)
   let p=side<0?['#422f46','#694454','#a75b43','#d0824b','#edb769']:['#292840','#4e3c4f','#744048','#955738','#c78249']
   for(let k=0;k<6;k++){
    let t=[1,.84,.68,.58,.39,.21][k]*depth
    let v=13+R(12)
    poly(p[[0,1,2,1,3,4][k]],a-v,b-29,a+v,b-29,a+v-2,b+t-9,a+4,b+t,a-v,b+t-7)
    poly('#25163561',a+4,b-8,a+v,b-10,a+v-2,b+t-9,a+4,b+t)
    line('#ffc06855',a-v+2,b+1,a-v+2,b+t-9,1)
   }
   for(let n=0;n<36;n++){
    let q=R(22)-11,z=R(Math.max(10,Math.floor(depth*.74)))
    diamond(pick(['#ffb66233','#370d2955','#26224466']),a+q,b+z,1+R(6))
   }
   if(j===17||j===27){
    oval('#392539',a,b+28,13,18);oval('#201a2d',a,b+31,10,14)
    for(let k=0;k<5;k++)oval('#846251',a-11+5*k,b+41,4,2)
   }
   if(j%2===0){
    plant(9,a,b+20+R(20),24+R(20))
    plant(8,a+4,b+6,22+R(27))
   }
   if(R(2)==0){
    let d=27+R(78)
    for(let k=0;k<d;k+=3){
     let q=a+Math.sin(k/10)*4;line('#503533',q,b+k,q+1,b+k+4,2)
     if(R(3))oval(pick(['#44613b','#577633','#849538']),q+R(8)-4,b+k,3,4)
    }
   }
  }
 }
}
function road(a,b,dir){
 for(let n=-10;n<=10;n++)for(let j=-2;j<=2;j++){
  let u=a+4*n-4*j,v=b+dir*(2*n+2*j)
  if(Math.abs(j)==2&&R(3)==0)continue
  diamond('#876242',u,v,5)
  diamond(pick(village()?['#d4b987','#e4c898','#c4a987','#c9b187']:['#d59e56','#dbac68','#ecc57c','#ce9657']),u,v-1,4.3)
 }
}
function bridge(a,b){
 at(a,b,()=>{
  for(let n=-10;n<=10;n++){
   let t=2*n-5*Math.cos(n*.15)
   line('#493130',4*n-14,t+9,4*n+14,t-5,6)
   line(n%2?'#c58b53':'#e3ac68',4*n-14,t+6,4*n+14,t-8,3)
  }
  for(let j of [-1,1])for(let n=-2;n<=2;n++){
   let u=20*n+j*14,v=10*n-7*j-5*Math.cos(n*.75)
   box('#563738',u-2,v-15,5,17);box('#daa05b',u-2,v-15,2,15)
   if(n<2){line('#543b34',u,v-11,u+20,v-1,3);line('#edb36a',u,v-12,u+20,v-2,1)}
  }
 })
}
function terraces(season){
 // Shaded scarp, moss, meadow lip and twin access stairs.
 for(let u=-192;u<=192;u+=4){
  let a=492+u,b=285-Math.abs(u)*.5+Math.sin(.1*u)*3
  box(pick(['#815a46','#92674b','#ad815a','#b88c61']),a,b-36,6,37+R(4))
  for(let k=0;k<6;k++)box(pick(['#352f392f','#fff3a833']),a,b-R(32),5,2+R(4))
  if(R(5)==0)plant(9,a,b+6,18+R(16))
  box('#546832',a,b-35,6,7+R(8))
  box(season==3?'#e8f4ef':'#c2c957',a,b-37,6,6)
 }
 diamond(['#b1bc54','#9dae44','#ca953b','#cfdddb'][season],492,151,194)
}
function land(){
 let old=g;ground=surface(W*2,H*2);g=ground.getContext('2d');g.scale(2,2)
 let season=Math.floor(w.clock/1800)%4
 seed=w.seed+(w.biome||0)*7817;cliff()
 let edge=outline()
 for(let z=10;z>0;z-=3)at(0,z,()=>poly(z>5?'#465630':'#758a32',...edge))
 g.save()
 poly(['#91a640','#859d38','#b1903b','#b7ccc5'][season],...edge);g.clip()
 terraces(season)
 for(let n=0;n<47000;n++){
  let u=R(504)-252,v=R(504)-252,a=492+u-v,b=304+(u+v)*.5
  let tone=Math.sin(u*.06)+Math.cos(v*.1)+Math.cos((v-u)*.032)
  oval(season==3?'#fff9e94d':tone+rand()>.8?'#ffe97838':'#284d242a',a,b,1+R(6),1+R(2))
  if(n%14==0)line(season==3?'#f7ffff':'#f1db6e88',a,b,a-1,b-3,1)
 }
 g.restore()
 for(let a=50;a<934;a+=6+R(10)){
  if(Math.abs(a-405)<23)continue
  let b=rim(a)
  plant(pick([8,8,9,11,10]),a,b+7,15+R(27))
 }
 for(let i of cells){
  let [a,b]=xy(i)
  if(w.bank&&x(i)==10&&y(i)>0&&y(i)<10)road(a,b,-1)
  if(!wild(i)&&(x(i)==5||y(i)==5||[1,9].includes(y(i))&&x(i)>5))road(a,b,x(i)==5?-1:1)
  if(!wild(i)&&x(i)!=8&&y(i)!=5&&x(i)!=5){
   for(let j=0;j<8;j++){
    let u=a+R(50)-25,v=b+R(14)-7
    line('#597931',u,v,u-1,v-4,1)
    oval(pick(['#ffeba1','#f47951','#fff5cf']),u,v-4,1.5)
   }
  }
 }
 // Sinuous banks with a wider pool before the falls.
 for(let j=-41;j<=882;j++){
  let t=j/2,a=828-t,b=262+t/2,r=19+Math.sin(t*.07)*4+16*Math.exp(-Math.pow((t-305)/39,2))
  let v=b+Math.sin(t*.04)*4
  for(let [offset,c] of [[7,'#618032'],[4,'#957249'],[2,'#f9ce82'],[0,'#9fecd4'],[-2,'#48c4bd'],[-5,'#2396ac'],[-9,'#237594']])line(c,a,v-r-offset,a,v+r+offset,1.8)
  if(R(5)==0)oval('#b1f2da88',a,v+R(22)-11,2+R(5),.65)
 }
 for(let j=0;j<34;j++){
  let u=R(410);if([42,210,378].some(n=>Math.abs(n-u)<32))continue
  plant(pick([9,11]),828-u,267+u/2+pick([-22,22]),12+R(16))
 }
 for(let [start,end] of stairs)for(let j=0;j<14;j++){
  let [u,v]=xy(start),dir=end-start===1?1:-1,a=u+dir*j*3,b=v+53*j/14
  line('#644732',a-13,b+dir*6,a+13,b-dir*6,6)
  line('#e5c493',a-13,b+dir*6-2,a+13,b-dir*6-2,3)
 }
 for(let i of [19,63,107])bridge(...xy(i))
 for(let i of cells.filter(wild)){
  let [a,b]=xy(i);if(x(i)==8||i==109)continue
  for(let j=0;j<4;j++)plant(pick([8,9,10]),a+R(36)-18,b+R(16),16+R(23))
 }
 for(let i of [23,34,36,39,47,67,73,78,82,100]){
  let [a,b]=xy(i)
  for(let j=0;j<4;j++){
   let u=a+j*8-14,v=b+j*4-7
   line('#623e31',u,v,u+8,v+4,2.8);line('#eeb474',u,v-2,u+8,v+2,1)
   box('#624132',u-1,v-5,3,11);box('#ffe4a1',u-1,v-5,3,2)
  }
 }
 if(village())for(let n=0;n<4;n++)diamond(['#987152','#fae2ab','#94755b','#ddc598'][n],492,304,61-n*4)
 g=old
}
function falls(){
 for(let j=0;j<43;j++){
  let a=387+j,b=475-j*.43,d=112+10*Math.sin(j*.24)
  let grad=g.createLinearGradient(a,b,a,b+d)
  if(grad){
   grad.addColorStop(0,'#64d6dd');grad.addColorStop(.6,j%5?'#43aff4b9':'#c1ffffd9');grad.addColorStop(1,'#deffff00')
   box(grad,a,b,2,d)
  }
  let z=(T*73+j*57)%91
  box('#e0ffff9f',a,b+z,1,8);oval('#efffff99',a,b+Math.sin(T*5+j)*2,3,1.8)
 }
}
function building(h){
 let n=h.k,s=[81,76,77,71,78,83,93,78,83,86,85,94,88,73,68,48][n]||84
 if(h.level>1)s*=1.08
 if(h.i!=null&&n==1)s*=.89+(h.i%4)*.055
 if(h.i!=null&&n>=15&&x(h.i)==9)s*=.8
 oval('#32253760',4,0,s*.49,s*.14)
 if(h.left){
  diamond('#946444',0,-6,36);plant(14,-14,2,29)
  if(h.left>h.total*.74)return
  g.save();g.beginPath();g.rect(-65,-s*(1-h.left/h.total),130,130);g.clip()
 }
 if(n===6&&h.i!=null)millTower()
 else if(n===1&&[1,2,3].includes(w.biome))stamp('crafts',12+w.biome,0,7,s)
 else if(n>=27)stamp('crafts',n-27,0,6,s*.92)
 else if(n>=15)stamp('eras',n-15+Math.floor((n-15)/3),0,7,s)
 else {
  g.save()
  if(n==1&&h.i%3==0)g.scale(-1,1)
  stamp('places',n,0,7,s)
  g.restore()
  if(n==1&&h.i!=null)plant(h.i%2?10:8,-21,5,18)
 }
 if(h.left){g.restore();for(let a of [-26,26])box(bark,a,-45,4,47);line('#e6ae63',-27,-37,29,-37,4);box(ink,-22,4,44,4);box(wheat,-22,4,44*(1-h.left/h.total),3)}
 if(h.decor==1)plant(10,-25,8,24)
 if(h.decor==2)plant(15,24,4,39)
 if(h.level>1||h.decor==3){line(ink,23,-43,23,-81);poly('#bf3f31',23,-81,39,-77,33,-71,23,-69)}
 if(!h.left&&h.i!=null){operation(h,s);shelves(h)}
}
// Tapered stone mill with courses, timber gallery and a tiled cone.
function millTower(){
 poly('#51352c',-24,-4,-14,-57,14,-57,24,-4,0,4)
 for(let row=0;row<10;row++){
  let v=-5-row*5,r=22-row*.9
  for(let j=0;j<6;j++){
   let u=-r+j*r/3
   box(j<3?['#e0ba83','#ecc98e','#dcb280'][(row+j)%3]:['#b17a54','#be9160'][(j+row)%2],u,v-5,r/3-.4,4.6)
  }
 }
 for(let k=0;k<6;k++){
  let r=24-k*3.7,v=-55-k*5
  poly('#4e3431',-r,v,0,v-13,r,v,0,v+6)
  poly(k%2?'#c75330':'#e66e32',-r+2,v-1,0,v-12,0,v+3)
  poly('#8b3827',r-2,v-1,0,v-12,0,v+3)
 }
 oval('#4e3029',-5,-14,6);box('#4e3029',-11,-14,12,13)
 for(let j=0;j<4;j++)box('#a26a3b',-10+j*2.6,-14,2,12)
 for(let j of [-1,1]){
  line(ink,0,-25,j*27,-31,5);line('#cc8548',0,-27,j*27,-33,2)
  line(ink,0,-34,j*27,-40,2)
  for(let i=0;i<5;i++)line('#694127',j*i*6,-25-i*1.3,j*i*6,-35-i*1.3,2)
 }
 plant(8,17,5,24)
}
function active(h){
 return w.people.some(c=>c.at==h.i&&c.task=='Working')||w.clock-(h.batch??-100)<5
}
function operation(h,s){
 let hot=active(h),n=h.k
 if(hot&&[5,7,18,28,32].includes(n))smoke(11,-s*.78)
 if(n==7&&hot){
  halo(-13,-15,22,'#ff8729cc')
  for(let i=0;i<3;i++)oval('#f9c367',12+i*5,-6,3,2)
 }
 if(n==8){
  if(hot||w.people.some(c=>c.site==h.i&&c.task=='Visiting')){
   line(bark,22,-24,22,-59)
   poly('#ffd050',22,-59,38,-57+Math.sin(T*4)*3,22,-47)
   plant(12,25,4,22)
  }else if(w.clock%600>490&&w.routines)box('#482a29bc',-22,-21,45,14)
 }
 if(n==6){
  // Blades articulated around a single hub, driven by completed and current milling.
  at(1,-52,()=>{
   g.rotate(.7854+(h.batches||0)*Math.PI/2+(hot?Math.min(1,(T%1))*Math.PI/2:0))
   for(let j=0;j<4;j++){
    g.rotate(Math.PI/2)
    box('#4a3027',-5,8,11,31);box('#f5db99',-4,9,8,28)
    for(let k=0;k<5;k++)box('#986237',-4,11+k*6,8,1)
    box('#6c402c',-2,0,3,39)
   }
   oval('#51302a',0,0,5);oval('#d99547',0,0,3)
  })
 }
 if(n==2){
  let age=Math.min(1,(w.clock-(h.batch??-90))/14)
  for(let j=0;j<9;j++){
   let u=j*4-18,v=3-Math.abs(u)*.38
   oval('#684528',u,v,4,2)
   line(age>.6?'#f2b931':'#81ab35',u,v,u+Math.sin(T+j)*2,v-2-age*10,2)
  }
 }
}
function smoke(a,b){
 for(let n=0;n<6;n++){let d=(T*10+n*6)%36;oval('#ffe9cd4f',a+d*(.22+Math.sin(T*.2)*.3)+Math.sin(d/4)*2,b-d,1+d*.19)}
}
function position(c,id,f){
 let [a,b]=xy(c.at),[u,v]=xy(c.route[0]??c.at)
 let spread=i=>i===60?18+id%5*6:house(i)?14+id%4*3:7
 let radius=spread(c.at)+(spread(c.route[0]??c.at)-spread(c.at))*f
 return [a+(u-a)*f+Math.cos(id*2.4)*radius,b+(v-b)*f+10+Math.sin(id*2.4)*radius*.5]
}
function citizen(c,id,stripLeft){
 let walking=c.route.length,work=c.task=='Working',load=c.cargo||c.inputs
 let phase=T*8+id,swing=w.reduced?0:Math.sin(phase),social=!walking&&(c.breakTime=='Supper'||c.task=='Visiting')
 if(c.breakTime=='Sleeping'&&!walking){
  if(id%3==0){g.fillStyle=cream;g.font='bold 12px Georgia';g.fillText('z',0,-23+3*Math.sin(T))}
  return
 }
 let bounce=walking&&!w.reduced?Math.abs(Math.sin(T*7+id))*3:0
 let turn=stripLeft??(c.route.length&&xy(c.route[0])[0]<xy(c.at)[0])
 oval('#2b203a72',0,0,9,3)
 g.save();if(turn)g.scale(-1,1)
 for(let j of [-1,1]){
  let dx=walking?swing*3*j:0,dy=walking?Math.min(0,Math.cos(phase)*j*3):0
  line('#472f2b',j*3,-7-bounce,j*3+dx,dy-1,3)
  oval('#5b3626',j*3+dx+1,dy-1,2.6,1.6)
 }
 g.save()
 let lift=walking?bounce:work?2*swing:social?-2:Math.sin(T*2+id)*.6
 g.translate(0,-lift);g.beginPath();g.rect(-19,-34,38,30);g.clip()
 if(work)g.rotate(.11*swing)
 stamp('folk',id%12,0,1,29);g.restore()
 let handY=load?-10:work?-13+swing*6:social?-17+3*swing:-8
 let handX=walking&&!load?6-4*swing:9
 line('#59382c',4,-13-lift,handX,handY,3.8);oval('#ffca8d',handX,handY,1.9)
 drawAction(c,handY,swing,lift)
 if(work&&['Builder','Farmer','Woodcutter','Forester','Mason'].includes(c.job)){
  line('#714129',7,handY+3,14,handY-6,2);line('#bcc7c2',11,handY-8,17,handY-4,3)
 }
 if(rainNow()&&walking){
  line(ink,-6,-10,-6,-35,1.5)
  let col=['#ba4136','#388898','#df9332'][id%3]
  poly(col,-22,-29,-15,-35,-6,-38,4,-35,11,-29)
  poly('#ffe6b38c',-13,-29,-6,-38,1,-29)
 }
 if(load||c.kit!=null&&c.task=='Outbound'){
  let k=Number(Object.keys(load||{0:1})[0])
  if(k==7){oval('#d0af70',11,-9,5,6);oval('#fff5cd',11,-14,4,2)}
  else if(k==8){oval('#9c4827',11,-10,8,5);oval('#ffbf54',11,-11,7,4);for(let j=0;j<3;j++)line(cream,8+j*3,-13,7+j*3,-11,1)}
  else   if(k===0||k===5)for(let n=0;n<3;n++){line('#723c20',4,-7-n*3,16,-10-n*3,4);oval('#ffc673',16,-10-n*3,2)}
  else if(k==1)plant(9,10,-5,15)
  else {oval('#6f3525',10,-8,7,4);for(let j=0;j<3;j++)oval(['#ffa331','#f7cc65','#fd754b'][j],6+j*4,-12,2.6)}
 }

 g.restore()
 if(c.mood&&c.until>w.clock){oval('#fff0ca',0,-36,9,7);g.fillStyle='#a8422c';g.font='10px Georgia';g.fillText(c.mood,-4,-33)}
}
function fernKey(){
 at(834,118,()=>{
  for(let z=-60;z<=60;z+=8){
   let d=24+Math.floor(19*Math.cos(z*.022)+9*Math.sin(z*2))
   box('#533449',z,36-Math.abs(z)/2,8,d*.67)
   box('#965740',z,30-Math.abs(z)/2,6,d*.52)
   if(z%3===0)line('#3c6340',z,34-Math.abs(z)/2,z-3,32-Math.abs(z)/2+d*.62,2)
  }
  for(let j=27;j>=0;j--)diamond(j>20?'#4b4652':j>12?'#81554a':j>4?'#b67a50':'#91b555',0,j,78-j*.95)
  for(let j=0;j<11;j++){let z=-56+11*j;plant(8+j%3,z,39-Math.abs(z)/2,15+j%4*2)}
  plant(1,-37,-6,49);plant(4,22,-9,62);stamp('crafts',14,0,8,67);plant(10,25,16,20)
  for(let j=0;j<7;j++)box(j%2?'#8c5838':'#ca9756',-15,18+j*4,23,4)
 })
 if(!w.ship)return
 let f=1-Math.abs(w.ship.left-42)/42
 at(828+Math.sin(f*3.14)*28,258-84*f+Math.sin(T*3),()=>{
  let d=w.ship.left>42?1:-1
  for(let j=0;j<5;j++)line('#ffffffa0',-11-j,6+j*d*3,11+j,6+j*d*3,1)
  poly('#5c3933',-20,-3,19,-3,12,7,-12,7);box('#dc9357',-15,-4,29,3)
  line(ink,0,0,0,-33);poly(cream,d*2,-31,d*2,-7,d*16,-8)
  box('#aa653c',-11,-11,8,8);box(wheat,-10,-10,6,2)
 })
}
function draw(canvas,t,frac=0,placing=false){
 T=w.reduced?0:t;g=canvas.getContext('2d')
 if(typeof mode!=='undefined'&&mode==='tiny')return drawTiny(canvas)
 let k=[w.seed,w.biome,!!w.bank,Math.floor(w.clock/1800),!!village()].join(':')
 if(k!=key){land();key=k}
 let raining=rainNow(),d=w.clock%600
 dusk=w.sky=='Night'?.64:raining?.48:w.sky=='Sunset'?.22:w.sky=='Day'?0:Math.min(.66,Math.max(0,(d-415)/130),Math.max(0,(600-d)/50))
 let daylight=w.sky=='Day'||(!raining&&(!w.sky||w.sky=='Auto')&&d<382)
 if(document.body.style){
  document.body.style.setProperty('--weatherFilter',daylight?'grayscale(1) brightness(1.55)':raining?'grayscale(1)':'none')
  document.body.style.setProperty('--sky',daylight?'#5cb7f071':raining?'#40689866':'transparent')
  document.body.style.setProperty('--haze',daylight?'#aeebff36':'transparent')
 }
 if(typeof mode!='undefined'&&mode=='strip')return drawStrip(canvas,frac)
 if(canvas.width!==W*2){canvas.width=W*2;canvas.height=H*2}
 if(document.body.style)document.body.style.setProperty('--shade',String(dusk*1.31))
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height)
 g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 if(watch>=0&&w.people[watch]){let [a,b]=position(w.people[watch],watch,frac);panX=(492-a)*zoom;panY=(332-b)*zoom}
 g.translate(492+panX,332+panY);g.scale(zoom,zoom);g.translate(-492,-332)
 g.drawImage(ground,0,0,W,H);falls();if(w.isle)fernKey()
 let season=Math.floor(w.clock/1800)%4
 paths();waterside(season,raining)
 for(let j=0;j<68;j++){
  let u=(j*67+T*16)%422,a=828-u,b=262+u*.5+Math.sin(u*.04)*4+(j*7%24)-12
  if([42,210,378].some(m=>Math.abs(m-u)<23))continue
  line('#ccfff099',a,b,a-4-j%6,b+2+j%6*.5,1)
  if(raining){
   let r=(T*12+j*2.1)%9
   g.strokeStyle='#ceeeff99';g.lineWidth=.8;g.beginPath();g.ellipse(a,b,r,r*.42,0,0,7);g.stroke()
  }
 }
 let queue=[],lights=[]
 function put(a,b,fn,z=0){queue.push([b+z,()=>at(a,b,fn)])}
 for(let i of cells){
  let [a,b]=xy(i),h=house(i);seed=w.seed+i*17239
  if(x(i)==8){
   if(water(i))for(let j=0;j<6;j++)box('#befff3b5',a+((j*13-T*8%38+38)%38)-20,b+j*3-8,4+j%5,1)
   continue
  }
  if(h){
   let shift=Math.sin((d-250)*.007)
   oval('#382e412f',a+shift*18,b+1,29,9)
   put(a,b,()=>building(h))
   if(h.decor==2)lights.push([a+18,b-27])
   if(![2,3,13].includes(h.k)&&!h.left&&(bedsIn(h)?w.people.some(c=>c.at===h.i&&c.home===h.i):active(h))){
    let windows=({1:[[-18,-19],[9,-35]],10:[[-15,-34],[10,-15],[4,-49]],14:[[-8,-13]],9:[[-12,-25],[13,-26]],7:[[-19,-15],[18,-11]],6:[[-3,-31]],8:[[-22,-23],[20,-20]]})[h.k]||[[-11,-20],[12,-21]]
    windows.forEach(([u,v])=>lights.push([a+u,b+v]))
   }
   continue
  }
  if(i==60){put(a,b,()=>{
   line(ink,-24,2,-24,-39);poly(['#ffc352','#62aac9','#ec775e','#79d6a4'][w.flag]||wheat,-24,-39,-6,-36+Math.sin(T*3)*2,-24,-29)
   if(village()&&!w.routines){stamp('places',15,0,6,48);halo(0,-26,24,'#6ffffc91')}else{plant(13,0,5,47);smoke(0,-22);halo(0,-16,32,'#ffab2966')}});lights.push([a,b-17]);continue}
  if(i==49||i==71){put(a,b,()=>plant(i==49?14:12,0,6,37));continue}
  if(placing&&plots().includes(i)){if(typeof hoverLot!='undefined'&&i===hoverLot&&choice>=0)put(a,b,()=>{g.globalAlpha=.72;building({k:choice,level:1});g.globalAlpha=1},3);diamond('#fff2b6',a,b,34);diamond('#477465',a,b,30);box(cream,a-6,b-1,12,2);box(cream,a-1,b-6,2,12);continue}
  if(w.bank&&x(i)==10&&y(i)>0&&y(i)<10)continue
  if(wild(i)&&i!==0&&(i*13+w.seed)%7===0){put(a,b,()=>plant(10,0,4,29));continue}
  if(wild(i)||plots().includes(i)&&R(5)==0){
   let n=pick([[0,1,2,2,5,7,1],[4,1,0,5,1],[3,0,1,3],[6,1,6]][season])
   if(season!==3&&w.biome&&i%3!==0)n=pick([[],[1,1,6],[0,4,7],[2,2,5]][w.biome]||[0])
   let size=(x(i)+y(i)>12?45:76)+R(31)
   if(i==109||i==117||i==119||i==120)size=30
   if(!wild(i))size=48
   if(wild(i)&&x(i)+y(i)<10){
    put(a-16,b-8,()=>plant(1,0,0,Math.min(b+4,94)))
    put(a+20,b+7,()=>plant(5,0,0,56))
    size=Math.min(size,b)
   }
   put(a,b,()=>{oval('#25392161',3,1,size*.32,8);g.rotate(Math.sin(T*1.2+i)*.019);plant(n,0,5,size)})
  }else if(plots().includes(i)){
   let id=pick([8,9,10,8]);put(a+10,b,()=>plant(id,0,0,24))
  }
 }
 if(w.sessions.length){
  put(529,336,()=>{plant(15,0,0,56);halo(-5,-39,18,'#ffd77798')})
  lights.push([524,297])
 }
 // A shared herb garden beside the fountain path.
 if(village()&&!house(79)&&!placing){
  put(282,328,()=>{
   for(let j=0;j<3;j++){
    let u=j*13
    line('#653623',u-21,u*.5,u+5,u*.5-13,10)
    line('#bf8045',u-21,u*.5-2,u+5,u*.5-15,8)
    for(let n=0;n<4;n++)plant(j==1?10:8,u-20+n*7,u*.5-n*3.5,14)
   }
  })
 }
 for(let i of [27,57,62,93]){
  let [a,b]=xy(i);put(a-14,b+10,()=>plant(15,0,0,44));lights.push([a-20,b-25])
 }
 visiblePeople=[];let near=[]
 for(let n=0;n<w.people.length;n++){
  let id=n===0&&watch>=0?watch:n===watch?0:n,c=w.people[id]
  let [a,b]=position(c,id,frac)
  if(id!==watch){
   let [u,v]=[a,b],crowded=()=>near.some(([x,y])=>Math.abs(x-a)<16&&Math.abs(y-b)<19)
   for(let m=1;m<=6&&crowded();m++){a=u+Math.cos(m*2.4+id)*m*4;b=v+Math.sin(m*2.4+id)*m*3}
   if(crowded())continue
  }
  let asleep=c.breakTime==='Sleeping'&&!c.route.length
  if(!asleep)near.push([a,b])
  put(a,b,()=>{citizen(c,id);if(!asleep)visiblePeople.push({id,a,b})},id===watch?80:12)
 }
 for(let j=0;j<3;j++){
  let v=Math.sin(T*.34+j)*33,pet=w.pet
  let [a,b]=[[361+v,347-v*.5],[489+v,311+v*.5],[620+v,327+v*.5]][j]
  let owner=w.people.find(c=>c.uid===w.animals?.[j]?.owner)
  if(owner?.breakTime==='Sleeping'){
   ;[a,b]=xy(owner.home);a+=13;b+=9
   put(a,b,()=>{oval('#43291b77',0,0,10,4);stamp('folk',12+j,0,2,18,12)})
   continue
  }
  if(pet?.kind==j&&pet.end>w.clock&&w.people[pet.id]?.at===60){
   ;[a,b]=position(w.people[pet.id],pet.id,frac);a-=14;b+=4
  }
  put(a,b,()=>{if(Math.cos(T*.34+j)<0)g.scale(-1,1);stamp('folk',12+j,0,Math.sin(T*6)*1.4,21)})
 }
 if(!raining&&dusk<.3)for(let j=0;j<4;j++){
  let a=(T*27+j*34)%1100-55,b=104+Math.sin(T*.8+j)*13+j*10
  for(let dir of [-1,1])line('#493432',a,b,a+dir*5,b+3*Math.sin(T*9+j),1.6)
 }
 if(era()>1){
  let phase=T%32,v=phase<16?phase:32-phase,dir=phase<16?1:-1
  let a=324+v*21,b=220+v*10.5
  put(a,b+4,()=>{g.scale(dir,1);stamp('eras',3+4*(era()-2),0,4,52)})
 }
 if(w.party>w.clock){
  for(let j=0;j<19;j++){
   let u=j*18-162,v=223+Math.pow(u/41,2)
   line('#623427',492+u,v,510+u,223+Math.pow((u+18)/41,2),1)
   poly(['#e65941','#fff4a5','#2a9893'][j%3],492+u,v,506+u,v,499+u,v+14)
  }
 }
 queue.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]())
 weatherVeil(season)
 if(dusk>.13){
  g.globalCompositeOperation='source-atop';g.globalAlpha=dusk;box('#0a1e47',0,0,W,H);g.globalAlpha=1
  for(let [a,b] of lights){halo(a,b,31,'#ff722764');halo(a,b,7,'#ffb540bd');box('#ffe5a2',a-1,b-2,2,4);halo(a+2,b+22,29,'#ffc75d50')}
  g.globalCompositeOperation='source-over'
 }
 seed=9
 if(!w.reduced)for(let j=0;j<(raining?360:34);j++){
  let a=R(940),b=(R(600)+T*(raining?199:10))%600
  if(Math.abs(a-492)+1.85*Math.abs(b-304)>471)continue
  if(raining)line('#d7f2ff77',a-b%13*.3,b,a-b%13*.3-4,b+9+R(8),.8)
  else oval(dusk>.22?'#fff38e':'#ffdfc1',a+Math.sin(T+j)*8,b,1.5,.9)
 }
}
// A linear street view of the same settlement, with house anchors and a shared depot.
function drawStrip(canvas,f){
 if(canvas.width!==1720){canvas.width=1720;canvas.height=348}
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,860,174)
 let points=[41,111,181,251,321,467,537,607,677,747,817]
 let selected=streetList()

 stripPage=Math.min(stripPage,Math.max(0,Math.ceil(selected.length/11)-1))
 let street=new Map(selected.slice(stripPage*11,stripPage*11+11).map((h,i)=>[h.i,points[i]]))
 seed=w.seed
 for(let i=0;i<860;i+=4){
  let v=96+6*Math.sin(i*.03)
  box('#415135',i,v,5,64);box('#87a545',i,v,5,44);box('#c39b60',i,119,5,15)
  for(let j=0;j<6;j++)box(pick(['#ffdc8c','#65432f65']),i,119+R(15),4,1)
  if(i%36===0)plant(i%72?1:5,i,102,53+R(46))
 }
 box('#208698',367,89,51,64)
 for(let j=0;j<22;j++)box('#86e3d6',368+j*11%43,89+(j*9+T*12)%62,7,1)
 for(let i=353;i<436;i+=6){box('#563931',i,115,6,18);box('#ddab6d',i,115,5,15)}
 for(let [i,a] of street)at(a,110,()=>building(house(i)))
 plant(13,394,111,42)
 for(let a of [76,286,506,716])plant(15,a,120,41)
 let anchor=i=>street.get(i)??(i===60?394:40+x(i)*74+y(i)*5)
 let seen=new Set()
 for(let [id,c] of w.people.entries()){
  let back=c.task=='Returning',dest=back?60:c.site??60
  if(house(dest)&&!street.has(dest)||c.task==='Resting'&&house(c.at)&&!street.has(c.at))continue
  let to=anchor(dest),from=anchor(c.origin??(back?c.site:60))
  let n=c.route.length,u=n?1-(n-f)/Math.max(n,c.distance||0):1
  let a=(c.task=='Resting'&&!c.breakTime?anchor(c.at):from+(to-from)*u)+Math.cos(id*2.4)*19
  let cell=Math.round(a/15)
  if(seen.has(cell)&&!c.favorite)continue
  seen.add(cell);at(a,125+id%3*4,()=>{citizen(c,id,to<from);if(c.favorite)diamond(wheat,0,-36,5)})
 }
 stamp('folk',12,440+Math.sin(T*.6)*42,134,22)
 if(dusk){
  g.globalCompositeOperation='source-atop';g.globalAlpha=dusk;box('#111d45',0,0,860,174);g.globalAlpha=1
  for(let a of [...street.values(),394])halo(a,92,25,'#ffb453c9')
  g.globalCompositeOperation='source-over'
 }
}

function drawAction(c,y,swing,lift){
 // Garments, hands and task props share the same mirrored origin as the feet.
 let winter=Math.floor(w.clock/1800)%4===3,coat=['#b94835','#467683','#68395a','#4a633c','#bd7a33','#865839'][Math.abs(c.look||c.uid)%6]
 if(winter||c.favorite){
  line(coat,-5,-13-lift,5,-13-lift,3)
  line(coat,-3,-12-lift,-5,-6-lift,2)
 }
 if(c.route.length)return
 let p=visits[c.life?.visit]?.prop
 if(c.task==='Working'){
  let t=c.work+T%1
  if(c.kind===7){
   box(bark,6,-5,16,4);oval('#f7d790',14,-7,6-swing,3+swing)
   line('#915b39',8,-10+swing,19,-10+swing,3)
   oval('#e7ad79',9,-11+swing,2);oval('#e7ad79',18,-11+swing,2)
  }else if([5,31].includes(c.kind)){
   box('#a46536',5,-6,16,5)
   line('#c6ccc5',5+swing*4,-9,18+swing*4,-6,3)
   box('#ffe8af',16,-3,2,2)
  }else if([2,13,17,24].includes(c.kind)){
   oval('#654430',15,0,8,3)
   for(let i=0;i<3;i++)line(t<2?'#90bf44':'#ecbb52',11+i*4,0,12+i*4,-3-t*2,2)
   if(t>1){box('#648c99',7,y,6,5);line('#acebff',13,y+2,17,-2,1.3)}
  }else if([9,15,23,30].includes(c.kind))p='book'
 }
 if(c.handoff===w.clock){let t=T%1;box('#804326',7+8*t,-12+t*7,7,6);box(wheat,8+8*t,-11+t*7,5,2)}
 if(c.breakTime==='Supper')p='loaf'
 if(p==='book'||p==='paper'||p==='ink'){
  box('#744321',4,-11,15,8);box('#ffe9b3',5,-12,6,7);box(cream,12,-12,6,7)
  if(p==='ink')line('#322330',12,-10,16+swing*3,-17)
 }else if(p==='light'||p==='star'){halo(10,y,14,'#ffd136ab');box(cream,9,y-4,4,6)}
 else if(p==='loaf'||p==='apple'||p==='crumbs')oval(p==='apple'?'#d84f30':'#f6bc61',8,-11+swing*3,4,3)
 else if(p==='brush'||p==='hammer'||p==='log')line(bark,6,-17+swing*4,15,-1,3)
 else if(p==='leaf'||p==='water')plant(10,13,0,14)
 else if(p){g.fillStyle=cream;g.font='bold 12px Georgia';g.fillText(p==='note'?'♪':p==='gift'?'♥':'✧',4,-29+swing)}
}

// Water details stay between the three fixed crossing decks.
function waterside(season,rain){
 let winter=season===3
 for(let j=0;j<7;j++){
  let a=506+j*6,b=436+Math.sin(j*7)*6
  oval('#174c50',a,b+1,5,2.5);oval(winter?'#c8ebeb':'#88bd55',a,b,5,2)
  if(j%3===1)oval('#ffe1cf',a,b-2,2,2)
 }
 for(let j=0;j<22;j++){
  let a=481+j*2,b=448+Math.sin(j*4)*3-j
  line('#516832',a,b,a+Math.cos(T+j)*2,b-5-j%6,1.4)
  if(j%4===0)oval('#995731',a,b-10,1,3)
 }
 for(let j=0;j<5;j++){
  let u=130+Math.sin(T*.53+j)*38,a=828-u,b=262+u*.5+Math.cos(T+j)*8
  oval(winter?'#caeff0aa':'#15475c99',a,b,5,1.7)
  line('#f6ffda88',a-4,b-3,a+2,b-3,1)
 }
 for(let j=0;j<3;j++){
  let u=288+Math.sin(T*.2)*24+j*12,a=828-u,b=260+u*.5+j%2*3
  oval('#bae7d7bb',a,b+2,8,2);oval(j?'#e7b35d':'#fff7cf',a,b,5,3)
  oval(j?'#cd9036':'#204445',a-4,b-4,2.8);box('#f89842',a-9,b-4,4,2)
 }
 for(let j=0;j<24;j++){
  let t=(T*.65+j*.61)%1
  oval('#d8ffff22',405+Math.sin(j*8)*23+t*14,568-29*t+Math.cos(j)*7,5+t*10,3+5*t)
 }
 if(winter)for(let j=0;j<13;j++){
  let a=746-j*7
  diamond('#d5f7fac9',a,250+(828-a)/2,5+j%5)
 }
 if(rain||w.clock-w.wetTick<36)for(let i of [56,57,71,38,59,82]){
  let [a,b]=xy(i);oval('#6ba1ae66',a,b,12,4);line('#fff1bf88',a-6,b,a+4,b,1)
 }
}
function paths(){
 for(let k of Object.keys(w.traffic||{})){
  let i=+k
  if(wild(i)||water(i)||house(i)||high(i)||x(i)===8||i===60)continue
  let [u,v]=xy(i),paved=w.paving?.includes(i)
  if(w.traffic[i]<4)continue
  for(let j=0;j<Math.min(12,w.traffic[i]);j++)
   diamond(paved?'#ac6549ca':'#ce944e55',u+Math.cos(i+j*3)*13,v+Math.sin(i-j)*6,paved?6:4)
 }
}
function shelves(h){
 if(h.k===4||h.k===0||h.k===8){
  let n=Math.ceil(6*w.stock[h.k===8?8:0]/limit())
  for(let i=0;i<Math.min(6,n);i++){
   let a=i%3*7-23,b=1-Math.floor(i/3)*6
   if(h.k===8){oval('#7b472d',a,b,4,2);oval('#ffc966',a,b-2,3,2)}
   else{box('#613e34',a,b-7,7,7);box('#c28349',a+1,b-6,5,5);line('#efbb74',a+1,b-2,a+5,b-6,1)}
  }
 }
 if(h.furnished){box('#67342a',12,-4,16,4);box('#cc914f',13,-6,14,3)}
 if(w.clock%7200>=5400){for(let i=-2;i<3;i++)oval('#eefdffbc',i*6,-30-Math.abs(i)*2,5,2)}
 if(h.paused){box(ink,-9,-28,18,12);box(cream,-5,-26,3,8);box(cream,2,-26,3,8)}
 if(rainNow()&&!w.reduced)for(let j=0;j<3;j++){
  let v=(T*38+j*7)%22
  line('#bbf0ff88',-20+j*16,-23+v,-20+j*16,-20+v,1)
 }
}
function weatherVeil(season){
 g.save();g.globalCompositeOperation='source-atop'
 if(!w.reduced&&w.fps!==15){
  for(let j=0;j<3;j++)halo((T*9+j*413)%1330-130,186+j*82,155,'#112b451f')
  if(w.clock%600<100||rainNow())for(let j=0;j<6;j++)halo(130+j*144+Math.sin(T*.18+j)*24,148+j%3*86,92,'#dae8f624')
 }
 if(w.sky==='Sunset'||!w.sky&&w.clock%600>388&&w.clock%600<450)halo(233,172,416,'#ff944739')
 if(season!==1&&!w.reduced)for(let j=0;j<38;j++){
  let a=103+(j*121+T*4)%750,b=88+(j*37+T*12)%390
  oval(['#ffccc3bb','','#f5a42dbb','#f3ffffcc'][season],a+Math.sin(T+j)*5,b,2,1.5)
 }
 g.restore()
}

// Render the hearth and a few landmarks at desktop-icon scale.
function drawTiny(canvas){
 if(canvas.width!==W*2){canvas.width=W*2;canvas.height=H*2}
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H)
 g.save();g.translate(492,351)
 for(let j=0;j<9;j++)diamond(['#3b2636','#70413b','#b37144','#a7bd54'][Math.min(3,Math.floor(j/2))],0,125-j*16,230+j*22)
 for(let i=-3;i<=3;i++)plant(1,i*96,Math.abs(i)*40-60,190)
 let list=w.houses.slice().sort((a,b)=>Number(great(b.k))-Number(great(a.k))||Number(a.left>0)-Number(b.left>0)).slice(0,3)
 list.forEach((h,i)=>at([0,-185,185][i],[-30,52,52][i],()=>{g.scale(2.5,2.5);building(h)}))
 plant(13,0,110,132);halo(0,54,99,'#ffae4b99')
 let friend=Math.max(0,w.people.findIndex(c=>c.favorite))
 at(-95,121,()=>{g.scale(3,3);citizen(w.people[friend],friend,false)})
 g.restore()
}
function streetList(){
 let list=w.houses.slice()
 if(w.streetDistrict!=null)list.sort((a,b)=>Number(district(b.i)===w.streetDistrict)-Number(district(a.i)===w.streetDistrict)||a.i-b.i)
 else if(list.length>11)list.sort((a,b)=>a.i-b.i)
 return list
}
