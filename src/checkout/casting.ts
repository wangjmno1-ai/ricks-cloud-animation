import type {Outfit} from '../bridge/toon';
// Cast from what each role does in this story, then choose wardrobe.
export const casting = {
 shopper: {
  job: 'customer', story: 'Tries twice; impatient, then has to admit the label was there.',
  outfit: {jacket:'#b5634d',pants:'#4d5267',boots:'#322f42',hair:'#473246',skin:'#f0bf92',sash:'#e1a550',build:'adult',silhouette:'tall-quiff'},
 },
 attendant: {
  job: 'checkout attendant', story: 'Calmly spots the hidden label and demonstrates the fix.',
  outfit: {jacket:'#348f87',pants:'#50616a',boots:'#303643',hair:'#503243',skin:'#edbd91',build:'stout',silhouette:'round-curls',apron:'#e1c58c'},
 },
} satisfies Record<string,{job:string;story:string;outfit:Outfit}>;
export const guy=casting.shopper.outfit, clerk=casting.attendant.outfit;
