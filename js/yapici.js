// Birleşik geometri üreticisi: köşe renkli dörtgenler, kutular ve hat boyunca uzayan kesitler.
import * as T from '../vendor/three.module.min.js';
const bellek=new Map(), gec=new T.Color();
export function R(h){ let r=bellek.get(h); if(!r){ gec.set(h); bellek.set(h,r=[gec.r,gec.g,gec.b]); } return r; }
export const kat=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
export class Yapici{
  constructor(uv){ this.p=[];this.n=[];this.c=[];this.i=[];this.u=uv?[]:null; }
  q(a,b,c,d,r,uv){ // dört köşe
    const k=this.p.length/3, ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx; const l=Math.hypot(nx,ny,nz)||1; nx/=l;ny/=l;nz/=l;
    this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);
    for(let j=0;j<4;j++){ this.n.push(nx,ny,nz); this.c.push(r[0],r[1],r[2]); }
    if(this.u) uv?this.u.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]):this.u.push(0,0,0,0,0,0,0,0);
    this.i.push(k,k+1,k+2,k,k+2,k+3); }
  // eksen hizalı kutu (yerel koordinat) — alt yüz çizilmez
  kutu(x0,y0,z0,x1,y1,z1,r,alt){ const k=.82,d=.68;
    this.q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],r);
    this.q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],kat(r,k)); this.q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],kat(r,k));
    this.q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],kat(r,d+.1)); this.q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],kat(r,d+.1));
    if(alt) this.q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],kat(r,.5)); }
  // pürüzsüz ızgara yüzey: H[i][j] noktaları; uv(i,j)->[u,v]; renk dizi ya da (i,j)
  loft(H,renk,o={}){ const n=H.length,m=H[0].length,N=[],kp=o.kapali; for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const a=H[Math.min(n-1,i+1)][j],b=H[Math.max(0,i-1)][j], j1=kp?(j+1)%(m-1):Math.min(m-1,j+1),j0=kp?(j-1+m-1)%(m-1):Math.max(0,j-1),c=H[i][j1],d=H[i][j0]; const ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2],vx=c[0]-d[0],vy=c[1]-d[1],vz=c[2]-d[2]; let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx; const l=(Math.hypot(x,y,z)||1)*(o.ters?-1:1); N.push([x/l,y/l,z/l]); }
    const f=typeof renk==='function',k0=this.p.length/3; for(let i=0;i<n;i++) for(let j=0;j<m;j++){ this.p.push(...H[i][j]); this.n.push(...N[i*m+j]); this.c.push(...(f?renk(i,j):renk)); if(this.u) this.u.push(...(o.uv?o.uv(i,j):[0,0])); }
    for(let i=0;i<n-1;i++) for(let j=0;j<m-1;j++){ const a=k0+i*m+j,b=a+1,c=a+m,d=c+1; o.ters?this.i.push(a,b,d,a,d,c):this.i.push(a,d,b,a,c,d); } }
  // hazır şablon (indeksli) ekle: t={p,n,i}
  sab(t,x,y,z,sx,sy,sz,r,g=0){ const k=this.p.length/3; for(let a=0;a<t.p.length;a+=3){ this.p.push(x+t.p[a]*sx,y+t.p[a+1]*sy,z+t.p[a+2]*sz); this.n.push(t.n[a],t.n[a+1],t.n[a+2]); const q=1+g*t.n[a+1]; this.c.push(r[0]*q,r[1]*q,r[2]*q); if(this.u) this.u.push(0,0); } for(const a of t.i) this.i.push(k+a); }
  ekle(geo,mat,r){ const g=geo.clone(); if(mat) g.applyMatrix4(mat); const P=g.attributes.position.array,Q=g.attributes.normal.array,k=this.p.length/3; for(let a=0;a<P.length;a+=3){ this.p.push(P[a],P[a+1],P[a+2]); this.n.push(Q[a],Q[a+1],Q[a+2]); this.c.push(r[0],r[1],r[2]); if(this.u) this.u.push(0,0); } if(g.index) for(const a of g.index.array) this.i.push(k+a); else for(let a=0;a<P.length/3;a++) this.i.push(k+a); g.dispose(); }
  geo(){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3)); g.setAttribute('color',new T.Float32BufferAttribute(this.c,3)); if(this.u) g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));
    g.setIndex(this.p.length/3>65535?new T.Uint32BufferAttribute(this.i,1):new T.Uint16BufferAttribute(this.i,1)); return g; }
  get bos(){ return !this.i.length; }
}
// Hat eksenine göre çizen türev: (s, yan, y) koordinatları; ox,oz öbek kökeni
const w=[0,0,0];
export class HatYapici extends Yapici{
  constructor(hat,ox,oz,uv){ super(uv); this.hat=hat; this.ox=ox; this.oz=oz; }
  v(s,yan,y){ this.hat.yer(s,yan,w); return [w[0]-this.ox,y,w[1]-this.oz]; }
  // prof: [[yan,y],...]; renk(i,s) ya da dizi
  serit(s0,s1,ad,prof,renk,kap){ const N=Math.max(1,Math.round((s1-s0)/ad)); let on=null; const f=typeof renk==='function';
    for(let k=0;k<=N;k++){ const s=s0+(s1-s0)*k/N, pr=typeof prof==='function'?prof(s):prof; const H=pr.map(p=>this.v(s,p[0],p[1]));
      if(on){ const sm=s-(s1-s0)/N/2, m=kap?pr.length:pr.length-1; for(let j=0;j<m;j++){ const j2=(j+1)%pr.length; const c=f?renk(j,sm):renk; if(c) this.q(on[j],on[j2],H[j2],H[j],c); } } on=H; } }
  // hatta hizalı kutu: s0..s1, y0..y1 (yanal a..b)
  blok(s0,s1,a,b,y0,y1,r){ const A=this.v(s0,a,y0),B=this.v(s0,b,y0),C=this.v(s1,b,y0),D=this.v(s1,a,y0); const u=p=>[p[0],y1,p[2]]; const A1=u(A),B1=u(B),C1=u(C),D1=u(D);
    this.q(A1,B1,C1,D1,r); const k=kat(r,.8),d=kat(r,.68); this.q(A,B,B1,A1,k); this.q(C,D,D1,C1,k); this.q(B,C,C1,B1,d); this.q(D,A,A1,D1,d); }
  alt(s0,s1,a,b,y,r){ this.q(this.v(s0,a,y),this.v(s0,b,y),this.v(s1,b,y),this.v(s1,a,y),r); }
  duvar(s0,s1,yan,y0,y1,r){ const a=this.v(s0,yan,y0),b=this.v(s1,yan,y0); this.q(a,b,[b[0],y1,b[2]],[a[0],y1,a[2]],r); }
  enine(s,a,b,y0,y1,r){ const p=this.v(s,a,y0),q=this.v(s,b,y0); this.q(p,q,[q[0],y1,q[2]],[p[0],y1,p[2]],r); }
}
// yazı dokuları
const yuv=(g,x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
export const YAZI='"Barlow Semi Condensed","Arial Narrow",Arial,sans-serif';
export function koyuMu(h){ const c=parseInt(h.slice(1),16); return ((c>>16)*.3+((c>>8)&255)*.59+(c&255)*.11)<150; }
export function doku(W,H,ciz){ const c=document.createElement('canvas'); c.width=W;c.height=H; const g=c.getContext('2d'); ciz(g,W,H,yuv); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; t.canvas=c; t.g=g; return t; }
export function sigdir(g,yazi,enb,punto,kalin=600){ let p=punto; do{ g.font=`${kalin} ${p}px ${YAZI}`; p-=2; }while(g.measureText(yazi).width>enb&&p>10); }

const icosa=(()=>{ let g=new T.IcosahedronGeometry(1,1); const P=g.attributes.position.array,m=new Map(),p=[],n=[],i=[]; for(let a=0;a<P.length;a+=3){ const k=[P[a],P[a+1],P[a+2]].map(v=>v.toFixed(3)).join(); if(!m.has(k)){ const q=1+.16*Math.sin(P[a]*9.1+P[a+1]*5.3)*Math.cos(P[a+2]*7.7); m.set(k,p.length/3); p.push(P[a]*q,P[a+1]*q,P[a+2]*q); n.push(P[a],P[a+1],P[a+2]); } i.push(m.get(k)); } return {p,n,i}; })();
export const TOP=icosa;
