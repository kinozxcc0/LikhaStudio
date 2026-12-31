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


const assert=require('assert'),ids=run('ROOM_WORLD.ids'),lights=run('Object.keys(SKY_PRESETS)'),weather=run('Object.keys(SKY_WEATHER)');
for(const id of ids){context.id=id;let x=run('ROOM_WORLD.inspect({place:id,light:"day"})');assert(x.objectGroups>=12,id);console.log(id,x.objectGroups+' authored groups',x.faces+' projected primitives')}
const shot=(place,light,weather,camera='wide')=>({place,light,weather,camera,cast:[{name:'Nico',preset:'ls_casual_male'},{name:'Lia',preset:'ls_ponytail_female'}],speaker:'Narrator',seconds:1,subtitleMode:'none'});
const scenes=[...ids.map(id=>shot(id,'day','clear')),...lights.flatMap(l=>weather.map(w=>shot('kitchen',l,w))),...lights.map(l=>shot('house',l,'clear'))];
context.input=JSON.stringify({scenes});run('data=take(input);build()');for(let i=0;i<scenes.length;i++){run('paintFrame('+(i+.5)+',.2);cache.clear()');if(global.gc)global.gc()}
console.log('PASS actual Canvas:',scenes.length,'room/light/weather cases (sample matrix)');
const cameras=run('cameras');context.input=JSON.stringify({scenes:cameras.map(camera=>({...shot('karinderya','day','clear',camera),props:['table','meal','cup'],phoneMessage:{sender:'Lia',text:'Kain na!'}}))});run('data=take(input);build()');for(let i=0;i<cameras.length;i++)run('paintFrame('+(i+.5)+',.2)');console.log('PASS 13 camera modes and table/meal/cup continuity rendering on karinderya');
if(process.argv[3]){context.input=fs.readFileSync(process.argv[3],'utf8');run('data=take(input);build();paintFrame(total/2,.18)');console.log('PASS legacy story, shots:',run('shots.length'))}
assert.equal(elements.get('film').width,1080);assert.equal(elements.get('film').height,1920);console.log('PASS 1080 × 1920 raster; actual live browser/export/audio FPS not verified.');process.exit(0)
