// The athlete: a skinned figure with anatomical muscle regions that light up as they work.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion(), D=Math.PI/180;
export const v3=a=>Array.isArray(a)?V(...a):a.clone();
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export const MUSCLES=['chest','frontDelts','sideDelts','rearDelts','biceps','triceps','forearms','traps','midBack','lats','lowerBack','abs','obliques','glutes','sideGlutes','hipFlexors','quads','hamstrings','adductors','calves'];

function sdPoly(px,py,P){ // signed distance, negative inside
  let d=1e9,s=1;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[i],[bx,by]=P[j];const ex=bx-ax,ey=by-ay,wx=px-ax,wy=py-ay;
    const h=Math.min(1,Math.max(0,(wx*ex+wy*ey)/(ex*ex+ey*ey)));d=Math.min(d,(wx-ex*h)**2+(wy-ey*h)**2);
    const c1=py>=ay,c2=py<by,c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}
  return s*Math.sqrt(d)}

// Distance to the edge of the sports top, negative inside. The shader draws the same shape per pixel, so keep both in step.
const topD=(u,y,z,Sx,L)=>{const fr=ss(-.02,.02,z),neck=.97-(.16-.06*fr)*Math.max(0,1-u/.5),side=1.06-(.2+.06*fr)*ss(.68,.86,y);
  const body=Math.max((.55-y)*L,(y-neck)*L,(u-side)*Sx*.8),strap=Math.max(Math.abs(u-.56+(y-1)*.25)*Sx-.02,(.78-y)*L,(y-1.22)*L);const h=Math.max(.03-Math.abs(body-strap),0)/.03;return Math.min(body,strap)-h*h*.03*.25};
