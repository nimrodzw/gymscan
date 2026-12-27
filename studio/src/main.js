// The stage: light, camera, timing. Node drives it one frame at a time.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {loadFigure} from './figure.js';
import {EXERCISES} from './exercises.js';
const SAMPLES=4,W=innerWidth,H=innerHeight;
const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;document.body.append(r.domElement);
const THEME={m:{bg:'#1f4d52',edge:'#081f24',rim:'#57d6d0'},f:{bg:'#533a56',edge:'#1d1222',rim:'#ff9fb8'}};
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,.05,40);
// softbox environment
{const e=new THREE.Scene();e.background=new THREE.Color('#0d1b1e');const card=(w,h,p,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,1,0);e.add(m)};
 card(4,3,[-4,4,3],'#fff3e6',9);card(1.2,5,[5,2,1],'#d8f4ff',5);card(5,1.4,[0,6,-2],'#ffffff',7);card(1,4,[-4,2,-4],'#bfeeee',5);
 scene.environment=new THREE.PMREMGenerator(r).fromScene(e,.03).texture;scene.environmentIntensity=.42}
const key=new THREE.DirectionalLight('#fff0df',2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0002;key.shadow.normalBias=.012;Object.assign(key.shadow.camera,{left:-1.8,right:1.8,top:2.2,bottom:-1.6,near:.5,far:12});scene.add(key,key.target);
const rim=new THREE.DirectionalLight('#57d6d0',2.6),rim2=new THREE.DirectionalLight('#ffd0b0',1.1);scene.add(rim,rim.target,rim2,rim2.target);
const back=new THREE.Mesh(new THREE.SphereGeometry(16,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},res:{value:new THREE.Vector2(W,H)}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;uniform vec2 res;void main(){vec2 p=gl_FragCoord.xy/res-vec2(.5,.56);float d=length(p*vec2(1.,1.05));gl_FragColor=vec4(mix(a*1.35,b,smoothstep(.05,.78,d)),1.);}'}));scene.add(back);
const floor=new THREE.Mesh(new THREE.CircleGeometry(9,96),new THREE.ShaderMaterial({transparent:true,lights:false,uniforms:{c:{value:new THREE.Color()}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'varying vec3 w;uniform vec3 c;void main(){float d=length(w.xz);float a=(1.-smoothstep(.2,2.6,d))*.55;float ring=smoothstep(.006,.0,abs(d-1.55))*.35;gl_FragColor=vec4(c*1.6,a+ring);}'}));floor.rotation.x=-Math.PI/2;scene.add(floor);
const sh=new THREE.Mesh(new THREE.CircleGeometry(9,64),new THREE.ShadowMaterial({opacity:.5}));sh.rotation.x=-Math.PI/2;sh.position.y=.001;sh.receiveShadow=true;scene.add(sh);
const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:SAMPLES});const comp=new EffectComposer(r,rt);comp.addPass(new RenderPass(scene,cam));
const ao=new GTAOPass(scene,cam,W,H);ao.updateGtaoMaterial({radius:.16,distanceExponent:1.4,thickness:1,scale:1.15,samples:16});ao.blendIntensity=.85;comp.addPass(ao);
comp.addPass(new UnrealBloomPass(new THREE.Vector2(W,H),.34,.55,.86));comp.addPass(new OutputPass());
const ov=ao.overrideVisibility?.bind(ao);if(ov)ao.overrideVisibility=function(){ov();for(const o of [back,floor,sh]){this._visibilityCache?.set?.(o,o.visible);o.visible=false}};
const vis=ao._overrideVisibility?.bind(ao);if(vis)ao._overrideVisibility=function(){vis();for(const o of [back,floor,sh]){if(o.visible){this._visibilityCache?.push?.(o)}o.visible=false}};

const ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
let S=null;
window.load=async(id,sex,mode,setup)=>{
  if(S){scene.remove(S.fig.group,S.rig.g);for(const g of [S.fig.group,S.rig.g])g.traverse(o=>{if(o.isMesh){o.geometry.dispose();[].concat(o.material).forEach(m=>m.dispose());o.skeleton?.dispose()}});r.renderLists.dispose()}
  const ex=EXERCISES[id];if(!ex)throw Error('no exercise '+id);
  const T=THEME[sex];back.material.uniforms.a.value.set(T.bg);back.material.uniforms.b.value.set(T.edge);floor.material.uniforms.c.value.set(T.bg);rim.color.set(T.rim);
  const fig=await loadFigure(sex=='f'?'female':'male');fig.setMuscles(ex.p,ex.s);const rig=ex.build();scene.add(fig.group,rig.g);
  S={ex,fig,rig,mode,setup:setup||[],id};fig.group.visible=true;
  S.dur=mode=='setup'?S.setup.length*3:(ex.loop||6);return S.dur};
// one rep: lift 1.1s, squeeze .4s, lower 1.3s, settle .2s
const rep=t=>{const x=(t%3+3)%3;return x<1.1?ease(x/1.1):x<1.5?1:x<2.8?1-ease((x-1.5)/1.3):0};
window.frame=(t)=>{const {ex,fig,rig,mode,setup}=S;let on=1;const k0=ex.fromTop?1:0;let k=k0,adj={},cy=0,ghost=1;const c=ex.cam;
  let look=new THREE.Vector3(...c.look),az=c.az,el=c.el??10,dist=c.dist,flex;
  if(mode=='setup'){const n=setup.length,i=Math.min(n-1,Math.floor(t/3)),f=t/3-i;
    setup.forEach((s,j)=>{if(s.part)adj[s.part]=Math.max(adj[s.part]??0,j<i?1:j>i?(adj[s.part]??0):clamp((f-.22)/.55))});
    fig.group.visible=i==n-1;const u=fig.group.visible?clamp(f/.28):0;on=ease(u);fig.mat.alphaHash=u<1;fig.mat.opacity=u;fig.group.traverse(o=>{if(o.isMesh&&o!==fig.mesh)o.visible=u>.6});fig.mat.needsUpdate=true;
    const view=j=>{const s=setup[j],o=s&&rig.parts[s.part=='pin'?'pin':s.part];if(!o||j==n-1)return{l:new THREE.Vector3(...c.look),d:c.dist,a:c.az};const b=new THREE.Box3();o.forEach(m=>b.expandByObject(m));const p=b.getCenter(new THREE.Vector3());let a=c.az;if(s.part=='pin'){const q=rig.parts.pin[0].getWorldPosition(new THREE.Vector3()),z=rig.parts.pinAnchor[0].parent.getWorldPosition(new THREE.Vector3());const face=Math.atan2(q.x-z.x,q.z-z.z)*180/Math.PI;let dd=((face-a+540)%360)-180;a+=dd-Math.sign(dd||1)*38;return{l:p.lerp(new THREE.Vector3(...c.look),.05),d:2.0,a}}return{l:p.lerp(new THREE.Vector3(...c.look),.22),d:Math.max(1.9,c.dist*.56),a}};
    fig.pose(ex.pose(k0,0,fig));rig.update({k:k0,on,adj:new Proxy(adj,{get:(o,p)=>o[p]??(setup.some(s=>s.part==p)?0:1)}),cy:0,fig});rig.g.updateMatrixWorld(true);const A=i?view(i-1):{l:look.clone(),d:c.dist*1.02,a:c.az-14},Z=view(i),e=ease(clamp(f/.3));look=A.l.lerp(Z.l,e);dist=lerp(A.d,Z.d,e);az=lerp(A.a,Z.a,e)+f*3;flex=.15;
    for(const [n2,os] of Object.entries(rig.parts)){if(n2=='pinAnchor')continue;const on=n2==setup[i]?.part&&i<n-1;os.forEach(o=>{if(!o.material)return;if(!o.userData.m0){o.userData.m0=o.material;o.material=o.material.clone();}const M=o.material;if(!M.emissive)return;M.emissive.set('#ffb000');const pulse=on?clamp(f/.15)*clamp((1-f)/.08)*(.38+.3*Math.sin(f*Math.PI*6)):0;M.emissiveIntensity=(o.userData.m0.color.getHexString()=='ffc02e'?.05:0)+pulse})}
  }else{fig.mat.alphaHash=false;fig.mat.opacity=1;k=ex.cyclic?0:rep(t+(ex.fromTop?1.3:0));cy=ex.cyclic?t/ex.cyclic%1:0;az+=Math.sin(t/S.dur*2*Math.PI)*(c.swing??13);flex=ex.cyclic?.55+.35*Math.sin(t/S.dur*2*Math.PI*S.dur/ex.cyclic*2):.12+.88*k;ex.p.length}
  const cxt={k,on,adj:new Proxy(adj,{get:(o,p)=>mode=='setup'?(o[p]??(setup.some(s=>s.part==p)?0:1)):1}),cy,fig};
  fig.over=0;fig.pose(ex.pose(k,cy,fig));fig.u.uFlex.value=flex;rig.update(cxt);
  const ar=az*Math.PI/180,er=el*Math.PI/180;cam.position.set(look.x+Math.sin(ar)*Math.cos(er)*dist,look.y+Math.sin(er)*dist,look.z+Math.cos(ar)*Math.cos(er)*dist);cam.lookAt(look);cam.fov=30;cam.updateProjectionMatrix();
  const cx=new THREE.Vector3(...c.look);const pl=(L,a,y,d)=>{L.position.set(cx.x+Math.sin(ar+a)*d,y,cx.z+Math.cos(ar+a)*d);L.target.position.copy(cx)};pl(key,-.75,4,4);pl(rim,2.5,2.6,4);pl(rim2,1.5,1.2,4);
  comp.render();return{over:+fig.over.toFixed(3),tw:[fig['tw.L'],fig['tw.R']].map(x=>x&&Math.round(x))}};
window.jpg=()=>new Promise(res=>r.domElement.toBlob(b=>{const f=new FileReader();f.onload=()=>res(f.result.slice(23));f.readAsDataURL(b)},'image/jpeg',.95));
window.chart=(p,s,az)=>{S.fig.setMuscles(p,s);S.ex.cam.az=az;frame(0)};
window.look=(l,dist,az,el=5)=>Object.assign(S.ex.cam,{look:l,dist,az,el});
window.ids=()=>Object.keys(EXERCISES).filter(k=>k[0]!='_');
window.ready=true;
