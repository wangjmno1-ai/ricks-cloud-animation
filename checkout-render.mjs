import path from 'node:path';
import {existsSync,mkdirSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';
import os from 'node:os';
import {planFromFile} from './scripts/check-palette.mjs';
const legacy=process.env.LEGACY==='1';
if(!legacy)planFromFile();
// Remotion only needs interface information for its local preview server. This
// restricted render container has working loopback but cannot enumerate NICs.
const interfaces=os.networkInterfaces.bind(os);
os.networkInterfaces=()=>{try{return interfaces();}catch(e){if(e?.info?.code!=='Unknown system error 1')throw e;return {lo:[{address:'127.0.0.1',netmask:'255.0.0.0',family:'IPv4',internal:true,cidr:'127.0.0.1/8',mac:'00:00:00:00:00:00'}]};}};
mkdirSync('out',{recursive:true});
const serveUrl=(legacy&&process.env.BUNDLE)||await bundle({entryPoint:path.resolve('src/checkout-entry.tsx'),publicDir:path.resolve('public')});
const opts={serveUrl,browserExecutable:process.env.CHROME||(existsSync('/tmp/chromium')?'/tmp/chromium':undefined),chromiumOptions:{gl:'swangle',disableWebSecurity:false},timeoutInMilliseconds:90000,forceIPv4:true};
const composition=await selectComposition({...opts,id:legacy?'Checkout':'CheckoutPalette'});
const scale=1;
console.log('Composition',composition.id,composition.durationInFrames,composition.fps);
if(process.env.CHECK){
 for(const frame of [27,57,140,151,212]){
  await renderStill({...opts,composition,frame,scale,output:path.resolve('out','cash-prop-'+frame+'.png')});
 }
}else{
 await renderMedia({...opts,composition,scale,codec:'h264',pixelFormat:'yuv420p',concurrency:3,crf:18,outputLocation:path.resolve('out',legacy?'checkout-prop-v3-raw.mp4':'checkout-palette-raw.mp4'),onProgress:({renderedFrames})=>{if(renderedFrames%12===0)console.log('frames',renderedFrames);}});
}