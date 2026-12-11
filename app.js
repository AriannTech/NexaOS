"use strict";
/* Nexa OS — fase 1. Obra original inspirada em sistemas web; sem marca, textos ou código de terceiros. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function load(k,d){try{const v=localStorage.getItem("nexa_"+k);return v?JSON.parse(v):structuredClone(d)}catch(e){return structuredClone(d)}}
function save(k,v){try{localStorage.setItem("nexa_"+k,JSON.stringify(v))}catch(e){toast("Armazenamento local cheio ou indisponível.")}}
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function toast(msg){const t=el("div","toast glass",esc(msg));$("#toasts").append(t);setTimeout(()=>t.remove(),3400)}
function modal(title,bodyHTML,onOk,okLabel="Salvar"){
  const ov=el("div","overlay");ov.innerHTML=`<div class="modal-box glass"><div class="row between"><h3 style="margin:0">${esc(title)}</h3><button class="icon-btn" data-x>✕</button></div><div class="modal-body">${bodyHTML}</div><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-x>Cancelar</button>${onOk?`<button class="btn primary" data-ok>${esc(okLabel)}</button>`:""}</div></div>`;
  $("#modal-root").append(ov);
  const close=()=>ov.remove();
  $$("[data-x]",ov).forEach(b=>b.onclick=close);
  ov.addEventListener("mousedown",e=>{if(e.target===ov)close()});
  const ok=$("[data-ok]",ov);if(ok)ok.onclick=()=>{if(onOk(ov)!==false)close()};
  const f=$("input,textarea,select",ov);if(f)f.focus();
  return ov;
}
function confirmBox(title,msg,buttons){ // buttons: [{label,cls,fn}]
  const ov=el("div","overlay");ov.innerHTML=`<div class="modal-box glass"><h3 style="margin-top:0">${esc(title)}</h3><p>${esc(msg)}</p><div class="row" style="justify-content:flex-end;flex-wrap:wrap"></div></div>`;
  const row=$(".row",ov);buttons.forEach(b=>{const btn=el("button","btn "+(b.cls||""),esc(b.label));btn.onclick=()=>{ov.remove();b.fn&&b.fn()};row.append(btn)});
  $("#modal-root").append(ov);
}
function contextMenu(x,y,items){
  const c=$("#ctx");c.innerHTML="";c.classList.remove("hidden");
  items.forEach(it=>{if(it==="-"){c.append(el("hr"));return}const b=el("button","",esc(it.label));b.onclick=()=>{c.classList.add("hidden");it.fn()};c.append(b)});
  c.style.left=Math.min(x,innerWidth-210)+"px";c.style.top=Math.min(y,innerHeight-items.length*38-20)+"px";
}
document.addEventListener("mousedown",e=>{if(!e.target.closest("#ctx"))$("#ctx").classList.add("hidden");
  if(!e.target.closest("#sys-menu")&&!e.target.closest("#menu-btn"))$("#sys-menu").classList.add("hidden")});

/* ---------- Sistema de arquivos virtual ---------- */
function folder(name,children=[]){return{id:uid(),name,type:"folder",children,created:Date.now(),modified:Date.now()}}
function file(name,content=""){return{id:uid(),name,type:"file",content,created:Date.now(),modified:Date.now()}}
function defaultFS(){
  const home=folder("Home",[
    file("Bem-vindo.txt","Bem-vindo ao Nexa OS!\n\nEste é o seu sistema de arquivos virtual, salvo no navegador.\nAbra este arquivo no Write ou no Code, crie pastas no Files e experimente o Terminal com o comando help.\n"),
    file("README.md","# Nexa OS\n\nSistema web original, fase 1.\n\n- Files, Write, Presentation, Code e App Builder\n- Notes, Tasks, Calendar, Calculator, Terminal e App Center\n"),
  ]);
  return folder("Raiz",[home,folder("Desktop"),folder("Documents",[file("Ideias.txt","Ideias para o Nexa OS:\n- mais temas\n- novos apps na fase 2\n")]),
    folder("Downloads"),folder("Music"),folder("Pictures"),folder("Videos"),folder("Trash")]);
}
let FS=load("fs",null); if(!FS||!FS.children){FS=defaultFS();save("fs",FS)}
const saveFS=()=>save("fs",FS);
let recents=load("recents",[]);
function nodeAt(path){let n=FS;for(const p of path){n=(n.children||[]).find(c=>c.name===p);if(!n)return null}return n}
function allFiles(node=FS,path=[],out=[]){(node.children||[]).forEach(c=>{const p=[...path,c.name];if(c.type==="file")out.push({node:c,path:p});else allFiles(c,p,out)});return out}
function uniqueName(parent,name){if(!parent.children.some(c=>c.name===name))return name;const i=name.lastIndexOf(".");const base=i>0?name.slice(0,i):name,ext=i>0?name.slice(i):"";let n=2;while(parent.children.some(c=>c.name===`${base} (${n})${ext}`))n++;return `${base} (${n})${ext}`}
function addRecent(path){recents=[path.join("/"),...recents.filter(r=>r!==path.join("/"))].slice(0,7);save("recents",recents);renderWidgets()}
function glyphFor(n){if(n.type==="folder")return"▣";const e=n.name.split(".").pop().toLowerCase();
  return({txt:"≣",md:"≣",html:"</>",js:"JS",css:"#",json:"{}",png:"▦",jpg:"▦",jpeg:"▦",gif:"▦",mp3:"♪",mp4:"▶",pdf:"▤",nexa:"◆",pres:"▭",doc:"≣"}[e]||"▢")}
function fmtSize(n){if(n.type==="folder")return (n.children.length)+" itens";const b=new Blob([n.content||""]).size;return b<1024?b+" B":(b/1024).toFixed(1)+" KB"}

/* ---------- Configurações ---------- */
let settings=load("settings",{dark:false,wall:"aurora",widgets:{conta:true,relogio:true,clima:true,recentes:true},
  quick:["apps","files","write","presentation","appbuilder","tasks","notes","calendar","code","terminal","appcenter","browser"]});
const saveSettings=()=>save("settings",settings);
function applySettings(){document.body.classList.toggle("dark",!!settings.dark);document.body.dataset.wall=settings.wall;renderWidgets();renderQuick()}

/* ---------- Registro de apps ---------- */
const APPS=[
 {id:"apps",name:"Apps",icon:"▦",grad:"linear-gradient(135deg,#0e7c86,#14b8a6)",phase:1},
 {id:"files",name:"Files",icon:"▣",grad:"linear-gradient(135deg,#2563eb,#38bdf8)",phase:1,desc:"Arquivos e pastas"},
 {id:"write",name:"Write",icon:"✎",grad:"linear-gradient(135deg,#1d4ed8,#60a5fa)",phase:1,desc:"Documentos"},
 {id:"presentation",name:"Presentation",icon:"▭",grad:"linear-gradient(135deg,#ea580c,#fbbf24)",phase:1,desc:"Apresentações"},
 {id:"code",name:"Code",icon:"</>",grad:"linear-gradient(135deg,#0f2a4a,#2563eb)",phase:1,desc:"Editor de código"},
 {id:"appbuilder",name:"App Builder",icon:"⬢",grad:"linear-gradient(135deg,#111827,#4b5563)",phase:1,desc:"Crie seus apps"},
 {id:"notes",name:"Notes",icon:"✦",grad:"linear-gradient(135deg,#f59e0b,#fde68a)",phase:1,desc:"Notas rápidas"},
 {id:"tasks",name:"Tasks",icon:"✓",grad:"linear-gradient(135deg,#7c3aed,#c084fc)",phase:1,desc:"Tarefas e quadro"},
 {id:"calendar",name:"Calendar",icon:"▤",grad:"linear-gradient(135deg,#0d9488,#5eead4)",phase:1,desc:"Agenda"},
 {id:"calculator",name:"Calculator",icon:"÷",grad:"linear-gradient(135deg,#ea580c,#fb923c)",phase:1,desc:"Calculadora"},
 {id:"terminal",name:"Terminal",icon:">_",grad:"linear-gradient(135deg,#000,#374151)",phase:1,desc:"Linha de comando"},
 {id:"appcenter",name:"App Center",icon:"⬣",grad:"linear-gradient(135deg,#6d28d9,#db2777)",phase:1,desc:"Catálogo de apps"},
 {id:"settings",name:"Settings",icon:"⚙",grad:"linear-gradient(135deg,#4b5563,#9ca3af)",phase:1,desc:"Aparência e layout"},
 {id:"data",name:"Data",icon:"▦",grad:"linear-gradient(135deg,#15803d,#4ade80)",phase:2,desc:"Planilhas"},
 {id:"draw",name:"Draw",icon:"✿",grad:"linear-gradient(135deg,#c026d3,#f0abfc)",phase:3,desc:"Desenho"},
 {id:"music",name:"Music",icon:"♪",grad:"linear-gradient(135deg,#dc2626,#fb7185)",phase:3,desc:"Música"},
 {id:"photos",name:"Photos",icon:"❀",grad:"linear-gradient(135deg,#f59e0b,#facc15)",phase:3,desc:"Fotos"},
 {id:"pdf",name:"PDF",icon:"▤",grad:"linear-gradient(135deg,#b91c1c,#f87171)",phase:3,desc:"Documentos PDF"},
 {id:"video",name:"Video",icon:"▶",grad:"linear-gradient(135deg,#1f2937,#6b7280)",phase:3,desc:"Vídeos"},
 {id:"browser",name:"Browser",icon:"◎",grad:"linear-gradient(135deg,#0369a1,#38bdf8)",phase:3,desc:"Navegador"},
 {id:"activity",name:"Activity Monitor",icon:"∿",grad:"linear-gradient(135deg,#0e7c86,#2dd4bf)",phase:2,desc:"Processos"},
 {id:"connect",name:"Connect",icon:"⬡",grad:"linear-gradient(135deg,#0d9488,#34d399)",phase:3,desc:"Comunidade"},
 {id:"mail",name:"Mail",icon:"✉",grad:"linear-gradient(135deg,#2563eb,#93c5fd)",phase:3,desc:"E-mail"},
 {id:"pods",name:"Pods",icon:"◉",grad:"linear-gradient(135deg,#7c2d12,#fb923c)",phase:3,desc:"Podcasts"},
 {id:"workspaces",name:"Workspaces",icon:"W",grad:"linear-gradient(135deg,#0f766e,#2dd4bf)",phase:3,desc:"Projetos"},
 {id:"trash",name:"Trash",icon:"♺",grad:"linear-gradient(135deg,#6b7280,#d1d5db)",phase:1,desc:"Lixeira"},
];
let installed=load("installed",[]);        // apps criados no App Builder
let catalogInstalled=load("catalog",[]);  // itens do App Center
const appById=id=>APPS.find(a=>a.id===id)||installed.find(a=>a.id===id)||catalogInstalled.find(a=>a.id===id);
function iconHTML(app,sm){return `<span class="app-icon ${sm?"sm":""}" style="background:${app.grad}">${esc(app.icon)}</span>`}

