let items=[],selected=new Set(),deleted=[],folders=["All screenshots","Tutorial"];
async function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open("SnapMarkDB",1);r.onupgradeneeded=()=>{r.result.createObjectStore("screenshots",{keyPath:"id"});r.result.createObjectStore("projects",{keyPath:"id"});r.result.createObjectStore("tutorials",{keyPath:"id"})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function dbGetAll(){const db=await openDB();return new Promise((resolve,reject)=>{const r=db.transaction("screenshots","readonly").objectStore("screenshots").getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function dbDelete(id){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction("screenshots","readwrite");tx.objectStore("screenshots").delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
async function dbPut(item){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction("screenshots","readwrite");tx.objectStore("screenshots").put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
async function load(){const {snapmarkHistory=[]}=await chrome.storage.local.get("snapmarkHistory");const legacy=snapmarkHistory.slice().reverse().map((x,i)=>({id:"legacy-"+i,name:"Screenshot "+(i+1),dataUrl:x.dataUrl,date:x.date,format:"png",folder:"All screenshots"}));const dbItems=await dbGetAll().catch(()=>[]);items=[...dbItems,...legacy.filter(x=>!dbItems.some(y=>y.dataUrl===x.dataUrl))];render()}
function render(){
 const query=document.getElementBy?document.getElementById("search").value.toLowerCase():"";
 let visible=items.filter(x=>{const text=(x.name+" "+(x.format||"")+" "+(x.folder||"")+" "+(x.tags||"")).toLowerCase();return text.includes(query)});
 const sort=$("sort").value;if(sort==="oldest")visible.sort((a,b)=>new Date(a.date)-new Date(b.date));else if(sort==="name")visible.sort((a,b)=>(a.name||"").localeCompare(b.name||""));else visible.sort((a,b)=>new Date(b.date)-new Date(a.date));
 $("grid").innerHTML="";$("empty").style.display=visible.length?"none":"block";$("count").textContent=visible.length+" screenshot"+(visible.length===1?"":"s");
 visible.forEach(item=>{const card=document.createElement("article");card.className="item"+(selected.has(item.id)?" selected":"");
 card.innerHTML=`<input type="checkbox" ${selected.has(item.id)? "checked":""}><img><small></small><div class="item-actions"><button data-action="edit">Edit</button><button data-action="duplicate">Duplicate</button><button data-action="delete">Delete</button></div>`;
 card.querySelector("img").src=item.dataUrl;card.querySelector("small").textContent=(item.name||"Screenshot")+" · "+new Date(item.date||Date.now()).toLocaleString();card.querySelector("input").onchange=e=>{e.target.checked?selected.add(item.id):selected.delete(item.id);render()};
 card.querySelector('[data-action="edit"]').onclick=()=>{chrome.storage.local.set({snapmarkPending:{dataUrl:item.dataUrl,mode:"visible"}}).then(()=>chrome.tabs.create({url:chrome.runtime.getURL("editor/editor.html")}))};
 card.querySelector('[data-action="duplicate"]').onclick=async()=>{const copy={...item,id:"shot-"+Date.now(),name:(item.name||"Screenshot")+" copy",date:new Date().toISOString()};await dbPut(copy);await load();toast("Screenshot duplicated")};
 card.querySelector('[data-action="delete"]').onclick=async()=>{deleted.push(item);await dbDelete(item.id).catch(()=>{});await load();toast("Moved to recently deleted")};
 $("grid").append(card)});
}
const $=id=>document.getElementById(id);
$("search").oninput=render;$("sort").onchange=render;
$("clear").onclick=async()=>{if(confirm("Delete all screenshot history?")){await chrome.storage.local.remove("snapmarkHistory");const db=await openDB();await new Promise(resolve=>{const tx=db.transaction("screenshots","readwrite");const r=tx.objectStore("screenshots").clear();r.onsuccess=resolve});load()}};
$("newFolder").onclick=()=>{const name=prompt("Folder name");if(name){folders.push(name);const b=document.createElement("button");b.textContent=name;$("folders").append(b)}};

// Minimal valid ZIP store writer for local batch export (no third-party dependency).
function crc32(buf){let c=-1;for(let i=0;i<buf.length;i++){c^=buf[i];for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^-1)>>>0}
function u16(n){return [n&255,(n>>>8)&255]}function u32(n){return [n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]}
async function dataUrlBytes(url){const r=await fetch(url);return new Uint8Array(await r.arrayBuffer())}
$("batchExport").onclick=async()=>{
 const chosen=items.filter(x=>selected.has(x.id));if(!chosen.length)return toast("Select screenshots first");
 const files=[];for(const item of chosen){const bytes=await dataUrlBytes(item.dataUrl);files.push({name:(item.name||"screenshot").replace(/[^a-z0-9-_]/gi,"-")+"."+((item.format==="jpeg")?"jpg":item.format||"png"),bytes})}
 const local=[],central=[];let offset=0;
 for(const file of files){const name=new Uint8Array([...file.name].map(c=>c.charCodeAt(0)&255));const data=file.bytes,crc=crc32(data);
  const lh=[80,75,3,4,...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0)];
  local.push(...lh,...name,...data);
  const ch=[80,75,1,2,...u16(20),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset)];
  central.push(...ch,...name);offset+=lh.length+name.length+data.length}
 const end=[80,75,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(central.length),...u32(local.length),...u16(0)];
 const zip=new Uint8Array([...local,...central,...end]);const blob=new Blob([zip],{type:"application/zip"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="snapmark-screenshots.zip";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("ZIP export created");
};
load();
