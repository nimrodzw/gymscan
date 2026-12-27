// Face and clothing close-ups while tuning the figure: node closeup.mjs outdir
import {openStage} from './browser.mjs';import fs from 'node:fs';
const {b,p}=await openStage(640,640);for(const s of ['f','m']){await p.evaluate(s=>load('_stand',s,'use'),s);for(const [n,l,d,a] of [['face',[0,1.6,.05],.75,20],['top',[0,1.28,0],1.35,35],['back',[0,1.25,0],1.5,150]]){await p.evaluate(([l,d,a])=>{look(l,d,a);frame(0)},[l,d,a]);fs.writeFileSync(`${process.argv[2]}/${n}-${s}.jpg`,Buffer.from(await p.evaluate(()=>jpg()),'base64'))}}await b.close();
