// Offline deterministic periodic cloud density maps. No browser pixel loops.
const {createCanvas}=require(process.env.CANVAS_MODULE||'@napi-rs/canvas');
const fs=require('fs'),path=require('path');
const dir=path.resolve(__dirname,'../assets/environments/baked');
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const lerp=(a,b,t)=>a+(b-a)*t;
function hash(x,y,s){
 let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1013904223);
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;
}
function noise(u,v,n,s){
 const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j),l=(i%n+n)%n,r=(l+1)%n;
 return lerp(lerp(hash(l,j,s),hash(r,j,s),a),lerp(hash(l,j+1,s),hash(r,j+1,s),a),b)
}
for(const layer of [0,1]){
 const w=1792,h=704,cv=createCanvas(w,h),ctx=cv.getContext('2d'),im=ctx.createImageData(w,h),seed=layer?47:153;
 const a=new Float32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,skyY=v*.42*(1+.55*v*v);
  let X=u+.055*(noise(u,skyY,5,seed+3)-.5),Y=skyY+.06*(noise(u,skyY,6,seed+7)-.5);
  let d=0,scale=layer?5:7,weight=.52;
  for(let k=0;k<8;k++){d+=weight*noise(X,Y,scale,seed+k*4);scale*=2;weight*=.52;}
  a[y*w+x]=d;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,v=y/h,d=a[i],top=a[Math.max(0,y-16)*w+(x+w-10)%w],mid=a[Math.max(0,y-4)*w+(x+w-3)%w];
  const edge=smooth((d-(layer?.476:.46))/.125),light=clamp(.68+1.8*(d-top)+1.5*(d-mid)-.57*(d-.54));
  const alpha=edge*smooth((1-v)/.18)*smooth((v+.02)/.12);
  im.data.set([lerp(156,255,light),lerp(185,255,light),lerp(215,255,light),255*alpha],i*4);
 }
 ctx.putImageData(im,0,0);fs.writeFileSync(path.join(dir,'cloud-bank-'+layer+'.webp'),cv.toBuffer('image/webp',87));
}
