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

const {spawn}=require('child_process'),{once}=require('events');
async function main(){
 context.story=fs.readFileSync(process.argv[3],'utf8');run('data=take(story);build()');
 const count=Math.round(run('total')*60),f=elements.get('film');
 const ff=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','60','-i','pipe:0','-an','-c:v','libx264','-preset','ultrafast','-crf','18','-threads','2','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'LikhaStudio_Phase34_Animation_Preview.mp4')],{stdio:['pipe','ignore','inherit']});
 let last=-1;for(let i=0;i<count;i++){run('paintFrame('+ (i/60)+',.26)');if(!ff.stdin.write(f.data()))await once(ff.stdin,'drain');let shot=run('idx');if(shot!==last){last=shot;if(global.gc)global.gc();console.log('rendered scene',shot+1)}if(i%60===0&&global.gc)global.gc();}
 ff.stdin.end();const [code]=await once(ff,'close');if(code!==0)throw Error('ffmpeg '+code);console.log('PASS actual offscreen 60fps encoding:',count,'frames');process.exit(0)
}main().catch(e=>{console.error(e);process.exit(1)})
