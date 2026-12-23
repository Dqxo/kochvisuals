/* KochVisuals: 3D-Glas, Übergänge, Ladebildschirm, Klar/Wild.
   Jede Seite setzt vor diesem Skript window.SEITE = 'start' | 'leistungen' | 'idee' | 'ablauf' | 'ich' | 'kontakt' | 'spiel' | 'karte'. */
const SHOWREEL = 'videos/showreel.mp4';          // erscheint im Glas auf der Startseite, sobald die Datei existiert
/* Offizielle Logos: SVG- oder PNG-Dateien in den Ordner «logos» legen und hier eintragen, z. B. {Instagram:'logos/instagram.svg'}.
   Ohne Eintrag erscheint der Name der Plattform. Bitte die Marken-Richtlinien der Plattformen beachten. */
const LOGOS = {};
const EMAIL = 'nico@kochvisuals.ch';

const $ = id => document.getElementById(id), $$ = q => [...document.querySelectorAll(q)];
const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
const ramp = (v,a,b) => { const t = clamp((v-a)/(b-a)); return t*t*(3-2*t); };
const klar = document.documentElement.classList.contains('klar'), calm = document.documentElement.classList.contains('ruhig');
const phone = () => innerWidth < 821;
const add = (tag,cls,html='') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; document.body.append(e); return e; };
const store = { get(k,d){ try{ return JSON.parse(localStorage.getItem('kv-'+k)) ?? d; }catch{ return d; } }, set(k,v){ try{ localStorage.setItem('kv-'+k,JSON.stringify(v)); }catch{} } };

/* ================= 3D-Glas (WebGL) =================
   Formen: 0 Logo, 1 Handy, 2 Kamera, 3 Haus, 4 Timeline, 5 Glühbirne, 6 Sprechblase, 7 Play, 8 Klappe, 9 Webseite */
const FRAG = `precision highp float;
uniform vec2 R,M,O; uniform float T,P,W,S,Z,V,VA,A,B,X,G,N,L; uniform sampler2D tex;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float smin(float a,float b,float k){return -smax(-a,-b,k);}
float hp(vec2 p,vec2 a,vec2 n){return dot(p-a,normalize(n));}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float slab(float d,float z,float h){vec2 w=vec2(d+.07,abs(z)-h+.07);return min(max(w.x,w.y),0.)+length(max(w,0.))-.07;}
float left(vec2 p){float w=min(hp(p,vec2(.108,1.),vec2(1.,-.473)),hp(p,vec2(-.365,0.),vec2(1.,.473)));return smax(length(p)-1.,w,.07);}
float right(vec2 p){float d=smax(length(p)-1.,hp(p,vec2(.541,.351),vec2(-.946,.419)),.07);
 d=smax(d,hp(p,vec2(.122,-.595),vec2(-.364,-.175)),.07);return smax(d,hp(p,vec2(.541,.351),vec2(-.122,.337)),.07);}
float tri(vec2 p,float r){return max(max(dot(p,vec2(-1.,0.)),dot(p,vec2(.5,.866))),dot(p,vec2(.5,-.866)))-r;}
float shape(float k,vec3 p){
 if(k<.5){vec3 a=p,b=p;a.x+=S;a.xz*=rot(S*.9);a.z+=S*.25;b.x-=S;b.xz*=rot(-S*.9);b.z-=S*.25;
  return min(slab(left(a.xy),a.z,.2),slab(right(b.xy),b.z,.2));}
 if(k<1.5){float d=box(p,vec3(.52,1.,.11),.09);d=max(d,-box(p-vec3(0.,0.,.13),vec3(.44,.88,.06),.04));
  return min(d,slab(tri(p.xy+vec2(.03,0.),.11),p.z-.1,.1));}
 if(k<2.5){float d=box(p-vec3(-.05,-.1,0.),vec3(.82,.5,.3),.1);d=min(d,box(p-vec3(-.3,.5,0.),vec3(.26,.16,.17),.06));
  vec3 q=p-vec3(.05,-.08,.42);d=min(d,max(cyl(q,.42,.28,.05),-cyl(q-vec3(0.,0.,.26),.31,.2,.02)));
  d=min(d,length((q-vec3(0.,0.,.02))*vec3(1.,1.,1.6))/1.6*1.-.2);return min(d,cyl(p-vec3(.52,.44,0.),.1,.09,.03));}
 if(k<3.5){vec2 a=vec2(abs(p.x),p.y);float w=max(a.x-.66,abs(p.y+.3)-.52),r=max(dot(a-vec2(0.,.92),normalize(vec2(.72,.94))),-p.y+.1);
  float d=min(w,r);d=max(d,-max(abs(p.x+.24)-.16,p.y+.12));d=max(d,-max(abs(p.x-.28)-.17,abs(p.y+.2)-.17));
  d=min(d,max(abs(p.x-.42)-.09,abs(p.y-.55)-.28));return slab(d,p.z,.42);}
 if(k<4.5){float d=box(p-vec3(-.32,.5,0.),vec3(.62,.19,.17),.07);d=min(d,box(p-vec3(.62,.5,0.),vec3(.27,.19,.17),.07));
  d=min(d,box(p-vec3(.14,0.,0.),vec3(.86,.19,.17),.07));d=min(d,box(p-vec3(-.52,-.5,0.),vec3(.4,.19,.17),.07));d=min(d,box(p-vec3(.4,-.5,0.),vec3(.46,.19,.17),.07));
  d=min(d,box(p-vec3(.24,.05,.06),vec3(.035,1.,.24),.03));return min(d,slab(tri((p.xy-vec2(.24,1.05)).yx*vec2(-1.,1.),.09),p.z-.06,.24));}
 if(k<5.5){float d=length(p-vec3(0.,.28,0.))-.68;vec3 q=p.xzy;d=smin(d,cyl(q-vec3(0.,0.,-.5),.27,.2,.04),.3);
  d=min(d,cyl(q-vec3(0.,0.,-.72),.31,.055,.05));d=min(d,cyl(q-vec3(0.,0.,-.86),.28,.055,.05));return min(d,cyl(q-vec3(0.,0.,-.97),.15,.06,.04));}
 if(k<6.5){vec2 q=abs(p.xy-vec2(0.,.12))-vec2(.92,.6)+.3;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.3;
  d=min(d,max(max(-(p.x+.62),p.y+.3),dot(p.xy-vec2(-.6,-.92),normalize(vec2(1.,-.9)))));
  float c=min(length(p.xy-vec2(0.,.12)),length(vec2(abs(p.x)-.42,p.y-.12)))-.12;return slab(max(d,-c),p.z,.24);}
 if(k<7.5)return slab(smax(tri(p.xy+vec2(-.02,0.),.5),length(p.xy)-.93,.12),p.z,.3);
 if(k>8.5){float d=box(p,vec3(1.,.72,.12),.09);d=max(d,-box(p-vec3(0.,-.14,.15),vec3(.9,.48,.07),.03));
  vec3 a=p-vec3(-.82,.52,.12);d=min(d,min(length(a),min(length(a-vec3(.17,0.,0.)),length(a-vec3(.34,0.,0.))))-.055);
  d=min(d,box(p-vec3(-.42,-.12,.12),vec3(.36,.32,.05),.04));d=min(d,min(box(p-vec3(.42,.08,.12),vec3(.36,.06,.05),.04),box(p-vec3(.34,-.12,.12),vec3(.28,.06,.05),.04)));
  vec2 c=p.xy-vec2(.62,-.42);float m=max(max(-c.x,dot(c,normalize(vec2(.72,.7)))-.06),-c.y*.94+c.x*-.34-.52);return min(d,slab(max(max(-c.x-.12,dot(c,vec2(.71,.71))-.02),dot(c,vec2(.38,-.92))-.34),p.z-.3,.1));}
 float d=box(p-vec3(0.,-.24,0.),vec3(.95,.56,.09),.05);vec3 q=p-vec3(-.9,.42,0.);q.xy*=rot(-S);return min(d,box(q-vec3(.9,.02,0.),vec3(.95,.115,.09),.05));}
mat3 Q;
float map(vec3 p){p=Q*p;float d=shape(A,p);return X>.001?mix(d,shape(B,p),X):d;}
vec3 pal(vec3 c){float l=dot(c,vec3(.3,.45,.25));return mix(c,l*vec3(1.75,1.12,.34)+vec3(.02,.01,0.),G);}
vec3 flow(vec2 q){float t=T*.16;q+=N;
 for(int i=0;i<4;i++){float f=float(i);q+=.55*sin(q.yx*(1.15+f*.32)+vec2(t*1.3+f*1.7,-t+f*2.1));}
 float a=.5+.5*sin(q.x*1.1+q.y*.7),b=.5+.5*sin(q.y*1.4-q.x*.5+1.);
 vec3 c=mix(vec3(.012,.03,.13),vec3(.05,.27,1.),a*a);
 c+=vec3(.36,.08,.85)*pow(b,3.)*.75;c+=vec3(.1,.95,1.)*pow(a*b,3.)*1.5;return pal(c);}
vec3 vid(vec2 u){vec2 s=u;float r=R.x/R.y;if(r>VA)s.y*=VA/r;else s.x*=r/VA;return texture2D(tex,s*.5+.5).rgb;}
void main(){
 vec2 u=(gl_FragCoord.xy*2.-R)/R;float ar=R.x/R.y,ins=smoothstep(.3,.75,P);
 vec3 rd=normalize(vec3((u.x-O.x)*ar,u.y-O.y,-1.6)),ro=vec3(0.,-.03,Z);
 float cx=cos(M.y),sx=sin(M.y),cy=cos(M.x),sy=sin(M.x);
 Q=mat3(1.,0.,0.,0.,cx,-sx,0.,sx,cx)*mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);
 vec3 c=flow(vec2(u.x*ar,u.y)*(1.25-.5*ins)+3.)*mix(.36,1.05,ins);
 if(V>.5)c=mix(c,vid(u)*mix(.75,.6,ins),smoothstep(.02,.5,P));
 c=mix(c,vec3(.972,.985,1.)-flow(vec2(u.x*ar,u.y)+3.).zyx*vec3(.09,.05,.0),L);
 float t=max(0.,Z-1.9),d=1.,mn=1.;bool hit=false;
 if(P<.72)for(int i=0;i<80;i++){d=map(ro+rd*t);if(d<.0018){hit=true;break;}mn=min(mn,d);t+=d*.82;if(t>Z+2.4)break;}
 if(!hit)c+=pal(vec3(.08,.4,1.))*exp(-mn*26.)*.4*(1.-smoothstep(.3,.5,P))*(1.-L);
 if(hit){vec3 p=ro+rd*t;vec2 e=vec2(.002,0.);
  vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
  float fr=pow(1.-max(dot(n,-rd),0.),3.);vec3 q=Q*p,rl=reflect(rd,n),g;
  vec2 b=u*vec2(ar,1.)*.9+q.xy*.35;
  g.r=flow(b+n.xy*.95).r;g.g=flow(b+n.xy*1.08).g;g.b=flow(b+n.xy*1.2).b;
  vec3 tint=mix(vec3(.36,.1,.95),vec3(.06,.36,1.),smoothstep(-1.,-.1,q.y));
  tint=pal(mix(tint,vec3(.05,.9,1.),smoothstep(.0,1.,q.y-q.x*.35)));
  vec2 h=q.xy-vec2(-.9,.42);h*=rot(-S);bool arm=A>7.5&&A<8.5&&X<.5&&h.y>-.105;
  if(arm)tint=mix(vec3(.01,.02,.1),mix(vec3(.9,1.,1.),vec3(.35,.68,1.),L),smoothstep(-.15,.15,sin((h.x-h.y)*13.)));
  vec3 m=tint*(arm?1.:.62)+g*(arm?.2:.75);
  if(V>.5)m=mix(m,vid(u+n.xy*.22)*1.15+tint*.16,.72);
  m+=flow(rl.xy*2.2+rl.z)*fr*1.5+pal(vec3(.75,.95,1.))*fr*.55;
  m+=vec3(1.)*pow(max(dot(rl,normalize(vec3(-.5,.8,.7))),0.),48.)*1.3;
  m+=pal(vec3(.6,.85,1.))*pow(max(dot(rl,normalize(vec3(.8,-.1,.6))),0.),20.)*.35;
  c=mix(m,c,smoothstep(.6,.72,P));}
 c=mix(c/(1.+max(c-.75,0.)*.6),c,L);c=mix(c,vec3(1.),W);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
 gl_FragColor=vec4(c,1.);}`;

