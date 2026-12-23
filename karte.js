/* KochVisuals: die Karte. Ein Filmset von oben, eingeteilt wie die Sektoren eines Stadions.
   Platz anwählen = Kamera fliegt hin und zeigt die Sicht von dort. Texte stehen in karte.html. */
(() => {
const klar = document.documentElement.classList.contains('klar'), still = document.documentElement.classList.contains('still');
const box = document.getElementById('karte'), cv = document.getElementById('set'), tafeln = [...box.querySelectorAll('.tafel')], N = tafeln.length;
const D = window.DREI; let R;
try{ R = new D.WebGLRenderer({canvas:cv,antialias:true}); }catch{ box.classList.add('flach'); return; }   // ohne 3D: einfache Liste
R.shadowMap.enabled = true; R.outputColorSpace = D.SRGBColorSpace;
const F = klar ? {bg:'#e8f2ff',boden:'#d3e4fa',platz:'#ffffff',an:'#8fc0ff',mitte:'#ffffff'} : {bg:'#070d33',boden:'#0d1650',platz:'#22338a',an:'#1767ff',mitte:'#2a3da0'};
const S = new D.Scene(); S.background = new D.Color(F.bg); S.fog = new D.Fog(F.bg,95,190);
const K = new D.PerspectiveCamera(38,1,.1,220);
S.add(new D.HemisphereLight(klar ? '#ffffff' : '#b9c8ff',klar ? '#b7cdf0' : '#1a2468',klar ? 1.75 : 1.7));
const sonne = new D.DirectionalLight(klar ? '#ffffff' : '#fff4e2',klar ? 1.75 : 2.5); sonne.position.set(16,34,14); sonne.castShadow = true; sonne.shadow.mapSize.setScalar(innerWidth < 821 ? 1024 : 2048); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .04;
Object.assign(sonne.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:5,far:80}); S.add(sonne);

/* ---------- Bausteine ---------- */
const mats = {}, M = (c,r=.62,e) => mats[c+r+(e||'')] ||= new D.MeshStandardMaterial({color:c,roughness:r,...(e ? {emissive:c,emissiveIntensity:e} : {})});
let G;                                                                   // aktuelle Gruppe
const put = (geo,mat,x,y,z,o={}) => { const m = new D.Mesh(geo,typeof mat === 'string' ? M(mat) : mat); m.position.set(x,y,z); if(o.r) m.rotation.set(...o.r); m.castShadow = o.s !== 0; m.receiveShadow = true; (o.g||G).add(m); return m; };
const Q = (w,h,d,c,x,y,z,o={}) => put(new D.RoundedBoxGeometry(w,h,d,2,Math.min(o.k ?? .07,w/2.1,h/2.1,d/2.1)),c,x,y,z,o);
const Z = (r,h,c,x,y,z,o={}) => put(new D.CylinderGeometry(o.t ?? r,r,h,o.n||28),c,x,y,z,o);
const U = (r,c,x,y,z,o={}) => put(new D.SphereGeometry(r,24,18),c,x,y,z,o);
const stab = (a,b,r,c) => { const A = new D.Vector3(...a), B = new D.Vector3(...b), m = put(new D.CylinderGeometry(r,r,A.distanceTo(B),10),c,0,0,0); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new D.Vector3(0,1,0),B.sub(A).normalize()); return m; };
const bild = (w,h,fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const t = new D.CanvasTexture(c); t.colorSpace = D.SRGBColorSpace; t.anisotropy = 4; const neu = () => { x.clearRect(0,0,w,h); fn(x,w,h); t.needsUpdate = true; }; neu(); t.neu = neu; return t; };
const flaeche = (w,h,tex,x,y,z,o={}) => put(new D.PlaneGeometry(w,h),new D.MeshBasicMaterial({map:tex,transparent:!!o.tr,side:o.zwei ? D.DoubleSide : 0,toneMapped:false}),x,y,z,{s:0,...o});
const T = (x,t,px,py,s,f='#0a1038',a='left',w=750) => { x.font = `${w} ${s}px Anybody, Figtree, sans-serif`; x.fillStyle = f; x.textAlign = a; x.textBaseline = 'middle'; x.fillText(t,px,py); };
const lauf = (x,w,h,a='#17e2ff',b='#1767ff',c='#6b2be6') => { const g = x.createLinearGradient(0,0,w,h); g.addColorStop(0,a); g.addColorStop(.5,b); g.addColorStop(1,c); return g; };
const runde = (x,a,b,w,h,r,f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a,b,w,h,r); x.fill(); };
/* Bilder laden; beim Öffnen ohne Webserver (file://) bleiben die Namen stehen */
const lade = (src,tex) => { const o = {ok:false}; if(!location.protocol.startsWith('http')) return o; const i = new Image(); i.onload = () => { o.ok = true; o.i = i; tex().neu(); }; i.src = src; return o; };
const haut = ['#f0bd96','#c98a5e','#8a5636','#f3cba8'];
function mensch(x,z,ry,shirt,o={}){ const g = new D.Group(), alt = G; g.position.set(x,o.y||0,z); g.rotation.y = ry; G.add(g); G = g; const h = haut[(o.h||0)%4], sitz = o.sitz;
  if(sitz){ Q(.5,.24,.62,'#1b2558',0,.86,.22,{k:.1}); for(const d of [-.14,.14]) Q(.18,.8,.2,'#1b2558',d,.44,.5,{k:.08}); }
  else for(const d of [-.14,.14]) Q(.2,.9,.24,'#1b2558',d,.45,0,{k:.09});
  put(new D.CapsuleGeometry(.29,.42,6,14),shirt,0,1.32,0); U(.25,h,0,2.02,0); const haar = put(new D.SphereGeometry(.272,20,12,0,7,0,1.45),o.haar||'#2a1a12',0,2.05,-.03,{r:[-.35,0,0]});
  const arme = o.arme || [[.36,1.1,.18],[-.36,1.1,.18]]; arme.forEach((a,i) => { const d = i ? -1 : 1; stab([d*.3,1.55,0],a,.085,shirt); U(.1,h,...a); }); G = alt; return g; }