/* ---------- Gerenciador de janelas ---------- */
let zTop=30, cascade=0; const wins=new Map(); // id -> {el,appId,minimized,onCloseCheck}
function openWindow(appId,title,build,opts={}){
  const existing=[...wins.values()].find(w=>w.appId===appId&&!opts.multi);
  if(existing){restoreWin(existing);focusWin(existing);return existing}
  const area=$("#windows");const W=opts.w||Math.min(920,area.clientWidth-40),H=opts.h||Math.min(620,area.clientHeight-30);
  cascade=(cascade+28)%140;
  const winEl=el("section","win glass");
  winEl.style.cssText=`left:${Math.max(6,(area.clientWidth-W)/2+cascade-70)}px;top:${Math.max(4,(area.clientHeight-H)/2+cascade-50)}px;width:${W}px;height:${H}px;z-index:${++zTop}`;
  winEl.innerHTML=`<div class="titlebar"><button class="tl close" title="Fechar"></button><button class="tl min" title="Minimizar"></button><button class="tl maxb" title="Maximizar"></button><div class="win-title">${esc(title)}</div><span style="width:51px"></span></div><div class="win-body"></div><div class="resize-r"></div><div class="resize-b"></div><div class="resize"></div>`;
  area.append(winEl);
  const win={id:uid(),appId,el:winEl,body:$(".win-body",winEl),minimized:false,maximized:false,onCloseCheck:null,setTitle:t=>$(".win-title",winEl).textContent=t};
  wins.set(win.id,win);
  winEl.addEventListener("mousedown",()=>focusWin(win));
  $(".tl.close",winEl).onclick=()=>closeWin(win);
  $(".tl.min",winEl).onclick=()=>{win.minimized=true;winEl.classList.add("hidden");renderDock()};
  $(".tl.maxb",winEl).onclick=()=>{win.maximized=!win.maximized;winEl.classList.toggle("max",win.maximized)};
  dragify(win);resizify(win);
  try{build(win)}catch(err){win.body.innerHTML=`<div class="main-pane"><h3>Algo deu errado neste app</h3><pre>${esc(err.message)}</pre></div>`}
  focusWin(win);renderDock();return win;
}
function focusWin(win){win.el.style.zIndex=++zTop;const a=appById(win.appId);$("#active-app").textContent=a?a.name:""}
function restoreWin(win){win.minimized=false;win.el.classList.remove("hidden");renderDock()}
function closeWin(win){
  const done=()=>{win.el.remove();wins.delete(win.id);renderDock()};
  if(win.onCloseCheck&&win.onCloseCheck()){ // true = tem alterações não salvas
    confirmBox("Alterações não salvas","Este documento tem alterações não salvas. Se fechar agora, elas serão perdidas.",
      [{label:"Cancelar"},{label:"Fechar sem salvar",cls:"danger",fn:done}]);
  }else done();
}
function dragify(win){
  const bar=$(".titlebar",win.el);let sx,sy,ox,oy,drag=false;
  bar.addEventListener("pointerdown",e=>{if(e.target.closest(".tl")||win.maximized)return;drag=true;sx=e.clientX;sy=e.clientY;ox=win.el.offsetLeft;oy=win.el.offsetTop;bar.setPointerCapture(e.pointerId)});
  bar.addEventListener("pointermove",e=>{if(!drag)return;win.el.style.left=(ox+e.clientX-sx)+"px";win.el.style.top=Math.max(0,oy+e.clientY-sy)+"px"});
  bar.addEventListener("pointerup",()=>drag=false);
  bar.addEventListener("dblclick",e=>{if(!e.target.closest(".tl"))$(".tl.maxb",win.el).click()});
}
function resizify(win){
  [[".resize",1,1],[".resize-r",1,0],[".resize-b",0,1]].forEach(([sel,dx,dy])=>{
    const h=$(sel,win.el);let sx,sy,ow,oh,on=false;
    h.addEventListener("pointerdown",e=>{if(win.maximized)return;on=true;sx=e.clientX;sy=e.clientY;ow=win.el.offsetWidth;oh=win.el.offsetHeight;h.setPointerCapture(e.pointerId);e.stopPropagation()});
    h.addEventListener("pointermove",e=>{if(!on)return;if(dx)win.el.style.width=Math.max(300,ow+e.clientX-sx)+"px";if(dy)win.el.style.height=Math.max(200,oh+e.clientY-sy)+"px"});
    h.addEventListener("pointerup",()=>on=false);
  });
}
function renderDock(){
  const dock=$("#dock");dock.innerHTML="";
  const fixed=["apps","files","appcenter","settings"];
  const openIds=[...new Set([...wins.values()].map(w=>w.appId))];
  const items=[...fixed,...openIds.filter(id=>!fixed.includes(id))];
  items.forEach((id,i)=>{
    if(i===fixed.length&&openIds.some(x=>!fixed.includes(x)))dock.append(el("div","dock-sep"));
    const app=appById(id);if(!app)return;
    const b=el("button","dock-item"+(openIds.includes(id)?" open":""),iconHTML(app)+'<span class="dock-dot"></span>');
    b.title=app.name;
    b.onclick=()=>{const w=[...wins.values()].find(x=>x.appId===id);if(w){w.minimized?restoreWin(w):focusWin(w)}else openApp(id)};
    dock.append(b);
  });
}

/* ---------- Desktop: widgets, atalhos, lançador ---------- */
function renderQuick(){
  const g=$("#quick-grid");g.innerHTML="";
  settings.quick.forEach(id=>{const a=appById(id);if(!a)return;
    const b=el("button","quick",iconHTML(a)+`<span>${esc(a.name)}</span>`);b.onclick=()=>openApp(id);g.append(b)});
}
function renderWidgets(){
  const L=$("#widgets-left"),R=$("#widgets-right");if(!L)return;L.innerHTML="";R.innerHTML="";
  const w=settings.widgets;
  if(w.conta)L.append(el("div","widget glass",`<h4>Conta</h4><strong>Convidado</strong><div class="muted small">Sessão local, sem nuvem</div>`));
  const now=new Date();
  if(w.relogio)R.append(el("div","widget glass",`<h4>Relógio e data</h4><div class="big-time">${now.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</div><div>${now.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"})}</div>`));
  if(w.clima)R.append(el("div","widget glass",`<h4>Clima (ilustrativo)</h4><div class="big-time">24°C</div><div>Parcialmente nublado</div><div class="muted small">Amanhã 26°/18° · Sáb 25°/17°</div>`));
  if(w.recentes){const box=el("div","widget glass","<h4>Arquivos recentes</h4>");
    if(!recents.length)box.append(el("div","muted small","Arquivos abertos aparecerão aqui."));
    recents.forEach(r=>{const b=el("button","side-item","▢ "+esc(r.split("/").pop()));b.onclick=()=>openFilePath(r.split("/"));box.append(b)});
    const ob=el("button","btn small","Abrir Files");ob.onclick=()=>openApp("files");box.append(ob);R.append(box)}
}
function tickClock(){const c=$("#clock");if(c)c.textContent=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});if(new Date().getSeconds()===0)renderWidgets()}
setInterval(tickClock,1000);
function openLauncher(prefill=""){
  $("#launcher").classList.remove("hidden");const s=$("#launcher-search");s.value=prefill;renderLauncher(prefill);s.focus();
}
function renderLauncher(q=""){
  const g=$("#launcher-grid");g.innerHTML="";q=q.toLowerCase();
  const all=[...APPS.filter(a=>a.id!=="apps"),...installed,...catalogInstalled];
  all.filter(a=>a.name.toLowerCase().includes(q)).forEach(a=>{
    const tag=a.phase>1?`<span class="phase-tag">Fase ${a.phase}</span>`:a.catalog?'<span class="phase-tag">Catálogo</span>':a.custom?'<span class="phase-tag">Seu app</span>':"";
    const b=el("button","launch-item",iconHTML(a)+`<span>${esc(a.name)}</span>${tag}`);
    b.onclick=()=>{$("#launcher").classList.add("hidden");openApp(a.id)};g.append(b)});
  if(!g.children.length)g.innerHTML='<p class="muted">Nenhum app encontrado.</p>';
}
function openApp(id,arg){
  if(id==="apps")return openLauncher();
  const app=appById(id);if(!app)return;
  if(app.phase>1)return openWindow(id,app.name,win=>{
    win.body.innerHTML=`<div class="start-screen"><div class="g" style="font-size:52px">${iconHTML(app)}</div><h2>${esc(app.name)}</h2>
    <p class="muted">${esc(app.desc||"")} — previsto para a <strong>fase ${app.phase}</strong> do Nexa OS.</p>
    <p class="muted small">Esta janela é apenas informativa: o app ainda não foi construído, para não fingir que funciona.</p></div>`},{w:480,h:380});
  if(app.custom)return openWindow(id,app.name,win=>{
    const f=el("iframe","preview");f.setAttribute("sandbox","allow-scripts");f.srcdoc=app.html;win.body.append(f)},{w:app.width||760,h:app.height||540,multi:false});
  if(app.catalog)return openWindow(id,app.name,win=>{
    win.body.innerHTML=`<div class="start-screen">${iconHTML(app)}<h2>${esc(app.name)}</h2><p class="muted">${esc(app.desc||"")}</p>
    <p class="muted small">Item de catálogo do App Center (inspiração). Não é o app de terceiros nem o executa.</p></div>`},{w:480,h:400});
  const builders={files:buildFiles,write:buildWrite,presentation:buildPresentation,code:buildCode,appbuilder:buildAppBuilder,
    notes:buildNotes,tasks:buildTasks,calendar:buildCalendar,calculator:buildCalculator,terminal:buildTerminal,
    appcenter:buildAppCenter,settings:buildSettings,trash:(win)=>buildFiles(win,["Trash"])};
  const sizes={files:[920,600],write:[980,680],presentation:[1040,660],code:[1020,680],appbuilder:[1060,680],appcenter:[960,640],calendar:[920,620],tasks:[900,600],notes:[860,580],settings:[760,560],terminal:[820,540],calculator:[420,640]};
  const [w,h]=sizes[id]||[820,560];
  return openWindow(id,app.name,win=>builders[id](win,arg),{w,h,multi:!!arg});
}
function openFilePath(path){
  const n=nodeAt(path);if(!n)return toast("Arquivo não encontrado.");
  if(n.type==="folder")return openApp("files",path);
  addRecent(path);
  if(/\.pres$/i.test(n.name))return openApp("presentation",path);
  if(/\.(js|css|json|md)$/i.test(n.name))return openApp("code",path);
  return openApp("write",path);
}
function download(name,content,type="text/plain"){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

/* ---------- Files ---------- */
function buildFiles(win,startPath){
  let path=startPath?[...startPath]:["Home"],view="icons",sort="name",query="",selected=null;
  win.body.innerHTML=`<div class="app-col"><div class="toolbar">
    <button class="btn small" data-act="back">← Voltar</button><span class="crumb"></span><span class="spacer"></span>
    <input type="search" placeholder="Buscar por nome…" data-q>
    <select data-view><option value="icons">Ícones</option><option value="grade">Grade</option><option value="list">Lista</option></select>
    <select data-sort><option value="name">Nome</option><option value="kind">Tipo</option><option value="date">Data</option><option value="size">Tamanho</option></select>
    <button class="btn small" data-act="newfolder">Nova pasta</button><button class="btn small" data-act="newfile">Novo arquivo</button>
    <label class="btn small">Enviar<input type="file" multiple hidden data-upload></label>
    <button class="btn small danger hidden" data-act="empty">Esvaziar lixeira</button></div>
    <div class="split" style="flex:1"><aside class="sidebar"></aside><div class="main-pane"></div></div></div>`;
  const side=$(".sidebar",win.body),main=$(".main-pane",win.body);
  const favs=["Home","Desktop","Documents","Downloads","Music","Pictures","Videos"];
  function renderSide(){
    side.innerHTML="<h5>FAVORITOS</h5>";
    favs.forEach(f=>{const b=el("button","side-item"+(path.join("/")===f?" sel":""),"▣ "+f);b.onclick=()=>{path=[f];selected=null;render()};side.append(b)});
    side.append(el("h5","","VOLUMES"));side.append(el("div","side-item","◆ Nexa Storage (local)"));
    side.append(el("h5","","OUTROS"));
    const t=el("button","side-item"+(path[0]==="Trash"?" sel":""),"♺ Trash");t.onclick=()=>{path=["Trash"];selected=null;render()};side.append(t);
  }
  function items(){
    let list;
    if(query){const q=query.toLowerCase();list=allFiles().filter(f=>f.node.name.toLowerCase().includes(q)).map(f=>({node:f.node,path:f.path}))}
    else{const dir=nodeAt(path);list=(dir?dir.children:[]).map(n=>({node:n,path:[...path,n.name]}))}
    const key={name:a=>a.node.name.toLowerCase(),kind:a=>a.node.type+ a.node.name,date:a=>-a.node.modified,size:a=>-(a.node.content||"").length}[sort];
    return list.sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0);
  }
  function render(){
    renderSide();
    $(".crumb",win.body).textContent=query?`Busca: “${query}”`:"/ "+path.join(" / ");
    $("[data-act=empty]",win.body).classList.toggle("hidden",path[0]!=="Trash");
    const list=items();main.innerHTML="";
    if(!list.length){main.innerHTML=`<p class="muted" style="text-align:center;padding:40px">${path[0]==="Trash"?"A lixeira está vazia.":"Nada por aqui ainda."}</p>`;return}
    const openItem=it=>{if(it.node.type==="folder"){path=it.path;query="";$("[data-q]",win.body).value="";selected=null;render()}else openFilePath(it.path)};
    const menu=(e,it)=>{e.preventDefault();selected=it;render();
      const inTrash=it.path[0]==="Trash";
      contextMenu(e.clientX,e.clientY,[
        {label:"Abrir",fn:()=>openItem(it)},
        ...(it.node.type==="file"?[{label:"Abrir no Write",fn:()=>openApp("write",it.path)},{label:"Abrir no Code",fn:()=>openApp("code",it.path)},
          {label:"Baixar",fn:()=>download(it.node.name,it.node.content||"")}]:[]),
        {label:"Renomear",fn:()=>rename(it)},{label:"Duplicar",fn:()=>duplicate(it)},
        {label:"Informações",fn:()=>info(it)},"-",
        inTrash?{label:"Restaurar para Home",fn:()=>restore(it)}:{label:"Mover para a lixeira",fn:()=>toTrash(it)},
        ...(inTrash?[{label:"Excluir definitivamente",fn:()=>delForever(it)}]:[]),
      ])};
    if(view==="list"){
      const tb=el("table","file-list","<tr><th>Nome</th><th>Tipo</th><th>Tamanho</th><th>Modificado</th></tr>");
      list.forEach(it=>{const tr=el("tr",selected===it?"sel":"",`<td>${glyphFor(it.node)} ${esc(it.node.name)}</td><td>${it.node.type==="folder"?"Pasta":"Arquivo"}</td><td>${fmtSize(it.node)}</td><td>${new Date(it.node.modified).toLocaleString("pt-BR")}</td>`);
        tr.onclick=()=>{selected=it;render()};tr.ondblclick=()=>openItem(it);tr.oncontextmenu=e=>menu(e,it);tb.append(tr)});
      main.append(tb);
    }else{
      const grid=el("div","file-grid"+(view==="grade"?" grade":""));
      list.forEach(it=>{const b=el("button","file-item"+(selected===it?" sel":""),`<span class="file-glyph">${glyphFor(it.node)}</span><span>${esc(it.node.name)}</span>`);
        b.onclick=()=>{selected=it;render()};b.ondblclick=()=>openItem(it);b.oncontextmenu=e=>menu(e,it);grid.append(b)});
      main.append(grid);
    }
  }
  function parentOf(it){return nodeAt(it.path.slice(0,-1))}
  function rename(it){modal("Renomear",`<label>Nome</label><input type="text" value="${esc(it.node.name)}">`,ov=>{
    const v=$("input",ov).value.trim();if(!v)return false;it.node.name=uniqueName(parentOf(it),v);it.node.modified=Date.now();saveFS();render()})}
  function duplicate(it){const p=parentOf(it);const copy=structuredClone(it.node);copy.id=uid();copy.name=uniqueName(p,it.node.name);p.children.push(copy);saveFS();render();toast("Duplicado.")}
  function toTrash(it){const p=parentOf(it);p.children=p.children.filter(c=>c!==it.node);nodeAt(["Trash"]).children.push(it.node);saveFS();selected=null;render();toast("Movido para a lixeira.")}
  function restore(it){const p=parentOf(it);p.children=p.children.filter(c=>c!==it.node);const home=nodeAt(["Home"]);it.node.name=uniqueName(home,it.node.name);home.children.push(it.node);saveFS();render();toast("Restaurado para Home.")}
  function delForever(it){const p=parentOf(it);p.children=p.children.filter(c=>c!==it.node);saveFS();render()}
  function info(it){modal("Informações",`<p><strong>Nome:</strong> ${esc(it.node.name)}</p><p><strong>Tipo:</strong> ${it.node.type==="folder"?"Pasta":"Arquivo"}</p>
    <p><strong>Onde:</strong> /${esc(it.path.join("/"))}</p><p><strong>Tamanho:</strong> ${fmtSize(it.node)}</p>
    <p><strong>Criado:</strong> ${new Date(it.node.created).toLocaleString("pt-BR")}</p><p><strong>Modificado:</strong> ${new Date(it.node.modified).toLocaleString("pt-BR")}</p>`,null)}
  win.body.addEventListener("click",e=>{
    const act=e.target.closest("[data-act]")?.dataset.act;if(!act)return;
    const dir=nodeAt(path[0]==="Trash"?["Home"]:path);
    if(act==="back"){if(path.length>1)path=path.slice(0,-1);render()}
    if(act==="newfolder")modal("Nova pasta",'<label>Nome</label><input type="text" value="Nova pasta">',ov=>{
      const v=$("input",ov).value.trim();if(!v)return false;dir.children.push(folder(uniqueName(dir,v)));saveFS();render()});
    if(act==="newfile")modal("Novo arquivo",'<label>Nome (com extensão)</label><input type="text" value="arquivo.txt">',ov=>{
      const v=$("input",ov).value.trim();if(!v)return false;dir.children.push(file(uniqueName(dir,v),""));saveFS();render()});
    if(act==="empty")confirmBox("Esvaziar lixeira","Excluir definitivamente tudo que está na lixeira?",
      [{label:"Cancelar"},{label:"Esvaziar",cls:"danger",fn:()=>{nodeAt(["Trash"]).children=[];saveFS();render()}}]);
  });
  $("[data-q]",win.body).oninput=e=>{query=e.target.value.trim();render()};
  $("[data-view]",win.body).onchange=e=>{view=e.target.value;render()};
  $("[data-sort]",win.body).onchange=e=>{sort=e.target.value;render()};
  $("[data-upload]",win.body).onchange=e=>{
    const dir=nodeAt(path[0]==="Trash"?["Downloads"]:path);
    [...e.target.files].forEach(f=>{const done=content=>{dir.children.push(file(uniqueName(dir,f.name),content));saveFS();render();toast("Enviado: "+f.name)};
      if(f.size<400000&&/text|json|markdown|javascript|css|html/.test(f.type||"")||/\.(txt|md|js|css|html|json|csv)$/i.test(f.name))f.text().then(done);
      else done(`[arquivo binário enviado: ${f.name}, ${f.size} bytes — conteúdo não guardado nesta fase]`)});
  };
  main.addEventListener("contextmenu",e=>{if(e.target===main){e.preventDefault();
    contextMenu(e.clientX,e.clientY,[{label:"Nova pasta",fn:()=>$("[data-act=newfolder]",win.body).click()},
      {label:"Novo arquivo",fn:()=>$("[data-act=newfile]",win.body).click()},{label:"Atualizar",fn:render}])}});
  render();
}

