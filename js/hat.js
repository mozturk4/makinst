// Hat geometrisi: gerçek koordinatlardan yumuşatılmış eksen, kurp, hız sınırı, tünel/yüzey bilgisi.
export const TUR = {
  metro:    { ad:'Metro',    hw:1.45, zemin:1.05, tavan:3.6,  yumusat:55, ay:0.8, ivme:1.05, fren:1.1, acil:1.5, peron:'M', surucu:'Makinist' },
  marmaray: { ad:'Marmaray', hw:1.5,  zemin:1.1,  tavan:3.85, yumusat:80, ay:0.75,ivme:0.9,  fren:1.0, acil:1.3, peron:'M', surucu:'Makinist' },
  tramvay:  { ad:'Tramvay',  hw:1.27, zemin:0.34, tavan:3.35, yumusat:16, ay:0.95,ivme:1.1,  fren:1.25,acil:2.4, peron:'T', surucu:'Vatman' },
  metrobus: { ad:'Metrobüs', hw:1.27, zemin:0.34, tavan:3.1,  yumusat:38, ay:1.2, ivme:1.15, fren:1.5, acil:4.2, peron:'B', surucu:'Kaptan' },
};
const DS = 4;

export function karma(n){ // tekrarlanabilir rastgele üreteç
  let a = n>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
}
const orneklem = (P,ds)=>{ const o=[]; let kalan=0;
  for(let i=1;i<P.length;i++){ const [ax,ay]=P[i-1],[bx,by]=P[i]; const l=Math.hypot(bx-ax,by-ay); if(l<1e-6) continue;
    let d=kalan; for(;d<l;d+=ds) o.push([ax+(bx-ax)*d/l, ay+(by-ay)*d/l]); kalan=d-l; }
  o.push(P[P.length-1].slice()); return o; };
function bulanik(A,r,kez){ const n=A.length; for(let k=0;k<kez;k++){ const T=new Float64Array(n+1); for(let i=0;i<n;i++)T[i+1]=T[i]+A[i]; const B=new Float64Array(n);
  for(let i=0;i<n;i++){ const q=Math.min(r,i,n-1-i); B[i]=(T[i+q+1]-T[i-q])/(2*q+1);} A=B;} return A; }

