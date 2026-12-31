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
const variants=run('Object.keys(SKY_PRESETS).flatMap(light=>Object.keys(SKY_WEATHER).map(weather=>({light,weather})))');
const sets=variants.map(({light,weather})=>({place:'baryo',light,weather,cast:'none',camera:'wide',seconds:1,subtitleMode:'none'}));
context.input=JSON.stringify({scenes:sets});run('data=take(input);build()');
const started=performance.now();for(let i=0;i<sets.length;i++)run('paintFrame('+ (i+.5) +',.18)');
console.log('PASS actual Canvas: all',sets.length,'light/weather combinations',Math.round(performance.now()-started),'ms including background bakes');
const cast=run('Object.keys(APPROVED_DESIGNS)');
context.input=JSON.stringify({characters:Object.fromEntries(cast.map(k=>[k,{preset:'ls_'+k}])),scenes:cast.map(k=>({place:'garden',cast:[k],seconds:1,camera:'wide',subtitleMode:'none'}))});run('data=take(input);build()');
for(let i=0;i<cast.length;i++)run('paintFrame('+ (i+.5) +',.30)');
assert.equal(run('shots.length'),24);console.log('PASS actual Canvas: all 24 approved preset IDs');
const actions=run('options.action'),cams=run('cameras');
const allActions=actions.map(action=>({place:'garden',cast:[{name:'Test',preset:'ls_casual_male',action}],seconds:1,camera:'wide',subtitleMode:'none',speaker:'Test'}));
context.input=JSON.stringify({scenes:allActions});run('data=take(input);build()');
for(let i=0;i<actions.length;i++)run('paintFrame('+ (i+.5) +',.43)');
console.log('PASS actual Canvas: all',actions.length,'approved-character action IDs render (visual quality not certified)');
const allCams=cams.map(camera=>({place:'garden',cast:[{name:'Test',preset:'ls_student_female'}],seconds:1,camera,props:['cup'],phoneMessage:{sender:'Test',text:'Hello!'},subtitleMode:'none'}));
allCams.push({...allCams[0],camera:'Test'});
context.input=JSON.stringify({scenes:allCams});run('data=take(input);build()');
for(let i=0;i<allCams.length;i++)run('paintFrame('+ (i+.5) +',.3)');
console.log('PASS actual Canvas:',allCams.length,'camera IDs incl. named focus');
if(process.argv[3]){context.input=fs.readFileSync(process.argv[3],'utf8');run('data=take(input);build();paintFrame(total/2,.18)');console.log('PASS legacy story JSON, shots:',run('shots.length'))}
assert.equal(elements.get('film').width,1080);assert.equal(elements.get('film').height,1920);
console.log('PASS canvas output 1080 × 1920. Browser WebGL bridge, MediaRecorder and sustained FPS not tested here.');
process.exit(0);
