// Contact sheet of setup films: node setupsheet.mjs out.jpg ids sex
import {openStage} from './browser.mjs';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [out,ids,sex='m']=process.argv.slice(2);const C=JSON.parse(fs.readFileSync('../content/machines.json'));const {b,p}=await openStage(320,400);const dir=out+'.d';fs.mkdirSync(dir,{recursive:true});let n=0;
for(const m of C.filter(c=>ids=='all'||ids.split(',').includes(c.id))){for(let k=0;k<5;k++){if(k<m.setup.length){if(!k)await p.evaluate(([i,s,u])=>load(i,s,'setup',u),[m.id,sex,m.setup]);const miss=await p.evaluate(t=>{frame(t)},k*3+1.9)}fs.writeFileSync(`${dir}/${String(n++).padStart(3,'0')}.jpg`,Buffer.from(await p.evaluate(()=>jpg()),'base64'))}}
await b.close();execFileSync('ffmpeg',['-y','-loglevel','error','-i',`${dir}/%03d.jpg`,'-vf',`scale=200:-1,tile=10x${Math.ceil(n/10)}`,'-frames:v','1',out]);fs.rmSync(dir,{recursive:true});