export class Hat{
  constructor(ag, id, ters){
    const h=this.h=ag.hat.find(x=>x.id===id); this.id=id; this.ters=ters; this.t={...TUR[h.tur]}; this.renk=h.renk;
    this.nostalji = id==='T2'||id==='T3'; if(this.nostalji){ this.t.hw=1.1; this.t.zemin=0.55; this.t.tavan=3.3; this.t.ivme=.7; this.t.yumusat=9; }
    this.tek = this.nostalji;
    this.zemin = h.tur==='metrobus'?'otoyol': this.nostalji?'yaya': (h.tur==='tramvay'&&id!=='T6')?'sokak':'ray';
    let P=h.yol.map(p=>p.slice()), D=h.d.map(([ad,s,yer,akt])=>({ad,s0:s,yer:!!yer,akt}));
    // durakların özgün konumları
    let top=0; const cum=[0]; for(let i=1;i<P.length;i++) cum.push(top+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    const nokta=s=>{ let i=1; while(i<P.length-1&&cum[i]<s)i++; const f=Math.max(0,Math.min(1,(s-cum[i-1])/((cum[i]-cum[i-1])||1))); return [P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f]; };
    D.forEach(d=>d.p=nokta(d.s0));
    if(ters){ P.reverse(); D.reverse(); }
    this.o=D[0].p.slice();
    // uçları uzat
    const uz=(a,b,m)=>{ const l=Math.hypot(a[0]-b[0],a[1]-b[1])||1; return [a[0]+(a[0]-b[0])/l*m, a[1]+(a[1]-b[1])/l*m]; };
    const E=this.nostalji?60:420;
    P=orneklem(P,5); const g=Math.min(12,P.length-1);
    P=[uz(P[0],P[g],E),...P,uz(P[P.length-1],P[P.length-1-g],E)]; P=orneklem(P,5);
    let X=Float64Array.from(P,p=>p[0]-this.o[0]), Y=Float64Array.from(P,p=>p[1]-this.o[1]);
    const r=Math.max(1,Math.round(this.t.yumusat/5)); X=bulanik(X,r,3); Y=bulanik(Y,r,3);
    P=orneklem(Array.from(X,(x,i)=>[x,Y[i]]),DS); const n=this.n=P.length-1; // son parça eşit aralıklı değil, at
    this.X=Float64Array.from(P,p=>p[0]); this.Y=Float64Array.from(P,p=>p[1]); this.L=(n-1)*DS;
    this.A=new Float64Array(n); let on=0;
    for(let i=0;i<n;i++){ const a=Math.max(0,i-1),b=Math.min(n-1,i+1); let t=Math.atan2(this.Y[b]-this.Y[a],this.X[b]-this.X[a]); while(t-on>Math.PI)t-=2*Math.PI; while(t-on<-Math.PI)t+=2*Math.PI; this.A[i]=on=t; }
    this.K=new Float64Array(n); for(let i=2;i<n-2;i++) this.K[i]=(this.A[i+2]-this.A[i-2])/(4*DS); // + sola
    let bas=0; const boyT=this.boyT=h.n*h.boy+(h.n-1)*.5;
    D.forEach((d,i)=>{ let b=1e18,bi=bas; const qx=d.p[0]-this.o[0],qy=d.p[1]-this.o[1];
      const son=Math.min(n,bas+Math.ceil(((i?Math.abs(d.s0-D[i-1].s0):0)*1.15+E+300)/DS));
      for(let k=bas;k<son;k++){ const e=(this.X[k]-qx)**2+(this.Y[k]-qy)**2; if(e<b){b=e;bi=k;} }
      d.i=i; d.s=bi*DS; bas=bi+2; d.dur=d.s+boyT/2; d.a=d.s-boyT/2-9; d.b=d.s+boyT/2+11; delete d.p; });
    this.D=D;
    // peron tipi: gerçek veride yok, hatta göre sabit karma ile seçilir
    const kr=karma([...id].reduce((a,c)=>a*31+c.charCodeAt(0),7));
    const tip=D.map(()=>kr()); if(ters) tip.reverse();
    D.forEach((d,i)=>{ d.ada = h.tur==='metrobus' ? true : this.tek ? false : h.tur==='tramvay' ? tip[i]<.15 : tip[i]<.55;
      d.yan = h.tur==='metrobus' ? 1 : d.ada ? -1 : 1; d.gen = d.ada ? (this.t.peron==='M'?9:this.t.peron==='B'?6:4.4) : (this.t.peron==='M'?5.2:3); });
    // tünel / yüzey
    this.U=new Uint8Array(n).fill(1); const S=(a,b,v)=>{ for(let i=Math.max(0,Math.floor(a/DS));i<Math.min(n,b/DS);i++) this.U[i]=v; };
    S(0,D[0].s,D[0].yer?1:0); S(D[D.length-1].s,this.L+99,D[D.length-1].yer?1:0);
    for(let i=1;i<D.length;i++){ const a=D[i-1],b=D[i]; if(a.yer===b.yer) S(a.s,b.s,a.yer?1:0);
      else { const pay=Math.max(boyT/2+45,Math.min((b.s-a.s)/2,380)); const m=a.yer? Math.min(a.s+pay,b.s-boyT/2-30) : Math.max(b.s-pay,a.s+boyT/2+30); S(a.s,m,a.yer?1:0); S(m,b.s,b.yer?1:0); } }
    // hız sınırları
    const V=this.V=new Float64Array(n), blok=Math.max(1,Math.round((h.tur==='tramvay'?40:100)/DS)); const enaz=this.nostalji?10:h.tur==='tramvay'?20:30;
    for(let i=0;i<n;i+=blok){ let m=0; for(let k=i;k<Math.min(n,i+blok);k++) m=Math.max(m,Math.abs(this.K[k])); const v=Math.min(h.vmax,Math.sqrt(this.t.ay/(m||1e-6))*3.6); const q=Math.max(enaz,Math.floor(v/10)*10); for(let k=i;k<Math.min(n,i+blok);k++)V[k]=q; }
    // kısa yüksek hız adacıklarını düzle
    const mn=Math.round((h.tur==='tramvay'?60:220)/DS); for(let i=0;i<n;){ let j=i; while(j<n&&V[j]===V[i])j++; const sol=i?V[i-1]:V[i],sag=j<n?V[j]:V[i]; if(j-i<mn&&V[i]>sol&&V[i]>sag){ const y=Math.max(sol,sag); for(let k=i;k<j;k++)V[k]=y; } i=j; }
    this.tabela=[]; for(let i=1;i<n;i++) if(V[i]!==V[i-1]) this.tabela.push({s:i*DS,v:V[i]});
    // iz yakınlık ızgarası (32 m hücreler)
    this.izg=new Map(); for(let i=0;i<n;i+=2) if(this.U[i]){ const k=Math.floor(this.X[i]/32)+','+Math.floor(this.Y[i]/32); let g=this.izg.get(k); if(!g) this.izg.set(k,g=[]); g.push(i); }
    this.sinyalKur(); this.tarifeKur();
  }
  sinyalKur(){ this.sinyal=[]; if(this.h.tur==='metrobus'||this.nostalji) return; const tram=this.h.tur==='tramvay';
    this.D.forEach((d,i)=>{ if(i<this.D.length-1) this.sinyal.push({s:d.dur+13,cikis:i,renk:'k'}); const e=this.D[i+1]; if(!e) return; const bos=e.a-d.b, k=Math.floor(bos/(tram?420:520)); for(let j=1;j<=k-(tram?0:0);j++){ const s=d.b+bos*j/(k+1); if(e.a-s>90) this.sinyal.push({s,renk:'y',ara:i}); } }); }
  sureHesap(a,b){ // iki durak arası ideal süre (sn)
    let v=0,t=0; const A=this.t.ivme*.85,B=this.t.fren*.7; const N=Math.floor((b-a)/DS),v2=new Float64Array(N+2); v2[N]=0; const i0=Math.floor(a/DS);
    for(let i=N-1;i>=0;i--) v2[i]=Math.min((this.V[i0+i]/3.6*.93)**2, v2[i+1]+2*B*DS);
    for(let i=0;i<N;i++){ const y=Math.sqrt(Math.min(v2[i+1]||.5,v*v+2*A*DS)); t+=DS/Math.max(.6,(v+y)/2); v=y; } return t; }
  tarifeKur(){ let t=0; this.D.forEach((d,i)=>{ if(i){ t+=this.sureHesap(this.D[i-1].dur,d.dur)*1.06+4; } d.varis=t; t+= i? (!this.sinyal.length?15:this.h.tur==='tramvay'?20:25):0; d.kalkis=t; }); }
  ix(s){ return Math.max(0,Math.min(this.n-1.001,s/DS)); }
  al(s,o={}){ const f=this.ix(s),i=f|0,k=f-i; o.x=this.X[i]+(this.X[i+1]-this.X[i])*k; o.y=this.Y[i]+(this.Y[i+1]-this.Y[i])*k; o.a=this.A[i]+(this.A[i+1]-this.A[i])*k; return o; }
  // dünya konumu: x doğu, z güney. yan: + sağ
  yer(s,yan,out){ const f=this.ix(s),i=f|0,k=f-i,a=this.A[i]+(this.A[i+1]-this.A[i])*k; const c=Math.cos(a),q=Math.sin(a);
    out[0]=this.X[i]+(this.X[i+1]-this.X[i])*k+q*yan; out[1]=-(this.Y[i]+(this.Y[i+1]-this.Y[i])*k)+c*yan; out[2]=Math.atan2(-c,q); return out; }
  kurp(s){ return this.K[this.ix(s)|0]; } yuzey(s){ return this.U[this.ix(s)|0]; } hiz(s){ return this.V[this.ix(s)|0]; }
  // karşı hattın yanal konumu
  karsi(s){ const w=this.h.tur==='metrobus'?1:-1, dar=this.h.tur==='metrobus'?3.7:this.h.tur==='tramvay'?3.5:4.1; let g=dar;
    const d=this.enYakin(s); if(d&&d.ada){ const ada=d.gen+this.t.hw*2+.2, u=Math.max(0,d.a-s,s-d.b), k=this.h.tur==='tramvay'?80:190; if(u<k){ const q=1-u/k; g=dar+(ada-dar)*q*q*q*(q*(q*6-15)+10); } } return w*g; }
  enYakin(s){ let b=null,m=1e9; for(const d of this.D){ const e=Math.abs(d.s-s); if(e<m){m=e;b=d;} else if(d.s>s) break; } return b; }
  duraktaMi(s){ const d=this.enYakin(s); return d&&s>=d.a&&s<=d.b?d:null; }
// izin en yakın noktasına uzaklık (32 m'den uzaksa 32)
  izUzak(x,y){ const a=Math.floor(x/32),b=Math.floor(y/32); let m=1024; for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){ const g=this.izg.get((a+i)+','+(b+j)); if(g) for(const k of g){ const e=(this.X[k]-x)**2+(this.Y[k]-y)**2; if(e<m)m=e; } } return Math.sqrt(m); }
}