/* ---------- Write (Docs) ---------- */
function buildWrite(win,openPath){
  let docName="Documento sem título",dirty=false,zoom=100,currentPath=openPath||null;
  win.onCloseCheck=()=>dirty;
  function start(){
    win.body.innerHTML=`<div class="start-screen"><h2>Write</h2><p class="muted">Documentos salvos no seu sistema de arquivos virtual.</p>
      <div class="cards">
      <button class="start-card" data-s="blank"><span class="g">✎</span><strong>Documento em branco</strong></button>
      <button class="start-card" data-s="open"><span class="g">▣</span><strong>Abrir arquivo</strong><span class="muted small">do Files</span></button>
      <label class="start-card"><span class="g">⇪</span><strong>Importar .txt</strong><input type="file" accept=".txt,.md,.html" hidden data-import></label>
      </div></div>`;
    $("[data-s=blank]",win.body).onclick=()=>editor("<h1>Título</h1><p>Comece a escrever…</p>");
    $("[data-s=open]",win.body).onclick=()=>{
      const files=allFiles().filter(f=>/\.(txt|md|html|doc)$/i.test(f.node.name));
      modal("Abrir documento",files.length?files.map((f,i)=>`<button class="side-item" data-f="${i}">▢ ${esc(f.path.join("/"))}</button>`).join(""):'<p class="muted">Nenhum documento encontrado.</p>',null);
      $$("[data-f]").forEach(b=>b.onclick=()=>{const f=files[+b.dataset.f];currentPath=f.path;docName=f.node.name.replace(/\.[^.]+$/,"");
        editor(/\.html$/i.test(f.node.name)?f.node.content:esc(f.node.content).replace(/\n/g,"<br>"));$("#modal-root").innerHTML="";addRecent(f.path)});
    };
    $("[data-import]",win.body).onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{docName=f.name.replace(/\.[^.]+$/,"");
      editor(/\.html$/i.test(f.name)?t:esc(t).replace(/\n/g,"<br>"))})};
  }
  function editor(html){
    dirty=false;win.setTitle("Write — "+docName);
    const fonts=["system-ui","Arial","Georgia","Times New Roman","Courier New","Verdana","Trebuchet MS","Palatino","Garamond","Calibri","Impact"];
    win.body.innerHTML=`<div class="app-col">
      <div class="toolbar"><strong data-name>${esc(docName)}</strong><span class="spacer"></span>
      <button class="btn small" data-a="new">Novo</button><button class="btn small" data-a="save">Salvar</button>
      <button class="btn small" data-a="dl-txt">Baixar .txt</button><button class="btn small" data-a="dl-html">Baixar .html</button>
      <button class="btn small" data-a="print">Imprimir</button></div>
      <div class="ribbon-tabs">${["Home","Insert","Layout","View"].map((t,i)=>`<button data-tab="${t}" class="${i?"":"sel"}">${t}</button>`).join("")}</div>
      <div class="ribbon" data-ribbon></div>
      <div class="doc-wrap"><div class="doc-page" contenteditable="true">${html}</div></div>
      <div class="statusbar"><span data-count></span><span>Zoom <button data-z="-">−</button> <span data-zoom>100%</span> <button data-z="+">+</button></span></div></div>`;
    const page=$(".doc-page",win.body),ribbon=$("[data-ribbon]",win.body);
    const cmd=(c,v=null)=>{page.focus();document.execCommand(c,false,v);mark()};
    function mark(){dirty=true;count()}
    function count(){const t=page.innerText.trim();$("[data-count]",win.body).textContent=
      `${t?t.split(/\s+/).length:0} palavras · ${page.innerText.length} caracteres${dirty?" · não salvo":" · salvo"}`}
    const ribbons={
      Home:`<select data-font>${fonts.map(f=>`<option>${f}</option>`).join("")}</select>
        <select data-size>${[10,12,14,16,18,20,24,28,32,40,48].map(s=>`<option ${s===16?"selected":""}>${s}</option>`).join("")}</select>
        <button data-c="bold"><b>B</b></button><button data-c="italic"><i>I</i></button><button data-c="underline"><u>U</u></button>
        <button data-c="strikeThrough"><s>S</s></button>
        <label>Cor <input type="color" data-color value="#17202b"></label>
        <label>Destaque <input type="color" data-hilite value="#fff3a3"></label>
        <button data-c="justifyLeft">⇤</button><button data-c="justifyCenter">↔</button><button data-c="justifyRight">⇥</button><button data-c="justifyFull">☰</button>
        <button data-c="insertUnorderedList">• Lista</button><button data-c="insertOrderedList">1. Lista</button>
        <button data-c="outdent">← Recuo</button><button data-c="indent">Recuo →</button>
        <select data-style><option value="p">Normal</option><option value="h1">Título 1</option><option value="h2">Título 2</option>
        <option value="h3">Título 3</option><option value="blockquote">Citação</option><option value="pre">Código</option></select>
        <button data-c="removeFormat">Limpar formatação</button>
        <button data-c="undo">↩</button><button data-c="redo">↪</button>`,
      Insert:`<button data-i="table">Tabela</button><button data-i="image">Imagem por URL</button><button data-i="link">Link</button>
        <button data-i="hr">Linha horizontal</button><button data-i="pagebreak">Quebra de página</button>
        <button data-i="quote">Citação</button><button data-i="code">Bloco de código</button>`,
      Layout:`<label>Margens <select data-margin><option value="36px 44px">Estreitas</option><option value="64px 72px" selected>Normais</option><option value="90px 110px">Largas</option></select></label>
        <label>Espaçamento <select data-lh><option>1.2</option><option selected>1.55</option><option>1.9</option><option>2.3</option></select></label>
        <label>Colunas <select data-cols><option>1</option><option>2</option><option>3</option></select></label>`,
      View:`<button data-v="zoomout">Zoom −</button><button data-v="zoomin">Zoom +</button>
        <button data-v="find">Localizar e substituir</button><button data-v="print">Imprimir</button>
        <span class="muted small">Modo de leitura: edite direto na página.</span>`,
    };
    function showTab(t){ribbon.innerHTML=ribbons[t];wireRibbon()}
    function wireRibbon(){
      $$("[data-c]",ribbon).forEach(b=>b.onclick=()=>cmd(b.dataset.c));
      const f=$("[data-font]",ribbon);if(f)f.onchange=()=>cmd("fontName",f.value);
      const s=$("[data-size]",ribbon);if(s)s.onchange=()=>{page.focus();document.execCommand("fontSize",false,"7");
        $$('font[size="7"]',page).forEach(n=>{n.removeAttribute("size");n.style.fontSize=s.value+"px"});mark()};
      const c=$("[data-color]",ribbon);if(c)c.oninput=()=>cmd("foreColor",c.value);
      const h=$("[data-hilite]",ribbon);if(h)h.oninput=()=>cmd("hiliteColor",h.value);
      const st=$("[data-style]",ribbon);if(st)st.onchange=()=>cmd("formatBlock",st.value);
      $$("[data-i]",ribbon).forEach(b=>b.onclick=()=>{
        const k=b.dataset.i;
        if(k==="table")cmd("insertHTML","<table><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></table><p></p>");
        if(k==="hr")cmd("insertHTML","<hr><p></p>");
        if(k==="pagebreak")cmd("insertHTML",'<div style="break-after:page;border-top:2px dashed #bbb;margin:24px 0"></div><p></p>');
        if(k==="quote")cmd("formatBlock","blockquote");
        if(k==="code")cmd("formatBlock","pre");
        if(k==="image")modal("Inserir imagem",'<label>URL da imagem</label><input type="text" placeholder="https://…">',ov=>{
          const u=$("input",ov).value.trim();if(u)cmd("insertHTML",`<img src="${esc(u)}" style="max-width:100%">`)});
        if(k==="link")modal("Inserir link",'<label>URL</label><input type="text" placeholder="https://…">',ov=>{
          const u=$("input",ov).value.trim();if(u)cmd("createLink",u)});
      });
      const m=$("[data-margin]",ribbon);if(m)m.onchange=()=>page.style.padding=m.value;
      const lh=$("[data-lh]",ribbon);if(lh)lh.onchange=()=>page.style.lineHeight=lh.value;
      const co=$("[data-cols]",ribbon);if(co)co.onchange=()=>page.style.columnCount=co.value;
      $$("[data-v]",ribbon).forEach(b=>b.onclick=()=>{
        if(b.dataset.v==="zoomin")setZoom(zoom+10);if(b.dataset.v==="zoomout")setZoom(zoom-10);
        if(b.dataset.v==="print")printDoc();
        if(b.dataset.v==="find")modal("Localizar e substituir",'<label>Localizar</label><input type="text" data-find><label>Substituir por</label><input type="text" data-rep>',ov=>{
          const a=$("[data-find]",ov).value,b2=$("[data-rep]",ov).value;if(!a)return false;
          page.innerHTML=page.innerHTML.split(a).join(esc(b2));mark()},"Substituir tudo");
      });
    }
    function setZoom(z){zoom=Math.max(50,Math.min(200,z));page.style.transform=`scale(${zoom/100})`;page.style.transformOrigin="top center";
      $("[data-zoom]",win.body).textContent=zoom+"%"}
    function printDoc(){const w=window.open("","_blank");if(!w)return toast("Permita pop-ups para imprimir.");
      w.document.write(`<html><head><title>${esc(docName)}</title></head><body style="font-family:Georgia,serif;max-width:720px;margin:40px auto;line-height:1.55">${page.innerHTML}</body></html>`);
      w.document.close();w.focus();w.print()}
    function saveDoc(){
      modal("Salvar documento",`<label>Nome</label><input type="text" value="${esc(docName)}">
        <label>Pasta</label><select>${["Documents","Home","Desktop"].map(d=>`<option>${d}</option>`).join("")}</select>`,ov=>{
        docName=$("input",ov).value.trim()||docName;const dir=nodeAt([$("select",ov).value]);
        const name=docName.replace(/\.(html|txt)$/i,"")+".html";
        const ex=dir.children.find(c=>c.name===name);
        if(ex){ex.content=page.innerHTML;ex.modified=Date.now()}else dir.children.push(file(name,page.innerHTML));
        currentPath=[$("select",ov).value,name];saveFS();dirty=false;win.setTitle("Write — "+docName);
        $("[data-name]",win.body).textContent=docName;count();addRecent(currentPath);toast("Documento salvo.")});
    }
    $$("[data-tab]",win.body).forEach(b=>b.onclick=()=>{$$("[data-tab]",win.body).forEach(x=>x.classList.toggle("sel",x===b));showTab(b.dataset.tab)});
    win.body.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
      if(a==="new")start();if(a==="save")saveDoc();if(a==="print")printDoc();
      if(a==="dl-txt")download(docName+".txt",page.innerText);
      if(a==="dl-html")download(docName+".html",`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(docName)}</title></head><body>${page.innerHTML}</body></html>`,"text/html")});
    $$("[data-z]",win.body).forEach(b=>b.onclick=()=>setZoom(zoom+(b.dataset.z==="+"?10:-10)));
    page.addEventListener("input",mark);
    showTab("Home");count();
  }
  if(openPath){const n=nodeAt(openPath);if(n){docName=n.name.replace(/\.[^.]+$/,"");
    editor(/\.html$/i.test(n.name)?n.content:esc(n.content).replace(/\n/g,"<br>"));return}}
  start();
}

