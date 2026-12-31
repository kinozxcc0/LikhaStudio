// Small ISO-BMFF writer for ordered AVC (AVCC) and AAC-LC samples.
// Explicit timestamps, no B frames, no real-time capture. Media data remains in Blob parts.
const LIKHA_MP4=(()=>{
 const U8=(...x)=>Uint8Array.from(x),zeros=n=>new Uint8Array(n),txt=s=>U8(...Array.from(s,c=>c.charCodeAt(0))),u16=n=>U8(n>>>8,n),u24=n=>U8(n>>>16,n>>>8,n),u32=n=>U8(n>>>24,n>>>16,n>>>8,n);
 const join=(...parts)=>{const a=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){a.set(p,at);at+=p.length}return a};
 const box=(s,...p)=>join(u32(8+p.reduce((n,a)=>n+a.length,0)),txt(s),...p);
 const full=(s,v,f,...p)=>box(s,U8(v),u24(f),...p);
 const matrix=join(u32(65536),u32(0),u32(0),u32(0),u32(65536),u32(0),u32(0),u32(0),u32(0x40000000));
 function descriptor(tag,data){let n=data.length,a=[n&127];while((n>>=7)>0)a.unshift((n&127)|128);return join(U8(tag,...a),data)}
 function avcEntry(w,h,cfg){return box('avc1',zeros(6),u16(1),zeros(16),u16(w),u16(h),u32(0x00480000),u32(0x00480000),u32(0),u16(1),zeros(32),u16(24),u16(65535),box('avcC',cfg))}
 function aacEntry(sr,ch,cfg){const dsi=descriptor(5,cfg),dec=descriptor(4,join(U8(0x40,0x15),u24(0),u32(160000),u32(128000),dsi)),es=descriptor(3,join(u16(2),U8(0),dec,descriptor(6,U8(2))));return box('mp4a',zeros(6),u16(1),zeros(8),u16(ch),u16(16),zeros(4),u32(sr*65536),full('esds',0,0,es))}
 function table(track,offset){const n=track.samples.length,entry=track.video?avcEntry(track.width,track.height,track.config):aacEntry(track.scale,track.channels,track.config);let runs=[];for(const s of track.samples){if(runs.length&&runs.at(-1)[1]===s.duration)runs.at(-1)[0]++;else runs.push([1,s.duration])}
 const stts=full('stts',0,0,u32(runs.length),...runs.map(([c,d])=>join(u32(c),u32(d))));
 const sync=track.video?track.samples.map((s,i)=>s.key?i+1:0).filter(Boolean):[];
 return box('stbl',full('stsd',0,0,u32(1),entry),stts,full('stsc',0,0,u32(1),u32(1),u32(n),u32(1)),full('stsz',0,0,u32(0),u32(n),...track.samples.map(s=>u32(s.data.length))),full('stco',0,0,u32(1),u32(offset)),...(track.video?[full('stss',0,0,u32(sync.length),...sync.map(u32))]:[]))
 }
 function trak(track,id,offset,movieScale){const dur=track.samples.reduce((n,s)=>n+s.duration,0),movieDur=Math.round(dur/track.scale*movieScale),w=track.video?track.width:0,h=track.video?track.height:0;
 const tkhd=full('tkhd',0,7,zeros(8),u32(id),u32(0),u32(movieDur),zeros(8),u16(0),u16(0),u16(track.video?0:256),u16(0),matrix,u32(w*65536),u32(h*65536));
 const mdhd=full('mdhd',0,0,zeros(8),u32(track.scale),u32(dur),u16(0x55c4),u16(0));
 const hdlr=full('hdlr',0,0,u32(0),txt(track.video?'vide':'soun'),zeros(12),txt(track.video?'VideoHandler\0':'SoundHandler\0'));
 const dinf=box('dinf',full('dref',0,0,u32(1),full('url ',0,1)));
 const minf=box('minf',track.video?full('vmhd',0,1,zeros(8)):full('smhd',0,0,zeros(4)),dinf,table(track,offset));
 return box('trak',tkhd,box('mdia',mdhd,hdlr,minf))}
 function mux(video,audio){const tracks=[{...video,video:true},...(audio?[{...audio,video:false}]:[])];
 for(const t of tracks){if(!t.config?.length||!t.samples.length||t.samples.some(s=>!s.data.length||!Number.isInteger(s.duration)||s.duration<=0))throw Error('Incomplete MP4 track. No download created.')}
 if(!video.samples[0].key)throw Error('Missing first video keyframe.');
 const ftyp=box('ftyp',txt('isom'),u32(512),txt('isomiso2avc1mp41')),len=tracks.reduce((n,t)=>n+t.samples.reduce((a,s)=>a+s.data.length,0),0);if(len>0x70000000)throw Error('Export too large for in-memory MP4. Split the story.');
 const scale=60000,duration=Math.max(...tracks.map(t=>Math.round(t.samples.reduce((n,s)=>n+s.duration,0)/t.scale*scale)));
 const mvhd=full('mvhd',0,0,zeros(8),u32(scale),u32(duration),u32(65536),u16(256),zeros(10),matrix,zeros(24),u32(tracks.length+1));
 let offset=ftyp.length+8;const traks=[];for(let i=0;i<tracks.length;i++){const t=tracks[i];traks.push(trak(t,i+1,offset,scale));offset+=t.samples.reduce((n,s)=>n+s.data.length,0)}
 return new Blob([ftyp,u32(len+8),txt('mdat'),...tracks.flatMap(t=>t.samples.map(s=>s.data)),box('moov',mvhd,...traks)],{type:'video/mp4'})
 }
 return {mux};
})();
if(typeof module!=='undefined')module.exports=LIKHA_MP4;
