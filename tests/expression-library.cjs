// Actual offscreen Canvas rasterization. Node development tool only; browser site has no npm dependency.
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,Path2D,Image:NativeImage}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
const root=process.env.LIKHA_ROOT||path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'rendered');
fs.mkdirSync(out,{recursive:true});
const noop=()=>{};let webgl=0;
function LocalImage(){const im=new NativeImage(),d=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src');Object.defineProperty(im,'src',{set(url){try{d.set.call(im,fs.readFileSync(path.join(root,url)))}catch(e){im.onerror?.(e)}}});return im}

function elem(tag){const b={value:'',textContent:'',style:{},dataset:{},classList:{toggle:noop},append:noop,replaceChildren:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,pause:noop,load:noop,focus:noop,showModal:noop,close:noop};
 if(tag==='canvas'){const cv=createCanvas(1080,1920);Object.assign(cv,b);const get=cv.getContext.bind(cv);cv.getContext=(type,...args)=>{if(type.includes("webgl")){webgl++;throw Error("WebGL explicitly forbidden during R7 live render")}return get(type,...args)};return cv}return b}
const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,elem(id==='film'?'canvas':''));return elements.get(id)},createElement:elem,querySelectorAll:()=>[],fonts:{load:()=>Promise.resolve()},body:elem(),createTextNode:v=>v};
const context=vm.createContext({console,document,window:{},Path2D,Image:LocalImage,cancelAnimationFrame:noop,requestAnimationFrame:()=>0,setTimeout,clearTimeout,Date,performance,URL});
context.window=context;context.self=context;context.globalThis=context;
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="\.\/(.*?)"><\/script>/g)){vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),context,{filename:m[1]})}
const run=s=>vm.runInContext(s,context);
if(elements.get('feedback').textContent)throw Error(elements.get('feedback').textContent);
function image(name){fs.writeFileSync(path.join(out,name+'.png'),elements.get('film').toBuffer('image/png'))}



const assert=require('assert');
const crypto=require('crypto');
const ids=Array.from(run('options.emotion.slice()'));
assert.equal(ids.length,25);assert.equal(new Set(ids).size,25);
const story={title:'Likha Studio — 25 reactions',subtitleMode:'chunk',characters:{Nico:{preset:'ls_casual_male',hairStyle:'two_block'}},scenes:ids.map(emotion=>({place:'park',seconds:1.6,light:'day',camera:'Nico',speaker:'Narrator',text:emotion.replace('_',' '),cast:[{name:'Nico',action:'idle',emotion,facing:'front'}]}))};
context.demo=JSON.stringify(story);
run('editor.value=demo;generate(false,false)');
assert.equal(run('shots.length'),ids.length,elements.get('feedback').textContent);
const cv=createCanvas(340,336);context.screen=cv.getContext('2d');
const hash=()=>crypto.createHash('sha256').update(cv.data()).digest('hex');
function render(id,angle=0,time=.55,level=0,speaking=false,action='idle',hairStyle='two_block'){
 context.screen.clearRect(0,0,340,336);
 Object.assign(context,{hi:ids.indexOf(id),angle,time,level,speaking,action,hairStyle});
 run(`(()=>{const old=c;c=screen;try{const r={...shots[hi],start:0,end:1.6},a={...r.layout[0],angle,phase:0,action,hairStyle};if(speaking)r.speaker=a.name;
 drawApprovedActor(a,170,164+308*1.875,308/137,r,time,time/1.6,level)}finally{c=old}})()`);
 return hash();
}
const sheet=createCanvas(1840,2120),g=sheet.getContext('2d');
g.fillStyle='#fffaf1';g.fillRect(0,0,sheet.width,sheet.height);
g.fillStyle='#292028';g.font='bold 43px DejaVu Sans';g.fillText('LIKHA STUDIO   /   FACIAL EXPRESSIONS',42,77);
g.textAlign='right';g.font='bold 26px DejaVu Sans';g.fillStyle='#98532e';g.fillText('NICO    •    25 EMOTIONS',1797,75);
g.textAlign='center';g.font='bold 28px DejaVu Sans';
const distinct=new Set();
for(const [i,id] of ids.entries()){
 const x=38+(i%5)*356,y=120+Math.floor(i/5)*395;
 g.fillStyle=['#fae3cc','#e1eae3','#f7e0dc','#e6e4f0','#ede4d3'][Math.floor(i/5)];
 g.beginPath();g.roundRect(x,y,340,379,22);g.fill();
 distinct.add(render(id));g.drawImage(cv,x,y);g.fillStyle='#33242a';g.fillText(id,x+170,y+362);
 for(let angle=0;angle<360;angle+=45){
  const first=render(id,angle);
  assert(cv.data().some(v=>v>0));
  assert.equal(first,render(id,angle,.55,.86,false));
 }
}
assert.equal(distinct.size,25);
console.log('PASS 25 distinct frontal renders. 200 angle / emotion combinations unaffected by narrator audio.');
for(const a of [0,45,90,-90]){
 assert.notEqual(render('calm',a,.55,0,true,'talk'),render('calm',a,.55,.9,true,'talk'));
 assert.equal(render('calm',a,.55,0,true,'text_phone'),render('calm',a,.55,.86,true,'text_phone'));
 assert.equal(render('calm',a,.55,0,true,'sleep'),render('calm',a,.55,.86,true,'sleep'));
}
const turns=createCanvas(8*240,240*3),tc=turns.getContext('2d');
tc.fillStyle='#f7eadd';tc.fillRect(0,0,turns.width,turns.height);
for(const [j,h] of ['two_block','bald','bob'].entries()){
 for(let a=0;a<360;a+=45){
  render('calm',a,.55,0,false,'idle',h);tc.drawImage(cv,240*a/45,j*240,240,237);
 }
}
const sample=run('shots[6].start+.12');
const frame=()=>{run('paintFrame('+sample+',.4)');return crypto.createHash('sha256').update(elements.get('film').data()).digest('hex')};
const first=frame();run('paintFrame(0,0)');assert.equal(frame(),first);
console.log('PASS mouth reacts to simulated voice energy, silence for texting/sleep, repeatable mid-transition seek.');
fs.writeFileSync(path.join(out,'LikhaStudio_Expressions.png'),sheet.toBuffer('image/png'));
fs.writeFileSync(path.join(out,'angles.png'),turns.toBuffer('image/png'));
fs.writeFileSync(path.join(out,'LikhaStudio_Expressions.json'),JSON.stringify(story,null,2));
