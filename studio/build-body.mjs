// Turns the CC0 MakeHuman base mesh into two smooth, skinned athletes for the studio.
import fs from 'node:fs';
const S='source/makehuman/';
const lines=fs.readFileSync(S+'base.obj','utf8').split(/\r?\n/);
const base=[],faces=[];let g='';
for(const l of lines){
  if(l.startsWith('v ')) base.push(l.slice(2).trim().split(/\s+/).map(Number));
  else if(l.startsWith('g ')) g=l.slice(2).trim();
  else if(l.startsWith('f ')) faces.push({g,v:l.slice(2).trim().split(/\s+/).map(s=>parseInt(s)-1)});
}
const REG={'body':0,'helper-l-eye':1,'helper-r-eye':1};
const skel=JSON.parse(fs.readFileSync(S+'default.mhskel'));
const W=JSON.parse(fs.readFileSync(S+'default_weights.mhw')).weights;
const map=n=>{
  const side=n.endsWith('.L')?'.L':n.endsWith('.R')?'.R':'';const b=side?n.slice(0,-2):n;
  if(/^(root|pelvis)/.test(b))return 'hips';
  if(/^spine0[45]/.test(b))return 'spine';
  if(/^spine03/.test(b))return 'spine2';
  if(/^(spine0[12]|breast)/.test(b))return 'chest';
  if(/^neck/.test(b))return 'neck';
  if(/^(clavicle|shoulder)/.test(b))return 'clav'+side;
  if(/^upperarm/.test(b))return 'uarm'+side;
  if(/^lowerarm01/.test(b))return 'farm'+side;
  if(/^lowerarm02/.test(b))return 'twist'+side;
  if(/^(wrist|metacarpal)/.test(b))return 'hand'+side;
  if(/^finger/.test(b))return b+side;
  if(/^upperleg/.test(b))return 'thigh'+side;
  if(/^lowerleg/.test(b))return 'shin'+side;
  if(/^foot/.test(b))return 'foot'+side;
  if(/^toe/.test(b))return 'toes'+side;
  return 'head';
};
const bones=[['hips',null,'root'],['spine','hips','spine05'],['spine2','spine','spine03'],['chest','spine2','spine02'],['neck','chest','neck01'],['head','neck','head']];
for(const s of ['.L','.R']){
  bones.push(['clav'+s,'chest','clavicle'+s],['uarm'+s,'clav'+s,'upperarm01'+s],['farm'+s,'uarm'+s,'lowerarm01'+s],['twist'+s,'farm'+s,'lowerarm02'+s],['hand'+s,'twist'+s,'wrist'+s]);
  for(let f=1;f<=5;f++)for(let k=1;k<=3;k++)bones.push([`finger${f}-${k}${s}`,k>1?`finger${f}-${k-1}${s}`:'hand'+s,`finger${f}-${k}${s}`]);
  bones.push(['thigh'+s,'hips','upperleg01'+s],['shin'+s,'thigh'+s,'lowerleg01'+s],['foot'+s,'shin'+s,'foot'+s],['toes'+s,'foot'+s,'toe3-1'+s]);
}
const bi=Object.fromEntries(bones.map((b,i)=>[b[0],i]));
const vw=base.map(()=>({}));
for(const [n,list] of Object.entries(W)){const k=bi[map(n)];for(const [v,w] of list)if(vw[v])vw[v][k]=(vw[v][k]||0)+w;}
const target=(P,f,w)=>{for(const l of fs.readFileSync(S+f,'utf8').split(/\r?\n/)){if(!l||l[0]=='#')continue;const [i,x,y,z]=l.trim().split(/\s+/).map(Number);P[i][0]+=x*w;P[i][1]+=y*w;P[i][2]+=z*w;}};
function subdivide(P,WT,R,F){
  const n=P.length,add=(a,b,s=1)=>{for(let i=0;i<3;i++)a[i]+=b[i]*s;return a};
  const mix=(ids)=>{const o={};for(const [i,w] of ids)for(const k in WT[i])o[k]=(o[k]||0)+WT[i][k]*w;return o};
  const NP=P.map(p=>p.slice()),NW=WT.slice(),NR=R.slice(),fp=[],E=new Map();
  F.forEach((f,fi)=>{const c=[0,0,0];f.forEach(v=>add(c,P[v],1/f.length));fp.push(NP.length);NP.push(c);NW.push(mix(f.map(v=>[v,1/f.length])));NR.push(R[f[0]]);
    f.forEach((a,i)=>{const b=f[(i+1)%f.length],k=a<b?a+'_'+b:b+'_'+a;if(!E.has(k))E.set(k,{a,b,f:[]});E.get(k).f.push(fi)})});
  const vf=Array.from({length:n},()=>[]),ve=Array.from({length:n},()=>[]);
  F.forEach((f,fi)=>f.forEach(v=>vf[v].push(fi)));
  for(const e of E.values()){ve[e.a].push(e);ve[e.b].push(e);const m=add(add([0,0,0],P[e.a],.5),P[e.b],.5);
    if(e.f.length==2){const q=[0,0,0];add(q,m,.5);add(q,NP[fp[e.f[0]]],.25);add(q,NP[fp[e.f[1]]],.25);e.i=NP.length;NP.push(q)}else{e.i=NP.length;NP.push(m)}
    NW.push(mix([[e.a,.5],[e.b,.5]]));NR.push(R[e.a]);}
  for(let v=0;v<n;v++){const k=vf[v].length;if(!k)continue;const bd=ve[v].filter(e=>e.f.length<2);
    if(bd.length){const q=[0,0,0];add(q,P[v],.75);bd.slice(0,2).forEach(e=>add(q,P[e.a==v?e.b:e.a],.125));if(bd.length==2)NP[v]=q;continue}
    const q=[0,0,0];vf[v].forEach(fi=>add(q,NP[fp[fi]],1/k/k));ve[v].forEach(e=>{add(q,P[e.a],1/k/k);add(q,P[e.b],1/k/k)});add(q,P[v],(k-3)/k);NP[v]=q}
  const NF=[];F.forEach((f,fi)=>f.forEach((v,i)=>{const L=f.length,a=v,b=f[(i+1)%L],c=f[(i+L-1)%L];const k=(x,y)=>E.get(x<y?x+'_'+y:y+'_'+x).i;NF.push([a,k(a,b),fp[fi],k(c,a)])}));
  return [NP,NW,NR,NF];
}
for(const sex of ['female','male']){
  const P=base.map(p=>p.slice());
  for(const r of ['african','caucasian','asian'])target(P,`${r}-${sex}-young.target`,1/3);
  const m=sex=='male'?.85:.6, lean=.35;
  target(P,`universal-${sex}-young-maxmuscle-averageweight.target`,m*(1-lean));
  target(P,`universal-${sex}-young-maxmuscle-minweight.target`,m*lean);
  target(P,`universal-${sex}-young-averagemuscle-minweight.target`,(1-m)*lean);
  const J={};for(const [k,ids] of Object.entries(skel.joints)){const c=[0,0,0];ids.forEach(i=>{for(let a=0;a<3;a++)c[a]+=P[i][a]/ids.length});J[k]=c}
  const use=faces.filter(f=>f.g in REG),id=new Map(),Q=[],WT=[],R=[];
  const F=use.map(f=>f.v.map(v=>{if(!id.has(v)){id.set(v,Q.length);Q.push(P[v]);WT.push(Object.keys(vw[v]).length?vw[v]:{[bi.head]:1});R.push(REG[f.g])}return id.get(v)}));
  const [NP,NW,NR,NF]=subdivide(Q,WT,R,F);
  let lo=1e9,hi=-1e9;NP.forEach((p,i)=>{if(NR[i]==0){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}});
  const sc=1.74/(hi-lo),T=p=>[p[0]*sc,(p[1]-lo)*sc,p[2]*sc].map(x=>+x.toFixed(5));
  const sw=[],si=[];NW.forEach(w=>{const e=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=e.reduce((a,b)=>a+b[1],0);for(let k=0;k<4;k++){si.push(e[k]?+e[k][0]:0);sw.push(e[k]?+(e[k][1]/s).toFixed(3):0)}});
  const idx=NF.flatMap(([a,b,c,d])=>[a,b,c,a,c,d]);
  const JJ=(b,e)=>T(J[skel.bones[b][e]]);
  const out={height:1.74,bones:bones.map(([n,p,src])=>({n,p:p?bi[p]:-1,h:JJ(src,'head'),t:JJ(src,'tail')})),pos:NP.flatMap(T),region:NR,si,sw,idx};
  fs.writeFileSync(`build/${sex}.json`,JSON.stringify(out));
  console.log(sex,'verts',NP.length,'tris',idx.length/3,'height',out.height.toFixed(3));
  if(sex=='female')for(const b of out.bones)if(!/finger/.test(b.n)&&!b.n.endsWith('.R'))console.log(b.n,b.h.join(','),'->',b.t.join(','));
}
