// Phase 1 R2: real depth-buffered WebGL rasterization of existing world geometry.
// Static plates are cached by the compositor; vector actors and final Canvas export stay intact.
const REAL_WORLD=(()=>{
 const W=1740,H=1920,S=870,V=960,F=640,Y=3.6,HORIZON=335;
 let cv,gl,lit,shadow,buf,atlas,tex,fbo,depthTex,rb,reflectionFbo,reflectionTex,reflectionDepth,mode='canvas',reason='',ready=false,failed=false;
 const rgb=h=>/^#[0-9a-f]{6}$/i.test(h)?h.slice(1).match(/../g).map(x=>parseInt(x,16)/255):[.5,.5,.5];
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)};
 const VERT=`attribute vec3 aP,aN,aC;attribute float aM;attribute vec2 aUV;
 uniform float uMirror;uniform vec3 uL,uRight,uUp;varying vec3 p,n,col;varying float mat;varying vec2 uv;varying vec3 sh;
 void main(){p=aP;n=aN;col=aC;mat=aM;uv=aUV;
 vec3 q=p-vec3(0.,2.,12.);sh=vec3(dot(q,uRight)/13.,dot(q,uUp)/13.,-dot(q,uL)/23.)*.5+.5;
 float z=p.z;float y=mix(p.y,-p.y,uMirror);gl_Position=vec4(640.*p.x/435.,(145.*z-640.*(3.6-y))/480.,1.051282*z-4.102564,z);}`;
 const DEPTHV=`attribute vec3 aP;uniform vec3 uL,uRight,uUp;void main(){vec3 q=aP-vec3(0.,2.,12.);gl_Position=vec4(dot(q,uRight)/13.,dot(q,uUp)/13.,-dot(q,uL)/23.,1.);}`;
 const DEPTHF=`precision highp float;void main(){float d=gl_FragCoord.z;vec2 v=fract(d*vec2(1.,255.));v.x-=v.y/255.;gl_FragColor=vec4(v,0.,1.);}`;
 const FRAG=`precision highp float;varying vec3 p,n,col;varying float mat;varying vec2 uv;varying vec3 sh;
 uniform vec3 uL,uSky,uHorizon,uSun;uniform float uNight,uCloud,uInside,uTime,uWet,uMirror,uHasReflection;uniform vec2 uResolution;uniform sampler2D uShadow,uAtlas,uReflection;
 const float PI=3.14159265;
 float hash(vec3 v){return fract(sin(dot(v,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 v){vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fb(vec3 v){return noise(v)*.58+noise(v*2.07)*.26+noise(v*4.23)*.11+noise(v*8.19)*.05;}
 float mortar(vec2 q){vec2 f=fract(q);return smoothstep(.012,.042,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));}
 float grain(vec3 v,float m){
  if(m==1.){float g=fb(v*vec3(8.,1.2,8.));return .52+.10*sin((v.x+v.z)*28.+g*7.)+.28*g;}
  if(m==2.){float fine=fb(v*31.);return .58*fb(v*2.7)+.42*fine;}
  if(m==3.)return .58*fb(v*5.2)+.42*smoothstep(.26,.7,fb(v*vec3(22.,32.,24.)));
  if(m==20.){vec2 tile=v.xz*vec2(1.7,1.16);tile.x+=.5*mod(floor(tile.y),2.);return .36*fb(v*3.)+.22*fb(v*39.)+.28*mortar(tile)+.14*hash(vec3(floor(tile),1.));}
  if(m==4.)return .65*fb(v*vec3(21.,1.8,19.))+.35*sin((v.x+v.z)*85.);
  if(m==6.)return .75*fb(v*14.)+.25*sin(v.y*92.);
  if(m==8.)return fb(v*12.)*.5+.25*sin(v.x*95.)*sin(v.y*95.+v.z*95.)+.25;
  if(m==9.)return .58*fb(v*4.)+.42*fb(v*54.);
  if(m==10.)return .70*fb(v*45.)+.30*fb(v*5.);
  if(m==13.)return .47*fb(v*4.)+.33*fb(v*52.)+.20*mortar(v.xz*1.38);
  if(m==14.){vec2 q=vec2(v.x+v.z,v.y)*vec2(2.9,5.6);q.x+=.5*mod(floor(q.y),2.);return .65*fb(v*12.)+.35*mortar(q);}
  if(m==15.)return .5+.30*sin((v.x+v.z)*59.)+.2*fb(v*20.);
  if(m==16.)return .45*fb(v*3.)+.55*fb(v*24.);
  if(m==17.)return .55*fb(v*2.)+.45*fb(v*43.);
  if(m==19.)return .47*fb(v*4.)+.40*fb(v*64.)+.13*fb(v*110.);
  if(m==18.)return .65*fb(v*2.3)+.35*fb(v*20.);
  return fb(v*16.);
 }
 vec3 linearize(vec3 x){return pow(max(x,vec3(0.)),vec3(2.2));}
 vec3 env(vec3 d){float h=max(d.y,0.);vec3 a=mix(linearize(uHorizon),linearize(uSky),smoothstep(0.,.85,h));float sun=pow(max(dot(d,uL),0.),64.);return a*(.42+.7*(1.-uNight))+linearize(uSun)*sun*4.5*(1.-uCloud)*(1.-uNight*.78);}
 float shadowAt(vec3 N){if(sh.x<.004||sh.x>.996||sh.y<.004||sh.y>.996||sh.z<0.||sh.z>1.)return 1.;float f=0.;float bias=.0011+.0013*(1.-max(dot(N,uL),0.));float spread=mix(.0033,.006,uCloud);
 // Rotated taps diffuse the visible grid of the depth texture.
 float angle=6.283185*hash(vec3(floor(gl_FragCoord.xy),.65));
 for(int i=0;i<20;i++){float t=angle+float(i)*2.399963;
  vec2 xy=vec2(cos(t),sin(t))*sqrt((float(i)+.5)/20.)*spread;
  vec2 d=texture2D(uShadow,sh.xy+xy).rg;
  f+=step(sh.z-bias,d.x+d.y/255.);}
 return f/20.;}
 float geometry(float nv,float k){return nv/(nv*(1.-k)+k);}
 vec3 toneMap(vec3 x){x=max(x,vec3(0.));return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){float m=floor(mat+.5);if(uMirror>.5&&(p.y<.025||m==7.||m==9.||m==10.||m==13.||m==17.||m==18.||m==19.))discard;
 if(m==11.){vec4 t=texture2D(uAtlas,uv);if(t.a<.45)discard;gl_FragColor=vec4(col,t.a);return;}
 vec3 N=normalize(n);vec3 eye=vec3(0.,mix(3.6,-3.6,uMirror),0.);vec3 V=normalize(eye-p);if(dot(N,V)<0.)N=-N;
 float detail=fb(p*3.3),g=mix(grain(p,m),detail,smoothstep(14.,46.,p.z));float rough=.76,bump=.12,variation=.22,metal=0.;
 if(m==1.){variation=.28;bump=.080;rough=.57;}if(m==2.){variation=.26;bump=.075;rough=.92;}if(m==3.){variation=.52;bump=.18;rough=.78;}if(m==20.){variation=.34;bump=.065;rough=.88;}if(m==4.){variation=.14;bump=.025;rough=.28;metal=.75;}if(m==5.){variation=.06;bump=.012;rough=.12;metal=.12;}if(m==6.){variation=.25;bump=.08;rough=.30;}if(m==8.){variation=.22;bump=.11;rough=.93;}if(m==9.||m==10.){variation=.30;bump=.075;rough=.91;}if(m==12.){variation=.04;bump=0.;rough=.88;}
 if(m==13.){rough=.48;variation=.24;bump=.045;}if(m==14.){rough=.88;variation=.22;bump=.055;}if(m==15.){rough=.34;metal=.48;variation=.25;bump=.095;}if(m==16.){rough=.90;variation=.46;bump=.13;}if(m==17.||m==18.){rough=.90;variation=.32;bump=.095;}if(m==19.){rough=.92;variation=.34;bump=.05;}
 if(m==7.){rough=.09;g=.5;bump=0.;}
 vec3 T=normalize(abs(N.y)>.92?cross(N,vec3(1.,0.,0.)):cross(N,vec3(0.,1.,0.)));vec3 B=cross(N,T);
 float ga=grain(p+T*.026,m)-grain(p,m),gb=grain(p+B*.026,m)-grain(p,m);bump*=1.-smoothstep(16.,36.,p.z);N=normalize(N-T*ga*bump*5.-B*gb*bump*5.);
 float waterNoise=fb(p*vec3(2.8,.2,4.1)+vec3(uTime*.07,0.,uTime*.09));float wave=waterNoise-.50;
 if(m==7.)N=normalize(N+vec3(wave*.15,0.,(fb(p*vec3(5.1,.2,2.7)+vec3(9.1,0.,uTime*.05))-.50)*.17));
 float wet=(m==9.||m==10.||m==13.)?uWet* smoothstep(.40,.70,fb(p*.95)):0.;rough=mix(rough,.26,wet);N=normalize(mix(N,normalize(n),wet*.84));
 vec3 base=linearize(col)*max(.25,1.+(g-.50)*variation*2.+(detail-.5)*.25);
 base*=mix(1.,.62,wet);float nl=max(dot(N,uL),0.),nv=max(dot(N,V),.025),hemi=.5+.5*N.y;
 float shad=shadowAt(N);float ao=mix(.72,1.,smoothstep(0.,.45,p.y));float occ=mix(.82,1.,shad);
 vec3 H=normalize(uL+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
 float a2=pow(max(.09,rough),4.),den=nh*nh*(a2-1.)+1.;float D=a2/(PI*den*den+.0001);float k=pow(rough+1.,2.)/8.;
 vec3 F0=mix(vec3(.04),base,metal);vec3 fres=F0+(1.-F0)*pow(1.-vh,5.);float G=geometry(nv,k)*geometry(nl,k);
 vec3 spec=D*G*fres/max(4.*nv*nl,.025);vec3 diffuse=(1.-fres)*(1.-metal)*base/PI;
 vec3 skyFill=mix(vec3(.25,.21,.16),env(vec3(0.,1.,0.))*.55+vec3(.29,.30,.33),hemi);
 skyFill*=mix(1.,.59,uNight);if(uInside>.5)skyFill+=vec3(.18,.14,.095);
 vec3 sunlight=linearize(uSun)*(3.8*(1.-uCloud*.77)*(1.-uNight*.82))*mix(1.,.71,uInside);
 vec3 R=reflect(-V,N);float grazing=pow(1.-nv,5.);
 vec3 light=base*skyFill*ao*occ+(diffuse+spec)*sunlight*nl*mix(.12,1.,shad)+env(R)*mix(.06,.45,1.-rough)*(F0+(1.-F0)*grazing);
 if(m==3.)light+=base*.22*max(dot(-N,uL),0.)*(1.-uCloud);if(m==5.)light=mix(light,env(R)*.72+base*.33,.35+.37*grazing);
 if(m==7.||wet>.025){vec2 suv=gl_FragCoord.xy/max(uResolution,vec2(1.));vec2 delta=m==7.?vec2(wave*.018,(fb(p*5.4)-.5)*.015):vec2(noise(p*14.)-.5)*.006;vec4 refl=texture2D(uReflection,clamp(suv+delta,0.,1.));vec3 reflected=mix(env(R),linearize(refl.rgb),refl.a*uHasReflection*(1.-uMirror));float f=m==7.?(.16+.73*grazing):wet*(.12+.44*grazing);
  if(m==7.){vec3 waterBody=mix(base*1.85,vec3(.022,.095,.12),.38);light=waterBody*(.72+.34*nl)*(1.-uNight*.45)+min(spec,vec3(.14))*sunlight*.23;reflected=min(reflected,vec3(.72,.84,.93));}
  light=mix(light,reflected,f);if(m==7.)light+=vec3(.045,.07,.065)*smoothstep(.61,.80,waterNoise);}
 if(m==12.)light=base*(.66+nl*.34);
 float fog=clamp(1.-exp(-max(0.,p.z-13.)*(.010+uCloud*.028)),0.,.82)*(1.-uInside*.92);
 light=mix(light,linearize(uHorizon)*(.85-uNight*.35),fog);
 light=pow(toneMap(light*mix(1.03,mix(.54,.75,uInside),uNight)),vec3(1./2.2));gl_FragColor=vec4(light,1.);}

 `;
 function program(v,f){const comp=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};let p=gl.createProgram();gl.attachShader(p,comp(gl.VERTEX_SHADER,v));gl.attachShader(p,comp(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 function init(){if(failed||ready)return ready;try{cv=document.createElement('canvas');cv.width=Math.round(W*renderScale);cv.height=Math.round(H*renderScale);gl=cv.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false,depth:true});if(!gl?.createShader)throw Error('WebGL unavailable');lit=program(VERT,FRAG);shadow=program(DEPTHV,DEPTHF);buf=gl.createBuffer();atlas=document.createElement('canvas');atlas.width=1024;atlas.height=1024;tex=gl.createTexture();depthTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,depthTex,0);rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('shadow framebuffer incomplete');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 reflectionTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,reflectionTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,870,960,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 reflectionFbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,reflectionFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,reflectionTex,0);reflectionDepth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,reflectionDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,870,960);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,reflectionDepth);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('reflection framebuffer incomplete');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 cv.addEventListener?.('webglcontextlost',e=>{e.preventDefault();ready=false;failed=true;reason='WebGL context lost'});ready=true;return true}catch(e){failed=true;reason=String(e);return false}}
 function material(tag,c){let [r,g,b]=rgb(c);if(/water-surface/.test(tag))return 7;if(/tile-floor/.test(tag))return 13;if(/masonry|brick/.test(tag))return 14;if(/timber/.test(tag))return 1;if(/metal-roof|corrugated/.test(tag))return 15;if(/rock|stone|cliff/.test(tag))return 16;if(/sand/.test(tag))return 17;if(/meadow|earth|terrain/.test(tag))return 18;if(/road-surface/.test(tag))return 10;if(/ground-surface/.test(tag))return 9;if(/leaf|foliage|grass/.test(tag)||(/plant|tree/.test(tag)&&g>r*1.03&&g>b*1.08))return 3;if(/glass|window/.test(tag)&&b>r*1.05&&g>r*1.04)return 5;if(/pot|flask|cup|plate/.test(tag))return 6;if(/metal|microscope|computer|vehicle|pole|telescope|fan/.test(tag))return 4;if(/rug|curtain|laundry|sofa|pillow/.test(tag))return 8;if(/bench|desk|table|chair|shelf|crate|wood|fence|cabinet|trunk/.test(tag))return 1;if(/building|house|wall|floor|monument/.test(tag))return r>g*1.24&&g>b*1.14?1:2;return 0}
 function meshData(faces,atlasSurface=atlas){const yes=[],no=[],labels=[];let a=yes;const texts=[],ctx=atlasSurface.getContext('2d');ctx.clearRect(0,0,1024,1024);let row=0;
 const emit=(p,n,col,m,uv=[0,0])=>a.push(...p,...n,...col,m,...uv);
 function tri(p,n,col,m,uv){a=m===11?labels:[7,9,10,12,13,17,18,19,20].includes(m)?no:yes;for(let k=0;k<3;k++)emit(p[k],Array.isArray(n[0])?n[k]:n,col,m,uv?.[k])}
 for(const q of faces){if(q.kind==='face'&&q.world){let p=q.world,n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));if(Math.hypot(...n)<.1)continue;let col=rgb(q.base||q.col),m=q.material??material(q.tag||'',q.base||q.col);for(let j=1;j<p.length-1;j++)tri([p[0],p[j],p[j+1]],q.normals?[q.normals[0],q.normals[j],q.normals[j+1]]:n,col,m)}
 else if(q.kind==='line'&&q.world){const [p,b]=q.world;let dx=q.points[2]-q.points[0],dy=q.points[3]-q.points[1],d=Math.hypot(dx,dy)||1;let ux=-dy/d*q.w*.5,uy=dx/d*q.w*.5;let offset=(x,k)=>[x[0]+ux*x[2]/F*k,x[1]-uy*x[2]/F*k,x[2]-.012];let Q=[offset(p,-1),offset(p,1),offset(b,1),offset(b,-1)];let col=rgb(q.col);tri([Q[0],Q[1],Q[2]],[0,0,-1],col,12);tri([Q[0],Q[2],Q[3]],[0,0,-1],col,12)}
 else if(q.kind==='text'&&q.world&&row<30){let y=row*34;ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(q.str,512,y+17,1000);let width=Math.min(1000,ctx.measureText(q.str).width+8),ratio=width/27,ww=Math.min(q.w,q.h*ratio),hh=q.h*34/27;let [x,py,z]=q.world;let dx=ww*z/F/2,dy=hh*z/F;let Q=[[x-dx,py+dy*.82,z-.017],[x+dx,py+dy*.82,z-.017],[x+dx,py-dy*.18,z-.017],[x-dx,py-dy*.18,z-.017]],u0=(512-width/2)/1024,u1=(512+width/2)/1024,v0=y/1024,v1=(y+34)/1024;let uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],color=rgb(q.col);texts.push({Q,uv,color});row++}}
 const casters=yes.length/12,solid=(yes.length+no.length)/12;for(const {Q,uv,color} of texts){tri([Q[0],Q[1],Q[2]],[0,0,-1],color,11,[uv[0],uv[1],uv[2]]);tri([Q[0],Q[2],Q[3]],[0,0,-1],color,11,[uv[0],uv[2],uv[3]])}const data=new Float32Array(yes.length+no.length+labels.length);data.set(yes);data.set(no,yes.length);data.set(labels,yes.length+no.length);return {data,solid,casters,count:data.length/12}}
 function render(faces,look,indoor=false,time=0){if(typeof LIVE_GPU_ENABLED!=='undefined'&&!LIVE_GPU_ENABLED)return false;if(!faces.length)return false;if(!init())return false;try{const rw=Math.round(W*renderScale),rh=Math.round(H*renderScale);if(cv.width!==rw||cv.height!==rh){cv.width=rw;cv.height=rh}const m=meshData(faces);if(!m.solid)return false;let hasReflection=faces.some(q=>q.material===7&&q.world?.every(v=>Math.abs(v[1])<.04))||(['rain','storm'].includes(look.weather)&&!indoor&&faces.some(q=>q.material===10));let l=unit(indoor?[look.side*.62,Math.max(.27,look.elev),-.67]:[look.side*.32,look.elev*1.25,.85]),right=unit(cross([0,1,0],l)),up=unit(cross(l,right));
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STREAM_DRAW);const vec=(p,n,v)=>gl.uniform3fv(gl.getUniformLocation(p,n),v),num=(p,n,v)=>gl.uniform1f(gl.getUniformLocation(p,n),v);const attrs=(p,n,size,off)=>{let a=gl.getAttribLocation(p,n);if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,48,off*4)}};const light=p=>{vec(p,'uL',l);vec(p,'uRight',right);vec(p,'uUp',up)};
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,1024,1024);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(shadow);light(shadow);attrs(shadow,'aP',3,0);gl.drawArrays(gl.TRIANGLES,0,m.casters);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,rw,rh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(lit);light(lit);attrs(lit,'aP',3,0);attrs(lit,'aN',3,3);attrs(lit,'aC',3,6);attrs(lit,'aM',1,9);attrs(lit,'aUV',2,10);vec(lit,'uSky',rgb(look.top));vec(lit,'uHorizon',rgb(look.horizon));vec(lit,'uSun',rgb(look.sun));num(lit,'uNight',+look.night);num(lit,'uCloud',look.blend);num(lit,'uInside',+indoor);num(lit,'uTime',time);num(lit,'uWet',['rain','storm'].includes(look.weather)&&!indoor?Math.min(1,look.blend*1.65):0);num(lit,'uMirror',0);num(lit,'uHasReflection',+hasReflection);gl.uniform2f(gl.getUniformLocation(lit,'uResolution'),rw,rh);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.uniform1i(gl.getUniformLocation(lit,'uShadow'),0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(lit,'uAtlas'),1);
 gl.activeTexture(gl.TEXTURE2);gl.uniform1i(gl.getUniformLocation(lit,'uReflection'),2);
 // Render reflected world vertices once at half resolution. The water plane is y=0.
 // Reflection pass samples atlas instead of its own target to avoid framebuffer feedback.
 gl.bindTexture(gl.TEXTURE_2D,tex);
 if(hasReflection){gl.bindFramebuffer(gl.FRAMEBUFFER,reflectionFbo);gl.viewport(0,0,870,960);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);num(lit,'uMirror',1);num(lit,'uHasReflection',0);gl.uniform2f(gl.getUniformLocation(lit,'uResolution'),870,960);gl.drawArrays(gl.TRIANGLES,0,m.solid);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,rw,rh);num(lit,'uMirror',0);num(lit,'uHasReflection',1);gl.uniform2f(gl.getUniformLocation(lit,'uResolution'),rw,rh);}
 gl.bindTexture(gl.TEXTURE_2D,reflectionTex);gl.drawArrays(gl.TRIANGLES,0,m.solid);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,m.solid,m.count-m.solid);
 if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL rendering error');c.drawImage(cv,-165,0,870,960);mode='webgl';return true
 }catch(e){reason=String(e);failed=true;ready=false;mode='canvas';return false}}
 return {render,mode:()=>mode,reason:()=>reason,material,packGeometry:meshData};
})();