const pflanze = (x,z,s=1) => { Z(.3*s,.5*s,'#ffffff',x,.25*s,z,{t:.36*s}); for(let i = 0; i < 6; i++){ const a = i*1.05; put(new D.SphereGeometry(.3*s,10,8),i%2 ? '#2f9e68' : '#46b97d',x+Math.cos(a)*.22*s,(.85+.16*(i%3))*s,z+Math.sin(a)*.22*s).scale.set(.7,1.25,.7); } };
const stativ = (x,y,z) => { for(let i = 0; i < 3; i++){ const a = i*2.094+.5; stab([x,y,z],[x+Math.cos(a)*.62,0,z+Math.sin(a)*.62],.045,'#0a1038'); } };
const kamera = (x,y,z,ry) => { const g = new D.Group(), alt = G; g.position.set(x,y,z); g.rotation.y = ry; G.add(g); G = g; Q(.55,.55,.95,'#141b45',0,.3,0); Z(.22,.5,'#2c376f',0,.3,-.68,{r:[Math.PI/2,0,0]}); Z(.17,.04,'#17e2ff',0,.3,-.95,{r:[Math.PI/2,0,0]}); Q(.12,.12,.6,'#141b45',0,.72,0); Z(.05,.02,M('#ff3b4e',.5,1.4),.12,.6,.44); G = alt; return g; };
const lampe = (x,z,ry,h=3.6) => { stativ(x,h*.5,z); stab([x,h*.4,z],[x,h,z],.05,'#0a1038'); const g = new D.Group(), alt = G; g.position.set(x,h,z); g.rotation.set(0,ry,0); G.add(g); G = g; Q(1.3,.95,.26,'#141b45',0,0,0,{r:[.3,0,0]}); Q(1.12,.78,.06,M('#fff3cf',.6,1.1),0,-.04,.14,{r:[.3,0,0],s:0}); G = alt; };
const herz = (s) => { const h = new D.Shape(); h.moveTo(0,-.5); h.bezierCurveTo(-1,.15,-.6,.85,0,.4); h.bezierCurveTo(.6,.85,1,.15,0,-.5); const g = new D.ExtrudeGeometry(h,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}); g.scale(s,s,s); return g; };

