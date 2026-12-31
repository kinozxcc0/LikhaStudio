// Phase 1 R2: real depth-buffered WebGL rasterization of existing world geometry.
// Static plates are cached by the compositor; vector actors and final Canvas export stay intact.
const REAL_WORLD=(()=>{
 const W=1740,H=1920,S=870,V=960,F=640,Y=3.6,HORIZON=335;
 let cv,gl,lit,shadow,buf,atlas,tex,fbo,depthTex,rb,mode='canvas',reason='',ready=false,failed=false;
 const rgb=h=>/^#[0-9a-f]{6}$/i.test(h)?h.slice(1).match(/../g).map(x=>parseInt(x,16)/255):[.5,.5,.5];
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)};
 const VERT=`attribute vec3 aP,aN,aC;attribute float aM;attribute vec2 aUV;
 uniform vec3 uL,uRight,uUp;varying vec3 p,n,col;varying float mat;varying vec2 uv;varying vec3 sh;
 void main(){p=aP;n=aN;col=aC;mat=aM;uv=aUV;
 vec3 q=p-vec3(0.,2.,12.);sh=vec3(dot(q,uRight)/13.,dot(q,uUp)/13.,-dot(q,uL)/23.)*.5+.5;
 float z=p.z;gl_Position=vec4(640.*p.x/435.,(145.*z-640.*(3.6-p.y))/480.,1.051282*z-4.102564,z);}`;
 const DEPTHV=`attribute vec3 aP;uniform vec3 uL,uRight,uUp;void main(){vec3 q=aP-vec3(0.,2.,12.);gl_Position=vec4(dot(q,uRight)/13.,dot(q,uUp)/13.,-dot(q,uL)/23.,1.);}`;
 const DEPTHF=`precision highp float;void main(){float d=gl_FragCoord.z;vec2 v=fract(d*vec2(1.,255.));v.x-=v.y/255.;gl_FragColor=vec4(v,0.,1.);}`;
 const FRAG=`precision highp float;varying vec3 p,n,col;varying float mat;varying vec2 uv;varying vec3 sh;
 uniform vec3 uL,uSky,uHorizon,uSun;uniform float uNight,uCloud,uInside,uTime;uniform sampler2D uShadow,uAtlas;
 float hash(vec3 v){return fract(sin(dot(v,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 v){vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fb(vec3 v){return noise(v)*.59+noise(v*2.08)*.27+noise(v*4.13)*.14;}
 float grain(vec3 v,float m){if(m<1.5&&m>.5)return fb(v*vec3(7.,.85,12.))+.19*sin(v.x*58.+fb(v*3.)*9.);if(m>2.5&&m<3.5)return fb(v*25.);if(m>3.5&&m<4.5)return fb(v*vec3(22.,2.,22.));return fb(v*15.);}
 vec3 env(vec3 d){float h=max(d.y,0.);vec3 a=mix(pow(uHorizon,vec3(2.2)),pow(uSky,vec3(2.2)),smoothstep(0.,.8,h));float b=pow(max(dot(d,uL),0.),96.);return a*(.42+.55*(1.-uNight))+pow(uSun,vec3(2.2))*b*3.*(1.-uCloud);}
 float shadowAt(vec3 N){if(sh.x<0.002||sh.x>.998||sh.y<.002||sh.y>.998||sh.z<0.||sh.z>1.)return 1.;float f=0.;float bias=.0014+.0018*(1.-max(dot(N,uL),0.));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 d=texture2D(uShadow,sh.xy+vec2(float(i),float(j))*.0018).rg;float z=d.x+d.y/255.;f+=step(sh.z-bias,z);}return mix(.40,1.,f/9.);}
 void main(){float m=floor(mat+.5);if(m==11.){vec4 t=texture2D(uAtlas,uv);if(t.a<.45)discard;gl_FragColor=vec4(col,t.a);return;}
 vec3 N=normalize(n);vec3 view=normalize(vec3(0.,3.6,0.)-p);if(dot(N,view)<0.)N=-N;
 float g=grain(p,m);float detail=fb(p*3.3);float rough=.72;float bump=.10;float variation=.12;
 if(m==1.){variation=.27;bump=.065;rough=.68;}if(m==2.){variation=.28;bump=.075;rough=.91;}if(m==3.){variation=.18;bump=.065;rough=.68;}if(m==4.){variation=.14;bump=.045;rough=.25;}if(m==5.){variation=.09;bump=.025;rough=.16;}if(m==6.){variation=.14;bump=.045;rough=.28;}if(m==8.){variation=.24;bump=.10;rough=.86;}if(m==9.||m==10.){variation=.27;bump=.075;rough=.96;}if(m==12.){variation=.06;bump=0.;}
 if(m==7.){rough=.11;g=.5+.5*sin(p.x*19.+p.z*13.+uTime*1.2);bump=.13;}
 vec3 T=normalize(abs(N.y)>.92?cross(N,vec3(1.,0.,0.)):cross(N,vec3(0.,1.,0.)));vec3 B=cross(N,T);float ga=grain(p+T*.025,m)-g,gb=grain(p+B*.025,m)-g;bump*=1.-smoothstep(14.,29.,p.z);N=normalize(N-T*ga*bump*4.-B*gb*bump*4.);
 if(m==7.)N=normalize(N+vec3(sin(p.z*19.+uTime)*.12,0.,cos(p.x*17.-uTime)*.12));
 vec3 base=pow(col,vec3(2.2))*(1.+(g-.50)*variation+(detail-.5)*.12);
 float nl=max(dot(N,uL),0.),hemi=.5+.5*N.y;float shad=shadowAt(N);float ao=mix(.68,1.,smoothstep(0.,.65,p.y));float indoor=mix(1.,.67,uInside);
 vec3 sky=mix(vec3(.19,.16,.13),env(vec3(0.,1.,0.))*.82+vec3(.47),hemi);
 vec3 direct=pow(uSun,vec3(2.2))*(1.15*(1.-uCloud*.78)*(1.-uNight*.75))*nl*shad*indoor;
 vec3 R=reflect(-view,N);float fres=pow(1.-max(dot(N,view),0.),5.);float gloss=mix(8.,110.,1.-rough);
 float spec=pow(max(dot(normalize(uL+view),N),0.),gloss)*(.07+.23*(1.-rough))*shad;
 vec3 light=base*(sky*ao+direct)+env(R)*(.03+.15*(1.-rough))*(.38+.62*fres)+vec3(spec);
 if(m==3.)light+=base*.10*max(dot(-N,uL),0.);if(m==5.)light=mix(light,env(R)*.85+base*.32,.40+.38*fres);
 if(m==7.)light=mix(light*.50,env(R)*1.05,.30+.65*fres);
 if(m==12.)light=base*(.80+nl*.32);
 float fog=clamp((p.z-12.)*.013+uCloud*max(0.,p.z-6.)*.018,0.,.52)*(1.-uInside*.86);
 light=mix(light,pow(uHorizon,vec3(2.2))*.75,fog);
 light*=mix(1.,.73,uNight);light=light/(1.+light*.34);light=pow(max(light,vec3(0.)),vec3(1./2.2));gl_FragColor=vec4(light,1.);}
 `;
 function program(v,f){const comp=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};let p=gl.createProgram();gl.attachShader(p,comp(gl.VERTEX_SHADER,v));gl.attachShader(p,comp(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 function init(){if(failed||ready)return ready;try{cv=document.createElement('canvas');cv.width=W;cv.height=H;gl=cv.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false,depth:true});if(!gl?.createShader)throw Error('WebGL unavailable');lit=program(VERT,FRAG);shadow=program(DEPTHV,DEPTHF);buf=gl.createBuffer();atlas=document.createElement('canvas');atlas.width=1024;atlas.height=1024;tex=gl.createTexture();depthTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,depthTex,0);rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('shadow framebuffer incomplete');gl.bindFramebuffer(gl.FRAMEBUFFER,null);cv.addEventListener?.('webglcontextlost',e=>{e.preventDefault();ready=false;failed=true;reason='WebGL context lost'});ready=true;return true}catch(e){failed=true;reason=String(e);return false}}
 function material(tag,c){let [r,g,b]=rgb(c);if(/water-surface/.test(tag))return 7;if(/road-surface/.test(tag))return 10;if(/ground-surface/.test(tag))return 9;if(/leaf|foliage|grass/.test(tag)||(/plant|tree/.test(tag)&&g>r*1.03&&g>b*1.08))return 3;if(/glass|window/.test(tag)&&b>r*1.05&&g>r*1.04)return 5;if(/pot|flask|cup|plate/.test(tag))return 6;if(/metal|microscope|computer|vehicle|pole|telescope|fan/.test(tag))return 4;if(/rug|curtain|laundry|sofa|pillow/.test(tag))return 8;if(/bench|desk|table|chair|shelf|crate|wood|fence|cabinet|trunk/.test(tag))return 1;if(/building|house|wall|floor|monument/.test(tag))return r>g*1.24&&g>b*1.14?1:2;return 0}
 function meshData(faces,atlasSurface=atlas){let a=[];const texts=[],ctx=atlasSurface.getContext('2d');ctx.clearRect(0,0,1024,1024);let row=0;
 const emit=(p,n,col,m,uv=[0,0])=>a.push(...p,...n,...col,m,...uv);
 function tri(p,n,col,m,uv){for(let k=0;k<3;k++)emit(p[k],Array.isArray(n[0])?n[k]:n,col,m,uv?.[k])}
 for(const q of faces){if(q.kind==='face'&&q.world){let p=q.world,n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));if(Math.hypot(...n)<.1)continue;let col=rgb(q.base||q.col),m=q.material??material(q.tag||'',q.base||q.col);for(let j=1;j<p.length-1;j++)tri([p[0],p[j],p[j+1]],q.normals?[q.normals[0],q.normals[j],q.normals[j+1]]:n,col,m)}
 else if(q.kind==='line'&&q.world){const [p,b]=q.world;let dx=q.points[2]-q.points[0],dy=q.points[3]-q.points[1],d=Math.hypot(dx,dy)||1;let ux=-dy/d*q.w*.5,uy=dx/d*q.w*.5;let offset=(x,k)=>[x[0]+ux*x[2]/F*k,x[1]-uy*x[2]/F*k,x[2]-.012];let Q=[offset(p,-1),offset(p,1),offset(b,1),offset(b,-1)];let col=rgb(q.col);tri([Q[0],Q[1],Q[2]],[0,0,-1],col,12);tri([Q[0],Q[2],Q[3]],[0,0,-1],col,12)}
 else if(q.kind==='text'&&q.world&&row<30){let y=row*34;ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(q.str,512,y+17,1000);let width=Math.min(1000,ctx.measureText(q.str).width+8),ratio=width/27,ww=Math.min(q.w,q.h*ratio),hh=q.h*34/27;let [x,py,z]=q.world;let dx=ww*z/F/2,dy=hh*z/F;let Q=[[x-dx,py+dy*.82,z-.017],[x+dx,py+dy*.82,z-.017],[x+dx,py-dy*.18,z-.017],[x-dx,py-dy*.18,z-.017]],u0=(512-width/2)/1024,u1=(512+width/2)/1024,v0=y/1024,v1=(y+34)/1024;let uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],color=rgb(q.col);texts.push({Q,uv,color});row++}}
 const yes=[],no=[];for(let k=0;k<a.length;k+=36){let dst=[7,9,10,12].includes(a[k+9])?no:yes;for(let j=0;j<36;j++)dst.push(a[k+j])}const casters=yes.length/12;a=yes.concat(no);const solid=a.length/12;for(const {Q,uv,color} of texts){tri([Q[0],Q[1],Q[2]],[0,0,-1],color,11,[uv[0],uv[1],uv[2]]);tri([Q[0],Q[2],Q[3]],[0,0,-1],color,11,[uv[0],uv[2],uv[3]])}return {data:new Float32Array(a),solid,casters,count:a.length/12}}
 function render(faces,look,indoor=false,time=0){if(!init())return false;try{const m=meshData(faces);if(!m.solid)return false;let l=unit(indoor?[look.side*.62,Math.max(.27,look.elev),-.67]:[look.side*.32,look.elev*.76,.85]),right=unit(cross([0,1,0],l)),up=unit(cross(l,right));
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STREAM_DRAW);const vec=(p,n,v)=>gl.uniform3fv(gl.getUniformLocation(p,n),v),num=(p,n,v)=>gl.uniform1f(gl.getUniformLocation(p,n),v);const attrs=(p,n,size,off)=>{let a=gl.getAttribLocation(p,n);if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,48,off*4)}};const light=p=>{vec(p,'uL',l);vec(p,'uRight',right);vec(p,'uUp',up)};
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,1024,1024);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(shadow);light(shadow);attrs(shadow,'aP',3,0);gl.drawArrays(gl.TRIANGLES,0,m.casters);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(lit);light(lit);attrs(lit,'aP',3,0);attrs(lit,'aN',3,3);attrs(lit,'aC',3,6);attrs(lit,'aM',1,9);attrs(lit,'aUV',2,10);vec(lit,'uSky',rgb(look.top));vec(lit,'uHorizon',rgb(look.horizon));vec(lit,'uSun',rgb(look.sun));num(lit,'uNight',+look.night);num(lit,'uCloud',look.blend);num(lit,'uInside',+indoor);num(lit,'uTime',time);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.uniform1i(gl.getUniformLocation(lit,'uShadow'),0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(lit,'uAtlas'),1);gl.drawArrays(gl.TRIANGLES,0,m.solid);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,m.solid,m.count-m.solid);
 if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL rendering error');c.drawImage(cv,-165,0,870,960);mode='webgl';return true
 }catch(e){reason=String(e);failed=true;ready=false;mode='canvas';return false}}
 return {render,mode:()=>mode,reason:()=>reason,material,packGeometry:meshData};
})();
