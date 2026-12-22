(function(){
const $=(s,n=document)=>n.querySelector(s),all=(s,n=document)=>Array.from(n.querySelectorAll(s))
const main=$('main'),dialog=$('#panel'),notice=$('#notice')
let lastPreview=null,ar=false,idx=0,hero,desk,des,face=0,active=0,kind='all',col='all',selSize='all',showAll=false,passPos=0,release,notifyTimer,saved=new Set(),bag=[],serial=0,edited=-1
const T=(a,b)=>ar?b:a
const safe=s=>String(s).replace(/[&<>"']/g,k=>`&#${k.charCodeAt(0)};`)
const productList=[
 [32,'Golden Glyphs','الرموز الذهبية','gold','Gold hieroglyphs on black','نقوش ذهبية على الأسود'],
 [31,'Palestine','فلسطين','keffiyeh','Arabic lettering and a keffiyeh back','خط عربي ونقشة الكوفية على الظهر'],
 [34,'Golden Pharaoh','الفرعون الذهبي','king','King Tut, front and back','توت عنخ آمون على الوش والظهر'],
 [35,'Freedom','حرية','birds','Black ink on white','طبعة سوداء على الأبيض'],
 [33,'Nile Nights','ليالي النيل','nile','Postcards from Egypt','لقطات من مصر'],
 [36,'Toxic Green','الأخضر الكهربائي','toxic','Electric green back print','طبعة ظهر باللون الأخضر'],
 [38,'Time Warp','رحلة عبر الزمن','time','Three eras in color','ثلاث حقب بالألوان'],
 [37,'Dub Dub','دَب دَب','dub','Monochrome back print','طبعة ظهر بالأبيض والأسود']
]
const featured=[
 ['GOLDEN','GLYPHS','الرموز','الذهبية','#efad24',0],['PALESTINE','TEE','تيشيرت','فلسطين','#93ab8b',1],['KODA','CLASSIC','كودا','كلاسيك','#e97042',2]
]
const title=i=>i===8?T('Koda Classic','كودا كلاسيك'):productList[i][ar?2:1]
const type=i=>i<2||i===8?T('Graphic tee','تيشيرت'):T('Hoodie','هودي')
const sizes=['S','M','L','XL','XXL']
const toneName=i=>T(['Black','Sand','White','Olive','Burgundy','Indigo'],['أسود','رملي','أبيض','زيتوني','نبيتي','نيلي'])[i]
const icon=(name,size=22)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${{
bag:'<path d="M4 7.5h16l1 14H3zM8 9V6a4 4 0 018 0v3"/>',
heart:'<path d="M12 21 3.1 12C-2 6 5.5-.9 11 4.8l1 1 1-1C18.5-.9 26 6 20.9 12Z"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',
chev:'<path d="m6 9 6 6 6-6"/>',
spin:'<path d="M6 7C0 8 0 15 10 15M9 12l3 3-3 3M18 16c7-2 6-8-4-8M15 5l-3 3 3 3"/>',
menu:'<path d="M2 7h20M2 16h15"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15.2 15.2 6 6"/>',
edit:'<path d="m16.5 3-13 13L2 22l6-1.5 13-13a2.3 2.3 0 0 0 0-3.3l-1.2-1.2a2.3 2.3 0 0 0-3.3 0ZM14 5.5l4.5 4.5M4 16l4 4"/>',
spark:'<path d="m10 3 2.4 7.5L20 13l-7.6 2.4L10 23l-2.5-7.6L0 13l7.5-2.5Z" fill="currentColor" stroke="none"/><path d="M20 1v7M16.5 4.5h7"/>',
left:'<path d="M21 12H3m7-7-7 7 7 7"/>',right:'<path d="M3 12h18M14 5l7 7-7 7"/>',
save:'<path d="M12 2v14m-5-5 5 5 5-5M3 16v5h18v-5"/>',upload:'<path d="M12 16V2m-5 5 5-5 5 5M3 16v5h18v-5"/>',
plus:'<path d="M12 4v16M4 12h16"/>',trash:'<path d="M2 6h20M9 3h6M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
sliders:'<path d="M2 6h6m5 0h9M2 18h12m5 0h3"/><circle cx="10.5" cy="6" r="2.5"/><circle cx="16.5" cy="18" r="2.5"/>'
}[name]}</svg>`
const star=`<svg aria-hidden="true" viewBox="0 0 40 40" width="24" height="24">${Array.from({length:8},(_,i)=>`<rect x="18" y="0" width="4" height="40" fill="currentColor" transform="rotate(${22.5*i} 20 20)"/>`).join('')}</svg>`
const logo=`<img class="logo" width="72" height="72" alt="Koda District" src="${asset(30)}">`
const btn=(name,text,cl='',attr='')=>`<button type="button" data-do="${name}" class="${cl}" ${attr}>${text}</button>`
const ib=(name,sym,label,cl='')=>btn(name,icon(sym),cl,`aria-label="${label}" title="${label}"`)
const num=n=>('0'+n).slice(-2)
const pic=i=>`<img alt="${title(i)}" src="${asset(productList[i][0])}" loading="lazy" width="700" height="700" draggable="false">`
const spinbox=id=>`<div class="spinbox"><img class="teePoster" src="${studioArt(0,id)}" alt="" draggable="false"><canvas tabindex="0" width="800" height="800" aria-label="${T('Drag to rotate. Tap to flip the tee.','اسحب للتدوير أو اضغط لعرض الناحية التانية')}"></canvas></div>`
function announce(msg){
 clearTimeout(notifyTimer);notice.textContent=msg;notice.classList.add('up')
 notifyTimer=setTimeout(()=>notice.classList.remove('up'),2600)
}
function header(){
 return `<header><div class="bar">
 ${ib('menu','menu',T('Menu','القائمة'),'mobile')}
 <a class="home" href="#top">${logo}</a>
 <nav><a href="#shop">${T('Shop','المتجر')}</a><a href="#lookbook">${T('Lookbook','المعرض')}</a>${btn('studio',icon('spark',17)+T('Custom Studio','صمّم قطعتك'),'studioLink')}</nav>
 <div class="tools">${btn('lang',ar?'EN':'عربي','language')}${ib('search','search',T('Search','بحث'),'desktop')}${ib('saved','heart',T('Favorites','المفضلة'),'desktop')}<button data-do="bag" aria-label="${T('Shopping bag','الحقيبة')}">${icon('bag')}<b class="counter">${bag.length}</b></button></div></div></header>`
}
const scribble=`<svg class="stroke" viewBox="0 0 430 36" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M1 23C81 9 330-5 427 8L411 11l12 3-30 1c-59-7-185-4-277 5l195-4 46 5-51-1 21 3C211 23 106 28 3 34l21-6-17 1 37-7Z"/></svg>`
const sun=`<div class="disc"><svg viewBox="0 0 500 500" aria-hidden="true"><defs>
<filter id="rag" x="-16%" y="-16%" width="132%" height="132%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045 .095" numOctaves="4" result="noise" seed="11"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
<g fill="var(--accent)" filter="url(#rag)"><circle cx="250" cy="250" r="228"/><circle cx="250" cy="250" r="231" stroke="var(--accent)" stroke-width="3" fill="none" stroke-dasharray="55 14 92 24"/></g>
<g fill="none" stroke="currentColor" stroke-width="1.1" opacity=".72"><path d="M39 196c37-182 275-273 404-87M478 267C473 397 353 515 163 463" stroke-dasharray="1 4"/><path d="M390 55Q500 135 483 292M27 233Q12 368 142 464"/></g></svg></div>`
function rail(){
 return `<div class="control" dir="ltr">${ib('prev','left',T('Previous tee','التصميم السابق'))}<div class="position"><span class="zero">01</span><i></i><span>03</span></div>${ib('next','right',T('Next tee','التصميم التالي'))}</div>`
}
function top(){
 return `<section id="feature" class="hero">
 <div class="poster">
 <div class="intro">
 <div class="kicker">${star}<span>${T('KODA DISTRICT','كودا ديستريكت')}</span><i></i>${T('DROP 01','الإصدار الأول')}</div>
 <div class="headline"><h1 aria-live="polite"></h1>${scribble}</div>
 <div class="actions">${btn('featured',T('Shop this tee','شوف التيشيرت'),'primary')}${btn('make',icon('edit',18)+T('Customize','خصّص القطعة'),'line')}</div>
 ${rail()}</div>
 <div class="showcase">${sun}<div class="ground"></div>${spinbox(idx)}
 <button class="spinHint" data-do="turn"><svg aria-hidden="true" viewBox="0 0 62 30" width="52" height="26"><path d="M11 7C-8 16 8 25 31 25S70 16 51 7M23 20l8 5-8 4" fill="none" stroke="currentColor" stroke-width="1.8"/><text x="31" y="15" fill="currentColor" font-size="16" font-family="DM,Arial" font-weight="700" text-anchor="middle">360°</text></svg><span>${T('Drag to rotate','اسحب للتدوير')}</span></button></div>
 <div class="dotnav">${featured.map((f,j)=>btn('pick:'+j,`<span></span>`,'dot',`aria-label="${f[0]} ${f[1]}"`)).join('')}</div>
 </div></section>`
}
function change(j){
 idx=(j+3)%3
 const f=featured[idx]
 $('.hero').style.setProperty('--accent',f[4])
 const head=$('h1')
 head.innerHTML=ar?`<span>${f[2]}</span><span>${f[3]}</span>`:`<span>${f[0]}</span><span>${f[1]}</span>`
 head.className='poster'+idx
 if(!reduce.matches)head.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:370})
 $('.zero').textContent=num(idx+1);$('.position i').style.setProperty('--at',idx*33.33+'%')
 all('.dot').forEach((el,i)=>el.setAttribute('aria-pressed',idx===i))
 if(hero){
  $('.showcase .teePoster').src=studioArt(0,idx)
  hero.set(studioPreset(0,idx),true)
 }
}
function ticker(){
 const words=T(['Made in Egypt','Koda District','Graphic tees','Custom prints'],['صنع في مصر','كودا ديستريكت','تيشيرتات مطبوعة','طبعات خاصة'])
 return `<div class="ticker" aria-hidden="true"><div>${Array(6).fill(words.map(s=>`<span>${s}</span>${star}`).join('')).join('')}</div></div>`
}
function like(i){
 return btn('like:'+i,icon('heart',19),'like',`aria-pressed="${saved.has(i)}" aria-label="${T('Save','حفظ')} ${title(i)}"`)
}
function tile(i){
 return `<article class="tile"><button data-do="see:${i}" class="prod"><div class="photo">${pic(i)}</div><div class="priceline"><strong>${title(i)}</strong>${icon('plus',18)}</div><span class="meta">${type(i)} · ${toneName(i===3?2:0)}</span></button>${like(i)}</article>`
}
function shop(){
 return `<section class="catalog" id="shop"><div class="heading"><h2>${T('THE COLLECTION','المجموعة')}</h2>
 <div class="filters"><div class="tabs">${['all','tee','hood'].map((k,i)=>btn('tab:'+k,T(['All','T-shirts','Hoodies'],['الكل','تيشيرتات','هوديز'])[i],'tab',`aria-pressed="${k===kind}"`)).join('')}</div>
 <label class="sel">${icon('sliders',17)}<select aria-label="${T('Color','اللون')}" id="color">${['all','black','white'].map((v,i)=>`<option value="${v}" ${col===v?'selected':''}>${T(['Color','Black','White'],['اللون','أسود','أبيض'])[i]}</option>`).join('')}</select></label></div></div>
 <div id="items" class="grid"></div><div id="more"></div></section>`
}
function populate(){
 let ids=productList.map((_,i)=>i).filter(i=>(kind==='all'||(kind==='tee'?i<2:i>=2))&&(col==='all'||(col==='black'?i!==3:i===3)))
 $('#items').innerHTML=ids.length?ids.slice(0,showAll?8:4).map(tile).join(''):`<div class="empty">${T('No pieces match this color.','مفيش قطع باللون ده.')}${btn('clear',T('Reset filters','مسح الفلاتر'),'link')}</div>`
 $('#more').innerHTML=ids.length>4?btn('more',showAll?T('Show less','عرض أقل'):T(`View all ${ids.length} pieces`,`عرض كل القطع (${ids.length})`),'line'):''
 all('.tab').forEach(el=>el.setAttribute('aria-pressed',el.dataset.do==='tab:'+kind))
}
const sequence=[0,2,4,1,3,5,6,7]
function gallery(){
 return `<section id="lookbook" class="passage" aria-label="${T('Lookbook','المعرض')}"><div class="room">
 <div class="roomTitle"><h2>${T('LOOKBOOK','المعرض')}</h2>${btn('skip',T('Skip gallery','تخطّي المعرض'),'link')}</div>
 <div class="hall" dir="ltr">${sequence.map((j,k)=>`<button class="frame" data-do="scene:${k}" aria-label="${title(j)}">${pic(j)}</button>`).join('')}</div>
 <div class="pControls" dir="ltr">${ib('last','left',T('Previous image','الصورة السابقة'))}<div class="now"></div>${ib('forward','right',T('Next image','الصورة التالية'))}</div>
 </div></section>`
}
function bindGallery(){
 const room=$('.room'),wrap=$('.passage'),panels=all('.frame')
 let req=0,under=0,st=0
 function render(p){
  const cur=Math.round(p);passPos=cur
  const small=innerWidth<760
  panels.forEach((node,j)=>{
   const d=j-p,v=Math.abs(d),k=Math.sign(d),z=Math.min(v,3)
   const move=k*((small?87:98)*Math.min(1,v)+(small?43:57)*Math.max(0,z-1))
   node.style.transform=`translate3d(calc(-50% + ${move}%),-50%,${z*-175}px) rotateY(${k*Math.min(1.6,v)*-35}deg) scale(${1-z*.074})`
   node.style.opacity=v>2.7?0:Math.max(0,1-v*.32)
   node.style.zIndex=15-Math.round(v*4);node.tabIndex=j===cur?0:-1
   node.style.visibility=v>2.7?'hidden':'visible'
  })
  $('.now').innerHTML=`<small>${num(cur+1)} / 08</small><strong>${title(sequence[cur])}</strong>`
 }
 const read=()=>{
  req=0
  const rect=wrap.getBoundingClientRect(),travel=wrap.offsetHeight-room.offsetHeight
  if(reduce.matches){render(passPos);return}
  const f=Math.min(1,Math.max(0,-rect.top/travel))
  render(f*7)
 }
 const follow=()=>{if(!req)req=requestAnimationFrame(read)}
 window.addEventListener('scroll',follow,{passive:true});window.addEventListener('resize',follow);read()
 function jump(p){
  p=(p+8)%8
  if(reduce.matches){render(p);return}
  const y=wrap.getBoundingClientRect().top+scrollY+(wrap.offsetHeight-room.offsetHeight)*(p/7)
  window.scrollTo({top:y,behavior:'smooth'})
 }
 $('.hall').addEventListener('touchstart',e=>{under=e.touches[0].clientX;st=e.touches[0].clientY},{passive:true})
 $('.hall').addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-under,y=e.changedTouches[0].clientY-st;if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6)jump(passPos-Math.sign(x))},{passive:true})
 return {jump,destroy(){removeEventListener('scroll',follow);removeEventListener('resize',follow);cancelAnimationFrame(req)}}
}
function syncHero(j){
 const el=$('.spinHint span')
 if(el)el.textContent=j===1?T('Show front','اعرض الوش'):T('Drag to rotate','اسحب للتدوير')
}
function displayTee(box,id,mode,select){
 // One mesh and one preset for the storefront, editor and download.
 const fallback=()=>{
  box.classList.add('usePhoto')
  box.classList.remove('loaded')
  if(mode==='hero'){
   const hint=$('.spinHint',box)
   hint.textContent=T('View product','شوف المنتج')
   hint.dataset.do='featured'
  }else{
   const show=$('.original',dialog)
   if(show)show.hidden=false
   const tabs=$('.switch',dialog)
   if(tabs)tabs.hidden=true
  }
 }
 return studioView(box,studioPreset(0,id),0,select,fallback,mode)
}
function home(){
 hero?.destroy();release?.destroy();hero=null
 document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.lang=ar?'ar':'en'
 main.innerHTML=header()+top()+ticker()+shop()+gallery()+`<footer id="footer"><div class="foot"><a href="#top">${logo}</a><h2>${T('MAKE IT YOURS','صمّم قطعتك')}</h2>${btn('studio',icon('edit',18)+T('Custom Studio','ابدأ التصميم'),'primary')}</div><div class="base">© KODA DISTRICT <a href="#top">${T('Back to top','العودة للأعلى')}</a></div></footer>`
 change(idx);hero=displayTee($('.showcase'),idx,'hero',syncHero);populate();release=bindGallery()
}
function modal(label,html,wide=false){
 lastPreview=null; if(desk){desk.destroy();desk=null}
 dialog.className=wide?'wide':''
 dialog.setAttribute('aria-label',label)
 dialog.innerHTML=ib('close','close',T('Close','إغلاق'),'close')+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('.close',dialog).focus({preventScroll:true})
}
function sheet(label,content){
 modal(label,`<div class="sheet"><h2>${label}</h2>${content}</div>`)
}
function sim(i){
 return (i===0?[2,4,1]:i===1?[3,0,4]:i===2?[0,4,1]:i===3?[1,2,4]:i===4?[0,2,1]:[5,6,7,3].filter(n=>n!==i)).slice(0,3).map(tile).join('')
}
function choices(selected){
 return `<div class="label">${T('Size','المقاس')}</div><div class="row" dir="ltr">${sizes.map(s=>btn('size:'+s,s,'size',`aria-pressed="${s===selected}"`)).join('')}</div>`
}
function detail(i){
 active=i;selSize=''
 const tee=i<2||i===8
 modal(title(i),`<div class="detail"><div class="pview">${tee?`<div class="stage">${spinbox(i===8?2:i)}</div><div class="switch">${btn('side:0',T('Front','الأمام'),'toggle','aria-pressed="true"')}${btn('side:1',T('Back','الظهر'),'toggle','aria-pressed="false"')}${i!==8?btn('original',T('Photo','الصورة'),'toggle'):''}</div>${i!==8?`<div class="original" hidden>${pic(i)}</div>`:''}`:pic(i)}</div>
 <div class="info"><div class="between"><small>${type(i)}</small>${i===8?'':like(i)}</div><h2>${title(i)}</h2><p>${i===8?T('Custom logo preview','معاينة بطباعة الشعار'):productList[i][ar?5:4]}</p>
 <div class="sizes">${choices('')}</div>
 ${btn('add',T('Choose a size','اختار المقاس'),'primary full','disabled')}
 ${btn('personalize',icon('edit',18)+(tee?T('Customize a tee','صمّم تيشيرت'):T('Customize a hoodie','صمّم هودي')),'line full')}
 <div class="hint">${T('Sample sizes. Availability and pricing to be confirmed.','المقاسات للمعاينة. الأسعار والتوافر بانتظار تأكيد البراند.')}</div>
 </div></div>
 <section class="below"><h3>${T('Similar prints','طبعات مشابهة')}</h3><div class="grid">${sim(i===8?0:i)}</div></section>`,true)
 if(tee)desk=displayTee($('.stage'),i===8?2:i,'product',syncFace)
}
function syncFace(i){
 if($('.original'))$('.original').hidden=true
 all('[data-do^="side:"]',dialog).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))

}
function slider(name,label,value,min,max,unit=''){
 return `<label class="range"><span>${label}</span><input type="range" data-n="${name}" min="${min}" max="${max}" value="${value}"><output>${value}${unit}</output></label>`
}
const garmentLabel=k=>T(['T-shirt','Hoodie','Zip hoodie'],['تيشيرت','هودي','هودي بسوستة'])[k]
const region=j=>T(['Front','Back','Left sleeve','Right sleeve','Left chest','Right chest'],['الأمام','الظهر','الكم الشمال','الكم اليمين','صدر شمال','صدر يمين'])[j]
const presetLabel=i=>i<0?T('From scratch','من الصفر'):T(['Golden Glyphs','Palestine','Koda District','Your name'],['الرموز الذهبية','فلسطين','كودا ديستريكت','اسمك'])[i]
const templateNote=i=>baseKind===0&&i!==3?
 T(['Gold print on the front','Arabic lettering and a keffiyeh back','The Koda logo on black'],['نقوش ذهبية على الوش','خط عربي وكوفية على الظهر','شعار كودا على الأسود'])[i]:T(['Gold motifs and a sleeve logo','Arabic lettering and a keffiyeh back','District logo and a Cairo sleeve','Your name on the back'],['نقوش ذهبية وشعار على الكم','خط عربي وكوفية على الظهر','شعار كودا وطبعة القاهرة على الكم','اسمك على الظهر'])[i]
