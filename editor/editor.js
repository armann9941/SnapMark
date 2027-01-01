const canvas=document.getElementById("canvas"),ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id);
let tool="select",drawing=false,start=null,current=null,selected=null,objects=[],history=[],redoStack=[],baseCanvas=document.createElement("canvas"),zoom=1,markerNumber=1,saveTimer=null;

function toast(message){$("toast").textContent=message;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800)}
function getPoint(event){const r=canvas.getBoundingClientRect();return{x:(event.clientX-r.left)*canvas.width/r.width,y:(event.clientY-r.top)*canvas.height/r.height}}
function clone(value){return JSON.parse(JSON.stringify(value))}
function snapshot(){history.push(clone(objects));if(history.length>50)history.shift();redoStack=[]}
function pointInObject(p,o){const x=o.x,y=o.y,w=o.w||40,h=o.h||40;return p.x>=Math.min(x,x+w)&&p.x<=Math.max(x,x+w)&&p.y>=Math.min(y,y+h)&&p.y<=Math.max(y,y+h)}

function setCanvasSize(width,height){canvas.width=Math.max(1,width);canvas.height=Math.max(1,height);baseCanvas.width=canvas.width;baseCanvas.height=canvas.height}
function setBaseSource(source){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{setCanvasSize(image.naturalWidth,image.naturalHeight);baseCanvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);baseCanvas.getContext("2d").drawImage(image,0,0);render();resolve();};image.onerror=()=>reject(new Error("Could not decode captured image"));image.src=source})}
function copyBaseToContext(targetContext){targetContext.clearRect(0,0,targetContext.canvas.width,targetContext.canvas.height);targetContext.drawImage(baseCanvas,0,0)}

function drawObject(target,o){
  const c=target, context=target.canvas===canvas?ctx:c;
  context.save();context.globalAlpha=(o.opacity||100)/100;context.strokeStyle=o.color||"#8b72ff";context.fillStyle=o.color||"#8b72ff";context.lineWidth=o.size||4;context.lineCap="round";context.lineJoin="round";
  if(o.type==="pen"){context.beginPath();o.points.forEach((p,i)=>i?context.lineTo(p.x,p.y):context.moveTo(p.x,p.y));context.stroke()}
  if(o.type==="arrow"){context.beginPath();context.moveTo(o.x,o.y);context.lineTo(o.x2,o.y2);context.stroke();const a=Math.atan2(o.y2-o.y,o.x2-o.x),len=12+(o.size||4)*2;context.beginPath();context.moveTo(o.x2,o.y2);context.lineTo(o.x2-len*Math.cos(a-.48),o.y2-len*Math.sin(a-.48));context.moveTo(o.x2,o.y2);context.lineTo(o.x2-len*Math.cos(a+.48),o.y2-len*Math.sin(a+.48));context.stroke()}
  if(o.type==="rect"||o.type==="ellipse"){const x=Math.min(o.x,o.x2),y=Math.min(o.y,o.y2),w=Math.abs(o.x2-o.x),h=Math.abs(o.y2-o.y);context.beginPath();if(o.type==="ellipse")context.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);else context.rect(x,y,w,h);context.stroke()}
  if(o.type==="text"){context.font=`bold ${o.fontSize||28}px ${o.font||"Inter"}`;context.fillText(o.text,o.x,o.y)}
  if(o.type==="highlight"){context.globalAlpha=(o.opacity||35)/100;context.fillRect(o.x,o.y,o.x2-o.x,o.y2-o.y)}
  if(o.type==="blur"){context.save();context.beginPath();context.rect(o.x,o.y,o.w,o.h);context.clip();context.filter=`blur(${o.intensity||12}px)`;context.drawImage(baseCanvas,o.x,o.y,o.w,o.h,o.x,o.y,o.w,o.h);context.restore()}
  if(o.type==="redaction"){context.globalAlpha=1;context.fillStyle=o.color||"#111111";context.fillRect(o.x,o.y,o.w,o.h)}
  if(o.type==="marker"){const r=o.r||24;context.beginPath();context.arc(o.x,o.y,r,0,Math.PI*2);context.fillStyle=o.color||"#ed5a67";context.globalAlpha=1;context.fill();context.strokeStyle="#fff";context.lineWidth=3;context.stroke();context.fillStyle="#fff";context.font=`bold ${Math.max(12,r)}px Arial`;context.textAlign="center";context.textBaseline="middle";context.fillText(o.number,o.x,o.y)}
  if(o.type==="callout"){const w=o.w||180,h=o.h||70;context.globalAlpha=(o.opacity||100)/100;context.fillStyle=o.fill||"#1f2027";context.strokeStyle=o.color||"#8b72ff";context.lineWidth=o.size||3;context.beginPath();context.roundRect(o.x,o.y,w,h,10);context.fill();context.stroke();context.fillStyle=o.textColor||"#ffffff";context.font=`${o.fontSize||18}px ${o.font||"Inter"}`;const words=o.text.split(" "),lines=[];let line="";words.forEach(word=>{const test=(line+" "+word).trim();if(context.measureText(test).width>w-20&&line){lines.push(line);line=word}else line=test});lines.push(line);lines.forEach((line,i)=>context.fillText(line,o.x+10,o.y+25+i*(o.fontSize||18)*1.15))}
  context.restore();
}
function render(){
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(baseCanvas,0,0);
  objects.forEach(o=>drawObject(ctx,o));
  if(selected){ctx.save();ctx.strokeStyle="#a98cff";ctx.setLineDash([6,4]);ctx.lineWidth=2;const b=getBounds(selected);ctx.strokeRect(b.x-5,b.y-5,b.w+10,b.h+10);ctx.restore()}
}
function getBounds(o){if(o.type==="rect"||o.type==="ellipse"||o.type==="highlight")return{x:Math.min(o.x,o.x2),y:Math.min(o.y,o.y2),w:Math.abs(o.x2-o.x),h:Math.abs(o.y2-o.y)};if(o.type==="blur"||o.type==="redaction"||o.type==="callout")return{x:o.x,y:o.y,w:o.w,h:o.h};if(o.type==="arrow")return{x:Math.min(o.x,o.x2),y:Math.min(o.y,o.y2),w:Math.abs(o.x2-o.x),h:Math.abs(o.y2-o.y)};if(o.type==="marker")return{x:o.x-(o.r||24),y:o.y-(o.r||24),w:(o.r||24)*2,h:(o.r||24)*2};if(o.type==="text")return{x:o.x,y:o.y-30,w:Math.max(50,(o.text||"").length*(o.fontSize||28)*.55),h:(o.fontSize||28)+10};if(o.type==="pen"){const xs=o.points.map(p=>p.x),ys=o.points.map(p=>p.y);return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}}return{x:o.x,y:o.y,w:40,h:40}}