/* ---------- Presentation ---------- */
const PRES_THEMES={
  claro:{bg:"#ffffff",fg:"#17202b",accent:"#0e7c86"},escuro:{bg:"#141a24",fg:"#f3f6fa",accent:"#2dd4bf"},
  quente:{bg:"#fdf3e3",fg:"#4a2c14",accent:"#ea580c"},frio:{bg:"#e8f2fb",fg:"#12314f",accent:"#2563eb"},
  floresta:{bg:"#eef7ee",fg:"#173d22",accent:"#2e7d4f"},ameixa:{bg:"#2a1836",fg:"#f6ecff",accent:"#c084fc"},
  areia:{bg:"#f7ecd7",fg:"#54401e",accent:"#b7791f"},grafite:{bg:"#26292e",fg:"#f0f0f0",accent:"#f59e0b"}};
function buildPresentation(win,openPath){
  let deck=null,cur=0,dirty=false,selEl=null;
  win.onCloseCheck=()=>dirty;
  const blankDeck=()=>({title:"Apresentação sem título",theme:"claro",slides:[
    {title:"Título da apresentação",sub:"Seu nome · Data",transition:"fade",elements:[]},
    {title:"Segundo slide",sub:"Clique para editar o texto.",transition:"slide",elements:[]}]});
  function start(){
    win.body.innerHTML=`<div class="start-screen"><h2>Presentation</h2><p class="muted">Slides salvos no sistema de arquivos virtual.</p>
      <div class="cards"><button class="start-card" data-s="blank"><span class="g">▭</span><strong>Apresentação em branco</strong></button>
      <button class="start-card" data-s="open"><span class="g">▣</span><strong>Abrir salva</strong></button></div></div>`;
    $("[data-s=blank]",win.body).onclick=()=>{deck=blankDeck();cur=0;editor()};
    $("[data-s=open]",win.body).onclick=()=>{
      const files=allFiles().filter(f=>/\.pres$/i.test(f.node.name));
      modal("Abrir apresentação",files.length?files.map((f,i)=>`<button class="side-item" data-f="${i}">▭ ${esc(f.path.join("/"))}</button>`).join(""):'<p class="muted">Nenhuma apresentação salva ainda.</p>',null);
      $$("[data-f]").forEach(b=>b.onclick=()=>{try{deck=JSON.parse(files[+b.dataset.f].node.content)}catch(e){deck=blankDeck()}
        cur=0;$("#modal-root").innerHTML="";editor()})};
  }
  function editor(){
    dirty=false;win.setTitle("Presentation — "+deck.title);
    win.body.innerHTML=`<div class="app-col">
      <div class="toolbar"><input type="text" data-title value="${esc(deck.title)}" style="font-weight:700">
      <button class="btn small" data-a="add">+ Slide</button><button class="btn small" data-a="dup">Duplicar</button>
      <button class="btn small" data-a="del">Excluir slide</button><span class="spacer"></span>
      <button class="btn small" data-a="textbox">Caixa de texto</button><button class="btn small" data-a="shape">Forma</button>
      <button class="btn small" data-a="save">Salvar</button><button class="btn small" data-a="json">Exportar JSON</button>
      <button class="btn small" data-a="print">Imprimir</button>
      <button class="btn primary small" data-a="play">▶ Apresentar</button></div>
      <div class="split" style="flex:1"><div class="slides-rail"></div><div class="slide-stage"></div>
      <aside class="design-panel"><h4 style="margin-top:0">Design</h4>
        <label>Tema</label><div class="row" style="flex-wrap:wrap" data-themes></div>
        <label>Transição do slide</label><select data-trans>
          <option value="none">Nenhuma</option><option value="fade">Fade</option><option value="slide">Slide</option><option value="zoom">Zoom</option></select>
        <label>Fonte do elemento</label><select data-font><option>system-ui</option><option>Georgia</option><option>Arial</option>
          <option>Trebuchet MS</option><option>Courier New</option><option>Impact</option></select>
        <label>Tamanho</label><input type="number" data-fsize value="28" min="10" max="128">
        <label>Cor</label><input type="color" data-fcolor value="#0e7c86">
        <button class="btn small" data-a="bold" style="margin-top:10px"><b>Negrito</b></button>
        <button class="btn small danger" data-a="delel" style="margin-top:6px">Excluir elemento</button>
        <p class="muted small">Clique num texto ou forma para selecionar; arraste para mover.</p>
      </aside></div>
      <div class="statusbar"><span data-status></span></div></div>`;
    const rail=$(".slides-rail",win.body),stage=$(".slide-stage",win.body);
    const themesBox=$("[data-themes]",win.body);
    Object.entries(PRES_THEMES).forEach(([name,t])=>{const b=el("button","theme-dot");b.title=name;b.style.background=t.bg;
      b.onclick=()=>{deck.theme=name;dirty=true;render()};themesBox.append(b)});
    function slideHTML(s,editable){
      const t=PRES_THEMES[deck.theme]||PRES_THEMES.claro;
      return `<div class="slide" style="background:${t.bg};color:${t.fg}">
        <div class="slide-title" ${editable?'contenteditable="true" data-f="title"':""} style="color:${t.accent}">${esc(s.title)}</div>
        <div class="slide-sub" ${editable?'contenteditable="true" data-f="sub"':""}>${esc(s.sub)}</div>
        ${s.elements.map((e,i)=>e.type==="shape"
          ?`<div class="slide-el" data-el="${i}" style="left:${e.x}%;top:${e.y}%;width:110px;height:70px;background:${e.color};border-radius:${e.shape==="oval"?"50%":"12px"}"></div>`
          :`<div class="slide-el" data-el="${i}" ${editable?'contenteditable="true"':""} style="left:${e.x}%;top:${e.y}%;font-size:${e.size}px;color:${e.color};font-family:${e.font};font-weight:${e.bold?700:400}">${esc(e.text)}</div>`).join("")}
      </div>`;
    }
    function render(){
      rail.innerHTML="";
      deck.slides.forEach((s,i)=>{const t=PRES_THEMES[deck.theme];
        const b=el("button","thumb"+(i===cur?" sel":""),`<strong>${esc(s.title)}</strong><div>${esc(s.sub)}</div>`);
        b.style.background=t.bg;b.style.color=t.fg;b.onclick=()=>{cur=i;selEl=null;render()};rail.append(b)});
      stage.innerHTML=slideHTML(deck.slides[cur],true);
      $("[data-trans]",win.body).value=deck.slides[cur].transition||"none";
      $("[data-status]",win.body).textContent=`Tema ${deck.theme} · Slide ${cur+1} de ${deck.slides.length}${dirty?" · não salvo":""}`;
      $$("[data-f]",stage).forEach(n=>n.oninput=()=>{deck.slides[cur][n.dataset.f]=n.innerText;dirty=true;
        $("[data-status]",win.body).textContent="Alterações não salvas"});
      $$("[data-el]",stage).forEach(n=>{
        const idx=+n.dataset.el,e=deck.slides[cur].elements[idx];
        n.addEventListener("mousedown",ev=>{selEl=idx;if(e.type==="text"&&ev.detail===2)return;
          const sx=ev.clientX,sy=ev.clientY,ox=e.x,oy=e.y,rect=stage.querySelector(".slide").getBoundingClientRect();
          const move=m=>{e.x=Math.max(0,Math.min(92,ox+(m.clientX-sx)/rect.width*100));e.y=Math.max(0,Math.min(88,oy+(m.clientY-sy)/rect.height*100));
            n.style.left=e.x+"%";n.style.top=e.y+"%";dirty=true};
          const up=()=>{removeEventListener("mousemove",move);removeEventListener("mouseup",up)};
          addEventListener("mousemove",move);addEventListener("mouseup",up)});
        if(e.type==="text")n.oninput=()=>{e.text=n.innerText;dirty=true};
      });
    }
    function present(){
      let i=cur;const ov=el("div","presenting");document.body.append(ov);
      const hint=el("div","present-hint");document.body.append(hint);
      const show=()=>{ov.innerHTML=slideHTML(deck.slides[i],false);
        const anim={fade:"fadeIn .45s",slide:"slideIn .45s",zoom:"zoomIn .45s"}[deck.slides[i].transition];
        if(anim)ov.firstChild.style.animation=anim;
        hint.textContent=`${i+1}/${deck.slides.length} — clique avança, ←/→ navega, Esc sai`};
      const end=()=>{ov.remove();hint.remove();removeEventListener("keydown",key);if(document.fullscreenElement)document.exitFullscreen()};
      const key=e=>{if(e.key==="Escape")end();if(e.key==="ArrowRight"||e.key===" "){i=Math.min(deck.slides.length-1,i+1);show()}
        if(e.key==="ArrowLeft"){i=Math.max(0,i-1);show()}};
      ov.onclick=()=>{if(i<deck.slides.length-1){i++;show()}else end()};
      ov.oncontextmenu=e=>{e.preventDefault();i=Math.max(0,i-1);show()};
      addEventListener("keydown",key);show();
      if(ov.requestFullscreen)ov.requestFullscreen().catch(()=>{});
    }
    win.body.addEventListener("click",e=>{
      const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
      if(a==="add"){deck.slides.splice(cur+1,0,{title:"Novo slide",sub:"Texto do slide",transition:"fade",elements:[]});cur++;dirty=true;render()}
      if(a==="dup"){deck.slides.splice(cur+1,0,structuredClone(deck.slides[cur]));cur++;dirty=true;render()}
      if(a==="del"&&deck.slides.length>1){deck.slides.splice(cur,1);cur=Math.max(0,cur-1);dirty=true;render()}
      if(a==="textbox"){deck.slides[cur].elements.push({type:"text",text:"Novo texto",x:12,y:55,size:28,color:"#0e7c86",font:"system-ui",bold:false});dirty=true;render()}
      if(a==="shape"){deck.slides[cur].elements.push({type:"shape",shape:Math.random()>.5?"oval":"rect",x:65,y:55,color:"#0e7c86"});dirty=true;render()}
      if(a==="delel"&&selEl!=null){deck.slides[cur].elements.splice(selEl,1);selEl=null;dirty=true;render()}
      if(a==="bold"&&selEl!=null){const e2=deck.slides[cur].elements[selEl];if(e2.type==="text")e2.bold=!e2.bold;dirty=true;render()}
      if(a==="play")present();
      if(a==="json")download(deck.title+".json",JSON.stringify(deck,null,2),"application/json");
      if(a==="print"){const w=window.open("","_blank");if(!w)return toast("Permita pop-ups para imprimir.");
        w.document.write(`<html><head><title>${esc(deck.title)}</title><style>.slide{page-break-after:always;border:1px solid #ccc;padding:40px;margin:20px;font-family:sans-serif}</style></head><body>${deck.slides.map(s=>slideHTML(s,false)).join("")}</body></html>`);
        w.document.close();w.focus();w.print()}
      if(a==="save"){const dir=nodeAt(["Documents"]);const name=deck.title.replace(/\.pres$/i,"")+".pres";
        const ex=dir.children.find(c=>c.name===name);
        if(ex){ex.content=JSON.stringify(deck);ex.modified=Date.now()}else dir.children.push(file(name,JSON.stringify(deck)));
        saveFS();dirty=false;render();toast("Apresentação salva em Documents.")}
    });
    $("[data-title]",win.body).oninput=e=>{deck.title=e.target.value;dirty=true;win.setTitle("Presentation — "+deck.title)};
    $("[data-trans]",win.body).onchange=e=>{deck.slides[cur].transition=e.target.value;dirty=true};
    const applyStyle=()=>{if(selEl==null)return;const e2=deck.slides[cur].elements[selEl];if(e2.type!=="text")return;
      e2.font=$("[data-font]",win.body).value;e2.size=+$("[data-fsize]",win.body).value;e2.color=$("[data-fcolor]",win.body).value;dirty=true;render()};
    ["[data-font]","[data-fsize]","[data-fcolor]"].forEach(s=>$(s,win.body).onchange=applyStyle);
    render();
  }
  if(openPath){const n=nodeAt(openPath);if(n){try{deck=JSON.parse(n.content)}catch(e){deck=blankDeck()}editor();return}}
  start();
}

