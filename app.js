{
const FRESH="front,fruit,veg,meat,ready,dairy,tins,pasta,baking,cereal,hot,snack,middle,soft,health,home,booze,frozen,bread".split(",");
const OLD="front,bread,hot,cereal,tins,pasta,baking,snack,fruit,veg,meat,ready,dairy,middle,soft,home,health,frozen,booze".split(",");
const KNOWN=new Set("front,fruit,veg,meat,dairy,middle,health,home,booze,frozen,bread".split(","));
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const KEY="aisle-order";
let S={items:{},route:FRESH,learned:{},usual:{},draft:""};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{}
const fixRoute=r=>{const a=(Array.isArray(r)?r:[]).filter((x,i,l)=>SEC[x]&&l.indexOf(x)==i);if(a.includes("veg")&&!a.includes("fruit"))a.splice(a.indexOf("veg"),0,"fruit");return a.concat(FRESH.filter(x=>!a.includes(x)))};
S.route=fixRoute(S.route);
const keep=()=>{let t="Saved on this device.";try{localStorage.setItem(KEY,JSON.stringify(S))}catch{t="Your browser is blocking storage, so this list will be lost when you close the page."}if($("sync").textContent!=t)$("sync").textContent=t};
let walk=null,editing=null,undo=null,proposal=null;

/* saving: everything stays on this device */
function setItem(id,b){if(b)S.items[id]=b;else delete S.items[id]}
function setSet(k,v){S[k]=v}
function done(){keep();draw()}

/* list */
const items=()=>Object.entries(S.items).map(([id,x])=>({id,...x})).sort((a,b)=>(a.at||0)-(b.at||0));
const secOf=x=>x.sec=="veg"&&sortItem(x.name,S.learned)=="fruit"?"fruit":SEC[x.sec]?x.sec:"";
function addMany(text){
  // a list made with "Copy list" has section headings: keep only its "- " lines
  if(/^- /m.test(text))text=text.split("\n").filter(l=>l.startsWith("- ")).join("\n");
  const parts=text.split(/[\n,;]+/).map(parse).filter(Boolean);if(!parts.length)return;
  let t=Date.now(),last;
  for(const p of parts){
    const k=norm(p.name),same=k&&items().find(x=>norm(x.name)==k);
    if(same){const{id,...b}=same;setItem(id,{...b,qty:b.done?p.qty:b.qty+p.qty,done:false,doneAt:0})}
    else setItem(t.toString(36)+Math.random().toString(36).slice(2,7),{name:p.name,qty:p.qty,sec:sortItem(p.name,S.learned)||"",done:false,doneAt:0,at:t++});
    last=p}
  done();
}
const TICK='<i><svg viewBox="0 0 24 24"><path d="M4 12.5 10 18 20 6"/></svg></i>';
function draw(){
  const all=items(),left=all.filter(x=>!x.done).length,foc=document.activeElement?.id;
  const g=["",...S.route].map(s=>({s,x:all.filter(i=>secOf(i)==s)})).filter(o=>o.x.length);
  for(const o of g)o.left=o.x.filter(i=>!i.done).length;
  const now=g.find(o=>o.left&&o.s);
  $("list").innerHTML=g.map(o=>`<div class="stop ${o.left?o==now?"now":"":"ok"}"><h2>${o.s?SEC[o.s]:"Not sure where these go"}${o==now?"<small>Next stop</small>":""}</h2>${
    o.x.map(i=>`<div class="row"><button class="tick" role="checkbox" aria-checked="${!!i.done}" id="k-${esc(i.id)}" data-tick="${esc(i.id)}">${TICK}<span>${esc(i.name)}</span>${i.qty>1?`<em>${esc(i.qty)}</em>`:""}</button><button class="bare" id="d-${esc(i.id)}" data-edit="${esc(i.id)}" aria-label="Edit ${esc(i.name)}">${o.s?"Edit":"Choose"}</button></div>`).join("")}</div>`).join("");
  $("bar").innerHTML=g.map(o=>`<i><b style="width:${100*(1-o.left/o.x.length)}%"></b></i>`).join("")||"<i></i>";
  $("sum").textContent=!all.length?"Your list is empty":!left?"Everything’s in the trolley":`${left} to get${now.s?" · next: "+SEC[now.s]:""}`;
  $("none").hidden=!!all.length;$("acts").hidden=!all.length;$("finish").disabled=left==all.length;$("finish").style.opacity=left==all.length?.45:1;
  chips();drawShop();
  if(foc&&foc!=document.activeElement?.id)$(foc)?.focus({preventScroll:true});
}
function chips(){
  const on=new Set(items().filter(x=>!x.done).map(x=>norm(x.name))),frag=$("new").value.split(",").pop().trim().toLowerCase();
  const l=Object.entries(S.usual).filter(([k,u])=>u&&u.name&&!on.has(k)&&u.name.toLowerCase().includes(frag)).sort((a,b)=>b[1].n-a[1].n).slice(0,10);
  $("chips").innerHTML=l.map(([k,u])=>`<button type="button" id="c-${esc(k.replace(/ /g,"-"))}" data-chip="${esc(u.name)}">${esc(u.name)}</button>`).join("");
}
function hint(){
  const p=parse($("new").value.split(",").pop());let t="Separate items with commas, or paste a whole list.";
  if(p&&p.name.length>2){const s=sortItem(p.name,S.learned);t=s?"Goes in "+SEC[s]:"Not one I know yet. You can choose a section after adding it."}
  $("hint").textContent=t}
$("new").value=S.draft||"";
$("new").oninput=()=>{S.draft=$("new").value;keep();hint();chips()};
$("new").onpaste=e=>{const t=e.clipboardData.getData("text");if(/\n/.test(t.trim())){e.preventDefault();addMany(t)}};
$("add").onsubmit=e=>{e.preventDefault();addMany($("new").value);$("new").value=S.draft="";keep();hint();chips();$("new").focus()};
$("chips").onclick=e=>{const c=e.target.closest("[data-chip]");if(!c)return;const v=$("new").value.split(",");v.pop();const rest=v.join(",").trim();$("new").value=S.draft=rest?rest+", ":"";addMany(c.dataset.chip);hint()};
$("demo").onclick=()=>addMany("Milk, bread, 2 peppers, chicken thighs, frozen peas, tinned tomatoes, spaghetti, cheddar, bananas, crisps, washing up liquid, eggs");
$("list").onclick=e=>{
  const t=e.target.closest("[data-tick]"),d=e.target.closest("[data-edit]");
  if(t){const id=t.dataset.tick,x=S.items[id];if(!x)return;setItem(id,{...x,done:!x.done,doneAt:x.done?0:Date.now()});done()}
  if(d)openEdit(d.dataset.edit)};

/* undo */
let tt;
function toast(msg,back){undo=back;$("toast").firstElementChild.textContent=msg;$("undo").hidden=!back;$("toast").hidden=false;clearTimeout(tt);tt=setTimeout(()=>$("toast").hidden=true,back?8000:3000)}
$("undo").onclick=()=>{undo&&undo();$("toast").hidden=true};
function drop(ids,msg,more){const old=ids.map(i=>[i,S.items[i]]);ids.forEach(i=>setItem(i,null));done();toast(msg,()=>{old.forEach(([i,b])=>setItem(i,b));more&&more();done()})}
const many=(n,w="item")=>n+" "+w+(n==1?"":"s");
$("clear").onclick=()=>{const l=Object.keys(S.items);drop(l,many(l.length)+" cleared")};
$("copy").onclick=async()=>{
  const t=["",...S.route].map(s=>[s,items().filter(i=>secOf(i)==s&&!i.done)]).filter(o=>o[1].length).map(([s,l])=>(SEC[s]||"Unsorted")+"\n"+l.map(i=>"- "+i.name+(i.qty>1?" x"+i.qty:"")).join("\n")).join("\n\n");
  try{await navigator.clipboard.writeText(t);toast("Copied, in shop order")}catch{toast("Your browser blocked copying")}};
$("finish").onclick=()=>{
  const got=items().filter(x=>x.done);if(!got.length)return;
  const before=S.usual,u={...S.usual};
  for(const x of got){const k=norm(x.name);if(k)u[k]={name:x.name,n:(u[k]?.n||0)+1}}
  setSet("usual",u);
  // the order sections were really visited, from the middle tick in each
  const by={};for(const x of got.filter(x=>secOf(x)&&x.doneAt))(by[secOf(x)]??=[]).push(x.doneAt);
  const mid=k=>{const a=by[k].sort((p,q)=>p-q);return a[a.length>>1]},seen=Object.keys(by).sort((a,b)=>mid(a)-mid(b));
  const times=got.map(x=>x.doneAt).filter(Boolean),span=Math.max(...times)-Math.min(...times);
  const plan=S.route.filter(s=>by[s]);
  drop(got.map(x=>x.id),`Done. ${many(got.length)} ticked off`,()=>setSet("usual",before));
  if(seen.length>3&&span>240000&&seen.join()!=plan.join()){
    let i=0;proposal=S.route.map(s=>by[s]?seen[i++]:s);
    $("neworder").innerHTML=seen.map(s=>`<li>${SEC[s]}</li>`).join("");$("learn").showModal()}
};
$("l-no").onclick=()=>$("learn").close();
$("l-yes").onclick=()=>{setSet("route",proposal);$("learn").close();done();toast("Layout updated")};

/* edit */
$("e-sec").innerHTML='<option value="">Not sure</option>'+Object.entries(SEC).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");
let q=1;const showQ=()=>$("e-qty").textContent=q;
function openEdit(id){const x=S.items[id];if(!x)return;editing=id;$("e-name").value=x.name;$("e-sec").value=secOf(x);q=x.qty||1;showQ();$("edit").showModal()}
$("e-less").onclick=()=>{q=Math.max(1,q-1);showQ()};$("e-more").onclick=()=>{q=Math.min(99,q+1);showQ()};
$("e-del").onclick=()=>{$("edit").close();if(S.items[editing])drop([editing],S.items[editing].name+" removed")};
$("eform").onsubmit=()=>{
  const x=S.items[editing];if(!x)return;const name=$("e-name").value.trim().slice(0,80)||x.name;let sec=$("e-sec").value;
  const moved=sec!=secOf(x);
  if(moved&&sec&&norm(name))setSet("learned",{...S.learned,[norm(name)]:sec});
  else if(!moved&&norm(name)!=norm(x.name))sec=sortItem(name,S.learned)||sec;
  setItem(editing,{...x,name,qty:q,sec});done();
  if(moved&&sec)toast(`${name} will always go in ${SEC[sec]}`)};

/* shop layout */
const A={up:"M12 19V5M5 12l7-7 7 7",down:"M12 5v14M5 12l7 7 7-7"},ico=k=>`<svg viewBox="0 0 24 24"><path d="${A[k]}"/></svg>`;
function drawShop(){
  const r=S.route.join(),isF=r==FRESH.join(),isO=r==OLD.join();
  $("shoptext").textContent=walk?"Tap the sections in the order you reach them. Skip any you don’t use.":"Your list follows this order. Stores do vary, so start from the closest layout and adjust it.";
  $("pre").hidden=!!walk;
  $("pre").innerHTML=`<button id="p-f" aria-pressed="${isF}">Fruit and veg first<small>Newer and refitted stores, bakery last</small></button><button id="p-o" aria-pressed="${isO}">Bread and cereals first<small>Some older stores, alcohol last</small></button>`;
  $("walkbar").innerHTML=walk?`<button id="w-x">Cancel</button><button id="w-ok" class="main" ${walk.length?"":"disabled"}>Save order</button>`:`<button id="w-go">Tap them in walking order</button>`;
  $("route").innerHTML=S.route.map((s,i)=>walk?`<li><button class="pick" id="r-${s}" data-pick="${s}" aria-pressed="${walk.includes(s)}"><b>${walk.indexOf(s)+1||""}</b><span>${SEC[s]}</span></button></li>`
    :`<li><b>${i+1}</b><span>${SEC[s]}${(isF||isO)&&!KNOWN.has(s)?"<small>Best guess</small>":""}</span><button id="u-${s}" data-mv="${i},-1" aria-label="Move ${SEC[s]} earlier" ${i?"":"disabled"}>${ico("up")}</button><button id="n-${s}" data-mv="${i},1" aria-label="Move ${SEC[s]} later" ${i<S.route.length-1?"":"disabled"}>${ico("down")}</button></li>`).join("");
}
function reroute(r,msg){const old=S.route;setSet("route",r);done();if(msg)toast(msg,()=>{setSet("route",old);done()})}
$("v-shop").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.id=="p-f")reroute([...FRESH],"Layout changed");
  else if(b.id=="p-o")reroute([...OLD],"Layout changed");
  else if(b.id=="w-go"){walk=[];drawShop()}
  else if(b.id=="w-x"){walk=null;drawShop()}
  else if(b.id=="w-ok"){const w=walk;walk=null;reroute([...w,...S.route.filter(s=>!w.includes(s))],"Walking order saved")}
  else if(b.dataset.pick){const s=b.dataset.pick,i=walk.indexOf(s);i<0?walk.push(s):walk.splice(i,1);drawShop();$("r-"+s).focus({preventScroll:true})}
  else if(b.dataset.mv){const[i,d]=b.dataset.mv.split(",").map(Number),r=[...S.route];[r[i],r[i+d]]=[r[i+d],r[i]];reroute(r)}
};
const tab=t=>{for(const x of["list","shop"]){$("v-"+x).hidden=x!=t;$("t-"+x).setAttribute("aria-selected",x==t)}scrollTo(0,0)};
$("t-list").onclick=()=>tab("list");$("t-shop").onclick=()=>tab("shop");

draw();hint();
keep();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
navigator.storage?.persist?.();
}
