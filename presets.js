// First two presets match the featured KODA products. All placements remain editable.
function studioPreset(kind,id=-1){
 const sides=Array.from({length:6},()=>Object.assign(freshSide(),{x:50,y:50,scale:88,txtX:50,txtY:50,txtAngle:0,txtSize:82}))
 const front=kind===2?4:0
 function print(j,mark,scale,y=50,x=50){Object.assign(sides[j],{mark,scale,y,x,txtY:84})}
 function text(j,txt,txtSize,txtY=50,txtAngle=0){Object.assign(sides[j],{txt,txtSize,txtY,txtAngle})}
 if(id===0){
  print(front,0,kind===0?95:82,kind===0?51:50)
  if(kind!==0)print(1,0,94)
  if(kind!==0)print(2,3,77,24)
 }else if(id===1){
  print(front,1,kind===2?99:kind===0?99:95,kind===0?29:41)
  print(1,2,kind===0?104:100,kind===0?37:43)
  if(kind!==0)print(3,1,98,25)
 }else if(id===2){
  print(front,3,kind===2?87:kind===1?73:74,kind===0?39:47)
  if(kind!==0)text(1,'KODA DISTRICT',94,32)
  if(kind!==0)text(2,'CAIRO',111,50,90)
 }else if(id===3){
  print(front,3,kind===2?80:kind===1?38:33,kind===2?48:30,kind===2?50:74)
  print(1,3,66,59);text(1,'YOUR NAME',73,20)
  text(3,'EGY',104,kind===0?50:24)
  sides.forEach(f=>f.txtColor='#171717')
 }
 return {kind,id,size:'',tone:id===3?1:id===2&&kind!==0?4:0,sides}
}
const hasPrint=s=>!!(s.art||s.mark>=0||s.txt.trim())
const firstArea=d=>d.id===3||d.kind>0&&[0,1].includes(d.id)?1:StudioMesh.areas(d.kind).find(j=>hasPrint(d.sides[j]))??StudioMesh.areas(d.kind)[0]
const studioArt=(kind,id)=>'studio/'+kind+'-'+(id<0?'blank':id)+'.webp?v=3'
