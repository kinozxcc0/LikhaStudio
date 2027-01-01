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
const ids=run('haircuts.slice()');
assert.equal(ids.length,35);assert.equal(new Set(ids).size,35);
assert.equal(run('shots[0].layout[0].hairStyle'),'two_block');
const story={title:'Likha Studio — Hair styles',subtitleMode:'none',characters:{Nico:{preset:'ls_casual_male',hairStyle:'two_block'}},scenes:ids.map(hairStyle=>({place:'park',seconds:1.6,light:'day',camera:'Nico',speaker:'Narrator',text:'',cast:[{name:'Nico',action:'idle',emotion:'happy',facing:'front',hairStyle}]}))};
context.demo=JSON.stringify(story);
run('editor.value=demo;generate(false,false)');
assert.equal(run('shots.length'),ids.length,elements.get('feedback').textContent);
const cv=createCanvas(340,336);context.screen=cv.getContext('2d');
const hash=()=>crypto.createHash('sha256').update(cv.data()).digest('hex');
function render(i,angle,color){
 context.screen.clearRect(0,0,340,336);Object.assign(context,{hi:i,ha:angle,hc:color});
 run(`(()=>{const old=c;c=screen;try{const r={...shots[hi],start:0,end:1.6},a={...r.layout[0],angle:ha,phase:0};if(hc)a.hair=hc;
 drawApprovedActor(a,170,164+308*1.875,308/137,r,r.start+.35,.21,0)}finally{c=old}})()`);
 return hash()
}
const sheet=createCanvas(1850,2896),p=sheet.getContext('2d'),sides=createCanvas(1400,1820),s=sides.getContext('2d');
p.fillStyle='#faf7ef';p.fillRect(0,0,sheet.width,sheet.height);
s.fillStyle='#e8dcc7';s.fillRect(0,0,sides.width,sides.height);
function textLine(str,x,y,size,col){p.fillStyle=col;p.font='bold '+size+'px DejaVu Sans';p.fillText(str,x,y)}
textLine('LIKHA STUDIO    /    HAIR LIBRARY',43,73,48,'#262221');
textLine('hairStyle',1550,72,34,'#987037');p.textAlign='center';
const distinct=new Set();
for(const [i,id] of ids.entries()){
 const actual=run('shots['+i+'].layout[0]');assert.equal(actual.hairStyle,id);assert.equal(actual.cloth,'#437d99');
 const x=40+i%5*357,y=110+Math.floor(i/5)*397;
 p.fillStyle=id==='two_block'?'#f6d080':['#f0e5d4','#e4ebe6','#f3e4d9','#e8e7ee','#ede6d8'][Math.floor(i/5)%5];
 p.beginPath();p.roundRect(x,y,340,380,20);p.fill();
 distinct.add(render(i,0));p.drawImage(cv,x,y);textLine(id,x+170,y+364,25,'#302626');
 for(let j=0;j<8;j++){
  const a=j*45,result=render(i,a);
  if(id==='bald'){assert.equal(result,render(i,a,'#ffffff'));assert.equal(result,render(i,a,'#000000'))}
  if(j===2||j===4)s.drawImage(cv,i%5*280+(j===2?0:140),Math.floor(i/5)*260,140,138);
  if(i===1||id==='bald')fs.writeFileSync(path.join(out,id+'-'+a+'.png'),cv.toBuffer('image/png'))
 }
}
fs.writeFileSync(path.join(out,'Hairstyles.png'),sheet.toBuffer('image/png'));
fs.writeFileSync(path.join(out,'turns.jpg'),sides.toBuffer('image/jpeg',92));
fs.writeFileSync(path.join(out,'Hairstyles.json'),JSON.stringify(story,null,2));
console.log('Front renders',distinct.size);assert.equal(distinct.size,35);
console.log('PASS 35 codes x 8 angles, shirt unchanged, bald invariant to hair color in eight views');
