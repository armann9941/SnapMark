document.querySelectorAll("nav button").forEach(button=>{
  button.onclick=()=>{
    document.querySelectorAll("nav button").forEach(item=>item.classList.toggle("active",item===button));
    document.querySelectorAll(".tab").forEach(tab=>tab.classList.remove("active"));
    document.getElementById(button.dataset.tab).classList.add("active");
  };
});

let beforeImage=null,afterImage=null;
function loadFile(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=reject;
      image.src=reader.result;
    };
    reader.onerror=reject;
    reader.readAsDataURL(file);
  });
}
async function drawComparison(){
  if(!beforeImage||!afterImage)return;
  const canvas=document.getElementById("compareCanvas");
  const ctx=canvas.getContext("2d");
  const width=Math.max(beforeImage.naturalWidth,afterImage.naturalWidth);
  const height=Math.max(beforeImage.naturalHeight,afterImage.naturalHeight);
  canvas.width=document.getElementById("compareMode").value==="side"?width*2:width;
  canvas.height=height;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const mode=document.getElementById("compareMode").value;
  if(mode==="side"){
    ctx.drawImage(beforeImage,0,0);
    ctx.drawImage(afterImage,width,0);
  }else{
    ctx.drawImage(beforeImage,0,0);
    if(mode==="slider"){
      const percent=+document.getElementById("slider").value/100;
      ctx.save();
      ctx.beginPath();
      ctx.rect(width*(1-percent),0,width*percent,height);
      ctx.clip();
      ctx.drawImage(afterImage,0,0);
      ctx.restore();
      ctx.fillStyle="#ffffff";
      ctx.fillRect(width*(1-percent)-2,0,4,height);
    }else{
      ctx.drawImage(afterImage,0,0,width,height);
    }
  }
  document.getElementById("imageInfo").textContent=`Before ${beforeImage.naturalWidth}×${beforeImage.naturalHeight} · After ${afterImage.naturalWidth}×${afterImage.naturalHeight}`;
}
document.getElementById("beforeFile").onchange=async()=>{beforeImage=await loadFile(beforeFile.files[0]);drawComparison()};
document.getElementById("afterFile").onchange=async()=>{afterImage=await loadFile(afterFile.files[0]);drawComparison()};
document.getElementById("compareMode").onchange=drawComparison;
document.getElementById("slider").oninput=drawComparison;
document.getElementById("exportCompare").onclick=()=>{
  const canvas=document.getElementById("compareCanvas");
  canvas.toBlob(blob=>{
    if(!blob)return;
    const link=document.createElement("a");
    link.href=URL.createObjectURL(blob);
    link.download="snapmark-comparison.png";
    link.click();
  },"image/png");
};

document.getElementById("paletteFile").onchange=async()=>{
  const image=await loadFile(document.getElementById("paletteFile").files[0]);
  const canvas=document.getElementById("paletteCanvas");
  const ctx=canvas.getContext("2d");
  canvas.width=400;
  canvas.height=Math.round(image.naturalHeight/image.naturalWidth*400);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const buckets=new Map();
  for(let i=0;i<pixels.length;i+=64){
    if(pixels[i+3]<200)continue;
    const key=`${pixels[i]>>4},${pixels[i+1]>>4},${pixels[i+2]>>4}`;
    buckets.set(key,(buckets.get(key)||0)+1);
  }
  const colors=[...buckets].sort((a,b)=>b[1]-a[1]).slice(0,8).map(entry=>{
    const [r,g,b]=entry[0].split(",").map(value=>+value*16);
    return {hex:"#"+[r,g,b].map(value=>value.toString(16).padStart(2,"0")).join("")};
  });
  renderSwatches(colors);
};
function renderSwatches(colors){
  window.paletteColors=colors;
  const container=document.getElementById("swatches");
  container.innerHTML="";
  colors.forEach(color=>{
    const item=document.createElement("div");
    item.className="swatch";
    item.innerHTML=`<i style="background:${color.hex}"></i><span>${color.hex.toUpperCase()}</span>`;
    item.onclick=()=>navigator.clipboard.writeText(color.hex);
    container.append(item);
  });
}
document.getElementById("copyCSS").onclick=()=>{
  if(!window.paletteColors)return;
  const css=window.paletteColors.map((color,index)=>`--snapmark-color-${index+1}: ${color.hex};`).join("\n");
  navigator.clipboard.writeText(css);
};

document.getElementById("runOCR").onclick=async()=>{
  const file=document.getElementById("ocrFile").files[0];
  const status=document.getElementById("ocrStatus");
  if(!file)return;
  status.textContent="Preparing image...";
  if(!("TextDetector" in window)){
    status.textContent="TextDetector is not available in this Chrome build. OCR remains disabled by browser policy; no text was uploaded.";
    return;
  }
  try{
    const image=await loadFile(file);
    const detector=new TextDetector();
    const results=await detector.detect(image);
    document.getElementById("ocrText").value=results.map(result=>result.rawValue).join("\n");
    status.textContent=`Found ${results.length} text region${results.length===1?"":"s"} locally.`;
  }catch(error){
    status.textContent="Local TextDetector OCR is unavailable: "+error.message;
  }
};
