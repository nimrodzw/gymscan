// Renders the films. node render.mjs [ids|all] [use,setup] [m,f]   Skips films that already exist unless FORCE=1.
import {openStage} from './browser.mjs';import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';
const [ids='all',modes='use,setup',sexes='f,m']=process.argv.slice(2);const FPS=30,C=JSON.parse(fs.readFileSync('../content/machines.json'));const OUT='../app/assets/films';fs.mkdirSync(OUT,{recursive:true});
const jobs=[];for(const mode of modes.split(','))for(const m of C)if(ids=='all'||ids.split(',').includes(m.id))for(const s of sexes.split(','))jobs.push({m,s,mode});
async function film({m,s,mode}){const name=`${m.id}-${mode}-${s}`,file=path.join(OUT,name+'.mp4');if(fs.existsSync(file)&&!process.env.FORCE)return;const t0=Date.now();const {b,p}=await openStage(864,1080);
  try{const dur=await p.evaluate(([i,s,mo,u])=>load(i,s,mo,u),[m.id,s,mode,m.setup]);const n=Math.round(dur*FPS);const tmp=file+'.part';
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-c:v','libx264','-preset','slow','-crf','25','-pix_fmt','yuv420p','-profile:v','high','-g','30','-movflags','+faststart','-an','-f','mp4',tmp],{stdio:['pipe','inherit','inherit']});const done=new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));
    const poster=mode=='use'?Math.round((['leg-press','barbell-squat','bench-press','dumbbell-rdl','goblet-squat'].includes(m.id)?0:1.3)*FPS):0;
    for(let i=0;i<n;i++){const j=Buffer.from(await p.evaluate(t=>{frame(t);return jpg()},i/FPS),'base64');if(j.length<9000)throw Error('blank frame '+i);if(!ff.stdin.write(j))await new Promise(r=>ff.stdin.once('drain',r));if(mode=='use'&&i==poster){fs.writeFileSync(file.replace('.mp4','.src.jpg'),j)}}
    ff.stdin.end();await done;fs.renameSync(tmp,file);if(mode=='use'){const src=file.replace('.mp4','.src.jpg');await new Promise(r=>spawn('ffmpeg',['-y','-loglevel','error','-i',src,'-vf','scale=540:-1','-q:v','4',path.join(OUT,`${m.id}-${s}.jpg`)]).on('close',r));fs.rmSync(src)}
    console.log(name,n,'frames',((Date.now()-t0)/1000).toFixed(0)+'s',(fs.statSync(file).size/1024).toFixed(0)+'KB')}finally{await b.close()}}
let bad=[];for(const j of jobs){for(let k=0;;k++){try{await film(j);break}catch(e){console.log('retry',j.m.id,j.mode,j.s,String(e.message).slice(0,160));if(k==3){bad.push(j.m.id+j.mode+j.s);break}await new Promise(r=>setTimeout(r,8000))}}}
console.log('done, failed:',bad.length?bad:'none');
