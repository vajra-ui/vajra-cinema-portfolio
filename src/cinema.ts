import * as T from 'three';

export function buildCinema(scene:T.Scene){
 const loader=new T.TextureLoader();
 const image=(file:string)=>{const t=loader.load('/cinema/'+file+'.webp');t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const fabric=new T.MeshStandardMaterial({map:image('curtain'),roughness:.95});
 const panel=new T.MeshStandardMaterial({map:image('panel'),roughness:.58});
 const carpet=new T.MeshStandardMaterial({map:image('carpet'),roughness:1});
 const floor=new T.MeshStandardMaterial({map:image('floor'),roughness:.24,metalness:.2});
 const bronze=new T.MeshStandardMaterial({color:'#b49768',metalness:.58,roughness:.34});
 const black=new T.MeshStandardMaterial({color:'#22252a',roughness:.78}),wine=new T.MeshStandardMaterial({color:'#892736',roughness:.87});
 const bulb=new T.MeshBasicMaterial({color:'#ffe5ab'}),strip=new T.MeshBasicMaterial({color:'#edba80'});
 const posters=Array.from({length:6},(_,i)=>new T.MeshBasicMaterial({map:image('poster-'+i),toneMapped:false}));
 const unit=new T.BoxGeometry(),plane=new T.PlaneGeometry(),sphere=new T.SphereGeometry(1,10,8);
 const parts:T.Group[]=[];const structure=new T.Group();scene.add(structure);
 function mesh(parent:T.Object3D,geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,w:number,h:number,d=1){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;parent.add(o);return o
 }
 const box=(p:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(p,unit,m,x,y,z,w,h,d);
 function sign(p:T.Object3D,text:string,x:number,y:number,z:number,w:number,h:number,bg='#f6e4b9',fg='#201d21',font='bold 70px sans-serif'){
  const c=document.createElement('canvas');c.width=1024;c.height=180;const ct=c.getContext('2d')!;ct.fillStyle=bg;ct.fillRect(0,0,1024,180);ct.fillStyle=fg;ct.font=font;ct.textAlign='center';ct.textBaseline='middle';ct.fillText(text,512,94,980);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t,toneMapped:false});return mesh(p,plane,m,x,y,z,w,h)
 }
 function poster(p:T.Group,i:number,x:number,y:number,z:number,w:number,h:number,yaw=0){
  const posterGroup=new T.Group();posterGroup.position.set(x,y,z);posterGroup.rotation.y=yaw;p.add(posterGroup);
  box(posterGroup,bronze,0,0,0,w+.22,h+.22,.18);return mesh(posterGroup,plane,posters[i],0,0,.103,w,h)
 }
 function seat(p:T.Group,x:number,z:number,lift=0){box(p,black,x,.25+lift,z,.4,.44,.48);box(p,wine,x,.65+lift,z,1.04,.27,.87);
  const back=box(p,wine,x,1.12+lift,z+.43,1.06,.93,.23);back.rotation.x=.10;for(const side of [-1,1])box(p,black,x+side*.55,.83+lift,z,.13,.16,.8)}
 function room(z:number){const p=new T.Group();p.position.z=z;structure.add(p);parts.push(p);return p}
 const width=13,h=9.7,len=12.5;
 for(let i=0;i<19;i++){
  const p=room(37.5-i*len),lobby=i<=3;
  for(let j=0;j<4;j++){const x=(j-1.5)*width/2;box(p,lobby?floor:carpet,x,-.12,0,width/2+.01,.24,len+.01);box(p,black,x,h,0,width/2+.01,.26,len+.02)}
  for(const side of [-1,1]){
   box(p,panel,side*width,h/2,0,.38,h,len+.04);
   box(p,black,side*(width-.25),1.0,0,.28,2,len+.02);
   for(const y of [.34,2.03,7.7])box(p,y===7.7?strip:bronze,side*(width-.44),y,0,.075,.065,len+.01);
   box(p,black,side*6.3,h-.34,0,2.6,.55,len+.01);box(p,strip,side*5.1,h-.65,0,.08,.065,len+.01);
   if(i%2===0)poster(p,(i+(side>0?1:0))%6,side*(width-.64),4.6,0,3.7,5.35,side>0?-Math.PI/2:Math.PI/2);
   if(!lobby){for(let r=0;r<3;r++){const level=r*.14;box(p,black,side*7.5,level/2,4-r*3.6,5.7,level+.12,2.8);for(let k=0;k<4;k++)seat(p,side*(5.4+k*1.23),4-r*3.6,level)}}
  }
  if(lobby){box(p,carpet,0,.035,0,4.15,.035,len+.02);for(const side of [-1,1])box(p,bronze,side*2.1,.05,0,.045,.025,len+.02)}
  if(i===0||i===18)box(p,fabric,0,h/2,i===0?len/2:-len/2,width*2,h,.5);
 }
 const lobby=room(1);
 // A lamp-studded cinema marquee above the hinged entrance doors.
 box(lobby,black,0,6.35,0,16.6,3.9,.85);
 sign(lobby,'V A J R A   C I N E M A',0,7.18,.45,15.45,1.55,'#871d2b','#fff2d6');
 sign(lobby,'NOW SHOWING   /   THE JOURNEY BEYOND',0,5.65,.46,15.45,1.03);
 for(let n=0;n<33;n++)for(const y of [4.54,8.17])mesh(lobby,sphere,bulb,-7.95+n*.497,y,.51,.115,.115,.085);
 for(const side of [-1,1]){
  box(lobby,fabric,side*8.55,4.6,-.72,8.6,9.2,.56);
  poster(lobby,side<0?0:3,side*8.2,4.3,-.3,3.1,4.65);
  // Brass stanchions and velvet queue ropes.
  for(let j=0;j<4;j++){const x=side*3.35,z=5+j*3;box(lobby,bronze,x,.76,z,.105,1.48,.105);box(lobby,bronze,x,.12,z,.56,.14,.56);mesh(lobby,sphere,bulb,x,1.56,z,.12,.12,.12);if(j<3)box(lobby,wine,x,1.28,z+1.5,.10,.12,3)}
 }
 const doors:T.Group[]=[];for(const side of [-1,1]){const leaf=new T.Group();leaf.position.set(side*3.7,0,.02);lobby.add(leaf);doors.push(leaf);const x=-side*1.85;box(leaf,wine,x,2.22,0,3.69,4.44,.32);box(leaf,black,x,2.86,.18,1.85,1.2,.10);box(leaf,bronze,x,1.55,.26,2.8,.12,.15)}
 const booth=room(10);box(booth,wine,-7.5,.95,0,5.5,1.9,2.3);box(booth,bronze,-7.5,2,0,5.7,.16,2.45);sign(booth,'BOX OFFICE',-7.5,1.14,1.18,4.8,.7,'#381721','#fff0bf');box(booth,black,-7.5,4.05,0,5.6,.23,2.7);for(const x of [-10,-5])box(booth,bronze,x,3,0,.14,2,.14);
 // Acoustic partitions and lit screen numbers give each room its own entrance.
 const titles=['ORIGIN STORY','THE EDITING SUITE','PROJECT SCREENINGS','AWARDS NIGHT','PROJECTION LAB','COMING SOON','END CREDITS'];
 for(let i=0;i<7;i++){const p=room(-12-i*25);
  for(const s of [-1,1]){box(p,i%2?panel:fabric,s*9.1,4.6,0,7.8,9.2,.5);box(p,strip,s*5.15,3.7,.32,.09,7.4,.08)}
  box(p,black,0,8.6,0,26,2.2,.6);sign(p,titles[i],0,8.24,.32,8.4,.85,'#30212a','#f7d0a1')
 }
 const end=room(-181);
 box(end,black,0,4.3,0,21,8.1,.87);for(const s of [-1,1])box(end,fabric,s*10.85,4.35,.22,3.5,8.7,.82);
 sign(end,'V A J R A',0,4.8,.45,17.8,5.7,'#e9e0d5','#311823','70px Georgia');sign(end,'T H E   J O U R N E Y   B E Y O N D',0,2.7,.47,12,.78,'#e9e0d5','#462a32','50px sans-serif');
 const glow=new T.PointLight('#ffd092',75,24,2),fill=new T.PointLight('#ec5267',40,18,2);scene.add(glow,fill);
 function update(z:number,low:boolean){for(const p of parts)p.visible=Math.abs(p.position.z-z)<(low?42:61);glow.position.set(2.9,6.3,z-6);fill.position.set(-7,3.3,z-11)}
 return {update,doors,posters};
}
