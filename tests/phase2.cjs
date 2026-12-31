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
const ids=run('STREET_WORLD.ids'),lights=run('Object.keys(SKY_PRESETS)'),weather=run('Object.keys(SKY_WEATHER)');
for(const id of ids){context.id=id;let info=run('STREET_WORLD.inspect({place:id,light:"day"})');assert(info.objectGroups>=12);console.log(id,info.objectGroups+' authored groups',info.faces+' projected primitives')}
const shot=(place,light,weather)=>({place,light,weather,cast:[{name:'Nico',preset:'ls_casual_male'},{name:'Lia',preset:'ls_ponytail_female'}],speaker:'Narrator',camera:'wide',seconds:1,subtitleMode:'none'});const scenes=[...ids.map(place=>shot(place,'day','clear')),...lights.flatMap(light=>weather.map(w=>shot('baryo',light,w)))];
context.input=JSON.stringify({scenes});run('data=take(input);build()');
for(let i=0;i<scenes.length;i++){run('paintFrame('+(i+.5)+',.2);cache.clear()');if(global.gc)global.gc()}
console.log('PASS actual Canvas',scenes.length,'frames: nine street IDs plus baryo light/weather matrix');
const cameraScenes=['street_corner'].flatMap(place=>run('cameras').map(camera=>({place,camera,cast:[{name:'Nico',preset:'ls_casual_male'}],speaker:'Nico',seconds:1,text:'Subok',props:['cup'],phoneMessage:{sender:'Lia',text:'Hello'}})));
context.input=JSON.stringify({scenes:cameraScenes});run('data=take(input);build()');for(let i=0;i<cameraScenes.length;i++)run('paintFrame('+(i+.5)+',.2)');
console.log('PASS actual Canvas',cameraScenes.length,'camera modes on street_corner');
if(process.argv[3]){context.input=fs.readFileSync(process.argv[3],'utf8');run('data=take(input);build();paintFrame(total/2,.18)');console.log('PASS legacy story, shots:',run('shots.length'))}
context.input=fs.readFileSync(path.join(root,'Phase2_Prompt_Example.json'),'utf8');run('data=take(input);build()');for(let q of [0.1,.7,1.4,2.1,2.8,4.5,7.5])run('paintFrame('+q+',.2)');console.log('PASS prompt example, consecutive traffic/gesture frames and phone-screen render');
assert.equal(elements.get('film').width,1080);assert.equal(elements.get('film').height,1920);
console.log('PASS 1080 × 1920 Canvas. FPS, live browser, MediaRecorder not tested.');process.exit(0)
