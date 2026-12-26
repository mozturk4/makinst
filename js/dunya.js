// Dünya: tüneller, yüzey kesimleri, duraklar, binalar, köprüler, sinyaller ve trafik. Hat boyunca öbek öbek kurulur.
import * as T from '../vendor/three.module.min.js';
import {Yapici,HatYapici,R,kat,doku,sigdir,koyuMu,YAZI} from './yapici.js';
import {karma,Kara} from './hat.js';
const OB=120, w=[0,0,0];
const KX=111320*Math.cos(41.03*Math.PI/180);
export const HAVA={ acik:{sis:1}, yagmur:{sis:.55}, sis:{sis:.2}, kar:{sis:.42} };
export const SAAT={ // gök üst, gök alt/sis, güneş rengi, güneş, dolgu, gece mi
  sabah:{ust:'#6f9fc4',alt:'#f3d9bd',gun:'#ffd9ab',g:2.0,d:1.25,gece:0,y:.28}, ogle:{ust:'#3f86c4',alt:'#cfe3ee',gun:'#fff5e2',g:2.6,d:1.5,gece:0,y:.9},
  aksam:{ust:'#34508c',alt:'#e8b596',gun:'#ffb27a',g:1.6,d:1.0,gece:.55,y:.14}, gece:{ust:'#070d1c',alt:'#1b2942',gun:'#8fa8d8',g:.32,d:.42,gece:1,y:.7} };
const BINA=['#e8dccb','#dcc9ae','#d9b79a','#c9d3cf','#e6e2d8','#cfa98d','#b9c4c9','#ead9a8','#d3b6b0','#f0ece2'];
const YERLER=[['Ayasofya',28.9800,41.0086,'cami',30,4,'#c98f76'],['Sultanahmet Camii',28.9768,41.0054,'cami',28,6,'#b9bcc0'],['Süleymaniye Camii',28.9640,41.0162,'cami',29,4,'#c9c3b4'],['Yeni Cami',28.9718,41.0170,'cami',19,2,'#beb8aa'],['Fatih Camii',28.9498,41.0197,'cami',24,2,'#c8c1b2'],['Mihrimah Sultan Camii',28.9357,41.0294,'cami',19,1,'#c8c1b2'],['Eyüpsultan Camii',28.9337,41.0479,'cami',17,2,'#d0c9ba'],['Büyük Çamlıca Camii',29.0706,41.0344,'cami',36,6,'#dcdad2'],['Galata Kulesi',28.9742,41.0256,'kule',0,0,'#b9a58a'],['Kız Kulesi',29.0041,41.0211,'kiz',0,0,'#e6ddcb'],['Çamlıca Kulesi',29.0665,41.0180,'cam',0,0,'#d9dcde'],['Haydarpaşa Garı',29.0190,40.9966,'gar',0,0,'#c9b48f']];
const GOKDELEN=[[28.9995,41.068,900],[29.012,41.078,1100],[29.018,41.108,1100],[29.106,40.993,1100],[29.113,41.0,900],[28.995,41.064,700]];