const cv = $('gl'), gl = cv && cv.getContext('webgl',{antialias:false,powerPreference:'high-performance'});
let U = null, scale = Math.min(devicePixelRatio||1,1.5), video = null, videoOK = false;
if(gl){
  const sh = (t,s) => { const o = gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG)); gl.linkProgram(pr);
  if(gl.getProgramParameter(pr,gl.LINK_STATUS)){
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr,'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    U = {}; for(const n of 'R M O T P W S Z V VA A B X G N L'.split(' ')) U[n] = gl.getUniformLocation(pr,n);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([4,8,34]));
    for(const [k,v] of [['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']]) gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
    if(window.SEITE === 'start' && location.protocol.startsWith('http')){
      video = document.createElement('video'); Object.assign(video,{muted:true,loop:true,playsInline:true,preload:'auto'});
      video.addEventListener('playing',() => videoOK = true); video.src = SHOWREEL; if(!calm) video.play().catch(()=>{});
    }
  }
}
function size(){ if(!cv) return; cv.width = Math.round(innerWidth*scale); cv.height = Math.round(cv.clientHeight*scale); gl && gl.viewport(0,0,cv.width,cv.height); }

/* ================= Regie: was das Glas auf welcher Seite tut ================= */
let y = scrollY, mx = 0, my = 0, tx = 0, ty = 0, prev = 0, slow = 0, boom = 0, gold = 0, goldNow = 0;
let t0 = performance.now(); const head = $('top'), darks = $$('[data-dark]'), next = document.querySelector('.next');
const D = { a:0,b:0,t:0,Z:3.05,O:[.47,.06],S:0,W:0,P:0,ry:-.42,rx:0,n:0,sway:1 };
let measure = () => {}, direct = () => null;
const follow = (els,forms,vh) => { let k = 0, best = 1e9; els.forEach((e,i) => { const r = e.getBoundingClientRect(), d = Math.abs((r.top+r.bottom)/2-vh/2); if(d < best){ best = d; k = i; } });
  const r = els[k].getBoundingClientRect(), ph = phone(), cy = ph ? r.top+200 : (r.top+r.bottom)/2;
  return {...D, a:forms[k], Z:ph ? 7.6 : 3.9, O:[ph ? 0 : .52,1-2*cy/vh], ry:-.45, rx:.1, n:k*1.3}; };

/* Kamera gleitet zwischen Stationen; an jeder Station ruht sie kurz */
const station = (q,n) => { const f = clamp(q,0,n-1), i = Math.min(n-2,Math.floor(f)); return [i, ramp(f-i,.28,.72), f]; };

