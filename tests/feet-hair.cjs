// Actual offscreen Canvas rasterization. Node development tool only; browser site has no npm dependency.
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,Path2D,Image:NativeImage}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
const root=process.env.LIKHA_ROOT||path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'rendered');
fs.mkdirSync(out,{recursive:true});
const noop=()=>{};let webgl=0;let count=0;
function LocalImage(){const im=new NativeImage(),d=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src');Object.defineProperty(im,'src',{set(url){try{d.set.call(im,fs.readFileSync(path.join(root,url)))}catch(e){im.onerror?.(e)}}});return im}

function elem(tag){const b={value:'',textContent:'',style:{},dataset:{},classList:{toggle:noop},append:noop,replaceChildren:noop,addEventListener:noop,setAttribute:noop,removeAttribute:noop,pause:noop,load:noop,focus:noop,showModal:noop,close:noop};
 if(tag==='canvas'){const cv=createCanvas(1080,1920);Object.assign(cv,b);const get=cv.getContext.bind(cv);cv.getContext=(type,...args)=>{if(type.includes("webgl")){webgl++;throw Error("WebGL explicitly forbidden during R7 live render")}return get(type,...args)};return cv}return b}
const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,elem(id==='film'?'canvas':''));return elements.get(id)},createElement:elem,querySelectorAll:()=>[],fonts:{load:()=>Promise.resolve()},body:elem(),createTextNode:v=>v};
const context=vm.createContext({console,document,window:{},Path2D,Image:LocalImage,cancelAnimationFrame:noop,requestAnimationFrame:()=>0,setTimeout,clearTimeout,Date,performance,URL});
context.window=context;context.self=context;context.globalThis=context;
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="\.\/(.*?)"><\/script>/g)){let src=fs.readFileSync(path.join(root,m[1]),'utf8');
if(m[1]==='engine/approved-characters.js')src=src.replace('commands.push({mesh,a:q.x', 'if(globalThis.checkLeg&&section==="limb")checkLeg(col,ink);commands.push({mesh,a:q.x');
vm.runInContext(src,context,{filename:m[1]})}
const run=s=>vm.runInContext(s,context);
if(elements.get('feedback').textContent)throw Error(elements.get('feedback').textContent);
function image(name){fs.writeFileSync(path.join(out,name+'.png'),elements.get('film').toBuffer('image/png'))}



const assert=require('assert');
const card=createCanvas(1290,1370),ctx=card.getContext('2d');
ctx.fillStyle='#fffcf6';ctx.fillRect(0,0,card.width,card.height);
const label=(txt,x,y,size,fill='#302623')=>{ctx.fillStyle=fill;ctx.font='bold '+size+'px DejaVu Sans';ctx.fillText(txt,x,y)};
label('LIKHA STUDIO    /    MGA ESTILO NG BUHOK',45,69,40);
const entries=[['casual_male','Side part'],['curly_male','Kulot'],['basic_tee','Spiky'],['ponytail_female','Ponytail'],['bob_female','Bob'],['cook','Bun'],['girl','Pigtails'],['grandpa_formal','Panot'],['baby_onesie','Tuft']];
context.target=ctx;
ctx.textAlign='center';
const styles=new Set();
entries.forEach(([id,tag],i)=>{
 const x=45+405*(i%3),y=102+419*Math.floor(i/3);
 Object.assign(context,{key:id});const style=run('APPROVED_DESIGNS[key].hairStyle');styles.add(style);
 ctx.fillStyle=['#efe8d9','#f5edde','#e8efe8'][i%3];ctx.beginPath();ctx.roundRect(x,y,388,394,25);ctx.fill();
 ctx.save();ctx.beginPath();ctx.rect(x,y,388,302);ctx.clip();ctx.translate(x+194,y);
 run(`(()=>{const old=c;c=target;try{let a=APPROVED_DESIGNS[key];const actor={name:'A',skin:a.skin,hair:a.hair,cloth:a.shirt,hem:a.bottom||'#344957',approvedDesign:key,action:'idle',phase:0,angle:0,emotion:'happy'};drawApprovedActor(actor,0,155+280*1.875,280/137/(a.size||1),{layout:[actor],speaker:'Narrator',start:0,end:2,light:'day',weather:'clear'},0,0,0)}finally{c=old}})()`);
 ctx.restore();
 label(tag,x+194,y+338,30);label('ls_'+id,x+194,y+371,21,'#675d51')
});
assert.equal(styles.size,9);assert.equal(run('new Set(Object.values(APPROVED_DESIGNS).map(d=>d.hairStyle)).size'),9);
fs.writeFileSync(path.join(out,'Hair.png'),card.toBuffer('image/png'));
console.log('PASS 9 preset hairstyles, legacy catalog',run('haircuts.length'));
context.checkLeg=(color,ink)=>{assert.equal(color,ink);count++};const cv=createCanvas(480,650);context.target=cv.getContext('2d');
run(`(()=>{const old=c;c=target;try{const r=shots[0];for(let n=0;n<600;n++){const t=n/60,a=motionPose(r.layout[0],r,t,t/10);drawApprovedActor(a,240,540,a.k,r,t,t/10,.55)}}finally{c=old}})()`);
assert.equal(count,3600);console.log('PASS 600 demo poses, 3600 leg and foot colors');
