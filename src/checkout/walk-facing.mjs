// actor-facing sign is measured against the camera's positive screen X.
// Use the travel vector before the stop, then the object-facing vector.
export function sideSign(screenDx, fallback=1){
 return Math.abs(screenDx)<1e-5?fallback:Math.sign(screenDx);
}
export function stridePlan(distance,steps=3,su=.00216){
 if(distance<=0||!Number.isInteger(steps)||steps<1)throw new RangeError('walk requires a nonzero path and whole steps');
 return {cycles:steps/2,stride:distance/(steps*370*su)};
}
