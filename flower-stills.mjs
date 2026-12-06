import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
import os from 'node:os';
// Remotion only needs interface information for its local preview server. This
// restricted render container has working loopback but cannot enumerate NICs.
const interfaces=os.networkInterfaces.bind(os);
os.networkInterfaces=()=>{try{return interfaces();}catch(e){if(e?.info?.code!=='Unknown system error 1')throw e;return {lo:[{address:'127.0.0.1',netmask:'255.0.0.0',family:'IPv4',internal:true,cidr:'127.0.0.1/8',mac:'00:00:00:00:00:00'}]};}};
const serveUrl=process.env.BUNDLE||await bundle({entryPoint:path.resolve('src/flower-entry.tsx'),publicDir:path.resolve('public')});
const opts={serveUrl,browserExecutable:process.env.CHROME||'/tmp/chromium',chromiumOptions:{gl:'swangle',disableWebSecurity:false},timeoutInMilliseconds:90000,forceIPv4:true};
for(const id of ['Flower','FlowerCast']){
 const c=await selectComposition({...opts,id,inputProps:id==='Flower'?{post:{dpr:.67}}:{}});
 for(const frame of id==='Flower'?[5,23,43]:[0]){
  await renderStill({...opts,composition:c,frame,output:path.resolve('out-flower',id+'-'+frame+'.png'),imageFormat:'png',scale:id==='Flower'?.85:1,inputProps:id==='Flower'?{post:{dpr:.67}}:{}});
  console.log('saved',id,frame);
 }
}
