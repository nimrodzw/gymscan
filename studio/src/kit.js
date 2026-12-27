// Building blocks for gym equipment.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const MAT={
  frame:()=>new THREE.MeshPhysicalMaterial({color:'#5f7f80',metalness:.35,roughness:.42,clearcoat:.5,clearcoatRoughness:.3}),
  dark:()=>new THREE.MeshPhysicalMaterial({color:'#20393c',metalness:.4,roughness:.5}),
  chrome:()=>new THREE.MeshStandardMaterial({color:'#aebabb',metalness:1,roughness:.34}),
  pad:()=>new THREE.MeshPhysicalMaterial({color:'#16272a',roughness:.62,sheen:.7,sheenRoughness:.4,sheenColor:new THREE.Color('#7fb0ae')}),
  rubber:()=>new THREE.MeshStandardMaterial({color:'#101819',roughness:.85}),
  plate:()=>new THREE.MeshPhysicalMaterial({color:'#2b4144',metalness:.55,roughness:.38}),
  touch:()=>new THREE.MeshPhysicalMaterial({color:'#ffc02e',roughness:.4,clearcoat:.6,emissive:'#ffb000',emissiveIntensity:.05}),
};
const V=a=>Array.isArray(a)?new THREE.Vector3(...a):a.clone();
export class Rig{
  constructor(){this.g=new THREE.Group();this.parts={};this.m={};this.ups=[]}
  mat(k){return this.m[k]??=MAT[k]()}
  put(o,at,parent){if(at)o.position.set(...at);o.traverse(x=>{if(x.isMesh){x.castShadow=x.receiveShadow=true}});(parent||this.g).add(o);return o}
  mesh(geo,mat){return new THREE.Mesh(geo,typeof mat=='string'?this.mat(mat):mat)}
  box(s,at,mat='frame',{r=.012,rot,to}={}){const m=this.mesh(new RoundedBoxGeometry(...s,4,Math.min(r,Math.min(...s)/2.05)),mat);if(rot)m.rotation.set(...rot.map(d=>d*Math.PI/180));return this.put(m,at,to)}
  pad(s,at,o={}){return this.box(s,at,o.mat||'pad',{r:Math.min(...s)*.42,...o})}
  beam(a,b,w=.055,mat='frame',{d,to}={}){a=V(a);b=V(b);const l=a.distanceTo(b),m=this.mesh(new RoundedBoxGeometry(w,d||w,l+w*.4,3,.009),mat);m.up.set(0,1,.001);const p=a.clone().add(b).multiplyScalar(.5);this.put(m,p.toArray(),to);const t=b.clone();if(m.parent)m.parent.updateWorldMatrix(true,false);m.lookAt(m.parent?m.parent.localToWorld(t):t);return m}
  tube(a,b,r=.014,mat='chrome',{to,cap=true}={}){a=V(a);b=V(b);const l=a.distanceTo(b);const m=this.mesh(cap?new THREE.CapsuleGeometry(r,l,6,20):new THREE.CylinderGeometry(r,r,l,24),mat);this.put(m,a.clone().add(b).multiplyScalar(.5).toArray(),to);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());return m}
  bend(pts,r=.014,mat='chrome',{to,t=.35,closed=false}={}){const c=new THREE.CatmullRomCurve3(pts.map(V),closed,'catmullrom',t);return this.put(this.mesh(new THREE.TubeGeometry(c,80,r,14,closed),mat),null,to)}
  roller(at,len=.3,r=.055,mat='pad',{to,axis='x'}={}){const m=this.mesh(new THREE.CapsuleGeometry(r,Math.max(.001,len-r*.6),8,28),mat);m.scale.y=1;if(axis=='x')m.rotation.z=Math.PI/2;if(axis=='z')m.rotation.x=Math.PI/2;return this.put(m,at,to)}
  disc(at,r=.2,w=.04,mat='plate',{to,axis='x'}={}){const g=new THREE.Group();const pr=[[.02,-w/2],[r*.9,-w/2],[r,-w/2+.008],[r,w/2-.008],[r*.94,w/2],[r*.86,w/2-.008],[r*.38,w/2-.008],[r*.33,w/2],[.02,w/2]].map(p=>new THREE.Vector2(...p));const m=this.mesh(new THREE.LatheGeometry(pr,56),mat);g.add(m);if(axis=='x')g.rotation.z=-Math.PI/2;if(axis=='z')g.rotation.x=Math.PI/2;return this.put(g,at,to)}
  pulley(at,r=.05,axis='x',to){return this.disc(at,r,.026,'dark',{axis,to})}
  part(name,...o){(this.parts[name]??=[]).push(...o);return o[0]}
  touch(name,o){o.material=o.material=MAT.touch();this.part(name,o);return o}
  cable(fn,r=.0045){const m=this.mesh(new THREE.BufferGeometry(),'rubber');m.castShadow=true;this.g.add(m);this.ups.push(c=>{const p=fn(c).map(V);const path=new THREE.CurvePath();for(let i=1;i<p.length;i++)path.add(new THREE.LineCurve3(p[i-1],p[i]));m.geometry.dispose();m.geometry=mergeSegs(p,r)});return m}
  // selectorised weight stack. lift in metres; the yellow pin picks the load
  stack(x,z,{n=13,h=1.75,pinAt=6,yaw=0,lift=()=>0,shroud=true}={}){const G=new THREE.Group();this.put(G,[x,0,z]);G.rotation.y=yaw;
    this.box([.30,.05,.24],[0,.03,0],'frame',{to:G});this.box([.30,.06,.16],[0,h,0],'frame',{to:G});
    for(const s of [-1,1]){this.tube([s*.075,.05,0],[s*.075,h,0],.009,'chrome',{to:G,cap:false});this.box([.035,h,.12],[s*.145,h/2,0],'frame',{to:G})}
    if(shroud){const gl=new THREE.Mesh(new THREE.PlaneGeometry(.26,h-.1),new THREE.MeshPhysicalMaterial({color:'#9cc6c4',transparent:true,opacity:.09,roughness:.15,side:THREE.DoubleSide}));gl.position.set(0,h/2,-.066);G.add(gl)}
    const pl=[],ph=.036;for(let i=0;i<n;i++){const y=.075+(n-1-i)*ph;const b=this.box([.225,ph-.004,.10],[0,y,0],'plate',{r:.004,to:G});b.userData.y=y;pl.push(b);const mk=this.box([.05,.012,.002],[0,0,.051],'chrome',{r:.001,to:b});}
    const rod=this.tube([0,.08,0],[0,.075+n*ph+.05,0],.011,'chrome',{to:G});rod.userData.y=rod.position.y;
    const pin=new THREE.Group();G.add(pin);this.tube([0,0,.03],[0,0,.095],.006,'chrome',{to:pin});const kn=this.touch('pin',this.roller([0,0,.105],.05,.013,'dark',{to:pin,axis:'x'}));this.parts.pinAnchor=[pin];
    this.ups.push(c=>{const a=c.adj.pin??1,l=lift(c)||0;const idx=pinAt;pl.forEach((b,i)=>b.position.y=b.userData.y+(i<=idx?l:0));rod.position.y=rod.userData.y+l;const from=pl[2].userData.y,to=pl[idx].userData.y;const e=a<.25?0:a>.8?1:(a-.25)/.55;const s=e*e*(3-2*e);pin.position.set(0,from+(to-from)*s+l,.1*Math.min(1,Math.max(0,a<.25?a/.25:a>.8?(1-a)/.2:1)))});
    return{G,top:(c)=>{const v=new THREE.Vector3(0,.075+n*ph+.06+(lift(c)||0),0);return v.applyAxisAngle(new THREE.Vector3(0,1,0),yaw).add(new THREE.Vector3(x,0,z))},head:new THREE.Vector3(x,h-.03,z)}}
  barbell({len=1.9,plates=[.21,.17],to}={}){const g=new THREE.Group();(to||this.g).add(g);this.tube([-len/2,0,0],[len/2,0,0],.0135,'chrome',{to:g});for(const s of [-1,1]){this.tube([s*(len/2-.36),0,0],[s*len/2,0,0],.024,'chrome',{to:g,cap:false});let x=len/2-.33;for(const r of plates){this.disc([s*x,0,0],r,.042,r>.2?'plate':'dark',{to:g});x+=.048}this.part('collar',this.touch('collar',this.disc([s*(x+.0),0,0],.04,.03,'dark',{to:g}).children[0]))}return g}
  dumbbell(to,{r=.058,l=.15}={}){const g=new THREE.Group();(to||this.g).add(g);this.tube([-l/2,0,0],[l/2,0,0],.0155,'chrome',{to:g});for(const s of [-1,1]){const m=this.mesh(new THREE.CylinderGeometry(r,r,.075,6),'dark');m.rotation.z=Math.PI/2;this.put(m,[s*(l/2+.03),0,0],g);const f=this.mesh(new THREE.CylinderGeometry(r*.72,r*.72,.004,6),'touch');f.rotation.z=Math.PI/2;this.put(f,[s*(l/2+.069),0,0],g)}return g}
  up(fn){this.ups.push(fn)}
  update(c){for(const f of this.ups)f(c)}
}
function mergeSegs(p,r){const pos=[],nor=[],idx=[],N=8;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=b.clone().sub(a).normalize();let u=new THREE.Vector3(0,0,1).cross(d);if(u.length()<.01)u=new THREE.Vector3(1,0,0);u.normalize();const w=d.clone().cross(u);const s=pos.length/3;for(const q of [a,b])for(let k=0;k<N;k++){const t=k/N*Math.PI*2,n=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w,Math.sin(t));nor.push(...n.toArray());pos.push(...q.clone().addScaledVector(n,r).toArray())}for(let k=0;k<N;k++){const A=s+k,B=s+(k+1)%N;idx.push(A,B,A+N,B,B+N,A+N)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g}
