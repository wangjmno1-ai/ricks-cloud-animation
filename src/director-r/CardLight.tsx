import React,{useMemo} from 'react';
import * as T from 'three';
const vertex=`
varying vec2 vCardUv;
varying vec3 vWorld;
void main() {
 vCardUv=uv;
 vec4 w=modelMatrix*vec4(position,1.0);
 vWorld=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
}`;
const fragment=`
uniform sampler2D drawing;
uniform vec3 keyColor;
uniform vec3 fillColor;
uniform vec3 keyWorld;
uniform vec3 fillWorld;
uniform float taskOn;
uniform float windowOn;
varying vec2 vCardUv;
varying vec3 vWorld;
float energy(vec3 q,vec3 n,float decay) {
 return (0.28+0.72*max(0.0,dot(normalize(q),n)))/(1.0+dot(q,q)*decay);
}
void main() {
 vec4 p=texture2D(drawing,vCardUv);
 if(p.a<0.32)discard;
 // Painted normals turn inward at the cheek/sleeve; this is still a card, not new face geometry.
 vec3 n=normalize(vec3((vCardUv.x-0.52)*2.3,(vCardUv.y-0.51)*0.49,0.52));
 float a=energy(keyWorld-vWorld,n,.24)*taskOn;
 float b=energy(fillWorld-vWorld,n,.15)*windowOn;
 float hi=max(p.r,max(p.g,p.b));float lo=min(p.r,min(p.g,p.b));
 float face=smoothstep(.57,.92,hi)*(1.0-smoothstep(.028,.24,hi-lo));
 float ink=1.0-smoothstep(.015,.105,hi);
 vec3 neutral=p.rgb*(.84+.16*a+.08*b);
 neutral+=0.044*(keyColor*a+fillColor*b);
 // Use local light angles and distances on the clothes, not a uniform tint over the card.
 vec3 cloth=p.rgb*(.67+.53*a+.27*b)+.24*(keyColor*a+fillColor*b)*smoothstep(.01,.33,hi);
 vec3 shaded=mix(cloth,neutral,face);
 gl_FragColor=vec4(mix(shaded,p.rgb,ink*.88),p.a);
 #include <colorspace_fragment>
}`;
export function LitCardMaterial({map,light}:any){
 const u=useMemo(()=>({drawing:{value:map},keyColor:{value:new T.Color()},fillColor:{value:new T.Color()},keyWorld:{value:new T.Vector3()},fillWorld:{value:new T.Vector3()},taskOn:{value:0},windowOn:{value:0}}),[map]);
 u.keyColor.value.set(light.keyColor);u.fillColor.value.set(light.fillColor);
 u.keyWorld.value.fromArray(light.keyWorld);u.fillWorld.value.fromArray(light.fillWorld);
 u.taskOn.value=light.key;u.windowOn.value=light.fill;
 return <shaderMaterial uniforms={u} vertexShader={vertex} fragmentShader={fragment} side={T.DoubleSide} toneMapped={false}/>;
}
