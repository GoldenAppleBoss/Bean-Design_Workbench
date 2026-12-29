#include <algorithm>
#include <array>
#include <vector>
#include <cmath>
#include <fstream>
#include <iostream>
#include <iomanip>
#include <map>
using namespace std;
struct P{
 double x,y,z;
 double &operator[](int a){return a==0?x:a==1?y:z;}
 P operator+(P v)const{return {x+v.x,y+v.y,z+v.z};}
 P operator-(P v)const{return {x-v.x,y-v.y,z-v.z};}
 P operator*(double d)const{return {x*d,y*d,z*d};}
 double dot(P v)const{return x*v.x+y*v.y+z*v.z;}
 P cross(P v)const{return {y*v.z-z*v.y,z*v.x-x*v.z,x*v.y-y*v.x};}
 double mag()const{return dot(*this);}
};
struct Box{
 P lo={1e10,1e10,1e10},hi={-1e10,-1e10,-1e10};
 void add(P v){for(int i=0;i<3;i++){lo[i]=min(lo[i],v[i]);hi[i]=max(hi[i],v[i]);}}
 void join(Box b){add(b.lo);add(b.hi);}
 double gap(Box b){double d=0;for(int i=0;i<3;i++){double e=max({0.,lo[i]-b.hi[i],b.lo[i]-hi[i]});d+=e*e;}return d;}
 double vol(){return (hi-lo).mag();}
};
using Tri=array<int,3>;
struct Node{Box bb; int l=0,r=0,from=0,to=0;};
struct Mesh{
 int id,isMoving,nv,nt;
 vector<P> base,v;
 vector<Tri> tris;
 vector<Node> nodes;
 Box bb;
 bool read(ifstream&f,int n){
  id=n;
  if(!f.read((char*)&isMoving,4))return false;
  f.read((char*)&nv,4);f.read((char*)&nt,4);
  vector<float>d(nv*3);f.read((char*)d.data(),nv*12);tris.resize(nt);f.read((char*)tris.data(),nt*12);
  for(int i=0;i<nv;i++){P p={d[i*3],d[i*3+1],d[i*3+2]};base.push_back(p);bb.add(p);}
  v=base;return true;
 }
 int split(int a,int b){
  const int j=nodes.size();nodes.emplace_back();nodes[j].from=a;nodes[j].to=b;
  Box box;
  for(int i=a;i<b;i++)for(int k:tris[i])box.add(v[k]);
  nodes[j].bb=box;
  if(b-a<=5)return j;
  int axis=0;auto d=box.hi-box.lo;for(int k=1;k<3;k++)if(d[k]>d[axis])axis=k;
  auto center=[&](Tri t){return v[t[0]][axis]+v[t[1]][axis]+v[t[2]][axis];};
  int mid=(a+b)/2;
  nth_element(tris.begin()+a,tris.begin()+mid,tris.begin()+b,[&](Tri x,Tri y){return center(x)<center(y);});
  int l=split(a,mid),r=split(mid,b);nodes[j].l=l;nodes[j].r=r;
  return j;
 }
 void move(double cx,double cz,double co,double si){
  bb=Box();
  for(int i=0;i<nv;i++){P p=base[i];double x=p.x-cx,z=p.z-cz;v[i]={cx+co*x-si*z,p.y,cz+si*x+co*z};bb.add(v[i]);}
  if(nodes.empty())return;
  for(int i=(int)nodes.size()-1;i>=0;i--){
   Node&n=nodes[i];
   if(n.l){n.bb=nodes[n.l].bb;n.bb.join(nodes[n.r].bb);}
   else{n.bb=Box();for(int j=n.from;j<n.to;j++)for(int k:tris[j])n.bb.add(v[k]);}
  }
 }
};
double cl(double x){return max(0.,min(1.,x));}
double pea(P p,P a,P b){P d=b-a;return ((p-a)-d*cl((p-a).dot(d)/max(1e-20,d.mag()))).mag();}
double ptri(P p,P *t){
 P a=t[0],b=t[1],c=t[2],n=(b-a).cross(c-a);double r=n.mag();
 if(r<1e-20||((b-a).cross(p-a)).dot(n)<0||((c-b).cross(p-b)).dot(n)<0||((a-c).cross(p-c)).dot(n)<0)return min({pea(p,a,b),pea(p,b,c),pea(p,c,a)});
 double z=(p-a).dot(n);return z*z/r;
}
double edge(P a,P b,P c,P d){
 P u=b-a,v=d-c,w=a-c;
 double x=u.mag(),y=v.mag(),z=u.dot(v),e=u.dot(w),f=v.dot(w),den=x*y-z*z;
 if(x<1e-20)return pea(a,c,d);
 if(y<1e-20)return pea(c,a,b);
 double h=den>1e-20?cl((z*f-y*e)/den):0;
 double t=cl((z*h+f)/y);
 h=cl((z*t-e)/x);
 return (w+u*h-v*t).mag();
}
bool hit(P a,P b,P*t){
 P d=b-a,u=t[1]-t[0],v=t[2]-t[0],w=a-t[0],p=d.cross(v),q=w.cross(u);
 double det=u.dot(p);
 if(abs(det)<1e-12)return false;
 double f=w.dot(p)/det,g=d.dot(q)/det,k=v.dot(q)/det;
 return f>=0&&g>=0&&f+g<=1&&k>0&&k<1;
}
double dist(P*a,P*b,double curr){
 for(int i=0;i<3;i++){
  if(hit(a[i],a[(i+1)%3],b)||hit(b[i],b[(i+1)%3],a))return 0;
  curr=min(curr,min(ptri(a[i],b),ptri(b[i],a)));
  for(int j=0;j<3;j++)curr=min(curr,edge(a[i],a[(i+1)%3],b[j],b[(j+1)%3]));
 }
 return curr;
}
double mesh(Mesh&a,Mesh&b,int i,int j,double bound){
 Node&n=a.nodes[i],&m=b.nodes[j];
 if(n.bb.gap(m.bb)>=bound||bound<1e-12)return bound;
 if(n.l&&(m.l==0||n.bb.vol()>m.bb.vol())){
  int l=n.l,r=n.r;if(a.nodes[l].bb.gap(m.bb)>a.nodes[r].bb.gap(m.bb))swap(l,r);
  return mesh(a,b,r,j,mesh(a,b,l,j,bound));
 }
 if(m.l){
  int l=m.l,r=m.r;if(b.nodes[l].bb.gap(n.bb)>b.nodes[r].bb.gap(n.bb))swap(l,r);
  return mesh(a,b,i,r,mesh(a,b,i,l,bound));
 }
 for(int u=n.from;u<n.to;u++)for(int v=m.from;v<m.to;v++){
  P ax[3],bx[3];Box x,y;
  for(int k=0;k<3;k++){x.add(ax[k]=a.v[a.tris[u][k]]);y.add(bx[k]=b.v[b.tris[v][k]]);}
  if(x.gap(y)>=bound)continue;
  bound=dist(ax,bx,bound);
  if(bound<1e-12)return bound;
 }
 return bound;
}
#include <string>
struct Result{double d=1e6;int k=-1,first=-1,last=-1,count=0;};
struct A{
 double m[12];
 P apply(P p) const{
  return {m[0]*p.x+m[1]*p.y+m[2]*p.z+m[3],m[4]*p.x+m[5]*p.y+m[6]*p.z+m[7],m[8]*p.x+m[9]*p.y+m[10]*p.z+m[11]};
 }
};
void refit(Mesh &o,const A &m){
 o.bb=Box();
 for(int i=0;i<o.nv;i++){o.v[i]=m.apply(o.base[i]);o.bb.add(o.v[i]);}
 for(int i=int(o.nodes.size())-1;i>=0;i--){
   Node &n=o.nodes[i];
   if(n.l){n.bb=o.nodes[n.l].bb;n.bb.join(o.nodes[n.r].bb);}
   else{n.bb=Box();for(int j=n.from;j<n.to;j++)for(int k:o.tris[j])n.bb.add(o.v[k]);}
 }
}
int main(int argc,char**argv){
 ifstream in("sweep.bin",ios::binary);
 int n;in.read((char*)&n,4);if(!in||n<1||n>10000)return 2;
 vector<Mesh> obj(n);
 for(int i=0;i<n;i++){if(!obj[i].read(in,i))return 3;}
 vector<vector<A>> rows;
 while(true){vector<A> t(n);if(!in.read((char*)t.data(),n*sizeof(A)))break;rows.push_back(move(t));}
 if(rows.empty())return 4;
 vector<int> cls(n),special(n);
 ifstream flags("flags.txt");
 for(int i=0;i<n;i++)if(!(flags>>cls[i]>>special[i]))return 5;
 // Sweep each independent guide through its entire stroke at every host pose.
 // Its distances to bodies on the same arm are invariant under arm deployment.
 if(argc>1 && string(argv[1])=="guides"){
  int arm=-1,checks=0;
  for(int i=0;i<n;i++){
   if(cls[i]==1)arm=i;
   if(cls[i]==0)refit(obj[i],rows[0][i]);
  }
  if(arm<0)return 6;
  double best=10;
  for(int i=0;i<n;i++)if(cls[i]==2){
   auto&a=obj[i];
   for(int deg=0;deg<=56;deg++){
    const double r=deg*acos(-1.)/180.,c=cos(r),s=sin(r);
    A local{{c,0,-s,590-590*c+152*s,0,1,0,0,s,0,c,152-590*s-152*c}};
    for(auto &p:a.base)p=local.apply(p);
    for(int k=0;k<int(rows.size());k++){
     refit(a,rows[k][arm]);
     for(int j=0;j<n;j++)if(!cls[j]){
      auto&b=obj[j];
      if(a.bb.gap(b.bb)>=25.)continue;
      if(a.nodes.empty())a.split(0,a.nt);
      if(b.nodes.empty())b.split(0,b.nt);
      checks++;
      double d=sqrt(mesh(a,b,0,0,25.));
      if(d<5.){best=min(best,d);cout<<i<<" "<<j<<" "<<deg<<" "<<k<<" "<<d<<"\n";}
     }
    }
    A inverse{{c,0,s,590-590*c-152*s,0,1,0,0,-s,0,c,152+590*s-152*c}};
    for(auto &p:a.base)p=inverse.apply(p);
   }
  }
  cerr<<"Guide-to-fixed lower bound (mm) "<<min(best,5.)<<" narrow checks "<<checks<<"\n";
  return best<.005?7:0;
 }
 vector<pair<int,int>> pairs;
 for(int i=0;i<n;i++)for(int j=0;j<i;j++){
  if(cls[i]==cls[j] && !special[i]&&!special[j])continue;
  if(argc>1 && !special[i]&&!special[j])continue;
  pairs.push_back({i,j});
 }
 cerr<<n<<" meshes, "<<rows.size()<<" poses, "<<pairs.size()<<" pairs\n";
 map<pair<int,int>,Result> report;
 long long tests=0;
 for(int k=0;k<(int)rows.size();k++){
  for(int i=0;i<n;i++)if(cls[i]||!k)refit(obj[i],rows[k][i]);
  for(auto ij:pairs){
   int i=ij.first,j=ij.second;
   if(k && cls[i]==cls[j])continue;
   Mesh &a=obj[i],&b=obj[j];
   double limit=(special[i]||special[j])?2.:.05;
   if(a.bb.gap(b.bb)>=limit*limit)continue;
   if(a.nodes.empty())a.split(0,a.nt);
   if(b.nodes.empty())b.split(0,b.nt);
   tests++;
   double d=sqrt(mesh(a,b,0,0,limit*limit));
   if(d>=limit)continue;
   auto&r=report[ij];
   if(d<r.d){r.d=d;r.k=k;}
   if(d<.005){if(r.first<0)r.first=k;r.last=k;r.count++;}
  }
 }
 cerr<<tests<<" mesh checks\n";
 for(auto&kv:report){
  auto &r=kv.second;
  cout<<kv.first.first<<" "<<kv.first.second<<" "<<r.d<<" "<<r.k<<" "<<r.first<<" "<<r.last<<" "<<r.count<<"\n";
 }
}
