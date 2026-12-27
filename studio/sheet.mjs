// Contact sheet for checking poses: node sheet.mjs out.jpg [ids] [m|f] [az offset]
import {openStage} from './browser.mjs';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [out,ids,sex='m',az='0',...times]=process.argv.slice(2);const {b,p}=await openStage(480,600);
const L=ids&&ids!='all'?ids.split(','):await p.evaluate(()=>ids());const T=times.length?times.map(Number):[0,1.3];let n=0;const dir=out+'.d';fs.mkdirSync(dir,{recursive:true});
for(const id of L){await p.evaluate(([i,s])=>load(i,s,'use'),[id,sex]);for(const t of T){const i=await p.evaluate(t=>frame(t),t);fs.writeFileSync(`${dir}/${String(n++).padStart(3,'0')}.jpg`,Buffer.from(await p.evaluate(()=>jpg()),'base64'));if(i.over>.01||i.tw.some(x=>Math.abs(x)>100))console.log(id,t,JSON.stringify(i))}}
await b.close();const c=Math.min(6,n);execFileSync('ffmpeg',['-y','-loglevel','error','-i',`${dir}/%03d.jpg`,'-vf',`scale=${n>12?330:n>6?400:480}:-1,tile=${c}x${Math.ceil(n/c)}`,'-frames:v','1',out]);fs.rmSync(dir,{recursive:true});
