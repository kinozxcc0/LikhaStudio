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
run("setSample('story')");
for(const [name,t] of [['hospital',1.3],['ward',4.2],['garden',8.2]]){run('paintFrame('+t+',.18)');image(name)}
if(process.argv[3]){context.story=fs.readFileSync(process.argv[3],'utf8');run('data=take(story);build()');for(let i=0;i<run('shots.length');i++){run('paintFrame((shots['+i+'].start+shots['+i+'].end)/2,.1)');image('story-'+i)}}
if(process.env.FULL_SWEEP==='1'){run(`for(const place of ALL_PLACES){data=take(JSON.stringify({place,cast:[{name:'Nico',preset:'binata',hold:'cup'},{name:'Pilar',preset:'lola',action:'wave'}],seconds:1,subtitleMode:'none'}));build();paintFrame(.5)}`);console.log('Actual Canvas sweep: all 58 location IDs rendered');
}
if(process.env.FULL_SWEEP==='1'||process.env.PROP_SWEEP==='1'){run(`data=take(JSON.stringify({place:'garden',cast:'none',seconds:1,subtitleMode:'none'}));build();for(const type of objects){shots[0].props=[type];paintFrame(.5)}`);console.log('Actual Canvas sweep: all',run('objects.length'),'prop IDs rendered');}
console.log('Rendered actual Canvas pixel frames',out);process.exit(0)
