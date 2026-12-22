const asset=n=>'photos/0'+n+'.webp'
const images=new Map()
function loadArt(n){
 if(!images.has(n))images.set(n,new Promise((res,rej)=>{
  const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=asset(n)
 }))
 return images.get(n)
}
const tones=[[33,33,36],[230,217,194],[244,244,240],[83,90,67],[87,34,43],[41,55,82]]
const shades=['#222225','#e6d9c2','#faf9f3','#535a43','#57222b','#293752']
function makeSurface(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
// Sample the printed region of a KODA photo for use as a material on the garment.
const marks=[[32,601,311,342,980],[31,245,583,383,190],[31,818,400,597,576],[30,157,148,1216,1268]]
const decals=new Map()
async function decal(id,light){
 const key=id+'-'+light
 if(decals.has(key))return decals.get(key)
 const [n,x,y,w,h]=marks[id],img=await loadArt(n),can=makeSurface(w,h),c=can.getContext('2d')
 c.drawImage(img,x,y,w,h,0,0,w,h)
 const ink=c.getImageData(0,0,w,h),q=ink.data
 for(let j=0;j<q.length;j+=4){
  const v=q[j],g=q[j+1],b=q[j+2],l=(v+g+b)/3
  if(id===0){
   q[j+3]=Math.max((v-b-3)*12,(v-58)*4)
   q[j]=v*1.02;q[j+1]=g*1.02;q[j+2]=b
  }else{
   // Keep muted lettering and fine threads instead of clipping midtones.
   q[j+3]=id===3?(150-l)*3:Math.max(0,l-23)*1.23
   q[j]=q[j+1]=q[j+2]=light?24:id===3?238:231
  }
 }
 c.putImageData(ink,0,0);decals.set(key,can);return can
}
function freshSide(mark=-1){return {mark,art:null,x:50,y:45,scale:100,txt:'',txtSize:66,txtY:74,txtColor:'#ffffff',angle:0}}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
