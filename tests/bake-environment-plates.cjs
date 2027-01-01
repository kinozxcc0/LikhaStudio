// Actual offscreen Canvas rasterization. Node development tool only; browser site has no npm dependency.
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,Path2D,loadImage}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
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





(async()=> {
const dir=path.resolve(root,'assets/environments/baked');fs.mkdirSync(dir,{recursive:true});
const native=process.argv[3],ids=process.env.ONLY_IDS?process.env.ONLY_IDS.split(','):run('ALL_PLACES');
for(const id of ids){
 context.nativeWorld=await loadImage(path.join(native,id+'.png'));context.loc=id;
 const baked=run(`(()=>{REAL_WORLD.render=(faces)=>{if(!faces.length)return false;c.drawImage(nativeWorld,-165,0,870,960);return true};REAL_WORLD.mode=()=> 'webgl';cache.clear();renderScale=1;let r={place:loc,light:'day',weather:'clear'};let world=STREET_WORLD.has(loc)?STREET_WORLD:ROOM_WORLD.has(loc)?ROOM_WORLD:NATURE_WORLD;let look=getSkyLook(r.light,r.weather);skyBakeLook=look;plate('offline',()=>{world.paint(r,look);sceneFinish(loc)});return cache.get('offline')})()`);
 if(baked.width!==1740||baked.height!==1920)throw Error(id+' wrong size '+baked.width+'x'+baked.height);
 const key=id+(process.env.PARK_SUN?'-'+process.env.PARK_SUN:'');
 fs.writeFileSync(path.join(dir,key+'.webp'),baked.toBuffer('image/webp',90));
 const cv=createCanvas(870,960);cv.getContext('2d').drawImage(baked,0,0,870,960);fs.writeFileSync(path.join(dir,key+'-preview.webp'),cv.toBuffer('image/webp',87));
 console.log('PASS baked full and preview',id);
}
})().catch(e=>{console.error(e);process.exitCode=1})
