import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {requirePalettePlan} from '../src/palette/validate.mjs';
export const defaultPlan=fileURLToPath(new URL('../src/checkout/palette-plan.json',import.meta.url));
export function planFromFile(file=defaultPlan) {return requirePalettePlan(JSON.parse(fs.readFileSync(file,'utf8')));}
if(process.argv[1]&&fs.realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const p=planFromFile(process.argv[2]??defaultPlan);
  console.log('配色计划通过：'+p.shots.length+' 个验收画面；需继续人工看片。');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
