import * as T from 'three';

export function buildPalace(scene:T.Scene){
 const loader=new T.TextureLoader();
 function surface(file:string,color:string,metal:number,roughness:number){
  const map=loader.load('/palace/'+file+'.webp');map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshStandardMaterial({color,map,roughness,metalness:metal,side:T.DoubleSide});
 }
 const carved=surface('pillar','#f7eace',.22,.47),wall=surface('wall','#fff5d9',.16,.58),ceiling=surface('vault','#f3dfbe',.28,.5),marble=surface('marble','#f9f1dd',.22,.28);
 const bronze=new T.MeshStandardMaterial({color:'#775034',metalness:.62,roughness:.39});
 const brass=new T.MeshStandardMaterial({color:'#d9ac63',metalness:.66,roughness:.28});
 const ivory=new T.MeshStandardMaterial({color:'#d4bb93',metalness:.1,roughness:.62});
 const lamps=new T.MeshBasicMaterial({color:'#ffdf9c'}),glass=new T.MeshStandardMaterial({color:'#f7d299',metalness:.26,roughness:.18,emissive:'#b56c27',emissiveIntensity:.55});
 const roomColors=['#722e27','#304c4d','#39594b','#353c59','#75352e','#245057','#7a5233','#513241'];
 const velvets=roomColors.map(c=>new T.MeshStandardMaterial({color:c,roughness:.95}));
 const panels:T.Group[]=[],width=14.2,span=12.5;
 const block=new T.BoxGeometry(),flat=new T.PlaneGeometry(),shaft=new T.CylinderGeometry(.82,1,1,16),gem=new T.OctahedronGeometry(1),round=new T.SphereGeometry(1,12,8),hoop=new T.TorusGeometry(1,.055,6,26);
 function piece(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,w=1,h=1,d=1){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;p.add(o);return o;
 }
 function cub(p:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){return piece(p,block,m,x,y,z,w,h,d)}
 function horizontal(p:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,d:number,up=true){
  const o=piece(p,flat,m,x,y,z,w,d);o.rotation.x=up?-Math.PI/2:Math.PI/2;return o
 }
 function pier(p:T.Group,x:number,z:number,h:number){
  cub(p,bronze,x,.22,z,1.64,.44,1.64);cub(p,ivory,x,.56,z,1.39,.25,1.39);
  piece(p,shaft,carved,x,h/2+.35,z,.64,h-.65,.64);
  for(const y of [1.03,h-.6,h-.33])cub(p,brass,x,y,z,1.19,.12,1.19);
  cub(p,carved,x,h-.08,z,1.76,.45,1.55);
 }
 function arch(p:T.Group,x:number,z:number,r:number,spring:number,rise:number,depth:number,m:T.Material){
  const steps=24,pts:number[]=[],uv:number[]=[];
  function xy(i:number,out:number){const a=Math.PI*i/steps;return [x+(r+out)*Math.cos(a),spring+(rise+out)*Math.sin(a)]}
  function point(i:number,out:number,front:number){const [a,b]=xy(i,out);pts.push(a,b,z+front*depth);uv.push(i/steps,out/.48)}
  for(let i=0;i<steps;i++){
   for(const [j,t] of [[i,0],[i,.48],[i+1,.48],[i,0],[i+1,.48],[i+1,0]])point(j,t,1);
   for(const [j,f] of [[i,1],[i+1,1],[i+1,0],[i,1],[i+1,0],[i,0]])point(j,0,f)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();piece(p,geo,m,0,0,0);
 }
 function chandelier(p:T.Group,z:number,top:number,bottom:number){
  cub(p,brass,0,(bottom+top)/2,z,.065,top-bottom,.065);
  for(let k=0;k<2;k++){const r=1.05-.38*k,y=bottom-.45*k;const band=piece(p,hoop,brass,0,y,z,r,r,r);band.rotation.x=Math.PI/2;
   for(let n=0;n<8;n++){const a=n*Math.PI/4,x=r*Math.cos(a),d=z+r*Math.sin(a);
    piece(p,gem,glass,x,y-.29,d,.1,.31,.1);piece(p,round,lamps,x,y+.22,d,.085,.17,.085);
   }
  }
  piece(p,gem,glass,0,bottom-.74,z,.24,.46,.24)
 }
 function screen(p:T.Group,x:number,y:number,z:number,s:number){
  const lamp=piece(p,round,lamps,x-.34*s,y,z,.26,.48,.26);lamp.castShadow=false;
  cub(p,bronze,x-.31*s,y-.52,z,.61,.16,.61);piece(p,gem,brass,x-.31*s,y+.55,z,.31,.21,.31);
 }
 // Every bay has its own floor, two walls and continuous roof. The end caps close the axis.
 for(let i=0;i<19;i++){
  const z=37.5-i*span,p=new T.Group();p.position.z=z;scene.add(p);panels.push(p);
  const room=Math.min(7,Math.max(0,Math.round(-z/25))),spring=i<=3?9.1:7.15,vault=i<=3?15.7:11.5;
  // The shell is tiled for close detail and to keep it inside the software renderer's near clipping range.
  for(let column=0;column<6;column++)for(let row=0;row<2;row++){
   const x=(column-2.5)*width/3,d=(row-.5)*span/2;
   horizontal(p,marble,x,.036,d,width/3+.015,span/2+.015);
   horizontal(p,ceiling,x,vault,d,width/3+.02,span/2+.02,false);
  }
  horizontal(p,velvets[room],0,.048,0,3.65,span+.02);
  for(const x of [-1.8,-1.66,1.66,1.8])horizontal(p,brass,x,.052,0,.045,span+.02);
  // A repeating lozenge is woven into the carpet.
  for(const d of [-4,0,4]){const o=horizontal(p,brass,0,.055,d,.24,.24);o.rotateZ(Math.PI/4)}
  for(const s of [-1,1]){
   for(let j=0;j<2;j++){
    const d=(j-.5)*span/2;const face=piece(p,flat,wall,s*width,vault*.5,d,span/2+.02,vault+.04);face.rotation.y=-s*Math.PI/2;
    cub(p,carved,s*(width-.19),.74,d,.42,1.46,span/2+.03);
    for(const y of [1.49,spring+.4,vault-.3])cub(p,brass,s*(width-.23),y,d,.48,.16,span/2+.04)
   }
   pier(p,s*11.6,span/2-.55,spring);screen(p,s*11.6,4.1,span/2-.55,s);
   for(const x of [s*5.6,s*11.65])cub(p,carved,x,vault-.17,0,.42,.4,span+.03);
   // Upper clerestory and sloping cornice connect the painted vault to the colonnade.
   const cornice=cub(p,carved,s*12.85,vault-1.05,0,3.25,.28,span+.05);cornice.rotation.z=s*.48;
  }
  arch(p,0,span/2-.7,11.58,spring,vault-spring-.57,.36,carved);
  if(i%2===0)chandelier(p,-2,vault-.12,spring+1.0);
  if(i===0||i===18){const end=piece(p,flat,wall,0,vault/2,i===0?span/2:-span/2,width*2+.1,vault+.2);if(i===0)end.rotation.y=Math.PI}
  // Stepped bulkhead over the entrance and below the change in ceiling heights.
  if(i===3){cub(p,carved,0,13.6,-span/2,width*2,4.5,.45)}
 }
 // Door-height side screens solidly attach the arrival gate to the surrounding walls.
 const entrance=new T.Group();scene.add(entrance);
 for(const s of [-1,1]){for(let j=0;j<2;j++){
  const x=s*(8.2+j*3.95);piece(entrance,flat,wall,x,5.45,-1,4.05,10.9);
  cub(entrance,brass,x,10.94,-1,4.05,.21,1)
 }piece(entrance,flat,ceiling,s*9.4,13,-1.1,9.6,4.1)}
 cub(entrance,carved,0,15.04,-1,width*2,1.4,.55);
 // Portal screens separate the destination chambers while keeping the central passage continuous.
 for(let index=1;index<7;index++){
  const p=new T.Group();p.position.z=-12.5-(index-1)*25;scene.add(p);panels.push(p);
  const opening=index===3?6.2:4.8,spring=4.3,rise=3.5,roof=11.5;
  for(const s of [-1,1]){
   const widthSide=width-opening;
   cub(p,wall,s*(opening+widthSide/2),roof/2,0,widthSide,roof,.46);
   pier(p,s*opening,0,spring);screen(p,s*(opening+1.5),3.3,.38,s)
  }
  arch(p,0,.25,opening,spring,rise,.35,carved);
  // Fill the spandrels to the roof. The curved opening is geometry visitors physically pass through.
  const shape=new T.Shape();shape.moveTo(-opening,roof);shape.lineTo(-opening,spring);
  for(let k=0;k<=32;k++){const a=Math.PI-k*Math.PI/32;shape.lineTo(opening*Math.cos(a),spring+rise*Math.sin(a))}
  shape.lineTo(opening,roof);shape.closePath();
  const geo=new T.ShapeGeometry(shape);const pos=geo.getAttribute('position'),uv=geo.getAttribute('uv');
  for(let k=0;k<pos.count;k++)uv.setXY(k,.5+pos.getX(k)/(opening*2),(pos.getY(k)-spring)/(roof-spring));
  piece(p,geo,carved,0,0,0);cub(p,brass,0,roof-.15,.28,width*2,.2,.25)
 }
 // Audience benches and a raised ceremonial seat give the final room a distinct purpose and scale.
 const throne=new T.Group();throne.position.z=-180;scene.add(throne);panels.push(throne);
 for(let n=0;n<3;n++)cub(throne,n===2?marble:carved,0,.13+n*.25,0,9-n*.9,.26,6-n*.7);
 cub(throne,carved,0,1.15,-.5,2.8,.8,1.9);cub(throne,velvets[0],0,1.66,-.44,2.6,.3,1.68);
 cub(throne,carved,0,2.87,-1.26,3.05,3.55,.36);cub(throne,velvets[0],0,2.92,-1.04,2.38,3.03,.14);
 for(const s of [-1,1]){cub(throne,brass,s*1.38,2.1,-.45,.27,.35,1.86);piece(throne,round,brass,s*1.38,2.32,.47,.22,.22,.22)}
 for(const s of [-1,1])for(let j=0;j<3;j++){cub(throne,carved,s*8,.45,3+j*3,3.5,.82,1.05);cub(throne,velvets[7],s*8,.96,3+j*3,3.55,.22,1.1)}
 const glow=new T.PointLight('#ffe5af',74,24,2),bounce=new T.PointLight('#ecae67',45,19,2);scene.add(glow,bounce);
 function update(z:number,low:boolean){
  for(const p of panels)p.visible=Math.abs(p.position.z-z)<(low?40:57);
  entrance.visible=z>-56;glow.position.set(3.4,6.3,z-5);bounce.position.set(-7.8,4.1,z-14)
 }
 return {update,carved,marble,wall};
}
