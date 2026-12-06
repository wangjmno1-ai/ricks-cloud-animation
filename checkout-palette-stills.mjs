import path from 'node:path';
import {existsSync,mkdirSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';
import os from 'node:os';
import {planFromFile} from './scripts/check-palette.mjs';
const palette=planFromFile();
// Remotion only needs interface information for its local preview server. This
// restricted render container has working loopback but cannot enumerate NICs.
const interfaces=os.networkInterfaces.bind(os);
os.networkInterfaces=()=>{try{return interfaces();}catch(e){if(e?.info?.code!=='Unknown system error 1')throw e;return {lo:[{address:'127.0.0.1',netmask:'255.0.0.0',family:'IPv4',internal:true,cidr:'127.0.0.1/8',mac:'00:00:00:00:00:00'}]};}};
mkdirSync('out',{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/checkout-entry.tsx'),publicDir:path.resolve('public')});
const opts={serveUrl,browserExecutable:process.env.CHROME||(existsSync('/tmp/chromium')?'/tmp/chromium':undefined),chromiumOptions:{gl:'swangle',disableWebSecurity:false},timeoutInMilliseconds:90000,forceIPv4:true};
for(const [id,frames] of [['CheckoutPalette',palette.shots.map(s=>s.frame)]]){
 const composition=await selectComposition({...opts,id});
 for(const frame of frames){
  await renderStill({...opts,composition,frame,scale:1,output:path.resolve('out','rule-'+id+'-'+frame+'.png')});
  console.log(id,frame);
 }
}