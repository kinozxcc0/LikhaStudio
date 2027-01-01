// Phase 1: procedural, camera-centred inward-facing sky sphere.
// Canvas fallback uses the same palette/time/weather and remains fully exportable.
const SKY_PRESETS={
 dawn:{top:'#526a9e',mid:'#dfa3ac',horizon:'#ffd1a0',sun:'#ffe2ad',elev:.18,side:-1,tint:'#e9a27c',opacity:.14},
 day:{top:'#1287ed',mid:'#76d4ff',horizon:'#fff9df',sun:'#fff8dc',elev:.69,side:-1,tint:'#fff1cd',opacity:.035},
 afternoon:{top:'#518dea',mid:'#ffbf8c',horizon:'#f6d5a1',sun:'#ffe7a7',elev:.39,side:1,tint:'#e9ae6c',opacity:.12},
 evening:{top:'#394e83',mid:'#ba7f94',horizon:'#f8bc84',sun:'#ffd6a1',elev:.13,side:1,tint:'#d58b77',opacity:.22},
 night:{top:'#102354',mid:'#354f9d',horizon:'#63788b',sun:'#e8eddd',elev:.57,side:1,tint:'#28395d',opacity:.35}
};
const SKY_WEATHER={
 clear:{cover:.26,blend:0,color:'#d3d8d8',speed:1},rain:{cover:.68,blend:.48,color:'#687f91',speed:1.9},
 storm:{cover:.85,blend:.76,color:'#4c586d',speed:3.1},snow:{cover:.75,blend:.46,color:'#d3dde6',speed:.65},
 fog:{cover:.45,blend:.71,color:'#c4d2d3',speed:.45},wind:{cover:.38,blend:.12,color:'#a6bfc8',speed:3.1}
};
const SKY_INDOOR=new Set(['house','kitchen','bedroom','living_room','laundry','classroom','library','office','school_hall','municipal_hall','church','community_center','computer_lab','science_lab','workshop','observatory','gym','clinic','hospital','hospital_ward','hospital_corridor','grocery','bakery','cafe','restaurant','bookstore','hardware_store','convenience_store','pharmacy']);
function skyRGB(hex){return hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255)}
function skyMix(a,b,k){return '#'+skyRGB(a).map((x,i)=>Math.round((x*(1-k)+skyRGB(b)[i]*k)*255).toString(16).padStart(2,'0')).join('')}
function getSkyLook(light,weather){
 const l=SKY_PRESETS[light]||SKY_PRESETS.day,w=SKY_WEATHER[weather]||SKY_WEATHER.clear;
 return {...l,...w,weather:weather||"clear",night:light==='night',top:skyMix(l.top,w.color,w.blend),mid:skyMix(l.mid,w.color,w.blend*.8),horizon:skyMix(l.horizon,w.color,w.blend*.65),opacity:Math.min(.48,l.opacity+w.blend*.16),tint:skyMix(l.tint,w.color,w.blend)};
}
function skyLightPosition(l){
 // Use the same horizontal light direction as the sole and cast shadows.
 return {x:270+l.side*143,y:42+(1-l.elev)*50};
}
let skyBakeLook=getSkyLook('day','clear');
function skyWindow(x,y,w,h){
 const l=skyBakeLook;rect(x,y,w,h,grad(0,y,0,y+h,l.top,l.mid,l.horizon),3);
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 if(l.night){for(let i=0;i<20;i++)oval(x+(i*47%97)/97*w,y+(i*31%67)/90*h,.9,.9,'#fff4da');}
 const sx=x+w*(l.side===1?.73:.27),sy=y+h*(1-l.elev)*.55;
 if(l.blend<.6){oval(sx,sy,Math.min(w,h)*.095,Math.min(w,h)*.095,l.sun);if(l.night)oval(sx+4,sy-3,Math.min(w,h)*.088,Math.min(w,h)*.088,l.top)}
 for(let i=0;i<4;i++)oval(x+w*((i*.37+.1)%1),y+h*(.25+i*.095),w*.14,h*.048,l.night?'#d3e2e529':'#fff7e86e');
 if(l.cover>.6){for(let i=0;i<22;i++){const rx=x+(i*41%101)/101*w,ry=y+(i*59%103)/103*h;line(rx,ry,rx-4,ry+12,'#dce9ed65',.8)}}
 c.restore();
}
const SKY_VERTEX=`attribute vec3 aPosition;uniform float uAspect,uYaw,uPitch;varying vec3 vDir;
void main(){vDir=aPosition;float cy=cos(uYaw),sy=sin(uYaw),cp=cos(uPitch),sp=sin(uPitch);vec3 p=vec3(cy*aPosition.x+sy*aPosition.z,aPosition.y,-sy*aPosition.x+cy*aPosition.z);p=vec3(p.x,cp*p.y-sp*p.z,sp*p.y+cp*p.z);gl_Position=vec4(p.x/uAspect*1.35,p.y*1.35,p.z*.999-0.002,p.z);}`;
const SKY_FRAGMENT=`precision highp float;varying vec3 vDir;uniform vec3 uTop,uMid,uHorizon,uSun;uniform vec2 uLight;uniform float uTime,uCover,uBlend,uNight,uSpeed;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.45);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float n=0.,a=.51;mat2 r=mat2(.80,-.60,.60,.80);for(int k=0;k<5;k++){n+=a*noise(p);p=r*p*2.03+vec2(8.7,4.1);a*=.50;}return n;}
vec3 linearize(vec3 p){return pow(p,vec3(2.2));}
void main(){vec3 d=normalize(vDir);float h=clamp(d.y,0.,1.);vec3 sky=mix(linearize(uHorizon),linearize(uMid),smoothstep(0.,.42,h));sky=mix(sky,linearize(uTop),smoothstep(.18,.95,h));vec3 sun=normalize(vec3(uLight.x*.32,uLight.y*1.25,.85));float a=max(dot(d,sun),0.);float disk=smoothstep(.99978,.99993,a);float glow=pow(a,22.)*.31+pow(a,165.)*.72;if(uNight>.5){vec3 moonShift=normalize(sun+vec3(.015,.009,0.));disk*=1.-.88*smoothstep(.99979,.99996,dot(d,moonShift));}vec3 radiance=sky+linearize(uSun)*(glow*(1.-uBlend)*(1.-uNight*.85)+disk*(uNight>.5?1.1:5.0));
vec2 q=vec2(atan(d.x,d.z),d.y);if(uNight>.5){vec2 cells=q*vec2(220.,180.);vec2 f=fract(cells)-.5;float star=step(.988,hash(floor(cells)))*(1.-smoothstep(.04,.18,length(f)));radiance+=star*vec3(.7,.82,1.)*smoothstep(.04,.26,h)*(1.-uBlend);}
for(int i=0;i<3;i++){float j=float(i);vec2 p=vec2(q.x*5.4,q.y*8.1)*(1.+j*.46)+vec2(j*9.7+uTime*.006*uSpeed*(1.+j*.50),uTime*.003*uSpeed);p+=vec2(fbm(p*.7),fbm(p*.8+12.))*1.3;
float n=fbm(p);float lit=fbm(p+vec2(-uLight.x*.16,.14));float cutoff=.61-uCover*.26;float band=smoothstep(.02+j*.055,.18+j*.06,h)*(1.-smoothstep(.72+j*.03,.99,h));float dens=smoothstep(cutoff,cutoff+.16,n)*band*(.56+j*.09);
float edge=smoothstep(cutoff,cutoff+.035,n)*(1.-smoothstep(cutoff+.035,cutoff+.13,n));vec3 cc=mix(vec3(.23,.32,.45),vec3(1.25,1.20,1.09),smoothstep(-.10,.12,n-lit+.025));cc+=linearize(uSun)*edge*pow(a,9.)*.48*(1.-uBlend);cc=mix(cc,linearize(uHorizon)*.73+.09,.20+uBlend*.40);cc*=1.-uNight*.82;cc+=linearize(uSun)*pow(a,16.)*.28*(1.-uBlend);radiance=mix(radiance,cc,dens);}
radiance=radiance/(1.+radiance*.24);gl_FragColor=vec4(pow(max(radiance,vec3(0.)),vec3(1./2.2)),1.);}`;
const SKY_DOME=(()=>{
 let cv,gl,program,loc,vertex,index,count=0,failed=false,stamp='',lastMode='canvas';
 function init(){
  if(failed||gl)return;try{
    cv=document.createElement('canvas');cv.width=480;cv.height=854;gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl||!gl.createShader)throw Error('WebGL unavailable');
    const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};
    program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,SKY_VERTEX));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,SKY_FRAGMENT));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    let pts=[],idx=[],rows=24,cols=48;
    for(let r=0;r<=rows;r++)for(let j=0;j<=cols;j++){let phi=r/rows*Math.PI,a=j/cols*Math.PI*2;pts.push(Math.sin(phi)*Math.sin(a),Math.cos(phi),Math.sin(phi)*Math.cos(a))}
    for(let r=0;r<rows;r++)for(let j=0;j<cols;j++){let a=r*(cols+1)+j,b=a+cols+1;idx.push(a,a+1,b,a+1,b+1,b)}
    vertex=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW);index=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);count=idx.length;
    loc=Object.fromEntries(['uAspect','uYaw','uPitch','uTop','uMid','uHorizon','uSun','uLight','uTime','uCover','uBlend','uNight','uSpeed'].map(n=>[n,gl.getUniformLocation(program,n)]));
    cv.addEventListener?.('webglcontextlost',e=>{e.preventDefault();failed=true;gl=null});
  }catch(e){failed=true;gl=null}
 }
 function draw(l,t,cam){
  init();if(!gl)return false;try{
   // Inside sphere: camera is always at its centre; translation cancels, only angular view changes.
   const yaw=(cam?.pos||0)*.0022,pitch=.22+(cam?.dip||0)*.0011,key=[l.top,l.mid,l.horizon,l.sun,l.night,l.cover,l.blend,l.speed,l.side,l.elev,Math.floor(t*20),Math.round(yaw*400),Math.round(pitch*400)].join('|');
   if(key!==stamp){stamp=key;gl.viewport(0,0,cv.width,cv.height);gl.useProgram(program);gl.clearColor(...skyRGB(l.horizon),1);gl.clear(gl.COLOR_BUFFER_BIT);
    // Render only the inside of the outward-wound sphere. No fog or depth material.
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.frontFace(gl.CCW);
    gl.bindBuffer(gl.ARRAY_BUFFER,vertex);const a=gl.getAttribLocation(program,'aPosition');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    for(const [n,v] of Object.entries({uAspect:cv.width/cv.height,uYaw:yaw,uPitch:pitch,uTime:t,uCover:l.cover,uBlend:l.blend,uNight:+l.night,uSpeed:l.speed}))gl.uniform1f(loc[n],v);
    for(const [n,v] of Object.entries({uTop:l.top,uMid:l.mid,uHorizon:l.horizon,uSun:l.sun}))gl.uniform3fv(loc[n],skyRGB(v));gl.uniform2f(loc.uLight,l.side,l.elev);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
   }
   c.drawImage(cv,0,0,540,960);lastMode='webgl';return true;
  }catch(e){failed=true;gl=null;return false}
 }
 function fallback(l,t,cam){
  lastMode='canvas';rect(0,0,540,960,grad(0,0,0,640,l.top,l.mid,l.horizon));
  const x=l.side===1?392:142,y=65+(1-l.elev)*245;
  if(l.night)for(let j=0;j<66;j++){const xx=(j*73+19)%540,yy=11+(j*43%315);oval(xx,yy,j%8===0?1.4:.65,j%8===0?1.4:.65,'#f5f2e1ba')}
  const glow=c.createRadialGradient(x,y,3,x,y,100);glow.addColorStop(0,l.sun+'65');glow.addColorStop(1,l.sun+'00');rect(x-100,y-100,200,200,glow);if(l.blend<.6){oval(x,y,l.night?22:27,l.night?22:27,l.sun);if(l.night)oval(x+9,y-5,20,20,l.mid)}
  // 3 deterministic, slow-moving cloud layers; no per-frame random changes.
  for(let d=0;d<3;d++){const n=4+Math.round(l.cover*4),base=45+d*85,cloud=skyMix(l.night?'#8291af':'#fff6e2',l.horizon,.36+l.blend*.35);
   c.save();c.globalAlpha=(.20+d*.085)*(1+l.cover*.48);
   for(let j=0;j<n;j++){let xx=((j*147+d*91+t*(2+d*1.8)*l.speed-(cam?.pos||0)*.12)%750+750)%750-105,yy=base+(j*37%46),ww=30+(j*23%45)+d*7;oval(xx,yy,ww,13+d*4,cloud);oval(xx-ww*.38,yy-7-d*3,ww*.52,17+d*2,cloud);oval(xx+ww*.31,yy-10,ww*.49,20+d*2,cloud)}
   c.restore()
  }
 }
 return {paint(l,t,cam){if(typeof SKY_V3!=='undefined'&&SKY_V3.paint(l,t,cam)){lastMode='three-sky';return}if(typeof LIVE_GPU_ENABLED!=='undefined'&&!LIVE_GPU_ENABLED){if(!STABLE_PLATES.sky(l,t,cam))fallback(l,t,cam);else lastMode='baked';return}if(!draw(l,t,cam))fallback(l,t,cam)},mode:()=>lastMode};
})();
function skySceneLight(l,indoor){if(l.opacity>0){const k=indoor?l.opacity*.60:l.opacity;c.save();c.globalAlpha=k;rect(0,0,540,960,l.tint);c.restore()}}
function skyContactShadow(x,y,k,r,opacity=1){const l=getSkyLook(r.light,r.weather),shift=(l.night?5:8)*(-l.side)*k;
 c.save();c.globalAlpha*=opacity;c.translate(x+shift,y+3*k);c.scale(k,k);const g=c.createRadialGradient(0,0,1,0,0,1*53);g.addColorStop(0,'#18182091');g.addColorStop(.34,'#211d285e');g.addColorStop(.66,'#211d282a');g.addColorStop(1,'#211d2800');c.scale(1,.23);oval(0,0,53,53,g);c.restore();
}

// Soft directional shadow under the approved 2.5D actors. Original front art is unchanged.
function directionalGroundShadow(a,l){
 const d=APPROVED_DESIGNS[a.approvedDesign];if(!d)return;
 const size=a.k*(a.ageStyle==='child'?.88:a.ageStyle==='teen'?.96:a.ageStyle?1:d.size||1);
 const reach=size*(l.night?26:43+49*(1-l.elev)),dx=-l.side*reach,dy=reach*.48;
 const alpha=(l.night?.09:.21)*(1-l.blend);
 c.save();c.translate(a.x-270+dx*.48,a.y-472+dy*.48);c.rotate(Math.atan2(dy,dx));
 c.scale(reach*.79,Math.max(1,18*size));const g=c.createRadialGradient(0,0,.04,0,0,1);
 g.addColorStop(0,'rgba(32,36,53,'+alpha+')');g.addColorStop(.52,'rgba(32,36,53,'+alpha*.78+')');g.addColorStop(1,'rgba(32,36,53,0)');
 oval(0,0,1,1,g);c.restore();
}