/* ---------- Terminal (motor compartilhado) ---------- */
function createTerminal(container){
  let cwd=["Home"];const hist=[];let hi=0;
  container.innerHTML="";
  const term=el("div","term");container.append(term);
  const print=t=>{term.append(document.createTextNode(t+"\n"));term.scrollTop=term.scrollHeight};
  print("Nexa OS Terminal 1.0 — digite 'help' para ver os comandos.");
  function promptLine(){
    const line=el("div");line.innerHTML=`<span class="prompt">convidado@nexa:/${esc(cwd.join("/"))}$</span> `;
    const inp=el("input");inp.setAttribute("aria-label","Comando");line.append(inp);term.append(line);inp.focus();
    term.scrollTop=term.scrollHeight;
    inp.addEventListener("keydown",e=>{
      if(e.key==="Enter"){const v=inp.value;inp.disabled=true;if(v.trim()){hist.push(v);hi=hist.length}run(v.trim());promptLine()}
      if(e.key==="ArrowUp"){e.preventDefault();if(hi>0)inp.value=hist[--hi]||""}
      if(e.key==="ArrowDown"){e.preventDefault();inp.value=hi<hist.length-1?hist[++hi]:""}
      if(e.key==="Tab"){e.preventDefault();const parts=inp.value.split(/\s+/);const last=parts[parts.length-1];
        const dir=nodeAt(cwd);const hit=dir&&dir.children.find(c=>c.name.startsWith(last));
        if(hit){parts[parts.length-1]=hit.name;inp.value=parts.join(" ")}}
      if(e.key==="l"&&e.ctrlKey){e.preventDefault();term.innerHTML="";promptLine()}
    });
  }
  function resolve(p){
    if(!p)return cwd;let parts=p.startsWith("/")?[]:[...cwd];
    p.split("/").filter(Boolean).forEach(s=>{if(s==="..")parts.pop();else if(s!==".")parts.push(s)});
    return parts;
  }
  function run(cmdline){
    if(!cmdline)return;
    const [cmd,...args]=cmdline.split(/\s+/);const arg=args.join(" ");
    const dir=nodeAt(cwd);
    switch(cmd){
      case "help":print("Comandos: help, ls [pasta], cd <pasta>, pwd, cat <arquivo>, touch <arquivo>, mkdir <pasta>,\nrm <nome>, echo <texto>, clear, date, whoami, hostname, neofetch, history, open <arquivo>");
        break;
      case "ls":{const d=nodeAt(resolve(arg));if(!d)print("ls: não encontrado: "+arg);
        else if(d.type==="file")print(d.name);else print(d.children.map(c=>c.type==="folder"?c.name+"/":c.name).join("  ")||"(vazio)");break}
      case "cd":{const p=resolve(arg||"Home");const d=nodeAt(p);
        if(d&&d.type==="folder")cwd=p;else print("cd: pasta não encontrada: "+arg);break}
      case "pwd":print("/"+cwd.join("/"));break;
      case "cat":{const d=nodeAt(resolve(arg));print(d&&d.type==="file"?d.content||"(vazio)":"cat: arquivo não encontrado: "+arg);break}
      case "touch":if(arg&&dir){if(!dir.children.some(c=>c.name===arg))dir.children.push(file(arg,""));saveFS();print("criado: "+arg)}break;
      case "mkdir":if(arg&&dir){if(!dir.children.some(c=>c.name===arg))dir.children.push(folder(arg));saveFS();print("pasta criada: "+arg)}break;
      case "rm":{const i=dir?dir.children.findIndex(c=>c.name===arg):-1;
        if(i>=0){const [gone]=dir.children.splice(i,1);nodeAt(["Trash"]).children.push(gone);saveFS();print("movido para a lixeira: "+arg)}
        else print("rm: não encontrado: "+arg);break}
      case "echo":print(arg);break;
      case "clear":term.innerHTML="";break;
      case "date":print(new Date().toLocaleString("pt-BR"));break;
      case "whoami":print("convidado");break;
      case "hostname":print("nexa-os");break;
      case "history":print(hist.map((h,i)=>`${i+1}  ${h}`).join("\n")||"(sem histórico)");break;
      case "open":{const p=resolve(arg);if(nodeAt(p))openFilePath(p);else print("open: não encontrado: "+arg);break}
      case "neofetch":print("◆ Nexa OS (fase 1)\n  Usuário: convidado (sessão local)\n  Shell: nexa-term 1.0\n  Arquivos: "+allFiles().length+" no sistema virtual\n  Data: "+new Date().toLocaleString("pt-BR"));break;
      default:print(`comando não encontrado: ${cmd} (digite 'help')`);
    }
  }
  term.addEventListener("click",()=>{const i=$("input:not([disabled])",term);if(i)i.focus()});
  promptLine();
  return term;
}
function buildTerminal(win){
  win.body.innerHTML=`<div class="app-col"><div class="toolbar"><strong>Terminal</strong><span class="muted small">mesmo motor do painel do Code · ↑/↓ histórico · Tab completa</span></div>
    <div data-term style="flex:1;display:flex;flex-direction:column;min-height:0"></div></div>`;
  createTerminal($("[data-term]",win.body));
}

