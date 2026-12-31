const fs=require('fs'),assert=require('assert'),path=require('path'),{execFileSync}=require('child_process'),{mux}=require('../engine/mp4-writer.js');
const input=process.argv[2],output=process.argv[3];if(!input||!output)throw Error('Use an H.264 baseline / AAC CFR input and output filename.');
const stream=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_data','-of','json',input])).streams;
const pkt=JSON.parse(execFileSync('ffprobe',['-v','error','-show_packets','-of','json',input],{maxBuffer:50*1024*1024})).packets,bytes=fs.readFileSync(input);
function extradata(str){return Buffer.from(str.trim().split('\n').map(l=>l.split(':')[1]?.trimStart().split('  ')[0].replace(/\s/g,'')||'').join(''),'hex')}
(async()=>{
 const v=stream.find(s=>s.codec_type==='video'),a=stream.find(s=>s.codec_type==='audio'),vp=pkt.filter(p=>p.stream_index===v.index),ap=pkt.filter(p=>p.stream_index===a.index&&+p.pts>=0);
 assert.equal(v.avg_frame_rate,'60/1');assert(vp.every((p,i)=>+p.pts===+p.dts));assert.equal(vp.length,600);
 const read=p=>bytes.subarray(+p.pos,+p.pos+ +p.size);
 const video={width:v.width,height:v.height,scale:60,config:extradata(v.extradata),samples:vp.map(p=>({data:read(p),key:p.flags.includes('K'),duration:1}))};
 const length=480000,block=1024;assert(ap.length>=Math.ceil(length/block));
 const audio={scale:48000,channels:+a.channels,config:extradata(a.extradata),samples:ap.slice(0,Math.ceil(length/block)).map((p,i)=>({data:read(p),duration:Math.min(block,length-i*block)}))};
 const f=mux(video,audio);fs.writeFileSync(output,Buffer.from(await f.arrayBuffer()));
 const result=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',output]));const vv=result.streams.find(s=>s.codec_type==='video'),aa=result.streams.find(s=>s.codec_type==='audio');
 assert.equal(vv.avg_frame_rate,'60/1');assert.equal(+vv.nb_frames,600);assert.equal(+vv.duration,10);assert.equal(+aa.duration,10);assert.equal(vv.width,1080);assert.equal(vv.height,1920);
 execFileSync('ffmpeg',['-v','error','-i',output,'-f','null','-'],{stdio:'inherit'});console.log('PASS MP4 writer output decodes cleanly: 600 CFR H.264 frames, 1080×1920, 10.000s video + AAC audio; no native WebCodecs browser test');
})().catch(e=>{console.error(e);process.exitCode=1})