function undo(){if(history.length<1)return;redoStack.push(clone(objects));objects=history.pop()||[];selected=null;render();toast("Undo")}
function redo(){if(!redoStack.length)return;history.push(clone(objects));objects=redoStack.pop();selected=null;render();toast("Redo")}

function startObject(p){const common={x:p.x,y:p.y,x2:p.x,y2:p.y,color:$("color").value,size:+$("size").value,opacity:+$("opacity").value};
if(tool==="crop")return{type:"crop",x:p.x,y:p.y,x2:p.x,y2:p.y,color:"#ffffff",size:2,opacity:100};
if(tool==="pen")return{type:"pen",color:common.color,size:common.size,opacity:common.opacity,points:[p]};
if(tool==="arrow")return{type:"arrow",...common};
if(tool==="rect")return{type:"rect",...common};
if(tool==="ellipse")return{type:"ellipse",...common};
if(tool==="highlight")return{type:"highlight",...common,opacity:35};
if(tool==="blur")return{type:"blur",x:p.x,y:p.y,w:1,h:1,intensity:12,color:$("color").value};
if(tool==="redaction")return{type:"redaction",x:p.x,y:p.y,w:1,h:1,color:"#111111"};
if(tool==="callout")return{type:"callout",x:p.x,y:p.y,w:180,h:70,text:"Callout",color:$("color").value,fill:"#1f2027",textColor:"#ffffff",size:+$("size").value,font:$("font").value,fontSize:+$("fontSize").value,opacity:+$("opacity").value};
return null}
canvas.addEventListener("pointerdown",e=>{
  const p=getPoint(e);
  if(tool==="text"){const text=prompt("Enter text","Text");if(text){snapshot();objects.push({type:"text",x:p.x,y:p.y,text,color:$("color").value,font:$("font").value,fontSize:+$("fontSize").value,opacity:+$("opacity").value});selected=objects[objects.length-1];render();queueSave()}return}
  if(tool==="marker"){snapshot();objects.push({type:"marker",x:p.x,y:p.y,r:+$("size").value*3+12,number:markerNumber++,color:$("color").value});selected=objects[objects.length-1];render();queueSave();return}
  if(tool==="select"){selected=objects.slice().reverse().find(o=>pointInObject(p,o))||null;start=p;current=selected?clone(selected):null;drawing=!!selected;render();return}
  drawing=true;start=p;snapshot();current=startObject(p);if(current)objects.push(current);canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove",e=>{
  const p=getPoint(e);
  if(tool==="select"&&selected&&drawing){const dx=p.x-start.x,dy=p.y-start.y;Object.assign(selected,clone(current));moveObject(selected,dx,dy);render()}
  else if(drawing&&current){
    if(current.type==="pen")current.points.push(p);
    else if(current.type==="blur"||current.type==="redaction"){current.x=Math.min(start.x,p.x);current.y=Math.min(start.y,p.y);current.w=Math.abs(p.x-start.x);current.h=Math.abs(p.y-start.y)}
    else if(current.type==="callout"){current.w=Math.max(40,Math.abs(p.x-start.x));current.h=Math.max(40,Math.abs(p.y-start.y));current.x=Math.min(start.x,p.x);current.y=Math.min(start.y,p.y)}
    else {current.x2=p.x;current.y2=p.y}
    render();
  }
});
canvas.addEventListener("pointerup",e=>{
  if(drawing&&tool==="crop"&&current){
    const p=getPoint(e),x=Math.min(start.x,p.x),y=Math.min(start.y,p.y),w=Math.abs(p.x-start.x),h=Math.abs(p.y-start.y);
    objects.splice(objects.indexOf(current),1);
    if(w>2&&h>2){const cut=document.createElement("canvas");cut.width=w;cut.height=h;cut.getContext("2d").drawImage(baseCanvas,x,y,w,h,0,0,w,h);const source=cut.toDataURL("image/png");objects=[];setBaseSource(source).then(()=>queueSave());toast("Crop applied")}
    else render();
    drawing=false;return;
  }
  if(drawing){drawing=false;queueSave();toast(tool==="blur"?"Preview applied; export permanently blurs it":tool==="redaction"?"Redaction is permanent in exported images":"Added "+tool)}else if(tool==="select"&&selected){drawing=false;queueSave()}
});
function moveObject(o,dx,dy){if(o.type==="pen")o.points.forEach(p=>{p.x+=dx;p.y+=dy});else if(o.type==="arrow"||o.type==="rect"||o.type==="ellipse"||o.type==="highlight"||o.type==="text"){o.x+=dx;o.y+=dy;if(o.x2!=null)o.x2+=dx;if(o.y2!=null)o.y2+=dy}else{o.x+=dx;o.y+=dy}}

