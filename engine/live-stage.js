// The source stage faces +Z. Three's view looks down -Z. Keep the legacy
// 540x960 composition as an off-centre camera so poses use their old coordinates.
const LIVE_STAGE=(()=>{
 const T=window.THREE;
 const choice=typeof location==='undefined'||new URLSearchParams(location.search).get('stage')==='safe'?'safe':
  window.__LIKHA_TEST_GPU===true?'live':'adaptive';
 let heldShot=null;
 let mode='plates',reason='',renderer=null,slow=0,liveFrames=0,lastCost=0;
 const cache=new Map(),pending=new Map();
 const active=new Set(['orbit_left','orbit_right','side_tracking','front_tracking','rear_tracking','crane_up','crane_down','dolly_zoom','low_angle','high_angle','overhead','bird_eye','over_shoulder','three_quarter','side_profile','pov']);
 let disabled=!T||choice==='safe'||typeof DecompressionStream==='undefined';
 const eligible=r=>!!r&&!r.actorLens&&!disabled&&!r.signboard&&r.place!=='underwater'&&active.has(r.camera)&&
  !r.props?.length&&!r.vehicles?.length&&!r.animals?.length&&!r.layout?.some(v=>['sit','sit_laugh','eat','give','receive'].includes(v.action));
 const vertexShader=`
 attribute vec3 tint;
 attribute float kind;
 varying vec3 base,world,N;
 varying vec2 tex;
 varying float tag;
 void main(){
   world=position;
   // Extend close ground under the camera, outside the original bake frustum.
   if(position.y<.04 && position.z> -3.62)world.z+=max(0.,position.z+3.62)*4.;
   base=tint; N=normal; tex=uv; tag=kind;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
 }`;
 const fragmentShader=`
 varying vec3 base,world,N;
 varying vec2 tex;
 varying float tag;
 uniform sampler2D atlas,shadeMap,reflection;
 uniform mat4 lightSpace;
 uniform float pass,water;
 uniform vec2 resolution;
 float shade(vec3 p,float bias){
   vec3 uv=(lightSpace*vec4(p,1.)).xyz*.5+.5;
   if(min(uv.x,uv.y)<.008||max(uv.x,uv.y)>.992)return 0.;
   if(uv.z<=0.||uv.z>=1.)return 0.;
   float f=0.;
   for(int i=0;i<9;i++){
    vec2 v=vec2(float(i/3)-1.,float(i-3*(i/3))-1.)/768.;
    f+=smoothstep(bias,bias+.0011,uv.z-texture2D(shadeMap,uv.xy+v).x);
   }
   return f/9.;
 }
 float grain(vec2 x){
    vec3 p=fract(vec3(floor(x).xyx)*.1031);p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z)-.5;
 }
 uniform vec3 sun,mist,lightTint;
 uniform float seconds,cloud,inside,night;
 void main(){
   if(pass>.5&&(world.y<.05||abs(tag-7.)<.1))discard;
   float d=distance(world,cameraPosition);
   vec3 n=normalize(N); if(dot(n,cameraPosition-world)<0.)n=-n;
   // World-space patterns stay attached to the mesh during glides.
   vec3 face=abs(n);
   vec2 st=face.y>.72?world.xz:(face.x>face.z?world.zy:world.xy);
   float fade=1.-smoothstep(.45,1.45,length(fwidth(st))*24.);
   float detail=grain(st*21.)*.043;
   float gloss=.018,exponent=10.;
   if(abs(tag-1.)<.1){
     float phase=st.y*73.+sin(st.x*4.+st.y*8.)*1.7;
     detail+=.051*sin(phase)+.025*sin(phase*2.13);
     gloss=.043;exponent=19.;
   }else if(abs(tag-4.)<.1||abs(tag-5.)<.1||abs(tag-15.)<.1){
     gloss=.29;exponent=47.;detail*=.23;
     if(tag>14.)detail+=.074*sin(st.x*40.);
   }else if(abs(tag-13.)<.1||abs(tag-14.)<.1||abs(tag-20.)<.1){
     vec2 tile=st*(tag<13.5?vec2(1.39):vec2(1.9,3.8));
     if(tag>13.5)tile.x+=.5*mod(floor(tile.y),2.);
     vec2 edge=abs(fract(tile)-.5);
     float aa=max(.006,length(fwidth(tile))*.44);
     detail-=.17*smoothstep(.482-aa,.482+aa,max(edge.x,edge.y));
     detail+=grain(tile)*.071;
     if(tag<13.5){gloss=.11;exponent=29.;}
   }else if(abs(tag-10.)<.1||abs(tag-9.)<.1||abs(tag-17.)<.1){
     detail+=grain(st*39.)*.094;
   }else if(abs(tag-3.)<.1||abs(tag-19.)<.1)detail+=grain(st*32.)*.15;
   vec3 V=normalize(cameraPosition-world);
   float diffuse=max(dot(n,sun),0.);
   float occ=shade(world,.00043+.0012*(1.-diffuse));
   float visibility=(1.-occ)*(1.-cloud*.85);
   float contact=1.-.145*(1.-abs(n.y))*(1.-smoothstep(0.,.42,world.y));
   float fill=.706+.091*n.y+.015*inside+.035*cloud;
   vec3 bounce=mix(vec3(1.03,.977,.933),vec3(.967,1.,1.065),n.y*.5+.5);
   vec3 key=vec3(1.06,1.,.908)*diffuse*(.45-.105*inside)*visibility;
   float sheen=pow(max(0.,dot(n,normalize(V+sun))),exponent)*gloss*visibility;
   vec3 albedo=mix(vec3(dot(base,vec3(.26,.63,.11))),base,1.105);
   vec3 rgb=(albedo*(bounce*fill+key)*(1.+detail*fade)*contact+sheen)*lightTint;
   if(abs(tag-5.)<.1)rgb=mix(rgb,mist,.08+.2*pow(1.-clamp(dot(V,n),0.,1.),3.));
   if(abs(tag-11.)<.1){if(texture2D(atlas,tex).a<.48)discard;rgb=base*lightTint;}
   if(abs(tag-7.)<.1){
     float rip=sin(world.z*19.+seconds*1.6+sin(world.x*4.))+sin(world.z*31.+world.x*2.-seconds);
     vec2 p=gl_FragCoord.xy/resolution;
     vec4 reflected=texture2D(reflection,vec2(p.x+.004*rip,p.y+.008*rip));
     vec3 surface=mix(mist,reflected.rgb,reflected.a*water);
     rgb=mix(rgb,surface,.34+.067*rip);
   }
   float fog=smoothstep(10.,60.-cloud*31.,d)*(.67+.21*cloud)*(1.-inside);
   gl_FragColor=vec4(mix(rgb,mist,fog),1.);
 }`;
 const vec=()=>new T.Vector3(),camera=T&&new T.PerspectiveCamera(60,9/16,.12,155);
 function stopLive(why){
  disabled=true;reason=why;mode='plates';
  for(const m of cache.values())dispose(m);cache.clear();
  depthTarget?.dispose();mirrorTarget?.dispose();depthMat?.dispose();lastShadow=null;
  if(renderer){renderer.dispose();renderer=null}
 }
 function init(){
  if(disabled||renderer)return;
  try{
   const cv=document.createElement('canvas');
   const gl=cv.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:choice!=='live'});
   if(!gl)return stopLive('WebGL2 unavailable');
   const ext=gl.getExtension('WEBGL_debug_renderer_info');
   if(choice!=='live'&&ext&&/swiftshader|software|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))){
    gl.getExtension('WEBGL_lose_context')?.loseContext();return stopLive('software GPU')
   }
   renderer=new T.WebGLRenderer({canvas:cv,context:gl,alpha:true,antialias:false});
   renderer.setClearColor(0,0);renderer.setPixelRatio(1);
   cv.addEventListener('webglcontextlost',e=>{e.preventDefault();stopLive('context lost')});
   renderer.debug.onShaderError=()=>{throw Error('Stage material failed')};
  }catch(e){stopLive(e.message)}
 }
 function dispose(m){
  m.geometry.dispose();const tex=m.material.uniforms.atlas.value;tex?.image?.close?.();tex?.dispose();m.material.dispose()
 }
 async function load(place){
  const url='./assets/environments/mesh/'+place;
  const response=await fetch(url+'.bin',{signal:AbortSignal.timeout(6000)});
  if(!response.ok)throw Error('Missing mesh '+place);
  const buf=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [n,count,solid]=new Uint32Array(buf,0,3);
  if(12+16*n+4*count!==buf.byteLength||!n)throw Error('Invalid mesh '+place);
  const dv=new DataView(buf),v=new Float32Array(12*n);
  for(let i=0;i<n;i++){
   const a=12+16*i,b=i*12;
   for(let k=0;k<3;k++){
    const sign=k===2?-1:1;
    v[b+k]=dv.getInt16(a+k*2,true)*sign/320;
    v[b+3+k]=dv.getInt8(a+6+k)*sign/126;
    v[b+6+k]=dv.getUint8(a+9+k)/255
   }
   const raw=dv.getUint32(a+12,true);
   v[b+9]=raw&255;v[b+10]=(raw>>>8&4095)/4095;v[b+11]=(raw>>>20)/4095
  }
  let tex=null;
  if(solid<count){
   const res=await fetch(url+'.png',{signal:AbortSignal.timeout(5000)});
   const bitmap=await createImageBitmap(await res.blob());
   tex=new T.Texture(bitmap);tex.flipY=false;tex.needsUpdate=true
  }
  const geo=new T.BufferGeometry(),attrs=new T.InterleavedBuffer(v,12);
  for(const [k,size,i] of [['position',3,0],['normal',3,3],['tint',3,6],['kind',1,9],['uv',2,10]])geo.setAttribute(k,new T.InterleavedBufferAttribute(attrs,size,i));
  geo.setIndex(new T.BufferAttribute(new Uint32Array(buf,12+16*n,count),1));
  const uniforms={shadeMap:{value:null},reflection:{value:null},lightSpace:{value:new T.Matrix4()},pass:{value:0},water:{value:0},resolution:{value:new T.Vector2()},atlas:{value:tex},seconds:{value:0},sun:{value:vec()},lightTint:{value:vec()},mist:{value:vec()},night:{value:0},inside:{value:0},cloud:{value:0}};
  const m=new T.Mesh(geo,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide}));
  m.frustumCulled=false;return m
 }
 function prepare(r){
  if(!eligible(r))return;
  init();if(!renderer)return;
  const id=r.place;
  if(cache.has(id)){const m=cache.get(id);cache.delete(id);cache.set(id,m);return}
  if(!pending.has(id)){
   const task=load(id).then(async m=>{
    if(!disabled&&renderer.extensions.has('KHR_parallel_shader_compile'))await renderer.compileAsync(m,camera);
    // Warm up once before playback. Avoid a slow synchronous transfer in the first spoken frame.
    if(!disabled&&choice!=='live'&&!liveFrames&&!playing&&!exportQuality){
     renderer.setSize(360,640,false);
     view(r,CINEMA.compose({zoom:1,pos:0,dip:0},r,r.start,r.layout),r.start,r.layout);
     const canvas=document.createElement('canvas');canvas.width=360;canvas.height=640;
     const ctx=canvas.getContext('2d');
     renderer.render(m,camera);ctx.drawImage(renderer.domElement,0,0);
     const before=performance.now();renderer.render(m,camera);ctx.drawImage(renderer.domElement,0,0);
     if(performance.now()-before>19)stopLive('slow GPU warm-up')
    }
    if(disabled){dispose(m);return}
    if(cache.size>=2){
     const [key,old]=[...cache].find(([k])=>k!==shots[idx]?.place);
     dispose(old);cache.delete(key)
    }
    cache.set(id,m)
   }).catch(e=>stopLive(e.message)).finally(()=>pending.delete(id));
   pending.set(id,task)
  }
  return pending.get(id)
 }
 function point(x,y){
  const d=2304/Math.max(125,y-335);return new T.Vector3((x-270)*d/640,0,-d)
 }
 function view(r,q,t,poses){
  const id=r.camera,u=CINEMA.glide((t-r.start)/r.seconds),sweep=u*2-1;
  const a=CINEMA.target(r,poses),k=a?.k||1,base=point(a?.x??270,a?.y??716);
  const yaw=q.orbit||0;
  const elev=q.lift||0;
  const d=-base.z,travel=q.travel||0;
  const focus=base.clone();focus.y=1.36*k*d/6;
  const radius=Math.max(2.8,d-travel);
  const pitch0=Math.atan2(3.6-focus.y,d);
  const pitch=pitch0+elev;
  const dist=radius/Math.cos(pitch0);
  camera.position.copy(focus).addScaledVector(new T.Vector3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)),dist);
  camera.position.y=Math.max(.6,camera.position.y);
  const offset=Math.atan2(focus.y-camera.position.y,Math.hypot(camera.position.x-focus.x,camera.position.z-focus.z));
  const f=640*q.zoom*radius/d;
  const cx=270+((a?.x??270)-270+q.pos)*q.zoom,cy=472+((a?.y??716)-472-145*k)*q.zoom+q.dip;
  camera.rotation.set(offset,yaw,0,'YXZ');camera.fov=Math.atan(480/f)*360/PI;
  camera.setViewOffset(540,960,270-cx,480-cy,540,960);camera.updateMatrixWorld();
  const projected=poses.map(v=>{
   const foot=point(v.x,v.y),depth=-foot.z,coord=foot.clone().project(camera);
   const scale=depth*f/640/Math.max(1,-foot.applyMatrix4(camera.matrixWorldInverse).z);
   let angle=(v.angle??0)-yaw*180/PI;
   if(id==='side_profile'||id==='side_tracking')angle=(v.angle??(v.left?-90:90))<0?-90:90;
   if(id==='front_tracking')angle=0;if(id==='rear_tracking')angle=180;
   if(id==='over_shoulder'&&a!==v)angle=v.x<a.x?142:-142;
   return {...v,x:270+coord.x*270/q.zoom-q.pos,y:472+(8-coord.y*480-q.dip)/q.zoom,k:v.k*scale/q.zoom,angle}
  });
  return {sky:{eye:camera.position.toArray(),pitch:offset,yaw:-yaw,focal:f,cy,cx},projected}
 }
 const roomLight=T&&new T.Vector3(1.08,1.01,.91);
 let depthTarget,mirrorTarget,lamp,depthMat,lastShadow;
 const waterways=new Set(['lake','coast','beach','waterfall','fishing_dock','riverside']);
 function passes(r,m,l,w,h){
  const u=m.material.uniforms;
  if(!depthTarget){
   depthTarget=new T.WebGLRenderTarget(768,768);
   depthTarget.depthTexture=new T.DepthTexture(768,768);
   lamp=new T.OrthographicCamera(-14,14,14,-14,.1,95);
   depthMat=new T.MeshDepthMaterial({side:T.DoubleSide});
   mirrorTarget=new T.WebGLRenderTarget(270,480)
  }
  if(lastShadow?.mesh!==m||lastShadow.key!==r.bgKey){
   lamp.position.copy(u.sun.value).multiplyScalar(39).add(new T.Vector3(0,1,-11));
   lamp.lookAt(0,1,-11);lamp.updateMatrixWorld();
   u.lightSpace.value.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse);
   renderer.setRenderTarget(depthTarget);const saved=m.material;
   try{m.material=depthMat;renderer.render(m,lamp)}finally{m.material=saved;renderer.setRenderTarget(null)}
   lastShadow={mesh:m,key:r.bgKey}
  }
  u.shadeMap.value=depthTarget.depthTexture;u.resolution.value.set(w,h);
  u.water.value=0;u.reflection.value=null;
  if(waterways.has(r.place)){
   u.pass.value=1;m.scale.y=-1;
   // Reflect world geometry through y=0. Drop the floor, water and shoreline from this pass.
   renderer.setRenderTarget(mirrorTarget);
   try{renderer.render(m,camera)}finally{renderer.setRenderTarget(null);m.scale.y=1;u.pass.value=0}
   u.reflection.value=mirrorTarget.texture;u.water.value=1
  }
 }
 function frame(r,q,t,poses,l,indoor){
  mode='plates';
  if(!playing||heldShot!==r)heldShot=null;
  if(!eligible(r)||heldShot)return;
  if(!renderer||!cache.has(r.place)){
   // Do not change the projection partway through playback on a slow connection.
   if(playing&&!exportQuality)heldShot=r;
   return
  }
  try{
   const start=performance.now(),m=cache.get(r.place),U=m.material.uniforms;
   const v=view(r,q,t,poses);
   U.seconds.value=t;U.mist.value.fromArray(skyRGB(l.horizon));U.cloud.value=l.blend;
   if(indoor)U.sun.value.set(-.62,.69,.67).normalize();
   else U.sun.value.set(l.side*.232,.218+.265*l.elev,-1).normalize();
   U.lightTint.value.fromArray(l.night?[.43,.52,.76]:r.light==='afternoon'?[1.12,.91,.75]:r.light==='evening'?[.97,.78,.75]:r.light==='dawn'?[.96,.81,.81]:[1.03,1.02,.99]).multiplyScalar(1-l.blend*.16);
   if(indoor){
    U.lightTint.value.lerp(roomLight,l.night?.66:.48);
    U.cloud.value*=.38
   }
   U.inside.value=+!!indoor;U.night.value=+l.night;
   const scale=exportQuality?1:Math.min(.5,renderScale);
   const w=Math.round(1080*scale),h=Math.round(1920*scale);
   if(renderer.domElement.width!==w||renderer.domElement.height!==h)renderer.setSize(w,h,false);
   passes(r,m,l,w,h);renderer.render(m,camera);liveFrames++;mode='live';
   return {...v,image:renderer.domElement,start}
  }catch(e){stopLive(e.message)}
 }
 function prefetch(r,next){
  if(!eligible(r)&&!eligible(next))return;
  if(eligible(r)){
   const task=prepare(r);
   task?.then(()=>{
    if(!disabled&&!recording&&!playing&&!exportQuality&&shots[idx]===r&&cache.has(r.place))paintFrame(t)
   })
  }
  if(eligible(next)&&next.place!==r?.place)prepare(next)
 }
 function fallback(r,q,poses){
  if(r.actorLens||!active.has(r.camera))return poses;
  return poses.map(v=>{
   const a=v.angle??(v.left?-90:90),id=r.camera;
   const angle=id==='rear_tracking'?180:id==='front_tracking'?0:
    id==='side_profile'||id==='side_tracking'?(a<0?-90:90):
    id==='over_shoulder'&&v!==CINEMA.target(r,poses)?(v.x<270?142:-142):(v.angle??0)-(q.orbit||0)*180/PI;
   return {...v,angle}
  })
 }
 function sample(v){
  lastCost=performance.now()-v.start;
  if(exportQuality||choice==='live'||liveFrames<=1)return;
  slow=lastCost>24?slow+1:Math.max(0,slow-1);
  if(slow>=3||lastCost>125)stopLive('frame budget')
 }
 return {frame,prepare,prefetch,fallback,eligible,sample,view,stopLive,stats:()=>({mode,reason,liveFrames,lastCost,assets:cache.size,pending:pending.size})}
})();
