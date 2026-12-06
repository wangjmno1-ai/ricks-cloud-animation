import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function importedStore(input:T.Group){
 const complete=input.getObjectByName('01_Completed_Store');
 if(!complete)throw new Error('Missing assembled store in free GLB');
 input.updateMatrixWorld(true);
 // Source GLB scanner volume: x 16.72..19.29, y 3.94..4.20,
 // z -17.98..-15.68. Orient the long counter across the existing gesture rig.
 const pivot=new T.Vector3(18.0,.42,-16.83), scale=.269;
 const pivotOut=new T.Vector3(pivot.z, pivot.y,-pivot.x); // +90; invert X/Z below for -90
 const root=new T.Group();root.rotation.y=-Math.PI/2;root.scale.setScalar(scale);
 pivotOut.set(-pivot.z,pivot.y,pivot.x).multiplyScalar(scale);
 root.position.set(.38-pivotOut.x,-pivotOut.y,.21-pivotOut.z);
 const groups=new Map<string,{material:T.Material;geos:T.BufferGeometry[]}>();
 let scanner:T.Mesh|undefined;
 complete.traverse(o=>{
  if(!(o instanceof T.Mesh))return;
  // Batch opaque surfaces without moving, replacing, or building any store objects.
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld), m=o.material as T.MeshStandardMaterial;
  if(o.name.includes('Barcode_Scanner_01_Transparent')){
   const glass=m.clone();scanner=new T.Mesh(g,glass);root.add(scanner);return;
  }
  if(m.transparent||Array.isArray(m)||o.geometry.morphAttributes.position){root.add(new T.Mesh(g,m));return;}
  const center=new T.Box3().setFromBufferAttribute(g.attributes.position as T.BufferAttribute).getCenter(new T.Vector3());
  const key=[m.uuid,Math.floor(center.x/12),Math.floor(center.z/12),...Object.keys(g.attributes).sort(),g.index?'i':'u'].join(':');
  if(!groups.has(key))groups.set(key,{material:m,geos:[]});
  groups.get(key)!.geos.push(g);
 });
 for(const {material,geos} of groups.values()){
  const merged=mergeGeometries(geos,false);
  if(merged)root.add(new T.Mesh(merged,material));
  else for(const g of geos)root.add(new T.Mesh(g,material));
 }
 if(!scanner)throw new Error('Missing scanner glass in assembled store');
 return {root,scanner};
}