document.querySelectorAll(".tool").forEach(b=>b.addEventListener("click",()=>{tool=b.dataset.tool;document.querySelectorAll(".tool").forEach(x=>x.classList.toggle("active",x===b));canvas.style.cursor=tool==="select"?"default":"crosshair"}));
$("undo").onclick=undo;$("redo").onclick=redo;
$("deleteSelected").onclick=()=>{if(!selected)return;snapshot();objects.splice(objects.indexOf(selected),1);selected=null;render();queueSave()};
$("bringForward").onclick=()=>{if(!selected)return;const i=objects.indexOf(selected);if(i<objects.length-1){snapshot();objects.splice(i,1);objects.push(selected);render();queueSave()}};
$("sendBackward").onclick=()=>{if(!selected)return;const i=objects.indexOf(selected);if(i>0){snapshot();objects.splice(i,1);objects.splice(i-1,0,selected);render();queueSave()}};
$("zoomIn").onclick=()=>setZoom(zoom+.25);$("zoomOut").onclick=()=>setZoom(Math.max(.25,zoom-.25));
function setZoom(v){zoom=v;$("zoomLabel").textContent=Math.round(v*100)+"%";canvas.style.width=(canvas.width*v)+"px";canvas.style.height=(canvas.height*v)+"px"}

