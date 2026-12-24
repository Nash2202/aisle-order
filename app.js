// Straight after an update a phone can hand over the old page with this new script. One reload sorts it out
if(typeof STARTERS=="undefined"||!document.getElementById("v-dinners")){
  let tried;try{tried=sessionStorage.getItem("retry");sessionStorage.setItem("retry",1)}catch{tried=1}
  if(!tried)setTimeout(()=>location.reload(),400)}
else{
try{sessionStorage.removeItem("retry")}catch{}
const FRESH="front,fruit,veg,meat,ready,dairy,tins,pasta,baking,cereal,hot,snack,middle,soft,health,home,booze,frozen,bread".split(",");
const OLD="front,bread,hot,cereal,tins,pasta,baking,snack,fruit,veg,meat,ready,dairy,middle,soft,home,health,frozen,booze".split(",");
const KNOWN=new Set("front,fruit,veg,meat,dairy,middle,health,home,booze,frozen,bread".split(","));
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const KEY="aisle-order";
let S={items:{},route:FRESH,learned:{},usual:{},draft:"",dinners:{},week:{},got:{},pick:[],form:null};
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
  addItems(parts);done();
}
// adds things to the list, topping up anything already on it. Returns a way to undo that
function addItems(parts){
  const was={};let t=Date.now();
  for(const p of parts){
    const k=key(p.name),same=k&&items().find(x=>key(x.name)==k);
    if(same){
      const{id,for:f,...b}=same,both=[...new Set([...(!b.done&&f||[]),...(p.for||[])])];
      if(!(id in was))was[id]=S.items[id];
      setItem(id,{...b,...(b.done?{name:p.name,qty:p.qty}:combine(b,p,p.for&&!p.counted&&lasts(p.name,S.learned))),done:false,doneAt:0,...(both.length?{for:both}:{})})}
    else{
      const id=t.toString(36)+Math.random().toString(36).slice(2,7);was[id]=null;
      setItem(id,{name:p.name,qty:p.qty,sec:sortItem(p.name,S.learned)||"",done:false,doneAt:0,at:t++,...(p.for?{for:p.for}:{})})}
  }
  return()=>{for(const id in was)setItem(id,was[id])};
}
const TICK='<i><svg viewBox="0 0 24 24"><path d="M4 12.5 10 18 20 6"/></svg></i>';
function draw(){
  const all=items(),left=all.filter(x=>!x.done).length,foc=document.activeElement?.id;
  const g=["",...S.route].map(s=>({s,x:all.filter(i=>secOf(i)==s)})).filter(o=>o.x.length);
  for(const o of g)o.left=o.x.filter(i=>!i.done).length;
  const now=g.find(o=>o.left&&o.s);
  $("list").innerHTML=g.map(o=>`<div class="stop ${o.left?o==now?"now":"":"ok"}"><h2>${o.s?SEC[o.s]:"Not sure where these go"}${o==now?"<small>Next stop</small>":""}</h2>${
    o.x.map(i=>`<div class="row"><button class="tick" role="checkbox" aria-checked="${!!i.done}" id="k-${esc(i.id)}" data-tick="${esc(i.id)}">${TICK}<span><b>${esc(i.name)}</b>${i.for?`<small>${esc(i.for.join(" · "))}</small>`:""}</span>${i.qty>1?`<em>${esc(i.qty)}</em>`:""}</button><button class="bare" id="d-${esc(i.id)}" data-edit="${esc(i.id)}" aria-label="Edit ${esc(i.name)}">${o.s?"Edit":"Choose"}</button></div>`).join("")}</div>`).join("");
  $("bar").innerHTML=g.map(o=>`<i><b style="width:${100*(1-o.left/o.x.length)}%"></b></i>`).join("")||"<i></i>";
  $("sum").textContent=!all.length?"Your list is empty":!left?"Everything’s in the trolley":`${left} to get${now.s?" · next: "+SEC[now.s]:""}`;
  $("none").hidden=!!all.length;$("acts").hidden=!all.length;$("finish").disabled=left==all.length;$("finish").style.opacity=left==all.length?.45:1;
  chips();drawShop();drawDinners();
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
const TABS=["list","dinners","shop"];
const tab=t=>{document.body.dataset.tab=t;for(const x of TABS){$("v-"+x).hidden=x!=t;$("t-"+x).setAttribute("aria-selected",x==t)}scrollTo(0,0)};
for(const x of TABS)$("t-"+x).onclick=()=>tab(x);
$("todinners").onclick=()=>tab("dinners");

/* dinners */
const DAY=864e5,midnight=t=>new Date(t).setHours(0,0,0,0);
const ago=t=>{const d=Math.round((midnight(Date.now())-midnight(t))/DAY);return d<1?"today":d<2?"yesterday":d<14?d+" days ago":d<61?Math.round(d/7)+" weeks ago":Math.round(d/30.4)+" months ago"};
// longest since you had it first
const dinners=()=>Object.entries(S.dinners).map(([id,d])=>({id,...d})).sort((a,b)=>(a.last||0)-(b.last||0)||a.at-b.at);
const week=()=>Object.entries(S.week).filter(([id])=>S.dinners[id]).map(([id,w])=>({id,...S.dinners[id],cooked:w.cooked}));
const findDinner=name=>Object.keys(S.dinners).find(id=>norm(S.dinners[id].name)==norm(name));
const picked=()=>S.pick.map(id=>S.dinners[id]);
const dinnerRow=(d,act,on,note)=>`<div class="row"><button class="tick" role="checkbox" aria-checked="${!!on}" id="${act}-${esc(d.id)}" data-${act}="${esc(d.id)}">${TICK}<span><b>${esc(d.name)}</b><small>${note?`<b>${esc(note)}</b> `:""}${esc(d.ing.join(", ")||"Nothing to buy")}</small></span></button><button class="bare" id="v-${esc(d.id)}" data-dinner="${esc(d.id)}" aria-label="Edit ${esc(d.name)}">Edit</button></div>`;
function drawDinners(){
  const w=week(),busy=new Set(w.filter(d=>!d.cooked).map(d=>d.id)),free=dinners().filter(d=>!busy.has(d.id)),any=w.length+free.length;
  S.pick=S.pick.filter(id=>free.some(d=>d.id==id));
  $("week").hidden=!w.length;
  $("weeklist").innerHTML=w.map(d=>dinnerRow(d,"cook",d.cooked)).join("");
  $("dinnertext").textContent=!any?"Save the dinners you cook, once. Each week, tick a few and what you need goes on your list in shop order."
    :free.length?"Tick the ones you fancy. The longest since you had it comes first.":"They’re all in this week.";
  $("dinners").innerHTML=free.map(d=>dinnerRow(d,"pick",S.pick.includes(d.id),d.last?"Had "+ago(d.last)+".":"")).join("");
  $("lucky").hidden=free.length<6;
  const have=new Set(Object.values(S.dinners).map(d=>norm(d.name))),l=IDEAS.map((d,i)=>[d,i]).filter(([d])=>!have.has(norm(d.name)));
  $("ideas").hidden=!l.length;
  $("idealist").innerHTML=l.map(([d,i])=>`<button type="button" data-idea="${i}">${esc(d.name)}</button>`).join("");
  $("keepsafe").hidden=!any;
  $("pickbar").hidden=!S.pick.length;
  $("picksum").innerHTML=`<b>${many(S.pick.length,"dinner")}</b> ${many(shopFor(picked(),S.learned).length,"ingredient")}`;
}
const IDEAS=readDinners(STARTERS);
// changes a few saved things at once. Returns a way to put them back
function change(o){const was={};for(const k in o){was[k]=S[k];setSet(k,o[k])}return()=>{for(const k in was)setSet(k,was[k])}}
function saveDinners(l,id){
  const all={...S.dinners};let t=Date.now();
  for(const d of l){const i=id||findDinner(d.name)||"d"+(t++).toString(36);all[i]={at:t,...all[i],...d}}
  return change({dinners:all});
}
$("v-dinners").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;const{pick,cook,dinner,idea}=b.dataset;
  if(pick){S.pick=S.pick.includes(pick)?S.pick.filter(x=>x!=pick):[...S.pick,pick];done()}
  else if(cook){const on=!S.week[cook].cooked;change({week:{...S.week,[cook]:{...S.week[cook],cooked:on}},...(on?{dinners:{...S.dinners,[cook]:{...S.dinners[cook],last:Date.now()}}}:{})});done()}
  else if(dinner)openDinner(dinner);
  else if(idea){const d=IDEAS[idea],back=saveDinners([d]);done();toast(d.name+" saved",()=>{back();done()})}
};
$("newdinner").onclick=()=>openDinner("");
$("clearweek").onclick=()=>{const back=change({week:{}});done();toast("Week cleared",()=>{back();done()})};
// five at random from the ones you've gone longest without
$("lucky").onclick=()=>{
  const l=$("dinners").querySelectorAll("[data-pick]"),pool=[...l].slice(0,Math.max(6,Math.ceil(l.length*.6))).map(b=>b.dataset.pick);
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  S.pick=pool.slice(0,5);done()};
$("copydinners").onclick=async()=>{
  try{await navigator.clipboard.writeText(dinners().map(d=>d.name+": "+d.ing.join(", ")).join("\n"));toast("Copied. Paste it into your notes to keep it")}catch{toast("Your browser blocked copying")}};

