// Local-only design exchange. PNG layers are mock-up placements, not measured print patterns.
function kodaZip(items){
 const enc=new TextEncoder(),parts=[],directory=[]
 let offset=0,length=0
 const table=Uint32Array.from({length:256},(_,n)=>{
  for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1
  return n>>>0
 })
 const now=new Date(),date=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate()
 const time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1)
 const header=(num,fields)=>{
  const a=new Uint8Array(num),v=new DataView(a.buffer)
  for(const [index,data,size=2] of fields)size===2?v.setUint16(index,data,true):v.setUint32(index,data,true)
  return a
 }
 for(const [key,bytes] of items){
  const name=enc.encode(key),size=bytes.byteLength
  let crc=0xffffffff
  for(let i=0;i<size;i++)crc=table[(crc^bytes[i])&255]^(crc>>>8)
  crc=(~crc)>>>0
  const shared=[[4,20],[6,2048],[10,time],[12,date],[14,crc,4],[18,size,4],[22,size,4],[26,name.length]]
  const file=header(30,[[0,0x04034b50,4],...shared])
  const dir=header(46,[[0,0x02014b50,4],[4,20],...shared.map(([p,...v])=>[p+2,...v]),[42,offset,4]])
  parts.push(file,name,bytes);directory.push(dir,name)
  offset+=file.length+name.length+size;length+=dir.length+name.length
 }
 const end=header(22,[[0,0x06054b50,4],[8,items.length],[10,items.length],[12,length,4],[16,offset,4]])
 return new Blob([...parts,...directory,end],{type:'application/zip'})
}
const canvasPNG=async c=>{
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
 if(!blob)throw Error('PNG')
 return new Uint8Array(await blob.arrayBuffer())
}
async function designBundle(d,preview){
 const files=[['KODA-preview.png',await canvasPNG(preview)]]
 const labels=['front','back','left-sleeve','right-sleeve','left-chest','right-chest']
 const manifest={product:StudioMesh.files[d.kind],color:['Black','Sand','White','Olive','Burgundy','Indigo'][d.tone],size:d.size||null,template:d.id<0?'custom':['Golden Glyphs','Palestine','Koda District','Your name'][d.id],note:'Preview artwork only. Confirm placement, dimensions and resolution before printing.',areas:{}}
 for(const j of StudioMesh.areas(d.kind)){
  const f=d.sides[j],name=labels[j]
  if(!hasPrint(f))continue
  const {art,original,filename,...options}=f
  const canvas=(await atlasFor(d,null,j,true)).canvas
  files.push(['artwork/'+name+'.png',await canvasPNG(canvas)])
  canvas.width=canvas.height=1
  if(art&&original){
   const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[original.type]
   files.push(['uploads/'+name+'.'+ext,new Uint8Array(await original.arrayBuffer())])
  }
  manifest.areas[name]={...options,uploaded:!!art}
 }
 files.push(['design.json',new TextEncoder().encode(JSON.stringify(manifest,null,2))])
 return kodaZip(files)
}

