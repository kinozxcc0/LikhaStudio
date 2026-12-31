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
function image(name){fs.writeFileSync(path.join(out,name+'.png'),elements.get('film').toBuffer('image/png'))}



const assert=require('assert');
const ids=run('[...STREET_WORLD.ids,...ROOM_WORLD.ids,...NATURE_WORLD.ids]');
for(const id of ids){context.id=id;const n=run('(STREET_WORLD.has(id)?STREET_WORLD:ROOM_WORLD.has(id)?ROOM_WORLD:NATURE_WORLD).geometry({place:id,light:"day"},true).length');assert.equal(n,0,id+' automatic foreground');}
console.log('PASS: '+ids.length+' authored locations have no compulsory foreground objects');
for(const id of run('STREET_WORLD.ids')){context.id=id;let grass=run('STREET_WORLD.geometry({place:id,light:"day"}).filter(f=>f.tag==="dense-grass")');assert(grass.every(f=>f.world.every(v=>v[2]>=13.22)),id+' grass in traffic lane');if(['baryo','roadside','town_plaza'].includes(id))assert(grass.length>300,id+' grass density');else assert.equal(grass.length,0,id);console.log('PASS street placement:',id,grass.length+' grass faces');}
for(const id of ['kitchen','classroom','sari_sari','city','terminal']){context.id=id;let groups=run('(STREET_WORLD.has(id)?STREET_WORLD:ROOM_WORLD).inspect({place:id,light:"day"}).objects');assert(!groups.some(x=>/plant|flower|grass/i.test(x)),id+' unnecessary planting');}
for(const id of ['sari_sari','closed_shop','house','palengke','terminal']){context.id=id;let roofs=run('(STREET_WORLD.has(id)?STREET_WORLD:ROOM_WORLD).geometry({place:id,light:"day"}).filter(f=>f.tag==="building-roof"||f.tag==="terminal-roof")');assert(roofs.length>=3,id+' roof mesh');console.log('PASS roof:',id,roofs.length+' faces');}
let clock=run('ROOM_WORLD.geometry({place:"classroom",light:"day"}).filter(f=>f.tag==="wall-clock")');assert(clock.length>0);assert(clock.every(f=>f.world.every(p=>p[0]>3.1)), 'Clock must be separated from schedule and classroom title');
console.log('PASS classroom clock on separate right-side wall');
run("setAudio(null,'No audio selected');data=take(JSON.stringify(environmentSample()));build(false)");assert.equal(run('shots.length'),58);for(const id of ['baryo','terminal','sari_sari','kitchen','city','classroom']){context.id=id;run('var ix=shots.findIndex(x=>x.place===id);paintFrame((shots[ix].start+shots[ix].end)/2,.15);cache.clear()');image(id);}
console.log('PASS six screenshot scenes rendered at actual Canvas resolution');
