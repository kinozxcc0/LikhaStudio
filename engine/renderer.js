'use strict';
const $=id=>document.getElementById(id),canvas=$('film'),audio=$('voice'), TAU=Math.PI*2,{sin,cos,abs,min,max,PI}=Math;
let c=canvas.getContext('2d',{alpha:false});
const ink='#211a2a', s=(x)=>max(0,min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
function paint(fill,edge,w=2){if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
function rect(x,y,w,h,color,r=0,edge,lw){c.beginPath();if(r)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);paint(color,edge,lw)}
function oval(x,y,w,h,color,edge,lw,ang=0){c.beginPath();c.ellipse(x,y,w,h,ang,0,TAU);paint(color,edge,lw)}
function path(d,f,e,w=2){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(e){c.lineWidth=w;c.strokeStyle=e;c.stroke(p)}}
function poly(points,f,e,w){c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);if(f)c.closePath();paint(f,e,w)}
function line(x,y,X,Y,e,w){poly([x,y,X,Y],null,e,w)}
function grad(x,y,X,Y,...cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function label(str,x,y,size,color,maxw,font='900',face='Arial, sans-serif'){c.textAlign='center';c.font=font+' '+size+'px '+face;c.fillStyle=color;c.fillText(str,x,y,maxw)}
function at(x,y,fn,r=0,k=1,j=k){c.save();c.translate(x,y);c.rotate(r);c.scale(k,j);fn();c.restore()}
let seed=109;
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
