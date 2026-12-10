import * as T from 'three';
// Small depth-buffer renderer for visitors whose browser has disabled WebGL.
// It projects the same triangles, door hinges and raycast targets as the GPU scene.
type V={x:number,y:number,z:number,u:number,v:number};
export class Raster {
 canvas=document.createElement('canvas');context=this.canvas.getContext('2d')!;
 images=new WeakMap<object,ImageData[]>(); depth=new Float32Array(0);frame?:ImageData; pixels?:Uint32Array;
 render(scene:T.Scene,cam:T.PerspectiveCamera,w:number,h:number){
  if(!this.frame||this.frame.width!==w||this.frame.height!==h){this.canvas.width=w;this.canvas.height=h;this.frame=this.context.createImageData(w,h);this.pixels=new Uint32Array(this.frame.data.buffer);this.depth=new Float32Array(w*h)}
  const pixels=this.pixels!,depth=this.depth;pixels.fill(0);depth.fill(0);cam.updateMatrixWorld();scene.updateMatrixWorld();const focal=h/(2*Math.tan(cam.fov*Math.PI/360));
  const scratch=new T.Vector3(),m=new T.Matrix4(),light=new T.Vector3(-.43,.76,.49).normalize(),normal=new T.Vector3(),nm=new T.Matrix3();
  const proj=(v:V):V=>({x:w/2+focal*v.x/v.z,y:h/2-focal*v.y/v.z,z:1/v.z,u:v.u/v.z,v:v.v/v.z});
  function triangle(a:V,b:V,c:V,red:number,green:number,blue:number,texture?:ImageData){
   const area=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(area)<.04)return;
   const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.ceil(Math.max(a.x,b.x,c.x))),y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.ceil(Math.max(a.y,b.y,c.y)));
   const du=(b.y-c.y)/area,dv=(c.y-a.y)/area,col=(255<<24)|(blue<<16)|(green<<8)|red;
   for(let y=y0;y<=y1;y++){let u=du*(x0+.5-c.x)+(c.x-b.x)*(y+.5-c.y)/area,v=dv*(x0+.5-c.x)+(a.x-c.x)*(y+.5-c.y)/area;
    for(let x=x0;x<=x1;x++,u+=du,v+=dv){const k=1-u-v;if(u<0||v<0||k<0)continue;const z=u*a.z+v*b.z+k*c.z,ix=y*w+x;if(z<depth[ix])continue;
     if(texture){const tx=Math.max(0,Math.min(texture.width-1,Math.floor((a.u*u+b.u*v+c.u*k)/z*texture.width))),ty=Math.max(0,Math.min(texture.height-1,Math.floor((1-(a.v*u+b.v*v+c.v*k)/z)*texture.height)));const j=4*(ty*texture.width+tx),d=texture.data;if(d[j+3]<70)continue;pixels[ix]=(255<<24)|((blue*d[j+2]/255)<<16)|((green*d[j+1]/255)<<8)|(red*d[j]/255)}
     else pixels[ix]=col;depth[ix]=z;
    }
   }
  }
  scene.traverseVisible(obj=>{if(!(obj instanceof T.Mesh)||Array.isArray(obj.material))return;const mat=obj.material as T.MeshStandardMaterial;if(mat.opacity<.2)return;const geo=obj.geometry,pos=geo.attributes.position,uv=geo.attributes.uv,norm=geo.attributes.normal;if(!pos)return;
   const center=scratch.setFromMatrixPosition(obj.matrixWorld).applyMatrix4(cam.matrixWorldInverse);if(-center.z>85||center.z>13)return;
   const img=mat.map?.image;let mips:ImageData[]|undefined;if(img&&img.width){mips=this.images.get(img);if(!mips){mips=[];const el=document.createElement('canvas');const ratio=Math.min(1,768/img.width);el.width=Math.round(img.width*ratio);el.height=Math.round(img.height*ratio);const ct=el.getContext('2d')!;ct.drawImage(img,0,0,el.width,el.height);mips.push(ct.getImageData(0,0,el.width,el.height));while(el.width>12&&el.height>12){el.width=Math.max(1,el.width>>1);el.height=Math.max(1,el.height>>1);ct.drawImage(img,0,0,el.width,el.height);mips.push(ct.getImageData(0,0,el.width,el.height))}this.images.set(img,mips)}}
   const color=mat.color.clone().convertLinearToSRGB();m.multiplyMatrices(cam.matrixWorldInverse,obj.matrixWorld);nm.getNormalMatrix(obj.matrixWorld);
   const verts:V[]=[];for(let i=0;i<pos.count;i++){scratch.fromBufferAttribute(pos,i).applyMatrix4(m);verts.push({x:scratch.x,y:scratch.y,z:-scratch.z,u:uv?.getX(i)||0,v:uv?.getY(i)||0})}
   const ids=geo.index,n=ids?.count??pos.count;
   for(let j=0;j<n;j+=3){const ia=ids?.getX(j)??j,ib=ids?.getX(j+1)??j+1,ic=ids?.getX(j+2)??j+2;let poly=[verts[ia],verts[ib],verts[ic]];if(poly.every(p=>p.z<.12))continue;
    if(poly.some(p=>p.z<.12)){const clipped:V[]=[];for(let k=0;k<3;k++){const a=poly[k],b=poly[(k+1)%3];if(a.z>=.12)clipped.push(a);if((a.z>=.12)!==(b.z>=.12)){const t=(.12-a.z)/(b.z-a.z);clipped.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:.12,u:a.u+(b.u-a.u)*t,v:a.v+(b.v-a.v)*t})}}poly=clipped}
    const base=norm?Math.max(0,normal.fromBufferAttribute(norm,ia).applyNormalMatrix(nm).dot(light)):.7;const lit=mat instanceof T.MeshBasicMaterial?1:.55+.56*base;const p=poly.map(proj),r=Math.min(255,color.r*255*lit)|0,g=Math.min(255,color.g*255*lit)|0,b=Math.min(255,color.b*255*lit)|0;
    for(let k=1;k<p.length-1;k++){
     const a=p[0],d=p[k],e=p[k+1];let texture=mips?.[0];
     if(texture&&mips){const screenArea=Math.abs((d.x-a.x)*(e.y-a.y)-(d.y-a.y)*(e.x-a.x));const ua=a.u/a.z,va=a.v/a.z;const uvArea=Math.abs((d.u/d.z-ua)*(e.v/e.z-va)-(d.v/d.z-va)*(e.u/e.z-ua));const lod=Math.max(0,Math.floor(.5*Math.log2(Math.max(1,uvArea*texture.width*texture.height/Math.max(.1,screenArea)))));texture=mips[Math.min(mips.length-1,lod)]}
     triangle(a,d,e,r,g,b,texture)
    }
   }
  });this.context.putImageData(this.frame,0,0)
 }
}
