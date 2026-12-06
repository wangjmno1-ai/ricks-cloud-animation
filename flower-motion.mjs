import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';
import os from 'node:os';
// Remotion only needs interface information for its local preview server. This
// restricted render container has working loopback but cannot enumerate NICs.
const interfaces=os.networkInterfaces.bind(os);
os.networkInterfaces=()=>{try{return interfaces();}catch(e){if(e?.info?.code!=='Unknown system error 1')throw e;return {lo:[{address:'127.0.0.1',netmask:'255.0.0.0',family:'IPv4',internal:true,cidr:'127.0.0.1/8',mac:'00:00:00:00:00:00'}]};}};
const serveUrl=process.env.BUNDLE||await bundle({entryPoint:path.resolve('src/flower-entry.tsx'),publicDir:path.resolve('public')});
const opts={serveUrl,browserExecutable:process.env.CHROME||'/tmp/chromium',chromiumOptions:{gl:'swangle',disableWebSecurity:false},timeoutInMilliseconds:90000,forceIPv4:true};
const composition=await selectComposition({...opts,id:'FlowerMotion'});
const scale=2/3;
console.log('Composition',composition.id,composition.durationInFrames,composition.fps);
if(process.env.CHECK){
 for(const frame of [4,27,40,57,81]){
  await renderStill({...opts,composition,frame,scale,output:path.resolve('out','check-'+frame+'.png')});
 }
}else{
 await renderMedia({...opts,composition,scale,codec:'h264',pixelFormat:'yuv420p',concurrency:2,crf:18,outputLocation:path.resolve('out','清晨花摊-原创运镜.mp4'),onProgress:({renderedFrames})=>{if(renderedFrames%12===0)console.log('frames',renderedFrames);}});
}