let steps=[];
function readFile(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=reject;
    reader.readAsDataURL(file);
  });
}
document.getElementById("files").onchange=async()=>{
  for(const file of document.getElementById("files").files){
    steps.push({image:await readFile(file),description:""});
  }
  save();
  render();
};
function save(){
  chrome.storage.local.set({snapmarkTutorial:steps});
}
function render(){
  const sideList=document.getElementById("steps");
  sideList.innerHTML="";
  steps.forEach((step,index)=>{
    const item=document.createElement("div");
    item.className="step";
    item.innerHTML=`<b>Step ${index+1}</b><img><textarea></textarea><div><button data-up>Up</button><button data-down>Down</button><button data-delete>Delete</button></div>`;
    item.querySelector("img").src=step.image;
    const textarea=item.querySelector("textarea");
    textarea.value=step.description;
    textarea.oninput=()=>{
      step.description=textarea.value;
      save();
      renderPreview();
    };
    item.querySelector("[data-delete]").onclick=()=>{
      steps.splice(index,1);save();render();
    };
    item.querySelector("[data-up]").onclick=()=>{
      if(index>0){[steps[index-1],steps[index]]=[steps[index],steps[index-1]];save();render();}
    };
    item.querySelector("[data-down]").onclick=()=>{
      if(index<steps.length-1){[steps[index+1],steps[index]]=[steps[index],steps[index+1]];save();render();}
    };
    sideList.append(item);
  });
  renderPreview();
}
function renderPreview(){
  const preview=document.getElementById("preview");
  preview.innerHTML="";
  if(!steps.length){
    preview.innerHTML='<div id="empty">Add screenshots to create a tutorial</div>';
    return;
  }
  steps.forEach((step,index)=>{
    const card=document.createElement("div");
    card.className="guide-step";
    card.innerHTML=`<h2>Step ${index+1}</h2><img><textarea></textarea><p></p>`;
    card.querySelector("img").src=step.image;
    card.querySelector("textarea").value=step.description;
    card.querySelector("p").textContent=step.description;
    card.querySelector("textarea").oninput=event=>{
      step.description=event.target.value;
      card.querySelector("p").textContent=step.description;
      save();
    };
    preview.append(card);
  });
}
chrome.storage.local.get("snapmarkTutorial").then(result=>{
  if(result.snapmarkTutorial)steps=result.snapmarkTutorial;
  render();
});
document.getElementById("exportPDF").onclick=()=>window.print();
document.getElementById("exportImages").onclick=async()=>{
  for(let index=0;index<steps.length;index++){
    const response=await fetch(steps[index].image);
    const blob=await response.blob();
    const link=document.createElement("a");
    link.href=URL.createObjectURL(blob);
    link.download=`step-${index+1}.png`;
    link.click();
  }
};
