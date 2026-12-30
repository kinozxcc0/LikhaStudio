const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
let calls=0;
const noop=()=>{};
const ctx=new Proxy({}, {get(o,k){if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop:noop});if(k==='measureText')return()=>({width:30}); if(k in o)return o[k];return()=>{calls++}},set(o,k,v){o[k]=v;return true}});
function element(){return {value:'',textContent:'',style:{},dataset:{},classList:{toggle:noop},getContext:()=>ctx,append:noop,replaceChildren:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,pause:noop,load:noop,focus:noop,showModal:noop,close:noop}}
const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element,querySelectorAll:()=>[],fonts:{load:()=>Promise.resolve()},body:element(),createTextNode:v=>v};
const context=vm.createContext({console,document,window:{},Path2D:class{},cancelAnimationFrame:noop,requestAnimationFrame:()=>0,setTimeout,clearTimeout,Date,performance,URL});
context.window=context;context.self=context;context.globalThis=context;
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="\.\/(.*?)"><\/script>/g)){
 vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),context,{filename:m[1]});
}
const run=s=>vm.runInContext(s,context);
console.log('Initial feedback:',elements.get('feedback').textContent);
assert.equal(elements.get('feedback').textContent,'');
assert.equal(run('gsap.version'),'3.15.1');
run('paintFrame(1);paintFrame(4);paintFrame(9)');
const totals=run('({places:ALL_PLACES.length,props:objects.length,animals:ANIMAL_IDS.length,vehicles:VEHICLE_IDS.length,effects:EFFECT_IDS.length,hair:haircuts.length,faces:faces.length,eyes:EYE_IDS.length,actions:options.action.length,clothingPresets:Object.keys(CLOTHING_PRESETS).length})');
console.log(totals);
run(`for(const place of ALL_PLACES){data=take(JSON.stringify({place,cast:[{name:'Mara',hairStyle:'braid',outfit:'nurse_uniform',emotion:'crying',action:'wipe_tears',hold:'handkerchief'}],seconds:1,weather:'rain'}));build();paintFrame(.5)}`);
run(`for(const type of PROP_IDS){data=take(JSON.stringify({place:'garden',cast:'none',props:[type],seconds:1}));build();paintFrame(.5)}`);
run(`for(const type of ANIMAL_IDS){data=take(JSON.stringify({place:'garden',cast:'none',animals:[type],seconds:1}));build();paintFrame(.5)}`);
run(`for(const type of VEHICLE_IDS){data=take(JSON.stringify({place:'roadside',cast:'none',vehicles:[type],seconds:1}));build();paintFrame(.5)}`);
run(`for(const effect of EFFECT_IDS){data=take(JSON.stringify({place:'garden',cast:'none',effects:[effect],seconds:1}));build();paintFrame(.5)}`);
run(`for(const hairStyle of haircuts){data=take(JSON.stringify({place:'garden',cast:[{name:'Mara',hairStyle}],seconds:1}));build();paintFrame(.5)}`);
run(`for(const outfit of Object.keys(CLOTHING_PRESETS)){data=take(JSON.stringify({place:'garden',cast:[{name:'Mara',outfit}],seconds:1}));build();paintFrame(.5)}`);
assert.throws(()=>run(`take(JSON.stringify({place:'unknown',cast:'none'}))`),/Unknown location/);
if(process.argv[2]){context.oldSource=fs.readFileSync(process.argv[2],'utf8');run('data=take(oldSource);build();paintFrame(total/2)');console.log('PASS: legacy JSON accepted, shots:',run('shots.length'));}
console.log('PASS: engine startup, sample timeline, catalog lookup/render calls, invalid IDs; Canvas mocked. Draw calls:',calls);
process.exit(0)
