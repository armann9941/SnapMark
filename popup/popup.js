const $ = id => document.getElementById(id);
function activeTab(){return new Promise(resolve=>chrome.tabs.query({active:true,currentWindow:true},tabs=>resolve(tabs[0])));}
function capture(type){
  const buttons=[...document.querySelectorAll("button")];buttons.forEach(b=>b.disabled=true);
  activeTab().then(tab=>{
    if(!tab || !/^https?:/.test(tab.url||"")) throw new Error("Open a normal webpage before capturing.");
    const delayValue=$("delay").value;
    const customDelay=delayValue==="custom"?prompt("Enter a countdown in seconds:", "7"):null;
    if(delayValue==="custom"&&customDelay===null){buttons.forEach(b=>b.disabled=false);return;}
    const delay=delayValue==="custom"?Number(customDelay):Number(delayValue||0);
    if(!Number.isFinite(delay)||delay<0){alert("Enter a valid non-negative delay.");buttons.forEach(b=>b.disabled=false);return;}
    if(delay>0){
      const wait=(()=>{
        const overlay=document.createElement("div");
        overlay.id="countdown";overlay.style.cssText="position:fixed;inset:0;display:grid;place-items:center;background:#101114e8;z-index:99;font-size:72px;font-weight:800";
        overlay.innerHTML=`<button id="cancelCountdown" style="position:absolute;top:12px;right:12px;font-size:12px">Cancel</button><span id="countNumber"></span>`;
        document.body.append(overlay);
        return new Promise((resolve,reject)=>{
          let left=Math.max(1,Math.min(60,Number(delay)||1));
          const number=document.getElementById("countNumber");number.textContent=left;
          const timer=setInterval(()=>{left--;number.textContent=left>0?left:"";if(left<=0){clearInterval(timer);overlay.remove();resolve();}},1000);
          document.getElementById("cancelCountdown").onclick=()=>{clearInterval(timer);overlay.remove();buttons.forEach(b=>b.disabled=false);reject(new Error("Capture cancelled"));};
        });
      })();
      wait.then(()=>performCapture(tab,type,buttons)).catch(err=>alert(err.message));
    }else performCapture(tab,type,buttons);
  }).catch(err=>{alert(err.message);buttons.forEach(b=>b.disabled=false);});
}
function performCapture(tab,type,buttons){
    if(type==="full"){
      chrome.runtime.sendMessage({type:"INJECT_CAPTURE_SCRIPT",kind:"full",tabId:tab.id},res=>{
        if(chrome.runtime.lastError||res?.error){alert(chrome.runtime.lastError?.message||res?.error);buttons.forEach(b=>b.disabled=false);return;}
        chrome.tabs.sendMessage(tab.id,{type:"SNAPMARK_FULL_CAPTURE",windowId:tab.windowId},response=>{
          if(chrome.runtime.lastError) alert(chrome.runtime.lastError.message);
          else if(response?.error) alert(response.error);
        });
        window.close();
      });
      return;
    }
    if(type==="select"){
      chrome.runtime.sendMessage({type:"INJECT_CAPTURE_SCRIPT",kind:"region",tabId:tab.id},res=>{
        if(chrome.runtime.lastError||res?.error){alert(chrome.runtime.lastError?.message||res?.error);buttons.forEach(b=>b.disabled=false);return;}
        window.close();
      });
      return;
    }
    chrome.runtime.sendMessage({type:"CAPTURE_VISIBLE",windowId:tab.windowId},res=>{
      if(!res || res.error){alert(res?.error||"Capture failed");buttons.forEach(b=>b.disabled=false);return;}
      openEditor({dataUrl:res.dataUrl,mode:"visible",includeCursor:$("includeCursor").checked});
    });
}
function openEditor(data){chrome.runtime.sendMessage({type:"OPEN_EDITOR",data},()=>window.close());}
$("visible").addEventListener("click",()=>capture("visible"));
$("full").addEventListener("click",()=>capture("full"));
$("select").addEventListener("click",()=>capture("select"));
$("history").addEventListener("click",e=>{e.preventDefault();chrome.tabs.create({url:chrome.runtime.getURL("history/history.html")});window.close();});
$("openLibrary").onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL("history/history.html")});
$("openTutorial").onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL("tutorial/tutorial.html")});
$("openSettings").onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL("settings/settings.html")});