function paint(d,N,sex){ // per-vertex muscle masks, fibre coordinates and clothing distances in the rest pose
  const n=d.region.length,b=Object.fromEntries(d.bones.map(x=>[x.n,x])),h=k=>v3(b[k].h);
  const SH=h('uarm.L'),EL=h('farm.L'),WR=h('hand.L'),HP=h('thigh.L'),KN=h('shin.L'),AN=h('foot.L');
  const Sx=SH.x,H=HP.y,L=SH.y-HP.y;
  const M=MUSCLES.map(()=>new Float32Array(n)),U=MUSCLES.map(()=>new Float32Array(n));
  const suit=new Float32Array(n),shortsOnly=new Float32Array(n).fill(1),hair=new Float32Array(n);
  const wt=(i,re)=>{let s=0;for(let k=0;k<4;k++)if(re.test(d.bones[d.si[i*4+k]].n))s+=d.sw[i*4+k];return s};
  const limb=(p,A,B,up)=>{const ax=B.clone().sub(A),l=ax.length();ax.divideScalar(l);const r=p.clone().sub(A),t=r.dot(ax)/l;r.addScaledVector(ax,-r.dot(ax));
    const f=V(0,0,1).addScaledVector(ax,-ax.z).normalize(),o=up.clone().addScaledVector(ax,-up.dot(ax)).addScaledVector(f,-up.dot(f)).normalize();return{t,a:Math.atan2(r.dot(o),r.dot(f))/D,r:r.length()}};
  const cell=(t,a,t0,t1,a0,a1,soft=.2)=>{let da=a-(a0+a1)/2;da=((da+540)%360)-180;const e=(Math.abs(t-(t0+t1)/2)/((t1-t0)/2))**2.6+(Math.abs(da)/((a1-a0)/2))**2.6;return 1-ss(1-soft,1+soft,e)};
  const poly=(x,y,P)=>1-ss(-.012,.006,sdPoly(x*Sx,y*L,P.map(([a,c])=>[a*Sx,c*L])));
  for(let i=0;i<n;i++){
    const X=d.pos[i*3],y0=d.pos[i*3+1],z=d.pos[i*3+2],x=Math.abs(X),p=V(x,y0,z),nz=N.getZ(i),nx=Math.sign(X)*N.getX(i);
    const set=(k,m,u)=>{const j=MUSCLES.indexOf(k);M[j][i]=Math.max(0,m);U[j][i]=u};
    suit[i]=1;hair[i]=1;if(d.region[i]){continue}
    const u=x/Sx,y=(y0-H)/L,F=ss(-.05,.3,nz),B=ss(-.1,.25,-nz);
    const arm=wt(i,/uarm|farm|twist|hand|finger/),leg=wt(i,/thigh|shin|foot|toes/),head=wt(i,/head/);
    const tor=1-ss(.45,.9,arm);
    const fan=(cx,cy)=>Math.atan2((y-cy)*L,(x/Sx-cx)*Sx)*.16;
    set('chest',F*tor*poly(u,y,[[.05,1.0],[.05,.66],[.28,.6],[.6,.6],[.85,.7],[1.04,.84],[.95,.98],[.5,1.05]]),fan(1.25,.88));
    const band=1-.85*Math.max(...[.2,.36,.5].map(q=>1-ss(.008,.02,Math.abs(y-q))),1-ss(.02,.05,u));
    set('abs',F*band*poly(u,y,[[-.1,.62],[.32,.62],[.36,.3],[.28,.05],[.12,-.08],[-.1,-.1]]),x);
    set('obliques',ss(-.45,0,nz)*tor*poly(u,y,[[.38,.58],[.4,.3],[.33,.06],[.7,.1],[1.2,.24],[1.2,.55],[.8,.66]]),(x+y0)*.7);
    set('traps',Math.max(B,ss(.3,.7,N.getY(i))*ss(1.02,1.1,y))*tor*(1-ss(.3,.7,head))*poly(u,y,[[-.1,1.4],[.24,1.4],[.4,1.17],[1.0,1.08],[.85,.98],[.4,.86],[.12,.5],[-.1,.5]]),fan(1.1,1.03));
    set('midBack',B*tor*poly(u,y,[[-.1,.98],[.5,.97],[.62,.74],[.2,.58],[-.1,.52]]),(y0+x*.5));
    set('lats',ss(-.35,.1,-nz)*tor*poly(u,y,[[.06,.2],[.12,.55],[.6,.72],[1.0,.88],[1.12,.7],[1.0,.45],[.6,.24]]),fan(1.15,.95));
    set('lowerBack',B*poly(u,y,[[.03,.6],[.24,.58],[.34,.3],[.26,.1],[.05,.12]]),x);
    set('glutes',B*poly(u,y,[[.04,.2],[.3,.3],[.62,.27],[.98,.08],[1.02,-.08],[.8,-.2],[.4,-.23],[.05,-.17]]),(x*.55+y0*.85));
    set('sideGlutes',ss(-.6,-.2,-nz+.1)*ss(.2,.6,nx)*poly(u,y,[[.5,.32],[1.4,.33],[1.4,.0],[.95,.02],[.7,.2]]),fan(1.0,-.1));
    set('hipFlexors',F*poly(u,y,[[.3,.14],[.7,.17],[.8,-.02],[.5,-.2],[.32,-.1]]),x+y0*.4);
    if(arm+wt(i,/clav|chest/)>.3){const q=limb(p,SH,EL,V(1,1,0));const near=(1-ss(.095,.13,q.r))*ss(-.2,.25,arm+ss(.8,1.05,u)-.2);const c=q.a*D*.05;
      const tp=1-.45*ss(.1,.5,q.t);const dl=(m,w)=>cell(q.t,q.a,-.3,.52,m-w*tp,m+w*tp,.25)*near;
      set('frontDelts',dl(32,34),c);set('sideDelts',dl(92,30),c);set('rearDelts',dl(148,32),c);
      set('biceps',cell(q.t,q.a,.24,.98,-68,52)*ss(.5,.9,arm)*(1-ss(1,1.05,q.t)),c);set('triceps',cell(q.t,q.a,.18,.95,102,262)*ss(.5,.9,arm),c);
      const w=limb(p,EL,WR,V(1,1,0));set('forearms',ss(.6,.95,wt(i,/farm|twist/))*cell(w.t,0,-.02,.85,-180,180),w.a*D*.04)}
    if(leg>.15){const q=limb(p,HP,KN,V(1,0,0)),c=q.a*D*.075,lg=ss(.1,.6,leg);
      const gap=1-.6*Math.max(1-ss(2,7,Math.abs(q.a-38+q.t*8)),(1-ss(2,7,Math.abs(q.a+30-q.t*6)))*ss(.35,.5,q.t));
      set('quads',lg*gap*cell(q.t,q.a,.12,.97,-72+30*(1-ss(.2,.6,q.t)),92),c);
      set('hamstrings',lg*cell(q.t,q.a,.2,1.02,118,240)*(1-.6*(1-ss(2,8,Math.abs(((q.a+360)%360)-182)))*ss(.4,.6,q.t)),c);
      set('adductors',lg*cell(q.t,q.a,-.05,.68,-132,-50),c);
      const s=limb(p,KN,AN,V(1,0,0));set('calves',ss(.5,.9,wt(i,/shin/))*cell(s.t,s.a,.0,.66,92,268)*(1-.55*(1-ss(2,8,Math.abs(((s.a+360)%360)-180)))),s.a*D*.06)}
    // clothing, in metres; negative is covered
    const legLen=(H-y0);const shorts=Math.max(y-(sex=='female'?.36:.2),0)*L||Math.max((y-(sex=='female'?.36:.2))*L,legLen-(sex=='female'?.17:.24));
    let s=arm>.4?1:shorts;
    shortsOnly[i]=s;if(sex=='female'&&head<.3)s=Math.min(s,topD(x/Sx,y,z,Sx,L));
    suit[i]=s;
    if(head>.5&&y0>1.5){const ax=Math.abs(X),ln=(sex=='female'?1.668:1.676)-.035*ss(.02,.075,ax);let dd=ln-y0;const bk=z-(.005-.02*ss(1.56,1.64,y0));dd=Math.min(dd,Math.max(bk,(sex=='female'?1.555:1.535)-y0));const er=Math.hypot(ax-.078,(y0-1.595)/1.5,z-.012)-.026;hair[i]=Math.max(dd,-er)}
  }
  return{M,U,suit,shortsOnly,hair,dim:[Sx,H,L]};
}