/* ---------- Die Plätze (vorne = +z, dort sitzt der Besucher) ---------- */
const anim = [];
const BAU = {
  referenzen(){
    Q(9,4.7,.3,'#0a1038',0,3.1,12.4); let t; const L = ['kado-koez','physiotopia','oakbrew','milestone'], N4 = ['Kado Köz','Physiotopia','Oakbrew','Milestone'], im = [];
    t = bild(1400,720,(x,w,h) => { x.fillStyle = '#fff'; x.fillRect(0,0,w,h); L.forEach((_,i) => { const a = i%2*w/2, b = (i>>1)*h/2, o = im[i]; if(o && o.ok){ const k = Math.min(w*.32/o.i.width,h*.36/o.i.height); x.drawImage(o.i,a+w/4-o.i.width*k/2,b+h/4-o.i.height*k/2,o.i.width*k,o.i.height*k); } else T(x,N4[i],a+w/4,b+h/4,72,'#0a1038','center'); }); }); L.forEach((l,i) => im[i] = lade(`bilder/${l}.webp`,() => t));
    flaeche(8.6,4.4,t,0,3.1,12.57); for(const d of [-1,1]) Q(.3,2,.3,'#0a1038',d*3.4,.9,12.3);
    for(let r = 0; r < 2; r++) for(let i = 0; i < 6; i++){ const x = (i-2.5)*1.32, z = 16.6+r*2, y = .3+r*.35; Q(8.4,.35+r*.35,1.7,'#c3d5f4',0,(.35+r*.35)/2,z,{k:.04,s:0}); Q(1,.28,.9,'#6b2be6',x,y+.45,z); Q(1,1.05,.24,'#7d43ee',x,y+.95,z+.42); }
    mensch(-1.98,16.6,Math.PI,'#ffc83d',{sitz:1,y:.1,h:0}); mensch(.66,16.6,Math.PI,'#17b6d8',{sitz:1,y:.1,h:2,haar:'#0d0d12'}); mensch(1.98,18.6,Math.PI,'#ff6b5e',{sitz:1,y:.45,h:1}); },
  reels(){
    const p = new D.Group(), alt = G; p.position.set(-1.5,2.75,14); p.rotation.y = .22; G.add(p); G = p; Q(2.3,4.4,.26,'#0a1038',0,0,0,{k:.13}); const t = bild(500,980,(x,w,h) => { x.fillStyle = lauf(x,w,h,'#ff8a4c','#e0337a','#6b2be6'); x.fillRect(0,0,w,h); x.fillStyle = '#ffffff33'; x.beginPath(); x.arc(w*.42,h*.5,190,0,7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w*.34,h*.42); x.lineTo(w*.34,h*.58); x.lineTo(w*.58,h*.5); x.fill(); T(x,'Dein Reel',40,110,74,'#fff'); T(x,'@deinefirma',40,h-120,44,'#fff','left',650); x.fillStyle = '#ffffff66'; x.fillRect(40,h-60,w-80,8); x.fillStyle = '#fff'; x.fillRect(40,h-60,(w-80)*.6,8); }); flaeche(2.08,4.14,t,0,0,.15); G = alt; Z(1.2,.2,'#0a1038',-1.5,.35,14); stab([-1.5,.3,13.8],[-1.5,1,13.8],.1,'#0a1038');
    put(new D.TorusGeometry(.95,.12,14,44),M('#ffffff',.5,.9),2.3,3.3,16.9,{s:0}); stativ(2.3,2,16.9); stab([2.3,1.6,16.9],[2.3,2.35,16.9],.05,'#0a1038'); Q(.45,.8,.08,'#0a1038',2.3,3.3,16.9);
    const m = mensch(2.3,13.6,0,'#17b6d8',{h:1,arme:[[.62,2.2,.1],[-.66,1.5,.3]]}); anim.push(s => { m.position.y = Math.abs(Math.sin(s*3.2))*.16; m.rotation.y = Math.sin(s*1.6)*.35; });
    for(let i = 0; i < 4; i++){ const h = put(herz(.5+.12*(i%2)),'#ff3d71',.1+(i%2)*.7,3,14.3); anim.push(s => { const q = (s*.24+i*.25)%1; h.position.y = 1.6+q*4.2; h.position.x = .2+(i%2)*.55+Math.sin(s*1.7+i)*.18; h.scale.setScalar(Math.sin(q*Math.PI)); }); } },
  webseiten(){
    Q(6,.18,2.3,'#d39a5f',-.4,1.72,14); for(const a of [-3,2.2]) for(const b of [13.1,14.9]) Q(.16,1.7,.16,'#0a1038',a,.85,b);
    Q(4.5,2.8,.2,'#0a1038',-.5,3.65,13.5); Q(.4,.7,.2,'#8b9bc9',-.5,2.1,13.4); Q(1.5,.08,.7,'#8b9bc9',-.5,1.85,13.5);
    flaeche(4.26,2.56,bild(1100,660,(x,w,h) => { x.fillStyle = '#fff'; x.fillRect(0,0,w,h); x.fillStyle = '#dfe8f8'; x.fillRect(0,0,w,64); ['#ff6b5e','#ffc83d','#46b97d'].forEach((c,i) => { x.fillStyle = c; x.beginPath(); x.arc(38+i*38,32,11,0,7); x.fill(); }); runde(x,170,14,620,36,18,'#fff'); T(x,'www.deinefirma.ch',194,33,24,'#5a6a92','left',600); T(x,'Deine Firma.',56,190,86); T(x,'Neu im Netz.',56,285,86,'#1767ff'); runde(x,56,360,250,68,34,'#0a1038'); T(x,'Kontakt',181,395,32,'#fff','center',650); runde(x,640,120,400,310,26,lauf(x,w,h)); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(810,220); x.lineTo(810,330); x.lineTo(900,275); x.fill(); for(let i = 0; i < 3; i++) runde(x,56+i*336,480,316,140,20,'#eaf2ff'); }),-.5,3.65,13.62);
    Q(2,.08,.62,'#ffffff',-.5,1.86,14.55); Q(.34,.1,.5,'#ffffff',.95,1.86,14.55); Z(.17,.34,'#ff6b5e',-2.9,1.98,14.3);
    Q(1.7,4.3,1.5,'#141b45',3.9,2.15,13.6); for(let i = 0; i < 7; i++){ Q(1.44,.42,.06,'#2c376f',3.9,.6+i*.52,14.37,{k:.03,s:0}); for(let k = 0; k < 3; k++){ const l = Z(.055,.03,new D.MeshBasicMaterial({color:'#17e2ff'}),3.42+k*.2,.6+i*.52,14.42,{r:[Math.PI/2,0,0],s:0}), a = i*1.7+k*2.3; anim.push(s => l.material.color.set(Math.sin(s*2.4+a) > -.2 ? '#17e2ff' : '#24407c')); } }
    Z(.6,.16,'#6b2be6',-.6,1,16.6); stab([-.6,.1,16.6],[-.6,1,16.6],.07,'#0a1038'); mensch(-.6,16.6,Math.PI,'#1767ff',{sitz:1,y:.18,h:3,arme:[[.4,1.55,.9],[-.4,1.55,.9]]}); pflanze(-4.3,14.6,1.2); },
  imagevideos(){
    Q(7,4.2,.4,'#fff6e6',-.6,2.1,12.6,{k:.05}); Q(7.3,.3,.7,'#0a1038',-.6,4.3,12.7); for(let i = 0; i < 8; i++) Q(.84,.09,1.4,i%2 ? '#ffffff' : '#1767ff',-3.55+i*.843,3.25,13.4,{r:[.42,0,0],k:.03});
    flaeche(4.6,.62,bild(920,124,(x,w,h) => { T(x,'Dein Unternehmen',w/2,h/2+4,86,'#0a1038','center'); }),-.6,3.85,12.82,{tr:1}); Q(3.4,1.9,.1,'#9fdcff',-2,1.6,12.82); Q(1.3,2.6,.12,'#6b2be6',1.5,1.3,12.84); U(.07,'#ffc83d',1.98,1.3,12.95); for(let i = 0; i < 3; i++) Q(.7,.5+.2*(i%2),.5,['#ffc83d','#ff6b5e','#46b97d'][i],-3+i,.9,13.05);
    pflanze(2.85,13.2,1.15); mensch(.1,14.5,.1,'#ffc83d',{h:0,arme:[[.7,1.9,.3],[-.36,1.1,.15]]});
    stativ(1.7,1.9,17.6); kamera(1.7,1.9,17.6,.34); mensch(2.05,18.7,Math.PI+.2,'#1767ff',{h:0,arme:[[.3,1.9,.7],[-.2,1.9,.7]]}); lampe(-3.9,16.2,2.4); },
  immobilien(){
    Z(3.9,.12,'#7ecb94',-.3,.06,13.8,{n:48}); Q(4,2.4,3,'#ffffff',-.6,1.3,13.2,{k:.03}); const d = new D.Shape(); d.moveTo(-2.4,0); d.lineTo(0,1.75); d.lineTo(2.4,0); const dach = new D.ExtrudeGeometry(d,{depth:3.5,bevelEnabled:false}); put(dach,'#ffffff',-.6,2.5,11.45); for(const s of [-1,1]) Q(3.15,.16,3.8,'#1b2558',-.6+s*1.22,3.42,13.2,{r:[0,0,-s*.63]}); Q(.5,1.3,.5,'#ff6b5e',.8,4,12.6);
    Q(.85,1.6,.1,'#6b2be6',-.6,.92,14.72); for(const x of [-1.95,.75]){ Q(.9,.9,.08,'#0a1038',x,1.55,14.7); Q(.76,.76,.1,M('#ffe9a8',.5,.7),x,1.55,14.71); } Z(.38,.09,M('#ffe9a8',.5,.7),-.6,3.35,14.96,{r:[Math.PI/2,0,0]}); for(let i = 0; i < 4; i++) Q(1,.08,.6,'#dfe6f2',-.6,.14,15.2+i*.72,{k:.03});
    for(const [x,z,s] of [[2.6,12.6,1.2],[-3.4,14.6,.95],[3.1,15.2,.75]]){ Z(.13*s,1*s,'#8a5a36',x,.5*s,z); U(.85*s,'#2f9e68',x,1.7*s,z); U(.6*s,'#46b97d',x+.35*s,2.2*s,z+.1); }
    const dr = new D.Group(), alt = G; G.add(dr); G = dr; Q(.8,.28,.6,'#ffffff',0,0,0,{k:.13}); U(.13,'#0a1038',0,-.18,.26); const pr = []; for(const a of [-1,1]) for(const b of [-1,1]){ stab([0,0,0],[a*.7,.08,b*.6],.045,'#0a1038'); pr.push(Q(.85,.02,.09,'#17b6d8',a*.7,.17,b*.6,{k:.008})); } G = alt; anim.push(s => { dr.position.set(-.3+Math.cos(s*.55)*3.3,5+Math.sin(s*1.3)*.22,14.2+Math.sin(s*.55)*2); dr.rotation.set(0,-s*.55,-.08); pr.forEach((p,i) => p.rotation.y = s*24+i); });
    mensch(2.5,17.6,Math.PI+.35,'#1767ff',{h:0,arme:[[.2,1.35,.45],[-.2,1.35,.45]]}); },
  schnitt(){
    Q(8,.18,2.4,'#1b2558',0,1.72,14); for(const a of [-3.7,3.7]) Q(.16,1.7,2,'#1b2558',a,.85,14);
    const mon = (x,ry,t) => { const g = new D.Group(), alt = G; g.position.set(x,3.35,13.6); g.rotation.y = ry; G.add(g); G = g; Q(3.7,2.2,.18,'#0a1038',0,0,0); flaeche(3.5,2,t,0,0,.1); Q(.3,.9,.16,'#8b9bc9',0,-1.2,-.1); Q(1.2,.07,.6,'#8b9bc9',0,-1.52,0); G = alt; };
    let ph = .3; const tl = bild(900,514,(x,w,h) => { x.fillStyle = '#10173f'; x.fillRect(0,0,w,h); const c = ['#17e2ff','#1767ff','#8b5bff','#ffc83d','#46b97d']; for(let r = 0; r < 5; r++){ let a = 24; for(let k = 0; k < 6 && a < w-60; k++){ const b = 70+((r*53+k*97)%130); runde(x,a,54+r*88,Math.min(b,w-a-24),66,10,c[(r+k)%5]); a += b+10; } } x.fillStyle = '#fff'; x.fillRect(24+ph*(w-60),20,6,h-40); x.beginPath(); x.moveTo(13+ph*(w-60),14); x.lineTo(41+ph*(w-60),14); x.lineTo(27+ph*(w-60),42); x.fill(); });
    mon(-1.95,.16,tl); let tk = 0; anim.push(s => { if(s-tk > .08){ tk = s; ph = (s*.12)%1; tl.neu(); } });
    mon(1.95,-.16,bild(900,514,(x,w,h) => { x.fillStyle = lauf(x,w,h,'#ffd18a','#ff7e5f','#6b2be6'); x.fillRect(0,0,w,h*.68); x.fillStyle = '#2a1b5e'; x.beginPath(); x.moveTo(0,h*.68); x.lineTo(210,150); x.lineTo(430,h*.68); x.lineTo(610,200); x.lineTo(w,h*.68); x.fill(); x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(680,110,48,0,7); x.fill(); x.fillStyle = '#10173f'; x.fillRect(0,h*.68,w,h); for(let i = 0; i < 3; i++){ const a = x.createConicGradient(0,190+i*260,h*.84); ['#ff3d71','#ffc83d','#46b97d','#17e2ff','#6b2be6','#ff3d71'].forEach((c,k) => a.addColorStop(k/5,c)); x.fillStyle = a; x.beginPath(); x.arc(190+i*260,h*.84,62,0,7); x.fill(); x.fillStyle = '#10173f'; x.beginPath(); x.arc(190+i*260,h*.84,44,0,7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(200+i*250,h*.82,9,0,7); x.fill(); } }));
    for(const x of [-4.35,4.35]){ Q(.95,1.9,.9,'#141b45',x,2.75,13.9); Z(.3,.06,'#8b9bc9',x,2.45,14.36,{r:[Math.PI/2,0,0]}); Z(.16,.06,'#8b9bc9',x,3.15,14.36,{r:[Math.PI/2,0,0]}); Q(1.1,1.8,1.1,'#1b2558',x,.9,13.9); }
    Q(2,.09,.6,'#ffffff',-.3,1.86,14.75); Z(.32,.1,'#17b6d8',1.4,1.87,14.75);
    Q(1.2,.2,1.1,'#6b2be6',0,1,16.7); Q(1.2,1.5,.2,'#7d43ee',0,1.75,17.32); stab([0,.1,16.7],[0,1,16.7],.09,'#0a1038'); mensch(0,16.7,Math.PI,'#ffffff',{sitz:1,y:.18,h:0,arme:[[.45,1.55,.95],[-.45,1.55,.95]]}); },
  ideen(){
    Z(2.3,.18,'#d39a5f',0,1.6,14.6,{n:44}); Z(.24,1.5,'#0a1038',0,.8,14.6); Z(1,.12,'#0a1038',0,.08,14.6);
    [[-2.9,14.4,1.55,'#ff6b5e',1],[2.9,14.4,-1.55,'#17b6d8',3],[0,12,0,'#ffc83d',0]].forEach(([x,z,r,c,h]) => { Z(.55,.14,'#6b2be6',x,.98,z); stab([x,.05,z],[x,.95,z],.07,'#0a1038'); mensch(x,z,r,c,{sitz:1,y:.14,h,arme:[[.42,1.45,.85],[-.3,1.35,.6]],haar:h === 3 ? '#7a4a1c' : undefined}); });
    [['#ffc83d',-.8,15,.3],['#17e2ff',.2,14.2,-.4],['#ff8fb1',.9,15.1,.2],['#ffffff',-.2,15.6,.05]].forEach(([c,x,z,r]) => Q(.6,.03,.6,c,x,1.71,z,{r:[0,r,0],k:.01}));
    stab([1.6,10,13.4],[1.6,6.3,13.4],.025,'#0a1038'); const b = U(.5,M('#ffe08a',.4,1.5),1.6,5.65,13.4,{s:0}); Z(.22,.45,'#8b9bc9',1.6,6.15,13.4); anim.push(s => b.scale.setScalar(1+Math.sin(s*2)*.03));
    flaeche(5.2,2.5,bild(1040,500,(x,w,h) => { x.fillStyle = '#fff'; x.fillRect(0,0,w,h); x.strokeStyle = '#1767ff'; x.lineWidth = 7; [['Einstieg',70],['Geschichte',390],['Schluss',730]].forEach(([t,a],i) => { x.strokeRect(a,130,240,160); T(x,t,a+120,345,42,'#0a1038','center',650); if(i < 2){ x.beginPath(); x.moveTo(a+252,210); x.lineTo(a+308,210); x.stroke(); } }); T(x,'Deine Idee',70,65,62,'#6b2be6'); x.fillStyle = '#ffc83d'; x.beginPath(); x.arc(190,205,44,0,7); x.fill(); x.fillStyle = '#17b6d8'; x.beginPath(); x.moveTo(430,280); x.lineTo(510,165); x.lineTo(590,280); x.fill(); x.fillStyle = '#ff3d71'; x.beginPath(); x.moveTo(820,165); x.lineTo(820,255); x.lineTo(895,210); x.fill(); }),0,3.7,11.56); Q(5.5,2.8,.14,'#8b9bc9',0,3.7,11.45); for(const d of [-1,1]) Q(.14,2.6,.14,'#8b9bc9',d*2.3,1.2,11.45); },
  nico(){
    const s = -1.7; for(const z of [14.3,15.5]){ stab([s-.95,.1,z],[s+.95,1.75,z],.075,'#c98d52'); stab([s+.95,.1,z],[s-.95,1.75,z],.075,'#c98d52'); } for(const d of [-1,1]){ stab([s+d*.95,1.7,14.3],[s+d*.95,3.7,14.3],.075,'#c98d52'); Q(.2,.12,1.6,'#c98d52',s+d*.95,2.6,14.95); stab([s+d*.95,1.7,15.5],[s+d*.95,2.6,15.5],.07,'#c98d52'); }
    Q(1.9,.12,1.35,'#1767ff',s,1.78,14.9); Q(2,.95,.1,'#1767ff',s,3.2,14.3); flaeche(1.8,.75,bild(480,200,(x,w,h) => T(x,'NICO',w/2,h/2+6,150,'#fff','center')),s,3.2,14.37,{tr:1});
    let t; const im = {}; t = bild(700,820,(x,w,h) => { x.fillStyle = lauf(x,w,h); x.fillRect(0,0,w,h); if(im.o && im.o.ok){ const i = im.o.i, k = Math.max(w/i.width,h/i.height); x.drawImage(i,w/2-i.width*k/2,h-i.height*k,i.width*k,i.height*k); } else T(x,'Nico',w/2,h/2,190,'#fff','center'); }); im.o = lade('bilder/nico-koch.webp',() => t);
    const g = new D.Group(), alt = G; g.position.set(2,3,13.4); g.rotation.set(-.08,-.16,0); G.add(g); G = g; Q(3.2,3.7,.16,'#0a1038',0,0,0); flaeche(2.95,3.45,t,0,0,.1); G = alt; stab([1,.05,13.7],[1.6,1.3,13.35],.07,'#c98d52'); stab([3.1,.05,13.4],[2.5,1.3,13.2],.07,'#c98d52'); stab([2,.05,12.3],[2,2.6,13.1],.07,'#c98d52');
    stativ(-4.1,1.8,13.4); kamera(-4.1,1.8,13.4,2.6); Q(1.1,.75,.8,'#0a1038',.1,.4,16.9); Z(.45,.1,'#8b9bc9',-3.6,.1,16.6); pflanze(4.4,14.5,1.1); },
  zeitreise(){
    Q(4.6,3.5,2.3,'#8a5630',-1,2.75,13.4,{k:.18}); Q(3.1,2.7,.12,'#141414',-1.5,2.8,14.55,{k:.25}); const kn = bild(620,520,(x,w,h) => { x.fillStyle = '#2f6fd1'; x.fillRect(0,0,w,h); x.fillStyle = '#ffc83d'; x.fillRect(0,h*.7,w,h); T(x,'1995',w/2,h*.38,190,'#fff','center'); for(let i = 0; i < h; i += 8){ x.fillStyle = '#00000026'; x.fillRect(0,i,w,3); } }); flaeche(2.8,2.4,kn,-1.5,2.8,14.63); for(const y of [3.7,3]) Z(.24,.14,'#e8d3b0',.72,y,14.6,{r:[Math.PI/2,0,0]}); for(let i = 0; i < 4; i++) Q(.8,.05,.05,'#4b2a13',.72,2.3-i*.16,14.56);
    for(const d of [-1,1]) for(const z of [12.7,14.1]) stab([-1+d*1.8,0,z],[-1+d*1.6,1.1,z],.09,'#4b2a13'); stab([-1,4.5,13.2],[-2.5,6.4,13.2],.04,'#0a1038'); stab([-1,4.5,13.2],[.6,6.4,13.2],.04,'#0a1038');
    Q(1.7,1.7,1.1,'#aeb8bf',3.2,2.6,14.4,{k:.06}); Q(1.3,.14,.06,'#141b45',3.2,3.1,14.97); Q(.24,1.8,.24,'#5d666e',3.2,.9,14.4); const fl = Q(.95,.9,.04,'#ffffff',3.2,3.75,14.72,{k:.01,r:[-.1,0,.07]}); flaeche(.85,.8,bild(300,280,(x,w,h) => { T(x,'5 für 4',w/2,90,76,'#c1121f','center'); T(x,'Gipfeli',w/2,185,64,'#0a1038','center'); }),0,0,.03,{g:fl,tr:1});
    const c = Q(3,1.9,.42,'#26262b',1.5,.98,17,{r:[-.22,-.35,0]}); flaeche(2.7,1.15,bild(700,300,(x,w,h) => { runde(x,0,0,w,h,24,'#fff4dc'); x.fillStyle = '#ff6b5e'; x.fillRect(0,0,w,90); T(x,'Mix 1990',w/2,48,62,'#fff','center'); runde(x,120,120,460,150,75,'#26262b'); for(const a of [210,490]){ x.fillStyle = '#fff'; x.beginPath(); x.arc(a,195,50,0,7); x.fill(); x.fillStyle = '#26262b'; x.beginPath(); x.arc(a,195,20,0,7); x.fill(); } }),0,.2,.225,{g:c,tr:1}); },
  kontakt(){
    const g = new D.Group(), alt = G; g.position.set(-.7,2.15,13.6); g.rotation.set(-.08,.12,0); G.add(g); G = g; Q(5.4,3.3,.3,'#1767ff',0,0,0); flaeche(5,2.9,bild(1000,580,(x,w,h) => { T(x,'Dein Projekt',60,130,124,'#fff'); x.fillStyle = '#ffffff80'; x.fillRect(60,235,w-120,5); T(x,'Szene 1',60,320,64,'#fff','left',600); T(x,'Klappe 1',w/2+20,320,64,'#fff','left',600); x.fillRect(60,400,w-120,5); T(x,'Regie: wir zwei',60,490,64,'#fff','left',600); }),0,0,.17,{tr:1});
    const arm = new D.Group(); arm.position.set(-2.6,1.75,0); g.add(arm); const st = bild(1080,130,(x,w,h) => { x.fillStyle = '#0a1038'; x.fillRect(0,0,w,h); x.fillStyle = '#fff'; for(let i = -1; i < 9; i++){ x.beginPath(); x.moveTo(i*150,h); x.lineTo(i*150+75,h); x.lineTo(i*150+145,0); x.lineTo(i*150+70,0); x.fill(); } }); Q(5.4,.65,.32,'#0a1038',2.65,.3,0,{g:arm}); flaeche(5.35,.6,st,2.65,.3,.17,{g:arm}); anim.push((s,hier) => { const q = s%5; arm.rotation.z = hier && q < .35 ? .5*(1-q/.35)**2 : hier && q < 1 ? 0 : hier && q < 2 ? .5*(q-1) : .5; }); G = alt;
    mensch(3.6,15.4,-.35,'#ffc83d',{h:0,arme:[[.36,1.1,.15],[-.6,2.35,.1]]}); Q(1.7,1.15,.12,'#ffffff',-3.5,.9,16.6,{r:[-.25,.4,0]}); const v = new D.Shape(); v.moveTo(-.8,.5); v.lineTo(.8,.5); v.lineTo(0,-.12); const vm = put(new D.ExtrudeGeometry(v,{depth:.03,bevelEnabled:false}),'#c3d5f4',-3.47,.92,16.68,{r:[-.25,.4,0]}); pflanze(4.5,13.4,1.2); }
};

/* ---------- Arena bauen ---------- */
G = S; Z(60,.5,new D.MeshBasicMaterial({color:F.bg,toneMapped:false}),0,-.95,0,{s:0,n:64}); Z(23.5,.6,F.boden,0,-.62,0,{s:0,n:96});
Z(6.9,.5,F.mitte,0,-.1,0,{n:72}); put(new D.TorusGeometry(6.9,.07,10,96),M('#17e2ff',.5,.8),0,.17,0,{r:[Math.PI/2,0,0],s:0});
const logo = new D.Group(); S.add(logo); G = logo;
{ const P = 'pts', r = 2.7, bogen = (sh,a,b,n) => { for(let i = 0; i <= n; i++){ const q = a+(b-a)*i/n; sh.lineTo(Math.cos(q)*r,Math.sin(q)*r); } };
  const l = new D.Shape(); l.moveTo(.108*r,r*.99); l.lineTo(-.365*r,0); l.lineTo(.108*r,-r*.99); bogen(l,-1.463,-4.82,40);
  const q = new D.Shape(); q.moveTo(.541*r,.351*r); q.lineTo(.122*r,-.595*r); q.lineTo(.297*r,-.955*r); bogen(q,-1.27,.49,24);
  const ex = {depth:.55,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:4,curveSegments:40};
  for(const s of [l,q]){ const geo = new D.ExtrudeGeometry(s,ex); geo.translate(0,0,-.28); const p = geo.attributes.position, col = new Float32Array(p.count*3), a = new D.Color('#17e2ff'), b = new D.Color('#1767ff'), c = new D.Color('#6b2be6'), t = new D.Color(); for(let i = 0; i < p.count; i++){ const v = (p.getY(i)-p.getX(i)*.35)/r; v > 0 ? t.lerpColors(b,a,Math.min(1,v)) : t.lerpColors(b,c,Math.min(1,-v)); t.toArray(col,i*3); } geo.setAttribute('color',new p.constructor(col,3)); const m = new D.Mesh(geo,new D.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.15})); m.castShadow = true; m.position.y = 3.5; logo.add(m); } }
