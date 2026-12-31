// Low-cost atmospheric grade applied only before actors and captions; no per-pixel readback.
const WORLD_ATMOSPHERE={
 grainTile:null,
 surface(x,y,w,h,alpha=.11){
  try{if(!this.grainTile){let tile=document.createElement('canvas');tile.width=tile.height=192;let tc=tile.getContext('2d'),im=tc.createImageData(192,192);for(let j=0;j<192;j++)for(let i=0;i<192;i++){let k=(j*192+i)*4,noise=Math.sin(i*127.1+j*311.7)*43758.5453;noise-=Math.floor(noise);let soft=Math.sin(i*.14+j*.09)*Math.cos(j*.10-i*.07);let v=Math.round(127+(noise-.5)*49+soft*31);im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255}tc.putImageData(im,0,0);this.grainTile=tile}let pat=c.createPattern(this.grainTile,'repeat');if(!pat)return;c.save();c.globalCompositeOperation='multiply';c.globalAlpha=alpha;rect(x,y,w,h,pat);c.restore()}catch{}
 },
 grade(l,exterior){
  c.save();
  // Aerial scattering approximation, aligned to the same directional light as the mesh shadow map.
  if(exterior&&!l.night&&l.blend<.6){
   const x=l.side<0?90:450,y=80+(1-l.elev)*210,g=c.createRadialGradient(x,y,10,x,y,420);
   g.addColorStop(0,l.sun+'25');g.addColorStop(.45,l.sun+'0c');g.addColorStop(1,l.sun+'00');rect(0,0,540,780,g);
   // Wide, soft shafts: an inexpensive artistic atmospheric scattering effect, not a ray march.
   c.globalCompositeOperation='screen';for(let j=0;j<3;j++){let xx=x+(j-1)*30,dx=(l.side<0?1:-1)*(58+j*35);let beam=c.createLinearGradient(xx,y,xx+dx,y+590);beam.addColorStop(0,l.sun+'20');beam.addColorStop(.45,l.sun+'0b');beam.addColorStop(1,l.sun+'00');poly([xx-3,y,xx+3,y,xx+dx+28,y+590,xx+dx-28,y+590],beam);}c.globalCompositeOperation='source-over';
  }
  if(l.blend>.4&&exterior){const g=c.createLinearGradient(0,255,0,790);g.addColorStop(0,l.horizon+'00');g.addColorStop(.36,l.horizon+'24');g.addColorStop(1,l.horizon+'00');rect(0,255,540,535,g)}
  c.restore()
 }
};
