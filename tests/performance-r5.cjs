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
assert.equal(run('shots.length'),1);assert.equal(run('cache.size'),0);assert.equal(run('REAL_WORLD.mode()'),'canvas'); console.log('PASS startup: one demo shot prepared, zero baked world plates, no render');
assert(fs.existsSync(path.join(root,'assets/environments/startup-karinderya.webp')));console.log('PASS bundled startup poster exists');
const film=elements.get('film');film.clientHeight=700;context.devicePixelRatio=1;
function measure(fn){const a=performance.now();fn();return Math.round(performance.now()-a)}
let cold=measure(()=>run('paintFrame(0,.22)'));assert.equal(run('renderScale'),.5);assert.equal(run('cache.size'),1);assert.equal(run('cache.get(shots[0].bgKey).width'),870);assert.equal(run('cache.get(shots[0].bgKey).height'),960);assert.equal(elements.get('startupPoster').hidden,true);console.log('PASS adaptive render scale and first scene; cold '+cold+' ms');
let hit=measure(()=>run('paintFrame(.3,.22)'));assert.equal(run('cache.size'),1);console.log('PASS cache hit; same-scene frame '+hit+' ms');
run('var saved=cache.get(shots[0].bgKey);build();');assert(run('cache.get(shots[0].bgKey)===saved'));console.log('PASS same story regenerate preserves existing background');
const low=run('STREET_WORLD.geometry({place:"baryo",light:"day"}).length');run('setExportQuality(true);paintFrame(0,.22)');const full=run('STREET_WORLD.geometry({place:"baryo",light:"day"}).length');assert(full>low);assert.equal(run('cache.get(shots[0].bgKey).width'),1740);assert.equal(run('cache.get(shots[0].bgKey).height'),1920);assert.equal(film.width,1080);assert.equal(film.height,1920);console.log('PASS preview-only LOD: '+low+' faces vs '+full+' full; export restored full plate and unchanged 1080x1920 film');
run('setExportQuality(false);paintFrame(0,.22)');assert.equal(run('renderScale'),.5);assert.equal(run('cache.get(shots[0].bgKey).width'),870);console.log('PASS return to adaptive preview after export');
context.devicePixelRatio=2;run('paintFrame(0,.22)');assert.equal(run('renderScale'),.75);assert.equal(run('cache.get(shots[0].bgKey).width'),1305);console.log('PASS HiDPI adapts to 75% resolution');
assert(/captureStream\(60\)/.test(fs.readFileSync(path.join(root,'engine/exporter.js'),'utf8')));console.log('PASS original 60 FPS capture request unchanged; real encoder FPS not benchmarked');