G = S; Z(1.5,.3,'#0a1038',0,.3,0); stab([0,.2,0],[0,.85,0],.16,'#0a1038');

const W = Math.PI*2/N, plaetze = tafeln.map((el,i) => {
  const g = new D.Group(), a = i*W; g.rotation.y = a; S.add(g); const h = W/2-.022, s = new D.Shape(), r1 = 8.6, r2 = 21.6; s.absarc(0,0,r2,-Math.PI/2-h,-Math.PI/2+h,false); s.absarc(0,0,r1,-Math.PI/2+h*.965,-Math.PI/2-h*.965,true);
  const geo = new D.ExtrudeGeometry(s,{depth:.55,bevelEnabled:true,bevelSize:.1,bevelThickness:.08,bevelSegments:3,curveSegments:24}); geo.rotateX(-Math.PI/2); const mat = new D.MeshStandardMaterial({color:F.platz,roughness:.75}), m = new D.Mesh(geo,mat); m.position.y = -.63; m.receiveShadow = m.castShadow = true; m.userData.i = i; g.add(m);
  const inh = new D.Group(); g.add(inh); G = inh; BAU[el.id.slice(2)](); 
  const b = document.createElement('button'); b.className = 'schild'; b.textContent = el.dataset.kurz; b.addEventListener('click',() => geh(i)); for(const ev of ['pointerenter','focus']) b.addEventListener(ev,() => ueber = i); for(const ev of ['pointerleave','blur']) b.addEventListener(ev,() => ueber = -1); box.querySelector('.schilder').append(b);
  return {el,g,m,b,a,hoch:0,inh};
});

