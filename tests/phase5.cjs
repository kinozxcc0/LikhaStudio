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
const phase5=['classroom','library','office','school_hall','school_gate','municipal_hall','church','community_center','computer_lab','science_lab','workshop','observatory','gym'];
assert.equal(run('shots.length'),58);
assert(run('new Set(samples.locations.scenes.map(x=>x.place)).size===ALL_PLACES.length && ALL_PLACES.every(id=>samples.locations.scenes.some(x=>x.place===id))'));
function paintShots(){for(let i=0;i<run('shots.length');i++){run('paintFrame((shots['+i+'].start+shots['+i+'].end)/2,.15);cache.clear()');if(global.gc)global.gc()}}
paintShots();console.log('PASS: built-in all-locations sample; actual Canvas rendered all 58 scenes');
run("$('sampleSelect').value='place:observatory';$('loadSample').onclick()");assert.equal(run('shots.length'),1);assert.equal(run('shots[0].place'),'observatory');paintShots();
run("$('sampleSelect').value='story';$('loadSample').onclick()");assert.equal(run('shots.length'),run('samples.story.scenes.length'));
run("$('sampleSelect').value='lighting';$('loadSample').onclick()");assert.equal(run('shots.length'),16);
run("$('sampleSelect').value='locations';$('loadSample').onclick()");assert.equal(run('shots.length'),58);
console.log('PASS: sample selection (single, story, lighting, all) through mocked DOM');
for(const id of phase5){context.id=id;const x=run('ROOM_WORLD.inspect({place:id,light:"day"})');assert(x.objectGroups>=12,id);console.log(id,x.objectGroups+' authored groups',x.faces+' projected primitives')}
const lights=run('Object.keys(SKY_PRESETS)'),weather=run('Object.keys(SKY_WEATHER)'),cameras=run('cameras');
const shot=(place,light,weather,camera='wide')=>({place,light,weather,camera,cast:[{name:'Nico',preset:'ls_student_male',action:'read'},{name:'Lia',preset:'ls_student_female',action:'write'}],speaker:'Narrator',seconds:1,subtitleMode:'none',props:['book','notebook'],phoneMessage:{sender:'Lia',text:'Tapos na ang assignment.'}});
const scenes=[...lights.flatMap(l=>weather.map(w=>shot('classroom',l,w))),...lights.map(l=>shot('school_gate',l,'clear')),...cameras.map(c=>shot('library','day','clear',c))];
context.input=JSON.stringify({scenes});run('data=take(input);build()');paintShots();
console.log('PASS: '+scenes.length+' actual Canvas lighting/weather/camera cases including study props');
context.input=JSON.stringify(shot('library','day','clear'));run('data=take(input);build();paintFrame(.5,.15)');image('study-props');
if(process.argv[3]){context.input=fs.readFileSync(process.argv[3],'utf8');run('data=take(input);build();paintFrame(total/2,.18)');console.log('PASS legacy story, shots:',run('shots.length'))}
assert.equal(elements.get('film').width,1080);assert.equal(elements.get('film').height,1920);
console.log('PASS 1080 × 1920 raster; actual browser playback, audio and export FPS not verified.');
process.exit(0)
