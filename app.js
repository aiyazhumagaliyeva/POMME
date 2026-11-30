{
const $=id=>document.getElementById(id);
const today=()=>new Date().toLocaleDateString("en-CA");
let S={day:"",hist:{},nid:1,focusMin:25,pomo:false,phase:"focus",round:1,dur:60,left:3600000,endAt:0,todos:[{t:"Try the timer",d:false}],worked:{}};
try{const s=JSON.parse(localStorage.getItem("appleTimer2"));if(s)S={...S,...s}}catch(e){}
if(!S.focusMin)S.focusMin=25;
if(!S.hist)S.hist={};if(!S.nid)S.nid=1;
S.todos.forEach(t=>{if(!t.id)t.id=S.nid++});
function logDay(){const d=today(),h=S.hist[d]||(S.hist[d]={});S.todos.forEach(t=>{h[t.id]={t:t.t,d:t.d}})}
function rollDay(){const d=today();if(S.day&&S.day!==d){S.todos=S.todos.filter(t=>!t.d)}S.day=d}
rollDay();
let fileHandle=null,fileT=0;
const save=()=>{logDay();try{localStorage.setItem("appleTimer2",JSON.stringify(S))}catch(e){}
  if(fileHandle){clearTimeout(fileT);fileT=setTimeout(writeFile,600)}};
const PHASE={focus:25,short:5,long:15};
const D=()=>S.pomo?S.focusMin:S.dur;
const total=()=>(S.pomo?(S.phase==="short"||S.phase==="long"?PHASE[S.phase]:S.focusMin):S.dur)*60000;
const remaining=()=>S.endAt?Math.max(0,S.endAt-Date.now()):S.left;
const unitParts=ms=>{const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  if(h)return [[h,"hr"],[m,"min"]];if(m)return [[m,"min"],[x,"sec"]];return [[x,"sec"]]};
const short=ms=>unitParts(ms).map(([n,l])=>n+l[0]).join(" ");
const clock=t=>new Date(t).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let audio=null,lastTick=Date.now(),cheering=false,lastPose="";

$("date").textContent=new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});

// sparkles (four-point stars), placed around the apple
const SP=[[8,40,26,"#ffbd23",0],[78,18,18,"#fff",.08],[50,4,22,"#ffbd23",.16],[88,52,24,"#ffbd23",.04],[2,70,16,"#fff",.2],[92,80,16,"#fff",.12],[22,10,14,"#ffbd23",.24],[70,0,14,"#fff",.3]];
$("sparkles").innerHTML=SP.map(([x,y,s,c,d])=>`<svg viewBox="0 0 20 20" width="${s}" height="${s}" style="left:${x}%;top:${y}%;animation-delay:${d}s"><path d="M10 0C11 6 14 9 20 10C14 11 11 14 10 20C9 14 6 11 0 10C6 9 9 6 10 0Z" fill="${c}" stroke="#b07a00" stroke-width=".6" stroke-opacity=".35"/></svg>`).join("");

function tone(notes,type){try{audio=audio||new AudioContext();const t=audio.currentTime;
  notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.type=type||"sine";
    g.gain.setValueAtTime(0,t+i*.12);g.gain.linearRampToValueAtTime(.22,t+i*.12+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.12+.45);
    o.connect(g).connect(audio.destination);o.start(t+i*.12);o.stop(t+i*.12+.5)})}catch(e){}}

function setDur(min){
  min=Math.max(1,Math.min(1439,Math.round(min)));
  const running=!!S.endAt,passed=total()-remaining();
  if(S.pomo)S.focusMin=min;else S.dur=min;
  if(running){S.endAt=Date.now()+Math.max(0,total()-passed)}else{S.left=total()}
  save();render();
}
const notify=b=>{try{if(window.Notification&&Notification.permission==="granted")new Notification("POMME",{body:b})}catch(e){}};
function finish(){
  tone([660,880,1320]);
  if(S.pomo){
    const wasFocus=S.phase==="focus";
    if(wasFocus){S.phase=S.round%4===0?"long":"short"}else{S.round=S.phase==="long"?1:S.round+1;S.phase="focus"}
    S.left=total();S.endAt=Date.now()+S.left;lastTick=Date.now();
    notify(wasFocus?(S.phase==="long"?"Great work! Take a long 15 min break.":"Nice! Take a 5 min break."):"Break's over. Back to focus!");
    save();render();if(wasFocus)cheer(3200);return;
  }
  S.endAt=0;S.left=0;notify("Time's up! Nice work.");
  save();render();cheer(3200);
}

