// Tests the actual export control logic using mocked native encoders, not real hardware.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const w={canvas:{width:1080,height:1920},performance,setTimeout,Uint8Array,Float32Array,ArrayBuffer,Math,shots:[{}],shotIndexAt:()=>0,STABLE_PLATES:{prepare:async()=>{}},voiceOn:true,voiceEnvelopeAt:()=>.25,paintFrame:()=>{},msg:()=>{},$:()=>({}),document:{addEventListener:()=>{}},drop:false};
class Enc {static async isConfigSupported(c){return {supported:true,config:c}} constructor(c){this.cb=c.output;this.encodeQueueSize=0;this.state='configured';this.n=0}configure(){}encode(f,opts){if(w.drop&&this.n++===1)return;this.cb({timestamp:f.timestamp,type:opts?.keyFrame?'key':'delta',byteLength:3,copyTo:a=>a.set([1,2,3])},{decoderConfig:{description:new Uint8Array([1,2]).buffer}})}async flush(){}close(){this.state='closed'}}
class Frame{constructor(canvas,opts){this.timestamp=opts.timestamp}close(){}}
class Audio{constructor(opts){this.timestamp=opts.timestamp}close(){}}
Object.assign(w,{VideoEncoder:Enc,VideoFrame:Frame,AudioEncoder:Enc,AudioData:Audio});
const ctx=vm.createContext(w);
vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../engine/exporter.js'),'utf8').split('BUILTIN_AUDIO.connectUI();')[0],ctx);
(async()=>{
 const video=await vm.runInContext('encodeVideo(600,{rev:0,encoders:[],cancelled:false})',ctx);assert.equal(video.samples.length,600);assert(video.samples.every(f=>f.duration===1));assert.equal(video.scale,60);
 const audio=await vm.runInContext('encodeAudio({length:480000,getChannelData:()=>new Float32Array(480000)},{rev:0,encoders:[],cancelled:false})',ctx);assert.equal(audio.samples.reduce((n,s)=>n+s.duration,0),480000);
 w.drop=true;await assert.rejects(vm.runInContext('encodeVideo(6,{rev:0,encoders:[],cancelled:false})',ctx),/dropped or reordered/);
 console.log('PASS fixed-frame exporter calls encoder exactly 600 times, 10s audio sample durations, rejects intentionally dropped video frame (mock native codecs)');
})().catch(e=>{console.error(e);process.exitCode=1})
