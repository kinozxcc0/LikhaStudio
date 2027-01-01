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

context.OFFLINE_GROVE=true;
if(process.env.PREVIEW_SCALE)run('renderScale='+Number(process.env.PREVIEW_SCALE));
const ids=process.env.ONLY_IDS?process.env.ONLY_IDS.split(','):process.env.ALL_WORLD==='1'?run('[...STREET_WORLD.ids,...ROOM_WORLD.ids,...NATURE_WORLD.ids]'):['baryo','city','town_plaza','library','kitchen','gym'];
for(const id of ids){context.id=id;for(const fg of [false,true]){context.fg=fg;context.atlas=createCanvas(1024,1024);const result=run("REAL_WORLD.packGeometry((STREET_WORLD.has(id)?STREET_WORLD:ROOM_WORLD.has(id)?ROOM_WORLD:NATURE_WORLD).geometry({place:id,light:'day'},fg),atlas)");const name=id+(fg?'-fg':'');fs.writeFileSync(path.join(out,name+'.bin'),Buffer.from(result.data.buffer));fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({solid:result.solid,casters:result.casters,count:result.count}));fs.writeFileSync(path.join(out,name+'-atlas.png'),context.atlas.toBuffer('image/png'));console.log(name,result.solid,result.count);}}
