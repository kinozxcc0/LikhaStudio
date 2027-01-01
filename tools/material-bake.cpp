// Offline geometry-aware contact shading. Build with g++ -O3 -std=c++17 material-bake.cpp -lz -lwebp -o bake
// Run once per original plate: bake mesh.bin source.webp destination.webp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <vector>
#include <zlib.h>
using namespace std;
extern "C" unsigned char* WebPDecodeRGBA(const unsigned char*,size_t,int*,int*);
extern "C" size_t WebPEncodeRGBA(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
struct V {int16_t p[3];int8_t n[3];uint8_t rgb[3],tag,uv[3];};
static_assert(sizeof(V)==16);
struct Point {float x,y,z;};
struct Surface {float z=100,nx=0,ny=0,nz=0;int tag=-1;};
int W,H;float F,C;vector<Surface> frame;
float sat(float a){return clamp(a,0.f,1.f);}
float hash2(int x,int y){
 unsigned h=unsigned(x)*374761393u+unsigned(y)*668265263u;
 h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&65535)/65535.f-.5f;
}
float noise(float x,float y){
 int i=floor(x),j=floor(y);x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
 return (1-y)*((1-x)*hash2(i,j)+x*hash2(i+1,j))+y*((1-x)*hash2(i,j+1)+x*hash2(i+1,j+1));
}
Point project(V v){
 float z=v.p[2]/320.f;if(z<.1)return {0,0,-1};
 return {W*.5f+F*v.p[0]/320/z,C+F*(3.6f-v.p[1]/320.f)/z,1/z};
}
void tri(V va,V vb,V vc){
 Point a=project(va),b=project(vb),c=project(vc);
 if(min({a.z,b.z,c.z})<0)return;
 float ax=b.x-a.x,ay=b.y-a.y,bx=c.x-a.x,by=c.y-a.y,det=ax*by-ay*bx;
 if(abs(det)<.001)return;
 int xmax=min(W-1,int(max({a.x,b.x,c.x}))),ymax=min(H-1,int(max({a.y,b.y,c.y})));
 for(int y=max(0,int(min({a.y,b.y,c.y})));y<=ymax;y++)
 for(int x=max(0,int(min({a.x,b.x,c.x})));x<=xmax;x++){
  float dx=x+.5f-a.x,dy=y+.5f-a.y,u=(dx*by-dy*bx)/det,v=(dy*ax-dx*ay)/det;
  if(u<0||v<0||u+v>1)continue;
  float z=1/((1-u-v)*a.z+u*b.z+v*c.z);
  auto &q=frame[y*W+x];if(z>=q.z||z<2||z>80)continue;
  float k=(va.n[0]*(x-W*.5f)+va.n[1]*(C-y)+va.n[2]*F)>0?-1.f/126:1.f/126;
  q={z,k*va.n[0],k*va.n[1],k*va.n[2],va.tag};
 }
}
float ao(int x,int y,const Surface &s,float X,float Y){
 float occ=0;int k=0;
 for(int i=0;i<8;i++){
  float a=i*.785398f+.27f;float dx=cos(a),dy=sin(a);
  float horizon=0;
  for(float r:{.045f,.14f,.34f}){
   int u=x+lround(dx*r*F/s.z),v=y+lround(dy*r*F/s.z);
   if(u<0||v<0||u>=W||v>=H)continue;
   float z=frame[v*W+u].z,dz=z-s.z;if(abs(dz)>.62)continue;
   float a=(u-x)*z/F+X*dz,b=(y-v)*z/F+Y*dz;
   float d=sqrt(a*a+b*b+dz*dz+.00001f);
   horizon=max(horizon,(s.nx*a+s.ny*b+s.nz*dz-.009f)/d*sat(1-d/.63f));
  }
  occ+=horizon;k++;
 }
 return sat(occ/k);
}
int main(int argc,char**args){
 if(argc!=4)return 1;
 ifstream src(args[2],ios::binary);vector<uint8_t> bytes((istreambuf_iterator<char>(src)),{});
 auto rgb=WebPDecodeRGBA(bytes.data(),bytes.size(),&W,&H);if(!rgb||W*960!=870*H)return 2;
 F=640.f*H/960;C=335.f*H/960;frame.resize(W*H);
 auto f=gzopen(args[1],"rb");uint32_t h[3];
 if(!f||gzread(f,h,12)!=12||h[0]>5000000||h[2]>15000000||h[2]%3)return 3;
 vector<V> vertices(h[0]);vector<uint32_t> ids(h[2]);
 if(gzread(f,vertices.data(),16*h[0])!=16*h[0]||gzread(f,ids.data(),4*h[2])!=4*h[2])return 4;
 gzclose(f);
 for(size_t i=0;i<ids.size();i+=3)tri(vertices.at(ids[i]),vertices.at(ids[i+1]),vertices.at(ids[i+2]));
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  int i=y*W+x;auto p=rgb+i*4;if(!p[3])continue;
  auto &s=frame[i];int m=s.tag;
  float X=(x+.5f-W*.5f)/F,Y=(C-y-.5f)/F;
  float u=X*s.z,v=3.6f+Y*s.z,b=s.z;
  float shadow=m<0||m==7?0:ao(x,y,s,X,Y);
  float detail=0,spec=0;
  float grain=hash2(x,y);
  if(m==1){
   float a=abs(s.nx)>.7?b:u,t=abs(s.ny)>.7?b:v;
   detail=.089f*noise(a*3,40*t+noise(a*3,t*7)*3)+grain*.03f;
  }else if(m==10||m==9||m==16||m==17||m==18||m==13){
   detail=(m==13?.019f:.058f)*noise(u*4,b*4)+grain*(m==13?.014f:.047f);
  }else if(m==5||m==4||m==15){
   spec=(.5f+.5f*cos(3*u+v*6+b))*(m==5?13:6);
  }else if(m==2||m==14)detail=grain*.02f+noise(u*5+v,b*5+v*6)*.055f;
  float lum=.26f*p[0]+.63f*p[1]+.11f*p[2];
  float key=.065f*sat(1.15f-abs(x*1.f/W-.28f)*2-y*.48f/H);
  for(int j=0;j<3;j++){
   float t=lum+(p[j]-lum)*1.14f;
   t+=.0000036f*t*(255-t)*(t-126);
   float warm=(1-j)*key;
   t=t*(1+detail+warm-.75f*shadow)+spec+shadow*6;
   p[j]=clamp(int(t+.5f),0,255);
  }
 }
 unsigned char *out=nullptr;size_t len=WebPEncodeRGBA(rgb,W,H,4*W,H>1000?85:83,&out);
 if(!len)return 5;
 ofstream dst(args[3],ios::binary);dst.write((char*)out,len);WebPFree(out);WebPFree(rgb);return !dst;
}