/* add or edit a dinner. What you've typed is kept if the phone closes the app halfway through */
let dish="";
function openDinner(id,typed){
  const d=S.dinners[id];dish=d?id:"";
  $("d-title").textContent=d?"Edit dinner":"Add a dinner";$("d-del").hidden=!d;
  $("d-name").value=typed?typed.name:d?d.name:"";$("d-ing").value=typed?typed.ing:d?d.ing.join("\n"):"";
  dinnerHint();$("dinner").showModal()}
const several=()=>!dish&&!$("d-name").value.trim()&&readDinners($("d-ing").value);
function dinnerHint(){
  const l=several();$("d-ok").textContent=l?"Add "+many(l.length,"dinner"):"Save";
  $("d-hint").textContent=l?"Found "+l.map(d=>d.name).join(", ")+".":dish?"One per line, or separated by commas.":"One per line, or separated by commas. To add several at once, leave the name blank and put one dinner a line, like Fajitas: chicken, 2 peppers, wraps"}
$("dform").oninput=()=>{S.form={id:dish,name:$("d-name").value,ing:$("d-ing").value};keep();dinnerHint()};
$("d-name").onpaste=e=>{const t=e.clipboardData.getData("text");if(!dish&&readDinners(t)){e.preventDefault();$("d-name").value="";$("d-ing").value=t;$("dform").oninput()}};
$("dinner").onclose=()=>{S.form=null;keep()};
$("d-x").onclick=()=>$("dinner").close();
$("dform").onsubmit=e=>{
  const l=several(),name=$("d-name").value.replace(/:/g," ").trim().slice(0,60);
  if(!l&&!name){e.preventDefault();$("d-hint").textContent="Give it a name first.";$("d-name").focus();return}
  const back=saveDinners(l||[{name,ing:splitIngredients($("d-ing").value)}],dish);done();
  toast(l?many(l.length,"dinner")+" saved":name+" saved",()=>{back();done()})};
