// CPU and WebGL paths share projection coordinates and material lighting.
function garmentGL(canvas,mesh){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return
 if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<3*StudioMesh.H)return
 const program=gl.createProgram()
 for(const [key,src] of [[gl.VERTEX_SHADER,`
  attribute vec3 pt,normal,printUV;
  attribute vec2 clothUV;
  uniform mat3 R;
  uniform float zoom,shift;
  varying vec2 baseUV;
  varying vec3 inkUV;
  varying float shade,outerFace;
  void main(){
   vec3 v=R*pt;
   gl_Position=vec4(v.x*.936*zoom,(v.y+shift)*.936*zoom,-v.z*.35,1.-.093*v.z);
   vec3 n=R*normal;
   shade=.52+.48*max(0.,dot(n,vec3(-.46,.63,.62)))+.29*max(0.,n.x*.84+n.y*.53)+.15*max(0.,n.z);
   baseUV=clothUV;inkUV=printUV;
   outerFace=printUV.z==1.?-normal.z:normal.z;
  }`],[gl.FRAGMENT_SHADER,`
  precision highp float;
  uniform sampler2D cloth,ink;
  uniform vec3 tone;
  uniform float ref;
  varying vec2 baseUV;
  varying vec3 inkUV;
  varying float shade,outerFace;
  void main(){
   float v=dot(texture2D(cloth,baseUV).rgb,vec3(.26,.57,.17))*255.;
   float lum=min(1.52,.54+.46*v/ref);
   float high=ref<100.?max(0.,(v-88.)*1.35)/255.:0.;
   float j=floor(inkUV.z+.5);
   vec2 xy=inkUV.xy;
   vec2 p=(xy+vec2(mod(j,2.),floor(j*.5)))/vec2(2.,3.);
   vec4 art=texture2D(ink,p);
   if(abs(j-inkUV.z)>.001||j<0.||xy.x<=0.||xy.x>=1.||xy.y<=0.||xy.y>=1.||(ref<45.&&v>102.))art.a=0.;
   if(ref>200.&&j<1.5)art.a*=clamp((outerFace-.1)*6.,0.,1.);
   float light=step(.55,tone.r);
   float intensity=1.+(shade-1.)*(1.-light*.21);
   vec3 color=tone*lum*intensity+high+(1.-light)*(shade-1.)*.07843;
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
   gl_FragColor=vec4(mix(color,art.rgb*mix(1.,intensity,.5),art.a)+.029*grain,1.);
  }`]]){
  const sh=gl.createShader(key)
  gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('studio')
 gl.useProgram(program)
 const pos=gl.createBuffer(),ind=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ind);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.idx,gl.STATIC_DRAW)
 for(let [attr,num,offset] of [['pt',3,0],['normal',3,3],['clothUV',2,6],['printUV',3,8]]){
  const a=gl.getAttribLocation(program,attr)
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,num,gl.FLOAT,false,44,offset*4)
 }
 const uniform=k=>gl.getUniformLocation(program,k)
 const tex=['cloth','ink'].map((name,i)=>{
  const t=gl.createTexture()
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  if(!i)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mesh.fabric)
  gl.uniform1i(uniform(name),i)
  return t
 })
 gl.uniform1f(uniform('ref'),StudioMesh.colorValue[mesh.kind])
 gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST)
 let last
 return {
  draw(art,angle,tilt,tone,zoom,shift){
   const c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt)
   if(art!==last){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);last=art}
   gl.uniformMatrix3fv(uniform('R'),false,[c,st*s,-ct*s,0,ct,st,s,-st*c,ct*c])
   gl.uniform1f(uniform('zoom'),zoom);gl.uniform1f(uniform('shift'),shift)
   gl.uniform3fv(uniform('tone'),tone.map(v=>v/255))
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.drawElements(gl.TRIANGLES,mesh.idx.length,gl.UNSIGNED_SHORT,0)
  },
  dispose(){tex.forEach(v=>gl.deleteTexture(v));gl.deleteBuffer(pos);gl.deleteBuffer(ind);gl.deleteProgram(program)}
 }
}