let lastL="",lastD="",popId=0;
function render(){
  const r=remaining(),p=total()-r,run=!!S.endAt;
  const editing=!run&&r===total()&&(!S.pomo||S.phase==="focus");
  document.body.classList.toggle("pomo-on",!!S.pomo);
  $("picker").hidden=!editing;$("time").hidden=editing;$("reset").hidden=editing||(S.pomo&&!run&&r===total()&&S.phase==="focus"&&S.round===1);
  $("time").classList.toggle("mmss",!!S.pomo);
  if(S.pomo&&!editing){const t=Math.ceil(r/1000);$("time").innerHTML=`<b>${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}</b>`}
  else if(!editing)$("time").innerHTML=unitParts(r).map(([n,l])=>`<b>${n}</b><small>${l}</small>`).join("");
  $("ptabs").hidden=!S.pomo;
  if(S.pomo){$("ptabs").querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",b.dataset.ph===S.phase));}
  if(document.activeElement!==$("ph"))$("ph").value=Math.floor(D()/60);
  if(document.activeElement!==$("pm"))$("pm").value=String(D()%60).padStart(2,"0");
  $("barWrap").style.visibility=editing?"hidden":"visible";drawBar();

  const tn=S.todos.length,td=S.todos.filter(t=>t.d).length,allDone=tn&&td===tn;
  const pose=cheering?"cheer":(run||r===0||allDone)?"calm":"worry";
  for(const k of ["calm","cheer","worry"])$(k).classList.toggle("on",k===pose);
  $("calm").classList.toggle("run",run);
  if(pose==="worry"&&lastPose&&lastPose!=="worry"){$("worry").classList.remove("wobble");void $("worry").offsetWidth;$("worry").classList.add("wobble")}
  lastPose=pose;
  
  $("stage").classList.toggle("cheering",pose==="cheer");

  $("pomoBtn").setAttribute("aria-checked",!!S.pomo);
  $("go").textContent=run?"Pause":r===0?"Again":(r<total()?"Resume":"Start");$("go").classList.toggle("pause",run);
  const lines=[];
  if(editing)lines.push("click and type to change time");
  if(run)lines.push("You will finish at "+clock(S.endAt));
  else if(r>0)lines.push("You will finish "+clock(Date.now()+r)+(r===total()?" if you start now":" if you resume now"));
  $("meta").innerHTML=lines.join("<br>");

  const row=(t,i)=>`<li class="${t.d?"done":""}${t.id===popId?" pop":""}"><label><input type="checkbox" data-i="${i}" ${t.d?"checked":""} aria-label="Done"><span>${esc(t.t)}</span></label>${t.d?"":`<button class="up" data-top="${i}" aria-label="Do this now" title="Do this now">↑</button>`}<button class="x" data-del="${i}" aria-label="Delete"><img src="assets/x.svg" alt=""></button></li>`;
  const pairs=S.todos.map((t,i)=>[t,i]);
  const open=pairs.filter(([t])=>!t.d),fin=pairs.filter(([t])=>t.d);
  const _L=open.length?open.map(([t,i])=>row(t,i)).join(""):'<li class="empty">All clear</li>';
  const _D=fin.map(([t,i])=>row(t,i)).join("");
  if(_L!==lastL){$("list").innerHTML=_L;lastL=_L}if(_D!==lastD){$("done").innerHTML=_D;lastD=_D}popId=0;
  document.title=run?short(r)+" left · POMME":"POMME";
}

function drawBar(){$("bar").style.width=Math.min(100,(total()-remaining())/total()*100)+"%"}
(function loop(){if(S.endAt)drawBar();requestAnimationFrame(loop)})();
let lastSec=-1,saveN=0;
setInterval(()=>{if(S.day!==today()){rollDay();save();render()}},60000);
setInterval(()=>{
  const now=Date.now();
  if(S.endAt){S.worked[today()]=(S.worked[today()]||0)+Math.min(now-lastTick,5000);if(++saveN%20===0)save()}
  lastTick=now;
  const s=Math.ceil(remaining()/1000);
  if(s!==lastSec){lastSec=s;if(S.endAt&&remaining()<=0)finish();else render()}
},250);

$("go").onclick=async()=>{
  if(S.endAt){S.left=remaining();S.endAt=0}
  else{if(S.left<=0)S.left=total();S.endAt=Date.now()+S.left;lastTick=Date.now()}
  save();render();
  try{audio=audio||new AudioContext();audio.resume()}catch(e){}
  try{if(window.Notification&&Notification.permission==="default")Notification.requestPermission()}catch(e){}
};
$("reset").onclick=()=>{S.endAt=0;if(S.pomo){S.phase="focus";S.round=1}S.left=total();save();render()};
$("ptabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;S.phase=b.dataset.ph;S.endAt=0;S.left=total();save();render()};
$("pomoBtn").onclick=()=>{S.pomo=!S.pomo;S.phase="focus";S.round=1;S.endAt=0;S.left=total();save();render()};

const bump=(u,d)=>{let h=Math.floor(D()/60),m=D()%60;
  if(u==="h")h=Math.max(0,Math.min(23,h+d));else{m=Math.round(m/5)*5+d*5;if(m>=60){if(h<23){h++;m=0}else m=55}if(m<0){if(h>0){h--;m=55}else m=0}}
  if(h===0&&m===0)m=5;setDur(h*60+m)};
const sync=i=>{i.value=i===$("ph")?Math.floor(D()/60):String(D()%60).padStart(2,"0")};
const commit=()=>{const h=Math.min(23,+$("ph").value||0),m=Math.min(59,+$("pm").value||0);setDur(Math.max(1,h*60+m))};
for(const i of [$("ph"),$("pm")]){
  i.onfocus=()=>i.select();i.onclick=()=>i.select();
  i.oninput=()=>{i.value=i.value.replace(/\D/g,"");if(i===$("ph")&&i.value.length===2)$("pm").focus()};
  i.onkeydown=e=>{
    if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();bump(i.dataset.u,e.key==="ArrowUp"?1:-1);sync(i);i.select()}
    if(e.key==="Enter"){commit();i.blur()}
    if((e.key===":"||e.key===" ")&&i===$("ph")){e.preventDefault();$("pm").focus()}
  };
  i.onchange=commit;
  i.addEventListener("wheel",e=>{e.preventDefault();bump(i.dataset.u,e.deltaY<0?1:-1);sync(i)},{passive:false});
}

let cheerT;
function cheer(ms=1800){
  cheering=false;render();void $("cheer").offsetWidth;
  cheering=true;render();
  tone([784,1047,1319],"triangle");
  clearTimeout(cheerT);cheerT=setTimeout(()=>{cheering=false;render()},ms);
}
const grow=()=>{const a=$("task");a.style.height="auto";a.style.height=Math.min(a.scrollHeight,84)+"px"};
$("task").addEventListener("input",grow);
$("task").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();$("form").requestSubmit()}});
$("form").onsubmit=e=>{e.preventDefault();const v=$("task").value.replace(/\s+$/,"").replace(/^\s+/,"");if(!v)return;S.todos.push({id:S.nid++,t:v,d:false});$("task").value="";grow();save();render()};
for(const id of ["list","done"]){
  $(id).onchange=e=>{const i=e.target.dataset.i;if(i!=null){S.todos[i].d=e.target.checked;if(e.target.checked)popId=S.todos[i].id;save();if(e.target.checked)cheer();else render()}};
  $(id).onclick=e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.del!=null){const [g]=S.todos.splice(b.dataset.del,1);if(g&&S.hist[today()])delete S.hist[today()][g.id];save();render()}
    if(b.dataset.top!=null){const[t]=S.todos.splice(b.dataset.top,1);S.todos.unshift(t);save();render()}};
}
const fmtDay=d=>{const t=today();if(d===t)return "Today";const [y,m,dd]=d.split("-").map(Number);return new Date(y,m-1,dd).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})};
function renderPast(){logDay();const days=Object.keys(S.hist).filter(d=>Object.keys(S.hist[d]).length).sort().reverse();
  $("pastList").innerHTML=days.length?days.map(d=>{const items=Object.values(S.hist[d]);return `<div class="pastday"><div class="head"><h2>To do:</h2><span>${esc(fmtDay(d))}</span></div><ul>${items.map(t=>`<li class="${t.d?"done":""}"><i class="ic"></i><span>${esc(t.t)}</span></li>`).join("")}</ul></div>`}).join(""):'<p class="pastempty">Your lists from each day will show up here.</p>'}