/* ---------- Code ---------- */
function buildCode(win,openPath){
  let tabs=[],active=null,theme=load("code-theme","claro");
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>Code</strong>
    <button class="btn small" data-a="newfile">Novo arquivo</button><button class="btn small" data-a="newfolder">Nova pasta</button>
    <button class="btn small" data-a="save">Salvar</button><span class="spacer"></span>
    <label class="small">Tema <select data-theme>
      <option value="claro">Claro</option><option value="dark">Escuro</option><option value="emerald">Esmeralda</option>
      <option value="cobalt">Cobalto</option><option value="dracula">Drácula</option></select></label>
    <button class="btn small" data-a="term">Terminal</button></div>
    <div class="split" style="flex:1;min-height:0">
      <aside class="sidebar"><h5>EXPLORADOR</h5><div class="tree"></div></aside>
      <div class="app-col" style="flex:1;min-width:0">
        <div class="tabs"></div>
        <div class="editor-wrap"><div class="line-nums">1</div><textarea class="code" spellcheck="false" placeholder="Abra um arquivo na árvore ao lado, ou crie um novo."></textarea></div>
        <div data-termwrap class="hidden" style="height:210px;display:flex;flex-direction:column;border-top:1px solid rgba(120,140,160,.3)"></div>
        <div class="statusbar"><span data-file>Nenhum arquivo</span><span>UTF-8</span><span data-pos>Ln 1, Col 1</span></div>
      </div></div></div>`;
  const tree=$(".tree",win.body),tabsEl=$(".tabs",win.body),ta=$("textarea.code",win.body),nums=$(".line-nums",win.body);
  $("[data-theme]",win.body).value=theme;applyTheme();
  function applyTheme(){ta.className="code"+(theme==="claro"?"":" "+theme);save("code-theme",theme)}
  function renderTree(){
    tree.innerHTML="";
    const walk=(node,path,depth)=>{
      (node.children||[]).forEach(c=>{const p=[...path,c.name];
        const d=el("div","t-item"+(active&&active.join("/")===p.join("/")?" sel":""),
          `${"&nbsp;".repeat(depth*3)}${c.type==="folder"?"▸":"▢"} ${esc(c.name)}`);
        d.onclick=()=>{if(c.type==="file")openTab(p)};
        d.oncontextmenu=e=>{e.preventDefault();contextMenu(e.clientX,e.clientY,[
          ...(c.type==="file"?[{label:"Abrir",fn:()=>openTab(p)}]:[]),
          {label:"Novo arquivo aqui",fn:()=>newFile(c.type==="folder"?p:path)},
          {label:"Mover para a lixeira",fn:()=>{const parent=nodeAt(path);parent.children=parent.children.filter(x=>x!==c);
            nodeAt(["Trash"]).children.push(c);saveFS();renderTree()}}])};
        tree.append(d);if(c.type==="folder")walk(c,p,depth+1)});
    };
    walk(FS,[],0);
  }
  function openTab(path){
    if(!tabs.some(t=>t.join("/")===path.join("/")))tabs.push(path);
    active=path;const n=nodeAt(path);ta.value=n?n.content||"":"";renderTabs();renderTree();updateNums();
    $("[data-file]",win.body).textContent=path.join("/");addRecent(path);
  }
  function renderTabs(){
    tabsEl.innerHTML="";
    tabs.forEach(p=>{const b=el("button",active&&active.join("/")===p.join("/")?"sel":"",
      esc(p[p.length-1])+' <span data-close>✕</span>');
      b.onclick=e=>{if(e.target.dataset.close!==undefined&&e.target.textContent==="✕"){
          tabs=tabs.filter(t=>t!==p);if(active===p){active=tabs[0]||null;if(active)openTab(active);else{ta.value="";renderTabs()}}else renderTabs()}
        else openTab(p)};
      tabsEl.append(b)});
  }
  function updateNums(){const n=ta.value.split("\n").length;nums.innerHTML=Array.from({length:n},(_,i)=>i+1).join("<br>");nums.scrollTop=ta.scrollTop}
  ta.addEventListener("input",updateNums);
  ta.addEventListener("scroll",()=>nums.scrollTop=ta.scrollTop);
  ta.addEventListener("keyup",()=>{const up=ta.value.slice(0,ta.selectionStart);
    $("[data-pos]",win.body).textContent=`Ln ${up.split("\n").length}, Col ${up.split("\n").pop().length+1}`});
  ta.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();
    ta.setRangeText("  ",ta.selectionStart,ta.selectionEnd,"end");updateNums()}
    if((e.ctrlKey||e.metaKey)&&e.key==="s"){e.preventDefault();saveFile()}});
  function saveFile(){if(!active)return toast("Abra ou crie um arquivo primeiro.");
    const n=nodeAt(active);if(n){n.content=ta.value;n.modified=Date.now();saveFS();toast("Salvo: "+active.join("/"))}}
  function newFile(inPath){
    modal("Novo arquivo",`<label>Nome</label><input type="text" value="novo.js">
      <label>Pasta</label><select>${["Home","Documents","Desktop"].map(d=>`<option ${inPath&&inPath[0]===d?"selected":""}>${d}</option>`).join("")}</select>`,ov=>{
      const name=$("input",ov).value.trim();if(!name)return false;
      const dir=nodeAt(inPath&&nodeAt(inPath)&&nodeAt(inPath).type==="folder"?inPath:[$("select",ov).value]);
      const real=uniqueName(dir,name);dir.children.push(file(real,""));saveFS();renderTree();
      openTab([...(inPath&&nodeAt(inPath)&&nodeAt(inPath).type==="folder"?inPath:[$("select",ov).value]),real])});
  }
  win.body.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
    if(a==="save")saveFile();if(a==="newfile")newFile(null);
    if(a==="newfolder")modal("Nova pasta",'<label>Nome</label><input type="text" value="projeto">',ov=>{
      const v=$("input",ov).value.trim();if(!v)return false;const home=nodeAt(["Home"]);
      home.children.push(folder(uniqueName(home,v)));saveFS();renderTree()});
    if(a==="term"){const w=$("[data-termwrap]",win.body);w.classList.toggle("hidden");
      if(!w.children.length)createTerminal(w)}});
  $("[data-theme]",win.body).onchange=e=>{theme=e.target.value;applyTheme()};
  renderTree();
  if(openPath&&nodeAt(openPath))openTab(openPath);
  else{const readme=["Home","README.md"];if(nodeAt(readme))openTab(readme)}
}

/* ---------- App Builder ---------- */
const BUILDER_TEMPLATES=[
 {name:"Relógio",desc:"Relógio digital ao vivo",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;background:#0f172a;color:#fff;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><div id="h" style="font-size:64px;font-weight:800"></div><div id="d"></div></div><script>setInterval(()=>{const n=new Date();h.textContent=n.toLocaleTimeString('pt-BR');d.textContent=n.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})},500)<\/script></body></html>`},
 {name:"Pomodoro",desc:"Foco de 25 minutos",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding:40px;background:#fff7ed"><h1>Pomodoro</h1><div id="t" style="font-size:72px;font-weight:800">25:00</div><button onclick="ini()">Iniciar</button> <button onclick="location.reload()">Reiniciar</button><script>let s=1500,id;function ini(){clearInterval(id);id=setInterval(()=>{s--;t.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(s<=0){clearInterval(id);alert('Tempo esgotado!')}},1000)}<\/script></body></html>`},
 {name:"Notas rápidas",desc:"Bloco que salva no navegador",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:24px;background:#fefce8"><h1>Notas rápidas</h1><textarea id="n" style="width:100%;height:60vh;font-size:18px" placeholder="Escreva…"></textarea><script>n.value=localStorage.getItem('nota')||'';n.oninput=()=>localStorage.setItem('nota',n.value)<\/script></body></html>`},
 {name:"Gorjeta",desc:"Calculadora de gorjeta",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:32px"><h1>Gorjeta</h1><label>Conta (R$) <input id="v" type="number" value="100"></label><br><br><label>Porcentagem <input id="p" type="number" value="10">%</label><h2 id="r"></h2><script>function c(){r.textContent='Total: R$ '+(v.value*(1+p.value/100)).toFixed(2)}v.oninput=p.oninput=c;c()<\/script></body></html>`},
 {name:"Lista de tarefas",desc:"Adicione e conclua itens",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:28px"><h1>Tarefas</h1><input id="i" placeholder="Nova tarefa"><button onclick="add()">Adicionar</button><ul id="l"></ul><script>function add(){if(!i.value)return;const li=document.createElement('li');li.textContent=i.value;li.onclick=()=>li.style.textDecoration='line-through';l.append(li);i.value=''}<\/script></body></html>`},
 {name:"Adivinhe o número",desc:"Jogo de 1 a 100",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:32px;text-align:center"><h1>Adivinhe o número</h1><p>Entre 1 e 100</p><input id="g" type="number"><button onclick="chutar()">Chutar</button><p id="m"></p><script>const alvo=1+Math.floor(Math.random()*100);let n=0;function chutar(){n++;m.textContent=g.value==alvo?'Acertou em '+n+' tentativas!':g.value<alvo?'Maior…':'Menor…'}<\/script></body></html>`},
];
function buildAppBuilder(win){
  let info={name:"Meu App",desc:"Um app criado no Nexa OS",icon:"◆",from:"#0e7c86",to:"#db2777",width:760,height:540,version:"1.0.0"};
  let code=BUILDER_TEMPLATES[0].html,viewport="desktop",autoRun=true;
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>App Builder</strong>
      <button class="btn small" data-a="templates">Modelos</button>
      <label class="small"><input type="checkbox" data-auto checked> Auto-executar</label>
      <span class="spacer"></span>
      <button class="btn small" data-a="run">▶ Executar</button>
      <button class="btn primary small" data-a="install">Instalar no Nexa OS</button></div>
    <div class="tabs" data-tabs><button data-tab="editor" class="sel">Editor</button><button data-tab="info">Info</button><button data-tab="manifest">Manifest</button></div>
    <div class="split" style="flex:1;min-height:0">
      <div class="app-col" style="flex:1;min-width:0" data-left></div>
      <div class="app-col" style="flex:1;min-width:0;border-left:1px solid rgba(120,140,160,.25)">
        <div class="toolbar"><strong>Preview</strong><span class="spacer"></span>
          ${["mobile","tablet","desktop"].map(v=>`<button class="btn small" data-vp="${v}">${{mobile:"Mobile",tablet:"Tablet",desktop:"Desktop"}[v]}</button>`).join("")}
          <button class="btn small" data-a="reload">Recarregar</button></div>
        <div data-previewwrap style="flex:1;display:flex;justify-content:center;background:rgba(120,140,160,.15);min-height:0"></div>
        <div style="height:150px;border-top:1px solid rgba(120,140,160,.3);display:flex;flex-direction:column">
          <div class="toolbar"><strong>Console</strong><span class="spacer"></span><button class="btn small" data-a="clearconsole">Limpar</button></div>
          <div data-console style="flex:1;overflow:auto;padding:8px 12px;font-family:monospace;font-size:12.5px;white-space:pre-wrap"></div>
          <div class="toolbar"><input type="text" data-repl placeholder="JavaScript no preview… (Enter executa)" style="flex:1"></div>
        </div>
      </div></div>
    <div class="statusbar"><span data-status></span></div></div>`;
  const left=$("[data-left]",win.body),consoleEl=$("[data-console]",win.body);
  const log=m=>{consoleEl.textContent+=m+"\n";consoleEl.scrollTop=consoleEl.scrollHeight};
  let frame=null;
  function runPreview(){
    const wrap=$("[data-previewwrap]",win.body);wrap.innerHTML="";
    frame=el("iframe","preview");frame.setAttribute("sandbox","allow-scripts");
    frame.style.width=viewport==="mobile"?"375px":viewport==="tablet"?"768px":"100%";
    frame.style.maxWidth="100%";
    const hook=`<script>(function(){const send=(t,a)=>parent.postMessage({nexaConsole:t,msg:a.map(x=>{try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*');
      ['log','warn','error','info'].forEach(k=>{const o=console[k];console[k]=(...a)=>{send(k,a);o(...a)}});
      addEventListener('error',e=>send('error',[e.message]));
      addEventListener('message',e=>{if(e.data&&e.data.nexaEval!=null){try{send('log',['→ '+eval(e.data.nexaEval)])}catch(err){send('error',[err.message])}}});})();<\/script>`;
    frame.srcdoc=code.includes("</body>")?code.replace("</body>",hook+"</body>"):code+hook;
    wrap.append(frame);
    $("[data-status]",win.body).textContent=`${code.split("\n").length} linhas · ${code.length} caracteres · ${autoRun?"auto-executar ligado":"manual"}`;
  }
  const onMsg=e=>{if(e.data&&e.data.nexaConsole&&frame&&e.source===frame.contentWindow)log(`[${e.data.nexaConsole}] ${e.data.msg}`)};
  addEventListener("message",onMsg);
  function manifest(){return{nexa:1,name:info.name,description:info.desc,icon:info.icon,
    iconGradient:[info.from,info.to],version:info.version,width:+info.width,height:+info.height,html:code}}
  function showTab(tab){
    $$("[data-tabs] button",win.body).forEach(b=>b.classList.toggle("sel",b.dataset.tab===tab));
    if(tab==="editor"){
      left.innerHTML=`<div class="editor-wrap"><div class="line-nums"></div><textarea class="code dark" spellcheck="false"></textarea></div>`;
      const ta=$("textarea",left),nums=$(".line-nums",left);ta.value=code;
      const upd=()=>{nums.innerHTML=Array.from({length:ta.value.split("\n").length},(_,i)=>i+1).join("<br>");nums.scrollTop=ta.scrollTop};
      ta.oninput=()=>{code=ta.value;upd();if(autoRun)runPreview()};
      ta.onscroll=()=>nums.scrollTop=ta.scrollTop;upd();
    }else if(tab==="info"){
      left.innerHTML=`<div class="main-pane">
        <p>${iconHTML({icon:info.icon,grad:`linear-gradient(135deg,${info.from},${info.to})`})}</p>
        ${[["name","Nome","text"],["desc","Descrição","text"],["icon","Ícone (emoji ou símbolo)","text"],
           ["width","Largura da janela","number"],["height","Altura da janela","number"],["version","Versão","text"]]
          .map(([k,l,t])=>`<label style="display:block;margin:10px 0 4px;font-weight:600">${l}</label>
            <input type="${t}" data-info="${k}" value="${esc(info[k])}" style="width:100%;padding:8px;border-radius:8px">`).join("")}
        <label style="display:block;margin:12px 0 4px;font-weight:600">Gradiente do ícone</label>
        <input type="color" data-info="from" value="${info.from}"> <input type="color" data-info="to" value="${info.to}">
        <p class="muted small">Ao instalar, o app entra no lançador e no dock e abre como janela real, em iframe isolado.</p></div>`;
      $$("[data-info]",left).forEach(i=>i.oninput=()=>{info[i.dataset.info]=i.value});
    }else{
      left.innerHTML=`<div class="toolbar"><button class="btn small" data-m="copy">Copiar</button>
        <button class="btn small" data-m="export">Exportar</button>
        <label class="btn small">Importar<input type="file" accept=".json" hidden data-mfile></label></div>
        <textarea class="code" spellcheck="false" data-manifest></textarea>`;
      const ta=$("[data-manifest]",left);ta.value=JSON.stringify(manifest(),null,2);
      ta.onchange=()=>{try{const m=JSON.parse(ta.value);code=m.html||code;
        Object.assign(info,{name:m.name||info.name,desc:m.description||"",icon:m.icon||"◆",
          width:m.width||760,height:m.height||540,version:m.version||"1.0.0"});
        if(m.iconGradient){info.from=m.iconGradient[0];info.to=m.iconGradient[1]}runPreview();toast("Manifest aplicado.")}
        catch(e){toast("JSON inválido no manifest.")}};
      $("[data-m=copy]",left).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(ta.value);toast("Manifest copiado.")};
      $("[data-m=export]",left).onclick=()=>download(info.name.replace(/\s+/g,"-")+".nexa.json",ta.value,"application/json");
      $("[data-mfile]",left).onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{ta.value=t;ta.onchange()})};
    }
  }
  $$("[data-tabs] button",win.body).forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
  win.body.addEventListener("click",e=>{
    const vp=e.target.closest("[data-vp]")?.dataset.vp;if(vp){viewport=vp;runPreview();return}
    const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
    if(a==="run"||a==="reload")runPreview();
    if(a==="clearconsole")consoleEl.textContent="";
    if(a==="templates")modal("Modelos originais",BUILDER_TEMPLATES.map((t,i)=>
      `<button class="side-item" data-t="${i}"><strong>${esc(t.name)}</strong>&nbsp;<span class="muted">${esc(t.desc)}</span></button>`).join(""),null),
      $$("[data-t]").forEach(b=>b.onclick=()=>{code=BUILDER_TEMPLATES[+b.dataset.t].html;
        info.name=BUILDER_TEMPLATES[+b.dataset.t].name;$("#modal-root").innerHTML="";showTab("editor");runPreview()});
    if(a==="install"){
      const app={id:"custom-"+uid(),name:info.name||"Meu App",icon:info.icon||"◆",
        grad:`linear-gradient(135deg,${info.from},${info.to})`,custom:true,desc:info.desc,
        html:code,width:+info.width||760,height:+info.height||540};
      installed.push(app);save("installed",installed);renderDock();renderQuick();
      toast(`“${app.name}” instalado no lançador e no dock.`);openApp(app.id);
    }
  });
  $("[data-auto]",win.body).onchange=e=>{autoRun=e.target.checked;runPreview()};
  $("[data-repl]",win.body).addEventListener("keydown",e=>{
    if(e.key==="Enter"&&frame){log("> "+e.target.value);
      frame.contentWindow.postMessage({nexaEval:e.target.value},"*");e.target.value=""}});
  showTab("editor");runPreview();
  const origClose=win.el; // remove listener quando a janela fechar
  new MutationObserver(()=>{if(!document.body.contains(origClose)){removeEventListener("message",onMsg)}})
    .observe($("#windows"),{childList:true});
}

/* ---------- Notes ---------- */
function buildNotes(win){
  let notes=load("notes",[{id:uid(),title:"Primeira nota",body:"Escreva aqui. As notas ficam salvas no navegador.",pinned:true,updated:Date.now()}]);
  let view="grid",q="";
  win.body.innerHTML=`<div class="app-col"><div class="toolbar">
    <button class="btn primary small" data-a="new">Nova nota</button>
    <input type="search" placeholder="Buscar notas…" data-q><span class="spacer"></span>
    <button class="btn small" data-a="view">Grade/Lista</button></div>
    <div class="main-pane" data-list></div></div>`;
  const list=$("[data-list]",win.body);
  function render(){
    const items=notes.filter(n=>(n.title+n.body).toLowerCase().includes(q.toLowerCase()))
      .sort((a,b)=>(b.pinned-a.pinned)||b.updated-a.updated);
    list.innerHTML=items.length?"":'<p class="muted">Nenhuma nota.</p>';
    const wrap=el("div",view==="grid"?"notes-grid":"");
    items.forEach(n=>{
      const card=el("div","note-card");
      card.innerHTML=`<div class="row"><input type="text" value="${esc(n.title)}" data-t style="flex:1;border:none;background:none;font-weight:700;outline:none">
        <button title="Fixar" data-pin>${n.pinned?"★":"☆"}</button><button title="Excluir" data-del>✕</button></div>
        <textarea data-b placeholder="Texto da nota…">${esc(n.body)}</textarea>
        <small class="muted">${new Date(n.updated).toLocaleString("pt-BR")}</small>`;
      $("[data-t]",card).oninput=e=>{n.title=e.target.value;n.updated=Date.now();save("notes",notes)};
      $("[data-b]",card).oninput=e=>{n.body=e.target.value;n.updated=Date.now();save("notes",notes)};
      $("[data-pin]",card).onclick=()=>{n.pinned=!n.pinned;save("notes",notes);render()};
      $("[data-del]",card).onclick=()=>{notes=notes.filter(x=>x!==n);save("notes",notes);render()};
      wrap.append(card);
    });
    list.append(wrap);
  }
  win.body.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;
    if(a==="new"){notes.unshift({id:uid(),title:"Nova nota",body:"",pinned:false,updated:Date.now()});save("notes",notes);render()}
    if(a==="view"){view=view==="grid"?"list":"grid";render()}});
  $("[data-q]",win.body).oninput=e=>{q=e.target.value;render()};
  render();
}

/* ---------- Tasks ---------- */
function buildTasks(win){
  let tasks=load("tasks",[
    {id:uid(),title:"Experimentar o App Builder",col:"fazer",done:false},
    {id:uid(),title:"Criar uma apresentação",col:"fazendo",done:false},
    {id:uid(),title:"Abrir o Nexa OS",col:"feito",done:true}]);
  let view="board";
  const COLS=[["fazer","A fazer"],["fazendo","Fazendo"],["feito","Feito"]];
  win.body.innerHTML=`<div class="app-col"><div class="toolbar">
    <input type="text" placeholder="Nova tarefa…" data-new style="flex:1">
    <button class="btn primary small" data-a="add">Adicionar</button>
    <select data-template><option value="">Modelo…</option><option value="simples">Lista simples</option>
      <option value="projeto">Projeto de software</option><option value="conteudo">Conteúdo</option></select>
    <span class="spacer"></span>
    <button class="btn small" data-a="list">Lista</button><button class="btn small" data-a="board">Quadro</button></div>
    <div class="main-pane" data-main></div></div>`;
  const main=$("[data-main]",win.body);
  const persist=()=>save("tasks",tasks);
  function card(t){
    const c=el("div","task-card");
    c.innerHTML=`<input type="checkbox" ${t.done?"checked":""}>
      <span style="flex:1;${t.done?"text-decoration:line-through;opacity:.6":""}">${esc(t.title)}</span>
      <button title="Mover" data-move>→</button><button title="Excluir" data-del>✕</button>`;
    $("input",c).onchange=e=>{t.done=e.target.checked;t.col=t.done?"feito":"fazer";persist();render()};
    $("[data-del]",c).onclick=()=>{tasks=tasks.filter(x=>x!==t);persist();render()};
    $("[data-move]",c).onclick=()=>{const i=COLS.findIndex(x=>x[0]===t.col);
      t.col=COLS[(i+1)%3][0];t.done=t.col==="feito";persist();render()};
    return c;
  }
  function render(){
    main.innerHTML="";
    if(view==="list"){tasks.forEach(t=>main.append(card(t)));if(!tasks.length)main.innerHTML='<p class="muted">Sem tarefas.</p>'}
    else{const k=el("div","kanban");
      COLS.forEach(([id,label])=>{const col=el("div","kan-col",`<strong>${label}</strong>`);
        tasks.filter(t=>t.col===id).forEach(t=>col.append(card(t)));k.append(col)});
      main.append(k)}
  }
  function add(){const inp=$("[data-new]",win.body);const v=inp.value.trim();if(!v)return;
    tasks.push({id:uid(),title:v,col:"fazer",done:false});inp.value="";persist();render()}
  win.body.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;
    if(a==="add")add();if(a==="list"){view="list";render()}if(a==="board"){view="board";render()}});
  $("[data-new]",win.body).addEventListener("keydown",e=>{if(e.key==="Enter")add()});
  $("[data-template]",win.body).onchange=e=>{
    const models={simples:["Comprar café","Responder e-mails","Revisar agenda"],
      projeto:["Especificar","Prototipar","Implementar","Testar","Publicar"],
      conteudo:["Ideia","Roteiro","Produção","Revisão","Publicação"]};
    (models[e.target.value]||[]).forEach(title=>tasks.push({id:uid(),title,col:"fazer",done:false}));
    persist();render();e.target.value=""};
  render();
}

/* ---------- Calendar ---------- */
function buildCalendar(win){
  let events=load("events",[]);
  let view="mes",cursor=new Date();cursor.setDate(1);
  win.body.innerHTML=`<div class="app-col"><div class="toolbar">
    <button class="btn small" data-a="prev">‹</button><button class="btn small" data-a="today">Hoje</button>
    <button class="btn small" data-a="next">›</button><strong data-label></strong><span class="spacer"></span>
    ${[["mes","Mês"],["semana","Semana"],["dia","Dia"],["agenda","Agenda"]].map(([v,l])=>
      `<button class="btn small" data-view="${v}">${l}</button>`).join("")}
    <button class="btn primary small" data-a="new">Novo evento</button></div>
    <div class="main-pane" data-main></div></div>`;
  const main=$("[data-main]",win.body);
  const iso=d=>d.toISOString().slice(0,10);
  const evHTML=ev=>`<div class="cal-ev"><span>${esc(ev.time||"")} ${esc(ev.title)}</span><button data-del="${ev.id}" title="Excluir">✕</button></div>`;
  function wireDel(){$$("[data-del]",main).forEach(b=>b.onclick=()=>{events=events.filter(e=>e.id!==b.dataset.del);save("events",events);render()})}
  function render(){
    const y=cursor.getFullYear(),m=cursor.getMonth();
    $("[data-label]",win.body).textContent=cursor.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
    if(view==="mes"){
      const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay());
      let html='<div class="cal-grid">'+["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d=>`<strong style="text-align:center">${d}</strong>`).join("");
      for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);
        const dayEvs=events.filter(e=>e.date===iso(d));
        html+=`<div class="cal-cell ${d.getMonth()!==m?"other":""} ${iso(d)===iso(new Date())?"today":""}">
          <strong>${d.getDate()}</strong>${dayEvs.map(evHTML).join("")}</div>`}
      main.innerHTML=html+"</div>";
    }else if(view==="semana"){
      const start=new Date(cursor);start.setDate(cursor.getDate()-cursor.getDay());
      let html='<div class="cal-grid">';
      for(let i=0;i<7;i++){const d=new Date(start);d.setDate(start.getDate()+i);
        html+=`<div class="cal-cell" style="min-height:220px"><strong>${d.toLocaleDateString("pt-BR",{weekday:"short",day:"numeric"})}</strong>
          ${events.filter(e=>e.date===iso(d)).map(evHTML).join("")}</div>`}
      main.innerHTML=html+"</div>";
    }else if(view==="dia"){
      const list=events.filter(e=>e.date===iso(cursor)).sort((a,b)=>(a.time||"").localeCompare(b.time||""));
      main.innerHTML=`<h3>${cursor.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"})}</h3>`+
        (list.length?list.map(evHTML).join(""):'<p class="muted">Nenhum evento neste dia.</p>');
    }else{
      const list=[...events].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
      main.innerHTML=list.length?list.map(e=>`<div class="cal-ev" style="margin:6px 0;padding:9px 12px">
        <span>${new Date(e.date+"T12:00").toLocaleDateString("pt-BR")} ${esc(e.time||"")} — ${esc(e.title)}</span>
        <button data-del="${e.id}">✕</button></div>`).join(""):'<p class="muted">Nenhum evento. Crie o primeiro!</p>';
    }
    wireDel();
  }
  win.body.addEventListener("click",e=>{
    const v=e.target.closest("[data-view]")?.dataset.view;if(v){view=v;render();return}
    const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
    if(a==="today"){cursor=new Date();if(view==="mes")cursor.setDate(1);render()}
    if(a==="prev"||a==="next"){const s=a==="next"?1:-1;
      if(view==="mes")cursor.setMonth(cursor.getMonth()+s);
      else cursor.setDate(cursor.getDate()+s*(view==="semana"?7:1));render()}
    if(a==="new")modal("Novo evento",`<label>Título</label><input type="text" data-t>
      <label>Data</label><input type="date" data-d value="${iso(new Date())}">
      <label>Hora</label><input type="time" data-h value="09:00">`,ov=>{
      const t=$("[data-t]",ov).value.trim();if(!t)return false;
      events.push({id:uid(),title:t,date:$("[data-d]",ov).value,time:$("[data-h]",ov).value});
      save("events",events);render();toast("Evento criado.")},"Criar");
  });
  render();
}

/* ---------- Calculator ---------- */
function buildCalculator(win){
  let expr="",history=load("calc-history",[]),scientific=false;
  win.body.innerHTML=`<div class="calc">
    <div class="row between"><strong>Calculator</strong>
      <button class="btn small" data-a="mode">Científica</button></div>
    <div class="calc-display" data-disp>0</div>
    <div data-sci class="calc-grid hidden" style="grid-template-columns:repeat(5,1fr)"></div>
    <div class="calc-grid" data-pad></div>
    <h4>Histórico</h4><div data-hist class="muted small"></div></div>`;
  const disp=$("[data-disp]",win.body);
  const show=()=>disp.textContent=expr||"0";
  const renderHist=()=>{$("[data-hist]",win.body).innerHTML=history.slice(-8).reverse().map(esc).join("<br>")||"—"};
  function calc(){
    try{
      const js=expr.replace(/π/g,"Math.PI").replace(/e(?![a-z])/g,"Math.E").replace(/\^/g,"**")
        .replace(/√\(/g,"Math.sqrt(").replace(/sen\(/g,"Math.sin(").replace(/cos\(/g,"Math.cos(")
        .replace(/tan\(/g,"Math.tan(").replace(/log\(/g,"Math.log10(").replace(/ln\(/g,"Math.log(")
        .replace(/×/g,"*").replace(/÷/g,"/").replace(/,/g,".");
      if(!/^[0-9+\-*/().\sMathPIEsqrtincosgta10]*$/.test(js.replace(/Math\.(PI|E|sqrt|sin|cos|tan|log10|log)/g,"")))throw 0;
      const r=Function('"use strict";return('+js+")")();
      history.push(`${expr} = ${r}`);save("calc-history",history);expr=String(Math.round(r*1e10)/1e10);
    }catch(e){expr="";disp.textContent="Erro";renderHist();return}
    show();renderHist();
  }
  const keys=["C","⌫","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","±","0",",","="];
  const pad=$("[data-pad]",win.body);
  keys.forEach(k=>{const b=el("button",["÷","×","−","+","%"].includes(k)?"op":k==="="?"eq":"",k);
    b.onclick=()=>{if(k==="C")expr="";else if(k==="⌫")expr=expr.slice(0,-1);
      else if(k==="=")return calc();else if(k==="±")expr=expr.startsWith("-")?expr.slice(1):"-"+expr;
      else expr+=k==="−"?"-":k;show()};pad.append(b)});
  const sci=$("[data-sci]",win.body);
  ["sen(","cos(","tan(","log(","ln(","√(","^","π","e","(",")"].forEach(k=>{
    const b=el("button","",k.replace("(",""));b.onclick=()=>{expr+=k;show()};sci.append(b)});
  $("[data-a=mode]",win.body).onclick=e=>{scientific=!scientific;sci.classList.toggle("hidden",!scientific);
    e.target.textContent=scientific?"Básica":"Científica"};
  show();renderHist();
}

/* ---------- App Center (catálogo de inspiração) ---------- */
/* Nomes/categorias vindos da exploração; descrições curtas originais em português.
   São itens de catálogo — não executam nem copiam os apps de terceiros. */
const CATALOG=[
 ["Chess","Games","Xadrez contra o computador, em tabuleiro limpo.",101,"♞"],
 ["Simple AI Chatbot","Productivity","Conversa com um assistente de IA simples.",74,"✦"],
 ["Tetris","Games","Empilhe blocos e limpe linhas.",63,"▦"],
 ["Gravity Lab","Education","Solte objetos e veja a gravidade agir.",59,"◎"],
 ["Pac-Vibe","Games","Labirinto, pastilhas e fantasmas.",55,"◐"],
 ["SQLite Explorer","Developer","Explore tabelas e consultas de bancos SQLite.",50,"▤"],
 ["Prism Camera","Media","Câmera com controles manuais e filtros.",48,"◉"],
 ["Checkers","Games","Damas contra o computador.",47,"●"],
 ["VibeCAD","Creativity","Desenho 2D e modelagem 3D.",44,"△"],
 ["Weather","Utilities","Previsão do tempo e radar.",37,"☀"],
 ["Game Console","Games","Console retrô para seus jogos.",36,"▣"],
 ["Skyborne","Games","Voo entre nuvens, desviando de obstáculos.",36,"➤"],
 ["Apex Hypercar","Games","Corridas com carros esportivos.",32,"➢"],
 ["Solitaire","Games","Paciência clássica, visual minimalista.",29,"♠"],
 ["Minefield","Games","Campo minado: marque as minas sem explodir.",24,"✸"],
 ["Dual Blasters","Games","Tiro espacial em realidade virtual.",22,"✦"],
 ["Wikipedia","Education","Enciclopédia livre em janela própria.",18,"W"],
 ["Slither","Games","Cobrinha em neon.",17,"∿"],
 ["Neon Samurai","Games","Cortes rápidos numa cidade neon.",15,"⚔"],
 ["VibeOS Developer Portal","Developer","Portal para publicar apps na loja.",13,"⬢"],
 ["VibeKeys Piano","Creativity","Piano tocável no teclado.",12,"♫"],
 ["Hangman","Games","Jogo da forca.",10,"?"],
 ["Neon Pong","Games","Pong em neon para dois lados.",10,"◍"],
 ["Sudoku","Games","Quebra-cabeça de números 9×9.",10,"▦"],
 ["VibO's Core Quest","Games","Aventura de plataforma.",10,"◆"],
 ["Excalidraw","Creativity","Quadro branco para esboços.",9,"✎"],
 ["VibO Defender","Games","Defenda a galáxia de invasores.",9,"▲"],
 ["Penpot","Creativity","Design de interfaces colaborativo.",7,"⬣"],
 ["NPR","News","Notícias e programas de rádio.",6,"◉"],
 ["BBC News","News","Manchetes e reportagens.",6,"▤"],
 ["Color Palette Picker","Creativity","Gere paletas de cores.",5,"❀"],
 ["Wayback Machine","Education","Explore versões antigas de sites.",4,"↺"],
 ["Bleacher Report","Sports","Notícias e placares esportivos.",4,"★"],
 ["AI Assistant","Utilities","Assistente de IA para conversar.",3,"✦"],
 ["Word Tiles","Games","Monte palavras com letras.",3,"A"],
 ["Jamil Store App","Utilities","Vitrine de uma loja.",1,"▣"],
 ["Meal Prep Tracker","Utilities","Organize o preparo de refeições.",1,"♨"],
 ["Swish","Games","Arremessos de basquete.",1,"●"],
 ["배경 제거 lite","Media","Remove o fundo de fotos rapidamente.",1,"▦"],
].map(([name,cat,desc,downloads,icon],i)=>({id:"catalog-"+i,name,cat,desc,downloads,icon,
  grad:`linear-gradient(135deg,hsl(${(i*47)%360} 65% 42%),hsl(${(i*47+60)%360} 75% 58%))`,catalog:true}));
function buildAppCenter(win){
  let cat="Todos",q="",sort="popular",page=0;const PER=12;
  const cats=["Todos",...new Set(CATALOG.map(a=>a.cat))];
  win.body.innerHTML=`<div class="app-col">
    <div style="padding:20px 22px 6px"><h2 style="margin:0">App Center</h2>
    <p class="muted" style="margin:6px 0">Catálogo de inspiração com ${CATALOG.length} itens · todos gratuitos.
    Instalar adiciona o item ao lançador como janela de catálogo.</p></div>
    <div class="toolbar"><input type="search" placeholder="Buscar no catálogo…" data-q style="flex:1">
      <select data-sort><option value="popular">Populares</option><option value="recent">Recentes</option><option value="az">A–Z</option></select></div>
    <div class="toolbar" data-cats></div>
    <div class="main-pane" data-main></div>
    <div class="toolbar"><button class="btn small" data-a="prev">‹ Anterior</button>
      <span data-page></span><button class="btn small" data-a="next">Próxima ›</button></div></div>`;
  const main=$("[data-main]",win.body),catsEl=$("[data-cats]",win.body);
  function renderCats(){catsEl.innerHTML="";cats.forEach(c=>{
    const n=c==="Todos"?CATALOG.length:CATALOG.filter(a=>a.cat===c).length;
    const b=el("button","chip"+(cat===c?" sel":""),`${esc(c)} ${n}`);
    b.onclick=()=>{cat=c;page=0;render()};catsEl.append(b)})}
  function filtered(){
    let list=CATALOG.filter(a=>(cat==="Todos"||a.cat===cat)&&a.name.toLowerCase().includes(q.toLowerCase()));
    if(sort==="popular")list.sort((a,b)=>b.downloads-a.downloads);
    if(sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==="recent")list.sort((a,b)=>CATALOG.indexOf(b)-CATALOG.indexOf(a));
    return list;
  }
  function render(){
    renderCats();
    const list=filtered(),pages=Math.max(1,Math.ceil(list.length/PER));
    page=Math.max(0,Math.min(page,pages-1));
    $("[data-page]",win.body).textContent=`Página ${page+1} de ${pages} · ${list.length} itens`;
    const grid=el("div","store-grid");
    list.slice(page*PER,page*PER+PER).forEach(a=>{
      const isIn=catalogInstalled.some(x=>x.id===a.id);
      const card=el("div","store-card",`${iconHTML(a)}<strong>${esc(a.name)}</strong>
        <span class="muted small">${esc(a.cat)} · ${a.downloads} instalações</span>
        <span class="small">${esc(a.desc)}</span>`);
      const row=el("div","row");
      const det=el("button","btn small","Detalhes");det.onclick=()=>details(a);
      const inst=el("button","btn small"+(isIn?"":" primary"),isIn?"Instalado ✓":"Instalar");
      inst.onclick=()=>{if(isIn)return openApp(a.id);
        catalogInstalled.push({id:a.id,name:a.name,icon:a.icon,grad:a.grad,desc:a.desc,catalog:true});
        save("catalog",catalogInstalled);renderDock();render();toast(`“${a.name}” adicionado ao lançador.`)};
      row.append(det,inst);card.append(row);grid.append(card);
    });
    main.innerHTML="";main.append(grid);
    if(!list.length)main.innerHTML='<p class="muted">Nada encontrado.</p>';
  }
  function details(a){
    modal(a.name,`<p>${iconHTML(a)}</p><p>${esc(a.desc)}</p>
      <p class="muted">Categoria: ${esc(a.cat)}<br>Instalações no catálogo: ${a.downloads}<br>
      Preço: grátis<br>Tipo: item de catálogo (inspiração)</p>
      <p class="muted small">Este item não executa o app de terceiros; ele entra no lançador como janela informativa.</p>`,null);
  }
  $("[data-q]",win.body).oninput=e=>{q=e.target.value;page=0;render()};
  $("[data-sort]",win.body).onchange=e=>{sort=e.target.value;page=0;render()};
  win.body.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;
    if(a==="prev"){page--;render()}if(a==="next"){page++;render()}});
  render();
}

/* ---------- Settings (layout designer básico) ---------- */
const WALLS=[["aurora","Aurora","linear-gradient(150deg,#0b2a4a,#126e82,#3aa17e,#f2c879)"],
 ["por-do-sol","Pôr do sol","linear-gradient(160deg,#2b1055,#7597de,#ff7e5f,#feb47b)"],
 ["oceano","Oceano","linear-gradient(170deg,#02111b,#073b5c,#0e7c86,#7fd1c0)"],
 ["floresta","Floresta","linear-gradient(155deg,#0d2818,#14532d,#3f7d4e,#cfe8a8)"],
 ["neve","Neve","linear-gradient(160deg,#8fb6d9,#dbeafe,#fff)"],
 ["roxo","Roxo","linear-gradient(150deg,#1e1b4b,#6d28d9,#db2777)"],
 ["areia","Areia","linear-gradient(160deg,#7c4a21,#c98f4e,#f4e3c1)"]];
function buildSettings(win){
  win.body.innerHTML=`<div class="main-pane">
    <h3 style="margin-top:0">Aparência</h3>
    <label class="row"><input type="checkbox" data-dark ${settings.dark?"checked":""}> Modo escuro</label>
    <h3>Papel de parede (originais, em gradiente)</h3>
    <div class="row" style="flex-wrap:wrap" data-walls></div>
    <h3>Widgets do desktop</h3><div data-widgets></div>
    <h3>Atalhos rápidos do cartão de boas-vindas</h3>
    <p class="muted small">Marque os apps que aparecem no cartão central.</p><div data-quick></div>
    <h3>Sobre</h3><p class="muted">Nexa OS, fase 1 — obra original inspirada em sistemas web.
    Dados salvos localmente no navegador (localStorage).</p>
    <button class="btn danger small" data-reset>Apagar todos os dados locais</button></div>`;
  $("[data-dark]",win.body).onchange=e=>{settings.dark=e.target.checked;saveSettings();applySettings()};
  const walls=$("[data-walls]",win.body);
  WALLS.forEach(([id,name,grad])=>{const wrap=el("div","",`<button class="wall-dot ${settings.wall===id?"sel":""}" style="background:${grad}" title="${name}"></button><div class="small" style="text-align:center">${name}</div>`);
    $("button",wrap).onclick=()=>{settings.wall=id;saveSettings();applySettings();buildSettingsRefresh()};
    walls.append(wrap)});
  function buildSettingsRefresh(){$$(".wall-dot",walls).forEach((d,i)=>d.classList.toggle("sel",WALLS[i][0]===settings.wall))}
  const wbox=$("[data-widgets]",win.body);
  [["conta","Conta (convidado)"],["relogio","Relógio e data"],["clima","Clima ilustrativo"],["recentes","Arquivos recentes"]]
    .forEach(([k,label])=>{const l=el("label","row",`<input type="checkbox" ${settings.widgets[k]?"checked":""}> ${label}`);
      $("input",l).onchange=e=>{settings.widgets[k]=e.target.checked;saveSettings();renderWidgets()};wbox.append(l)});
  const qbox=$("[data-quick]",win.body);
  APPS.filter(a=>a.phase===1).forEach(a=>{
    const l=el("label","row",`<input type="checkbox" ${settings.quick.includes(a.id)?"checked":""}> ${esc(a.name)}`);
    $("input",l).onchange=e=>{settings.quick=e.target.checked?[...settings.quick,a.id]:settings.quick.filter(x=>x!==a.id);
      saveSettings();renderQuick()};qbox.append(l)});
  $("[data-reset]",win.body).onclick=()=>confirmBox("Apagar dados locais",
    "Isso apaga arquivos, notas, tarefas, eventos e apps instalados deste navegador. Continuar?",
    [{label:"Cancelar"},{label:"Apagar tudo",cls:"danger",fn:()=>{
      Object.keys(localStorage).filter(k=>k.startsWith("nexa_")).forEach(k=>localStorage.removeItem(k));location.reload()}}]);
}

/* ---------- Inicialização ---------- */
function enterDesktop(){
  $("#welcome").classList.add("hidden");$("#desktop").classList.remove("hidden");
  applySettings();renderDock();tickClock();
}
window.addEventListener("DOMContentLoaded",()=>{
  setTimeout(()=>{$("#splash").classList.add("hidden");$("#welcome").classList.remove("hidden")},900);
  $("#btn-guest").onclick=enterDesktop;
  $("#btn-enter").onclick=enterDesktop;
  $("#menu-btn").onclick=()=>{
    const m=$("#sys-menu");m.classList.toggle("hidden");m.innerHTML="";
    [["◆ Nexa OS — sessão local",null],["Configurações…",()=>openApp("settings")],
     ["Todos os apps…",()=>openLauncher()],["Mostrar desktop",()=>{[...wins.values()].forEach(w=>{w.minimized=true;w.el.classList.add("hidden")});renderDock()}],
     ["Mostrar cartão de boas-vindas",()=>$("#home-card").classList.remove("hidden")]]
     .forEach(([label,fn])=>{const b=el("button","",esc(label));if(fn)b.onclick=()=>{m.classList.add("hidden");fn()};m.append(b)});
  };
  $("#btn-settings-top").onclick=()=>openApp("settings");
  $("#top-search").addEventListener("keydown",e=>{if(e.key==="Enter")openLauncher(e.target.value)});
  $("#home-hide").onclick=()=>$("#home-card").classList.add("hidden");
  const ask=()=>openLauncher($("#home-ask").value);
  $("#home-ask-btn").onclick=ask;
  $("#home-ask").addEventListener("keydown",e=>{if(e.key==="Enter")ask()});
  $("#launcher-search").addEventListener("input",e=>renderLauncher(e.target.value));
  $$("[data-close-launcher]").forEach(b=>b.onclick=()=>$("#launcher").classList.add("hidden"));
  $("#launcher").addEventListener("mousedown",e=>{if(e.target.id==="launcher")$("#launcher").classList.add("hidden")});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#launcher").classList.add("hidden")});
});