const still = calm && !klar;      // Systemeinstellung «weniger Bewegung»
if(window.SEITE === 'start'){
  const flight = $('flug'), intro = $('intro');
  direct = (y,vh,s) => {
    const len = Math.max(1,flight.offsetHeight-vh), p = still ? 0 : clamp(y/len), ph = phone();
    if(!still){ const out = ramp(p,.06,.42); intro.style.opacity = 1-out; intro.style.transform = `translateY(${-out*10}vh)`; intro.style.visibility = out > .99 ? 'hidden' : 'visible'; }
    if(y > flight.offsetHeight) return null;
    const born = still ? 1 : 1-Math.pow(1-clamp((performance.now()-t0-250)/2200),4), Z0 = ph ? 6.4 : 3.7, e = 1-ramp(p,.02,.5), lift = still ? 2*y/vh : 0;
    return {...D, Z:Z0+(-1.4-Z0)*ramp(p,.08,.92), O:ph ? [.1*e,.44*e+lift] : [.46*e,.02*e+lift], S:1.5*(1-born)+.3*ramp(p,.3,.65), W:ramp(p,.72,1), P:p*.7, sway:1-ramp(p,.08,.5), ry:-.42*(1-ramp(p,.08,.5))};
  };
}
if(window.SEITE === 'start' && !klar){
  const zeit = $('zeit'), n = 8, flugDirect = direct;
  /* Zeitreise: ein Rahmen (die Werbung) verwandelt sich von Jahrzehnt zu Jahrzehnt */
  const years = [1990,1995,2000,2005,2010,2015,2020,2027];
  const bg = [[246,196,62],[20,112,104],[178,206,214],[214,232,250],[58,92,170],[240,120,140],[52,22,110],[6,12,44]], dark = [0,1,0,0,1,0,1,1];
  //           Breite Höhe  Radius Drehung  x     y    Randfarbe        Rand
  const fr = [[.35,.5,.004,-3,0,-.02,[255,255,255],0],[.60,.45,.05,0,0,-.05,[24,24,26],.012],[.66,.48,.012,0,0,-.09,[40,42,48],.008],[.8,.48,.012,0,0,-.08,[60,64,72],.014],
    [.56,.74,.014,0,0,0,[255,255,255],0],[.40,.78,.055,0,0,0,[245,245,248],.014],[.42,.82,.06,0,0,0,[10,10,14],.013],[.42,.82,.06,0,0,0,[235,242,255],.013]];
  const frame = $('rahmen'), acts = $$('#zeit .akt'), skins = $$('#rahmen .haut'), props = $$('#zeit .req'), cols = $$('#jahr i'), hand = $$('.hand'), tabs = $$('.jahre button'), stage = zeit.querySelector('.stage');
  const lerp = (a,b,t) => a+(b-a)*t, L3 = (a,b,t) => a.map((v,i) => Math.round(lerp(v,b[i],t)));
  let S = 500, era = -1, eraT = 0, last = 0, warp = 0, pk = -.95, birth = 0;
  measure = () => { S = phone() ? Math.min(innerHeight*.43,innerWidth*1.02) : Math.min(innerHeight*.76,innerWidth*.48); zeit.style.setProperty('--S',S+'px'); if(!still) zeit.style.height = '900vh'; };
  const span = n-1+1.2, prog = f => (f+.95)/span;
  tabs.forEach((b,i) => b.addEventListener('click',() => scrollTo({top:zeit.offsetTop+(zeit.offsetHeight-innerHeight)*prog(i),behavior:klar?'auto':'smooth'})));
  function journey(y,vh){
    const f = clamp((y-zeit.offsetTop)/Math.max(1,zeit.offsetHeight-vh))*span-.95, [i,t] = station(f,n), k = i+t;
    const A = fr[i], B = fr[i+1], e = t, put = ramp(f,-.85,-.12), up = i === 0 ? (1-put)*-.46 : 0;
    const now = performance.now(), dt = Math.min(50,now-last)/1000; last = now; warp += (Math.min(1,Math.abs(k-pk)/Math.max(.004,dt)*.55)-warp)*Math.min(1,dt*7); pk = k;
    const flip = t < .5 ? t*180 : t*180-180, ax = i%2 ? 'X' : 'Y', dip = 1-.12*Math.sin(t*Math.PI), sh = era === 0 && put > .97 && !klar ? Math.sin(now/38)*Math.max(0,1-(now-eraT)/500)*.5 : 0;
    frame.style.cssText = `width:${lerp(A[0],B[0],e)*S}px;height:${lerp(A[1],B[1],e)*S}px;border-radius:${lerp(A[2],B[2],e)*S}px;border:${lerp(A[7],B[7],e)*S}px solid rgb(${L3(A[6],B[6],e)});transform:translate(-50%,-50%) translate(${lerp(A[4],B[4],e)*S}px,${(lerp(A[5],B[5],e)+up)*S}px) perspective(${S*2}px) rotate${ax}(${flip}deg) rotate(${lerp(A[3],B[3],e)+(1-put)*(i?0:-7)+sh}deg) scale(${dip})`;
    skins.forEach((el,j) => el.style.visibility = j === (t < .5 ? i : i+1) ? 'visible' : 'hidden');
    props.forEach(el => { const j = +el.dataset.i, o = j === i ? 1-ramp(t,.05,.6) : j === i+1 ? ramp(t,.4,.95) : 0, out = j === i; el.style.visibility = o < .01 ? 'hidden' : 'visible';
      const how = el.dataset.wie; el.style.opacity = how === 'fest' ? Math.min(1,o*2.2) : o; el.style.transform = how === 'fest' ? `translateY(${(1-o)*(out||j===0?1:-1)*S*.95}px)` : `scale(${.55+.45*o}) rotate(${(1-o)*(out?6:-6)}deg)`; });
    const gone = ramp(f,-.1,.3); hand.forEach(h => { h.style.transform = `translate(${gone*.3*S}px,${(up-gone*1.1)*S}px) rotate(${gone*16}deg)`; h.style.visibility = gone > .98 || i > 0 ? 'hidden' : 'visible'; });
    acts.forEach((el,j) => { const o = j === i ? 1-ramp(t,0,.4) : j === i+1 ? ramp(t,.6,1) : 0; el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : 'visible'; el.style.transform = `translateY(${(1-o)*(j === i ? -4 : 4)}vh)`; });
    const yv = lerp(years[i],years[i+1],t), carry = (m) => { const q = yv%m, c = m-1; return q > c ? q-c : 0; };
    [Math.floor(yv/1000)%10+carry(1000),Math.floor(yv/100)%10+carry(100),Math.floor(yv/10)%10+carry(10),yv%10].forEach((v,j) => cols[j].style.transform = `translateY(${-v*(100/11)}%)`);
    const near = Math.round(k); if(near !== era){ era = near; eraT = now; skins.forEach((el,j) => el.classList.toggle('an',j === near)); klang(near); ageText(); }
    alive(near,(now-eraT)/1000,now,dt,k,t);
    const end = ramp(k,6.3,7), isDark = dark[Math.round(k)]; stage.style.backgroundColor = `rgba(${L3(bg[i],bg[i+1],t)},${klar ? 1 : 1-end})`; stage.style.color = isDark ? '#fff' : '#0a1038'; zeit.toggleAttribute('data-hell',!isDark);
    tabs.forEach((b,j) => b.setAttribute('aria-current',Math.round(k) === j)); zeit.style.setProperty('--k',k/(n-1));
  }
  /* ---- Jahrgang: «Da warst du …» ---- */
  const sel = $('jahrgang'), ageEl = $('alter');
  for(let v = 2020; v >= 1930; v--) sel.append(new Option(v,v));
  const ageText = () => { if(!birth){ ageEl.textContent = 'Wie alt warst du da?'; return; } const a = years[Math.max(0,era)]-birth;
    ageEl.textContent = a < 0 ? `Dich gab es noch nicht. Erst in ${-a} ${a === -1 ? 'Jahr' : 'Jahren'}.` : a === 0 ? 'Da kamst du gerade zur Welt.' : era === 7 ? `Und jetzt bist du ${a}. Ging schnell, oder?` : `Da warst du ${a} ${a === 1 ? 'Jahr' : 'Jahre'} alt.`;
    if(!klar) ageEl.animate([{transform:'scale(1.18)'},{transform:'none'}],{duration:500,easing:'cubic-bezier(.2,.8,.2,1)'}); };
  sel.addEventListener('change',() => { birth = +sel.value; ageText(); const f = $('altsatz'), g = 1990-birth;
    f.textContent = !birth ? 'Fühlt sich an wie gestern, oder?' : g > 0 ? `Damals warst du ${g}. Heute bist du ${2027-birth}. Wo ist die Zeit geblieben?` : `Damals gab es dich ${g === 0 ? 'erst ein paar Monate' : 'noch gar nicht'}. Heute bist du ${2027-birth}. Wo ist die Zeit geblieben?`; });

  /* ---- Erinnerungsstücke: schweben, weichen aus, lassen sich werfen ---- */
  const things = $$('#zeit .ding').map((el,n) => ({el,i:+el.dataset.i,hx:+el.dataset.x,hy:+el.dataset.y,x:+el.dataset.x*3.4,y:+el.dataset.y*2-1.2,vx:0,vy:0,r:0,vr:0,n,drag:null}));
  things.forEach(o => { const el = o.el;
    el.addEventListener('pointerdown',e => { o.drag = {x:e.clientX,y:e.clientY,m:0}; try{ el.setPointerCapture(e.pointerId); }catch{} e.preventDefault(); });
    el.addEventListener('pointermove',e => { if(!o.drag) return; const dx = (e.clientX-o.drag.x)/S, dy = (e.clientY-o.drag.y)/S; o.x += dx; o.y += dy; o.vx = o.vx*.6+dx*24; o.vy = o.vy*.6+dy*24; o.vr += dx*90; o.drag.m += Math.abs(dx)+Math.abs(dy); o.drag.x = e.clientX; o.drag.y = e.clientY; });
    for(const ev of ['pointerup','pointercancel']) el.addEventListener(ev,() => { if(o.drag && o.drag.m < .02){ o.vr += 900; o.vy -= 1.6; } o.drag = null; }); });
  /* ---- Plattformen kreisen ums Handy ---- */
  const chips = $$('#zeit .chip'); chips.forEach(c => { const src = LOGOS[c.textContent]; if(src){ const im = new Image(); im.src = src; im.alt = c.textContent; c.replaceChildren(im); c.classList.add('bild'); } });
  /* ---- Zeitsprung und Partikel ---- */
  const fx = $('fx'), fc = fx.getContext('2d'); let bits = [], fw = 0, fh = 0;
  const tint = [['#fff','#c1121f','#2a6f97'],['#fff','#e9b949','#79b7ee'],['#fff','#c800a1','#ff0'],['#fff','#1a34c4','#7e8998'],['#fff','#9fb8ee','#ffd166'],['#fff','#e0457b','#ffd166'],['#ff2f6d','#17e2ff','#fff'],['#17e2ff','#1767ff','#b18bff']];
  function sparks(near,dt){ if(klar) return; const w = stage.clientWidth, h = stage.clientHeight; if(w !== fw || h !== fh){ fw = fx.width = w; fh = fx.height = h; } fc.clearRect(0,0,w,h);
    const cx = w*(phone() ? .5 : .69), cy = h*(phone() ? .47 : .49), R = Math.hypot(w,h)*.6;
    if(warp > .03){ fc.lineCap = 'round'; for(let j = 0; j < 36; j++){ const a = j*2.39996, z = ((j*.6180339+performance.now()/900*(1+warp))%1), q = z*z*R, l = (30+260*z)*warp; fc.strokeStyle = tint[near][j%3]; fc.globalAlpha = Math.min(.4,warp*z*.7); fc.lineWidth = 1+z*5; fc.beginPath(); fc.moveTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q); fc.lineTo(cx+Math.cos(a)*(q+l),cy+Math.sin(a)*(q+l)); fc.stroke(); } }
    if(bits.length < (phone() ? 12 : 24)) bits.push({x:Math.random()*w,y:near === 6 || near === 4 ? h+20 : -20,v:40+Math.random()*90,a:Math.random()*6,s:5+Math.random()*9,c:Math.floor(Math.random()*3),e:near,u:near === 6 || near === 4 ? -1 : 1,p:Math.random()*6});
    bits = bits.filter(b => b.y > -40 && b.y < h+40 && b.e === near); for(const b of bits){ b.y += b.v*b.u*dt*(1+warp*5); b.a += dt*1.6; b.x += Math.sin(b.a+b.p)*22*dt; fc.save(); fc.translate(b.x,b.y); fc.globalAlpha = .62; fc.fillStyle = tint[near][b.c]; const z = b.s;
      if(near === 0){ fc.rotate(b.a); fc.scale(1,Math.cos(b.a*2)); fc.fillRect(-z*.7,-z,z*1.4,z*2); } else if(near === 1) fc.fillRect(0,0,z*2.2,2); else if(near === 2) fc.fillRect(0,0,z,z); else if(near === 3 || near === 4 || near === 7){ fc.beginPath(); fc.arc(0,0,z*.6,0,7); fc.fill(); } else { fc.rotate(Math.sin(b.a)*.4); fc.scale(z/16,z/16); fc.beginPath(); fc.moveTo(0,14); fc.bezierCurveTo(-26,-4,-10,-22,0,-8); fc.bezierCurveTo(10,-22,26,-4,0,14); fc.fill(); } fc.restore(); } fc.globalAlpha = 1; }
  /* ---- Jede Epoche lebt ---- */
  const noise = $('rauschen'), nc = noise.getContext('2d'), nd = nc.createImageData(96,72), chans = $$('.kanal'), query = $('tippen'), likes = $('likes'); let chan = 0, chT = 0;
  const zap = () => { chan = (chan+1)%chans.length; chT = performance.now(); klang(1); };
  frame.addEventListener('click',() => era === 1 && zap());
  function alive(near,sec,now,dt,k,t){
    sparks(near,dt);
    if(near === 1){ if(now-chT > (chan === 0 ? 5200 : 2600)){ chan = (chan+1)%chans.length; chT = now; } const q = (now-chT)/420; chans.forEach((c,j) => c.style.visibility = j === chan ? 'inherit' : 'hidden'); noise.style.opacity = q < 1 ? .9*(1-q*q) : .07;
      for(let p = 0; p < nd.data.length; p += 4){ const v = 60+Math.random()*130; nd.data[p] = nd.data[p+1] = nd.data[p+2] = v; nd.data[p+3] = 255; } nc.putImageData(nd,0,0); }
    if(near === 3){ const q = 'gipfeli in der nähe'; query.textContent = q.slice(0,Math.floor(sec*11)); skins[3].classList.toggle('da',sec > 2.1); }
    if(near === 4) likes.textContent = Math.floor(sec < 3 ? 248*ramp(sec,.2,3) : 248+(sec-3)*3).toLocaleString('de-CH');
    for(const o of things){ const on = Math.abs(k-o.i) < .52, bob = klar ? 0 : 1, tx1 = on ? o.hx*(phone() ? .8 : .87)+Math.sin(now/900+o.n*2)*.014*bob : o.hx*3.2, ty1 = on ? o.hy+Math.cos(now/1100+o.n)*.018*bob : (k > o.i ? -1.3 : 1.3);
      if(!on && Math.abs(o.x-tx1) < .1 && Math.abs(o.y-ty1) < .1){ o.el.style.visibility = 'hidden'; o.vx = o.vy = o.vr = 0; continue; }
      if(!o.drag){ o.vx += ((tx1-o.x)*34-o.vx*5)*dt; o.vy += ((ty1-o.y)*34-o.vy*5)*dt;
        if(on && !phone()){ const px = (tx*.5+.5)*innerWidth-innerWidth*.69, py = (ty*.5+.5)*innerHeight-innerHeight*.49, dx = o.x-px/S, dy = o.y-py/S, m = Math.hypot(dx,dy); if(m < .17 && m > .001){ o.vx += dx/m*dt*4; o.vy += dy/m*dt*4; o.vr += dx*160*dt; } }
        o.x += o.vx*dt; o.y += o.vy*dt; }
      const rest = Math.round(o.r/360)*360+(+o.el.dataset.r||0); o.vr += ((rest-o.r)*7-o.vr*2.6)*dt; o.r += o.vr*dt;
      o.el.style.visibility = 'visible'; o.el.style.transform = `translate(${o.x*S}px,${o.y*S}px) translate(-50%,-50%) rotate(${o.r}deg)`; }
    const out = ramp(k,6.35,7), n = chips.length; chips.forEach((c,j) => { const a = j/n*Math.PI*2+(klar ? .3 : now/3800)+(1-out)*2.4, z = Math.sin(a), rx = (phone() ? .4 : .47)*out, ry = .31*out, sc = (.78+.32*z)*(.3+.7*out);
      c.style.visibility = out < .02 ? 'hidden' : 'visible'; c.style.opacity = out*(z < 0 ? .55+.45*(1+z) : 1); c.style.zIndex = z > 0 ? 4 : 1; c.style.transform = `translate(-50%,-50%) translate(${Math.cos(a)*rx*S}px,${(z*ry*.5+((j%5)-2)*.135)*S}px) scale(${sc})`; });
  }
  /* ---- Töne von früher, selbst erzeugt ---- */
  let tonAn = false, AC = null; const tonBtn = $('ton');
  tonBtn.addEventListener('click',() => { tonAn = !tonAn; tonBtn.textContent = tonAn ? 'Ton aus' : 'Ton an'; tonBtn.setAttribute('aria-pressed',tonAn); if(tonAn){ AC ||= new (window.AudioContext||window.webkitAudioContext)(); AC.resume(); klang(era); } });
  function klang(e){ if(!tonAn || !AC || e < 0) return; const n0 = AC.currentTime+.02, out = AC.createGain(); out.gain.value = .16; out.connect(AC.destination);
    const pip = (f,a,l,ty='sine',v=1,f2) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.setValueAtTime(f,n0+a); if(f2) o.frequency.exponentialRampToValueAtTime(f2,n0+a+l); g.gain.setValueAtTime(0,n0+a); g.gain.linearRampToValueAtTime(v,n0+a+.012); g.gain.setValueAtTime(v,n0+a+l*.6); g.gain.linearRampToValueAtTime(0,n0+a+l); o.connect(g).connect(out); o.start(n0+a); o.stop(n0+a+l+.02); };
    const hiss = (a,l,v,f=2500,q=.6) => { const m = Math.ceil(AC.sampleRate*l), b = AC.createBuffer(1,m,AC.sampleRate), x = b.getChannelData(0); for(let i = 0; i < m; i++) x[i] = (Math.random()*2-1)*(1-i/m); const c = AC.createBufferSource(), bf = AC.createBiquadFilter(), g = AC.createGain(); bf.type = 'bandpass'; bf.frequency.value = f; bf.Q.value = q; g.gain.value = v; c.buffer = b; c.connect(bf).connect(g).connect(out); c.start(n0+a); };
    if(e === 0){ hiss(0,.25,1.2,4000); hiss(.3,.09,2.4,500,2); } if(e === 1) hiss(0,.5,1.1);
    if(e === 2){ [697,770,852,941,1209,770].forEach((f,i) => pip(f,i*.09,.07,'sine',.5)); pip(2100,.7,.35,'sine',.4); pip(1200,1.1,.22,'square',.12,2400); pip(1800,1.32,.25,'square',.12,900); hiss(1.55,.8,.9,1800,1.4); }
    if(e === 3){ pip(660,0,.12,'triangle',.7); pip(880,.13,.22,'triangle',.7); } if(e === 4) pip(520,0,.1,'sine',.9,1100);
    if(e === 5){ hiss(0,.05,2,3200); hiss(.09,.06,2,2200); } if(e === 6) for(let i = 0; i < 4; i++) pip(700+i*180,i*.07,.07,'sine',.7,1000+i*200);
    if(e === 7) [392,494,587,784].forEach((f,i) => pip(f,i*.1,.7,'triangle',.45)); }
  /* ---- Schlusssatz ---- */
  const worte = $$('#alt span.w');
  const schluss = vh => worte.forEach(w => { const b = w.getBoundingClientRect().top; w.style.setProperty('--o',still ? 1 : .14+.86*ramp(vh-b,vh*.2,vh*.46)); });

  direct = (y,vh,s) => {
    const vorne = flugDirect(y,vh,s); if(vorne) return vorne;
    schluss(vh); if(!still && y > zeit.offsetTop-vh && y < zeit.offsetTop+zeit.offsetHeight) journey(y,vh);
    return !klar && !still && y > zeit.offsetTop+(zeit.offsetHeight-vh)*.8 && y < $('alt').offsetTop+$('alt').offsetHeight ? {...D, a:0, Z:6, O:[9,9], n:6} : null;
  };
}
if(window.SEITE === 'leistungen'){
  const sec = $('morph'), panels = $$('.panel'), clips = $$('.clips i'), forms = [1,9,2,3,4,5];
  measure = () => { if(!calm) sec.style.height = `${100+panels.length*105}vh`; };
  const at = (y,vh) => clamp((y-sec.offsetTop)/Math.max(1,sec.offsetHeight-vh))*(panels.length-.35)-.3;
  $$('.clips a').forEach((a,i) => a.addEventListener('click',e => { e.preventDefault(); scrollTo({top:sec.offsetTop+(sec.offsetHeight-innerHeight)*clamp((i+.3)/(panels.length-.35)),behavior:'smooth'}); }));
  direct = (y,vh,s) => {
    if(y > sec.offsetTop+sec.offsetHeight) return null;
    if(klar) return null; if(calm) return follow(panels,forms,vh);
    const [i,t,f] = station(at(y,vh),panels.length), ph = phone();
    if(!calm) panels.forEach((el,k) => { const o = k === i ? 1-ramp(t,0,.45) : k === i+1 ? ramp(t,.55,1) : 0, dir = k === i ? -1 : 1;
      el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : 'visible'; el.style.transform = `translateY(${(1-o)*dir*9}vh)`; });
    clips.forEach((c,k) => c.style.transform = `scaleX(${clamp(at(y,vh)+.3-k)})`);
    return {...D, a:forms[i], b:forms[i+1], t:calm?0:t, Z:(ph ? 8.2 : 4.6)+Math.sin(t*Math.PI)*.7, O:ph ? [0,.5] : [.46,.02], ry:-.5+t*Math.PI*2, rx:.1, n:(i+t)*1.3};
  };
}
if(window.SEITE === 'ablauf'){
  const sec = $('walk'), strip = $('strip'), beam = $('beamline'), forms = [6,5,2,7], n = 4;
  measure = () => { if(!calm) sec.style.height = '560vh'; };
  direct = (y,vh,s) => {
    if(y > sec.offsetTop+sec.offsetHeight) return null;
    if(klar) return null; if(calm) return follow([...strip.querySelectorAll('.step')],forms,vh);
    const q = clamp((y-sec.offsetTop)/Math.max(1,sec.offsetHeight-vh)), [i,t] = station(q*(n-1+.3)-.15,n), ph = phone();
    if(!calm){ strip.style.transform = `translate3d(${-(i+t)*innerWidth}px,0,0)`; beam.style.strokeDashoffset = 1-clamp(.19+(i+t)*.27); }
    const swing = Math.sin(t*Math.PI);
    return {...D, a:forms[i], b:forms[i+1], t:calm?0:ramp(t,.2,.8), Z:(ph ? 7 : 4.4)+swing*1.1, O:ph ? [0,.4+swing*.1] : [.44-swing*.5,.06+swing*.1], ry:-.4+t*Math.PI*2, rx:.08, n:2+(i+t)*1.1};
  };
}
if(window.SEITE === 'ich'){
  const sec = $('look'), words = $$('.weg li'), box = $('grade'), rng = $('regler'); let ends = 0, side = 0;
  rng.addEventListener('input',() => { const v = +rng.value; box.style.setProperty('--x',v+'%');
    const now = v < 4 ? -1 : v > 96 ? 1 : 0; if(now && now !== side){ side = now; if(++ends === 4){ box.classList.add('secret'); } } });
  direct = (y,vh) => {
    words.forEach(w => { const r = w.getBoundingClientRect(); w.style.setProperty('--o',calm ? 1 : .2+.8*ramp(vh-r.top,vh*.08,vh*.34)); });
    if(y > sec.offsetTop+sec.offsetHeight) return null;
    return {...D, a:0, Z:phone() ? 9 : 6.4, O:phone() ? [calm ? 4 : .72,-.78+(calm?2*y/vh:0)] : [-.2,.62+(calm?2*y/vh:0)], n:5};
  };
}
let clap = 0;
if(window.SEITE === 'kontakt'){
  const sec = $('kontakt'), form = $('form');
  try{ const i = sessionStorage.getItem('kv-idee'); if(i){ form.elements.text.value = i; sessionStorage.removeItem('kv-idee'); } }catch{}
  if(location.hash === '#kennenlernvideo') $('thema').value = 'Kennenlernvideo';
  form.addEventListener('submit',e => { e.preventDefault(); const d = new FormData(form); clap = performance.now(); klack(.28);
    toast('Und Action! Dein E-Mail-Programm öffnet sich. Falls nicht: '+EMAIL,6000);
    setTimeout(() => location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Anfrage: '+d.get('thema'))}&body=${encodeURIComponent(d.get('text')+'\n\n'+d.get('name')+(d.get('firma') ? '\n'+d.get('firma') : ''))}`,900); });
  direct = (y,vh,s) => { const k = clap ? (performance.now()-clap)/1000 : 9, ph = phone(), up = y/vh;
    const open = k < .28 ? .5*(1-k/.28)**2 : k < 1.2 ? 0 : .5*ramp(k,1.2,2.2);
    return {...D, a:8, Z:ph ? 7.6 : 5, O:ph ? [0,.42+up*2] : [.6,.3+up*2], S:.12+open*(.8+.2*Math.sin(s*1.4)), ry:-.4, n:7}; };
}
if(window.SEITE === 'idee') direct = y => ({...D, a:5, Z:phone() ? 12 : 6.2, O:[phone() ? .74 : .62,(phone() ? .73 : .6)+2*y/innerHeight], n:6});

if(window.SEITE === 'spiel') direct = () => ({...D, a:4, Z:phone() ? 11 : 7, O:phone() ? [.62,.62] : [.6,.42], n:9});

function frame(now){
  const dt = Math.min(100,now-prev), s = now/1000, vh = innerHeight; prev = now;
  y = still ? scrollY : y+(scrollY-y)*(1-Math.exp(-dt/110)); if(Math.abs(scrollY-y) < .3) y = scrollY;
  const f = 1-Math.exp(-dt/260); mx += (tx-mx)*f; my += (ty-my)*f; goldNow += (gold-goldNow)*(1-Math.exp(-dt/500)); boom *= Math.exp(-dt/620);
  let st = direct(y,vh,s);
  if(head){
    const white = klar || !darks.some(e => { if(e.hasAttribute('data-hell')) return false; const r = e.getBoundingClientRect(); return r.top <= 36 && r.bottom - (e.id === 'flug' && !still ? vh*.3 : 0) > 36; });
    head.classList.toggle('on-light',white); const z = !klar && $('zeit'), inZ = z && scrollY > z.offsetTop-40 && scrollY < z.offsetTop+z.offsetHeight-60;
    head.classList.toggle('bar',window.SEITE !== 'karte' && (klar || !inZ && (window.SEITE === 'start' ? scrollY > $('flug').offsetHeight-vh*.4 : !st || scrollY > vh*(window.SEITE === 'idee' ? .12 : .5) && window.SEITE !== 'leistungen' && window.SEITE !== 'ablauf')));
  }
  if(next){ const r = next.getBoundingClientRect(), on = r.top < vh; next.style.setProperty('--in',ramp(1-r.top/vh,.1,1).toFixed(3));
    if(on && !st) st = {...D, a:+next.dataset.form||0, Z:phone() ? 11 : 7, O:phone() ? [.55,.62-r.top/vh*2] : [.62,.55-r.top/vh*2], ry:s*.35, n:4, S:0}; }
  if(U && st && !document.hidden){
    gl.uniform2f(U.R,cv.width,cv.height); gl.uniform2f(U.O,st.O[0],st.O[1]);
    gl.uniform2f(U.M,st.ry+(mx*.4+Math.sin(s*.5)*.12)*st.sway+boom*5,st.rx+(my*.25+Math.cos(s*.41)*.07)*st.sway+boom*1.4);
    const v = {T:calm?8:s+8,P:st.P,W:st.W,S:st.S+(st.a === 0 ? boom*.9 : 0),Z:st.Z,A:st.a,B:st.b,X:st.t,G:goldNow,N:st.n,L:klar?1:0};
    for(const k in v) gl.uniform1f(U[k],v[k]);
    if(videoOK) try{ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video); }catch{ videoOK = false; }
    gl.uniform1f(U.V,videoOK && st.a === 0 ? 1 : 0); gl.uniform1f(U.VA,videoOK ? video.videoWidth/video.videoHeight : 1.78);
    gl.drawArrays(gl.TRIANGLES,0,3);
    slow = dt > 27 ? slow+1 : Math.max(0,slow-1); if(slow > 24 && scale > .5){ scale = Math.max(.5,scale*.8); slow = 0; size(); }
  }
  requestAnimationFrame(frame);
}
const layout = () => { size(); measure(); };
addEventListener('resize',layout);
addEventListener('pointermove',e => { tx = e.clientX/innerWidth*2-1; ty = e.clientY/innerHeight*2-1; },{passive:true});
layout(); requestAnimationFrame(frame);

/* ================= Seitenübergang: Flug durch das Logo =================
   Raus: die zwei Logo-Hälften schiessen zusammen, die Kamera taucht in die linke Hälfte ein.
   Rein: die Fläche reisst entlang der Logo-Kante auf und gibt die neue Seite frei. */
const wipe = $('wipe'), SEITEN = ['index.html','leistungen.html','idee.html','ablauf.html','ueber-mich.html','kontakt.html','schnitt.html','karte.html'];
const wc = document.createElement('canvas'), wx = wc.getContext('2d'); wipe && wipe.replaceChildren(wc);
const LINKS = new Path2D('M4 -74A74 74 0 1 0 8 74L-27 0 8 -71Q9 -74 4 -74Z'), RECHTS = new Path2D('M43 -27 62 -35Q65 -35 66 -32A74 74 0 0 1 24 70Q22 71 21 69L9 44 38 -23Q39 -26 43 -27Z');
let WW = 0, WH = 0, WR = 1;
const wsize = () => { WR = Math.min(1.5,devicePixelRatio||1); WW = innerWidth; WH = innerHeight; wc.width = WW*WR; wc.height = WH*WR; };
const glas = (w,h) => { const g = wx.createLinearGradient(0,0,w,h); g.addColorStop(0,'#17e2ff'); g.addColorStop(.45,'#1767ff'); g.addColorStop(1,'#6b2be6'); return g; };
const eo = t => 1-Math.pow(1-clamp(t),3), eio = t => { t = clamp(t); return t < .5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; };
const wbase = () => { wx.setTransform(WR,0,0,WR,0,0); wx.globalAlpha = 1; wx.globalCompositeOperation = 'source-over'; };

/* t: 0 bis 1, (px,py): Klickpunkt */
function flugRaus(t,px,py){
  wbase(); wx.clearRect(0,0,WW,WH);
  const A = clamp(t/.5), B = clamp((t-.5)/.5), m = Math.min(WW,WH), s0 = m*.36/74, dive = Math.pow(B,2.6), z = s0*Math.pow(Math.max(WW,WH)/m*26,dive), kick = B > 0 && B < .3 ? Math.sin(B*70)*(1-B/.3)*m*.012 : 0;
  const cx = px+(WW/2-px)*eo(t*1.5)+kick, cy = py+(WH/2-py)*eo(t*1.5)-kick*.6, turn = -.35*dive;
  wx.fillStyle = `rgba(4,8,34,${eo(A*1.15)*.97})`; wx.fillRect(0,0,WW,WH);
  /* Lichtstreifen */
  wx.lineCap = 'round'; for(let i = 0; i < 80; i++){ const a = i*2.39996, q = (Math.abs(Math.sin(i*127.1)*43758.5453)%1+t*2.4)%1, R = Math.hypot(WW,WH)*.62, r0 = q*q*R, l = (40+340*q)*(.35+dive*2.2)*A; wx.globalAlpha = Math.min(.8,q*A); wx.strokeStyle = ['#17e2ff','#5c94ff','#b18bff'][i%3]; wx.lineWidth = 1+q*4; wx.beginPath(); wx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); wx.lineTo(cx+Math.cos(a)*(r0+l),cy+Math.sin(a)*(r0+l)); wx.stroke(); }
  /* Hälften mit Nachbildern: hinten Farbe, vorne Glas */
  for(let g = 5; g >= 0; g--){ const u = eo(clamp(A-g*.055)), far = (1-u)*Math.max(WW,WH)*.95, spin = (1-u)*3.6, back = g*.05*(1-dive);
    [[LINKS,-1],[RECHTS,1]].forEach(([p,d]) => { wx.save(); wx.translate(cx,cy); wx.rotate(turn); wx.scale(z*(1+back*(1-u)*3),z*(1+back*(1-u)*3)); wx.translate(30*dive,0); wx.translate(d*far/s0*(1-dive),d*far*.22/s0*(1-dive)); wx.rotate(d*spin);
      if(g){ wx.globalAlpha = .5*(1-g/6)*(1-dive); wx.fillStyle = ['','#17e2ff','#1787ff','#1767ff','#5a3bf0','#6b2be6'][g]; wx.fill(p); }
      else { wx.globalAlpha = 1; const q = wx.createLinearGradient(-50,-74,50,74); q.addColorStop(0,'#3df0ff'); q.addColorStop(.5,'#1767ff'); q.addColorStop(1,'#6b2be6'); wx.fillStyle = q; wx.fill(p); wx.save(); wx.clip(p); wx.strokeStyle = 'rgba(255,255,255,.75)'; wx.lineWidth = 3.4*(1-dive*.6); wx.stroke(p); wx.restore(); }
      wx.restore(); }); }
  /* Einschlag */
  if(B > 0 && B < .55){ const k = B/.55; wx.globalAlpha = (1-k)*.9; wx.strokeStyle = '#fff'; wx.lineWidth = 14*(1-k)+1; wx.beginPath(); wx.arc(cx,cy,m*(.3+k*.9),0,7); wx.stroke(); wx.globalAlpha = Math.max(0,.26-k*.8); wx.fillStyle = '#fff'; wx.fillRect(0,0,WW,WH); }
  wx.globalAlpha = ramp(B,.72,1); wx.fillStyle = glas(WW,WH); wx.fillRect(0,0,WW,WH); wx.globalAlpha = 1;
}
function flugRein(t){
  wbase(); wx.clearRect(0,0,WW,WH);
  const M = Math.max(WW,WH), k = M*1.7, sl = .473*k, cx = WW*.5-WH*.1, cy = WH*.5, X = WW*.72+WH*.5;
  const farben = ['glas','#8ff4ff','#6b2be6','#1767ff','#040822'];
  for(let j = farben.length-1; j >= 0; j--){ const u = eio((t-j*.06)/.76); if(u >= 1) continue;
    for(const d of [-1,1]){ wx.save(); wx.translate(cx,cy); wx.translate(d*X*u*1.25,-d*WH*.1*u); wx.rotate(d*.42*u); wx.scale(1+u*.5,1+u*.5);
      wx.beginPath(); wx.moveTo(sl,-k); wx.lineTo(0,0); wx.lineTo(sl,k); wx.lineTo(d*k*3,k); wx.lineTo(d*k*3,-k); wx.closePath();
      if(farben[j] === 'glas'){ const g = wx.createLinearGradient(-cx,-cy,WW-cx,WH-cy); g.addColorStop(0,'#17e2ff'); g.addColorStop(.45,'#1767ff'); g.addColorStop(1,'#6b2be6'); wx.fillStyle = g; } else wx.fillStyle = farben[j]; wx.fill();
      if(u > .002){ wx.beginPath(); wx.moveTo(sl,-k); wx.lineTo(0,0); wx.lineTo(sl,k); wx.lineJoin = 'round'; wx.strokeStyle = j === 4 ? '#17e2ff' : 'rgba(255,255,255,.9)'; wx.lineWidth = (j === 0 || j === 4 ? 7 : 2)*Math.min(1,u*12); wx.stroke(); }
      wx.restore(); } }
}
function play(fn,ms,done){ const t1 = performance.now(); let fin = false; const end = () => { if(!fin){ fin = true; done(); } }; const step = n => { if(fin) return; const t = clamp((n-t1)/ms); fn(t); t < 1 ? requestAnimationFrame(step) : end(); }; requestAnimationFrame(step); setTimeout(end,ms+500); }
let leaving = false;
function go(href,x=innerWidth/2,yy=innerHeight/2){
  if(leaving) return; leaving = true;
  if(calm || !wipe) return location.href = href;
  try{ sessionStorage.setItem('kv-go','1'); }catch{}
  wsize(); wipe.classList.add('an'); play(t => flugRaus(t,x,yy),640,() => { flugRaus(1,x,yy); location.href = href; });
}
document.addEventListener('click',e => {
  const a = e.target.closest('a'); if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
  const h = a.getAttribute('href')||''; const f = h.split('#')[0]; if(!SEITEN.includes(f)) return;
  e.preventDefault(); if(location.pathname.split('/').pop() === f || (f === 'index.html' && window.SEITE === 'start')) { closeMenu(); const z = h.split('#')[1], el = z && $(z); scrollTo({top:el ? el.offsetTop : 0,behavior:'smooth'}); return; }
  go(h,e.clientX||undefined,e.clientY||undefined);
});
/* Zielseite schon beim Berühren des Links laden, damit der Flug nicht stockt */
document.addEventListener('pointerover',e => { const f = e.target.closest?.('a')?.getAttribute('href')?.split('#')[0]; if(!SEITEN.includes(f) || document.querySelector(`link[rel=prefetch][href="${f}"]`)) return; const l = document.createElement('link'); l.rel = 'prefetch'; l.href = f; document.head.append(l); });
function reveal(){ const root = document.documentElement; if(!wipe || !root.classList.contains('covered')) return;
  wsize(); flugRein(0); wipe.classList.add('an'); root.classList.remove('covered');
  setTimeout(() => { boom = 1.3; play(flugRein,820,() => wipe.classList.remove('an')); },90); }
addEventListener('pageshow',e => { if(e.persisted){ leaving = false; wipe.classList.remove('an'); document.documentElement.classList.remove('covered'); } });
reveal();

/* Menü auf dem Handy */
const menu = $('menu');
function closeMenu(){ menu && menu.classList.remove('open'); $('menuauf')?.setAttribute('aria-expanded','false'); }
$('menuauf')?.addEventListener('click',() => { menu.classList.add('open'); $('menuauf').setAttribute('aria-expanded','true'); $('menuzu').focus(); });
$('menuzu')?.addEventListener('click',() => { closeMenu(); $('menuauf').focus(); });

/* ================= Kleine Helfer ================= */
const toastEl = add('div','toast'); toastEl.setAttribute('role','status'); let toastT;
function toast(t,ms=4200){ toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'),ms); }
let ac; function klack(delay){ try{ ac ||= new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); const n = ac.sampleRate*.09, b = ac.createBuffer(1,n,ac.sampleRate), d = b.getChannelData(0);
  for(let i = 0; i < n; i++) d[i] = (Math.random()*2-1)*Math.exp(-i/n*9); const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .35; s.buffer = b; s.connect(g).connect(ac.destination); s.start(ac.currentTime+delay); }catch{} }
addEventListener('keydown',e => e.key === 'Escape' && closeMenu());

/* ================= Klar oder Wild ================= */
$$('.modus button').forEach(b => { const on = (b.dataset.m === 'klar') === klar && window.SEITE !== 'karte'; b.setAttribute('aria-pressed',on);
  b.addEventListener('click',() => { if(!on) modus(b.dataset.m === 'klar'); }); });
$$('.zurzeit').forEach(b => b.addEventListener('click',() => { store.set('klar',false); try{ sessionStorage.setItem('kv-go','1'); }catch{} location.href = 'index.html#zeit'; }));
function modus(on){ store.set('klar',on); try{ sessionStorage.setItem('kv-da','1'); if(!on) sessionStorage.setItem('kv-go','Wild'); }catch{} if(window.SEITE === 'karte') return location.href = 'index.html'; scrollTo(0,0); location.reload(); }

/* ================= Ladebildschirm: erscheint einmal pro Besuch ================= */
const ld = $('ld'); if($('ldklar')) $('ldklar').textContent = klar ? 'Lieber verrückt? Zur wilden Seite' : 'Lieber übersichtlich? Zur klaren Seite';
$$('.zuwild').forEach(b => b.addEventListener('click',() => modus(false)));
if(ld && document.documentElement.classList.contains('laden')){
  try{ sessionStorage.setItem('kv-da','1'); }catch{}
  const lines = [...ld.querySelectorAll('.ld-t p')], bar = ld.querySelector('.ld-bar i'), num = ld.querySelector('.ld-z'); t0 = 1e12;
  let ready = false, shown = 0, done = false, last = performance.now(), step = -1;
  Promise.all([document.fonts.ready,new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load',r))]).then(() => ready = true); setTimeout(() => ready = true,7000);
  const open = () => { if(done) return; done = true; ld.classList.add('du');
    setTimeout(() => { ld.classList.add('auf'); document.documentElement.classList.add('offen'); t0 = performance.now()+150; },780);
    setTimeout(() => { document.documentElement.classList.remove('laden'); },1950); };
  const tick = n => { if(done) return; const dt = Math.min(60,n-last); last = n;
    shown = Math.min(ready ? 100 : 88,shown+dt*.03*(shown > 66 && shown < 92 ? .72 : 1)); bar.style.transform = `scaleX(${shown/100})`; num.textContent = Math.floor(shown)+' %';
    const k = shown < 32 ? 0 : shown < 64 ? 1 : 2; if(k !== step){ step = k; lines.forEach((l,i) => { l.classList.toggle('on',i === k); l.classList.toggle('weg',i < k); }); }
    shown >= 100 ? setTimeout(open,260) : requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  $('ldskip').addEventListener('click',open); $('ldklar').addEventListener('click',() => modus(!klar));
}

/* ================= Anfassen: Glas ================= */
$('flug')?.addEventListener('click',e => { if(e.target.closest('a,button,#count') || scrollY > innerHeight*.9) return;
  const cx = phone() ? innerWidth*.56 : innerWidth*.735, cyy = phone() ? innerHeight*.27 : innerHeight*.47, r = phone() ? innerWidth*.4 : innerHeight*.42;
  if(Math.hypot(e.clientX-cx,e.clientY-cyy) > r) return; if(!still) boom = 1.25; gold = gold ? 0 : 1; if(still) goldNow = gold; });

/* ================= Malen mit Licht ================= */
const wand = $('licht');
if(wand && !klar){
  const x = wand.getContext('2d'); let w = 0, h = 0, r = 1, col = [23,226,255], sparks = [], raf = 0, touched = false, demo = false; const ptr = new Map();
  const fit = () => { const b = wand.getBoundingClientRect(); if(Math.abs(b.width-w) < 1 && Math.abs(b.height-h) < 90 && w) return; let old = null; if(w){ old = document.createElement('canvas'); old.width = wand.width; old.height = wand.height; old.getContext('2d').drawImage(wand,0,0); }
    r = Math.min(2,devicePixelRatio||1); w = b.width; h = b.height; wand.width = w*r; wand.height = h*r; x.setTransform(r,0,0,r,0,0); if(old) x.drawImage(old,0,0,old.width/r,old.height/r); };
  const rgba = (c,a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const seg = (a,b,c,s=1) => { x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for(const [lw,al,cc] of [[46,.022,c],[26,.045,c],[13,.12,c],[6,.42,c],[2.4,.75,[255,255,255]]]){ x.strokeStyle = rgba(cc,al); x.lineWidth = lw*s; x.beginPath(); x.moveTo(a.x,a.y); x.lineTo(b.x,b.y); x.stroke(); } };
  const spray = (p,c,n) => { for(let i = 0; i < n; i++){ const a = Math.random()*6.28, v = 1+Math.random()*5; sparks.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:1,c}); } if(!raf) raf = requestAnimationFrame(run); };
  const run = () => { raf = 0; x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; sparks = sparks.filter(s => s.l > 0); for(const s of sparks){ x.strokeStyle = rgba(s.c,s.l*.5); x.lineWidth = 1.5; x.beginPath(); x.moveTo(s.x,s.y); s.x += s.vx; s.y += s.vy; s.vy += .13; s.l -= .045; x.lineTo(s.x,s.y); x.stroke(); } if(sparks.length) raf = requestAnimationFrame(run); };
  const at = e => { const b = wand.getBoundingClientRect(); return {x:e.clientX-b.left,y:e.clientY-b.top,w:1}; };
  const clear = () => { x.save(); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,wand.width,wand.height); x.restore(); sparks = []; };
  wand.addEventListener('pointerdown',e => { fit(); if(demo && !touched) clear(); touched = true; try{ wand.setPointerCapture(e.pointerId); }catch{} const p = at(e); ptr.set(e.pointerId,p); seg(p,{x:p.x+.1,y:p.y},col); });
  wand.addEventListener('pointermove',e => { if(!ptr.has(e.pointerId)) return; for(const ev of (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e])){ const a = ptr.get(e.pointerId), b = at(ev), d = Math.hypot(b.x-a.x,b.y-a.y); if(d < 1.5) continue;
    b.w = a.w+(clamp(1.7-d/30,.55,1.7)-a.w)*.25; const n = Math.max(1,Math.floor(d/9)); for(let i = 0; i < n; i++){ const p = {x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}, q = {x:a.x+(b.x-a.x)*(i+1)/n,y:a.y+(b.y-a.y)*(i+1)/n}; seg(p,q,col,a.w+(b.w-a.w)*i/n); }
    if(!calm && Math.random() < .5) spray(b,col,2); ptr.set(e.pointerId,b); } });
  for(const ev of ['pointerup','pointercancel']) wand.addEventListener(ev,e => ptr.delete(e.pointerId));
  $$('.lamp').forEach(b => b.addEventListener('click',() => { col = b.dataset.c.split(',').map(Number); $$('.lamp').forEach(o => o.setAttribute('aria-pressed',o === b)); }));
  $('neu').addEventListener('click',() => { touched = true; clear(); });
  $('sichern').addEventListener('click',() => { const o = document.createElement('canvas'); o.width = wand.width; o.height = wand.height; const g = o.getContext('2d'); g.fillStyle = '#02040f'; g.fillRect(0,0,o.width,o.height); g.drawImage(wand,0,0);
    g.fillStyle = '#fff'; g.font = `800 ${Math.round(22*r)}px Anybody, sans-serif`; g.textAlign = 'right'; g.fillText('kochvisuals.ch',o.width-26*r,o.height-26*r);
    o.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mein-lichtbild.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href),4000); toast('Dein Lichtbild wird gespeichert.'); },'image/png'); });
  /* Zum Start zeichnet eine unsichtbare Lampe das Logo */
  const draw = () => { fit(); const el = document.querySelector('.brand path').cloneNode(), parts = el.getAttribute('d').split('Z').filter(Boolean).map(d => { const p = document.createElementNS('http://www.w3.org/2000/svg','path'); p.setAttribute('d',d+'Z'); return p; });
    const sz = Math.min(w*(phone()?.62:.33),h*.56), ox = phone() ? w*.5-sz/2 : w*.95-sz, oy = phone() ? h*.47-sz*.1 : h*.47-sz/2, cs = [[23,226,255],[139,75,255]], pt = (p,l) => { const q = p.getPointAtLength(l); return {x:ox+q.x/160*sz,y:oy+q.y/160*sz}; };
    let k = 0, l = 0, pv = performance.now(); demo = true;
    const go = n => { if(touched) return; let left = calm ? 1e9 : Math.min(40,n-pv)*.42; pv = n; while(left > 0 && k < parts.length){ const L = parts[k].getTotalLength(), n2 = Math.min(L,l+3); seg(pt(parts[k],l),pt(parts[k],n2),cs[k],1); left -= n2-l; l = n2; if(!calm && Math.random() < .3) spray(pt(parts[k],l),cs[k],2); if(l >= L){ k++; l = 0; } } if(k < parts.length) requestAnimationFrame(go); };
    requestAnimationFrame(go); };
  new IntersectionObserver((es,o) => { if(es[0].isIntersecting){ o.disconnect(); draw(); } },{threshold:.45}).observe(wand); addEventListener('resize',() => w && fit());
}

