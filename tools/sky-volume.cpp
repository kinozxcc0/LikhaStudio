// Offline, deterministic cloud volume atlas. Run from project root.
// g++ -O3 -std=c++17 tools/sky-volume.cpp -lwebp -o sky-volume && ./sky-volume
#include <algorithm>
#include <cmath>
#include <random>
#include <fstream>
#include <vector>
using namespace std;
extern "C" size_t WebPEncodeRGBA(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
constexpr int W=384,H=192,D=64;
float sat(float t){return clamp(t,0.f,1.f);}
float curve(float x){return x*x*(3-2*x);}
float hash3(int x,int y,int z){
 unsigned h=unsigned(x)*73856093u^unsigned(y)*19349663u^unsigned(z)*83492791u;
 h=(h^(h>>16))*2246822519u;return ((h^(h>>13))&65535)/65535.f-.5f;
}
float noise(float x,float y,float z){
 int a=floor(x),b=floor(y),c=floor(z);
 float u=curve(x-a),v=curve(y-b),w=curve(z-c),s=0;
 for(int i=0;i<2;i++)for(int j=0;j<2;j++)for(int k=0;k<2;k++)
 s+=hash3(a+i,b+j,c+k)*(i?u:1-u)*(j?v:1-v)*(k?w:1-w);
 return s;
}
int main(){
 vector<unsigned char> img(4*W*4*H*4);
 mt19937 gen(158);auto rng=[&](){return gen()/4294967296.f;};
 for(int id=0;id<16;id++){
  vector<float> field(W*H*D,-99);
  float crest=110+rng()*160,alt=24+rng()*60;
  for(int k=0;k<42;k++){
   float x=37+310*k/41.f,f=sin(3.14159f*k/41),top=exp(-pow((x-crest)/75,2));
   float r=9+f*(13+25*rng()),y=138-r*.6f-8*rng()-top*alt*(k%3==0?.9f:.12f)*rng(),z=24+16*rng();
   for(int b=max(0,int(y-r*1.4));b<min(H,int(y+r*1.4));b++)
   for(int a=max(0,int(x-r*1.4));a<min(W,int(x+r*1.4));a++)
   for(int c=0;c<D;c++){
    float dx=x-a,dy=(y-b)*1.08,dz=(z-c)*1.58;
    float &v=field[(c*H+b)*W+a];v=max(v,r-sqrt(dx*dx+dy*dy+dz*dz));
   }
  }
  for(int y=0;y<H;y++)for(int z=D-1;z>=0;z--)for(int x=0;x<W;x++){
   int n=(z*H+y)*W+x;float &v=field[n];
   if(v<-17){v=0;continue;}
   float freq=.047f,amp=19;
   for(int j=0;j<4;j++){v+=amp*noise(x*freq+id*17,y*freq,z*freq*1.6f);freq*=2.06f;amp*=.53f;}
   v=sat((v+3)*.104f)*curve(sat((162-y)/28.f))*sat(min(x,W-1-x)/24.f)*sat(y/16.f);
  }
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   float a=0,l=0;
   for(int z=0;z<D&&a<.998f;z++){
    float v=field[(z*H+y)*W+x];if(!v)continue;
    float depth=0;
    for(int k=1;k<36&&k<=x&&k<=y&&z+k/3<D;k+=3)depth+=field[((z+k/3)*H+y-k)*W+x-k];
    float w=(1-a)*v*.166f;
    l+=w*(.15f+.68f*exp(-depth*.27f)+.17f*sat((146-y)*.012f));a+=w;
   }
   int o=4*((id/4*H+y)*W*4+id%4*W+x);
   img[o]=img[o+1]=img[o+2]=int(255*sat(l/max(.0001f,a)));
   img[o+3]=int(255*a);
  }
 }
 unsigned char *out=nullptr;size_t n=WebPEncodeRGBA(img.data(),4*W,4*H,16*W,90,&out);
 if(!n)return 1;
 ofstream f("assets/environments/cumulus-v4.webp",ios::binary);f.write((char*)out,n);WebPFree(out);return !f;
}
