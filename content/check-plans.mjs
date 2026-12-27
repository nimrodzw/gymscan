// Tries every combination of answers and checks each plan. Run: node content/check-plans.mjs
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath,pathToFileURL} from 'node:url';
const app=fileURLToPath(new URL('../app/',import.meta.url)),ts=createRequire(app)('typescript'),tmp=fs.mkdtempSync(path.join(app,'.plan-'));
try{
  const put=(n,s)=>fs.writeFileSync(path.join(tmp,n),s),js=f=>ts.transpileModule(fs.readFileSync(app+f,'utf8'),{compilerOptions:{module:'ESNext',target:'ES2022'}}).outputText;
  put('machines.mjs',js('src/lib/machines.ts').replace("import raw from '@/data/machines.json';",`const raw=${fs.readFileSync(app+'src/data/machines.json')};`).replace(/import \{ FILMS \}.*/,'const FILMS={};'));
  put('coach.mjs',js('src/lib/coach.ts').replace("'./machines'","'./machines.mjs'"));
  const c=await import(pathToFileURL(path.join(tmp,'coach.mjs'))),{byId,MACHINES}=await import(pathToFileURL(path.join(tmp,'machines.mjs')));
  const sets=a=>a.reduce((r,x)=>[...r,...r.map(y=>[...y,x])],[[]]);let n=0;const bad=new Map();const note=(k,p)=>bad.set(k,p);
  for(const track of ['women','general'])for(const goals of sets(c.GOALS[track].map(g=>g.id)).filter(g=>g.length))for(const experience of ['new','some','regular'])for(const days of [2,3,4,5])for(const care of sets(c.CARE.map(x=>x.id))){
    const p={name:'x',track,goals,experience,days,care,done:{}},w=c.plan(p);n++;
    if(w.length!==days)note('wrong day count',p);
    w.forEach(d=>{if(d.ids.length<2)note(`${track} "${d.title}" has ${d.ids.length} moves with care ${care}`,p);if(new Set(d.ids).size!==d.ids.length)note('repeat in a day',p);
      for(const id of d.ids){const m=byId(id);if(!m)note('unknown '+id,p);else{if(m.level>{new:1,some:2,regular:3}[experience])note('too hard '+id,p);if(c.careNotes(m,p).length)note('unsafe '+id,p)}}});
    for(const m of MACHINES){const g=c.goalNote(m,p);if(g?.swap){if(!byId(g.swap)||g.swap===m.id)note(`bad swap on ${m.id}`,p);else if(c.careNotes(byId(g.swap),p).length)note(`${m.id} suggests ${g.swap}, which needs care`,p);else if(byId(g.swap).level>{new:1,some:2,regular:3}[experience])note(`${m.id} suggests harder ${g.swap}`,p)}}
  }
  console.log(n,'answer combinations checked');for(const k of bad.keys())console.log('PROBLEM',k);process.exitCode=bad.size?1:0;
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