// Kara / deniz maskesi: hattın çevresi için kıyı poligonlarından üretilir
export class Kara{
  constructor(ag,hat){ let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(let i=0;i<hat.n;i++){ x0=Math.min(x0,hat.X[i]);x1=Math.max(x1,hat.X[i]);y0=Math.min(y0,hat.Y[i]);y1=Math.max(y1,hat.Y[i]); }
    const p=700; x0-=p;y0-=p;x1+=p;y1+=p; const m=this.m=Math.max(10,(Math.max(x1-x0,y1-y0))/2000); this.x0=x0;this.y1=y1; const W=this.W=Math.ceil((x1-x0)/m),H=this.H=Math.ceil((y1-y0)/m);
    const c=document.createElement('canvas'); c.width=W;c.height=H; const g=c.getContext('2d',{willReadFrequently:true}); g.fillStyle='#fff';
    g.beginPath(); for(const pol of ag.kara) for(const r of pol){ for(let i=0;i<r.length;i+=2){ const X=(r[i]-hat.o[0]-x0)/m,Y=(y1-(r[i+1]-hat.o[1]))/m; i?g.lineTo(X,Y):g.moveTo(X,Y);} g.closePath(); } g.fill('evenodd');
    const d=g.getImageData(0,0,W,H).data; this.b=new Uint8Array(W*H); for(let i=0;i<W*H;i++) this.b[i]=d[i*4+3]>120?1:0; }
  karaMi(x,y){ const i=((x-this.x0)/this.m)|0,j=((this.y1-y)/this.m)|0; if(i<0||j<0||i>=this.W||j>=this.H) return 1; return this.b[j*this.W+i]; }
}
