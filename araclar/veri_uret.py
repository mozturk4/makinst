#!/usr/bin/env python3
"""OpenStreetMap türevi açık veri depolarından veri/ag.json üretir.
Kullanım: python3 -I veri_uret.py <indirilen-depolar-klasörü> <çıktı.json>
Kaynak depolar: Hero4mohamed/Metro-Istanbul-General-City-Map (hat geometrisi, OSM/ODbL)
                ulucaydin/istanbul-metro-wallboard (durak noktaları ve kıyı, OSM/ODbL)"""
import json,math,re,sys
D=sys.argv[1].rstrip('/')+'/'; OUT=sys.argv[2]
H=D+'Hero4mohamed_Metro-Istanbul-General-City-Map/transit_data/'; W=D+'ulucaydin_istanbul-metro-wallboard/src/'
L={l['ref']:l for l in json.load(open(H+'lines.json'))}; L['M12']=json.load(open(H+'m12-line.json'))[0]
G=json.load(open(W+'geography-data.json')); g=G['routes']
names={}
for f in('network.js','additional-rail.js'):
    for m in re.finditer(r"'([a-z0-9-]+)',\s*'([^']+)'",open(W+f).read()): names.setdefault(m[1],m[2])
KX=111320*math.cos(math.radians(41.03))
def xy(lat,lng): return ((lng-29)*KX,(lat-41.03)*110950)
def dist(a,b): return math.hypot(a[0]-b[0],a[1]-b[1])
def proj(P,q):
    s=0;b=(1e9,0,None)
    for a,c in zip(P,P[1:]):
        dx,dy=c[0]-a[0],c[1]-a[1];l=math.hypot(dx,dy) or 1e-9
        t=max(0,min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/l/l));p=(a[0]+t*dx,a[1]+t*dy);e=dist(p,q)
        if e<b[0]: b=(e,s+t*l,p)
        s+=l
    return b
def dp(P,tol):
    if len(P)<3: return P
    keep={0,len(P)-1};st=[(0,len(P)-1)]
    while st:
        i,j=st.pop();a,b=P[i],P[j];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);m=(0,0)
        for k in range(i+1,j):
            p=P[k];d=abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/l if l>1 else dist(p,a)
            if d>m[0]: m=(d,k)
        if m[0]>tol: keep.add(m[1]);st+=[(i,m[1]),(m[1],j)]
    return [P[i] for i in sorted(keep)]
BUS="""Beylikdüzü Son Durak (TÜYAP)|Beykent|Cumhuriyet Mahallesi|Beylikdüzü Belediyesi|Beylikdüzü|Güzelyurt|Haramidere|Haramidere Sanayi|Saadetdere Mahallesi|Mustafa Kemalpaşa|Cihangir–Üniversite Mahallesi|Avcılar Merkez–Üniversite Kampüsü|Şükrübey|Büyükşehir Belediyesi Sosyal Tesisleri|Küçükçekmece|Cennet Mahallesi|Florya|Beşyol|Sefaköy|Yenibosna|Şirinevler|Bahçelievler|İncirli|Zeytinburnu|Merter|Cevizlibağ|Topkapı|Bayrampaşa–Maltepe|Edirnekapı|Ayvansaray–Eyüpsultan|Halıcıoğlu|Okmeydanı|Darülaceze–Perpa|Okmeydanı Hastane|Çağlayan|Mecidiyeköy|Zincirlikuyu|15 Temmuz Şehitler Köprüsü|Burhaniye|Altunizade|Acıbadem|Uzunçayır|Fikirtepe|Söğütlüçeşme""".split('|')
# id, kaynak, tür, renk, araç sayısı x boy, azami hız, sürücüsüz mü
CFG=[('M1A','M1A','metro','#e30613',4,22,80,0),('M1B','M1B','metro','#e30613',4,22,80,0),('M2','M2','metro','#009640',8,22,80,0),('M2S','M2S','metro','#009640',4,22,70,0),
('M3','M3','metro','#009fe3',4,22,80,0),('M4','M4','metro','#e6007e',8,22,80,0),('M5','M5','metro','#6f2a80',6,22,80,1),('M6','M6','metro','#b99563',4,22,80,0),
('M7','M7','metro','#f08bb1',8,22,80,1),('M8','M8','metro','#3f7ac0',4,22,80,1),('M9','M9','metro','#fcd10d',4,22,80,0),('M11','M11','metro','#97508f',4,22,120,1),('M12','M12','metro','#b8bb1d',4,22,80,1),
('B1','Marmaray','marmaray','#0087a0',5,22.5,105,0),
('T1','T1','tramvay','#004b86',4,15,50,0),('T2','T2','tramvay','#8a6a3a',1,9,20,0),('T3','T3','tramvay','#99562f',1,14,25,0),('T4','T4','tramvay','#f36f21',4,14,60,0),('T5','T5','tramvay','#7b72b2',2,15,50,0),('T6','U3','tramvay','#a88b1c',4,15,60,0),
('34G','Metrobüs','metrobus','#a6093d',2,9.8,70,0),
('F1','F1','funikuler','#7a745a',0,0,0,0),('F2','F2','funikuler','#7a745a',0,0,0,0),('F3','F3','funikuler','#7a745a',0,0,0,0),('F4','F4','funikuler','#7a745a',0,0,0,0)]
SURF=set("""bayrampasa sagmalcilar kocatepe otogar terazidere davutpasa merter zeytinburnu incirli sirinevler yenibosna dtm esenler halic seyrantepe olimpiyat kagithane:M7 alibeykoy:M7""".split())
UNDER_B=set('yenikapi b-sirkeci uskudar'.split()); UNDER_T=set('t-edirnekapi t-topcular t-rami t-berec t-ali-fuat t-taskopru t-karadeniz'.split())
out=[]
for id,src,tur,renk,n,boy,vmax,oto in CFG:
    k={'Marmaray':'B1','M2S':'M2'}.get(src,src)
    if src=='U3':
        P=[]
        for e in g['U3']['edges']:
            for p in next(x for x in e if isinstance(x,list)):
                q=xy(p[1],p[0])
                if not P or dist(P[-1],q)>1: P.append(q)
    else: P=[xy(*p) for p in L[src]['paths'][0]]
    if src in('M12',): st=[(s['name'].replace('60.Yıl','60. Yıl'),xy(s['lat'],s['lng']),'') for s in L[src]['stations']]
    elif src=='Metrobüs': st=[(BUS[i],xy(s['lat'],s['lng']),'') for i,s in enumerate(L[src]['stations'])]
    else: st=[(names[i],xy(c[1],c[0]),i) for i,c in g[k]['stops'].items()]
    if src=='M2': st=st[:-1]
    if src=='M2S': st=[s for s in st if s[2] in('sanayi','seyrantepe')]
    if proj(P,st[0][1])[1]>proj(P,st[-1][1])[1]: P=P[::-1]
    # uçlarda peronun gerisine yer kalsın
    S=[]
    for nm,q,i in st:
        e,s,p=proj(P,q); assert e<90,(id,nm,e)
        if tur=='metro': yer=i in SURF or i+':'+id in SURF
        elif tur=='marmaray': yer=i not in UNDER_B
        elif tur=='tramvay': yer=i not in UNDER_T
        else: yer=True
        if nm=='Bakırköy–İncirli' and id=='M3': yer=False
        if nm=='Yenibosna' and id=='M9': yer=False
        S.append([nm,round(s),1 if yer else 0])
    ss=[x[1] for x in S]; assert ss==sorted(ss),id
    out.append(dict(id=id,tur=tur,renk=renk,n=n,boy=boy,vmax=vmax,oto=oto,yol=[[round(a),round(b)] for a,b in dp(P,2)],d=S,_P=P,_q=[q for _,q,_ in st]))