function shoeGeometry(){ // lofted trainer, heel at -z, sole on y=0
  const S=[[-.078,.018,.045,.07],[-.07,.031,.012,.085],[-.045,.037,.002,.098],[0,.037,.0,.098],[.04,.039,.0,.08],[.08,.045,.0,.062],[.12,.046,.002,.05],[.15,.04,.006,.043],[.17,.026,.012,.036],[.178,.008,.02,.028]],N=28,pos=[],idx=[];
  S.forEach(([z,w,y0,y1])=>{for(let k=0;k<N;k++){const a=k/N*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=(q,p)=>Math.sign(q)*Math.abs(q)**p;pos.push(w*e(c,s<0?.45:.8),(y0+y1)/2+(y1-y0)/2*e(s,s<0?.5:.9),z)}});
  for(let i=0;i<S.length-1;i++)for(let k=0;k<N;k++){const a=i*N+k,b=i*N+(k+1)%N;idx.push(a,b,a+N,b,b+N,a+N)}
  for(const [i,f] of [[0,1],[S.length-1,0]]){const c=pos.length/3;pos.push(0,(S[i][2]+S[i][3])/2,S[i][0]);for(let k=0;k<N;k++){const a=i*N+k,b=i*N+(k+1)%N;f?idx.push(c,b,a):idx.push(c,a,b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}

// Fabric bridges over the body rather than clinging to it.
function drape(d,src){const n=d.region.length,A=Float32Array.from(src),nb=Array.from({length:n},()=>new Set());for(let i=0;i<d.idx.length;i+=3){const [a,b,c]=d.idx.slice(i,i+3);nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
  const list=[];for(let i=0;i<n;i++)if(d.paint.suit[i]<-.004&&!d.region[i])list.push([i,[...nb[i]],Math.min(1,-d.paint.suit[i]/.02)]);
  // move only along the surface normal so muscle fibres keep their shape
  const N=new THREE.BufferGeometry();N.setAttribute('position',new THREE.BufferAttribute(src,3));N.setIndex(d.idx);N.computeVertexNormals();const nn=N.attributes.normal.array;
  const push=(i,x,y,z,w)=>{const a=i*3,h=((x-A[a])*nn[a]+(y-A[a+1])*nn[a+1]+(z-A[a+2])*nn[a+2])*w;A[a]+=h*nn[a];A[a+1]+=h*nn[a+1];A[a+2]+=h*nn[a+2]};
  for(let it=0;it<45;it++)for(const [i,q,w] of list){let x=0,y=0,z=0;for(const j of q){x+=A[j*3];y+=A[j*3+1];z+=A[j*3+2]}const c=q.length;push(i,x/c,y/c,z/c,.6*w)}
  const top=list.filter(([i])=>d.pos[i*3+1]>1.12&&d.pos[i*3+1]<1.38&&d.pos[i*3+2]>.0).map(([i,,w])=>[i,w]);
  for(let it=0;it<5;it++){const B=A.slice();for(const [i,w] of top){let W=0,z=0;for(const [j] of top){const e=((B[i*3]-B[j*3])**2+(B[i*3+1]-B[j*3+1])**2)/(2*.02**2);if(e<5){const q=Math.exp(-e);W+=q;z+=B[j*3+2]*q}}A[i*3+2]+=(z/W-A[i*3+2])*w}}
  return A}
const cache={};
export async function loadFigure(sex){
  const d=cache[sex]??=await(await fetch(`/build/${sex}.json`)).json();
  const f=new Figure(d,sex);return f;
}
const basis=(a,n)=>{const x=a.clone().normalize(),y=n.clone().addScaledVector(x,-n.dot(x)).normalize();return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)))};
const between=(a,n,ar,nr)=>basis(a,n).multiply(basis(ar,nr).invert());

export class Figure{
  constructor(d,sex){
    this.d=d;this.sex=sex;this.group=new THREE.Group();
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(d.pos,3));g.setIndex(d.idx);g.computeVertexNormals();
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(d.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(d.sw,4));
    d.paint??=paint(d,g.attributes.normal,sex);
    const n=d.region.length;this.act=new THREE.Float32BufferAttribute(new Float32Array(n*3),3);g.setAttribute('aAct',this.act);
    const reg=new Float32Array(n*3);for(let i=0;i<n;i++){reg[i*3]=d.paint.shortsOnly[i];reg[i*3+1]=d.paint.hair[i];reg[i*3+2]=d.region[i]}
    g.setAttribute('aRest',new THREE.Float32BufferAttribute(d.pos,3));g.setAttribute('aReg',new THREE.Float32BufferAttribute(reg,3));
    d.fabric??=drape(d,g.attributes.position.array);g.attributes.position.array.set(d.fabric);
    // shape hair, clothing thickness, and tuck feet into the shoes
    const P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<n;i++){const s=d.paint.suit[i],h=d.paint.hair[i];let o=s<0?Math.min(.0035,-s*.6):0;if(h<.01)o+=ss(.008,-.02,h)*(sex=='female'?.009:.007);
      if(d.pos[i*3+1]<.075)o=-.007;if(o)P.setXYZ(i,P.getX(i)+N.getX(i)*o,P.getY(i)+N.getY(i)*o,P.getZ(i)+N.getZ(i)*o)}
    g.computeVertexNormals();
    this.u={uFlex:{value:0},uTime:{value:0},uSex:{value:sex=='female'?1:0},uDim:{value:new THREE.Vector3(...d.paint.dim)}};
    const m=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.5,sheen:.4,sheenRoughness:.5,sheenColor:new THREE.Color('#ffd9c4'),clearcoat:.15,clearcoatRoughness:.5});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,this.u);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aAct,aReg,aRest;varying vec3 vAct,vReg,vRest;uniform float uFlex;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvAct=aAct;vReg=aReg;vRest=aRest;transformed+=objectNormal*(aAct.x*.007*uFlex+aAct.y*.003*uFlex);');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vAct,vReg,vRest;uniform float uFlex,uTime;float gGlow;vec3 gGlowC;