function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open("SnapMarkDB",1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("screenshots"))db.createObjectStore("screenshots",{keyPath:"id"});if(!db.objectStoreNames.contains("projects"))db.createObjectStore("projects",{keyPath:"id"});if(!db.objectStoreNames.contains("tutorials"))db.createObjectStore("tutorials",{keyPath:"id"})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function dbPut(store,value){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).put(value);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)})}
async function dbGet(store,id){const db=await openDB();return new Promise((resolve,reject)=>{const req=db.transaction(store,"readonly").objectStore(store).get(id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function saveProject(show=true){const params=new URLSearchParams(location.search);const id=params.get("project")||"project-"+Date.now();const blob=await canvasToBlob("png",1);const image=await blobToDataURL(blob);const record={id,name:$("fileLabel").textContent,updatedAt:new Date().toISOString(),image,objects:clone(objects),baseWidth:canvas.width,baseHeight:canvas.height};await dbPut("projects",record);await chrome.storage.local.set({snapmarkAutoSave:{id,updatedAt:record.updatedAt}});if(show)toast("Project saved")}
async function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>saveProject(false).catch(()=>{}),1500)}
$("saveProject").onclick=()=>saveProject(true);

async function stitchSections(sections,pageWidth,pageHeight,viewportHeight){
  if(!sections.length||pageWidth<1||pageHeight<1)throw new Error("The full-page capture is empty.");
  const firstImage=await loadImage(sections[0].dataUrl);
  const firstViewportWidth=sections[0].viewportWidth||pageWidth;
  const scale=firstImage.naturalWidth/firstViewportWidth;
  const out=document.createElement("canvas");
  out.width=Math.round(pageWidth*scale);
  out.height=Math.round(pageHeight*scale);
  if(out.width>32767||out.height>32767||out.width*out.height>268000000)throw new Error("Page is too large to stitch safely.");
  const oc=out.getContext("2d");
  if(!oc)throw new Error("Could not create the full-page image.");
  oc.fillStyle="#fff";
  oc.fillRect(0,0,out.width,out.height);

  for(let i=0;i<sections.length;i++){
    const section=sections[i];
    const image=i===0?firstImage:await loadImage(section.dataUrl);
    const sectionScale=image.naturalWidth/(section.viewportWidth||firstViewportWidth);
    const sectionY=section.y??i*Math.floor(viewportHeight*.82);
    if(sectionY>=pageHeight)continue;
    const sourceHeight=Math.min(image.naturalHeight,(pageHeight-sectionY)*sectionScale);
    const destinationWidth=(section.viewportWidth||firstViewportWidth)*scale;
    const destinationHeight=sourceHeight*scale/sectionScale;
    oc.drawImage(image,0,0,image.naturalWidth,sourceHeight,
      (section.x||0)*scale,sectionY*scale,destinationWidth,destinationHeight);
  }
  return out.toDataURL("image/png");
}
function loadImage(src){return new Promise((resolve,reject)=>{const i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=src})}
function canvasToBlob(format,quality){const mime=format==="jpeg"?"image/jpeg":format==="webp"?"image/webp":"image/png";return new Promise(resolve=>canvas.toBlob(resolve,mime,quality))}
function blobToDataURL(blob){return new Promise(resolve=>{const r=new FileReader;r.onload=()=>resolve(r.result);r.readAsDataURL(blob)})}

async function init(){
 const {snapmarkPending}=await chrome.storage.local.get("snapmarkPending");
 if(snapmarkPending?.sections){toast("Stitching full-page capture...");
   const stitched=await stitchSections(snapmarkPending.sections,snapmarkPending.pageWidth,snapmarkPending.pageHeight,snapmarkPending.viewportHeight);await setBaseSource(stitched);$("fileLabel").textContent="Full-page capture";history=[clone(objects)]}
 else if(snapmarkPending?.mode==="region"){
   await setBaseSource(snapmarkPending.dataUrl);
   const r=snapmarkPending.rect,v=snapmarkPending.viewport;
   const scaleX=v?.width?canvas.width/v.width:1,scaleY=v?.height?canvas.height/v.height:1;
   const x=Math.max(0,Math.min(canvas.width,Math.round(r.x*scaleX)));
   const y=Math.max(0,Math.min(canvas.height,Math.round(r.y*scaleY)));
   const width=Math.max(1,Math.min(canvas.width-x,Math.round(r.width*scaleX)));
   const height=Math.max(1,Math.min(canvas.height-y,Math.round(r.height*scaleY)));
   const cut=document.createElement("canvas");cut.width=width;cut.height=height;
   const cutContext=cut.getContext("2d");
   if(!cutContext)throw new Error("Could not crop the selected area.");
   cutContext.drawImage(canvas,x,y,width,height,0,0,width,height);
   await setBaseSource(cut.toDataURL("image/png"));$("fileLabel").textContent="Selected region"
 }else if(snapmarkPending?.dataUrl){await setBaseSource(snapmarkPending.dataUrl)}
 else {const stored=await chrome.storage.local.get("snapmarkRecovery");if(stored.snapmarkRecovery?.image)await setBaseSource(stored.snapmarkRecovery.image)}
 const params=new URLSearchParams(location.search);if(params.has("project")){const project=await dbGet("projects",params.get("project"));if(project){await setBaseSource(project.image);objects=project.objects||[];render();$("fileLabel").textContent=project.name||"Restored project"}}
 setZoom(1);
 if(snapmarkPending)await chrome.storage.local.remove("snapmarkPending");
}

$("download").onclick=()=>{$("exportWidth").value=canvas.width;$("exportHeight").value=canvas.height;$("exportDialog").showModal()};
$("confirmExport").onclick=async e=>{
 e.preventDefault();const format=$("exportFormat").value;const quality=+$("exportQuality").value/100;const width=+$("exportWidth").value||canvas.width,height=+$("exportHeight").value||canvas.height;
 const out=document.createElement("canvas");out.width=width;out.height=height;const oc=out.getContext("2d");
 const padding=+$("padding").value,bg=$("bgColor").value,preset=$("preset").value;
 if(format==="jpeg"){oc.fillStyle=bg;oc.fillRect(0,0,width,height)}
 else if(preset==="none"){oc.clearRect(0,0,width,height)}
 else {oc.fillStyle=bg;oc.fillRect(0,0,width,height)}
 let iw=canvas.width-0,ih=canvas.height,iw2=width-padding*2,ih2=height-padding*2;const scale=Math.min(iw2/iw,ih2/ih);iw*=scale;ih*=scale;const x=(width-iw)/2,y=(height-ih)/2;
 oc.save();if($("rounded").checked){oc.beginPath();oc.roundRect(x,y,iw,ih,20);oc.clip()}
 oc.drawImage(canvas,0,0,canvas.width,canvas.height,x,y,iw,ih);oc.restore();
 if(preset==="desktop"){oc.strokeStyle="#33343d";oc.lineWidth=12;oc.strokeRect(x-20,y-20,iw+40,ih+70);oc.fillStyle="#33343d";oc.fillRect(x+iw/2-35,y+ih+50,70,10)}
 if(preset==="phone"){oc.strokeStyle="#22232a";oc.lineWidth=26;oc.beginPath();oc.roundRect(x-30,y-30,iw+60,ih+60,45);oc.stroke()}
 const mime=format==="jpeg"?"image/jpeg":format==="webp"?"image/webp":"image/png";
 out.toBlob(async blob=>{
  if(!blob)return toast("Export failed");
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=$("exportName").value.replace(/[^a-z0-9-_]/gi,"-")+"."+({png:"png",jpeg:"jpg",webp:"webp"}[format]);a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  const dataUrl=await blobToDataURL(blob);await dbPut("screenshots",{id:"shot-"+Date.now(),name:$("exportName").value,dataUrl,date:new Date().toISOString(),format,folder:"All screenshots"}).catch(()=>{});await saveProject(false).catch(()=>{});toast("Screenshot exported");
 },mime,quality);$("exportDialog").close();
};
$("copy").onclick=async()=>{try{const blob=await canvasToBlob("png",1);await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);toast("Copied to clipboard")}catch(e){toast("Clipboard access requires HTTPS or a supported browser")}};
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?redo():undo()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();saveProject(true)}if(e.key==="Delete"||e.key==="Backspace")if(selected){e.preventDefault();$("deleteSelected").click()}});

init().catch(error=>{toast(error.message)});