# aktarmalar: 320 m içindeki diğer hatların durakları + bilinen uzun aktarmalar
EK={('Zincirlikuyu','M2'),('Gayrettepe','34G'),('Şişli–Mecidiyeköy','34G'),('Yenibosna','34G'),('Yenibosna','M1A'),('Yenibosna','M9'),('Haliç','T5'),('Küçükpazar','M2'),('Bağcılar Meydan','T1'),('Bağcılar','M1B'),('Edirnekapı','34G'),('Seyrantepe','F3'),('Vadistanbul','M2S')}
YOK={('Gülhane','B1'),('Gülhane','T6'),('Şehitlik','34G'),('Vatan','M1A'),('Vatan','M1B'),('Damga Sokak','M4'),('Çarşı','M4'),('Küçükçekmece','34G')}
for a in out:
    for i,s in enumerate(a['d']):
        t=[]
        for b in out:
            if b is a: continue
            if min(dist(a['_q'][i],q) for q in b['_q'])<330 or (s[0],b['id']) in EK:
                if (s[0],b['id']) not in YOK or (a['id'],s[0])==('34G','Küçükçekmece'): t.append(b['id'])
        if {'M1A','M1B'}&{a['id']} : t=[x for x in t if x not in('M1A','M1B')]
        s.append(t)
        if t and '-v' in sys.argv: print(a['id'],s[0],t)
for a in out: del a['_P'],a['_q']
BB=(28.45,40.70,29.60,41.36)
def clip(P,ax,v,lo):
    r=[]
    for i,c in enumerate(P):
        p=P[i-1];ic=(c[ax]>=v)==lo;ip=(p[ax]>=v)==lo
        if ic!=ip:
            t=(v-p[ax])/(c[ax]-p[ax]);r.append([p[0]+t*(c[0]-p[0]),p[1]+t*(c[1]-p[1])])
        if ic: r.append(c)
    return r
kara=[]
for poly in G['land']:
    R=[]
    for ring in poly:
        for ax,v,lo in((0,BB[0],True),(1,BB[1],True),(0,BB[2],False),(1,BB[3],False)):
            ring=clip(ring,ax,v,lo)
            if not ring: break
        if len(ring)<4: continue
        q=[xy(p[1],p[0]) for p in ring]; m=max(range(len(q)),key=lambda i:dist(q[i],q[0]))
        q=dp(q[:m+1],9)[:-1]+dp(q[m:]+q[:1],9)[:-1]
        if len(q)>2: R.append([round(v) for p in q for v in p])
    if R: kara.append(R)
json.dump(dict(kaynak='© OpenStreetMap katkıcıları (ODbL 1.0)',tarih='2026-12-26',o=[29,41.03],hat=out,kara=kara),open(OUT,'w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'hat',sum(len(a['d']) for a in out if a['n']),'durak kaydı')
