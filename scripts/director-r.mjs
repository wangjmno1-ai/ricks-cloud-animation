import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import path from 'node:path';
import {BAKER_PARTS} from '../src/director-r/baker-performance.mjs';
import {assertCartoonSvg} from '../src/director-r/prop-art.mjs';
import {compileStory} from '../src/director-r/rules.mjs';
const [command, source='examples/director-r-seven-skills.json',dest='out/director-r']=process.argv.slice(2);
if(!['plan','render'].includes(command))throw Error('Usage: npm run director:plan|director:render -- story.json output-dir');
const story=JSON.parse(readFileSync(source,'utf8'));
const plan=compileStory(story);
const unique=new Set(plan.scenes.flatMap(s=>[...(s.channels.fixture?['props/'+s.channels.fixture+'.svg']:[]),'characters/'+s.actor.asset+'.svg',...s.stage.actionArt.map(a=>'props/'+a+'.svg'),...(s.stage.depth==='world'?['props/cookie-ink.svg',...BAKER_PARTS.map(a=>'characters/'+a+'.svg')]:[]), ...[s.hero,...s.dressed].map(p=>'props/'+p.asset+'.svg')]));
for(const filename of unique){
 const file=path.join('public/director-r',filename);
 if(!existsSync(file))throw Error('Missing asset: '+filename);
 if(filename.startsWith('props/'))assertCartoonSvg(readFileSync(file,'utf8'),filename);
}
mkdirSync(dest,{recursive:true});
writeFileSync(path.join(dest,'plan.json'),JSON.stringify(plan,null,2)+'\n');
console.log(JSON.stringify({frames:plan.durationInFrames,invoked:plan.invoked,assets:[...unique],next:plan.scenes.map(s=>[s.id,s.status.alternateAngle])},null,2));
if(command==='render'){
 const os=(await import('node:os')).default,ni=os.networkInterfaces.bind(os);
 os.networkInterfaces=()=>{try{return ni()}catch{return {lo:[{address:'127.0.0.1',netmask:'255.0.0.0',family:'IPv4',internal:true,cidr:'127.0.0.1',mac:'00:00:00:00:00:00'}]}}};
 const {selectComposition,renderMedia,renderStill}=await import('@remotion/renderer');
 const {bundle}=await import('@remotion/bundler');
 const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts'),publicDir:path.resolve('public')});
 const browser=process.env.CHROME??(existsSync('/tmp/chromium')?'/tmp/chromium':undefined);
 const opts={serveUrl,browserExecutable:browser, inputProps:{story},forceIPv4:true,timeoutInMilliseconds:90000,chromiumOptions:{gl:'swangle'}};
 const composition=await selectComposition({...opts,id:'RicksDirector'});
 if(process.env.PROOF_FRAMES){for(const f of process.env.PROOF_FRAMES.split(',').map(Number))await renderStill({...opts,composition,frame:f,imageFormat:'png',output:path.resolve(dest,'proof-'+f+'.png')});}
 else await renderMedia({...opts,composition,codec:'h264',crf:20,concurrency:2,outputLocation:path.resolve(dest,'preview.mp4')});
}
