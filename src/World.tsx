import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {AdaptiveDpr} from '@react-three/drei/core/AdaptiveDpr.js';
import * as T from 'three';
import {Raster} from './raster';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {realm,type Controls,type Exhibit} from './realm';
type Props={ctrl:React.RefObject<Controls>,onPick:(e:Exhibit)=>void};
type Realm=ReturnType<typeof realm>;
function pick(w:Realm,el:Element,e:PointerEvent,fn:Props['onPick']){
 const b=el.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),w.camera);
 const visible=w.objects.filter(o=>{let p:T.Object3D|null=o;while(p){if(!p.visible)return false;p=p.parent}return true});
 const hit=ray.intersectObjects(visible,false)[0];if(hit)fn(hit.object.userData.exhibit);
}
function highlighting(w:Realm,el:HTMLElement){
 let highlighted:T.Mesh|null=null;const original=new T.Color(),ray=new T.Raycaster();
 const restore=()=>{if(highlighted){(highlighted.material as T.MeshStandardMaterial).emissive.copy(original);highlighted=null}el.style.cursor='default'};
 const move=(e:PointerEvent)=>{restore();const rect=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),w.camera);const hit=ray.intersectObjects(w.objects,false).find(h=>{let p:T.Object3D|null=h.object;while(p){if(!p.visible)return false;p=p.parent}return true});
 if(hit&&hit.object instanceof T.Mesh){const o=hit.object;if(!o.userData.highlightMaterial){o.material=o.material.clone();o.userData.highlightMaterial=true}if(o.material.emissive){original.copy(o.material.emissive);o.material.emissive.set('#816139');highlighted=o;el.style.cursor='pointer'}}};
 el.addEventListener('pointermove',move);el.addEventListener('pointerleave',restore);return()=>{restore();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',restore)}
}
function LiveScene({w,ctrl,onPick}:{w:Realm}&Props){
 const {gl,set}=useThree();const slow=useRef(0);
 const optics=useMemo(()=>{const composer=new EffectComposer(gl);const lens=new BokehPass(w.scene,w.camera,{focus:24,aperture:.0001,maxblur:.002});composer.addPass(new RenderPass(w.scene,w.camera));composer.addPass(lens);composer.addPass(new OutputPass());return {composer,lens,width:0,height:0}},[gl,w]);
 useEffect(()=>{const off=highlighting(w,gl.domElement);return()=>{off();optics.lens.dispose();optics.composer.dispose()}},[gl,w,optics]);
 useFrame((state)=>{const enabled=ctrl.current.focus!==null&&!ctrl.current.low&&slow.current<18;
 if(!enabled){gl.render(w.scene,w.camera);return}if(optics.width!==state.size.width||optics.height!==state.size.height){optics.width=state.size.width;optics.height=state.size.height;optics.composer.setSize(optics.width,optics.height)}(optics.lens.uniforms as {focus:{value:number}}).focus.value=3.8;optics.composer.render()},1);
 useEffect(()=>{set({camera:w.camera});const generator=new T.PMREMGenerator(gl);const room=new RoomEnvironment();const reflection=generator.fromScene(room,.035);w.scene.environment=reflection.texture;w.scene.environmentIntensity=.72;room.dispose();generator.dispose();const fn=(e:PointerEvent)=>pick(w,gl.domElement,e,onPick);gl.domElement.addEventListener('pointerup',fn);return()=>{gl.domElement.removeEventListener('pointerup',fn);reflection.dispose()}},[gl,w,onPick,set]);
 useFrame((state,dt)=>{const c=ctrl.current;w.update(c,state.clock.elapsedTime,state.size.width/state.size.height);slow.current=dt>.048?Math.min(60,slow.current+1):Math.max(0,slow.current-.2);const target=c.low||slow.current>22?.85:Math.min(devicePixelRatio,1.65);if(Math.abs(gl.getPixelRatio()-target)>.15)state.setDpr(target);gl.shadowMap.enabled=!c.low});
 return <><primitive object={w.scene}/><AdaptiveDpr/></>
}
function SoftwareScene({w,ctrl,onPick}:{w:Realm}&Props){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{const node=host.current!;const renderer=new Raster();node.append(renderer.canvas);const unhighlight=highlighting(w,node);
 let frame=0,last=0,stamp='',settle=0;
 const draw=(now:number)=>{frame=requestAnimationFrame(draw);if(now-last<45)return;const c=ctrl.current;const signature=[c.progress.toFixed(3),c.door.toFixed(2),c.lookX.toFixed(2),c.lookY.toFixed(2),c.focus,c.low,node.clientWidth,node.clientHeight].join('|');if(signature!==stamp)settle=6;else if(settle>0)settle--;else if(now-last<(c.focus===null?900:80))return;stamp=signature;last=now;
 const width=node.clientWidth,height=node.clientHeight,scale=Math.min(1,(c.low?460:800)/width,.95*950/height);
 w.update(c,now/1000,width/height);renderer.render(w.scene,w.camera,Math.round(width*scale),Math.round(height*scale));
 };frame=requestAnimationFrame(draw);const fn=(e:PointerEvent)=>pick(w,node,e,onPick);node.addEventListener('pointerup',fn);return()=>{cancelAnimationFrame(frame);node.removeEventListener('pointerup',fn);unhighlight();node.replaceChildren()}},[w,ctrl,onPick]);return <div className="software" ref={host}/>
}
export default function World(props:Props){
 const w=useMemo(realm,[]);const [gpu,setGpu]=useState(()=>{try{const el=document.createElement('canvas');const context=el.getContext('webgl2');context?.getExtension('WEBGL_lose_context')?.loseContext();return !!context}catch{return false}});
 useEffect(()=>()=>{w.scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();if(!Array.isArray(o.material))o.material.dispose()}})},[w]);
 return <div className="world" aria-label="Interactive three-dimensional cinema">{gpu?<Canvas shadows gl={{alpha:true,antialias:true,powerPreference:'high-performance'}} onCreated={({gl})=>{gl.setClearAlpha(0);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.3;gl.domElement.addEventListener('webglcontextlost',()=>setGpu(false),{once:true})}}><LiveScene {...props} w={w}/></Canvas>:<SoftwareScene {...props} w={w}/>}</div>
}
