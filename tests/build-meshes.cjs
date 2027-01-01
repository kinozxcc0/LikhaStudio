// Actual offscreen Canvas rasterization. Node development tool only; browser site has no npm dependency.
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,Path2D}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
const root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'rendered');
fs.mkdirSync(out,{recursive:true});
const noop=()=>{};
function elem(tag){const b={value:'',textContent:'',style:{},dataset:{},classList:{toggle:noop},append:noop,replaceChildren:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,pause:noop,load:noop,focus:noop,showModal:noop,close:noop};
 if(tag==='canvas'){const cv=createCanvas(1080,1920);Object.assign(cv,b);return cv}return b}
const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,elem(id==='film'?'canvas':''));return elements.get(id)},createElement:elem,querySelectorAll:()=>[],fonts:{load:()=>Promise.resolve()},body:elem(),createTextNode:v=>v};
const context=vm.createContext({console,document,window:{},Path2D,cancelAnimationFrame:noop,requestAnimationFrame:()=>0,setTimeout,clearTimeout,Date,performance,URL});
context.window=context;context.self=context;context.globalThis=context;
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="\.\/(.*?)"><\/script>/g)){vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),context,{filename:m[1]})}
const run=s=>vm.runInContext(s,context);
if(elements.get('feedback').textContent)throw Error(elements.get('feedback').textContent);

context.OFFLINE_GROVE=false;
if(process.env.PREVIEW_SCALE)run('renderScale='+Number(process.env.PREVIEW_SCALE));
// One small indexed mesh per location. Offline only. Decode via DecompressionStream.
const dest=path.join(root,'assets/environments/mesh');
fs.mkdirSync(dest,{recursive:true});
for(const place of run('ALL_PLACES')){
 context.id=place;context.atlas=createCanvas(1024,1024);
 const {data,count,solid}=run("REAL_WORLD.packGeometry([STREET_WORLD,ROOM_WORLD,NATURE_WORLD].find(w=>w.has(id)).geometry({place:id,light:'day'}),atlas)");
 const indices=[],bytes=Buffer.alloc(16*count),unique=new Map();
 for(let j=0;j<count;j++){
  const offset=unique.size*16,i=j*12;
  for(let k=0;k<3;k++){
   bytes.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(data[i+k]*320))),offset+2*k);
   bytes.writeInt8(Math.round(data[i+k+3]*126/(Math.hypot(data[i+3],data[i+4],data[i+5])||1)),offset+6+k);
   bytes.writeUInt8(Math.min(255,Math.max(0,Math.round(255*data[i+k+6]))),offset+9+k);
  }
  bytes.writeUInt8(data[i+9],offset+12);
  bytes.writeUIntLE(Math.round(data[i+10]*4095)+4096*Math.round(data[i+11]*4095),offset+13,3);
  const sig=bytes.toString('latin1',offset,offset+16);
  if(!unique.has(sig))unique.set(sig,unique.size);
  indices.push(unique.get(sig))
 }
 const payload=Buffer.concat([Buffer.from(Uint32Array.of(unique.size,count,solid).buffer),bytes.subarray(0,unique.size*16),Buffer.from(Uint32Array.from(indices).buffer)]);
 const bin=require('zlib').gzipSync(payload,{level:6});
 fs.writeFileSync(path.join(dest,place+'.bin'),bin);
 if(count>solid)fs.writeFileSync(path.join(dest,place+'.png'),context.atlas.toBuffer('image/png'));
 console.log(place,unique.size,count/3,bin.length)
}
