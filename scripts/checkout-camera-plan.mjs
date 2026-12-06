import {beats,FPS,checkoutProofEvents} from '../src/checkout/beats.ts';
import {buildCameraPlan} from '../src/camera/select-shot.mjs';
import {applyEvidenceCuts} from '../src/camera/evidence-cuts.mjs';
const base=buildCameraPlan(beats);
const p=process.argv.includes('--legacy')?base:applyEvidenceCuts(base,checkoutProofEvents,{fps:FPS});
for(const s of p)console.log([s.from,s.to,s.id,s.kind,s.engine,s.framing,s.dof].join('\t'));
