const context=new Proxy({},{get:(t,k)=>()=>{}})
let callbacks={},nodes={},db={}
let mock={click(){},getContext:()=>context,matches:()=>false,addEventListener(k,f){callbacks[k]=f},toDataURL:()=>''}
let window=Object.assign(globalThis,mock),document={...mock,body:{},createElement:()=>mock,querySelector:s=>nodes[s]??={...mock}},localStorage={getItem:k=>db[k],setItem:(k,v)=>db[k]=String(v)}
function setInterval(){}
function requestAnimationFrame(){}
function clearTimeout(){}
function setTimeout(){}