/* ================= Videoideen-Generator ================= */
if(window.SEITE === 'idee'){
  const BR = {
    restaurant:['Restaurant',{k:'Riechst du das?',t:'Bei uns brennt nur der Grill.',v:'Wer kocht hier eigentlich?'},['Nahaufnahme: Es zischt in der Pfanne','Hände richten den Teller an'],{k:'Der erste Bissen am Tisch',t:'Das Team lacht nach dem Service',v:'Die Küche erzählt, woher alles kommt'}],
    handwerk:['Handwerk',{k:'So sah es am Morgen aus.',t:'Dein Büro hat vier Wände. Unseres nicht.',v:'Diesen Fehler sehen wir jede Woche.'},['Der Ort, bevor ihr anfangt','Werkzeug und Hände bei der Arbeit'],{k:'Das fertige Ergebnis am Abend',t:'Lernende zeigen ihren ersten eigenen Auftrag',v:'Der Profi erklärt es in einem Satz'}],
    immobilien:['Immobilien',{k:'Stell dir vor, du wachst hier auf.',t:'Montag, acht Uhr, Schlüssel in der Hand.',v:'Was im Inserat nie steht.'},['Die Tür geht auf, das Licht fällt herein','Ruhige Fahrt durch die Räume'],{k:'Kaffee auf dem Balkon',t:'Eine Übergabe mit strahlenden Gesichtern',v:'Die ehrliche Antwort zur Umgebung'}],
    praxis:['Gesundheit',{k:'Seit wann tut das weh?',t:'Hier kennt man deinen Namen.',v:'Das passiert beim ersten Termin.'},['Freundlicher Empfang an der Tür','Eine einfache Übung, klar gezeigt'],{k:'Die Übung zum Mitmachen',t:'Kaffeepause mit dem ganzen Team',v:'Eine Fachperson beantwortet die häufigste Frage'}],
    laden:['Laden',{k:'Das stand gestern noch nicht hier.',t:'Wir suchen jemanden mit gutem Auge.',v:'Warum wir genau das verkaufen.'},['Das neue Stück wird ausgepackt','Details aus nächster Nähe'],{k:'Kundschaft probiert es zum ersten Mal',t:'Ein Rundgang mit dem Team',v:'Die Geschichte hinter dem Lieblingsstück'}],
    buero:['Dienstleistung',{k:'Das Problem kennst du.',t:'Ein Tag bei uns, ohne Drehbuch.',v:'Drei Fragen, die uns alle stellen.'},['Die Situation, die alle kennen','So geht ihr es an'],{k:'Der Moment, in dem es gelöst ist',t:'Mittagspause mit dem Team',v:'Kurze, ehrliche Antworten in die Kamera'}] };
  const ZI = {k:['Neue Kundschaft','Komm vorbei.'],t:['Mitarbeitende finden','Schreib uns. Eine Nachricht reicht.'],v:['Vertrauen aufbauen','Lern uns kennen.']};
  const ST = {ruhig:['Ruhig',4000,'Lange Einstellungen, weiche Übergänge',['linear-gradient(150deg,#0b5d78,#17a7c9)','linear-gradient(150deg,#123a9c,#1787d8)','linear-gradient(150deg,#0d6d6a,#1767c9)','linear-gradient(150deg,#1b2f86,#5a55d6)']],
    energie:['Energievoll',2300,'Schneller Rhythmus zur Musik, fliessende Bewegungen',['linear-gradient(150deg,#d81f5c,#c94a00)','linear-gradient(150deg,#6b2be6,#d81f8c)','linear-gradient(150deg,#1767ff,#7a2be6)','linear-gradient(150deg,#c2400c,#b3125e)']],
    edel:['Edel',3300,'Wenig Licht, viel Kontrast, langsame Fahrten',['linear-gradient(150deg,#14100a,#6e5122)','linear-gradient(150deg,#1b1712,#4a3a22)','linear-gradient(150deg,#0c0c10,#5d4a2c)','linear-gradient(150deg,#241a0c,#8a6a2c)']] };
  const f = $('ideeform'), fon = $('fon'), plan = $('plan'); let cur = 0, tb = 0, beats = [], dur = 3000, pics = [], bars = [];
  const names = ['Einstieg','Szene 1','Szene 2','Szene 3','Schluss'];
  const get = n => f.elements[n].value;
  function build(){ const b = BR[get('branche')], z = get('ziel'), s = ST[get('stil')]; dur = s[1]; beats = [b[1][z],b[2][0],b[2][1],b[3][z],ZI[z][1]];
    fon.querySelectorAll('.bild').forEach(e => { e.classList.remove('on'); setTimeout(() => e.remove(),800); });
    pics = beats.map((t,i) => { const e = document.createElement('div'); e.className = 'bild'; e.style.setProperty('--g',s[3][i%4]); e.style.setProperty('--bx',['-30cqw','20cqw','-50cqw','10cqw','-10cqw'][i]); e.style.setProperty('--by',['90cqw','-20cqw','40cqw','100cqw','10cqw'][i]); const p = document.createElement('p'); p.lang = 'de'; p.textContent = t.replace('Nahaufnahme: ',''); e.append(p); fon.prepend(e); return e; });
    plan.replaceChildren(...beats.map((t,i) => { const li = document.createElement('li'), a = document.createElement('b'), c = document.createElement('span'); a.textContent = names[i]; c.textContent = i === 0 || i === 4 ? `«${t}»` : t; li.append(a,c); return li; }));
    $('stiltext').textContent = `Hochformat, etwa ${Math.round(dur*5/1000)} bis ${Math.round(dur*7/1000)} Sekunden. ${s[2]}.`; cur = 0; tb = performance.now(); setTimeout(show,30); }
  function show(){ pics.forEach((e,i) => e.classList.toggle('on',i === cur)); [...plan.children].forEach((e,i) => e.classList.toggle('jetzt',i === cur)); }
  bars = [...fon.querySelectorAll('.z i')];
  (function loop(n){ const k = clamp(((n||0)-tb)/dur); if(!calm){ bars.forEach((b,i) => b.style.setProperty('--p',i < cur ? 1 : i === cur ? k : 0)); if(k >= 1 && !document.hidden){ cur = (cur+1)%5; tb = n; show(); } } requestAnimationFrame(loop); })();
  if(calm) fon.addEventListener('click',() => { cur = (cur+1)%5; show(); });
  f.addEventListener('change',build); f.addEventListener('submit',e => e.preventDefault());
  $('zufall').addEventListener('click',() => { for(const n of ['branche','ziel','stil']){ const o = [...f.elements[n]], c = o.filter(e => !e.checked); c[Math.floor(Math.random()*c.length)].checked = true; } build(); });
  $('nehmen').addEventListener('click',() => { try{ sessionStorage.setItem('kv-idee',`Ich habe auf deiner Webseite eine Videoidee zusammengestellt:\n\nBranche: ${BR[get('branche')][0]}\nZiel: ${ZI[get('ziel')][0]}\nStimmung: ${ST[get('stil')][0]}\n\n${beats.map((t,i) => names[i]+': '+t).join('\n')}\n\nKönnen wir darüber sprechen?`); }catch{} });
  build();
}