/* ---------- Kamera ---------- */
let wo = -1, ueber = -1, w = 1, h = 1, faktor = 1, dreh = .32, flug = null;
const k = {a:dreh,r:1,y:1,tr:0,ty:0,n:0}, eio = t => t < .5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2, schmal = () => innerWidth < 821;
const oben = () => ({a:dreh,r:30.5*faktor,y:43*faktor,tr:0,ty:0,n:0});
const platz = i => ({a:plaetze[i].a,r:schmal() ? 13.5+Math.min(24,12.5/Math.min(1,w/h*1.12)) : 24.6,y:schmal() ? 6.4 : 4.3,tr:13.5,ty:schmal() ? 2.7 : 2.6,n:1});
function mass(){ w = box.clientWidth; h = box.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio||1,schmal() ? 1.5 : 1.75)); R.setSize(w,h,false); K.aspect = w/h; faktor = schmal() ? Math.max(1,.94/(w/h)) : Math.max(1,1.5/(w/h)); if(!flug) Object.assign(k,wo < 0 ? oben() : platz(wo)); }
function fliege(z){ const q = ((z.a-k.a)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI; flug = {von:{...k},nach:{...z,a:k.a+q},t:performance.now(),ms:still ? 1 : 1500}; }
function geh(i,hash=true){ if(i === wo) return; wo = i; box.classList.toggle('nah',i >= 0); tafeln.forEach((t,j) => { t.classList.toggle('an',j === i); t.inert = j !== i; }); plaetze.forEach(p => p.b.tabIndex = i < 0 ? 0 : -1); ueber = -1;
  if(i < 0) dreh = k.a; fliege(i < 0 ? oben() : platz(i)); if(hash) history.pushState(null,'',i < 0 ? location.pathname+location.search : '#'+tafeln[i].id.slice(2));
  if(i >= 0) setTimeout(() => tafeln[i].querySelector('h2').focus({preventScroll:true}),60); }
const ausHash = () => { const i = tafeln.findIndex(t => t.id === 'p-'+location.hash.slice(1)); geh(i,false); };
addEventListener('popstate',ausHash); addEventListener('hashchange',ausHash); addEventListener('resize',mass);
addEventListener('keydown',e => { if(wo < 0) return; if(e.key === 'Escape') geh(-1); if(e.key === 'ArrowRight') geh((wo+1)%N); if(e.key === 'ArrowLeft') geh((wo+N-1)%N); });
box.querySelectorAll('.zurueck').forEach(b => b.addEventListener('click',() => geh(-1)));
box.querySelectorAll('.weiter').forEach(b => b.addEventListener('click',() => geh((wo+1)%N))); box.querySelectorAll('.vorher').forEach(b => b.addEventListener('click',() => geh((wo+N-1)%N)));

/* Drehen mit Ziehen, Anwählen mit Tippen */
const ray = new D.Raycaster(), maus = new D.Vector2(); let zug = null, schwung = 0;
const treffer = e => { const b = cv.getBoundingClientRect(); maus.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2); ray.setFromCamera(maus,K); const t = ray.intersectObjects(plaetze.map(p => p.g),true)[0]; if(!t) return -1; let o = t.object; while(o && !plaetze.some(p => p.g === o)) o = o.parent; return plaetze.findIndex(p => p.g === o); };
cv.addEventListener('pointerdown',e => { zug = {x:e.clientX,y:e.clientY,l:e.clientX,m:0}; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove',e => { if(zug){ zug.m = Math.max(zug.m,Math.hypot(e.clientX-zug.x,e.clientY-zug.y)); if(wo < 0 && !flug && zug.m > 6){ const d = -(e.clientX-zug.l)*.0052; k.a = dreh += d; schwung = d; } zug.l = e.clientX; } else if(wo < 0 && e.pointerType === 'mouse'){ ueber = treffer(e); cv.style.cursor = ueber < 0 ? 'grab' : 'pointer'; } });
cv.addEventListener('pointerup',e => { const z = zug; zug = null; if(z && z.m <= 6 && wo < 0){ const i = treffer(e); if(i >= 0) geh(i); } }); cv.addEventListener('pointercancel',() => zug = null); cv.addEventListener('pointerleave',() => { if(!zug) ueber = -1; });

/* ---------- Ablauf ---------- */
const v = new D.Vector3(), c1 = new D.Color(F.platz), c2 = new D.Color(F.an); let vor = 0, lauft = false, bilder = 0;
function bildlauf(n){ requestAnimationFrame(bildlauf); if(document.hidden && bilder > 2) return; const dt = Math.min(.05,(n-vor)/1000), s = n/1000; vor = n; bilder++;
  if(flug){ const t = Math.min(1,(n-flug.t)/flug.ms), q = eio(t); for(const x in k) k[x] = flug.von[x]+(flug.nach[x]-flug.von[x])*q; if(t >= 1){ flug = null; if(wo < 0) dreh = k.a; } }
  else if(wo < 0 && !still){ if(!zug){ schwung *= Math.exp(-dt*3); dreh += schwung; k.a = dreh; } }
  if(!still || bilder < 4) anim.forEach(f => f(still ? 1.6 : s,wo === N-1)); if(!still) logo.rotation.y = s*.45;
  const atm = wo >= 0 && !flug && !still ? Math.sin(s*.5)*.012 : 0;
  K.position.set(Math.sin(k.a+atm)*k.r,k.y,Math.cos(k.a+atm)*k.r); K.lookAt(Math.sin(k.a)*k.tr,k.ty,Math.cos(k.a)*k.tr);
  schmal() ? K.setViewOffset(w,h,0,h*.2*k.n-h*.05*(1-k.n),w,h) : K.setViewOffset(w,h,w*.17*k.n-w*.1*(1-k.n),h*.012*(1-k.n),w,h); K.updateProjectionMatrix();
  sonne.position.set(Math.sin(k.a-.75)*24,32,Math.cos(k.a-.75)*24);
  plaetze.forEach((p,i) => { const z = i === ueber && wo < 0 ? 1 : 0; p.hoch += (z-p.hoch)*(still ? 1 : 1-Math.exp(-dt*10)); p.g.position.y = p.hoch*.7; p.m.material.color.lerpColors(c1,c2,p.hoch);
    v.set(Math.sin(p.a)*22.4,.4+p.g.position.y,Math.cos(p.a)*22.4).project(K); const x = Math.min(w-p.b.offsetWidth/2-6,Math.max(p.b.offsetWidth/2+6,(v.x*.5+.5)*w)); p.b.style.transform = `translate(${x}px,${Math.min(h-30,(.5-v.y*.5)*h)}px) translate(-50%,-50%)`; p.b.classList.toggle('an',i === ueber); });
  R.render(S,K); }
const start = () => { if(lauft) return; lauft = true; mass(); const i = tafeln.findIndex(t => t.id === 'p-'+location.hash.slice(1)); tafeln.forEach(t => t.inert = true); if(i >= 0) geh(i,false); box.classList.add('bereit'); requestAnimationFrame(bildlauf); };
document.fonts.load('750 40px Anybody').then(() => { S.traverse(o => o.material && o.material.map && o.material.map.neu && o.material.map.neu()); }).catch(() => {}).finally(start); setTimeout(start,1500);
window.KARTE = {geh,k,R};
})();
