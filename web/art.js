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

// Atlas regions are measured in the 1254 px source. Retain the unmodified sheets.
const sheets={}, W=984,H=664
let zoom=1,panX=0,panY=0,watch=-1,lighting=0
function surface(width,height){
 let c=document.createElement('canvas');c.width=width;c.height=height;return c
}
function loadArt(){
 if(typeof Image=='undefined')return
 for(let name of ['places','grove','folk','eras']){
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
   ctx.putImageData(im,0,0);sheets[name]=c;key='';thumbnails.length=0;refresh()
  }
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
function cliff(){
 // Overlapping buttresses expose sandstone beneath the grass and taper into mist.
 for(let side of [-1,1]){
  for(let j=0;j<39;j++){
   let u=side*(452-j*12),a=492+u,b=536-Math.abs(u)*.5-6
   let depth=38+Math.sin(j*.43)*15+j*1.6+R(29)
   let p=side<0?['#422f46','#694454','#a75b43','#d0824b','#edb769']:['#292840','#4e3c4f','#744048','#955738','#c78249']
   for(let k=0;k<6;k++){
    let t=[1,.84,.68,.58,.39,.21][k]*depth
    let v=10+R(8)
    poly(p[[0,1,2,1,3,4][k]],a-v,b-20,a+v,b-20,a+v-2,b+t-9,a+4,b+t,a-v,b+t-7)
    poly('#25163561',a+4,b-8,a+v,b-10,a+v-2,b+t-9,a+4,b+t)
    line('#ffc06855',a-v+2,b+1,a-v+2,b+t-9,1)
   }
   for(let n=0;n<36;n++){
    let q=R(22)-11,z=R(Math.max(10,Math.floor(depth*.74)))
    diamond(pick(['#ffb66233','#370d2955','#26224466']),a+q,b+z,1+R(6))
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
function land(){
 let old=g;ground=surface(W*2,H*2);g=ground.getContext('2d');g.scale(2,2)
 let season=Math.floor(w.clock/1800)%4
 seed=w.seed;cliff()
 for(let z=11;z>=0;z-=2)diamond(z>6?'#536138':'#7f9637',492,304+z,463)
 diamond(['#94a846','#859d38','#b1903b','#b7ccc5'][season],492,304,463)
 for(let n=0;n<47000;n++){
  let u=R(460)-230,v=R(460)-230,a=492+u-v,b=304+(u+v)*.5
  let tone=Math.sin(u*.06)+Math.cos(v*.1)+Math.cos((v-u)*.032)
  oval(season==3?'#fff9e94d':tone+rand()>.8?'#ffe97838':'#284d242a',a,b,1+R(6),1+R(2))
  if(n%14==0)line(season==3?'#f7ffff':'#f1db6e88',a,b,a-1,b-3,1)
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
 if(n>=15)stamp('eras',n-15+Math.floor((n-15)/3),0,7,s)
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
 if([1,5,7,10,18].includes(n)&&!h.left)smoke(10,-s*.81)
}
function smoke(a,b){
 for(let n=0;n<6;n++){let d=(T*10+n*6)%36;oval('#ffe9cd4f',a+d*.43+Math.sin(d/4)*2,b-d,1+d*.19)}
}
function position(c,id,f){
 let [a,b]=xy(c.at),[u,v]=xy(c.route[0]??c.at)
 let radius=c.at==60||c.task=='Working'?12+id%5*5:7
 return [a+(u-a)*f+Math.cos(id*2.4)*radius,b+(v-b)*f+10+Math.sin(id*2.4)*radius*.5]
}
function citizen(c,id){
 let walking=c.route.length,work=c.task=='Working'
 let bounce=walking?Math.abs(Math.sin(T*7+id))*3:0
 let turn=c.route.length&&xy(c.route[0])[0]<xy(c.at)[0]
 oval('#2b203a72',0,0,9,3)
 g.save();if(turn)g.scale(-1,1)
 if(work)g.rotate(.13*Math.sin(T*5))
 stamp('folk',id%12,0,1-bounce,29)
 if(c.cargo||c.job=='Builder'&&c.task=='Outbound'){
  let k=Number(Object.keys(c.cargo||{0:1})[0])
  if(k===0||k===5)for(let n=0;n<3;n++){line('#723c20',4,-7-n*3,16,-10-n*3,4);oval('#ffc673',16,-10-n*3,2)}
  else if(k==1)plant(9,10,-5,15)
  else {oval('#6f3525',10,-8,7,4);for(let j=0;j<3;j++)oval(['#ffa331','#f7cc65','#fd754b'][j],6+j*4,-12,2.6)}
 }
 if(work)line('#efd2a3',7,-9,14,-15+Math.sin(T*6)*4,2)
 g.restore()
 if(c.mood&&c.until>w.clock){oval('#fff0ca',0,-36,9,7);g.fillStyle='#a8422c';g.font='10px Georgia';g.fillText(c.mood,-4,-33)}
}
function draw(canvas,t,frac=0,placing=false){
 T=w.reduced?0:t;g=canvas.getContext('2d')
 let k=[w.seed,!!w.bank,Math.floor(w.clock/1800),!!village()].join(':')
 if(k!=key){land();key=k}
 let raining=w.sky=='Rain'||(w.sky!=='Sunset'&&w.sky!=='Night'&&w.weather&&w.clock%420>348)
 dusk=w.sky=='Night'?.68:w.sky=='Rain'?.59:w.sky=='Sunset'?0:Math.max(0,-Math.cos((w.clock/600-.15)*6.283))*.68
 if(raining)dusk=Math.max(.45,dusk)
 if(document.body.style)document.body.style.setProperty('--shade',String(dusk*1.31))
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height)
 g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 if(watch>=0&&w.people[watch]){let [a,b]=position(w.people[watch],watch,frac);panX=(492-a)*zoom;panY=(332-b)*zoom}
 g.translate(492+panX,332+panY);g.scale(zoom,zoom);g.translate(-492,-332)
 g.drawImage(ground,0,0,W,H);falls()
 let queue=[],lights=[]
 function put(a,b,fn,z=0){queue.push([b+z,()=>at(a,b,fn)])}
 for(let i of cells){
  let [a,b]=xy(i),h=house(i);seed=w.seed+i*17239
  if(x(i)==8){
   if(water(i))for(let j=0;j<6;j++)box('#befff3b5',a+((j*13-T*8%38+38)%38)-20,b+j*3-8,4+j%5,1)
   continue
  }
  if(h){
   put(a,b,()=>building(h))
   if(h.decor==2)lights.push([a+18,b-27])
   if(![2,3,13].includes(h.k)&&!h.left){
    let windows=({1:[[-18,-19],[9,-35]],10:[[-15,-34],[10,-15],[4,-49]],14:[[-8,-13]],9:[[-12,-25],[13,-26]],7:[[-19,-15],[18,-11]],6:[[-3,-31]],8:[[-22,-23],[20,-20]]})[h.k]||[[-11,-20],[12,-21]]
    windows.forEach(([u,v])=>lights.push([a+u,b+v]))
   }
   continue
  }
  if(i==60){put(a,b,()=>{if(village()){stamp('places',15,0,6,48);halo(0,-26,24,'#6ffffc91')}else{plant(13,0,5,47);smoke(0,-22);halo(0,-16,32,'#ffab2966')}});lights.push([a,b-17]);continue}
  if(i==49||i==71){put(a,b,()=>plant(i==49?14:12,0,6,37));continue}
  if(placing&&plots().includes(i)){diamond('#fff2b6',a,b,34);diamond('#477465',a,b,30);box(cream,a-6,b-1,12,2);box(cream,a-1,b-6,2,12);continue}
  if(w.bank&&x(i)==10&&y(i)>0&&y(i)<10)continue
  if(wild(i)||plots().includes(i)&&R(5)==0){
   let n=pick([[0,1,2,2,5,7,1],[4,1,0,5,1],[3,0,1,3],[6,1,6]][Math.floor(w.clock/1800)%4])
   let size=(x(i)+y(i)>12?45:76)+R(31)
   if(i==109||i==117||i==119||i==120)size=30
   if(!wild(i))size=48
   if(wild(i)&&x(i)+y(i)<10)put(a-16,b-8,()=>plant(1,0,0,95))
   put(a,b,()=>{oval('#25392161',3,1,size*.32,8);g.rotate(Math.sin(T*1.2+i)*.019);plant(n,0,5,size)})
  }else if(plots().includes(i)){
   let id=pick([8,9,10,8]);put(a+10,b,()=>plant(id,0,0,24))
  }
 }
 for(let i of [27,57,62,93]){
  let [a,b]=xy(i);put(a-14,b+10,()=>plant(15,0,0,44));lights.push([a-20,b-25])
 }
 let near=new Set()
 for(let n=0;n<w.people.length;n++){
  let id=n===0&&watch>=0?watch:n===watch?0:n,c=w.people[id]
  let [a,b]=position(c,id,frac)
  let bucket=Math.round(a/13)+100*Math.round(b/13)
  if(near.has(bucket)&&id!==watch)continue
  near.add(bucket)
  put(a,b,()=>citizen(c,id),id===watch?80:12)
 }
 for(let j=0;j<3;j++){
  let v=Math.sin(T*.34+j)*38
  put(492+v+(j-1)*110,330+(j-1)*55+v*.5,()=>stamp('folk',12+j,0,Math.sin(T*6)*1.4,21))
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
 if(dusk>0){
  g.globalCompositeOperation='source-atop';g.globalAlpha=dusk;box('#0a1e47',0,0,W,H);g.globalAlpha=1
  for(let [a,b] of lights){halo(a,b,19,'#ff722764');halo(a,b,7,'#ffb540bd');box('#ffe5a2',a-1,b-2,2,4);halo(a+2,b+22,14,'#ffc75d33')}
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