$("d-del").onclick=()=>{
  const{[dish]:gone,...rest}=S.dinners,{[dish]:_,...wk}=S.week,back=change({dinners:rest,week:wk});
  $("dinner").close();done();toast(gone.name+" removed",()=>{back();done()})};

/* check the cupboards, then put the rest on the list */
let sheet=[];
$("p-go").onclick=()=>{
  const place=p=>S.route.indexOf(sortItem(p.name,S.learned));
  sheet=shopFor(picked(),S.learned).sort((a,b)=>place(a)-place(b)).map(p=>({...p,had:!!S.got[key(p.name)],buy:!S.got[key(p.name)]}));
  if(!sheet.length)return plan();
  drawSheet();$("need").showModal();$("n-list").scrollTop=0};
function drawSheet(){
  const row=(p,i)=>`<div class="row"><button type="button" class="tick" role="checkbox" aria-checked="${p.buy}" id="n-${i}" data-n="${i}">${TICK}<span><b>${esc(p.name)}</b><small>${esc(p.for.join(" · "))}</small></span>${p.qty>1?`<em>${p.qty}</em>`:""}</button></div>`;
  const all=sheet.map((p,i)=>[p,i]),had=all.filter(([p])=>p.had),n=sheet.filter(p=>p.buy).length,foc=document.activeElement?.id;
  $("n-list").innerHTML=all.filter(([p])=>!p.had).map(x=>row(...x)).join("")+(had.length?"<h3>You had these last time</h3>"+had.map(x=>row(...x)).join(""):"");
  $("n-ok").textContent=n?`Add ${n} to the list`:"Nothing to buy, just plan them";
  if(foc)$(foc)?.focus({preventScroll:true})}
