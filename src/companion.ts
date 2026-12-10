import * as T from 'three';

const poses=['welcome','glance','profile','turn','left','pass-left','right','pass-right'];
/** A photographic, directional character in world space. Gait follows travelled metres. */
export function createCompanion(scene:T.Scene){
 const group=new T.Group();group.name='Vajra · walking guide';scene.add(group);
 const material=new T.MeshBasicMaterial({transparent:true,alphaTest:.16,side:T.DoubleSide,toneMapped:false});
 const height=2.08;
 const figure=new T.Mesh(new T.PlaneGeometry(height*.64,height),material);
 figure.position.y=height/2;figure.visible=false;figure.name='Vajra';group.add(figure);
 const loader=new T.TextureLoader();
 const frames=poses.map((name,i)=>loader.load('/guide/'+name+'.webp',texture=>{
  texture.colorSpace=T.SRGBColorSpace;
  if(i===0&&!material.map){material.map=texture;material.needsUpdate=true;figure.visible=true}
 }));
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=96;
 const ctx=shadowCanvas.getContext('2d')!,gradient=ctx.createRadialGradient(48,48,0,48,48,47);
 gradient.addColorStop(0,'rgba(9,8,10,.64)');gradient.addColorStop(.5,'rgba(14,12,13,.37)');gradient.addColorStop(1,'rgba(14,12,13,0)');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.15,.65),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.032;group.add(shadow);
 const forward=new T.Vector3(),right=new T.Vector3(),previous=new T.Vector3(),next=new T.Vector3();
 let previousTime=-1,lastMoving=-10,distance=0,turn=0,frameIndex=-1;
 function update(camera:T.Camera,position:T.Vector3,look:T.Vector3,aspect:number,time:number,progress:number,visiting:number,reduced:boolean){
  const first=previousTime<0,dt=first?0:Math.min(.18,Math.max(0,time-previousTime));previousTime=time;
  forward.subVectors(look,position);forward.y=0;forward.normalize();right.set(-forward.z,0,forward.x);
  const arrival=1-Math.min(1,progress*2);
  const ahead=(aspect<.8?5.9:6.5)+arrival*2.7-visiting*2.4;
  const side=(aspect<.8?.67:1.45)*(1-visiting)+visiting*.76;
  next.copy(position).addScaledVector(forward,ahead).addScaledVector(right,side);next.y=.03;
  const travelled=first?0:position.distanceTo(previous);previous.copy(position);
  if(travelled>.0009){distance+=travelled;lastMoving=time}
  const moving=time-lastMoving<.22,goal=moving?1:0;
  turn=reduced?goal:T.MathUtils.damp(turn,goal,12,dt);
  let pose=0;
  if(turn>.85)pose=reduced?3:4+(Math.floor(distance/.33)%4);
  else if(turn>.62)pose=3;else if(turn>.37)pose=2;else if(turn>.12)pose=1;
  if(frames[pose].image&&pose!==frameIndex){material.map=frames[pose];material.needsUpdate=true;figure.visible=true;frameIndex=pose}
  group.position.copy(next);group.rotation.y=Math.atan2(camera.position.x-next.x,camera.position.z-next.z);
  figure.position.y=height/2+(moving&&!reduced?.013*Math.abs(Math.sin(distance*Math.PI/.66)):0);
 }
 return {figure,update};
}