const atlasFor=async(d,atlas=null,zone=null,flat=false)=>{
 const {W,H,box,areas}=StudioMesh
 const [, ,pw,ph]=flat?(d.kind===0&&zone===1&&d.sides[1].mark!==2?[0,0,.86,1.42]:box(d.kind,zone)):[0,0,1,1]
 const scale=flat?Math.min(1600/W,2000/(W*ph/pw)):1
 const c=atlas||(flat?makeSurface(Math.round(W*scale),Math.round(W*ph/pw*scale)):makeSurface(W*2,H*3)).getContext('2d')
 const light=d.tone===1||d.tone===2
 for(const j of areas(d.kind)){
  if(zone!==null&&j!==zone)continue
  const f=d.sides[j]
  const pic=f.art||(f.mark>=0?await decal(f.mark,light):null)
  const [, ,w,h]=box(d.kind,j)
  // Other back prints use the torso. The scarf extends up to the shoulder seams.
  const torso=d.kind===0&&j===1&&f.mark!==2
  const pwZone=torso?.86:w,phZone=torso?1.42:h
  const dim=phZone/pwZone*W
  c.save()
  if(flat)c.scale(scale,scale)
  else{
   c.translate(j%2*W,(j>>1)*H);c.clearRect(0,0,W,H)
   if(torso)c.translate(W*(1-pwZone/w)/2,H*((h-phZone)/2+.07)/h)
   c.scale(pwZone/w,H*(phZone/h)/dim)
  }
  c.beginPath();c.rect(3,3,W-6,dim-6);c.clip()
  if(pic){
   const s=Math.min(W*.91/pic.width,dim*.9/pic.height)*f.scale/100
   const a=pic.width*s,b=pic.height*s
   c.save();c.translate(f.x*W/100,f.y*dim/100);c.rotate(f.angle*Math.PI/180)
   c.drawImage(pic,-a/2,-b/2,a,b);c.restore()
  }
  if(f.txt.trim()){
   c.save()
   c.fillStyle=f.txtColor;c.textAlign='center';c.textBaseline='middle'
   c.direction=/[\u0600-\u06ff]/.test(f.txt)?'rtl':'ltr'
   c.translate((f.txtX??50)*W/100,f.txtY*dim/100);c.rotate((f.txtAngle||0)*Math.PI/180)
   c.font='bold '+(f.txtSize*Math.min(dim/W,1)*1.35)+'px DM,Arial,sans-serif'
   c.fillText(f.txt,0,0,(Math.abs(f.txtAngle||0)%180===90?dim:W)*.94)
   c.restore()
  }
  c.restore()
 }
 return c
}
function studioView(container,design,initial,onSelect,onFail,mode='editor'){
 const showroom=mode!=='editor',hero=mode==='hero'
 const targetAngle=j=>StudioMesh.views[j]+(hero&&j===0?-.155:0)
 const angleToSide=()=>Math.cos(spin)<0?1:0
 let can=container.querySelector('canvas'),mesh,gl,ctx,disposed=false,frame=0,pending=0,timeout,drag,
  data=design,art,activeId=initial,spin=targetAngle(initial),tilt=0,zoom=1,shift=0,revision=0
 const atlas=makeSurface(StudioMesh.W*2,StudioMesh.H*3).getContext('2d',{willReadFrequently:true})
 const sideZoom=()=>design.kind===0?1.61:1.17
 const sideShift=()=>design.kind===0?-.28:.068
 const arm=j=>!showroom&&(j===2||j===3)
 if(arm(initial)){zoom=sideZoom();shift=sideShift()}
 function redraw(moving=false){
  if(disposed||!mesh||!art)return
  const s=Math.min(can.clientWidth,can.clientHeight)||365
  const n=gl?Math.min(1440,Math.round(s*Math.min(2.6,Math.max(1.65,devicePixelRatio)))):moving?335:Math.min(980,Math.max(520,Math.round(s*1.85)))
  if(can.width!==n)can.width=can.height=n
  if(gl)gl.draw(art,spin,tilt,tones[data.tone],zoom,shift)
  else ctx.putImageData(new ImageData(StudioMesh.paint3(mesh,art,n,spin,tilt,tones[data.tone],zoom,shift),n,n),0,0)
  container.classList.add('loaded')
 }
 function set(d,goFront=false){
  data=d;const id=++revision
  if(goFront){
   drag=null;cancelAnimationFrame(frame)
   spin=targetAngle(0);tilt=0;activeId=0;zoom=1;shift=0;onSelect(0)
  }
  cancelAnimationFrame(pending)
  pending=requestAnimationFrame(async()=>{
   try{
    // Prime images first so a stale asynchronous decode never overwrites a newer edit.
    await Promise.all(data.sides.filter(s=>s.mark>=0).map(s=>decal(s.mark,[1,2].includes(data.tone))))
    if(disposed||id!==revision)return
    await atlasFor(data,atlas)
    if(disposed||id!==revision)return
    art=atlas.getImageData(0,0,atlas.canvas.width,atlas.canvas.height);redraw()
    if(goFront&&hero&&!reduce.matches)can.animate([{opacity:.5,scale:'.96'},{opacity:1,scale:'1'}],{duration:300,easing:'ease-out'})
   }catch(err){if(!disposed)onFail(err)}
  })
 }
 function turn(j){
  if(disposed)return
  const v=targetAngle(j),to=v+Math.round((spin-v)/(2*Math.PI))*2*Math.PI
  const start=performance.now(),a=spin,z=zoom,f=shift,t=tilt
  activeId=j;drag=null;cancelAnimationFrame(frame);onSelect(j)
  function glide(now){
   const p=reduce.matches?1:Math.max(0,Math.min(1,(now-start)/490))
   const m=p*p*(3-2*p)
   spin=a+(to-a)*m;tilt=t*(1-m)
   zoom=z+((arm(j)?sideZoom():1)-z)*m
   shift=f+((arm(j)?sideShift():0)-f)*m
   redraw(p<1);if(p<1)frame=requestAnimationFrame(glide)
  }
  frame=requestAnimationFrame(glide)
 }
 function onDrag(e){
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)<4&&!drag.moved)return
  drag.moved=true
  spin=drag.a+dx*5.7/can.clientWidth
  const ratio=Math.min(1,Math.abs(dx)*6/can.clientWidth)
  zoom=1+(drag.z-1)*(1-ratio);shift=drag.f*(1-ratio)
  tilt=Math.max(-.29,Math.min(.29,drag.t+dy/can.clientHeight))
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>redraw(true))
 }
 function end(e){
  if(!drag||e.pointerId!==drag.id)return
  const flip=!drag.moved&&e.type==='pointerup';drag=null;cancelAnimationFrame(frame)
  if(flip){turn(activeId===1?StudioMesh.areas(data.kind)[0]:1);return}
  const cs=Math.cos(spin),sn=Math.sin(spin)
  const j=showroom?angleToSide():Math.abs(sn)>.745?(sn<0?2:3):cs<0?1:data.kind===2?(sn<0?4:5):0
  activeId=j;redraw();onSelect(j)
 }
 const watch=new ResizeObserver(()=>{clearTimeout(timeout);timeout=setTimeout(()=>redraw(),95)})
 const ready=StudioMesh.load(design.kind).then(obj=>{
  if(disposed)return
  mesh=obj
  try{gl=garmentGL(can,mesh)}catch{}
  if(!gl&&!can.getContext('2d')){const fresh=can.cloneNode();can.replaceWith(fresh);can=fresh}
  if(!gl)ctx=can.getContext('2d')
  can.onpointerdown=e=>{
   if(e.button!==0||drag)return
   cancelAnimationFrame(frame)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:spin,t:tilt,z:zoom,f:shift,moved:false}
   can.setPointerCapture(e.pointerId)
  }
  can.onpointermove=onDrag
  can.onpointerup=can.onpointercancel=can.onlostpointercapture=end
  can.onkeydown=e=>{
   if(!['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const order=showroom?[0,1]:design.kind===2?[4,5,3,1,2]:[0,3,1,2]
   turn(order[(order.indexOf(activeId)+(e.key==='ArrowLeft'?-1:1)+order.length)%order.length])
  }
  watch.observe(can);redraw()
 }).catch(err=>{if(!disposed)onFail(err)})
 set(design)
 return {ready,turn,set,flip:()=>turn(1-angleToSide()),destroy(){disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(pending);clearTimeout(timeout);watch.disconnect();gl?.dispose()}}
}