let baseKind=0,suggested=0,pendingSize='',activeDraft=null,screenMode='',changed=false
const inStudio=()=>!!$('.editorView',dialog)
function remember(){
 if(inStudio()&&des&&edited<0&&changed)activeDraft={data:copyDesign(des),face}
}
function startStudio(k=0,i=0,size=''){
 baseKind=k;suggested=i;pendingSize=size
 studioStart(false)
}
function studioStart(templates=false){
 serial++
 screenMode=templates?'templates':'modes'
 const lead=T('Custom Studio','استوديو التصميم')
 const heading=templates?T('Pick a template','اختار قالب'):T('How do you want to start?','تحب تبدأ إزاي؟')
 const draft=activeDraft?btn('resume',icon('edit',16)+T('Resume','كمّل تصميمك')+' · '+garmentLabel(activeDraft.data.kind),'resume'):''
 const modeCard=(action,idx,name,note,cls,sym)=>btn(action,`<span class="modeImage"><i></i><img src="${studioArt(baseKind,idx)}" alt="" draggable="false"></span><span class="modeCaption"><strong>${icon(sym,20)}${name}</strong><span>${note}</span></span>`,'modeCard '+cls)
 const tempCard=i=>btn('preset:'+i,`<span class="presetPic"><img src="${studioArt(baseKind,i)}" alt=""></span><strong>${presetLabel(i)}</strong><span class="tempNote">${templateNote(i)}</span>`,'templateCard')
 const partButtons=[0,1,2].map(k=>btn('piece:'+k,garmentLabel(k),'pieceButton',`aria-pressed="${k===baseKind}"`)).join('')
 modal(lead,`<div class="studioPick">
 <div class="miniBrand">${star} KODA DISTRICT <span>/</span> ${lead}</div>
 <h2>${heading}</h2>
 <div class="chooseRow"><div class="pieceTabs" role="group" aria-label="${T('Garment','نوع القطعة')}">${partButtons}</div>${templates?btn('ways',T('Change start','طريقة البداية'),'link'):draft}</div>
 ${templates?`<div class="templateGrid">${[suggested,...[0,1,2,3].filter(i=>i!==suggested)].map(tempCard).join('')}</div><div class="switchPath">${btn('preset:-1',icon('plus',17)+T('Start from scratch','صمّم من الصفر'),'link')}</div>`:
 `<div class="modeGrid">
 ${modeCard('templates',suggested,T('Use a template','ابدأ من قالب جاهز'),T('Pick a Koda design and make it yours.','اختار تصميم من كودا وعدّل اللي تحبه.'),'readyMode','spark')}
 ${modeCard('preset:-1',-1,T('Start from scratch','صمّم من الصفر'),T('Start blank. Add your own image or text.','ابدأ بقطعة سادة وضيف صورك أو كلامك.'),'freeMode','edit')}
 </div>`}
 </div>`)
 dialog.classList.add('studioPickDialog')
}
function startDesign(id){
 const d=studioPreset(baseKind,id)
 d.size=pendingSize
 if(id===3&&ar)d.sides[1].txt='اسمك'
 openStudio(d)
}
function openStudio(d,fromBag=-1,selected=firstArea(d),isChanged=false){
 serial++;des=copyDesign(d);edited=fromBag;face=selected;changed=isChanged
 baseKind=des.kind
 const lead=T('Custom Studio','استوديو التصميم')
 modal(lead,`<div class="editorView">
  <div class="pview">
   <div class="studioBanner"><span class="miniBrand">${star} KODA STUDIO</span>${btn('studioLang',ar?'EN':'عربي','studioLang')}</div>
   <div class="stage"><div class="spinbox"><canvas tabindex="0" width="680" height="680" aria-label="${T('Drag to rotate your garment or use the arrow keys.','اسحب عشان تلف القطعة أو استخدم أسهم الكيبورد.')}"></canvas></div><p class="loadingModel" role="status">${T('Loading 3D preview…','بنحمّل المعاينة المجسمة…')}</p></div>
   <div class="stageBottom">
    <span class="dragLabel">${icon('spin',22)}${T('Drag to rotate','اسحب عشان تلف القطعة')}</span>
    <div class="areas" role="group" aria-label="${T('Print area','مكان الطباعة')}"></div>
   </div>
  </div>
  <div class="editControls">
   <div class="studioTop"><div><h2>${garmentLabel(d.kind)}</h2><span class="subtitle">${presetLabel(d.id)}</span></div>
    ${btn('restart',T('Change','تغيير'),'link')}</div>
   <div class="between garmentTone"><div class="label">${T('Color','اللون')}<span id="toneName">${toneName(des.tone)}</span></div>
   <div class="colorRow">${shades.map((v,i)=>btn('tone:'+i,'','swatch',`aria-pressed="${des.tone===i}" style="--swatch:${v}" title="${toneName(i)}" aria-label="${toneName(i)}"`)).join('')}</div></div>
   <div id="editor"></div>
   <div class="sizes">${choices(des.size)}</div>
   <div role="status" id="studioStatus"></div>
   <div class="finish">${btn('download',icon('save',18)+T('Preview','معاينة'),'line')}${btn('store',T('Add to bag','أضف للحقيبة'),'primary')}</div>
   <p class="hint privacy">${T('Only the visible print area is saved. Your uploads stay on this device.','بيتسجّل الجزء الظاهر جوه مساحة الطباعة بس. صورك بتفضل على جهازك.')}</p>
  </div></div>`,true)
 dialog.classList.add('studioDialog')
 displayAreas();editor()
 desk=studioView($('.stage'),des,face,j=>{
  if(face!==j){face=j;editor();$('.editControls').scrollTop=0;$('#studioStatus').textContent=''}
  displayAreas()
 },()=>{
  const error=$('.loadingModel')
  if(error)error.innerHTML=T('Could not load the piece. ','تعذّر تحميل القطعة. ')+btn('retry',T('Try again','جرّب تاني'),'link')
 })
}
function displayAreas(){
 const el=$('.areas')
 if(!el)return
 const js=StudioMesh.areas(des.kind)
 if(!el.children.length)el.innerHTML=js.map(j=>btn('region:'+j,region(j),'zone')).join('')
 ;[...el.children].forEach((b,i)=>{
  const j=js[i],p=hasPrint(des.sides[j])
  b.setAttribute('aria-pressed',face===j)
  b.setAttribute('aria-label',region(j)+(p?T(' · printed',' · عليها طبعة'):''))
  b.classList.toggle('printed',p)
 })
}
function editor(){
 const f=des.sides[face],hasArt=f.mark>=0||f.art,arm=face===2||face===3
 const named=des.id===3&&face===1
 const graphic=`<div class="between printLabel"><div class="label">${T('Artwork','الرسمة')}</div>${hasArt?btn('erase',T('Remove image','امسح الرسمة'),'link'):''}</div>
 <div class="prints"><label class="upload" tabindex="0" role="button">${icon('upload',17)}${f.art?T('Replace','غيّر الصورة'):T('Upload','ارفع صورة')}<input id="upload" type="file" accept="image/png,image/jpeg,image/webp" hidden></label>
 ${[0,1,2,3].map(i=>btn('mark:'+i,`<img src="${asset(marks[i][0])}" alt="" width="42" height="42" class="decalThumb decal${i}">`,'print',`aria-pressed="${!f.art&&f.mark===i}" aria-label="${T(['Golden Glyphs','Palestine','Keffiyeh','Logo'],['ذهبي','فلسطين','كوفية','الشعار'])[i]}"`)).join('')}</div>`
 const word=`<label class="label" for="word">${named?T('Name on the back','اسمك على الظهر'):T('Text','النص')}</label>
 <div class="inputRow"><input class="word" id="word" type="text" maxlength="35" value="${safe(f.txt)}" placeholder="${T('Add a name or phrase','اكتب اسم أو جملة')}" dir="auto" autocomplete="off">
 <input aria-label="${T('Text color','لون النص')}" type="color" data-n="txtColor" value="${f.txtColor}"></div>`
 $('#editor').innerHTML=`<div class="zoneHead"><div><b>${region(face)}</b>
 <span>${face>3?T('Print stays clear of the zipper.','الطباعة بعيدة عن السوستة.'):arm?T('Each sleeve has its own design.','كل كم له تصميم مستقل.'):T('Select another area on the preview to edit it.','اختار مكان تاني تحت القطعة عشان تعدّله.')}</span></div>
 ${hasPrint(f)?btn('resetZone',icon('reset',17),'zoneReset',`aria-label="${T('Reset area','استرجاع الأصل')}" title="${T('Reset area','استرجاع الأصل')}"`):''}</div>
 ${named?word+graphic:graphic+word}
 <details class="settings" ${!hasArt&&!f.txt?'hidden':''}>
 <summary>${icon('sliders',16)}${T('Size, position & rotation','الحجم والمكان والدوران')}${icon('chev',17)}</summary>
 ${hasArt?`<div class="ranges"><b>${T('Artwork','الرسمة')}</b>${slider('scale',T('Scale','الحجم'),f.scale,10,165,'%')}${slider('x',T('Horizontal','أفقي'),f.x,5,95)}${slider('y',T('Vertical','رأسي'),f.y,5,95)}${slider('angle',T('Rotation','الدوران'),f.angle,-180,180,'°')}</div>`:''}
 <div class="ranges" id="txtOptions" ${f.txt?'':'hidden'}><b>${T('Text','النص')}</b>${slider('txtSize',T('Text size','حجم النص'),f.txtSize,25,170)}${slider('txtX',T('Horizontal','أفقي'),f.txtX,5,95)}${slider('txtY',T('Vertical','رأسي'),f.txtY,5,95)}${slider('txtAngle',T('Rotation','الدوران'),f.txtAngle,-180,180,'°')}</div>
 </details>
 ${arm?btn('copySleeve',T('Copy to the other sleeve','انسخ للكم التاني'),'link cloneArm',hasPrint(f)?'':'hidden'):''}`
 if(named)$('#word').onfocus=e=>{if(['YOUR NAME','اسمك'].includes(e.target.value))e.target.select()}
 syncSave()
}
function syncSave(){
 const b=$('[data-do=store]'),has=StudioMesh.areas(des.kind).some(j=>hasPrint(des.sides[j]))
 b.disabled=!des.size||!has
 b.textContent=!has?T('Add a print','ضيف طبعة'):des.size?(edited>=0?T('Update bag','حدّث الحقيبة'):T('Add to bag','أضف للحقيبة')):T('Choose size','اختار المقاس')
 $('[data-do=download]').disabled=!has
 displayAreas()
}
function changeInk(){
 if(!inStudio())return
 changed=true
 $('#studioStatus').textContent=''
 const f=des.sides[face]
 $('.settings').hidden=!hasPrint(f)
 syncSave();desk.set(des)
}
function refreshPrint(){if(inStudio()){editor();changeInk()}}
function guardChange(message,ok,action){
 const box=document.createElement('div')
 box.className='askStudio'
 box.innerHTML=`<div role="alertdialog" aria-label="${safe(message)}"><p>${safe(message)}</p>${btn(action,ok,'primary full') }${btn('stay',T('Keep editing','كمّل التعديل'),'line full')}</div>`
 $('.editorView').inert=true;dialog.append(box);$('button',box).focus({preventScroll:true})
}
function closeGuard(){
 $('.askStudio')?.remove();const ed=$('.editorView');if(ed)ed.inert=false
}
function bagTitle(d){return ar?garmentLabel(d.kind)+' مخصص':'Custom '+garmentLabel(d.kind).toLowerCase()}
async function saveDraftSheet(d){
 const mesh=await StudioMesh.load(d.kind),c=await atlasFor(d)
 const art=c.getImageData(0,0,c.canvas.width,c.canvas.height)
 const n=812,out=makeSurface(1680,1920),ctx=out.getContext('2d'),temp=makeSurface(n),p=temp.getContext('2d')
 ctx.fillStyle='#f5f3ea';ctx.fillRect(0,0,out.width,out.height)
 ctx.fillStyle='#191914';ctx.textAlign='left';ctx.font='bold 49px DM,Arial'
 ctx.fillText('KODA DISTRICT',60,77)
 ctx.font='bold 31px DM,Arial';ctx.textAlign='right'
 ctx.fillText([garmentLabel(d.kind),toneName(d.tone),d.size].filter(Boolean).join('   /   '),1620,74)
 ctx.fillRect(60,104,1560,3)
 ctx.fillStyle='#f6b82c';ctx.fillRect(60,104,230,8)
 ctx.textAlign='center'
 const views=[0,1,2,3]
 for(let j of views){
  await new Promise(res=>setTimeout(res,0))
  const pixels=StudioMesh.paint3(mesh,art,n,StudioMesh.views[j],0,tones[d.tone])
  p.putImageData(new ImageData(pixels,n,n),0,0)
  const x=40+j%2*810,y=120+Math.floor(j/2)*854
  ctx.drawImage(temp,x,y,790,790)
  ctx.fillStyle='#191914';ctx.font='bold 30px DM,Arial'
  ctx.fillText(region(j),x+395,y+818)
 }
 ctx.fillRect(60,1837,1560,2)
 ctx.font='26px DM,Arial';ctx.fillText(T('CUSTOM STUDIO   /   DESIGN PREVIEW','استوديو كودا   /   معاينة التصميم'),840,1888)
 return out
}