export class Dunya{
  constructor(sahne,ag,hat,ay){ this.sahne=sahne; this.hat=hat; this.ay=ay; this.kok=new T.Group(); sahne.add(this.kok); this.kara=new Kara(ag,hat); this.S=SAAT[ay.saat]; this.obek=new Map(); this.durak=new Map(); this.kuyruk=[];
    const gece=this.S.gece;
    this.mL=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}); this.mI=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    this.mC=new T.MeshLambertMaterial({color:'#9fb9c2',transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false});
    const [cd,ce]=this.cephe(); this.mB=new T.MeshLambertMaterial({vertexColors:true,map:cd,emissiveMap:ce,emissive:'#ffffff',emissiveIntensity:gece*.95,side:T.DoubleSide});
    this.suY=t=>-(hat.h.tur==='metrobus' && t>28.6?0:0);
    this.kopruBul(); this.gokKur(); this.suKur(); this.yerleriKur(); this.sinyalHavuz(); this.trafikKur(); this.yagisKur(); this.levha=new Map(); }
  // ---- gök, ışık, su
  gokKur(){ const S=this.S; const kapali=this.ay.hava==='acik'?0:.62; const gri=new T.Color(S.gece>.9?'#141b28':S.gece?'#8a7f86':'#b4bec4'); this.ust=new T.Color(S.ust).lerp(gri,kapali); this.alt=new T.Color(S.alt).lerp(gri,kapali);
    this.gokM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{u:{value:this.ust},a:{value:this.alt},g:{value:new T.Vector3(.5,S.y,-.6).normalize()},gr:{value:new T.Color(S.gun)},gk:{value:kapali?0:(S.gece>.9?.35:1)},yl:{value:S.gece>.9&&!kapali?1:0}},
      vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader:`varying vec3 d;uniform vec3 u,a,g,gr;uniform float gk,yl;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5);}
      void main(){vec3 n=normalize(d);float t=pow(clamp(n.y,0.,1.),.45);vec3 c=mix(a,u,t);float s=max(dot(n,g),0.);c+=gr*(pow(s,900.)*1.4+pow(s,9.)*.16)*gk;
      float b=sin(n.x*5./(n.y+.18)+sin(n.z*3./(n.y+.18))*1.4)*sin(n.z*4./(n.y+.18)+1.);c=mix(c,mix(a,vec3(1.),.45),smoothstep(.35,1.,b)*.30*smoothstep(.02,.2,n.y)*(1.-yl));
      vec3 q=floor(n*190.);c+=yl*step(.9975,h(q))*smoothstep(.05,.4,n.y)*.8;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`}); this.gok=new T.Mesh(new T.SphereGeometry(100,24,16),this.gokM); this.gok.frustumCulled=false; this.gok.renderOrder=-10; this.kok.add(this.gok);
    this.hemi=new T.HemisphereLight('#dfe9f2','#8d877c',1); this.gunes=new T.DirectionalLight(S.gun,1); this.gunes.position.set(.5,Math.max(.35,S.y),-.6).multiplyScalar(100); this.kok.add(this.hemi,this.gunes,this.gunes.target); this.sahne.fog=new T.Fog('#000',5,400); this.yy=null; }
  isik(s,zaman,dt){ // tünel/yüzey geçişi
    const h=this.hat,u=h.yuzey(s),on=h.yuzey(s+60); const hedef=u?1:on?.18:0; this.yy=this.yy===null?hedef:this.yy+(hedef-this.yy)*Math.min(1,dt*1.6); const y=this.yy,S=this.S; const ist=!u&&!!h.duraktaMi(s);
    this.ist=(this.ist||0)+((ist?1:0)-(this.ist||0))*Math.min(1,dt*2);
    const simsek=this.simsek>0?(this.simsek-=dt,2.2):0; this.hemi.intensity=(1.5+this.ist*1.7)*(1-y)+(S.d*1.35+simsek)*y; this.hemi.color.set('#fff3e2').lerp(new T.Color(S.gece>.9?'#7e97c9':'#e4eef6'),y); this.gunes.intensity=S.g*y*(this.ay.hava==='acik'?1:.35);
    const f=this.sahne.fog; f.color.set('#0b0d0f').lerp(this.alt,y); f.near=12+y*60*HAVA[this.ay.hava].sis; f.far=360+y*(1100*HAVA[this.ay.hava].sis-120); this.sahne.background=f.color; this.gok.visible=y>.03; }
  suKur(){ const m=new T.MeshPhongMaterial({color:this.S.gece>.9?'#10243a':this.S.gece?'#4c5f7c':'#2f7390',specular:this.S.gun,shininess:60}); 
    const n=doku(128,128,(g,W)=>{ const im=g.createImageData(W,W); for(let y=0;y<W;y++)for(let x=0;x<W;x++){ const a=x/W*6.283,b=y/W*6.283; const h=Math.sin(a*3+Math.sin(b*2)*1.5)*.5+Math.sin(b*5+Math.sin(a*3))*.35+Math.sin((a+b)*7)*.2; const i=(y*W+x)*4; im.data[i]=128+h*40; im.data[i+1]=128+Math.cos(b*4+a)*38; im.data[i+2]=235; im.data[i+3]=255; } g.putImageData(im,0,0); }); n.colorSpace=T.NoColorSpace; n.wrapS=n.wrapT=T.RepeatWrapping; n.repeat.set(220,220); m.normalMap=n; m.normalScale.set(.6,.6);
    this.su=new T.Mesh(new T.PlaneGeometry(4000,4000),m); this.su.rotation.x=-Math.PI/2; this.kok.add(this.su); this.suN=n; this.sy=-5; }
  suSev(s){ const k=this.kopru.find(k=>s>k.a-500&&s<k.b+500); return !k?-4.5:k.buyuk?-48:-11; }
  kopruBul(){ const h=this.hat; this.kopru=[]; let a=-1; const at=s=>{ h.yer(s,0,w); return h.yuzey(s)&&!this.kara.karaMi(w[0],-w[1]); }; for(let s=0;s<h.L;s+=12){ const x=at(s); if(x&&a<0)a=s; if(!x&&a>=0){ if(s-a>170) this.kopru.push({a,b:s,buyuk:s-a>750&&s-a<2200&&h.h.tur==='metrobus'}); a=-1; } } }
  // ---- cephe dokusu: 4 stil yan yana
  cephe(){ const N=4,W=512,H=512; const kr=karma(5); const isik=[]; const ciz=(gg,ei)=>{ let k=0; gg.fillStyle=ei?'#000':'#fff'; gg.fillRect(0,0,W,H); for(let st=0;st<N;st++) for(let y=0;y<8;y++) for(let x=0;x<4;x++){ const px=st*128+x*32,py=y*64; const on=ei?isik[k++]:(isik.push(kr()<.42?(kr()<.8?'#ffc978':'#d6e6ff'):null),0);
        const r=st===0?[7,14,18,30]:st===1?[4,12,24,34]:st===2?[1,6,30,46]:[9,16,14,28]; if(ei){ if(on){ gg.fillStyle=on; gg.globalAlpha=.55+((x*7+y*13)%5)*.09; gg.fillRect(px+r[0]+1,py+r[1]+1,r[2]-2,r[3]-2); gg.globalAlpha=1; } }
        else { if(st===1){ gg.fillStyle='#c9c4ba'; gg.fillRect(px+1,py+48,30,9); gg.fillStyle='#8d8d8a'; gg.fillRect(px+1,py+46,30,2);} gg.fillStyle='#f7f5f0'; gg.fillRect(px+r[0]-2,py+r[1]-2,r[2]+4,r[3]+4); gg.fillStyle=st===2?'#6d8a9c':'#54626b'; gg.fillRect(px+r[0],py+r[1],r[2],r[3]); gg.fillStyle='rgba(255,255,255,.16)'; gg.fillRect(px+r[0],py+r[1],r[2]*.45,r[3]); if(st===3){ gg.fillStyle='#9a5b44'; gg.fillRect(px+r[0]-6,py+r[1],4,r[3]); gg.fillRect(px+r[0]+r[2]+2,py+r[1],4,r[3]); } gg.fillStyle='rgba(0,0,0,.07)'; gg.fillRect(px,py+61,32,3); } } };
    const a=doku(W,H,g=>ciz(g,0)), b=doku(W,H,g=>ciz(g,1)); for(const t of[a,b]){ t.wrapT=T.RepeatWrapping; t.wrapS=T.ClampToEdgeWrapping; } return [a,b]; }
  bina(B,D,x,z,a,en,boy,kat_,renk,stil,cati){ // B: dokulu, D: düz
    const c=Math.cos(a),q=Math.sin(a); const P=(u,v,y)=>[x+c*u-q*v,y,z+q*u+c*v]; const H=kat_*3.1,y0=-9; const e=en/2,b=boy/2; const r=R(renk);
    const yuz=(p,s,g,k)=>{ const n=Math.max(1,Math.min(4,Math.round(g/3.6))); const u0=stil*.25+.002,u1=stil*.25+n*.0625-.002; const A=[p[0],0,p[2]],C=[s[0],0,s[2]]; B.q(A,C,[C[0],H,C[2]],[A[0],H,A[2]],kat(r,k),[u0,0,u1,kat_/8]); D.q([A[0],y0,A[2]],[C[0],y0,C[2]],C,A,kat(r,.5)); };
    const p=[P(-e,-b,0),P(e,-b,0),P(e,b,0),P(-e,b,0)]; 
    // uzun yüzleri ikiye böl ki pencereler gerilmesin
    const bol=(p,s,g,k)=>{ const n=Math.ceil(g/14.4); for(let i=0;i<n;i++){ const f=i/n,f2=(i+1)/n; const m=t=>[p[0]+(s[0]-p[0])*t,0,p[2]+(s[2]-p[2])*t]; yuz(m(f),m(f2),g/n,k); } };
    bol(p[0],p[1],en,.92); bol(p[1],p[2],boy,1); bol(p[2],p[3],en,.92); bol(p[3],p[0],boy,1);
    if(cati==='kiremit'){ const t=H+2.2,o=.5; const A=P(-e-o,-b-o,H),Bb=P(e+o,-b-o,H),C=P(e+o,b+o,H),E=P(-e-o,b+o,H),M=P(0,-b*.45,t),N=P(0,b*.45,t); const k=R('#a8523a'); D.q(A,E,N,M,k); D.q(C,Bb,M,N,kat(k,.88)); D.q(A,Bb,M,M,kat(k,.8)); D.q(C,E,N,N,kat(k,.8)); }
    else { D.q(P(-e,-b,H),P(e,-b,H),P(e,b,H),P(-e,b,H),R('#8f8b84')); const k=R('#77736c'); D.kutu(x-1.6,H,z-1.6,x+1.6,H+2.4,z+1.6,k); } }
  agac(D,x,z,b,t,y=-.3){ const g=R(t?'#2f4d33':['#55753f','#6b8443','#4b6b3e'][(Math.abs(x*7)|0)%3]); const go=R('#5a4636'); D.kutu(x-.13,y,z-.13,x+.13,y+b*.4,z+.13,go); const kon=(y0,y1,r,c)=>{ let on=null; for(let i=0;i<=6;i++){ const a=i/6*6.283; const p=[x+Math.cos(a)*r,y0,z+Math.sin(a)*r]; if(on) D.q(on,p,[x,y1,z],[x,y1,z],kat(c,.8+.25*Math.cos(a))); on=p; } };
    if(t) kon(y+b*.1,y+b*1.35,b*.13,g); else { kon(y+b*.3,y+b*1.05,b*.36,g); const r=b*.33; let on=null; for(let i=0;i<=6;i++){ const a=i/6*6.283; const p=[x+Math.cos(a)*r*1.1,y+b*.55,z+Math.sin(a)*r*1.1],q=[x+Math.cos(a)*r*.5,y+b*.3,z+Math.sin(a)*r*.5]; if(on) D.q(on[1],q,p,on[0],kat(g,.75)); on=[p,q]; } } }
  // ---- öbekler
  obekKur(k){ const h=this.hat,s0=k*OB,s1=Math.min(h.L-8,s0+OB); if(s1<=s0) return null; h.yer(s0+OB/2,0,w); const ox=w[0],oz=w[1]; const L=new HatYapici(h,ox,oz),I=new HatYapici(h,ox,oz),B=new Yapici(true); const kr=karma(k*7919+13);
    let a=s0; while(a<s1-.01){ const u=h.yuzey(a+.5); let b=a; while(b<s1&&h.yuzey(b+.5)===u) b+=4; b=Math.min(b,s1); u?this.yuzeyKesim(L,I,B,a,b,kr,ox,oz):this.tunelKesim(L,I,a,b); a=b; }
    const g=new T.Group(); g.position.set(ox,0,oz); const ek=(Y,m)=>{ if(!Y.bos){ const e=new T.Mesh(Y.geo(),m); g.add(e); } }; ek(L,this.mL); ek(I,this.mI); ek(B,this.mB);
    for(const t of h.tabela) if(t.s>=s0&&t.s<s1&&!h.duraktaMi(t.s)) g.add(this.hizLevha(t,ox,oz));
    this.kok.add(g); return g; }
  ray(L,s0,s1,yan,koyu){ const h=this.hat,y=v=>typeof yan==='function'?yan(v):yan, st=h.zemin; const e=.7175; const ry=st==='ray'||koyu?.0:-.155; const p=R('#8f9396'),t=R('#4a4038');
    for(const q of[-e,e]) L.serit(s0,s1,8,s=>{ const m=y(s)+q; return [[m-.05,ry-.15],[m-.04,ry],[m+.04,ry],[m+.05,ry-.15]]; },(j)=>j===1?p:t);
    if(st==='ray'||koyu){ const tr=R(koyu?'#5d5c58':'#a09a8e'); for(let s=Math.ceil(s0/.7)*.7;s<s1;s+=.7){ const m=y(s); L.q(L.v(s-.13,m-1.25,-.16),L.v(s-.13,m+1.25,-.16),L.v(s+.13,m+1.25,-.16),L.v(s+.13,m-1.25,-.16),tr); } } }
  tunelKesim(L,I,s0,s1){ const h=this.hat; this.ray(L,s0,s1,0,1); const mod=s=>{ const q=Math.abs(((s%14)+14)%14-7)/7; return .34+.5*Math.pow(q,2.2); };
    const prof=[]; const r=2.85,cy=1.72; for(let i=0;i<=12;i++){ const a=-2.35+i*(4.70/12); prof.push([Math.sin(a)*r,cy+Math.cos(a)*r]); } const b1=R('#8d8a82'),b2=R('#817e77'),ks=R('#4b4a47');
    let a=s0; while(a<s1-.01){ const d=h.duraktaMi(a+.5); let b=Math.min(s1,a+2); if(d){ b=Math.min(s1,d.b); L.serit(a,b,10,[[-2.3,-.3],[2.3,-.3]],ks); a=b; continue; } let n=h.enYakin(a); while(b<s1&&!h.duraktaMi(b+.5)) b+=2; b=Math.min(b,s1); const e=h.D.find(d=>d.a>a&&d.a<b+2.1); if(e) b=Math.min(b,e.a); 
      L.serit(a,b,2,prof,(j,s)=>kat(((s/2|0)&1)?b1:b2,mod(s)*(j<2||j>9?.8:1))); L.serit(a,b,4,[[-2.1,-.3],[2.1,-.3]],(j,s)=>kat(ks,mod(s)*1.6));
      L.serit(a,b,4,[[-2.35,.02],[-1.7,.02],[-1.7,-.3]],(j,s)=>kat(b1,mod(s)*1.1)); for(const y of[1.3,1.5,1.72]) L.serit(a,b,6,[[2.72,y],[2.76,y+.08]],R(y===1.5?'#7a2b22':'#22262a'));
      for(let s=Math.ceil(a/14)*14;s<b;s+=14){ I.blok(s-.6,s+.6,-2.52,-2.38,2.75,2.87,R('#fff0cf')); } for(let s=Math.ceil(a/100)*100;s<b;s+=100){ I.blok(s-.25,s+.25,2.55,2.6,1.9,2.2,R('#1f9d5b')); }
      if(h.t.peron==='M') L.serit(a,b,10,[[-.04,h.t.tavan+.55],[.04,h.t.tavan+.55]],R('#6e6257')); a=b; }
    // yüzeye açılan ağız
    for(const s of[s0,s1]) if(h.yuzey(s-2)!==h.yuzey(s+2)){ const c=R('#a7a197'); L.enine(s,-14,-2.7,-.4,9,c); L.enine(s,2.7,14,-.4,9,c); L.enine(s,-2.7,2.7,4.45,9,c); I.enine(s,-2.7,2.7,4.45,4.7,R(h.renk)); } }
  yuzeyKesim(L,I,B,s0,s1,kr,ox,oz){ const h=this.hat,Z=h.zemin,K=this.kara; const kars=s=>h.karsi(s); const suVar=s=>{ h.yer(s,0,w); return !K.karaMi(w[0],-w[1]); };
    // zemin şeritleri
    const M=[-520,-300,-170,-95,-55,-30,-17,-9,9,17,30,55,95,170,300,520]; const ot=Z==='ray'?['#7f8a5e','#8b8f68']:['#a39f92','#9b988d']; const kar=this.ay.hava==='kar'; const zr=kar?[R('#dfe5e8'),R('#d3dbe0')]:ot.map(R); const ad=s1-s0>=90?30:Math.max(8,s1-s0); let on=null; const N=Math.max(1,Math.ceil((s1-s0)/ad)); const su=this.suSev(s0+OB/2);
    for(let i=0;i<=N;i++){ const s=s0+(s1-s0)*i/N; const r=M.map(m=>{ h.yer(s,m,w); const k=K.karaMi(w[0],-w[1]); return [w[0]-ox,k?-.34-(Math.abs(m)>200?.6:0):su-3,w[1]-oz]; }); if(on) for(let j=0;j<M.length-1;j++) L.q(on[j],on[j+1],r[j+1],r[j],kat(zr[(i+j)&1],.92+.16*kr())); on=r; }
    // köprü tabliyesi
    const kop=this.kopru.find(k=>k.b>s0&&k.a<s1); if(kop||suVar(s0)||suVar(s1)){ const a=kop?Math.max(s0,kop.a-20):s0,b=kop?Math.min(s1,kop.b+20):s1; const g=Z==='otoyol'?[-15.5,22]:Z==='ray'?[-7.4,3.4]:[-13,9.5]; if(b>a){ L.serit(a,b,10,[[g[0],1],[g[0],-2.4],[g[1],-2.4],[g[1],1]],R('#8f979b')); L.serit(a,b,10,[[g[0],-.36],[g[1],-.36]],R('#6c6d6c')); for(const q of g){ L.serit(a,b,10,[[q-.06,1.1],[q+.06,1.1]],R('#c8ced1')); for(let s=Math.ceil(a/2.5)*2.5;s<b;s+=2.5) L.duvar(s-.05,s+.05,q,-.3,1.1,R('#aeb6ba')); } if(!kop?.buyuk) for(let s=Math.ceil(a/40)*40;s<b;s+=40) L.blok(s-1.5,s+1.5,g[0]+2,g[1]-2,su-2,-2.4,R('#9a9d9b')); } }
    // hat yatağı
    if(Z==='ray'){ const bl=R(kar?'#c9cdcf':'#7a736a'); L.serit(s0,s1,8,s=>{ const k=kars(s); return [[k-2.9,-.4],[k-1.8,-.17],[k+1.8,-.17],[Math.min(k+1.9,-1.9),-.3],[-1.8,-.17],[1.8,-.17],[2.9,-.4]]; },(j,s)=>kat(bl,.9+.2*kr())); this.ray(L,s0,s1,0); this.ray(L,s0,s1,kars);
      for(let s=Math.ceil(s0/50)*50;s<s1;s+=50){ const d=h.duraktaMi(s); const k=kars(s); if(d&&d.ada){ continue; } const dr=R('#7f8a8f'); L.blok(s-.12,s+.12,3.1,3.34,-.4,6.6,dr); L.blok(s-.12,s+.12,k-3.34,k-3.1,-.4,6.6,dr); L.blok(s-.08,s+.08,k-3.2,3.2,6.3,6.5,dr); }
      this.tel(L,s0,s1,0,5.4); this.tel(L,s0,s1,kars,5.4);
      const cit=R('#8b9094'); for(const q of[1,-1]) L.serit(s0,s1,15,s=>{ const m=q>0?6.4+(h.duraktaMi(s)?6:0):kars(s)-6.4; return [[m,-.4],[m,1.5]]; },(j,s)=>h.duraktaMi(s)||suVar(s)?null:cit); }
    else if(Z==='otoyol'){ const as=R(kar?'#8f9498':'#55585a'),as2=R(kar?'#a2a7ab':'#4a4d50'),ciz=R('#e9e6da'); L.serit(s0,s1,10,s=>[[-15,-.27],[-2.15,-.25]],as2); L.serit(s0,s1,10,s=>[[-1.95,-.25],[kars(s)+1.95,-.25]],as); L.serit(s0,s1,10,s=>[[kars(s)+2.15,-.25],[kars(s)+15,-.27]],as2);
      for(const f of[()=>-2.05,s=>kars(s)+2.05]) L.serit(s0,s1,8,s=>{ const m=f(s); return [[m-.22,-.25],[m-.08,.65],[m+.08,.65],[m+.22,-.25]]; },R('#c4c2ba'));
      for(let s=Math.ceil(s0/12)*12;s<s1;s+=12){ for(const m of[-6.3,-10.2]) L.alt(s,s+4,m-.07,m+.07,-.235,ciz); const k=kars(s); for(const m of[6.3,10.2]) L.alt(s,s+4,k+m-.07,k+m+.07,-.235,ciz); if(!h.duraktaMi(s)&&Math.abs(k)<4.2) L.alt(s,s+5,k/2-.07,k/2+.07,-.235,R('#e8b93a')); }
      for(let s=Math.ceil(s0/45)*45;s<s1;s+=45){ const m=-15.6; L.blok(s-.1,s+.1,m-.1,m+.1,-.3,10.5,R('#83898c')); L.blok(s-.07,s+.07,m,m+3,10.3,10.45,R('#83898c')); I.blok(s-.15,s+.15,m+2.2,m+3.1,10.2,10.3,R(this.S.gece?'#ffe2ae':'#d7d9d6')); } }
    else { const yaya=Z==='yaya'; const kp=R(kar?'#c3c8cb':yaya?'#8f8a82':'#6b6a68'), kl=R(yaya?'#a29c92':'#a8a39a'), as=R(kar?'#9a9fa2':'#55575a'); const sol=s=>h.tek?-1.6:kars(s)-1.6;
      L.serit(s0,s1,8,s=>[[sol(s),-.155],[1.6,-.155]],(j,s)=>kat(kp,.92+.12*kr())); this.ray(L,s0,s1,0); if(!h.tek) this.ray(L,s0,s1,kars);
      if(yaya){ L.serit(s0,s1,4,[[-7.5,-.15],[-1.6,-.15]],(j,s)=>kat(kl,.9+.15*kr())); L.serit(s0,s1,4,[[1.6,-.15],[7.5,-.15]],(j,s)=>kat(kl,.9+.15*kr())); this.tel(L,s0,s1,0,5.2); }
      else { const sg=s=>h.duraktaMi(s)&&!h.duraktaMi(s).ada?4.9:2.0; L.serit(s0,s1,8,s=>[[sg(s),-.2],[8.6,-.2]],as); L.serit(s0,s1,8,s=>[[kars(s)-8.6,-.2],[kars(s)-(h.duraktaMi(s)&&!h.duraktaMi(s).ada?4.9:2),-.2]],as); L.serit(s0,s1,8,[[8.6,-.2],[8.6,-.05],[11.6,-.05]],kl); L.serit(s0,s1,8,s=>[[kars(s)-11.6,-.05],[kars(s)-8.6,-.05],[kars(s)-8.6,-.2]],kl);
        for(let s=Math.ceil(s0/10)*10;s<s1;s+=10){ if(h.duraktaMi(s)) continue; L.alt(s,s+4,5.3,5.42,-.19,R('#dedad0')); } this.tel(L,s0,s1,0,5.2); this.tel(L,s0,s1,kars,5.2); }
      for(let s=Math.ceil(s0/32)*32;s<s1;s+=32){ const m=yaya?6.9:9; const dr=R('#4c555a'); if(!suVar(s)){ L.blok(s-.08,s+.08,m-.08,m+.08,-.2,6.2,dr); const n=h.tek?-m:kars(s)-9; L.blok(s-.08,s+.08,n-.08,n+.08,-.2,6.2,dr); L.blok(s-.02,s+.02,n,m,5.5,5.53,dr); I.blok(s-.2,s+.2,m-.9,m-.3,6.05,6.2,R(this.S.gece?'#ffdf9e':'#cfd2cf')); } } }
    // yapılar ve ağaçlar
    const ic=Z==='yaya'?8.2:Z==='sokak'?12.4:Z==='otoyol'?21:13; const sol0=s=>(h.tek?0:Math.min(0,kars(s))), sag0=s=>Math.max(0,h.tek?0:kars(s));
    const pay=Z==='yaya'?7.4:Z==='sokak'?11.4:Z==='otoyol'?17:8; // yapı ile iz arası en az mesafe
    const bosMu=(s,m,r,l=r)=>{ for(const [a,b] of[[0,0],[l,r],[-l,r],[l,-r],[-l,-r]]){ h.yer(s+a,m+b,w); const x=w[0],y=-w[1]; if(!K.karaMi(x,y)||h.izUzak(x,y)<pay) return false; } h.yer(s,m,w); for(const e of this.anit) if(Math.hypot(e.x-w[0],e.y+w[1])<e.r+Math.max(r,l)) return false; return true; };
    const D=L; const dug=(s,m,sira)=>{ const lat=41.03+(-w[1]+h.o[1])/110950,lon=29+(w[0]+h.o[0])/KX; let gk=0; for(const g of GOKDELEN){ const e=Math.hypot((lon-g[0])*KX,(lat-g[1])*110950); if(e<g[2]) gk=1; } return gk; };
    for(const q of[-1,1]){ let s=s0+3; while(s<s1-3){ const en=(Z==='yaya'?9:11)+kr()*9; for(let sira=0;sira<3;sira++){ const der=11+kr()*6; const m=q*(ic+der/2+sira*(Z==='yaya'?20:25)+(sira?kr()*8:0)+(Z==='yaya'||Z==='sokak'?0:kr()*7))+(q>0?sag0(s):sol0(s)); const sm=s+en/2; const p=kr(); if(p<(Z==='ray'?.24:Z==='otoyol'?.2:.06)){ if(bosMu(sm,m,3)) for(let t=0;t<3;t++){ h.yer(sm+(kr()-.5)*en,m+(kr()-.5)*9,w); this.agac(D,w[0]-ox,w[1]-oz,5+kr()*5,kr()<.3); } continue; }
          if(!bosMu(sm,m,der*.5,en*.5)) continue; h.yer(sm,m,w); const gk=dug(sm,m); let kt=Z==='yaya'?4+(kr()*2|0):3+(kr()*4|0)+(sira?(kr()*3|0):0); let st=(kr()*2|0), ct=kt<6&&kr()<.6?'kiremit':'duz', rn=BINA[kr()*BINA.length|0]; if(Z==='yaya'){ st=3; ct='duz'; } if(gk&&sira&&kr()<.4){ kt=18+(kr()*26|0); st=2; ct='duz'; rn=['#a9bcc9','#c3cdd2','#8fa3ae'][kr()*3|0]; }
          this.bina(B,D,w[0]-ox,w[1]-oz,-w[2],der,en-(Z==='yaya'?.1:1.2),kt,rn,st,ct); 
          if(sira===0&&(Z==='sokak'||Z==='yaya')){ const mm=m-q*(der/2+.05),e=en/2-1; const rk=R(['#8e2f2a','#1f5a66','#c98b2b','#36573b','#3b3f63','#a63d5f'][kr()*6|0]); D.blok(sm-e,sm+e,Math.min(mm,mm-q*1.1),Math.max(mm,mm-q*1.1),2.7,2.95,rk); I.duvar(sm-e,sm+e,mm-q*.02,.1,2.6,this.S.gece?R('#f3cd8b'):kat(R('#52636b'),.8)); } }
        s+=en+(kr()<.12&&Z!=='yaya'?9:.4); } }
    if(Z!=='yaya'&&Z!=='otoyol') for(let s=s0+4;s<s1;s+=Z==='ray'?13:16){ for(const q of[-1,1]){ const m=(q>0?sag0(s):sol0(s))+q*(Z==='ray'?9.2:11); if(kr()<.6&&!h.duraktaMi(s)&&K.karaMi((h.yer(s,m,w),w[0]),-w[1])&&h.izUzak(w[0],-w[1])>8){ h.yer(s,m,w); this.agac(D,w[0]-ox,w[1]-oz,3.6+kr()*2.6,Z==='ray'&&kr()<.35,-.1); } } }
    // mahalle camisi
    if(kr()<.16){ const q=kr()<.5?-1:1,m=q*(70+kr()*50),s=s0+60; if(bosMu(s,m,14)){ h.yer(s,m,w); this.cami(D,w[0]-ox,w[1]-oz,8.5,1,'#cfc8b8'); } } }
  tel(L,s0,s1,yan,y){ const f=typeof yan==='function'?yan:()=>yan; L.serit(s0,s1,10,s=>[[f(s)-.018,y],[f(s)+.018,y+.02]],R('#3b3734')); L.serit(s0,s1,10,s=>{ const q=((s%50)/50-.5)*2; return [[f(s)-.015,y+.75-.35*(1-q*q)],[f(s)+.015,y+.77-.35*(1-q*q)]]; },R('#3b3734')); }
  // ---- anıt yapılar
  kubbe(D,x,y,z,r,c,yas=1){ const N=12,M=5; for(let j=0;j<M;j++)for(let i=0;i<N;i++){ const f=(a,b)=>{ const t=b/M*Math.PI/2,u=a/N*6.2832; return [x+Math.cos(u)*Math.cos(t)*r,y+Math.sin(t)*r*yas,z+Math.sin(u)*Math.cos(t)*r]; }; D.q(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),kat(c,.78+.25*Math.cos(i/N*6.28)+j*.02)); } }
  silindir(D,x,y0,y1,z,r0,r1,c,N=10){ for(let i=0;i<N;i++){ const a=i/N*6.2832,b=(i+1)/N*6.2832; D.q([x+Math.cos(a)*r0,y0,z+Math.sin(a)*r0],[x+Math.cos(b)*r0,y0,z+Math.sin(b)*r0],[x+Math.cos(b)*r1,y1,z+Math.sin(b)*r1],[x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1],kat(c,.82+.22*Math.cos(a+.5))); } }
  cami(D,x,z,r,mn,renk){ const c=R(renk),k=R('#7d8a93'),y=-.4; D.kutu(x-r,y,z-r,x+r,y+r*.8,z+r,c); this.silindir(D,x,y+r*.8,y+r*1.1,z,r*.72,r*.7,c,12); this.kubbe(D,x,y+r*1.1,z,r*.7,k,.8); this.silindir(D,x,y+r*1.62,y+r*1.95,z,.12+r*.01,.05,R('#d8b45a'),5);
    if(r>12){ for(const[a,b] of[[1,0],[-1,0],[0,1],[0,-1]]) this.kubbe(D,x+a*r*.62,y+r*.72,z+b*r*.62,r*.44,k,.75); for(const[a,b] of[[1,1],[-1,1],[1,-1],[-1,-1]]) this.kubbe(D,x+a*r*.8,y+r*.8,z+b*r*.8,r*.2,k); }
    const mh=r>12?r*2.1:r*2.6, yr=[[1.12,1.12],[-1.12,1.12],[1.12,-1.12],[-1.12,-1.12],[1.12,2.3],[-1.12,2.3]]; for(let i=0;i<mn;i++){ const mx=x+yr[i][0]*r,mz=z+yr[i][1]*r,q=r>12?1.5:.75; this.silindir(D,mx,y,y+mh*.8,mz,q,q*.8,c,8); for(const t of(r>12?[.45,.6,.76]:[.7])) this.silindir(D,mx,y+mh*t,y+mh*t+q*.8,mz,q*1.1,q*1.5,c,8); this.silindir(D,mx,y+mh*.8,y+mh,mz,q*.85,.03,k,8); } }
  yerleriKur(){ const h=this.hat; this.anit=[]; for(const[ad,lon,lat,tip,r,mn,rn] of YERLER){ const x=(lon-29)*KX-h.o[0],y=(lat-41.03)*110950-h.o[1]; let m=1e9; for(let i=0;i<h.n;i+=8) if(h.U[i]) m=Math.min(m,Math.hypot(h.X[i]-x,h.Y[i]-y)); if(m>1900||m<14) continue; const D=new Yapici(); const c=R(rn);
      if(tip==='cami') this.cami(D,0,0,m<r*1.5?m/1.7:r,mn,rn);
      else if(tip==='kule'){ this.silindir(D,0,0,46,0,8.2,7.8,c,16); this.silindir(D,0,46,47.5,0,7.8,9.2,c,16); this.silindir(D,0,47.5,53,0,7.4,7.2,c,16); this.silindir(D,0,53,66,0,7.9,.1,R('#5e6d78'),16); }
      else if(tip==='kiz'){ D.kutu(-22,-5,-16,22,1.2,16,R('#8c8a82')); D.kutu(-12,1,-7,12,7,7,c); this.silindir(D,-6,1,19,0,4.4,4,c,8); this.kubbe(D,-6,19,0,3.8,R('#7d8a93')); }
      else if(tip==='cam'){ this.silindir(D,0,0,150,0,11,7,c,12); this.silindir(D,0,150,225,0,17,13,R('#aebbc4'),14); this.silindir(D,0,225,360,0,6,.6,c,8); }
      else { D.kutu(-52,0,-14,52,22,14,c); D.kutu(-52,22,-14,52,29,14,R('#6d5a50')); for(const q of[-50,50]){ this.silindir(D,q,0,30,14,6,6,c,10); this.silindir(D,q,30,42,14,6.6,.1,R('#59616a'),10); } }
      const e=new T.Mesh(D.geo(),this.mL); const kr=this.kara.karaMi(x,y); e.position.set(x,kr?0:this.suSev(0)+1,-y); this.kok.add(e); this.anit.push({ad,x,y,r:tip==='cami'?r*1.4:tip==='gar'?55:13}); }
    for(const k of this.kopru){ const D=new HatYapici(h,0,0),c=R('#a9b0b4'); const su=k.buyuk?-50:-13; if(k.buyuk){ const T0=k.a+10,T1=k.b-10; for(const s of[T0,T1]) for(const m of[-17,23.5]){ D.blok(s-3.5,s+3.5,m-2,m+2,su,105,c); } for(const s of[T0,T1]) for(const y of[-9,50,98]) D.blok(s-2,s+2,-17,23.5,y,y+5,c);
          for(const m of[-17,23.5]){ const y=s=>{ const q=(s-(T0+T1)/2)/((T1-T0)/2); return 6+96*q*q; }; D.serit(T0,T1,24,s=>[[m-.35,y(s)],[m+.35,y(s)+.5]],R('#8d979d')); for(let s=T0+22;s<T1;s+=22) D.duvar(s-.08,s+.08,m,0,y(s),R('#9aa3a8')); D.serit(T0-240,T0,30,s=>{ const f=(T0-s)/240; return [[m-.35,102*(1-f)],[m+.35,102*(1-f)+.5]]; },R('#8d979d')); D.serit(T1,T1+240,30,s=>{ const f=(s-T1)/240; return [[m-.35,102*(1-f)],[m+.35,102*(1-f)+.5]]; },R('#8d979d')); } }
      else if(h.id==='M2'){ const o=(k.a+k.b)/2; for(const f of[-.28,.28]){ const s=o+(k.b-k.a)*f; for(const m of[-9,5]) D.blok(s-1.3,s+1.3,m-.9,m+.9,su,38,R('#d9d3c4')); for(const m of[-9,5]) for(let j=1;j<=8;j++) for(const q of[-1,1]){ const a=D.v(s,m,37-j*1.2),b=D.v(s+q*j*9,m*.8,.6); D.q(a,[a[0],a[1]+.25,a[2]],[b[0],b[1]+.25,b[2]],b,R('#e6e2d8')); } } }
      if(!D.bos){ const e=new T.Mesh(D.geo(),this.mL); this.kok.add(e); } } }
  // ---- levhalar
  hizLevha(t,ox,oz){ const h=this.hat; let m=this.levha.get(t.v); if(!m){ m=new T.MeshBasicMaterial({map:doku(64,64,(g)=>{ g.fillStyle='#f4f2ea'; g.fillRect(0,0,64,64); g.fillStyle='#17181a'; g.fillRect(0,0,64,5); g.fillRect(0,59,64,5); g.fillRect(0,0,5,64); g.fillRect(59,0,5,64); g.textAlign='center'; g.textBaseline='middle'; g.font=`700 ${t.v>99?32:42}px ${YAZI}`; g.fillText(t.v,32,34); }),side:T.DoubleSide}); this.levha.set(t.v,m); }
    const q=h.zemin==='otoyol'?-2.2:h.yuzey(t.s)?2.45:2.2; const e=new T.Mesh(Dunya.kare,m); h.yer(t.s,q,w); e.position.set(w[0]-ox,h.yuzey(t.s)?2.4:2.2,w[1]-oz); e.rotation.y=w[2]; e.scale.set(.62,.62,1); return e; }
  // ---- sinyaller (havuz)
  sinyalHavuz(){ this.sh=[]; const tram=this.hat.h.tur==='tramvay'; const g0=new Yapici(); g0.kutu(-.2,-.62,-.08,.2,.62,.08,R('#15171a'),1); g0.kutu(-.05,-3.2,-.05,.05,-.6,.05,R('#6d7478')); const G=g0.geo(),C=new T.CircleGeometry(tram?.1:.115,14); for(let i=0;i<5;i++){ const g=new T.Group(); g.add(new T.Mesh(G,this.mL)); g.lam=['#ff2a1a','#ffc21a','#22e06a'].map((r,j)=>{ const m=new T.MeshBasicMaterial({color:r,fog:false}); const e=new T.Mesh(C,m); e.position.set(0,.4-j*.4,.095); if(tram){ e.scale.set(j===0?1.3:.5,j===0?.5:j===2?1.3:.9,1); m.color.set('#f4f6ff'); } e.r=m.color.clone(); g.add(e); return e; });
      const h=new T.Mesh(new T.CircleGeometry(.55,16),new T.MeshBasicMaterial({transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending,fog:false})); h.position.z=.1; g.add(h); g.hal=h; g.visible=false; this.kok.add(g); this.sh.push(g); } }
  sinyalCiz(s){ const h=this.hat; let i=h.sinyal.findIndex(x=>x.s>s-8); this.sh.forEach((g,j)=>{ const x=i<0?null:h.sinyal[i+j]; g.visible=!!x&&x.s-s<620; if(!g.visible) return; const yu=h.yuzey(x.s); h.yer(x.s,yu?2.5:2.12,w); g.position.set(w[0],yu?3:2.9,w[1]); g.rotation.y=w[2]; const a={k:0,s:1,y:2}[x.renk]; g.lam.forEach((e,k)=>{ e.material.color.copy(e.r).multiplyScalar(k===a?1:.07); }); g.hal.position.y=.4-a*.4; g.hal.material.color.copy(g.lam[a].r); }); }
  // ---- karayolu trafiği ve yayalar
  trafikKur(){ const h=this.hat; this.tr=[]; const Z=h.zemin; if(Z!=='otoyol'&&Z!=='sokak') return; const Y=new Yapici(); const c=[1,1,1]; Y.kutu(-.88,.28,-2.1,.88,.85,2.1,c,1); const k=[.12,.14,.16]; Y.kutu(-.76,.85,-.95,.76,1.38,1.35,k); Y.kutu(-.74,1.38,-.7,.74,1.42,1.15,c); for(const x of[-.85,.65])for(const z of[-1.55,1.05]) Y.kutu(x,0,z,x+.2,.6,z+.55,[.03,.03,.03]);
    const I=new Yapici(); for(const x of[-.75,.45]){ I.kutu(x,.55,-2.13,x+.3,.72,-2.1,R('#fff3d2')); I.kutu(x,.6,2.1,x+.3,.74,2.13,R('#e01b12')); }
    const N=Z==='otoyol'?46:16; this.trM=new T.InstancedMesh(Y.geo(),this.mL,N); this.trI=new T.InstancedMesh(I.geo(),this.mI,N); const kr=karma(3),rn=['#f2f2f0','#d9dadb','#1d2126','#8c9196','#9c1f24','#23406b','#f4c21b','#f2f2f0','#5c6166']; const co=new T.Color(); for(let i=0;i<N;i++){ const yon=i%2?1:-1,ser=(i>>1)%(Z==='otoyol'?3:1); this.tr.push({ds:-250+kr()*1000,yon,ser,v:Z==='otoyol'?(13+kr()*9+ser*2):(6+kr()*4)}); this.trM.setColorAt(i,co.set(rn[kr()*rn.length|0])); } this.trM.frustumCulled=this.trI.frustumCulled=false; this.kok.add(this.trM,this.trI); this.trS=0; }
  trafik(s,dt){ if(!this.trM) return; const h=this.hat,o=this.trS||s; this.trS=s; const oto=h.zemin==='otoyol'; const Mt=new T.Matrix4(),q=new T.Quaternion(),e=new T.Vector3(0,1,0),p=new T.Vector3(),b=new T.Vector3(1,1,1); const ile=[...this.tr].sort((a,b)=>a.ds-b.ds);
    this.tr.forEach((a,i)=>{ a.ds+=a.yon*a.v*dt-(s-o); if(a.ds>760) a.ds-=1000; if(a.ds<-240) a.ds+=1000; const S=s+a.ds; if(S<5||S>h.L-20||!h.yuzey(S)){ Mt.makeScale(0,0,0); } else { const k=h.karsi(S); const m=oto?(a.yon<0?-4.3-a.ser*3.9:k+4.3+a.ser*3.9):(a.yon>0?7:k-7); h.yer(S,m,w); p.set(w[0],-.24,w[1]); q.setFromAxisAngle(e,w[2]+(a.yon>0?0:Math.PI)); Mt.compose(p,q,b); } this.trM.setMatrixAt(i,Mt); this.trI.setMatrixAt(i,Mt); }); this.trM.instanceMatrix.needsUpdate=this.trI.instanceMatrix.needsUpdate=true; }
  yagisKur(){ if(this.ay.hava!=='yagmur'&&this.ay.hava!=='kar') return; const kar=this.ay.hava==='kar',N=kar?900:1100,p=new Float32Array(N*(kar?3:6)); this.yk=[]; for(let i=0;i<N;i++) this.yk.push([Math.random()*50-25,Math.random()*18,Math.random()*50-25]); const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(p,3)); this.yag=kar?new T.Points(g,new T.PointsMaterial({color:'#ffffff',size:.09,transparent:true,opacity:.9})):new T.LineSegments(g,new T.LineBasicMaterial({color:'#c6d6e2',transparent:true,opacity:.35})); this.yag.frustumCulled=false; this.kok.add(this.yag); }
  yagis(kam,vx,vz,dt){ if(!this.yag) return; this.yag.visible=this.yy>.6; if(!this.yag.visible) return; const kar=this.ay.hava==='kar',vy=kar?2.2:15; this.yag.position.copy(kam.position); this.yag.position.y-=6; const a=this.yag.geometry.attributes.position.array; const sar=(x)=>((x+25)%50+50)%50-25; let k=0; for(const d of this.yk){ d[1]-=vy*dt; if(d[1]<0)d[1]+=18; d[0]=sar(d[0]-vx*dt+(kar?Math.sin(d[1])*dt:0)); d[2]=sar(d[2]-vz*dt); a[k++]=d[0];a[k++]=d[1];a[k++]=d[2]; if(!kar){ a[k++]=d[0]+vx*.022;a[k++]=d[1]+.5;a[k++]=d[2]+vz*.022; } } this.yag.geometry.attributes.position.needsUpdate=true; }
  // ---- her kare
  guncelle(s,kam,dt,hemen){ const h=this.hat,u=h.yuzey(s)||h.yuzey(s+300); const il=u?Math.min(900,1100*HAVA[this.ay.hava].sis+100):400; const a=Math.max(0,Math.floor((s-200)/OB)),b=Math.floor(Math.min(h.L-10,s+il)/OB); for(const[k,g] of this.obek) if(k<a-1||k>b+1){ this.sil(g); this.obek.delete(k); }
    let is=0; for(let k=a;k<=b;k++) if(!this.obek.has(k)){ this.obek.set(k,this.obekKur(k)); if(!hemen&&++is>=1) break; }
    for(const[i,g] of this.durak){ const d=h.D[i]; if(d.b<s-260||d.a>s+il+80){ this.sil(g); this.durak.delete(i); } } if(!is||hemen) for(const d of h.D) if(d.b>s-240&&d.a<s+il&&!this.durak.has(d.i)){ this.durak.set(d.i,this.durakKur(d)); if(!hemen) break; }
    this.isik(s,0,hemen?9:dt); this.gok.position.copy(kam.position); this.su.visible=this.yy>.02; if(this.su.visible){ this.sy+=(this.suSev(s)-this.sy)*Math.min(1,hemen?1:dt*.8); this.su.position.set(Math.round(kam.position.x/200)*200,this.sy,Math.round(kam.position.z/200)*200); this.suN.offset.x+=dt*.01; this.suN.offset.y+=dt*.006; }
    if(this.ay.hava==='yagmur'&&this.yy>.8&&Math.random()<dt*.02){ this.simsek=.12; this.gokGurultu?.(); }
    this.sinyalCiz(s); }
  sil(g){ if(!g) return; this.kok.remove(g); g.traverse(e=>{ if(e.isMesh){ if(e.geometry!==Dunya.kare) e.geometry.dispose(); if(e.material.tek){ e.material.map?.dispose(); e.material.dispose(); } } }); }
  yokEt(){ for(const g of this.obek.values()) this.sil(g); for(const g of this.durak.values()) this.sil(g); this.sahne.remove(this.kok); this.kok.traverse(e=>{ e.geometry?.dispose?.(); }); }
}
Dunya.kare=new T.PlaneGeometry(1,1);
