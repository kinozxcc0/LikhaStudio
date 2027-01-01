// Run with node tests/v3/browser.cjs sky (or another case below).
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const name=process.argv[2];
if(!['sky','cam','live','director','lens','adaptive','perf','showcase','export','materials','recovery'].includes(name))throw Error('Select a V3 case');
const root=path.resolve(__dirname,'../..');
const dest=fs.mkdtempSync(path.join(os.tmpdir(),'likha-v3-'));
const type={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml',wav:'audio/wav'};
const server=http.createServer((req,res)=>{
 const uri=req.url.split('?')[0], file=path.resolve(root,'.'+(uri==='/'?'/index.html':uri));
 if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()||!fs.realpathSync(file).startsWith(root+path.sep)){
  res.writeHead(404);return res.end()
 }
 res.setHeader('Content-Type',type[path.extname(file).slice(1)]||'application/octet-stream');
 res.setHeader('Content-Length',fs.statSync(file).size);fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const args=['--autoplay-policy=no-user-gesture-required'];
 if(process.env.SOFTWARE==='1')args.push('--disable-accelerated-2d-canvas','--disable-gpu-compositing','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader');
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args});
 try{
  console.log(name,await b.version(),dest);
  const page=await b.newPage({viewport:{width:1360,height:870}}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  if(['live','lens','recovery'].includes(name))await page.addInitScript(()=>window.__LIKHA_TEST_GPU=true);
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const run=(fn,arg)=>page.evaluate(fn,arg);
  await page.waitForFunction('typeof shots!=="undefined" && shots.length && !voiceLoading');
  await run('STABLE_PLATES.prepare(shots[0]).then(()=>true)');
  const shot=async file=>fs.writeFileSync(path.join(dest,file+'.png'),Buffer.from(await run('canvas.toDataURL().split(",")[1]'),'base64'));
  await require('./'+name+'.cjs')({fs,path,root,dest,page,run,shot,assert});
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close());