const route=()=>{const h=location.hash,a=h==="#about",p=h==="#past";document.body.classList.toggle("on-about",a);document.body.classList.toggle("on-past",p);
  $("aboutPage").hidden=!a;$("pastPage").hidden=!p;if(p)renderPast();
  $("aboutLink").setAttribute("aria-current",a?"page":"false");$("pastLink").setAttribute("aria-current",p?"page":"false");if(a||p)scrollTo(0,0)};
addEventListener("hashchange",route);route();
$("clear").onclick=()=>{S.todos=S.todos.filter(t=>!t.d);save();render()};
document.addEventListener("keydown",e=>{if(e.code==="Space"&&!["INPUT","BUTTON","TEXTAREA"].includes(e.target.tagName)){e.preventDefault();$("go").click()}});
addEventListener("pagehide",save);


const fit=()=>{const s=Math.max(1,Math.min(innerWidth/720,innerHeight/560,1.3));
  document.documentElement.style.setProperty("--s",s.toFixed(3))};
addEventListener("resize",fit);fit();
render();


// ---- optional: keep tasks in a real tasks.json file (Chrome / Edge) ----
const IDB=()=>new Promise((res,rej)=>{const r=indexedDB.open("pomme",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=rej});
const idbGet=async k=>{const db=await IDB();return new Promise(r=>{const q=db.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})};
const idbSet=async(k,v)=>{const db=await IDB();db.transaction("kv","readwrite").objectStore("kv").put(v,k)};
async function writeFile(){try{const w=await fileHandle.createWritable();await w.write(JSON.stringify({todos:S.todos,dur:S.dur,worked:S.worked},null,2));await w.close()}catch(e){}}
async function readFile(h){const f=await h.getFile();const t=await f.text();if(!t.trim())return null;return JSON.parse(t)}
function syncLabel(name){$("syncText").textContent=name?"Your tasks are kept in "+name+" on this computer.":"Your tasks are saved in this browser.";$("syncBtn").textContent=name?"Use a different file":"Keep tasks in a file"}
if("showSaveFilePicker" in window){
  $("syncBtn").hidden=false;
  $("syncBtn").onclick=async e=>{try{
    const h=await window.showSaveFilePicker({suggestedName:"tasks.json",types:[{description:"Pomme tasks",accept:{"application/json":[".json"]}}]});
    let data=null;try{data=await readFile(h)}catch(_){}
    if(data&&Array.isArray(data.todos)){S={...S,...data}}
    fileHandle=h;await idbSet("file",h);await writeFile();syncLabel(h.name);render()}catch(_){}};
  (async()=>{try{const h=await idbGet("file");if(!h)return;
    if((await h.queryPermission({mode:"readwrite"}))!=="granted"){syncLabel(null);$("syncText").textContent="Click below to reconnect "+h.name+".";$("syncBtn").textContent="Reconnect "+h.name;
      $("syncBtn").onclick=async e=>{if((await h.requestPermission({mode:"readwrite"}))==="granted"){const d=await readFile(h).catch(()=>null);if(d&&Array.isArray(d.todos))S={...S,...d};fileHandle=h;syncLabel(h.name);render()}};return}
    const d=await readFile(h).catch(()=>null);if(d&&Array.isArray(d.todos)){S={...S,...d};render()}fileHandle=h;syncLabel(h.name)}catch(_){}})();
}
}