$("n-list").onclick=e=>{const b=e.target.closest("[data-n]");if(b){const p=sheet[b.dataset.n];p.buy=!p.buy;drawSheet()}};
$("n-x").onclick=()=>$("need").close();
$("n-ok").onclick=()=>{$("need").close();plan()};
function plan(){
  const now=Date.now(),ids=S.pick,buy=sheet.filter(p=>p.buy).map(({name,qty,counted,for:f})=>({name,qty,counted,for:f}));
  // last week's leftovers drop off, but a midweek top-up joins what's still to cook
  const wk=Object.fromEntries(Object.entries(S.week).filter(([,w])=>!w.cooked&&now-w.on<5*DAY)),all={...S.dinners},got={...S.got};
  for(const id of ids){wk[id]={on:now,cooked:false};all[id]={...all[id],last:now}}
  for(const p of sheet)if(p.buy)delete got[key(p.name)];else got[key(p.name)]=1;
  const back=change({week:wk,dinners:all,got,pick:[]}),off=addItems(buy);
  sheet=[];done();if(buy.length)tab("list");
  toast(`${buy.length?many(buy.length)+" added for ":"Planned "}${many(ids.length,"dinner")}`,()=>{off();back();done()});
}

draw();hint();
keep();
$("ideas").open=dinners().length<6;
// only for an iPhone or iPad using this as a web page rather than from the Home Screen
$("safari").hidden=!("standalone" in navigator)||navigator.standalone||!/iPhone|iPad|Macintosh/.test(navigator.userAgent);
if(S.form){tab("dinners");openDinner(S.form.id,S.form)}
// Keeps the Home Screen copy up to date. sw.js says when it has fetched a newer version. If nothing's been
// touched yet, switch straight over. Otherwise show a button, so nothing half-typed gets lost
if(navigator.serviceWorker){
  const sw=navigator.serviceWorker;let used=false;
  for(const t of["pointerdown","keydown"])addEventListener(t,()=>{used=true},{once:true,capture:true});
  const offer=()=>{
    if(document.getElementById("newver"))return;
    const d=document.createElement("div"),b=document.createElement("button");
    d.id="newver";d.setAttribute("role","status");b.type="button";b.textContent="Update";b.onclick=()=>location.reload();d.append("New version ready",b);
    d.style.cssText="position:fixed;left:16px;right:16px;bottom:18px;max-width:460px;margin:auto;display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 16px;border-radius:12px;background:#1d1d20;color:#fff;border:1px solid #ffffff40;z-index:8;font-size:16px;font-weight:600";
    b.style.cssText="min-height:44px;padding:0 18px;border:0;border-radius:9px;background:#fff;color:#1d1d20;font:inherit;cursor:pointer;text-decoration:none";
    document.body.append(d)};
  sw.addEventListener("message",e=>{
    if(e.data!="new version")return;
    let last=Date.now();try{last=+sessionStorage.getItem("switched")||0;sessionStorage.setItem("switched",Date.now())}catch{}
    if(used||Date.now()-last<60000)offer();else location.reload()});
  // an app left open in the background doesn't reload, so look again whenever it comes back
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&sw.controller)sw.controller.postMessage("check")});
  sw.register("sw.js");
  // which version this is, going by when GitHub published it
  fetch("./").then(r=>{const t=r.headers.get("last-modified"),v=document.getElementById("ver");
    if(t&&v)v.textContent="Version from "+new Date(t).toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}).catch(()=>{});
}
navigator.storage?.persist?.();
}
