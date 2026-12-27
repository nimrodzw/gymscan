// Opens the studio stage in headless Chrome, serving files straight from this folder.
import {chromium} from 'playwright-core';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const T={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
export async function openStage(w=720,h=900){
  const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--force_high_performance_gpu']});
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
  let seen=0;p.on('console',m=>{if(seen++>6)return;if(['error','warning'].includes(m.type())||m.text().startsWith('>'))console.log(m.text().slice(0,900))});
  p.on('pageerror',e=>console.log('PAGEERROR',e.message,e.stack));
  await p.route('http://stage.localhost/**',r=>{const f=path.join(root,decodeURIComponent(new URL(r.request().url()).pathname));
    if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){if(!f.endsWith('favicon.ico'))console.log('404',f);return r.fulfill({status:404,body:''})};
    r.fulfill({body:fs.readFileSync(f),contentType:T[path.extname(f)]||'application/octet-stream'})});
  await p.goto('http://stage.localhost/stage.html');
  await p.waitForFunction('window.ready===true',null,{timeout:15000});
  return {b,p};
}