function copyDesign(o){return {...o,sides:o.sides.map(v=>({...v}))}}
function put(item,n=-1){
 if(n>=0)bag[n]=item;else bag.push(item)
 $('.counter').textContent=bag.length
 openBag()
}
function openBag(){
 const content=bag.map((item,n)=>`<div class="lineItem"><img width="105" height="105" alt="" src="${item.thumb}"><div><strong>${item.design?bagTitle(item.design):title(item.id)}</strong>
 <p>${toneName(item.tone)} · ${item.size}</p>
 ${item.design?btn('revise:'+n,T('Edit design','تعديل التصميم'),'link'):''}</div>${ib('remove:'+n,'trash',T('Remove','حذف'))}</div>`).join('')
 sheet(T('Your bag','حقيبة التسوق'),(bag.length?content+`<p class="hint">${T('Preview bag only. Orders and payments are not active.','الحقيبة للمعاينة فقط. الطلب والدفع غير مفعّلين.')}</p>`:`<p>${T('Your bag is empty.','حقيبتك فاضية.')}</p>`)+btn('shop',T('Continue shopping','كمّل التسوق'),'primary'))
}
function favorites(){
 sheet(T('Favorites','المفضلة'),`<div class="grid" id="favorites">${saved.size?[...saved].map(tile).join(''):`<p class="empty">${T('Tap a heart to save a design here.','اضغط على القلب عشان تحفظ التصميم هنا.')}</p>`}</div>`)
}
function search(q=''){
 const ids=productList.map((_,i)=>i).filter(i=>[...productList[i],'koda',i<2?'t-shirt tee تيشيرت':'hoodie هودي',i===3?'white أبيض':'black أسود'].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 $('#matches').innerHTML=ids.length?ids.map(tile).join(''):`<p class="empty">${T('No matching pieces.','مفيش نتائج مطابقة.')}</p>`
}
function go(id){if(dialog.open)dialog.close();$(id).scrollIntoView()}

dialog.addEventListener('cancel',e=>{if($('.askStudio')){e.preventDefault();closeGuard()}})
dialog.addEventListener('close',()=>{if(dialog.open)return;remember();lastPreview=null;desk?.destroy();desk=null;serial++})
dialog.addEventListener('click',e=>{const a=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom))dialog.close()})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.id==='searchBox')search(t.value)
 if(t.id==='word'){
  const f=des.sides[face];f.txt=t.value;$('#txtOptions').hidden=!t.value
  if($('.cloneArm'))$('.cloneArm').hidden=!hasPrint(f)
  changeInk()
 }
 if(t.dataset.n){
  const f=des.sides[face],n=t.dataset.n
  f[n]=t.type==='color'?t.value:Number(t.value)
  if(t.type==='range')t.nextElementSibling.textContent=t.value+(n.toLowerCase().endsWith('angle')?'°':n==='scale'?'%':'')
  changeInk()
 }
})
document.addEventListener('change',async e=>{
 const t=e.target
 if(t.id==='color'){col=t.value;populate()}
 if(t.id==='upload'&&t.files.length){
  const file=t.files[0],job=++serial,selected=face
  const status=$('#studioStatus')
  if(file.size>15*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){status.textContent=T('Choose a PNG, JPEG or WebP up to 15 MB.','اختار PNG أو JPEG أو WebP بحد أقصى ١٥ ميجا.');return}
  const uri=URL.createObjectURL(file)
  try{
   const img=new Image();img.src=uri;await img.decode()
   if(job!==serial||!$('#editor'))return
   const k=Math.min(1,1400/Math.max(img.width,img.height))
   const dest=makeSurface(Math.max(1,Math.round(img.width*k)),Math.max(1,Math.round(img.height*k)))
   dest.getContext('2d').drawImage(img,0,0,dest.width,dest.height)
   const f=des.sides[selected]
   if(!f.art&&f.mark<0){f.scale=f.txt?69:88;f.y=f.txt?36:50;if(f.txtY===50)f.txtY=85}
   Object.assign(f,{mark:-1,art:dest,original:file})
   refreshPrint();status.textContent=''
  }catch{status.textContent=T('That file could not be opened. Try another photo.','الصورة ما فتحتش. جرّب صورة تانية.')}
  finally{URL.revokeObjectURL(uri)}
 }
})
document.addEventListener('keydown',e=>{if(e.target.matches('.upload')&&[' ','Enter'].includes(e.key)){e.preventDefault();$('#upload').click()}})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]');if(!b)return
 const [a,v]=b.dataset.do.split(':'),n=Number(v)
 switch(a){
 case 'lang':ar=!ar;home();break
 case 'menu':sheet(T('Menu','القائمة'),`<div class="routes">${btn('shop',T('Shop','المتجر'))}${btn('look',T('Lookbook','المعرض'))}${btn('studio',T('Custom Studio','صمّم قطعتك'))}${btn('search',T('Search','البحث'))}${btn('saved',T('Favorites','المفضلة'))}</div>`);break
 case 'search':sheet(T('Search','بحث'),`<input class="word" id="searchBox" type="search" placeholder="${T('Search designs, colors or pieces','ابحث بالاسم أو اللون أو النوع')}"><div class="grid" id="matches"></div>`);search();$('#searchBox').focus();break
 case 'close':dialog.close();break
 case 'shop':go('#shop');break
 case 'look':go('#lookbook');break
 case 'skip':go('#footer');break
 case 'prev':change(idx-1);break
 case 'next':change(idx+1);break
 case 'pick':change(n);break
 case 'turn':hero.flip();break
 case 'make':startStudio(0,idx);break
 case 'featured':detail(idx===2?8:idx);break
 case 'tab':kind=v;showAll=false;populate();break
 case 'clear':kind='all';col='all';$('#color').value='all';populate();break
 case 'more':showAll=!showAll;populate();if(!showAll)go('#shop');break
 case 'like':
  if(saved.has(n))saved.delete(n);else saved.add(n)
  all(`[data-do="like:${n}"]`).forEach(x=>x.setAttribute('aria-pressed',saved.has(n)))
  if($('#favorites'))favorites()
  break
 case 'saved':favorites();break
 case 'bag':openBag();break
 case 'remove':bag.splice(n,1);$('.counter').textContent=bag.length;openBag();break
 case 'see':detail(n);break
 case 'size':
  all('.size').forEach(x=>x.setAttribute('aria-pressed',x.dataset.do==='size:'+v))
  if($('#editor')){des.size=v;changed=true;syncSave()}
  else{selSize=v;const add=$('[data-do=add]');add.disabled=false;add.textContent=T('Add to bag','أضف للحقيبة')}
  break
 case 'add':
  if(selSize)put({size:selSize,id:active,thumb:active===8?studioArt(0,2):asset(productList[active][0]),tone:active===3?2:0})
  break
 case 'studio':startStudio();break
 case 'personalize':startStudio(active<2||active===8?0:1,active<2?active:active===8?2:0,selSize);break
 case 'piece':baseKind=n;studioStart(screenMode==='templates');$('[data-do="piece:'+n+'"]').focus({preventScroll:true});break
 case 'ways':studioStart();break
 case 'templates':studioStart(true);break
 case 'preset':startDesign(n);break
 case 'region':desk.turn(n);break
 case 'studioLang':ar=!ar;home();openStudio(des,edited,face,changed);break
 case 'retry':openStudio(des,edited,face,changed);break
 case 'resume':if(activeDraft)openStudio(activeDraft.data,-1,activeDraft.face,true);break
 case 'restart':
  if(changed||edited>=0)guardChange(T('Start a new design? Your current edits will be set aside.','تبدأ تصميم جديد؟ هنسيب التعديلات الحالية ونرجع للاختيارات.'),T('Change design','غيّر التصميم'),'newDesign')
  else startStudio(des.kind,Math.max(des.id,0),des.size)
  break
 case 'newDesign':remember();closeGuard();startStudio(des.kind,Math.max(des.id,0),des.size);break
 case 'stay':closeGuard();break
 case 'copySleeve':
  if(hasPrint(des.sides[5-face])){guardChange(T('Replace the print on the other sleeve?','تستبدل الطبعة اللي على الكم التاني؟'),T('Replace','استبدل'),'mirror');break}
 case 'mirror':{
  closeGuard()
  const other=5-face;des.sides[other]={...des.sides[face]};refreshPrint();desk.turn(other);break
 }
 case 'resetZone':{
  const f={...studioPreset(des.kind,des.id).sides[face]}
  if(des.id===3&&face===1&&ar)f.txt='اسمك'
  f.txtColor=[1,2].includes(des.tone)?'#171717':'#ffffff'
  des.sides[face]=f;refreshPrint();break
 }
 case 'original':$('.original').hidden=false;all('.toggle').forEach(x=>x.setAttribute('aria-pressed',x===b));break
 case 'side':if($('.original'))$('.original').hidden=true;desk.turn(n);break
 case 'tone':{
  const wasLight=[1,2].includes(des.tone),isLight=[1,2].includes(n)
  des.tone=n
  if(wasLight!==isLight)des.sides.forEach(s=>{if(['#ffffff','#171717'].includes(s.txtColor))s.txtColor=isLight?'#171717':'#ffffff'})
  $('#toneName').textContent=toneName(n)
  $('[data-n=txtColor]').value=des.sides[face].txtColor
  all('.swatch').forEach((x,i)=>x.setAttribute('aria-pressed',n===i))
  changeInk();break
 }
 case 'erase':Object.assign(des.sides[face],{art:null,original:null,mark:-1});refreshPrint();break
 case 'mark':{
  const f=des.sides[face]
  const keep=f.art||f.mark>=0
  if(!keep){Object.assign(f,{x:50,y:f.txt?37:50,scale:f.txt?70:88,angle:0});if(f.txtY===50)f.txtY=85}
  Object.assign(f,{art:null,original:null,mark:n});refreshPrint();break
 }
 case 'bundle':{
  if(!lastPreview||!des)break
  const status=$('.delivery p'),shot=lastPreview,job=++serial
  b.disabled=true
  status.textContent=T('Preparing files…','بنجهز الملفات…')
  try{
   const pack=await designBundle(copyDesign(des),shot)
   if(job!==serial||shot!==lastPreview)return
   const link=document.createElement('a')
   const url=URL.createObjectURL(pack)
   link.href=url;link.download='KODA-design.zip';document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
   status.textContent=T('Check measurements before printing.','راجع مقاسات الطباعة قبل التنفيذ.')
  }catch{status.textContent=T('Could not prepare files. Try again.','تعذّر تجهيز الملفات، جرّب تاني.')}
  finally{b.disabled=false}
  break
 }
 case 'dismiss':lastPreview=null;$('.exportSheet').remove();$('.editorView').hidden=false;dialog.scrollTop=0;break
 case 'revise':openStudio(bag[n].design,n);break
 case 'download':
 case 'store':{
  if(!StudioMesh.areas(des.kind).some(j=>hasPrint(des.sides[j]))||(a==='store'&&!des.size))break
  const data=copyDesign(des),job=++serial
  const root=$('.editorView')
  root.inert=true;$('#studioStatus').textContent=T('Preparing preview…','بنجهز المعاينة…')
  try{
   const out=await saveDraftSheet(data)
   if(job!==serial||!inStudio()||!dialog.open)return
   if(a==='download'){
    lastPreview=out;const url=out.toDataURL('image/png')
    const sheet=document.createElement('section')
    sheet.className='exportSheet'
    sheet.innerHTML=`<h2>${T('YOUR DESIGN','تصميمك')}</h2><img alt="${T('Front, back and sleeve previews','معاينة الأمام والظهر والأكمام')}" src="${url}"><div class="finish"><a class="primary" href="${url}" download="KODA-Custom.png">${icon('save',20)} ${T('Download PNG','نزّل الصورة')}</a>${btn('dismiss',T('Keep editing','كمّل التعديل'),'line')}</div><div class="delivery">${btn('bundle',icon('save',16)+T('Download design files (.zip)','نزّل ملفات التصميم (ZIP)'),'link')}<p role="status"></p></div><p class="hint">${T('On mobile you can also press and hold the image to save.','على الموبايل تقدر تضغط مطوّلًا على الصورة لحفظها.')}</p>`
    $('#studioStatus').textContent=''
    root.hidden=true;dialog.appendChild(sheet);dialog.scrollTop=0
    $('.exportSheet a').focus({preventScroll:true})
   }else{
    const small=makeSurface(420,480);small.getContext('2d').drawImage(out,0,0,420,480)
    if(edited===-1)activeDraft=null
    changed=false
    put({size:data.size,tone:data.tone,design:data,thumb:small.toDataURL('image/webp',.91)},edited)
   }
  }catch(err){if(inStudio())$('#studioStatus').textContent=T('Please try saving again.','حاول حفظ المعاينة مرة تانية.')}
  finally{root.inert=false}
  break
 }

 case 'scene':if(n===passPos)detail(sequence[n]);else release.jump(n);break
 case 'last':release.jump(passPos-1);break
 case 'forward':release.jump(passPos+1);break
 }
})
function deepLink(){
 if(location.hash==='#studio'||location.hash==='#studio-ar'){
  if(location.hash==='#studio-ar'&&!ar){ar=true;home()}
  if(!dialog.open)startStudio()
 }
}
home();deepLink()
window.addEventListener('hashchange',deepLink)
})();