uniform float uSex;float hairD(vec3 p){float x=abs(p.x);float line=mix(1.676,1.668,uSex)-.035*smoothstep(.02,.075,x)+.0*p.z;float d=line-p.y;float back=(p.z-(.005-.02*smoothstep(1.56,1.64,p.y)));d=min(d,max(back,1.535+.02*uSex-p.y));float ear=length((p-vec3(sign(p.x)*.078,1.595,.012))/vec3(1.,1.5,1.))-.026;return max(d,-ear);}
uniform vec3 uDim;float topD(vec3 p){float u=abs(p.x)/uDim.x,y=(p.y-uDim.y)/uDim.z,fr=smoothstep(-.02,.02,p.z);float neck=.97-(.16-.06*fr)*max(0.,1.-u/.5),side=1.06-(.2+.06*fr)*smoothstep(.68,.86,y);
float body=max(max((.55-y)*uDim.z,(y-neck)*uDim.z),(u-side)*uDim.x*.8);float strap=max(max(abs(u-.56+(y-1.)*.25)*uDim.x-.02,(.78-y)*uDim.z),(y-1.22)*uDim.z);float h=max(.03-abs(body-strap),0.)/.03;return min(body,strap)-h*h*.03*.25;}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float band(float x,float k){float w=fwidth(x),i=floor(x),t=abs(fract(x)-.5)*2.;float a=1.-pow(t,2.5)*(.6+.4*h1(i));return mix(a,1.-k,smoothstep(.22,.55,w));}
float fib(float u){return band(u*125.,.28)*(.62+.38*band(u*34.+.3,.2));}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
vec3 skin=vec3(.47,.335,.265);vec3 col=skin;
float gd=vReg.x;if(uSex>.5&&vRest.y<1.5)gd=min(gd,topD(vRest));float cloth=1.-smoothstep(-.0008,.0008,gd);float seam=smoothstep(.0055,.0045,abs(gd+.007))*cloth;
col=mix(col,vec3(.035,.075,.085),cloth);col=mix(col,vec3(.10,.17,.18),seam*.7);
float hr=vReg.y>.5?0.:1.-smoothstep(-.0012,.0012,hairD(vRest));vec3 hp=vRest-mix(vec3(0.,1.72,-.02),vec3(0.,1.70,-.105),uSex);float hs=atan(hp.x,mix(hp.z,hp.y,uSex))*46.;float st=.5+.5*sin(hs*2.+3.*sin(hs*.37));col=mix(col,mix(vec3(.018,.013,.013),vec3(.075,.045,.035),st),hr);
vec2 ec=mix(vec2(.0295,1.6318),vec2(.0312,1.6274),uSex);float ax=abs(vRest.x);
if(vReg.z>.5){float ir=length(vec2(ax,vRest.y)-ec);col=mix(vec3(.62,.58,.55),vec3(.09,.045,.025),smoothstep(.0068,.0060,ir));col=mix(col,vec3(.008),smoothstep(.0034,.0027,ir));col*=mix(.45,1.,smoothstep(.011,.004,vRest.y-ec.y+.004));}
else if(vRest.z>.06){float bx=(ax-ec.x)/.021;float by=ec.y+mix(.0185,.0205,uSex)-.0045*bx*bx+.0012*bx;float th=mix(.0036,.0024,uSex)*(1.-.45*smoothstep(-.2,1.,bx));
float bw=smoothstep(1.02,.9,abs(bx))*smoothstep(th+.0008,th-.0008,abs(vRest.y-by));col=mix(col,vec3(.05,.03,.025),bw*.85);
}
float p=smoothstep(.15,.75,vAct.x),q=smoothstep(.15,.75,vAct.y)*(1.-p);float fb=fib(vAct.z);
vec3 mp=mix(vec3(.16,.004,.004),vec3(.86,.07,.03),fb);vec3 ms=mix(vec3(.26,.09,.02),vec3(.80,.36,.09),fb);
col=mix(col,ms,q*.78);col=mix(col,mp,p*.97);
diffuseColor.rgb=col;gGlow=p;
gGlowC=vec3(1.,.13,.03)*p*fb*(.02+.36*uFlex)+vec3(1.,.42,.07)*q*fb*(.01+.07*uFlex);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,cloth*(1.-p));roughnessFactor=mix(roughnessFactor,.46,max(p,q*.6));roughnessFactor=mix(roughnessFactor,.55,hr);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gGlowC;');
    };
    this.mat=m;this.mesh=new THREE.SkinnedMesh(g,m);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;
    this.B={};const list=d.bones.map(b=>{const o=new THREE.Bone();o.name=b.n;this.B[b.n]={o,h:v3(b.h),t:v3(b.t),p:b.p,q:Q()};return o});
    d.bones.forEach((b,i)=>{const h=v3(b.h);if(b.p>=0){h.sub(v3(d.bones[b.p].h));list[b.p].add(list[i])}else this.mesh.add(list[i]);list[i].position.copy(h)});
    this.mesh.updateMatrixWorld(true);this.mesh.bind(new THREE.Skeleton(list));this.group.add(this.mesh);this.names=d.bones.map(b=>b.n);
    for(const s of ['.L','.R']){const sh=new THREE.Mesh(shoeGeometry(),new THREE.MeshPhysicalMaterial({color:'#dfe4e0',roughness:.6}));sh.castShadow=true;sh.receiveShadow=true;
      const f=this.B['foot'+s],toe=this.B['toes'+s].h;const yaw=Math.atan2(toe.x-f.h.x,toe.z-f.h.z);sh.rotation.y=yaw;sh.position.set(0,-f.h.y,0).addScaledVector(V(Math.sin(yaw),0,Math.cos(yaw)),.012);this['yaw'+s]=yaw;f.o.add(sh);
      const sole=new THREE.Mesh(shoeGeometry(),new THREE.MeshStandardMaterial({color:'#ff5a3c',roughness:.7}));sole.scale.set(1.05,.2,1.03);sh.add(sole)}
    if(sex=='female'){const hm=new THREE.MeshPhysicalMaterial({color:'#1a1517',roughness:.55});const bun=new THREE.Mesh(new THREE.SphereGeometry(.043,32,24),hm);bun.position.set(0,1.70,-.105).sub(this.B.head.h);bun.scale.set(1,.95,.9);bun.castShadow=true;this.B.head.o.add(bun);
      const tie=new THREE.Mesh(new THREE.TorusGeometry(.024,.009,12,32),new THREE.MeshStandardMaterial({color:'#ff5a3c',roughness:.6}));tie.position.set(0,1.685,-.076).sub(this.B.head.h);tie.rotation.x=.35;this.B.head.o.add(tie)}
    this.shoeH=this.B['foot.L'].h.y;
  }
  setMuscles(primary=[],secondary=[]){const {M,U}=this.d.paint,a=this.act.array;for(let i=0;i<M[0].length;i++){let p=0,s=0,u=0,best=0;
      for(const k of primary){const j=MUSCLES.indexOf(k);if(j<0)throw Error('muscle '+k);const m=M[j][i];if(m>p){p=m;u=U[j][i];best=m}}
      for(const k of secondary){const j=MUSCLES.indexOf(k);if(j<0)throw Error('muscle '+k);const m=M[j][i];if(m>s){s=m;if(m>best)u=U[j][i]}}
      a[i*3]=p;a[i*3+1]=s;a[i*3+2]=u}this.act.needsUpdate=true}
  local(n,p){return v3(p).sub(this.B[n].h).applyQuaternion(this.B[n].q).add(this.wp[n])}
  // ---- posing. Every bone gets a world rotation Q; rest rotations are identity.
  pose(P){
    const B=this.B,ev=x=>typeof x=='function'?(q=>Array.isArray(q)?q:q.toArray())(x(this)):x,E=(r=[0,0,0])=>Q().setFromEuler(new THREE.Euler(r[0]*D,(r[1]||0)*D,(r[2]||0)*D,'YXZ'));
    const wp=this.wp={};const at=(n)=>{const b=B[n];if(b.p<0)return wp[n];const pn=this.names[b.p];return wp[n]=(wp[pn]||at(pn)).clone().add(b.h.clone().sub(B[pn].h).applyQuaternion(B[pn].q))};
    const root=v3(P.hips||[0,B.hips.h.y,0]);wp.hips=root;B.hips.q=E(P.pelvis);
    const add=(n,p,r)=>{B[n].q=B[p].q.clone().multiply(E(r));at(n)};
    const sp=P.spine||[0,0,0];const third=sp.map(x=>x/3);add('spine','hips',third);add('spine2','spine',third);add('chest','spine2',third);
    const nk=(P.neck||[0,0,0]).map(x=>x/2);add('neck','chest',nk);add('head','neck',nk);
    for(const s of ['L','R']){const k=s=='L'?1:-1,S='.'+s,mir=a=>a&&[a[0]*k,a[1],a[2]];
      const cl=P.clav||[0,0,0];add('clav'+S,'chest',[cl[0],cl[1]*k,cl[2]*k]);at('uarm'+S);
      let a=P['hand'+s]||P.hand;if(a){const m=P['hand'+s]?(x=>x):mir;a={...a,at:m(ev(a.at)),grip:m(ev(a.grip)),f:m(a.f),p:m(a.p),pole:m(a.pole)};this.arm(S,a,wp,at)}
      let l=P['foot'+s]||P.foot;const ml=P['foot'+s]?(x=>x):mir;l={...l,at:ml(l.at),pole:ml(l.pole)};this.leg(S,k,l,wp,at)}
    for(const n of this.names){const b=B[n];b.o.quaternion.copy(b.p<0?b.q:B[this.names[b.p]].q.clone().invert().multiply(b.q))}
    B.hips.o.position.copy(root);this.group.updateMatrixWorld(true);
  }
  ik(A,T,a,b,pole){const L=T.clone().sub(A);let l=L.length();const mx=(a+b)*.9985;this.over=Math.max(this.over||0,l-mx);if(l>mx)l=mx;L.normalize();const e=v3(pole).addScaledVector(L,-v3(pole).dot(L)).normalize();
    const x=(a*a-b*b+l*l)/(2*l),y=Math.sqrt(Math.max(0,a*a-x*x));const J=A.clone().addScaledVector(L,x).addScaledVector(e,y),W=A.clone().addScaledVector(L,l);return{J,W,n:e.clone().cross(L).normalize(),d1:J.clone().sub(A),d2:W.clone().sub(J)}}
  arm(S,a,wp,at){const B=this.B,u=B['uarm'+S],f=B['farm'+S],h=B['hand'+S];const A=wp['uarm'+S];
    const fr=B['finger3-1'+S].h.clone().sub(h.h).normalize();let ac=B['finger2-1'+S].h.clone().sub(B['finger5-1'+S].h).normalize();let pr=fr.clone().cross(ac).normalize();if(pr.y>0)pr.negate();
    let T=a.at?v3(a.at):null;if(a.grip)T=v3(a.grip).addScaledVector(v3(a.f).normalize(),-.078).addScaledVector(v3(a.p).normalize(),-.026);
    const d1r=f.h.clone().sub(u.h),d2r=h.h.clone().sub(f.h),nr=d1r.clone().cross(d2r).normalize();
    const r=this.ik(A,T,d1r.length(),d2r.length(),a.pole||[0,-1,0]);u.q=between(r.d1,r.n,d1r,nr);f.q=between(r.d2,r.n,d2r,nr);at('farm'+S);
    if(a.f)h.q=between(v3(a.f),v3(a.p),fr,pr);else h.q=f.q.clone().multiply(Q().setFromAxisAngle(d2r.clone().normalize(),(a.roll||0)*D));
    const rel=f.q.clone().invert().multiply(h.q),ax=d2r.clone().normalize(),pj=ax.dot(V(rel.x,rel.y,rel.z));let ang=2*Math.atan2(pj,rel.w);if(ang>Math.PI)ang-=2*Math.PI;if(ang<-Math.PI)ang+=2*Math.PI;
    this['tw'+S]=ang/D;f.q.multiply(Q().setFromAxisAngle(ax,ang*.25));B['twist'+S].q=f.q.clone().multiply(Q().setFromAxisAngle(ax,ang*.4));at('twist'+S);at('hand'+S);
    const c=a.curl??1,cx=fr.clone().cross(pr).normalize();
    for(let k=1;k<=5;k++){let q=h.q;for(let j=1;j<=3;j++){const n=`finger${k}-${j}${S}`;const w=k==1?Q().setFromAxisAngle(fr,(S=='.L'?1:-1)*[42,0,0][j-1]*c*D*(pr.clone().cross(ac).dot(fr)>0?1:-1)*(S=='.L'?1:-1)).multiply(Q().setFromAxisAngle(cx,[18,28,30][j-1]*c*D)):Q().setFromAxisAngle(cx,[62,78,42][j-1]*c*D);q=q.clone().multiply(w);B[n].q=q;at(n)}}
  }
  leg(S,k,l,wp,at){const B=this.B,t=B['thigh'+S],s=B['shin'+S],f=B['foot'+S];const A=at('thigh'+S);const d1r=s.h.clone().sub(t.h),d2r=f.h.clone().sub(s.h),nr=d1r.clone().cross(V(0,0,-1)).normalize();
    const r=this.ik(A,v3(l.at),d1r.length(),d2r.length(),l.pole||[0,0,1]);t.q=between(r.d1,r.n,d1r,nr);const n2r=d2r.clone().cross(V(0,0,-1)).normalize();s.q=between(r.d2,r.n,d2r,n2r);at('shin'+S);
    // foot: pitch>0 points toes down, yaw turns toes out
    const yaw=((l.yaw||0)*k)*D-this['yaw'+S];f.q=Q().setFromAxisAngle(V(1,0,0),(l.pitch||0)*D).multiply(Q().setFromAxisAngle(V(0,1,0),yaw));at('foot'+S);B['toes'+S].q=f.q.clone().multiply(Q().setFromAxisAngle(V(1,0,0),-(l.toe||0)*D));at('toes'+S)}
}
