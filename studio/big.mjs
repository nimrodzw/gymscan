// One large frame: node big.mjs out.jpg id sex mode t
import {openStage} from './browser.mjs';import fs from 'node:fs';
const [out,id,sex,mode,...t]=process.argv.slice(2);const {b,p}=await openStage(720,900);const C=JSON.parse(fs.existsSync('../content/machines.json')?fs.readFileSync('../content/machines.json'):'[]');
await p.evaluate(([i,s,m,u])=>load(i,s,m,u),[id,sex,mode,C.find(x=>x.id==id)?.setup]);let n=0;for(const q of t){await p.evaluate(q=>frame(q),+q);fs.writeFileSync(out.replace('.jpg',`${n++||''}.jpg`),Buffer.from(await p.evaluate(()=>jpg()),'base64'))}await b.close();
