// Front and back muscle charts for every machine.
import {openStage} from './browser.mjs';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const C=JSON.parse(fs.readFileSync('../content/machines.json')),OUT='../app/assets/charts';fs.mkdirSync(OUT,{recursive:true});const {b,p}=await openStage(480,840);
for(const s of ['f','m']){await p.evaluate(s=>load('_stand',s,'use'),s);for(const m of C){const f=[0,180].map((az,i)=>`${OUT}/${m.id}-${s}-${i}.jpg`);for(const i of [0,1]){await p.evaluate(([a,b,z])=>chart(a,b,z),[m.primary,m.secondary,i?155:25]);fs.writeFileSync(f[i],Buffer.from(await p.evaluate(()=>jpg()),'base64'))}
 execFileSync('ffmpeg',['-y','-loglevel','error','-i',f[0],'-i',f[1],'-filter_complex','hstack,scale=960:-1','-q:v','4',`${OUT}/${m.id}-${s}.jpg`]);f.forEach(x=>fs.rmSync(x))}}
await b.close();console.log(fs.readdirSync(OUT).length,'charts');
