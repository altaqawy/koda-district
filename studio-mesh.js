// KODA studio. Positions are glTF object coordinates, +Z forward, +Y up.
// A separate artwork atlas follows the garment, independently of its fabric UV islands.
const StudioMesh=(()=>{
 const files=['white-crew-neck-t-shirt','black-hoodie','zip-up-hoodie']
 const cache=new Map(),W=640,H=880
 const areas=piece=>piece===2?[4,5,1,2,3]:[0,1,2,3]
 const views=[0,Math.PI,-Math.PI/2,Math.PI/2,-.18,.18]
 // center X (or Z on sleeves), center Y, width, height in model coordinates
 const zones=[
  [[0,-.055,.94,1.56],[0,.042,1.46,1.802],[-.082,.425,.215,.325]],
  [[0,-.041,.705,.601],[0,-.176,.70,1.085],[-.082,-.183,.181,.988]],
  [null,[0,-.186,.729,1.025],[-.043,-.158,.186,1.04],null,[.249,.022,.218,.51],[-.249,.022,.218,.51]]
 ]
 const box=(k,j)=>zones[k][j===3?2:j]
 function decode(buf,kind){
  const dv=new DataView(buf)
  if(dv.getUint32(0,true)!==0x46546c67)throw Error('GLB')
  const len=dv.getUint32(12,true),off=28+len
  const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)))
  const attr=(idx)=>{
   const a=gltf.accessors[idx],v=gltf.bufferViews[a.bufferView],ctor=a.componentType===5126?Float32Array:a.componentType===5125?Uint32Array:Uint16Array
   return new ctor(buf,off+(v.byteOffset||0)+(a.byteOffset||0),a.count*({VEC2:2,VEC3:3,SCALAR:1}[a.type]))
  }
  const prim=gltf.meshes[0].primitives[0],at=prim.attributes
  const pos=attr(at.POSITION),norm=attr(at.NORMAL),uv=attr(at.TEXCOORD_0)
  const tex=gltf.bufferViews[gltf.images[0].bufferView],jpeg=new Uint8Array(buf,off+tex.byteOffset,tex.byteLength)
  const idx=new Uint16Array(attr(prim.indices))
  const data=new Float32Array(pos.length/3*11)
  for(let i=0;i<pos.length/3;i++){
   const k=i*11,x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2]
   // Adapt the fit consistently across the shop, editor and export.
   const sx=kind===0?1.092:1,sz=kind===0?.79:1
   const nx=norm[3*i]/sx,ny=norm[3*i+1],nz=norm[3*i+2]/sz
   const len=Math.hypot(nx,ny,nz)||1
   data.set([x*sx,y,z*sz,nx/len,ny/len,nz/len,uv[2*i],uv[2*i+1]],k)
   // Reserve the rear shoulder for the keffiyeh, with the outer arm a separate island.
   const shoulder=kind===0&&y>.16&&z<-(y>.63?.134:.222)
   const sleeve=!shoulder&&Math.abs(x)>(kind===0?.532:kind===1?.475:.494)
   const j=sleeve?(x>0?2:3):z<0?1:kind===2?(x>0?4:5):0
   const [cx,cy,w,h]=box(kind,j)
   // Follow the natural forward bend of the forearm.
   const bend=kind===0?0:kind===1?Math.max(0,-y-.36)*.37:Math.max(0,-y-.295)*.32
   const across=sleeve?(z-cx-bend)*sz*(j===2?-1:1):(x*sx-cx)*(j===1?-1:1)
   data[k+8]=.5+across/w
   data[k+9]=.5-(y-cy)/h
   data[k+10]=sleeve&&(Math.abs(x)<(kind===0?.60:.542)||x*norm[3*i]<0)?-1:j
  }
  return {kind,data,idx,jpeg}
 }
 async function load(kind){
  if(!cache.has(kind))cache.set(kind,(async()=>{
   const r=await fetch('models/'+files[kind]+'.glb')
   if(!r.ok)throw Error('model')
   const obj=decode(await r.arrayBuffer(),kind)
   const url=URL.createObjectURL(new Blob([obj.jpeg],{type:'image/jpeg'}))
   try{
    const photo=new Image();photo.src=url;await photo.decode()
    const c=makeSurface(photo.width,photo.height).getContext('2d')
    c.drawImage(photo,0,0)
    obj.fabric=c.getImageData(0,0,photo.width,photo.height)
    return obj
   }finally{URL.revokeObjectURL(url)}
  })().catch(e=>{cache.delete(kind);throw e}))
  return cache.get(kind)
 }
 const colorValue=[222,57,40]
 function paint3(mesh,art,size,angle,tilt,tone,zoom=1,shift=0){
  const {idx:F,data:P,fabric,kind}=mesh
  const {sin,cos,min,max,abs,ceil,floor}=Math,cs=cos(angle),sn=sin(angle),ct=cos(tilt),st=sin(tilt)
  const D=new Uint8ClampedArray(size*size*4),Z=new Float32Array(size*size)
  const B=new Float32Array(P.length/11*4)
  const light=tone[0]>140,ref=colorValue[kind],s=size*.468*zoom
  for(let i=0,b=0;i<P.length;i+=11,b+=4){
   const x=P[i],y=P[i+1],z=P[i+2],dep=cs*z-sn*x
   const depth=ct*dep+st*y
   const sc=s/(1-depth*.093)
   B[b]=size*.5+sc*(cs*x+sn*z)
   B[b+1]=size*.5-sc*(ct*y-st*dep+shift)
   B[b+2]=depth+2
   const a=P[i+3],v=P[i+4],d=P[i+5],nd=cs*d-sn*a
   const nx=cs*a+sn*d,ny=ct*v-st*nd,nz=ct*nd+st*v
   B[b+3]=.52+.48*max(0,-.46*nx+.63*ny+.62*nz)+.29*max(0,nx*.84+ny*.53)+.15*max(0,nz)
  }
  const ft=fabric.data,fw=fabric.width,fh=fabric.height,ink=art?.data
  for(let i=0;i<F.length;i+=3){
   const A=F[i]*11,U=F[i+1]*11,V=F[i+2]*11,l=F[i]*4,u=F[i+1]*4,h=F[i+2]*4
   const x=B[l],y=B[l+1],ux=B[u]-x,uy=B[u+1]-y,vx=B[h]-x,vy=B[h+1]-y
   const det=ux*vy-vx*uy
   if(abs(det)<.00005)continue
   const x0=max(0,ceil(x+min(0,ux,vx))),x1=min(size-1,floor(x+max(0,ux,vx)))
   const y0=max(0,ceil(y+min(0,uy,vy))),y1=min(size-1,floor(y+max(0,uy,vy)))
   const dz=B[l+2],du=B[u+2]-dz,dv=B[h+2]-dz,cl=B[l+3],cu=B[u+3]-cl,cv=B[h+3]-cl
   const j=P[A+10],show=ink&&j>=0&&j===P[U+10]&&j===P[V+10]
   // Keep the print off the collar's inner surface.
   const surfaceSign=j===1?-1:1
   const ia=P[A+5]*surfaceSign,iu=P[U+5]*surfaceSign-ia,iv=P[V+5]*surfaceSign-ia
   const tu=P[A+8],uu=P[U+8]-tu,vu=P[V+8]-tu,tv=P[A+9],uv=P[U+9]-tv,vv=P[V+9]-tv
   const sx=P[A+6],su=P[U+6]-sx,sv=P[V+6]-sx,sy=P[A+7],yu=P[U+7]-sy,yv=P[V+7]-sy
   const d1=vy/det,d2=-uy/det,d3=-vx/det,d4=ux/det
   for(let Y=y0;Y<=y1;Y++){
    let p=(x0-x)*d1+(Y-y)*d3,q=(x0-x)*d2+(Y-y)*d4
    for(let X=x0,J=Y*size+x0;X<=x1;X++,J++,p+=d1,q+=d2){
     if(p<-.00004||q<-.00004||p+q>1.00004)continue
     const depth=dz+du*p+dv*q
     if(depth<Z[J])continue
     Z[J]=depth
     let ts=0,si=0
     if(show){
      const xx=(tu+p*uu+q*vu)*W|0,yy=(tv+p*uv+q*vv)*H|0
      if(xx>0&&xx<W&&yy>0&&yy<H){
       si=((yy+(j>>1)*H)*2*W+xx+(j%2)*W)*4;ts=ink[si+3]/255
      }
     }
     const fx=max(0,min(fw-1,(sx+p*su+q*sv)*fw|0)),fy=max(0,min(fh-1,(sy+p*yu+q*yv)*fh|0))
     const ti=(fy*fw+fx)*4,value=(ft[ti]*.26+ft[ti+1]*.57+ft[ti+2]*.17)
     if(kind===2&&value>102)ts=0
     if(kind===0&&j<=1&&ts)ts*=max(0,min(1,(ia+iu*p+iv*q-.10)*6))
     const shade=cl+p*cu+q*cv,lum=min(1.52,.54+.46*value/ref),high=kind?max(0,(value-88)*1.35):0
     const key=Math.imul(J,7617617)^Math.imul(Y,720149)
     const noise=((key^(key>>>9))&255)*.029-3.7
     const lighting=1+(shade-1)*(light?.79:1)
     const base=(1-ts)*lum*lighting,ambi=(1-ts)*(high+(light?0:(shade-1)*20))+noise
     const k=J*4
     D[k]=tone[0]*base+ambi;D[k+1]=tone[1]*base+ambi;D[k+2]=tone[2]*base+ambi
     if(ts){
      const a=(1+(lighting-1)*.50)*ts;D[k]+=a*ink[si];D[k+1]+=a*ink[si+1];D[k+2]+=a*ink[si+2]
     }
     D[k+3]=255
    }
   }
  }
  return D
 }
 return {decode,load,paint3,views,box,areas,W,H,files,colorValue}
})()
