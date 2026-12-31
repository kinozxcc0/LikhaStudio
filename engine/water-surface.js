// Realtime water material for existing flat water bands. Sky reflection is analytic,
// not a planar scene reflection; full waterways/scene reflections are a later phase.
const WATER_SURFACE=(()=>{
 const WATER_V=`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
 const WATER_F=`precision highp float;varying vec2 v;uniform float t,cloud,night,side,elev;uniform vec3 sky,horizon,sun;
 void main(){float y=1.-v.y;float z=2.5/(.16+y);vec2 p=vec2((v.x-.5)*z*7.,z*3.);
 float warp=sin(p.x*.73+p.y*.34+t*.22)*1.4+sin(p.x*.43-p.y*.91)*.72;float a=sin(p.x*1.8+p.y*2.6+t*.8+warp),b=sin(p.x*4.8-p.y*1.2-t*1.15+warp*.8),d=sin(p.x*10.2+p.y*6.1-t*1.7+warp);
 float fade=smoothstep(.02,.30,y);d*=fade;b*=.5+.5*fade;
 vec3 N=normalize(vec3((.09*a+.035*d)*(.32+.68*fade),1.,(.12*b+.045*d)*(.32+.68*fade)));vec3 V=normalize(vec3((.5-v.x)*.6,.12+y*.7,-1.));vec3 R=reflect(-V,N);
 float fres=.035+.94*pow(1.-max(dot(N,V),0.),5.);vec3 env=mix(horizon,sky,clamp(R.y,0.,1.));vec3 base=mix(vec3(.105,.37,.43),vec3(.30,.63,.56),smoothstep(.1,1.,y));vec3 L=normalize(vec3(side*.45,elev,-.8));float glare=pow(max(dot(R,L),0.),54.)*(1.-cloud);
 vec3 col=mix(base,env,fres*.83)+sun*glare*.46;col+=vec3(.025)*smoothstep(.72,1.,a*b)*y;col*=1.-night*.63;gl_FragColor=vec4(col,1.);}`;
 let cv,gl,p,loc,stamp='',failed=false;
 const bands={beach:[390,605],riverside:[390,605],lake:[365,595],coast:[365,595],fishing_dock:[365,565]};
 function init(){if(gl||failed)return;try{cv=document.createElement('canvas');cv.width=768;cv.height=208;gl=cv.getContext('webgl',{alpha:false,preserveDrawingBuffer:true});if(!gl?.createShader)throw Error();p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,WATER_V],[gl.FRAGMENT_SHADER,WATER_F]]){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);loc=Object.fromEntries(['t','cloud','night','side','elev','sky','horizon','sun'].map(k=>[k,gl.getUniformLocation(p,k)]));}catch(e){failed=true;gl=null}}
 function paint(r,l,t){if(typeof LIVE_GPU_ENABLED!=='undefined'&&!LIVE_GPU_ENABLED)return;let band=bands[r.place];if(!band)return;init();if(!gl)return;try{let k=[r.place,l.top,l.horizon,l.sun,l.blend,l.night,l.side,l.elev,Math.floor(t*24)].join('|');if(k!==stamp){stamp=k;gl.useProgram(p);gl.viewport(0,0,cv.width,cv.height);for(const [n,v] of Object.entries({t,cloud:l.blend,night:+l.night,side:l.side,elev:l.elev}))gl.uniform1f(loc[n],v);for(const [n,v] of Object.entries({sky:l.top,horizon:l.horizon,sun:l.sun}))gl.uniform3fv(loc[n],skyRGB(v));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}c.save();c.globalAlpha=.88;c.drawImage(cv,-165,band[0],870,band[1]-band[0]);c.restore()}catch{failed=true;gl=null}}
 return {paint,shader:WATER_F};
})();
