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
const serveUrl=process.env.BUNDLE||await bundle({entryPoint:path.resolve('src/checkout-entry.tsx'),publicDir:path.resolve('public')});
const opts={serveUrl,browserExecutable:process.env.CHROME||(existsSync('/tmp/chromium')?'/tmp/chromium':undefined),chromiumOptions:{gl:'swangle',disableWebSecurity:false},timeoutInMilliseconds:90000,forceIPv4:true};
console.log('BUNDLE',serveUrl);
for(const id of (process.env.VER==='B'?['AutoCameraCheckout']:process.env.VER==='A'?['LegacyCameraCheckout']:['LegacyCameraCheckout','AutoCameraCheckout'])){
 const composition=await selectComposition({...opts,id});
 const prefix=id==='AutoCameraCheckout'?'B':'A';
 if(process.env.STILLS)for(const frame of process.env.STILLS.split(',').map(Number))
  await renderStill({...opts,composition,frame,output:path.resolve('out',prefix+'-'+frame+'.png'),imageFormat:'png'});
 else await renderMedia({...opts,composition,frameRange:process.env.FRAMES?process.env.FRAMES.split(',').map(Number):[191,259],codec:'h264',pixelFormat:'yuv420p',concurrency:3,crf:18,outputLocation:path.resolve('out',process.env.DEST??(prefix+'-silent.mp4')),onProgress:({renderedFrames})=>{if(renderedFrames%15===0)console.log(prefix,'frames',renderedFrames);}});
}
