import * as T from 'three';
import {buildCinema} from './cinema';
import {createCompanion} from './companion';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {skills,projects,achievements,research,timeline} from './data';
export const stops=[0,1,2,3,4,5,6,7];
export type Exhibit={kind:string,index:number,label:string};
export type Controls={progress:number,door:number,lookX:number,lookY:number,focus:number|null,low:boolean,reduced:boolean};
export const chapterAt=(n:number)=>Math.max(0,Math.min(7,Math.round(n)));
export function realm(){
 const scene=new T.Scene();scene.fog=new T.FogExp2('#554434',.014);
 const camera=new T.PerspectiveCamera(48,1,.1,380);
 const roots:T.Group[]=[],objects:T.Object3D[]=[],doors:T.Group[]=[],floaters:T.Object3D[]=[],projectDoors:T.Group[]=[],projectCenters:T.Vector3[]=[];
 let group:T.Object3D=scene,seed=741;const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const surface=document.createElement('canvas');surface.width=surface.height=128;const ct=surface.getContext('2d')!;
 ct.fillStyle='#a6a6a6';ct.fillRect(0,0,128,128);for(let i=0;i<12500;i++){ct.fillStyle=rand()>.5?'#c3c3c3':'#858585';ct.globalAlpha=.18;ct.fillRect(rand()*128,rand()*128,2,1)}ct.globalAlpha=.22;for(let i=0;i<8;i++){ct.beginPath();ct.moveTo(rand()*128,0);ct.bezierCurveTo(32,32,70,70,rand()*128,128);ct.strokeStyle='#646464';ct.stroke()}
 const tex=new T.CanvasTexture(surface);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,3);tex.colorSpace=T.SRGBColorSpace;
 function mat(c:string,metal=.25,roughness=.48){return new T.MeshStandardMaterial({color:c,metalness:metal,roughness})}
 const stone=mat('#303941',.35),slate=mat('#505357',.38),gold=mat('#cc9b50',.61,.32),edge=mat('#f4ce82',.45,.28),silver=mat('#c4cccd',.65),coal=mat('#252a2b'),teal=mat('#71cde2'),floor=mat('#606063',.4,.35);
 stone.bumpMap=tex;stone.bumpScale=.09;floor.bumpMap=tex;floor.bumpScale=.04;
 teal.emissive.set('#338596');teal.emissiveIntensity=.85;
 const boxGeo=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,12),orb=new T.OctahedronGeometry(1),ring=new T.TorusGeometry(1,.048,5,42);
 const mesh=(geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,w=1,h=1,d=1,parent=group)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,m=stone,p=group)=>mesh(boxGeo,m,x,y,z,w,h,d,p);
 const cylinder=(x:number,y:number,z:number,r:number,h:number,m=stone,p=group)=>mesh(cyl,m,x,y,z,r,h,r,p);
 const circle=(x:number,y:number,z:number,r:number,m=gold,p=group)=>mesh(ring,m,x,y,z,r,r,r,p);
 const crystal=(x:number,y:number,z:number,r:number,m=teal,p=group)=>mesh(orb,m,x,y,z,r,r*1.6,r,p);
 function beam(a:T.Vector3,b:T.Vector3,width:number,m:T.Material,p=group){const delta=b.clone().sub(a),mid=a.clone().add(b).multiplyScalar(.5);const o=mesh(boxGeo,m,mid.x,mid.y,mid.z,width,delta.length(),width,p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o}
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
 function textFace(label:string,x:number,y:number,z:number,width:number,height:number,color='#edce8f',parent=group){
  const c=document.createElement('canvas');c.width=1024;c.height=150;const ctx=c.getContext('2d')!;ctx.font='64px Georgia';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,512,75,990);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide});return mesh(new T.PlaneGeometry(1,1),m,x,y,z,width,height,1,parent)
 }
 function tag(o:T.Object3D,kind:string,index:number,label:string){o.userData.exhibit={kind,index,label};objects.push(o)}
 function pillar(x:number,z:number,h:number,r=.8){
  box(x,.34,z,r*3,.68,r*3,slate);box(x,.76,z,r*2.65,.18,r*2.65,gold);cylinder(x,h*.5+.52,z,r,h,stone);
  for(const f of [.09,.77,.94])cylinder(x,h*f+.6,z,r*1.18,.17,gold);box(x,h+.7,z,r*2.6,.48,r*2.6,slate);
 }
 const light=new T.DirectionalLight('#ffe4b0',3.45);light.position.set(-20,34,23);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-24,right:24,top:24,bottom:-24,far:110});light.shadow.bias=-.001;scene.add(light,light.target,new T.HemisphereLight('#eaf2fe','#8c7864',2.45));
 const cinema=buildCinema(scene);doors.push(...cinema.doors);
 for(let i=0;i<8;i++){const r=new T.Group();r.position.z=-i*25;scene.add(r);roots.push(r)}
 // Hall of origin and its timeline.
 group=roots[1];
 box(-3,4,-4,4.5,6,.35,gold);box(-3,4,-3.77,4.2,5.7,.16,coal);textFace('VAJRA P',-3,4,-3.64,3.9,1);
 new T.TextureLoader().load('/profile.webp',t=>{t.colorSpace=T.SRGBColorSpace;mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t}),-3,4.25,-3.6,3.85,4.5,1,roots[1])},undefined,()=>{});
 timeline.forEach((t,i)=>{const o=box(4.5,2.2,5-i*3,1.15,2.9,.4,slate);tag(o,'timeline',i,t[1]);textFace(t[0],4.5,2.8,5.24-i*3,1.1,.45)});
 group=roots[2];
 skills.forEach((sk,i)=>{const a=i/(skills.length-1)*Math.PI,x=5.8*Math.cos(a),z=2-6*Math.sin(a);cylinder(x,.56,z,.8,1.1,slate);const o=i%3===0?circle(x,2.1,z,.64,teal):crystal(x,2.1,z,.55,i%2?gold:teal);tag(o,'skill',i,sk[1]);floaters.push(o)});
 group=roots[3];
 projects.forEach((p,i)=>{const s=i%2?1:-1,x=s*(8+(i%3)*.6),z=7-Math.floor(i/2)*6,h=[4.6,6,5.8,4.3,5.4,3.9][i];
  box(x,.22,z,5,.45,4.8,slate);box(x,h/2,z-1.85,4,h,.5,stone);for(const side of [-1,1])box(x+side*2,h/2,z,.4,h,4,slate);
  box(x,h,z,4.8,.48,4.6,i%2?silver:gold);const door=box(x,1.6,z+1.98,3.55,3.2,.22,coal);projectDoors.push(new T.Group());projectDoors[i].add(door);group.add(projectDoors[i]);tag(door,'project',i,p.name);
  const affiche=mesh(new T.PlaneGeometry(1,1),cinema.posters[i],x,1.65,z+2.11,2,2.8);projectDoors[i].add(affiche);tag(affiche,'project',i,p.name);
  box(x,1.85,z-1.51,3.35,1.95,.08,coal);
  if(p.image){new T.TextureLoader().load(p.image,texture=>{texture.colorSpace=T.SRGBColorSpace;mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture}),x,1.85,z-1.44,3.16,1.78,1,roots[3])})}
  else {mesh(new T.PlaneGeometry(1,1),cinema.posters[i],x,1.9,z-1.44,1.4,1.85)}
  textFace(p.name,x,h-.5,z+2.12,3.85,.70);
  projectCenters.push(v(x,1.9,-75+z+.55));
 });
 group=roots[4];
 achievements.forEach((a,i)=>{const x=(i%2?1:-1)*4.35,z=6-Math.floor(i/2)*4;cylinder(x,.59,z,.95,1.18,slate);const o=crystal(x,1.95,z,.56,gold);tag(o,'achievement',i,a[0]);const glass=new T.MeshPhysicalMaterial({color:'#9fced0',transparent:true,opacity:.13,depthWrite:false});box(x,2,z,1.85,2,1.65,glass)});
 group=roots[5];for(let i=0;i<3;i++){const o=circle(-2.5,4,-2,2.6-i*.39,i%2?silver:teal);o.rotation.y=i*.67;floaters.push(o)};research.forEach((r,i)=>{const a=i*.8,x=4*Math.cos(a),z=-3+4*Math.sin(a);const o=crystal(x,2.1,z,.38,teal);tag(o,'research',i,r);floaters.push(o)});
 group=roots[6];box(0,3.4,-6,12,5.5,.46,coal);textFace('COMING SOON',0,3.7,-5.73,9,1.2);textFace('Generative AI  /  Research  /  Innovation',0,2.6,-5.72,8,.68);
 group=scene;
 const pos=new Float32Array(200*3);for(let i=0;i<200;i++){pos[i*3]=(rand()-.5)*27;pos[i*3+1]=rand()*12;pos[i*3+2]=27-rand()*214}
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));const dust=new T.Points(pg,new T.PointsMaterial({size:.055,color:'#ffe3a6',transparent:true,opacity:.7}));scene.add(dust);
 const curve=new T.CatmullRomCurve3([v(0,1.65,22),v(0,1.72,-15),v(.1,1.75,-40),v(0,1.9,-64),v(0,1.75,-89),v(.2,1.75,-115),v(0,1.9,-139),v(0,1.75,-165)],false,'catmullrom',.36);
 const companion=createCompanion(scene);tag(companion.figure,'host',0,'Speak to Vajra');
 const dest=new T.Vector3(),look=new T.Vector3();let visit=0,lastFocus:number|null=null;
 function update(ctrl:Controls,t:number,aspect:number){
  const p=ctrl.progress,at=curve.getPoint(p/7);camera.aspect=aspect;camera.fov=aspect<.8?62:48;camera.updateProjectionMatrix();
  const start=Math.max(0,1-p*2.2);const offset=aspect<.8?0:-5.7;
  dest.copy(at);look.set(at.x+offset*start,at.y+1.5*start-.15,at.z-24);
  if(ctrl.focus!==null){lastFocus=ctrl.focus;visit=Math.min(1,visit+(ctrl.reduced?1:.12))}else visit=Math.max(0,visit-(ctrl.reduced?1:.065));
  if(lastFocus!==null&&visit>0){const center=projectCenters[lastFocus];dest.lerp(center,visit);look.lerp(v(center.x,2,center.z-4),visit)}
  camera.position.copy(dest);companion.update(camera,dest,look,aspect,t,p,visit,ctrl.reduced);look.x+=ctrl.lookX*.9;look.y+=ctrl.lookY*.45;camera.lookAt(look);
  doors.forEach((d,i)=>d.rotation.y=(i===0?-1:1)*ctrl.door*1.45);
  projectDoors.forEach((d,i)=>d.position.y=i===lastFocus?visit*3.55:0);
  roots.forEach((r,i)=>r.visible=Math.abs(i-p)<(ctrl.low?1.4:2.4));floaters.forEach((o,i)=>{if(!ctrl.reduced)o.rotation.y=t*.27+i*.4});
  dust.visible=!ctrl.low;dust.position.y=ctrl.reduced?0:Math.sin(t*.3)*.24;
  cinema.update(dest.z,ctrl.low);light.position.set(at.x-8,8.8,at.z+5);light.target.position.set(at.x,0,at.z-12);
 }
 return {scene,camera,update,objects};
}
