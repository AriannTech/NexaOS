"use strict";
/* Nexa OS — correções pós-fase 5 (Presentation, Browser, App Builder e Code) sobre as fases 1-5. Obra original inspirada em sistemas web; sem marca, textos ou código de terceiros. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function load(k,d){try{const v=localStorage.getItem("nexa_lobaite_"+k);return v?JSON.parse(v):structuredClone(d)}catch(e){return structuredClone(d)}}
function save(k,v){try{localStorage.setItem("nexa_lobaite_"+k,JSON.stringify(v))}catch(e){toast("Armazenamento local cheio ou indisponível.")}}
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function toast(msg){const t=el("div","toast glass",esc(msg));$("#toasts").append(t);setTimeout(()=>t.remove(),3400)}
function modal(title,bodyHTML,onOk,okLabel="Salvar"){
  const opts=(okLabel&&typeof okLabel==="object")?okLabel:{};
  if(opts.okLabel)okLabel=opts.okLabel; else if(typeof okLabel!=="string")okLabel="Salvar";
  const ov=el("div","overlay modal-overlay");ov.innerHTML=`<div class="modal-box glass${opts.wide?" wide":""}"><div class="row between"><h3 style="margin:0">${esc(title)}</h3><button class="icon-btn" data-x>✕</button></div><div class="modal-body">${bodyHTML}</div><div class="row" style="justify-content:flex-end;margin-top:16px">${opts.hideCancel?"":'<button class="btn" data-x>Cancelar</button>'}${onOk?`<button class="btn primary" data-ok>${esc(okLabel)}</button>`:""}</div></div>`;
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
function confirmModal(msg,fn){
  confirmBox("Confirmar",msg,[{label:"Cancelar"},{label:"Confirmar",cls:"danger",fn}]);
}
function allFolders(){
  const out=[];
  const walk=(node,path)=>{
    (node.children||[]).forEach(c=>{
      if(c.type!=="folder"||c.name==="Trash"||c.name.startsWith("."))return;
      const p=[...path,c.name];out.push(p);walk(c,p);
    });
  };
  walk(FS,[]);
  return out.length?out:[["Documents"]];
}
function writeFileAt(path,content){
  const dirPath=path.slice(0,-1),name=path[path.length-1];
  let dir=FS;
  for(const seg of dirPath){
    let child=(dir.children||[]).find(c=>c.name===seg);
    if(!child){child=folder(seg);dir.children.push(child)}
    dir=child;
  }
  const ex=dir.children.find(c=>c.name===name&&c.type==="file");
  if(ex){ex.content=content;ex.modified=Date.now()}
  else dir.children.push(file(name,content));
  saveFS();
  return path;
}
function slugify(name){return normText(name).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,32)||"meu-app"}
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
    file("README.md","# Nexa OS\n\nSistema web original, fase 5.\n\n- Files, Write, Presentation, Code e App Builder avançados (ponte window.nexa, versões locais)\n- Data, Activity Monitor e Settings avançado\n- Draw, Photos, Music, Video e PDF\n- Browser, Connect, Mail, Pods e Workspaces (locais, sem conta)\n- Notes, Tasks, Calendar, Calculator, Terminal e App Center\n"),
  ]);
  return folder("Raiz",[home,folder("Desktop"),folder("Documents",[file("Exemplo.csv","Produto;Quantidade;Preço\nItem A;2;10\nItem B;3;5\n"),file("Ideias.txt","Ideias para o Nexa OS:\n- mais temas\n- novos apps na fase 2\n")]),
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
  return({txt:"≣",md:"≣",html:"</>",js:"JS",css:"#",json:"{}",png:"▦",jpg:"▦",jpeg:"▦",gif:"▦",mp3:"♪",wav:"♪",ogg:"♪",mp4:"▶",webm:"▶",pdf:"▤",eml:"✉",url:"◎",draw:"✿",nexa:"◆",pres:"▭",doc:"≣",data:"▦",csv:"▦"}[e]||"▢")}
function fmtSize(n){if(n.type==="folder")return (n.children.length)+" itens";const b=new Blob([n.content||""]).size;return b<1024?b+" B":(b/1024).toFixed(1)+" KB"}

/* ---------- Configurações ---------- */
const SETTINGS_DEFAULT={dark:false,themeMode:"claro",wall:"aurora",wallCustom:"",wallDim:false,wallRandom:false,
  guestName:"Usuário Lobaite",device:"desktop",accent:"#0e7c86",iconSize:52,reduceBlur:false,
  widgets:{conta:true,relogio:true,clima:true,recentes:true,tocando:true},widgetOrder:["conta","relogio","clima","recentes","tocando"],
  clock24:true,clockSeconds:false,recentsCount:5,fontScale:100,highContrast:false,reduceMotion:false,
  assoc:{txt:"write",md:"write",html:"write",csv:"data",data:"data",pres:"presentation",js:"code",css:"code",json:"code",png:"photos",jpg:"photos",jpeg:"photos",gif:"photos",webp:"photos",draw:"draw",mp3:"music",wav:"music",ogg:"music",mp4:"video",webm:"video",pdf:"pdf",eml:"mail",url:"browser"},
  quick:["apps","locomunite","teamchat","adm","carta","notificacao","connect","files","write","presentation","code","relatorio"]};
let settings=(()=>{const raw=load("settings",{});const m=Object.assign(structuredClone(SETTINGS_DEFAULT),raw);
  m.widgets=Object.assign(structuredClone(SETTINGS_DEFAULT.widgets),raw.widgets||{});
  m.assoc=Object.assign(structuredClone(SETTINGS_DEFAULT.assoc),raw.assoc||{});
  if(!raw.themeMode)m.themeMode=raw.dark?"escuro":"claro";
  if(!Array.isArray(m.widgetOrder)||!m.widgetOrder.length)m.widgetOrder=[...SETTINGS_DEFAULT.widgetOrder];
  if(!m.widgetOrder.includes("tocando"))m.widgetOrder.push("tocando");
  if(Array.isArray(m.quick)&&!m.quick.includes("data")){const i=m.quick.indexOf("write");m.quick.splice(i>=0?i+1:m.quick.length,0,"data")}
  return m})();
const saveSettings=()=>save("settings",settings);
const SESSION_START=Date.now();
let eventLog=load("eventlog",[]);
function logEvent(type,msg){eventLog=[{t:Date.now(),type,msg},...eventLog].slice(0,200);save("eventlog",eventLog)}
let downloadsLog=load("downloads",[]);
function isDark(){return settings.themeMode==="escuro"||(settings.themeMode==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)}
function applySettings(){
  document.body.classList.toggle("dark",isDark());
  document.body.dataset.wall=settings.wall;
  document.body.style.backgroundImage=(settings.wall==="custom"&&settings.wallCustom)?`url(${settings.wallCustom})`:"";
  document.body.style.backgroundSize=settings.wall==="custom"?"cover":"";
  document.body.style.backgroundPosition=settings.wall==="custom"?"center":"";
  document.documentElement.style.setProperty("--accent",settings.accent||"#0e7c86");
  document.documentElement.style.setProperty("--icon-size",(settings.iconSize||52)+"px");
  document.documentElement.style.fontSize=(16*(settings.fontScale||100)/100)+"px";
  document.body.classList.toggle("device-tablet",settings.device==="tablet");
  document.body.classList.toggle("device-phone",settings.device==="phone");
  document.body.classList.toggle("reduce-blur",!!settings.reduceBlur);
  document.body.classList.toggle("high-contrast",!!settings.highContrast);
  document.body.classList.toggle("reduce-motion",!!settings.reduceMotion);
  document.body.classList.toggle("dim-wall",!!settings.wallDim&&typeof wins!=="undefined"&&wins.size>0);
  const badge=$(".badge");if(badge)badge.textContent=(typeof lbBadgeText==="function"?lbBadgeText():(settings.guestName||"Usuário")+" · teste local");
  renderWidgets();renderQuick();tickClock();
}
if(matchMedia("(prefers-color-scheme: dark)").addEventListener)
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(settings.themeMode==="auto")applySettings()});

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
 {id:"data",name:"Data",icon:"▦",grad:"linear-gradient(135deg,#15803d,#4ade80)",phase:1,desc:"Planilhas com fórmulas"},
 {id:"draw",name:"Draw",icon:"✿",grad:"linear-gradient(135deg,#c026d3,#f0abfc)",phase:1,desc:"Desenho com camadas"},
 {id:"music",name:"Music",icon:"♪",grad:"linear-gradient(135deg,#dc2626,#fb7185)",phase:1,desc:"Música e rádio por URL"},
 {id:"photos",name:"Photos",icon:"❀",grad:"linear-gradient(135deg,#f59e0b,#facc15)",phase:1,desc:"Fotos e slides"},
 {id:"pdf",name:"PDF",icon:"▤",grad:"linear-gradient(135deg,#b91c1c,#f87171)",phase:1,desc:"Ver e criar PDF"},
 {id:"video",name:"Video",icon:"▶",grad:"linear-gradient(135deg,#1f2937,#6b7280)",phase:1,desc:"Vídeos"},
 {id:"browser",name:"Browser",icon:"◎",grad:"linear-gradient(135deg,#0369a1,#38bdf8)",phase:1,desc:"Navegador"},
 {id:"activity",name:"Activity Monitor",icon:"∿",grad:"linear-gradient(135deg,#0e7c86,#2dd4bf)",phase:1,desc:"Processos e armazenamento"},
 {id:"connect",name:"Connect (RocketOS)",icon:"⬡",grad:"linear-gradient(135deg,#0d9488,#34d399)",phase:1,desc:"Comunidade"},
 {id:"mail",name:"Mail",icon:"✉",grad:"linear-gradient(135deg,#2563eb,#93c5fd)",phase:1,desc:"E-mail"},
 {id:"pods",name:"Pods",icon:"◉",grad:"linear-gradient(135deg,#7c2d12,#fb923c)",phase:1,desc:"Podcasts"},
 {id:"workspaces",name:"Workspaces",icon:"W",grad:"linear-gradient(135deg,#0f766e,#2dd4bf)",phase:1,desc:"Projetos"},
 {id:"locomunite",name:"LoComunite",icon:"🏛",grad:"linear-gradient(135deg,#14532d,#22c55e)",phase:1,desc:"Portal institucional e transparência"},
 {id:"teamchat",name:"TeamChat",icon:"💬",grad:"linear-gradient(135deg,#0b3d91,#1e88e5)",phase:1,desc:"Equipes, projetos e institucionais"},
 {id:"adm",name:"ADM",icon:"🛠",grad:"linear-gradient(135deg,#7c2d12,#f59e0b)",phase:1,desc:"Administração Lobaite"},
 {id:"carta",name:"Carta",icon:"✉",grad:"linear-gradient(135deg,#be185d,#fb7185)",phase:1,desc:"Falar com SubAdvancer online"},
 {id:"notificacao",name:"Notificação",icon:"🔔",grad:"linear-gradient(135deg,#b45309,#fbbf24)",phase:1,desc:"Central de avisos"},
 {id:"relatorio",name:"Relatório",icon:"📊",grad:"linear-gradient(135deg,#155e75,#22d3ee)",phase:1,desc:"Relatórios por equipe"},
 {id:"contabilidade",name:"Contabilidade",icon:"🧾",grad:"linear-gradient(135deg,#166534,#4ade80)",phase:1,desc:"Lançamentos e balancete"},
 {id:"despesas",name:"Despesas",icon:"💸",grad:"linear-gradient(135deg,#991b1b,#f87171)",phase:1,desc:"Despesas e aprovações"},
 {id:"faturamento",name:"Faturamento",icon:"🧮",grad:"linear-gradient(135deg,#1e40af,#60a5fa)",phase:1,desc:"Faturas e recebimentos"},
 {id:"trash",name:"Trash",icon:"♺",grad:"linear-gradient(135deg,#6b7280,#d1d5db)",phase:1,desc:"Lixeira"},
];
let installed=load("installed",[]);        // apps criados no App Builder
let catalogInstalled=load("catalog",[]);  // itens do App Center
const appById=id=>APPS.find(a=>a.id===id)||installed.find(a=>a.id===id)||catalogInstalled.find(a=>a.id===id);
function iconHTML(app,sm){
  let bg=app.grad||"linear-gradient(135deg,#0e7c86,#14b8a6)";
  if(Array.isArray(app.iconGradient)&&app.iconGradient.length>=2){
    bg=app.iconBgMode==="solid"?app.iconGradient[0]
      :`linear-gradient(${app.iconAngle??135}deg,${app.iconGradient[0]},${app.iconGradient[1]})`;
  }
  if(app.iconBgMode==="css"&&app.iconCss)bg=app.iconCss;
  else if(!app.iconGradient&&app.iconCss)bg=app.iconCss;
  if(app.iconImage)return `<span class="app-icon ${sm?"sm":""}" style="background:${bg};overflow:hidden"><img src="${app.iconImage}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></span>`;
  return `<span class="app-icon ${sm?"sm":""}" style="background:${bg}">${esc(app.icon||"◆")}</span>`;
}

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
  const win={id:uid(),appId,el:winEl,body:$(".win-body",winEl),minimized:false,maximized:false,onCloseCheck:null,onCleanup:null,pid:1000+Math.floor(Math.random()*8000),openedAt:Date.now(),setTitle:t=>$(".win-title",winEl).textContent=t};
  wins.set(win.id,win);
  winEl.addEventListener("mousedown",()=>focusWin(win));
  $(".tl.close",winEl).onclick=()=>{
    const owner=appById(appId);
    if(owner&&owner.custom&&owner.closeBehavior==="minimize"&&!win.forceClose){
      win.minimized=true;winEl.classList.add("hidden");renderDock();
      toast("“"+owner.name+"” minimizado (comportamento ao fechar). Encerre pelo Activity Monitor se quiser fechar de vez.");
      return;
    }
    closeWin(win);
  };
  $(".tl.min",winEl).onclick=()=>{win.minimized=true;winEl.classList.add("hidden");renderDock()};
  $(".tl.maxb",winEl).onclick=()=>{win.maximized=!win.maximized;winEl.classList.toggle("max",win.maximized)};
  dragify(win);resizify(win);
  try{build(win)}catch(err){win.body.innerHTML=`<div class="main-pane"><h3>Algo deu errado neste app</h3><pre>${esc(err.message)}</pre></div>`}
  focusWin(win);renderDock();logEvent("janela","Abriu "+title);applySettingsDim();return win;
}
function applySettingsDim(){document.body.classList.toggle("dim-wall",!!settings.wallDim&&wins.size>0)}
function focusWin(win){win.el.style.zIndex=++zTop;const a=appById(win.appId);$("#active-app").textContent=a?a.name:""}
function restoreWin(win){win.minimized=false;win.el.classList.remove("hidden");renderDock()}
function closeWin(win){
  const done=()=>{try{win.onCleanup&&win.onCleanup()}catch(e){} win.el.remove();wins.delete(win.id);renderDock();logEvent("janela","Fechou "+(appById(win.appId)?.name||win.appId));applySettingsDim()};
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
  const openIds=[...new Set([...wins.values()].map(w=>w.appId))].filter(id=>typeof lbCanOpenApp!=="function"||lbCanOpenApp(id));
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
  settings.quick.forEach(id=>{const a=appById(id);if(!a||(typeof lbCanOpenApp==="function"&&!lbCanOpenApp(id)))return;
    const b=el("button","quick",iconHTML(a)+`<span>${esc(a.name)}</span>`);b.onclick=()=>openApp(id);g.append(b)});
}
function fmtClock(d=new Date()){return d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",hour12:!settings.clock24,...(settings.clockSeconds?{second:"2-digit"}:{})})}
function renderWidgets(){
  const L=$("#widgets-left"),R=$("#widgets-right");if(!L)return;L.innerHTML="";R.innerHTML="";
  const now=new Date();
  const makers={
    conta:()=>el("div","widget glass",`<h4>Conta</h4><strong>${esc(settings.guestName||"Convidado")}</strong><div class="muted small">Sessão local, sem nuvem</div>`),
    relogio:()=>el("div","widget glass",`<h4>Relógio e data</h4><div class="big-time">${fmtClock(now)}</div><div>${now.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"})}</div>`),
    clima:()=>el("div","widget glass",`<h4>Clima (ilustrativo)</h4><div class="big-time">24°C</div><div>Parcialmente nublado</div><div class="muted small">Amanhã 26°/18° · Sáb 25°/17°</div>`),
    tocando:()=>{const box=el("div","widget glass",`<h4>Tocando agora</h4>
      <strong>${esc(nowPlaying.title||"Nada tocando")}</strong>
      <div class="muted small">${esc(nowPlaying.artist||"Abra o Music para ouvir")}${nowPlaying.title?(nowPlaying.playing?" · tocando":" · pausado"):""}</div>`);
      const ob=el("button","btn small","Abrir Music");ob.onclick=()=>openApp("music");box.append(ob);return box},
    recentes:()=>{const box=el("div","widget glass","<h4>Arquivos recentes</h4>");
      const list=recents.slice(0,settings.recentsCount||5);
      if(!list.length)box.append(el("div","muted small","Arquivos abertos aparecerão aqui."));
      list.forEach(r=>{const b=el("button","side-item","▢ "+esc(r.split("/").pop()));b.onclick=()=>openFilePath(r.split("/"));box.append(b)});
      const ob=el("button","btn small","Abrir Files");ob.onclick=()=>openApp("files");box.append(ob);return box}
  };
  (settings.widgetOrder||[]).forEach(k=>{if(settings.widgets[k]&&makers[k])(k==="conta"?L:R).append(makers[k]())});
}
function tickClock(){const c=$("#clock");if(c)c.textContent=fmtClock();if(settings.clockSeconds||new Date().getSeconds()===0)renderWidgets()}
setInterval(tickClock,1000);
function openLauncher(prefill=""){
  $("#launcher").classList.remove("hidden");const s=$("#launcher-search");s.value=prefill;renderLauncher(prefill);s.focus();
}
function renderLauncher(q=""){
  const g=$("#launcher-grid");g.innerHTML="";q=q.toLowerCase();
  const all=[...APPS.filter(a=>a.id!=="apps"&&(typeof lbCanOpenApp!=="function"||lbCanOpenApp(a.id))),...installed,...catalogInstalled];
  all.filter(a=>a.name.toLowerCase().includes(q)).forEach(a=>{
    const tag=a.catalog?'<span class="phase-tag">Catálogo</span>':a.custom?'<span class="phase-tag">Seu app</span>':"";
    const b=el("button","launch-item",iconHTML(a)+`<span>${esc(a.name)}</span>${tag}`);
    b.onclick=()=>{$("#launcher").classList.add("hidden");openApp(a.id)};g.append(b)});
  if(!g.children.length)g.innerHTML='<p class="muted">Nenhum app encontrado.</p>';
}
function openApp(id,arg){
  if(id==="apps")return openLauncher();
  const app=appById(id);
  if(!app)return openWindow(String(id||"desconhecido"),"App não encontrado",win=>{
    win.body.innerHTML=`<div class="start-screen"><h2>App não encontrado</h2>
    <p class="muted">Não existe um app com o identificador <code>${esc(id)}</code> neste Nexa OS.</p>
    <p class="muted small">Ele pode ter sido desinstalado. Abra o lançador para ver os apps disponíveis.</p>
    <button class="btn primary" data-open-launcher>Abrir lançador de apps</button></div>`;
    const b=$("[data-open-launcher]",win.body);if(b)b.onclick=()=>openLauncher();
  },{w:480,h:380});
  if(app.custom)return openWindow(id,app.name,win=>openCustomApp(win,app,arg),{w:app.width||760,h:app.height||540,multi:!!arg});
  if(app.catalog)return openWindow(id,app.name,win=>{
    const webUrl=(typeof CATALOG_WEB!=="undefined"&&CATALOG_WEB[app.name])||"";
    win.body.innerHTML=`<div class="start-screen">${iconHTML(app)}<h2>${esc(app.name)}</h2><p class="muted">${esc(app.desc||"")}</p>
    <p class="muted small">Item de catálogo do App Center (inspiração). Não é o app de terceiros nem o executa.</p>
    ${webUrl?'<button class="btn primary" data-web>Abrir site no Browser</button>':""}</div>`;
    const wb=$("[data-web]",win.body);if(wb)wb.onclick=()=>openApp("browser",webUrl)},{w:480,h:400});
  const builders={files:buildFiles,write:buildWrite,presentation:buildPresentation,code:buildCode,appbuilder:buildAppBuilder,
    notes:buildNotes,tasks:buildTasks,calendar:buildCalendar,calculator:buildCalculator,terminal:buildTerminal,
    appcenter:buildAppCenter,settings:buildSettings,data:buildData,activity:buildActivity,draw:buildDraw,photos:buildPhotos,music:buildMusic,video:buildVideo,pdf:buildPDF,browser:buildBrowser,connect:buildConnectRocket,mail:buildMail,pods:buildPods,workspaces:buildWorkspaces,locomunite:buildLoComunite,teamchat:buildTeamChat,adm:buildADM,carta:buildCarta,notificacao:buildNotificacao,relatorio:buildRelatorio,contabilidade:buildContabilidade,despesas:buildDespesas,faturamento:buildFaturamento,trash:(win)=>buildFiles(win,["Trash"])};
  if(typeof lbCanOpenApp==="function"&&!lbCanOpenApp(id))return openWindow(id,app.name,win=>{
    win.body.innerHTML=`<div class="start-screen"><h2>Sem acesso</h2>
    <p class="muted"><strong>${esc(app.name)}</strong> é somente do <strong>Advancer</strong> no LobaiteOS.</p>
    <p class="muted small">Para o seu papel, este app não aparece no lançador, no dock nem nos atalhos.</p></div>`;
  },{w:480,h:380});
  const sizes={files:[920,600],write:[980,680],presentation:[1040,660],code:[1020,680],appbuilder:[1060,680],appcenter:[960,640],calendar:[920,620],tasks:[900,600],notes:[860,580],settings:[920,640],terminal:[820,540],calculator:[420,640],data:[1040,680],activity:[920,620],draw:[1080,700],photos:[980,660],music:[900,640],video:[980,700],pdf:[1020,680],browser:[1080,700],connect:[980,660],mail:[1040,680],pods:[980,660],workspaces:[1040,680],locomunite:[1080,700],teamchat:[1080,700],adm:[1040,680],carta:[960,640],notificacao:[920,620],relatorio:[1000,660],contabilidade:[1000,660],despesas:[1000,660],faturamento:[1000,660]};
  const [w,h]=sizes[id]||[820,560];
  if(!builders[id])return openWindow(id,app.name,win=>{
    win.body.innerHTML=`<div class="start-screen"><h2>${esc(app.name)}</h2>
    <p class="muted">Este app está no catálogo do sistema, mas o módulo dele não carregou nesta sessão.</p>
    <p class="muted small">Recarregue a página com Ctrl+Shift+R para buscar a versão mais nova dos arquivos.</p></div>`;
  },{w:480,h:380});
  return openWindow(id,app.name,win=>builders[id](win,arg),{w,h,multi:!!arg});
}
function openFilePath(path){
  const n=nodeAt(path);if(!n)return toast("Arquivo não encontrado.");
  if(n.type==="folder")return openApp("files",path);
  addRecent(path);
  const ext=(n.name.split(".").pop()||"").toLowerCase();
  const customApp=installed.find(a=>Array.isArray(a.fileExtensions)&&a.fileExtensions.map(x=>String(x).replace(/^\./,"").toLowerCase()).includes(ext));
  if(customApp)return openApp(customApp.id,path);
  if(/\.nexa\.json$/i.test(n.name))return openApp("appbuilder",path);
  const target=(settings.assoc||{})[ext];
  if(target&&["write","code","data","presentation","draw","photos","music","video","pdf","mail","browser"].includes(target))return openApp(target,path);
  if(/\.pres$/i.test(n.name))return openApp("presentation",path);
  if(/\.(data|csv)$/i.test(n.name))return openApp("data",path);
  if(/\.draw$/i.test(n.name))return openApp("draw",path);
  if(/\.(png|jpe?g|gif|webp)$/i.test(n.name))return openApp("photos",path);
  if(/\.(mp3|wav|ogg)$/i.test(n.name))return openApp("music",path);
  if(/\.(mp4|webm)$/i.test(n.name))return openApp("video",path);
  if(/\.pdf$/i.test(n.name))return openApp("pdf",path);
  if(/\.eml$/i.test(n.name))return openApp("mail",path);
  if(/\.url$/i.test(n.name))return openApp("browser",path);
  if(/\.(js|css|json|md)$/i.test(n.name))return openApp("code",path);
  return openApp("write",path);
}
function download(name,content,type="text/plain"){
  downloadsLog=[{name,t:Date.now(),size:new Blob([content]).size},...downloadsLog].slice(0,100);save("downloads",downloadsLog);
  logEvent("download","Baixou "+name);
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

/* ---------- Files ---------- */
function buildFiles(win,startPath){
  let path=startPath?[...startPath]:["Home"],view="icons",sort="name",query="",selected=null,showHidden=false;
  win.body.innerHTML=`<div class="app-col"><div class="toolbar">
    <button class="btn small" data-act="back">← Voltar</button><span class="crumb"></span><span class="spacer"></span>
    <input type="search" placeholder="Buscar por nome…" data-q>
    <select data-view><option value="icons">Ícones</option><option value="grade">Grade</option><option value="list">Lista</option></select>
    <select data-sort><option value="name">Nome</option><option value="kind">Tipo</option><option value="date">Data</option><option value="size">Tamanho</option></select>
    <button class="btn small" data-act="newfolder">Nova pasta</button><button class="btn small" data-act="newfile">Novo arquivo</button>
    <label class="btn small">Enviar<input type="file" multiple hidden data-upload></label>
    <label class="small"><input type="checkbox" data-hidden> Mostrar ocultos</label>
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
    if(!showHidden&&!path.includes(".apps"))list=list.filter(a=>!a.node.name.startsWith("."));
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
        ...(it.node.type==="file"?[{label:"Abrir no Write",fn:()=>openApp("write",it.path)},{label:"Abrir no Code",fn:()=>openApp("code",it.path)},{label:"Abrir no Data",fn:()=>openApp("data",it.path)},
          {label:"Abrir no Draw",fn:()=>openApp("draw",it.path)},{label:"Abrir no Photos",fn:()=>openApp("photos",it.path)},
          {label:"Abrir no Music",fn:()=>openApp("music",it.path)},{label:"Abrir no Video",fn:()=>openApp("video",it.path)},
          {label:"Abrir no PDF",fn:()=>openApp("pdf",it.path)},{label:"Abrir no Mail",fn:()=>openApp("mail",it.path)},{label:"Abrir no Browser",fn:()=>openApp("browser",it.path)},
          {label:"Baixar",fn:()=>{const c=it.node.content||"";c.startsWith("data:")?downloadData(it.node.name,c):download(it.node.name,c)}}]:[]),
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
  $("[data-hidden]",win.body).onchange=e=>{showHidden=e.target.checked;render()};
  $("[data-sort]",win.body).onchange=e=>{sort=e.target.value;render()};
  $("[data-upload]",win.body).onchange=e=>{
    const dir=nodeAt(path[0]==="Trash"?["Downloads"]:path);
    [...e.target.files].forEach(f=>{const done=content=>{dir.children.push(file(uniqueName(dir,f.name),content));saveFS();render();toast("Enviado: "+f.name)};
      const mediaLimit=/^image\//.test(f.type)?800000:/^(audio|application\/pdf)/.test(f.type)?1500000:0;
      if(mediaLimit&&f.size<=mediaLimit){const rd=new FileReader();rd.onload=()=>done(rd.result);rd.readAsDataURL(f)}
      else if(f.size<400000&&/text|json|markdown|javascript|css|html/.test(f.type||"")||/\.(txt|md|js|css|html|json|csv|draw|eml|url)$/i.test(f.name))f.text().then(done);
      else done(`[arquivo binário enviado: ${f.name}, ${f.size} bytes — conteúdo não guardado: grande demais para o armazenamento local]`)});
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
        $("[data-name]",win.body).textContent=docName;count();addRecent(currentPath);logEvent("arquivo","Salvou documento "+name);toast("Documento salvo.")});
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
/* ---------- Presentation: layouts, salvar nos Files e PNG ---------- */
const PRES_LAYOUTS=[
 {id:"titulo",name:"Título",desc:"Capa com título e subtítulo",make:()=>[
   {type:"shape",shape:"rect",x:6,y:18,w:10,h:3,color:"#0e7c86",role:"accent"},
   {type:"text",text:"Apresentado por você",x:8,y:76,size:22,color:"#0e7c86",font:"system-ui",bold:false,role:"extra"}]},
 {id:"conteudo",name:"Título e conteúdo",desc:"Título e texto principal",make:()=>[
   {type:"text",text:"Escreva o conteúdo principal aqui.\n• Primeiro ponto\n• Segundo ponto\n• Terceiro ponto",x:8,y:38,size:28,color:"#17202b",font:"system-ui",bold:false,role:"body"}]},
 {id:"duas-colunas",name:"Duas colunas",desc:"Texto lado a lado",make:()=>[
   {type:"text",text:"Coluna esquerda\nDetalhes, contexto ou problema.",x:7,y:38,size:25,color:"#17202b",font:"system-ui",bold:false,role:"left"},
   {type:"text",text:"Coluna direita\nResposta, dados ou próximos passos.",x:54,y:38,size:25,color:"#17202b",font:"system-ui",bold:false,role:"right"},
   {type:"shape",shape:"rect",x:49,y:36,w:1,h:48,color:"#0e7c86",role:"divider"}]},
 {id:"imagem-texto",name:"Imagem e texto",desc:"Área visual e explicação",make:()=>[
   {type:"shape",shape:"rect",x:6,y:34,w:42,h:52,color:"#0e7c86",role:"image"},
   {type:"text",text:"▦  Área de imagem",x:13,y:55,size:26,color:"#ffffff",font:"system-ui",bold:true,role:"imageLabel"},
   {type:"text",text:"Explique a imagem aqui.\nDestaque o que ela mostra e por que importa.",x:54,y:40,size:27,color:"#17202b",font:"system-ui",bold:false,role:"body"}]},
 {id:"citacao",name:"Citação",desc:"Frase em destaque",make:()=>[
   {type:"text",text:"“Uma frase forte vale um slide inteiro.”",x:12,y:38,size:42,color:"#17202b",font:"Georgia",bold:false,role:"quote"},
   {type:"text",text:"— Autor da citação",x:58,y:72,size:24,color:"#0e7c86",font:"system-ui",bold:false,role:"author"}]},
 {id:"secao",name:"Seção",desc:"Divisor de capítulo",make:()=>[
   {type:"shape",shape:"rect",x:0,y:62,w:100,h:4,color:"#0e7c86",role:"band"},
   {type:"text",text:"01",x:8,y:18,size:64,color:"#0e7c86",font:"system-ui",bold:true,role:"number"}]},
 {id:"branco",name:"Em branco",desc:"Slide livre",make:()=>[]},
 {id:"comparacao",name:"Comparação",desc:"Antes e depois / A e B",make:()=>[
   {type:"shape",shape:"rect",x:6,y:36,w:40,h:50,color:"#e8f2fb",role:"cardA"},
   {type:"shape",shape:"rect",x:54,y:36,w:40,h:50,color:"#eef7ee",role:"cardB"},
   {type:"text",text:"Opção A\n• Vantagem\n• Limite",x:10,y:42,size:26,color:"#17202b",font:"system-ui",bold:false,role:"left"},
   {type:"text",text:"Opção B\n• Vantagem\n• Limite",x:58,y:42,size:26,color:"#17202b",font:"system-ui",bold:false,role:"right"}]},
 {id:"linha-tempo",name:"Linha do tempo",desc:"Etapas em sequência",make:()=>[
   {type:"shape",shape:"rect",x:8,y:58,w:84,h:2,color:"#0e7c86",role:"line"},
   {type:"shape",shape:"oval",x:12,y:53,w:7,h:12,color:"#0e7c86",role:"dot1"},
   {type:"shape",shape:"oval",x:45,y:53,w:7,h:12,color:"#db2777",role:"dot2"},
   {type:"shape",shape:"oval",x:78,y:53,w:7,h:12,color:"#ea580c",role:"dot3"},
   {type:"text",text:"Início\nDescobrir",x:7,y:38,size:24,color:"#17202b",font:"system-ui",bold:true,role:"step1"},
   {type:"text",text:"Meio\nConstruir",x:40,y:38,size:24,color:"#17202b",font:"system-ui",bold:true,role:"step2"},
   {type:"text",text:"Fim\nEntregar",x:73,y:38,size:24,color:"#17202b",font:"system-ui",bold:true,role:"step3"}]},
 {id:"numero",name:"Número grande",desc:"Métrica em destaque",make:()=>[
   {type:"text",text:"87%",x:10,y:34,size:96,color:"#0e7c86",font:"system-ui",bold:true,role:"metric"},
   {type:"text",text:"Explique o que este número significa.",x:12,y:76,size:27,color:"#17202b",font:"system-ui",bold:false,role:"body"}]},
 {id:"lista-icones",name:"Lista com ícones",desc:"Itens com símbolos",make:()=>[
   {type:"text",text:"◆  Primeiro item\n✦  Segundo item\n⬢  Terceiro item\n✓  Quarto item",x:10,y:36,size:31,color:"#17202b",font:"system-ui",bold:false,role:"body"}]},
 {id:"pergunta",name:"Pergunta e resposta",desc:"Pergunta e resposta curta",make:()=>[
   {type:"text",text:"Qual é a pergunta central?",x:8,y:34,size:40,color:"#17202b",font:"Georgia",bold:true,role:"question"},
   {type:"text",text:"Resposta curta e direta, com o próximo passo.",x:8,y:64,size:28,color:"#0e7c86",font:"system-ui",bold:false,role:"answer"}]},
];
function presLayoutById(id){return PRES_LAYOUTS.find(l=>l.id===id)||PRES_LAYOUTS[1]}
function makePresSlide(layoutId,title,sub){
  const layout=presLayoutById(layoutId||"conteudo");
  return {layout:layout.id,title:title||(layout.id==="titulo"?"Título da apresentação":"Novo slide"),
    sub:sub||(layout.id==="titulo"?"Seu nome · Data":""),transition:"fade",
    elements:layout.make()};
}
function applyPresLayout(slide,layoutId){
  const layout=presLayoutById(layoutId);
  const oldTexts=(slide.elements||[]).filter(e=>e.type==="text").map(e=>e.text);
  const elements=layout.make();
  let ti=0;
  elements.forEach(e=>{
    if(e.type==="text"&&oldTexts[ti]!=null&&!/^(Escreva|Coluna|Explique|Opção|Primeiro|Início|Meio|Fim|Qual|Resposta|“|—|Apresentado|▦|87%|◆)/.test(oldTexts[ti])){
      e.text=oldTexts[ti];
    }
    if(e.type==="text")ti++;
  });
  // textos extras do slide antigo são preservados no fim
  oldTexts.slice(ti).forEach((text,i)=>{
    elements.push({type:"text",text,x:8,y:Math.min(86,70+i*8),size:24,color:"#17202b",font:"system-ui",bold:false,role:"preservado"});
  });
  return {...slide,layout:layout.id,elements};
}
function presSlideTextLines(slide){
  return [slide.title||"",slide.sub||"",...(slide.elements||[]).filter(e=>e.type==="text").map(e=>e.text)];
}
function wrapCanvasText(ctx,text,maxWidth){
  const out=[];
  String(text||"").split("\n").forEach(par=>{
    const words=par.split(/\s+/).filter(Boolean);
    if(!words.length){out.push("");return}
    let line=words[0];
    words.slice(1).forEach(w=>{
      if(ctx.measureText(line+" "+w).width>maxWidth){out.push(line);line=w}
      else line+=" "+w;
    });
    out.push(line);
  });
  return out;
}
function slideToPNGDataURL(slide,themeName){
  const t=PRES_THEMES[themeName]||PRES_THEMES.claro;
  const canvas=document.createElement("canvas");
  canvas.width=1280;canvas.height=720;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle=t.bg;ctx.fillRect(0,0,1280,720);
  ctx.fillStyle=t.accent;ctx.fillRect(0,0,1280,14);
  const drawText=(text,x,y,size,color,font,bold,maxW)=>{
    ctx.fillStyle=color||t.fg;
    ctx.font=`${bold?700:400} ${size}px ${font||"system-ui"},sans-serif`;
    ctx.textBaseline="top";
    wrapCanvasText(ctx,text,maxW||1120).forEach((line,i)=>{
      ctx.fillText(line,x,y+i*size*1.22);
    });
  };
  drawText(slide.title||"",84,64,58,t.accent,"system-ui",true,1110);
  if(slide.sub)drawText(slide.sub,84,150,30,t.fg,"system-ui",false,1110);
  (slide.elements||[]).forEach(e=>{
    const x=(e.x||0)/100*1280,y=(e.y||0)/100*720;
    if(e.type==="shape"){
      ctx.fillStyle=e.color||t.accent;
      const w=(e.w||9)/100*1280,h=(e.h||10)/100*720;
      if(e.shape==="oval"){ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);ctx.fill()}
      else ctx.fillRect(x,y,w,h);
    }else{
      drawText(e.text||"",x,y,Math.max(14,(e.size||28)*1.45),e.color,e.font,e.bold,Math.max(220,1280-x-60));
    }
  });
  ctx.fillStyle=t.accent;ctx.font="700 22px system-ui,sans-serif";
  ctx.fillText("◆ Nexa OS · Presentation",84,672);
  return canvas.toDataURL("image/png");
}
function deckToHTML(deck){
  const t=PRES_THEMES[deck.theme]||PRES_THEMES.claro;
  const slides=deck.slides.map((s,i)=>`<section class="slide" data-i="${i}" style="background:${t.bg};color:${t.fg}">
    <h1 style="color:${t.accent}">${esc(s.title)}</h1>${s.sub?`<p class="sub">${esc(s.sub)}</p>`:""}
    ${(s.elements||[]).map(e=>e.type==="shape"
      ?`<div class="el" style="left:${e.x}%;top:${e.y}%;width:${e.w||9}%;height:${e.h||10}%;background:${esc(e.color||t.accent)};border-radius:${e.shape==="oval"?"50%":"12px"}"></div>`
      :`<div class="el" style="left:${e.x}%;top:${e.y}%;font-size:${e.size||28}px;color:${esc(e.color||t.fg)};font-family:${esc(e.font||"system-ui")};font-weight:${e.bold?700:400};white-space:pre-wrap">${esc(e.text||"")}</div>`).join("")}
  </section>`).join("\n");
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(deck.title)}</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#111}.slide{position:relative;aspect-ratio:16/9;max-width:1100px;margin:24px auto;padding:48px 64px;box-sizing:border-box;overflow:hidden;border-radius:14px}.slide h1{font-size:52px;margin:0 0 14px}.sub{font-size:28px}.el{position:absolute;max-width:80%}</style></head>
<body>${slides}</body></html>`;
}
function buildPresentation(win,openPath){
  let deck=null,cur=0,dirty=false,selEl=null,currentPath=null;
  win.onCloseCheck=()=>dirty;
  const blankDeck=()=>({title:"Apresentação sem título",theme:"claro",slides:[
    makePresSlide("titulo","Título da apresentação","Seu nome · Data"),
    makePresSlide("conteudo","Segundo slide","")]});
  function normalizeDeck(d){
    if(!d||!Array.isArray(d.slides)||!d.slides.length)return blankDeck();
    d.title=d.title||"Apresentação sem título";d.theme=d.theme||"claro";
    d.slides=d.slides.map(s=>({layout:s.layout||"conteudo",title:s.title||"Slide",sub:s.sub||"",
      transition:s.transition||"fade",elements:Array.isArray(s.elements)?s.elements:[]}));
    return d;
  }
  function start(){
    win.body.innerHTML=`<div class="start-screen"><h2>Presentation</h2><p class="muted">Crie slides, escolha layouts e salve nos Files.</p>
      <div class="cards"><button class="start-card" data-s="blank"><span class="g">▭</span><strong>Apresentação em branco</strong></button>
      <button class="start-card" data-s="open"><span class="g">▣</span><strong>Abrir dos Files</strong></button>
      <button class="start-card" data-s="layouts"><span class="g">▦</span><strong>Começar por um layout</strong></button></div>
      <p class="muted small">${PRES_LAYOUTS.length} layouts · salvar em Documents ou outra pasta · slide como PNG em Pictures</p></div>`;
    $("[data-s=blank]",win.body).onclick=()=>{deck=blankDeck();cur=0;currentPath=null;editor()};
    $("[data-s=layouts]",win.body).onclick=()=>layoutGallery(layout=>{
      deck={title:"Apresentação sem título",theme:"claro",slides:[makePresSlide(layout.id)]};
      cur=0;currentPath=null;editor();
    },"Começar com qual layout?");
    $("[data-s=open]",win.body).onclick=()=>{
      const files=allFiles().filter(f=>/\.pres$/i.test(f.node.name));
      modal("Abrir apresentação dos Files",files.length?files.map((f,i)=>`<button class="side-item" data-f="${i}">▭ ${esc(f.path.join("/"))}</button>`).join(""):'<p class="muted">Nenhuma apresentação .pres salva ainda. Crie uma e use “Salvar nos Files”.</p>',null);
      $$("[data-f]").forEach(b=>b.onclick=()=>{
        const f=files[+b.dataset.f];
        try{deck=normalizeDeck(JSON.parse(f.node.content));currentPath=f.path}
        catch(e){deck=blankDeck();currentPath=null;toast("Arquivo .pres inválido; abri uma apresentação em branco.")}
        cur=0;$("#modal-root").innerHTML="";editor()})};
  }
  function layoutGallery(onPick,title){
    const ov=modal(title||"Layouts de slide",
      `<p class="muted small">Escolha um layout. Os elementos nascem editáveis no slide.</p>
       <div class="layout-gallery">${PRES_LAYOUTS.map((l,i)=>`
         <button class="layout-card" data-layout="${i}">
           <span class="layout-thumb layout-${l.id}"><i></i><i></i><i></i></span>
           <strong>${esc(l.name)}</strong><span class="muted small">${esc(l.desc)}</span>
         </button>`).join("")}</div>`,null);
    $$("[data-layout]",ov).forEach(b=>b.onclick=()=>{
      const layout=PRES_LAYOUTS[+b.dataset.layout];ov.remove();onPick(layout);
    });
  }
  function editor(){
    dirty=false;win.setTitle("Presentation — "+deck.title);
    win.body.innerHTML=`<div class="app-col">
      <div class="toolbar"><input type="text" data-title value="${esc(deck.title)}" style="font-weight:700;min-width:190px">
      <button class="btn primary small" data-a="add">＋ Novo slide</button>
      <button class="btn small" data-a="add3">+3 slides</button>
      <button class="btn small" data-a="add5">+5 slides</button>
      <button class="btn small" data-a="layouts">Layouts</button>
      <button class="btn small" data-a="dup">Duplicar</button>
      <button class="btn small" data-a="up" title="Mover slide para cima">↑</button>
      <button class="btn small" data-a="down" title="Mover slide para baixo">↓</button>
      <button class="btn small danger" data-a="del">Excluir</button><span class="spacer"></span>
      <button class="btn small" data-a="textbox">Caixa de texto</button><button class="btn small" data-a="shape">Forma</button>
      <button class="btn small" data-a="savefiles">Salvar nos Files</button>
      <button class="btn small" data-a="savepng">Slide como PNG</button>
      <button class="btn small" data-a="html">Exportar HTML</button>
      <button class="btn small" data-a="json">JSON</button>
      <button class="btn small" data-a="print">Imprimir</button>
      <button class="btn primary small" data-a="play">▶ Apresentar</button></div>
      <div class="split" style="flex:1;min-height:0">
        <div class="slides-rail-wrap">
          <div class="slides-rail"></div>
          <button class="btn primary" data-a="add" style="margin:8px">＋ Adicionar slide</button>
        </div>
        <div class="slide-stage"></div>
        <aside class="design-panel"><h4 style="margin-top:0">Design</h4>
          <label>Layout do slide atual</label>
          <button class="btn small" data-a="applylayout" style="width:100%">Trocar layout…</button>
          <div class="muted small" data-layoutname style="margin-top:5px"></div>
          <label>Tema</label><div class="row" style="flex-wrap:wrap" data-themes></div>
          <label>Transição do slide</label><select data-trans>
            <option value="none">Nenhuma</option><option value="fade">Fade</option><option value="slide">Slide</option><option value="zoom">Zoom</option></select>
          <label>Fonte do elemento</label><select data-font><option>system-ui</option><option>Georgia</option><option>Arial</option>
            <option>Trebuchet MS</option><option>Courier New</option><option>Impact</option></select>
          <label>Tamanho</label><input type="number" data-fsize value="28" min="10" max="128">
          <label>Cor</label><input type="color" data-fcolor value="#0e7c86">
          <button class="btn small" data-a="bold" style="margin-top:10px"><b>Negrito</b></button>
          <button class="btn small danger" data-a="delel" style="margin-top:6px">Excluir elemento</button>
          <h4>Salvar</h4>
          <button class="btn primary small" data-a="savefiles" style="width:100%">Salvar nos Files (.pres)</button>
          <button class="btn small" data-a="savepng" style="width:100%;margin-top:6px">Salvar slide atual como PNG</button>
          <p class="muted small">Clique num texto ou forma para selecionar; arraste para mover. Arraste as miniaturas para reordenar.</p>
        </aside></div>
      <div class="statusbar"><span data-status></span><span class="muted" data-path></span></div></div>`;
    const rail=$(".slides-rail",win.body),stage=$(".slide-stage",win.body);
    const themesBox=$("[data-themes]",win.body);
    Object.entries(PRES_THEMES).forEach(([name,t])=>{const b=el("button","theme-dot");b.title=name;b.style.background=t.bg;
      b.onclick=()=>{deck.theme=name;dirty=true;render()};themesBox.append(b)});
    function slideHTML(s,editable){
      const t=PRES_THEMES[deck.theme]||PRES_THEMES.claro;
      return `<div class="slide layout-slide-${esc(s.layout||"conteudo")}" style="background:${t.bg};color:${t.fg}">
        <div class="slide-title" ${editable?'contenteditable="true" data-f="title"':""} style="color:${t.accent}">${esc(s.title)}</div>
        <div class="slide-sub" ${editable?'contenteditable="true" data-f="sub"':""}>${esc(s.sub)}</div>
        ${(s.elements||[]).map((e,i)=>e.type==="shape"
          ?`<div class="slide-el" data-el="${i}" style="left:${e.x}%;top:${e.y}%;width:${e.w||9}%;height:${e.h||10}%;background:${esc(e.color||t.accent)};border-radius:${e.shape==="oval"?"50%":"12px"}"></div>`
          :`<div class="slide-el" data-el="${i}" ${editable?'contenteditable="true"':""} style="left:${e.x}%;top:${e.y}%;font-size:${e.size||28}px;color:${esc(e.color||t.fg)};font-family:${esc(e.font||"system-ui")};font-weight:${e.bold?700:400};white-space:pre-wrap;max-width:82%">${esc(e.text||"")}</div>`).join("")}
      </div>`;
    }
    function render(){
      rail.innerHTML="";
      deck.slides.forEach((s,i)=>{const t=PRES_THEMES[deck.theme]||PRES_THEMES.claro;
        const b=el("button","thumb"+(i===cur?" sel":""),
          `<span class="thumb-num">${i+1}</span><strong>${esc(s.title)}</strong><div>${esc(presLayoutById(s.layout).name)}</div>`);
        b.style.background=t.bg;b.style.color=t.fg;b.draggable=true;b.title="Arraste para reordenar";
        b.onclick=()=>{cur=i;selEl=null;render()};
        b.ondragstart=e=>e.dataTransfer.setData("text/plain",String(i));
        b.ondragover=e=>e.preventDefault();
        b.ondrop=e=>{e.preventDefault();const from=+e.dataTransfer.getData("text/plain");
          if(Number.isNaN(from)||from===i)return;
          const [moved]=deck.slides.splice(from,1);deck.slides.splice(i,0,moved);
          cur=i;dirty=true;render();toast("Slide movido para a posição "+(i+1)+".")};
        rail.append(b)});
      stage.innerHTML=slideHTML(deck.slides[cur],true);
      $("[data-trans]",win.body).value=deck.slides[cur].transition||"none";
      $("[data-layoutname]",win.body).textContent="Atual: "+presLayoutById(deck.slides[cur].layout).name;
      $("[data-status]",win.body).textContent=
        `Tema ${deck.theme} · Slide ${cur+1} de ${deck.slides.length} · layout ${presLayoutById(deck.slides[cur].layout).name}${dirty?" · alterações não salvas":""}`;
      $("[data-path]",win.body).textContent=currentPath?"Arquivo: "+currentPath.join("/"):"Ainda não salvo nos Files";
      $$("[data-f]",stage).forEach(n=>n.oninput=()=>{deck.slides[cur][n.dataset.f]=n.innerText;dirty=true;
        $("[data-status]",win.body).textContent="Alterações não salvas · slide "+(cur+1)+" de "+deck.slides.length});
      $$("[data-el]",stage).forEach(n=>{
        const idx=+n.dataset.el,e=deck.slides[cur].elements[idx];
        n.addEventListener("mousedown",ev=>{selEl=idx;
          $$("[data-el]",stage).forEach(x=>x.classList.toggle("sel-el",+x.dataset.el===idx));
          if(e.type==="text"&&ev.detail===2)return;
          const sx=ev.clientX,sy=ev.clientY,ox=e.x,oy=e.y,rect=stage.querySelector(".slide").getBoundingClientRect();
          const move=m=>{e.x=Math.max(0,Math.min(94,ox+(m.clientX-sx)/rect.width*100));
            e.y=Math.max(0,Math.min(90,oy+(m.clientY-sy)/rect.height*100));
            n.style.left=e.x+"%";n.style.top=e.y+"%";dirty=true};
          const up=()=>{removeEventListener("mousemove",move);removeEventListener("mouseup",up)};
          addEventListener("mousemove",move);addEventListener("mouseup",up)});
        if(e.type==="text")n.oninput=()=>{e.text=n.innerText;dirty=true};
      });
    }
    function addSlides(layout,count){
      const made=[];
      for(let i=0;i<count;i++)made.push(makePresSlide(layout.id,
        count>1?layout.name+" "+(i+1):undefined));
      deck.slides.splice(cur+1,0,...made);cur+=1;selEl=null;dirty=true;render();
      toast(count===1?"Slide adicionado no layout "+layout.name+".":count+" slides adicionados.");
    }
    function saveToFiles(){
      const folders=FS.children.filter(c=>c.type==="folder"&&c.name!=="Trash").map(c=>c.name);
      const defFolder=currentPath?currentPath[0]:"Documents";
      const defName=(currentPath?currentPath[currentPath.length-1].replace(/\.pres$/i,""):deck.title)||"Apresentação";
      modal("Salvar apresentação nos Files",
        `<label>Nome do arquivo</label><input type="text" data-name value="${esc(defName)}">
         <label>Pasta</label><select data-folder>${folders.map(f=>
           `<option ${f===defFolder?"selected":""}>${esc(f)}</option>`).join("")}</select>
         <p class="muted small">Grava como .pres no sistema de arquivos virtual. Depois é só abrir pelo Files ou por “Abrir dos Files”.</p>`,
        ov=>{
          const name=($("[data-name]",ov).value.trim()||"Apresentação").replace(/\.pres$/i,"")+".pres";
          const folderName=$("[data-folder]",ov).value;
          const dir=nodeAt([folderName]);if(!dir)return false;
          const payload=JSON.stringify(deck,null,2);
          const ex=dir.children.find(c=>c.name===name&&c.type==="file");
          if(ex){ex.content=payload;ex.modified=Date.now()}
          else dir.children.push(file(name,payload));
          saveFS();currentPath=[folderName,name];dirty=false;addRecent(currentPath);
          logEvent("arquivo","Presentation salvou "+currentPath.join("/"));
          render();toast("Apresentação salva em "+currentPath.join("/")+".");
        },"Salvar nos Files");
    }
    function saveSlidePNG(){
      try{
        const data=slideToPNGDataURL(deck.slides[cur],deck.theme);
        const name=(deck.title||"apresentacao").replace(/[^\wÀ-ÿ -]/g,"").trim().replace(/\s+/g,"-")+
          "-slide-"+(cur+1)+".png";
        const dir=nodeAt(["Pictures"])||nodeAt(["Documents"]);
        const real=uniqueName(dir,name);
        dir.children.push(file(real,data));saveFS();
        logEvent("arquivo","Presentation salvou PNG do slide "+(cur+1)+" em Pictures/"+real);
        toast("Slide "+(cur+1)+" salvo como imagem em Pictures/"+real+". Abra no Photos.");
      }catch(e){toast("Não foi possível gerar o PNG: "+e.message)}
    }
    function present(){
      let i=cur;const ov=el("div","presenting");document.body.append(ov);
      const hint=el("div","present-hint");document.body.append(hint);
      const show=()=>{ov.innerHTML=slideHTML(deck.slides[i],false);
        const anim={fade:"fadeIn .45s",slide:"slideIn .45s",zoom:"zoomIn .45s"}[deck.slides[i].transition];
        if(anim)ov.firstChild.style.animation=anim;
        hint.textContent=`${i+1}/${deck.slides.length} — clique avança, ←/→ navega, Esc sai`};
      const end=()=>{ov.remove();hint.remove();removeEventListener("keydown",key);
        if(document.fullscreenElement)document.exitFullscreen()};
      const key=e=>{if(e.key==="Escape")end();
        if(e.key==="ArrowRight"||e.key===" "){i=Math.min(deck.slides.length-1,i+1);show()}
        if(e.key==="ArrowLeft"){i=Math.max(0,i-1);show()}};
      ov.onclick=()=>{if(i<deck.slides.length-1){i++;show()}else end()};
      ov.oncontextmenu=e=>{e.preventDefault();i=Math.max(0,i-1);show()};
      addEventListener("keydown",key);show();
      if(ov.requestFullscreen)ov.requestFullscreen().catch(()=>{});
    }
    win.body.addEventListener("click",e=>{
      const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
      if(a==="add")layoutGallery(layout=>addSlides(layout,1),"Adicionar slide — escolha o layout");
      if(a==="add3")layoutGallery(layout=>addSlides(layout,3),"Adicionar 3 slides — escolha o layout");
      if(a==="add5")layoutGallery(layout=>addSlides(layout,5),"Adicionar 5 slides — escolha o layout");
      if(a==="layouts"||a==="applylayout")layoutGallery(layout=>{
        deck.slides[cur]=applyPresLayout(deck.slides[cur],layout.id);
        selEl=null;dirty=true;render();toast("Layout aplicado: "+layout.name+".");
      },"Aplicar layout ao slide "+(cur+1));
      if(a==="dup"){deck.slides.splice(cur+1,0,structuredClone(deck.slides[cur]));cur++;dirty=true;render()}
      if(a==="up"&&cur>0){[deck.slides[cur-1],deck.slides[cur]]=[deck.slides[cur],deck.slides[cur-1]];cur--;dirty=true;render()}
      if(a==="down"&&cur<deck.slides.length-1){[deck.slides[cur+1],deck.slides[cur]]=[deck.slides[cur],deck.slides[cur+1]];cur++;dirty=true;render()}
      if(a==="del"&&deck.slides.length>1){deck.slides.splice(cur,1);cur=Math.max(0,cur-1);dirty=true;render()}
      else if(a==="del")toast("A apresentação precisa de pelo menos 1 slide.");
      if(a==="textbox"){deck.slides[cur].elements.push({type:"text",text:"Novo texto",x:12,y:55,size:28,color:"#0e7c86",font:"system-ui",bold:false});dirty=true;render()}
      if(a==="shape"){deck.slides[cur].elements.push({type:"shape",shape:Math.random()>.5?"oval":"rect",x:65,y:55,w:14,h:18,color:"#0e7c86"});dirty=true;render()}
      if(a==="delel"&&selEl!=null){deck.slides[cur].elements.splice(selEl,1);selEl=null;dirty=true;render()}
      if(a==="bold"&&selEl!=null){const e2=deck.slides[cur].elements[selEl];if(e2.type==="text")e2.bold=!e2.bold;dirty=true;render()}
      if(a==="play")present();
      if(a==="savefiles")saveToFiles();
      if(a==="savepng")saveSlidePNG();
      if(a==="html"){download(deck.title+".html",deckToHTML(deck),"text/html");
        logEvent("arquivo","Presentation exportou HTML: "+deck.title)}
      if(a==="json")download(deck.title+".json",JSON.stringify(deck,null,2),"application/json");
      if(a==="print"){const w=window.open("","_blank");if(!w)return toast("Permita pop-ups para imprimir.");
        w.document.write(deckToHTML(deck));w.document.close();w.focus();w.print()}
    });
    $("[data-title]",win.body).oninput=e=>{deck.title=e.target.value;dirty=true;win.setTitle("Presentation — "+deck.title)};
    $("[data-trans]",win.body).onchange=e=>{deck.slides[cur].transition=e.target.value;dirty=true};
    const applyStyle=()=>{if(selEl==null)return;const e2=deck.slides[cur].elements[selEl];if(e2.type!=="text")return;
      e2.font=$("[data-font]",win.body).value;e2.size=+$("[data-fsize]",win.body).value;
      e2.color=$("[data-fcolor]",win.body).value;dirty=true;render()};
    ["[data-font]","[data-fsize]","[data-fcolor]"].forEach(s=>$(s,win.body).onchange=applyStyle);
    render();
  }
  if(openPath&&Array.isArray(openPath)){const n=nodeAt(openPath);
    if(n){try{deck=normalizeDeck(JSON.parse(n.content));currentPath=openPath}
      catch(e){deck=blankDeck();toast("Arquivo .pres inválido; abri uma apresentação em branco.")}
      editor();return}}
  start();
}


/* ---------- Terminal (motor compartilhado) ---------- */
function buildTerminal(win){
  win.body.innerHTML=`<div class="app-col"><div class="toolbar"><strong>Terminal</strong><span class="muted small">mesmo motor do painel do Code · ↑/↓ histórico · Tab completa</span></div>
    <div data-term style="flex:1;display:flex;flex-direction:column;min-height:0"></div></div>`;
  createTerminal($("[data-term]",win.body));
}

/* ---------- Code ---------- */
/* ---------- App Builder ---------- */
const BUILDER_TEMPLATES=[
 {name:"Relógio",desc:"Relógio digital ao vivo",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;background:#0f172a;color:#fff;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><div id="h" style="font-size:64px;font-weight:800"></div><div id="d"></div></div><script>setInterval(()=>{const n=new Date();h.textContent=n.toLocaleTimeString('pt-BR');d.textContent=n.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})},500)<\/script></body></html>`},
 {name:"Pomodoro",desc:"Foco de 25 minutos",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding:40px;background:#fff7ed"><h1>Pomodoro</h1><div id="t" style="font-size:72px;font-weight:800">25:00</div><button onclick="ini()">Iniciar</button> <button onclick="location.reload()">Reiniciar</button><script>let s=1500,id;function ini(){clearInterval(id);id=setInterval(()=>{s--;t.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(s<=0){clearInterval(id);alert('Tempo esgotado!')}},1000)}<\/script></body></html>`},
 {name:"Notas rápidas",desc:"Bloco que salva no navegador",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:24px;background:#fefce8"><h1>Notas rápidas</h1><textarea id="n" style="width:100%;height:60vh;font-size:18px" placeholder="Escreva…"></textarea><script>n.value=localStorage.getItem('nota')||'';n.oninput=()=>localStorage.setItem('nota',n.value)<\/script></body></html>`},
 {name:"Gorjeta",desc:"Calculadora de gorjeta",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:32px"><h1>Gorjeta</h1><label>Conta (R$) <input id="v" type="number" value="100"></label><br><br><label>Porcentagem <input id="p" type="number" value="10">%</label><h2 id="r"></h2><script>function c(){r.textContent='Total: R$ '+(v.value*(1+p.value/100)).toFixed(2)}v.oninput=p.oninput=c;c()<\/script></body></html>`},
 {name:"Lista de tarefas",desc:"Adicione e conclua itens",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:28px"><h1>Tarefas</h1><input id="i" placeholder="Nova tarefa"><button onclick="add()">Adicionar</button><ul id="l"></ul><script>function add(){if(!i.value)return;const li=document.createElement('li');li.textContent=i.value;li.onclick=()=>li.style.textDecoration='line-through';l.append(li);i.value=''}<\/script></body></html>`},
 {name:"Adivinhe o número",desc:"Jogo de 1 a 100",html:`<!DOCTYPE html><html><body style="font-family:sans-serif;padding:32px;text-align:center"><h1>Adivinhe o número</h1><p>Entre 1 e 100</p><input id="g" type="number"><button onclick="chutar()">Chutar</button><p id="m"></p><script>const alvo=1+Math.floor(Math.random()*100);let n=0;function chutar(){n++;m.textContent=g.value==alvo?'Acertou em '+n+' tentativas!':g.value<alvo?'Maior…':'Menor…'}<\/script></body></html>`},
];
/* ---------- Data (planilha) — fase 2 ---------- */
/*DATA-ENGINE-START*/
function colName(c){let n="";c++;while(c>0){const m=(c-1)%26;n=String.fromCharCode(65+m)+n;c=Math.floor((c-1)/26)}return n}
function colIndex(name){let n=0;for(const ch of name)n=n*26+(ch.charCodeAt(0)-64);return n-1}
function cellRef(r,c){return colName(c)+(r+1)}
function parseRef(ref){const m=/^\$?([A-Z]+)\$?(\d+)$/.exec(ref);return m?{c:colIndex(m[1]),r:+m[2]-1}:null}
function sheetCell(sheet,r,c){return sheet.cells[cellRef(r,c)]||null}
function rawCell(sheet,r,c){const cell=sheetCell(sheet,r,c);return cell?cell.v:""}
function evalCell(sheet,r,c,seen){
  const raw=String(rawCell(sheet,r,c)??"").trim();
  if(raw==="")return "";
  if(!raw.startsWith("=")){const n=Number(raw.replace(",","."));return raw!==""&&!isNaN(n)&&/^-?\d+([.,]\d+)?$/.test(raw)?n:raw}
  seen=seen||new Set();const key=cellRef(r,c);
  if(seen.has(key))throw new Error("referência circular");
  seen.add(key);
  try{return evalFormula(sheet,raw.slice(1),seen)}finally{seen.delete(key)}
}
function evalFormula(sheet,expr,seen){
  let i=0;let s="";{let q=false;for(const ch of String(expr)){if(ch==='"')q=!q;s+=q?ch:(ch===";"?",":ch.toUpperCase())}}
  function peek(){return s[i]} function skip(){while(s[i]===" ")i++}
  function parseAdd(){let v=parseTerm();for(;;){skip();if(peek()==="+"){i++;v=num(v)+num(parseTerm())}else if(peek()==="-"){i++;v=num(v)-num(parseTerm())}else return v}}
  function parseExpr(){const v=parseAdd();skip();const cmp=/^(>=|<=|<>|>|<|=)/.exec(s.slice(i));
    if(!cmp||typeof v==="boolean")return v;i+=cmp[0].length;const other=parseAdd();
    const a=num(v),b=num(other);
    return cmp[0]===">"?a>b:cmp[0]==="<"?a<b:cmp[0]===">="?a>=b:cmp[0]==="<="?a<=b:cmp[0]==="<>"?a!==b:a===b}
  function parseTerm(){let v=parseFactor();for(;;){skip();if(peek()==="*"){i++;v=num(v)*num(parseFactor())}else if(peek()==="/"){i++;const d=num(parseFactor());if(d===0)throw new Error("divisão por zero");v=num(v)/d}else return v}}
  function parseFactor(){let v=parseUnary();skip();if(peek()==="^"){i++;v=Math.pow(num(v),num(parseFactor()))}return v}
  function parseUnary(){skip();if(peek()==="-"){i++;return -num(parseUnary())}if(peek()==="+"){i++;return num(parseUnary())}return parseAtom()}
  function num(v){if(typeof v==="number")return v;if(v===""||v==null)return 0;const n=Number(String(v).replace(",","."));if(isNaN(n))throw new Error("não é número: "+v);return n}
  function rangeValues(a,b){const out=[];for(let r=Math.min(a.r,b.r);r<=Math.max(a.r,b.r);r++)for(let c=Math.min(a.c,b.c);c<=Math.max(a.c,b.c);c++){try{out.push(evalCell(sheet,r,c,seen))}catch(e){out.push("")}}return out}
  function parseAtom(){
    skip();
    if(peek()==="("){i++;const v=parseExpr();skip();if(peek()!==")")throw new Error("falta )");i++;return v}
    if(peek()==='"'){i++;let out="";while(i<s.length&&s[i]!=='"')out+=s[i++];if(peek()!=='"')throw new Error("aspas");i++;return out}
    const rest=s.slice(i);
    let m=/^\d+([.,]\d+)?/.exec(rest);
    if(m&&!/^[A-Z]/.test(rest.slice(m[0].length))){i+=m[0].length;return Number(m[0].replace(",","."))}
    m=/^([A-ZÀ-Ú]+)\s*\(/.exec(rest);
    if(m){
      const fn=m[1];i+=m[0].length;const args=[];
      skip();if(peek()!==")"){for(;;){
        skip();const save=i;const rm=/^\$?[A-Z]+\$?\d+/.exec(s.slice(i));
        if(rm){const a=parseRef(rm[0]);const j=i+rm[0].length;
          if(s[j]===":"){const rm2=/^\$?[A-Z]+\$?\d+/.exec(s.slice(j+1));
            if(rm2){i=j+1+rm2[0].length;args.push({range:rangeValues(a,parseRef(rm2[0]))});}
            else throw new Error("intervalo inválido");}
          else{i=save;args.push(parseExpr())}}
        else args.push(parseExpr());
        skip();if(peek()===","){i++;continue}break}}
      skip();if(peek()!==")")throw new Error("falta ) em "+fn);i++;
      const flat=[];args.forEach(a=>{if(a&&a.range)flat.push(...a.range);else flat.push(a)});
      const nums=flat.filter(v=>typeof v==="number"||(v!==""&&!isNaN(Number(v)))).map(Number);
      if(fn==="SUM"||fn==="SOMA")return nums.reduce((a,b)=>a+b,0);
      if(fn==="AVERAGE"||fn==="MEDIA"||fn==="MÉDIA"){if(!nums.length)throw new Error("média vazia");return nums.reduce((a,b)=>a+b,0)/nums.length}
      if(fn==="COUNT"||fn==="CONT"||fn==="CONTAR")return nums.length;
      if(fn==="MAX"||fn==="MAXIMO"||fn==="MÁXIMO")return nums.length?Math.max(...nums):0;
      if(fn==="MIN"||fn==="MINIMO"||fn==="MÍNIMO")return nums.length?Math.min(...nums):0;
      if(fn==="IF"||fn==="SE"){
        // condição simples já avaliada como número/booleano, ou comparação tratada abaixo
        return args[0]?args[1]:(args[2]??"");
      }
      if(fn==="ABS")return Math.abs(num(flat[0]));
      if(fn==="ROUND"||fn==="ARRED")return Math.round(num(flat[0])*Math.pow(10,flat[1]||0))/Math.pow(10,flat[1]||0);
      throw new Error("função desconhecida "+fn);
    }
    m=/^\$?[A-Z]+\$?\d+/.exec(rest);
    if(m){i+=m[0].length;const ref=parseRef(m[0]);
      // comparação simples para SE(A1>10;"sim";"não") e expressões A1>10
      skip();const cmp=/^(>=|<=|<>|>|<|=)/.exec(s.slice(i));
      const val=evalCell(sheet,ref.r,ref.c,seen);
      if(cmp){i+=cmp[0].length;const other=parseExpr();const a=num(val),b=num(other);
        return cmp[0]===">"?a>b:cmp[0]==="<"?a<b:cmp[0]===">="?a>=b:cmp[0]==="<="?a<=b:cmp[0]==="<>"?a!==b:a===b}
      return val}
    // comparação com número à esquerda: 10>A1
    throw new Error("expressão inválida perto de: "+rest.slice(0,12));
  }
  // Suporte a comparação no topo e dentro de SE via reescrita simples não é necessário:
  // parseExpr -> parseAtom trata referência comparada; número comparado é tratado aqui:
  const result=parseExpr();skip();
  const cmp=/^(>=|<=|<>|>|<|=)/.exec(s.slice(i));
  if(cmp){i+=cmp[0].length;const other=parseExpr();skip();
    if(i<s.length)throw new Error("sobrou: "+s.slice(i));
    const a=typeof result==="number"?result:Number(result),b=typeof other==="number"?other:Number(other);
    return cmp[0]===">"?a>b:cmp[0]==="<"?a<b:cmp[0]===">="?a>=b:cmp[0]==="<="?a<=b:cmp[0]==="<>"?a!==b:a===b}
  if(i<s.length)throw new Error("sobrou: "+s.slice(i));
  return result;
}
function displayCell(sheet,r,c){
  const cell=sheetCell(sheet,r,c);if(!cell||cell.v==="")return "";
  let v;try{v=evalCell(sheet,r,c)}catch(e){return "#ERRO"}
  if(typeof v==="boolean")return v?"VERDADEIRO":"FALSO";
  if(typeof v!=="number")return String(v);
  const fmt=(cell.fmt||{}).num||"geral";
  if(fmt==="moeda")return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  if(fmt==="percentual")return (v*100).toLocaleString("pt-BR",{maximumFractionDigits:2})+"%";
  return Number.isInteger(v)?String(v):String(Math.round(v*1e10)/1e10).replace(".",",");
}
function parseCSV(text){
  const first=text.split(/\r?\n/)[0]||"";const delim=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?";":",";
  const rows=[];let row=[],cur="",q=false;
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;
    else if(ch===delim){row.push(cur);cur=""}
    else if(ch==="\n"){row.push(cur.replace(/\r$/,""));rows.push(row);row=[];cur=""}
    else cur+=ch}
  if(cur!==""||row.length){row.push(cur.replace(/\r$/,""));rows.push(row)}
  return rows;
}
function toCSV(sheet,rows,cols){
  const escCsv=v=>/[",;\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':String(v);
  const out=[];
  for(let r=0;r<rows;r++){const line=[];let any=false;
    for(let c=0;c<cols;c++){const v=displayCell(sheet,r,c);if(v!=="")any=true;line.push(escCsv(v))}
    if(any||r<rows-1)out.push(line.join(";"))}
  while(out.length&&out[out.length-1].replace(/;/g,"")==="")out.pop();
  return out.join("\n");
}
/*DATA-ENGINE-END*/

function buildData(win,openPath){
  const ROWS=50,COLS=26;
  let book=null,curPath=openPath||null,dirty=false,sel={r:0,c:0},anchor={r:0,c:0},editing=null,zoom=100;
  let freeze={rows:0,cols:0},showGrid=true,showHead=true,undoStack=[],redoStack=[];
  win.onCloseCheck=()=>dirty;
  const blankSheet=name=>({name,cells:{},colWidths:{},merges:[]});
  const blankBook=()=>({title:"Planilha sem título",sheets:[Object.assign(blankSheet("Planilha1"),{cells:{
    A1:{v:"Produto",fmt:{b:true,bg:"#d9f2e3"}},B1:{v:"Quantidade",fmt:{b:true,bg:"#d9f2e3"}},C1:{v:"Preço",fmt:{b:true,bg:"#d9f2e3"}},D1:{v:"Total",fmt:{b:true,bg:"#d9f2e3"}},
    A2:{v:"Item A"},B2:{v:"2"},C2:{v:"10"},D2:{v:"=B2*C2"},
    A3:{v:"Item B"},B3:{v:"3"},C3:{v:"5"},D3:{v:"=B3*C3"},
    A4:{v:"Total geral",fmt:{b:true}},D4:{v:"=SOMA(D2:D3)",fmt:{b:true,num:"moeda"}}}})],active:0});
  const sheet=()=>book.sheets[book.active];
  function snapshot(){undoStack.push(JSON.stringify(book));if(undoStack.length>60)undoStack.shift();redoStack=[]}
  function mark(){dirty=true;updateStatus()}
  function start(){
    win.body.innerHTML=`<div class="start-screen"><h2>Data</h2><p class="muted">Planilhas com fórmulas, salvas no seu sistema de arquivos virtual.</p>
      <div class="cards">
      <button class="start-card" data-s="blank"><span class="g">▦</span><strong>Planilha em branco</strong></button>
      <button class="start-card" data-s="open"><span class="g">▣</span><strong>Abrir salva</strong><span class="muted small">.data ou .csv do Files</span></button>
      <label class="start-card"><span class="g">⇪</span><strong>Importar .csv</strong><input type="file" accept=".csv,.txt" hidden data-import></label>
      </div><div data-recents style="max-width:520px;margin:22px auto;text-align:left"></div></div>`;
    $("[data-s=blank]",win.body).onclick=()=>{book=blankBook();curPath=null;editor()};
    $("[data-s=open]",win.body).onclick=openDialog;
    $("[data-import]",win.body).onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{loadCSV(t,f.name.replace(/\.csv$/i,""));editor()})};
    const rec=recents.filter(r=>/\.(data|csv)$/i.test(r));
    const box=$("[data-recents]",win.body);
    if(rec.length){box.innerHTML="<h4>Recentes</h4>";rec.forEach(r=>{const b=el("button","side-item","▦ "+esc(r));
      b.onclick=()=>{openPath=r;if(loadFromPath(r.split("/")))editor()};box.append(b)})}
  }
  function loadCSV(text,title){
    const rows=parseCSV(text);const sh=blankSheet("Planilha1");
    rows.slice(0,ROWS).forEach((row,r)=>row.slice(0,COLS).forEach((v,c)=>{if(v!=="")sh.cells[cellRef(r,c)]={v}}));
    book={title:title||"Planilha importada",sheets:[sh],active:0};dirty=true;
  }
  function loadFromPath(path){
    const n=nodeAt(path);if(!n){toast("Arquivo não encontrado.");return false}
    curPath=path;
    if(/\.csv$/i.test(n.name)){loadCSV(n.content||"",n.name.replace(/\.csv$/i,""));dirty=false;return true}
    try{book=JSON.parse(n.content);if(!book.sheets)throw 0}catch(e){book=blankBook();book.title=n.name.replace(/\.[^.]+$/,"")}
    dirty=false;addRecent(path);return true;
  }
  function openDialog(){
    const files=allFiles().filter(f=>/\.(data|csv)$/i.test(f.node.name));
    modal("Abrir planilha",files.length?files.map((f,i)=>`<button class="side-item" data-f="${i}">▦ ${esc(f.path.join("/"))}</button>`).join(""):'<p class="muted">Nenhuma planilha salva ainda. Salve uma com o botão Salvar.</p>',null);
    $$("[data-f]").forEach(b=>b.onclick=()=>{$("#modal-root").innerHTML="";if(loadFromPath(files[+b.dataset.f].path))editor()});
  }
  function editor(){
    win.setTitle("Data — "+book.title);
    win.body.innerHTML=`<div class="app-col">
      <div class="toolbar"><strong data-title>${esc(book.title)}</strong>
      <button class="btn small" data-a="new">Novo</button><button class="btn small" data-a="open">Abrir</button>
      <button class="btn small" data-a="save">Salvar</button><button class="btn small" data-a="savecsv">Salvar CSV</button>
      <label class="btn small">Importar CSV<input type="file" accept=".csv,.txt" hidden data-import></label>
      <button class="btn small" data-a="dlcsv">Baixar CSV</button><button class="btn small" data-a="print">Imprimir</button>
      <button class="btn small" data-a="undo">↩ Desfazer</button><button class="btn small" data-a="redo">↪ Refazer</button></div>
      <div class="ribbon-tabs">${["Home","Insert","Data","View"].map((t,i)=>`<button data-tab="${t}" class="${i?"":"sel"}">${t}</button>`).join("")}</div>
      <div class="ribbon" data-ribbon></div>
      <div class="formula-bar"><span data-cellref>A1</span><span class="fx">fx</span><input type="text" data-formula placeholder="Valor ou fórmula, ex.: =SOMA(A1:A10)"></div>
      <div class="sheet-wrap" tabindex="0"><table class="sheet"></table></div>
      <div class="sheet-tabs"></div>
      <div class="statusbar"><span data-status></span><span class="spacer"></span>
      <span>Zoom <button data-z="-">−</button> <span data-zoom>100%</span> <button data-z="+">+</button></span></div></div>`;
    const table=$(".sheet",win.body),wrap=$(".sheet-wrap",win.body),ribbon=$("[data-ribbon]",win.body);
    const ribbons={
      Home:`<button data-fmt="b"><b>B</b></button><button data-fmt="i"><i>I</i></button><button data-fmt="u"><u>U</u></button>
        <label>Texto <input type="color" data-color value="#17202b"></label>
        <label>Fundo <input type="color" data-bg value="#fff3a3"></label>
        <button data-align="left">⇤</button><button data-align="center">↔</button><button data-align="right">⇥</button>
        <label>Número <select data-num><option value="geral">Geral</option><option value="moeda">Moeda</option><option value="percentual">Percentual</option></select></label>
        <button data-a2="border">Bordas</button><button data-a2="merge">Mesclar</button><button data-a2="unmerge">Desmesclar</button>
        <button data-a2="clearfmt">Limpar formatação</button>`,
      Insert:`<button data-a2="insrow">Inserir linha</button><button data-a2="delrow">Excluir linha</button>
        <button data-a2="inscol">Inserir coluna</button><button data-a2="delcol">Excluir coluna</button>
        <button data-a2="autosum">Σ AutoSum</button><button data-a2="chart">Gráfico de barras</button>`,
      Data:`<button data-a2="sortaz">Ordenar A→Z</button><button data-a2="sortza">Ordenar Z→A</button>
        <button data-a2="find">Localizar e substituir</button><button data-a2="dlcsv">Baixar CSV</button>
        <button data-a2="print">Imprimir</button>`,
      View:`<button data-a2="freeze">Congelar até a célula atual</button><button data-a2="unfreeze">Descongelar</button>
        <label class="row"><input type="checkbox" data-grid ${showGrid?"checked":""}> Linhas de grade</label>
        <label class="row"><input type="checkbox" data-head ${showHead?"checked":""}> Cabeçalhos</label>
        <span class="muted small">Setas movem, Enter/Tab confirmam, digitar edita, Delete apaga.</span>`,
    };
    function showTab(t){ribbon.innerHTML=ribbons[t];wireRibbon()}
    function range(){return{r1:Math.min(anchor.r,sel.r),r2:Math.max(anchor.r,sel.r),c1:Math.min(anchor.c,sel.c),c2:Math.max(anchor.c,sel.c)}}
    function eachInRange(fn){const g=range();for(let r=g.r1;r<=g.r2;r++)for(let c=g.c1;c<=g.c2;c++)fn(r,c)}
    function ensureCell(r,c){const k=cellRef(r,c);if(!sheet().cells[k])sheet().cells[k]={v:""};return sheet().cells[k]}
    function setCell(r,c,v){snapshot();const cell=ensureCell(r,c);cell.v=v;if(v===""&&!cell.fmt)delete sheet().cells[cellRef(r,c)];mark();render()}
    function render(){
      const sh=sheet();table.innerHTML="";table.style.fontSize=(13*zoom/100)+"px";
      table.classList.toggle("nogrid",!showGrid);
      const colW=c=>sh.colWidths[colName(c)]||92;
      if(showHead){const tr=el("tr","sheet-head");tr.append(el("th","corner",""));
        for(let c=0;c<COLS;c++){const th=el("th","",colName(c));th.style.width=colW(c)+"px";th.dataset.col=c;
          const handle=el("span","col-resize");th.append(handle);
          handle.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();const sx=e.clientX,ow=colW(c);
            const mv=ev=>{sh.colWidths[colName(c)]=Math.max(36,ow+ev.clientX-sx);th.style.width=sh.colWidths[colName(c)]+"px"};
            const up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up);mark();render()};
            addEventListener("pointermove",mv);addEventListener("pointerup",up)});
          handle.addEventListener("dblclick",e=>{e.stopPropagation();let max=52;
            for(let r=0;r<ROWS;r++)max=Math.max(max,displayCell(sh,r,c).length*8+16);
            sh.colWidths[colName(c)]=Math.min(320,max);mark();render()});
          tr.append(th)}
        table.append(tr)}
      const mergedCover=new Set(),mergeStart={};
      (sh.merges||[]).forEach(m=>{mergeStart[cellRef(m.r1,m.c1)]=m;
        for(let r=m.r1;r<=m.r2;r++)for(let c=m.c1;c<=m.c2;c++)if(r!==m.r1||c!==m.c1)mergedCover.add(cellRef(r,c))});
      const g=range();
      for(let r=0;r<ROWS;r++){
        const tr=el("tr");
        if(showHead){const th=el("th","row-head",String(r+1));tr.append(th)}
        for(let c=0;c<COLS;c++){
          if(mergedCover.has(cellRef(r,c)))continue;
          const cell=sheetCell(sh,r,c),fmt=(cell&&cell.fmt)||{};
          const td=el("td","sheet-cell");td.dataset.r=r;td.dataset.c=c;
          td.style.width=colW(c)+"px";td.style.minWidth=colW(c)+"px";td.style.maxWidth=colW(c)+"px";
          if(fmt.b)td.style.fontWeight="700";if(fmt.i)td.style.fontStyle="italic";
          if(fmt.u)td.style.textDecoration="underline";if(fmt.color)td.style.color=fmt.color;
          if(fmt.bg)td.style.background=fmt.bg;if(fmt.align)td.style.textAlign=fmt.align;
          if(fmt.border)td.style.boxShadow="inset 0 0 0 1px rgba(90,110,130,.65)";
          const m=mergeStart[cellRef(r,c)];if(m){td.colSpan=m.c2-m.c1+1;td.rowSpan=m.r2-m.r1+1;td.style.maxWidth="none"}
          if(r>=g.r1&&r<=g.r2&&c>=g.c1&&c<=g.c2)td.classList.add("in-range");
          if(r===sel.r&&c===sel.c)td.classList.add("sel-cell");
          if(r<freeze.rows){td.classList.add("frozen-row");td.style.top=((showHead?25:0)+r*25)+"px"}
          if(c<freeze.cols){td.classList.add("frozen-col");let left=showHead?46:0;for(let k=0;k<c;k++)left+=colW(k);td.style.left=left+"px"}
          if(editing&&editing.r===r&&editing.c===c){
            const inp=el("input","cell-editor");inp.value=editing.value;td.append(inp);
            setTimeout(()=>{inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length)},0);
            inp.addEventListener("keydown",e=>{
              if(e.key==="Enter"){e.preventDefault();commitEdit();move(1,0)}
              else if(e.key==="Tab"){e.preventDefault();commitEdit();move(0,e.shiftKey?-1:1)}
              else if(e.key==="Escape"){editing=null;render();wrap.focus()}
              e.stopPropagation()});
            inp.addEventListener("blur",()=>{if(editing)commitEdit()});
          }else td.textContent=displayCell(sh,r,c);
          td.addEventListener("mousedown",e=>{if(editing)commitEdit();
            sel={r,c};if(!e.shiftKey)anchor={r,c};render();wrap.focus()});
          td.addEventListener("mousemove",e=>{if(e.buttons===1&&!editing){sel={r,c};render()}});
          td.addEventListener("dblclick",()=>startEdit(r,c));
          tr.append(td);
        }
        table.append(tr);
      }
      $("[data-cellref]",win.body).textContent=cellRef(sel.r,sel.c);
      const f=$("[data-formula]",win.body);
      if(document.activeElement!==f)f.value=rawCell(sh,sel.r,sel.c);
      renderTabs();updateStatus();
    }
    function renderTabs(){
      const box=$(".sheet-tabs",win.body);box.innerHTML="";
      book.sheets.forEach((sh,i)=>{const b=el("button","sheet-tab"+(i===book.active?" sel":""),esc(sh.name));
        b.onclick=()=>{book.active=i;sel={r:0,c:0};anchor={r:0,c:0};render()};
        b.ondblclick=()=>modal("Renomear planilha",`<label>Nome</label><input type="text" value="${esc(sh.name)}">`,ov=>{
          const v=$("input",ov).value.trim();if(!v)return false;snapshot();sh.name=v;mark();render()});
        b.oncontextmenu=e=>{e.preventDefault();contextMenu(e.clientX,e.clientY,[
          {label:"Renomear",fn:()=>b.ondblclick()},
          {label:"Excluir planilha",fn:()=>{if(book.sheets.length<2)return toast("A pasta de trabalho precisa de pelo menos uma planilha.");
            snapshot();book.sheets.splice(i,1);book.active=Math.max(0,book.active-1);mark();render()}}])};
        box.append(b)});
      const add=el("button","sheet-tab","+");add.title="Nova planilha";
      add.onclick=()=>{snapshot();book.sheets.push(blankSheet("Planilha"+(book.sheets.length+1)));
        book.active=book.sheets.length-1;mark();render()};
      box.append(add);
    }
    function updateStatus(){
      if(!book)return;const sh=sheet();let nums=[];
      eachInRange((r,c)=>{try{const v=evalCell(sh,r,c);if(typeof v==="number")nums.push(v)}catch(e){}});
      const sum=nums.reduce((a,b)=>a+b,0);
      const st=$("[data-status]",win.body);if(st)st.textContent=
        `${cellRef(sel.r,sel.c)} · ${nums.length} número(s) · Soma ${sum.toLocaleString("pt-BR")} · Média ${nums.length?(sum/nums.length).toLocaleString("pt-BR",{maximumFractionDigits:2}):"—"}${dirty?" · não salvo":" · salvo"}`;
    }
    function move(dr,dc){sel={r:Math.max(0,Math.min(ROWS-1,sel.r+dr)),c:Math.max(0,Math.min(COLS-1,sel.c+dc))};anchor={...sel};render()}
    function startEdit(r,c,initial){editing={r,c,value:initial!=null?initial:String(rawCell(sheet(),r,c)??"")};render()}
    function commitEdit(){if(!editing)return;const e=editing;editing=null;setCell(e.r,e.c,e.value)}
    wrap.addEventListener("keydown",e=>{
      if(editing)return;
      if(e.key==="ArrowDown"){e.preventDefault();move(1,0)}
      else if(e.key==="ArrowUp"){e.preventDefault();move(-1,0)}
      else if(e.key==="ArrowRight"){e.preventDefault();move(0,1)}
      else if(e.key==="ArrowLeft"){e.preventDefault();move(0,-1)}
      else if(e.key==="Enter"){e.preventDefault();startEdit(sel.r,sel.c)}
      else if(e.key==="Tab"){e.preventDefault();move(0,e.shiftKey?-1:1)}
      else if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();snapshot();
        eachInRange((r,c)=>{const cell=sheetCell(sheet(),r,c);if(cell){cell.v="";if(!cell.fmt)delete sheet().cells[cellRef(r,c)]}});
        mark();render()}
      else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){e.preventDefault();startEdit(sel.r,sel.c,e.key)}
    });
    const formula=$("[data-formula]",win.body);
    formula.addEventListener("keydown",e=>{if(e.key==="Enter"){setCell(sel.r,sel.c,formula.value);move(1,0);wrap.focus()}});
    function applyFmt(patch){snapshot();eachInRange((r,c)=>{const cell=ensureCell(r,c);cell.fmt=Object.assign({},cell.fmt,patch)});mark();render()}
    function shiftCells(dr,dc,atR,atC,insert){
      const sh=sheet(),next={};
      Object.entries(sh.cells).forEach(([k,cell])=>{const ref=parseRef(k);let{r,c}=ref;
        if(insert){if(dr&&r>=atR)r+=dr;if(dc&&c>=atC)c+=dc}
        else{if(dr&&r===atR)return;if(dc&&c===atC)return;if(dr&&r>atR)r+=dr;if(dc&&c>atC)c+=dc}
        if(r>=0&&r<ROWS&&c>=0&&c<COLS)next[cellRef(r,c)]=cell});
      sh.cells=next;sh.merges=[];
    }
    function chart(){
      const vals=[];eachInRange((r,c)=>{try{const v=evalCell(sheet(),r,c);
        if(typeof v==="number")vals.push({label:cellRef(r,c),v})}catch(e){}});
      if(!vals.length)return toast("Selecione células com números para o gráfico.");
      const max=Math.max(...vals.map(x=>Math.abs(x.v)),1);
      modal("Gráfico de barras",`<div class="chart">${vals.map(x=>`<div class="chart-col">
        <div class="chart-val">${x.v.toLocaleString("pt-BR")}</div>
        <div class="chart-bar" style="height:${Math.max(4,Math.abs(x.v)/max*170)}px"></div>
        <div class="small">${x.label}</div></div>`).join("")}</div>`,null,"Fechar");
    }
    function sortBy(dir){
      snapshot();const sh=sheet(),col=sel.c,rows=[];
      for(let r=0;r<ROWS;r++){const cells={};let any=false;
        for(let c=0;c<COLS;c++){const cell=sheetCell(sh,r,c);if(cell){cells[c]=cell;if(cell.v!=="")any=true}}
        let key="";try{key=evalCell(sh,r,col)}catch(e){key=""}
        rows.push({cells,any,key})}
      const filled=rows.filter(x=>x.any),empty=rows.filter(x=>!x.any);
      filled.sort((a,b)=>{const ka=a.key,kb=b.key;
        const cmp=(typeof ka==="number"&&typeof kb==="number")?ka-kb:String(ka).localeCompare(String(kb),"pt-BR");
        return dir*cmp});
      sh.cells={};[...filled,...empty].forEach((row,r)=>Object.entries(row.cells).forEach(([c,cell])=>sh.cells[cellRef(r,+c)]=cell));
      sh.merges=[];mark();render();toast(dir>0?"Ordenado de A a Z.":"Ordenado de Z a A.");
    }
    function saveBook(asCsv){
      modal(asCsv?"Salvar como CSV":"Salvar planilha",`<label>Nome</label><input type="text" value="${esc(book.title)}">
        <label>Pasta</label><select>${["Documents","Home","Desktop"].map(d=>`<option>${d}</option>`).join("")}</select>`,ov=>{
        book.title=$("input",ov).value.trim()||book.title;
        const dirName=$("select",ov).value,dir=nodeAt([dirName]);
        const name=book.title.replace(/\.(data|csv)$/i,"")+(asCsv?".csv":".data");
        const content=asCsv?toCSV(sheet(),ROWS,COLS):JSON.stringify(book);
        const ex=dir.children.find(c=>c.name===name);
        if(ex){ex.content=content;ex.modified=Date.now()}else dir.children.push(file(name,content));
        curPath=[dirName,name];saveFS();dirty=false;win.setTitle("Data — "+book.title);
        $("[data-title]",win.body).textContent=book.title;addRecent(curPath);
        logEvent("arquivo","Salvou planilha "+name);updateStatus();toast("Planilha salva em "+dirName+".")});
    }
    function printSheet(){
      const w=window.open("","_blank");if(!w)return toast("Permita pop-ups para imprimir.");
      let rowsHtml="";for(let r=0;r<ROWS;r++){const cells=[];
        for(let c=0;c<COLS;c++)cells.push(displayCell(sheet(),r,c));
        if(cells.some(v=>v!==""))rowsHtml+="<tr>"+cells.map(v=>`<td>${esc(v)}</td>`).join("")+"</tr>"}
      w.document.write(`<html><head><title>${esc(book.title)}</title><style>table{border-collapse:collapse}td{border:1px solid #bbb;padding:4px 8px}</style></head>
        <body><h1>${esc(book.title)} — ${esc(sheet().name)}</h1><table>${rowsHtml}</table></body></html>`);
      w.document.close();w.focus();w.print();
    }
    function wireRibbon(){
      $$("[data-fmt]",ribbon).forEach(b=>b.onclick=()=>{const k=b.dataset.fmt;
        const cur=(sheetCell(sheet(),sel.r,sel.c)||{}).fmt||{};applyFmt({[k]:!cur[k]})});
      const col=$("[data-color]",ribbon);if(col)col.oninput=()=>applyFmt({color:col.value});
      const bg=$("[data-bg]",ribbon);if(bg)bg.oninput=()=>applyFmt({bg:bg.value});
      $$("[data-align]",ribbon).forEach(b=>b.onclick=()=>applyFmt({align:b.dataset.align}));
      const num=$("[data-num]",ribbon);if(num)num.onchange=()=>applyFmt({num:num.value});
      const gr=$("[data-grid]",ribbon);if(gr)gr.onchange=()=>{showGrid=gr.checked;render()};
      const hd=$("[data-head]",ribbon);if(hd)hd.onchange=()=>{showHead=hd.checked;render()};
      $$("[data-a2]",ribbon).forEach(b=>b.onclick=()=>{
        const a=b.dataset.a2;
        if(a==="border")applyFmt({border:true});
        if(a==="clearfmt"){snapshot();eachInRange((r,c)=>{const cell=sheetCell(sheet(),r,c);if(cell)delete cell.fmt});mark();render()}
        if(a==="merge"){const g=range();if(g.r1===g.r2&&g.c1===g.c2)return toast("Selecione um intervalo para mesclar.");
          snapshot();sheet().merges=(sheet().merges||[]).filter(m=>!(m.r1>=g.r1&&m.r2<=g.r2&&m.c1>=g.c1&&m.c2<=g.c2));
          sheet().merges.push(g);mark();render()}
        if(a==="unmerge"){snapshot();sheet().merges=(sheet().merges||[]).filter(m=>!(sel.r>=m.r1&&sel.r<=m.r2&&sel.c>=m.c1&&sel.c<=m.c2));mark();render()}
        if(a==="insrow"){snapshot();shiftCells(1,0,sel.r,0,true);mark();render()}
        if(a==="delrow"){snapshot();shiftCells(-1,0,sel.r,0,false);mark();render()}
        if(a==="inscol"){snapshot();shiftCells(0,1,0,sel.c,true);mark();render()}
        if(a==="delcol"){snapshot();shiftCells(0,-1,0,sel.c,false);mark();render()}
        if(a==="autosum"){const g=range();
          const ref=(g.r1===g.r2&&g.c1===g.c2)?`${cellRef(0,sel.c)}:${cellRef(Math.max(0,sel.r-1),sel.c)}`
            :`${cellRef(g.r1,g.c1)}:${cellRef(g.r2,g.c2)}`;
          setCell(sel.r,sel.c,`=SOMA(${ref})`)}
        if(a==="chart")chart();
        if(a==="sortaz")sortBy(1);if(a==="sortza")sortBy(-1);
        if(a==="dlcsv")download(book.title+".csv",toCSV(sheet(),ROWS,COLS),"text/csv");
        if(a==="print")printSheet();
        if(a==="freeze"){freeze={rows:sel.r,cols:sel.c};render();toast(`Congelado: ${freeze.rows} linha(s) e ${freeze.cols} coluna(s).`)}
        if(a==="unfreeze"){freeze={rows:0,cols:0};render()}
        if(a==="find")modal("Localizar e substituir",'<label>Localizar</label><input type="text" data-find><label>Substituir por</label><input type="text" data-rep>',ov=>{
          const from=$("[data-find]",ov).value,to=$("[data-rep]",ov).value;if(!from)return false;snapshot();let n=0;
          Object.values(sheet().cells).forEach(cell=>{if(String(cell.v).includes(from)){cell.v=String(cell.v).split(from).join(to);n++}});
          mark();render();toast(n+" célula(s) alterada(s).")},"Substituir tudo");
      });
    }
    $$("[data-tab]",win.body).forEach(b=>b.onclick=()=>{$$("[data-tab]",win.body).forEach(x=>x.classList.toggle("sel",x===b));showTab(b.dataset.tab)});
    win.body.addEventListener("click",e=>{
      const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
      if(a==="new")start();if(a==="open")openDialog();
      if(a==="save")saveBook(false);if(a==="savecsv")saveBook(true);
      if(a==="dlcsv")download(book.title+".csv",toCSV(sheet(),ROWS,COLS),"text/csv");
      if(a==="print")printSheet();
      if(a==="undo"&&undoStack.length){redoStack.push(JSON.stringify(book));book=JSON.parse(undoStack.pop());dirty=true;render()}
      if(a==="redo"&&redoStack.length){undoStack.push(JSON.stringify(book));book=JSON.parse(redoStack.pop());dirty=true;render()}
    });
    $("[data-import]",win.body).onchange=e=>{const f=e.target.files[0];
      if(f)f.text().then(t=>{loadCSV(t,f.name.replace(/\.csv$/i,""));editor()})};
    $$("[data-z]",win.body).forEach(b=>b.onclick=()=>{zoom=Math.max(60,Math.min(160,zoom+(b.dataset.z==="+"?10:-10)));
      $("[data-zoom]",win.body).textContent=zoom+"%";render()});
    showTab("Home");render();wrap.focus();
  }
  if(openPath&&loadFromPath(openPath))editor();else start();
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
        save("catalog",catalogInstalled);logEvent("app","Instalou item de catálogo "+a.name);renderDock();render();toast(`“${a.name}” adicionado ao lançador.`)};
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

/* ---------- Settings (layout designer avançado, fase 2) ---------- */
const WALLS=[["aurora","Aurora","linear-gradient(150deg,#0b2a4a,#126e82,#3aa17e,#f2c879)"],
 ["por-do-sol","Pôr do sol","linear-gradient(160deg,#2b1055,#7597de,#ff7e5f,#feb47b)"],
 ["oceano","Oceano","linear-gradient(170deg,#02111b,#073b5c,#0e7c86,#7fd1c0)"],
 ["floresta","Floresta","linear-gradient(155deg,#0d2818,#14532d,#3f7d4e,#cfe8a8)"],
 ["neve","Neve","linear-gradient(160deg,#8fb6d9,#dbeafe,#fff)"],
 ["roxo","Roxo","linear-gradient(150deg,#1e1b4b,#6d28d9,#db2777)"],
 ["areia","Areia","linear-gradient(160deg,#7c4a21,#c98f4e,#f4e3c1)"]];
/* ---------- Activity Monitor — fase 2 ---------- */
function storageBreakdown(){
  const cats={"Arquivos (FS virtual)":["fs"],"Notas":["notes"],"Tarefas":["tasks"],"Eventos":["events"],
    "Apps instalados":["installed","catalog"],"Fotos/Música/Vídeo/PDF":["photos","photoFavs","photoHidden","music","musicFavs","radio","videos","videoFavs","pdfs"],"Browser/Connect/Mail/Pods/Projetos":["browser","connect","mail","pods","projects"],"Apps criados (.apps, versões, rascunho)":["vcs","builder_draft"],"Configurações":["settings","code-theme"],"Recentes":["recents"],
    "Registro de eventos":["eventlog"],"Downloads":["downloads"],"Outros":[]};
  const rows=Object.entries(cats).map(([label,keys])=>({label,bytes:0,keys}));
  let total=0;
  Object.keys(localStorage).filter(k=>k.startsWith("nexa_lobaite_")).forEach(k=>{
    const bytes=new Blob([localStorage.getItem(k)||""]).size;total+=bytes;
    const short=k.slice(5);const row=rows.find(r=>r.keys.includes(short)||(r.label.startsWith("Apps criados")&&short.startsWith("appstorage_")))||rows[rows.length-1];row.bytes+=bytes});
  return{rows,total};
}
function countFS(node=FS){let files=0,folders=0;(node.children||[]).forEach(c=>{
  if(c.type==="file")files++;else{folders++;const sub=countFS(c);files+=sub.files;folders+=sub.folders}});return{files,folders}}
function buildActivity(win){
  let tab="processos",selected=null;
  const activitySamples=Array.from({length:40},()=>20+Math.random()*40);
  win.body.innerHTML=`<div class="app-col">
    <div class="ribbon-tabs">${[["processos","Processos"],["sistema","Sistema"],["armazenamento","Armazenamento"],["barramento","Barramento"]]
      .map(([k,l],i)=>`<button data-tab="${k}" class="${i?"":"sel"}">${l}</button>`).join("")}</div>
    <div class="main-pane" data-main></div></div>`;
  const main=$("[data-main]",win.body);
  function fmtDur(ms){const s=Math.floor(ms/1000);return s<60?s+"s":Math.floor(s/60)+"min "+(s%60)+"s"}
  function render(){
    if(tab==="processos"){
      const list=[...wins.values()];
      main.innerHTML=`<div class="row" style="margin-bottom:10px"><strong>${list.length} janela(s) aberta(s)</strong>
        <span class="spacer"></span><button class="btn small" data-act="force" ${selected?"":"disabled"}>Forçar encerrar</button>
        <button class="btn small danger" data-act="all">Encerrar todos os apps</button></div>
        <table class="file-list"><tr><th>App</th><th>Status</th><th>PID</th><th>Aberto há</th></tr>
        ${list.map(w=>{const a=appById(w.appId);return `<tr data-pid="${w.id}" class="${selected===w.id?"sel":""}">
          <td>${a?iconHTML(a,true):""} ${esc(a?a.name:w.appId)}</td><td>${w.minimized?"Minimizado":"Em execução"}</td>
          <td>${w.pid}</td><td>${fmtDur(Date.now()-w.openedAt)}</td></tr>`}).join("")}</table>
        <p class="muted small">Lista real das janelas abertas no Nexa OS. PID é um identificador simulado e estável por janela.
        Forçar encerrar fecha a janela de verdade (respeitando o aviso de alterações não salvas).</p>`;
      $$("[data-pid]",main).forEach(tr=>tr.onclick=()=>{selected=tr.dataset.pid;render()});
      const force=$("[data-act=force]",main);
      if(force)force.onclick=()=>{const w=wins.get(selected);if(w){selected=null;closeWin(w);setTimeout(render,50)}};
      $("[data-act=all]",main).onclick=()=>confirmBox("Encerrar todos os apps",
        "Fechar todas as janelas de apps? O sistema continua aberto.",
        [{label:"Cancelar"},{label:"Encerrar todos",cls:"danger",fn:()=>{
          [...wins.values()].filter(w=>w!==win).forEach(w=>closeWin(w));logEvent("sistema","Encerrou todos os apps pelo Activity Monitor");
          setTimeout(render,80)}}]);
    }
    else if(tab==="sistema"){
      activitySamples.push(Math.max(5,Math.min(95,activitySamples[activitySamples.length-1]+(Math.random()*24-12))));
      activitySamples.shift();
      const mem=performance.memory?`${(performance.memory.usedJSHeapSize/1048576).toFixed(1)} MB de ${(performance.memory.jsHeapSizeLimit/1048576).toFixed(0)} MB (limite do navegador)`:"não exposta por este navegador";
      main.innerHTML=`<h3 style="margin-top:0">Sistema e sessão</h3>
        <table class="file-list">
        <tr><td><strong>Tempo de sessão</strong></td><td>${fmtDur(Date.now()-SESSION_START)}</td></tr>
        <tr><td><strong>Tema / papel de parede</strong></td><td>${esc(settings.themeMode)} / ${esc(settings.wall)}</td></tr>
        <tr><td><strong>Tela</strong></td><td>${screen.width}×${screen.height} · janela ${innerWidth}×${innerHeight}</td></tr>
        <tr><td><strong>Idioma</strong></td><td>${esc(navigator.language||"—")}</td></tr>
        <tr><td><strong>Memória JS</strong></td><td>${mem}</td></tr>
        <tr><td><strong>Navegador</strong></td><td class="small">${esc(navigator.userAgent)}</td></tr></table>
        <h4>Atividade (gráfico ilustrativo)</h4>
        <p class="muted small">Curva simulada só para visualização — não é medição real de CPU.</p>
        <div class="activity-chart">${activitySamples.map(v=>`<span style="height:${v}%"></span>`).join("")}</div>`;
    }
    else if(tab==="armazenamento"){
      const{rows,total}=storageBreakdown();const counts=countFS();
      const max=Math.max(...rows.map(r=>r.bytes),1);
      main.innerHTML=`<h3 style="margin-top:0">Armazenamento local (real)</h3>
        <p><strong>${(total/1024).toFixed(1)} KB</strong> usados pelo Nexa OS neste navegador ·
        ${counts.files} arquivo(s) e ${counts.folders} pasta(s) no FS virtual.</p>
        ${rows.map(r=>`<div class="storage-row"><span>${esc(r.label)}</span>
          <span class="storage-bar"><span style="width:${r.bytes/max*100}%"></span></span>
          <span>${(r.bytes/1024).toFixed(1)} KB</span></div>`).join("")}
        <p class="muted small">Medição real das chaves <code>nexa_*</code> do localStorage. O limite total depende do navegador.</p>
        <button class="btn danger small" data-act="clear">Limpar todos os dados do Nexa OS…</button>`;
      $("[data-act=clear]",main).onclick=()=>confirmBox("Limpar dados do Nexa OS",
        "Isso apaga arquivos, notas, tarefas, eventos, apps instalados e configurações deste navegador. Continuar?",
        [{label:"Cancelar"},{label:"Continuar",cls:"danger",fn:()=>
          confirmBox("Tem certeza mesmo?","Esta é a segunda confirmação. Não há como desfazer.",
            [{label:"Cancelar"},{label:"Apagar tudo",cls:"danger",fn:()=>{
              Object.keys(localStorage).filter(k=>k.startsWith("nexa_lobaite_")).forEach(k=>localStorage.removeItem(k));
              location.reload()}}])}]);
    }
    else{
      main.innerHTML=`<div class="row" style="margin-bottom:10px"><strong>Eventos internos recentes</strong>
        <span class="spacer"></span><button class="btn small" data-act="clearlog">Limpar registro</button></div>
        ${eventLog.length?`<table class="file-list"><tr><th>Hora</th><th>Tipo</th><th>Evento</th></tr>
          ${eventLog.map(e=>`<tr><td>${new Date(e.t).toLocaleTimeString("pt-BR")}</td><td>${esc(e.type)}</td><td>${esc(e.msg)}</td></tr>`).join("")}</table>`
          :'<p class="muted">Nenhum evento registrado ainda. Abra um app ou salve um arquivo.</p>'}`;
      $("[data-act=clearlog]",main).onclick=()=>{eventLog=[];save("eventlog",eventLog);render()};
    }
  }
  $$("[data-tab]",win.body).forEach(b=>b.onclick=()=>{tab=b.dataset.tab;
    $$("[data-tab]",win.body).forEach(x=>x.classList.toggle("sel",x===b));render()});
  const timer=setInterval(()=>{if(tab==="processos"||tab==="sistema")render()},1000);
  win.onCleanup=()=>clearInterval(timer);
  render();
}

/* ---------- Settings avançado (layout designer) — fase 2 ---------- */
function buildSettings(win){
  const SECTIONS=[["sobre","Sobre"],["conta","Conta"],["aparencia","Aparência"],["papel","Papel de parede"],
    ["armazenamento","Armazenamento"],["atalhos","Atalhos rápidos"],["widgets","Widgets"],
    ["associacoes","Associações de arquivo"],["downloads","Downloads"],["acessibilidade","Acessibilidade"]];
  let section="aparencia";
  win.body.innerHTML=`<div class="split" style="height:100%">
    <aside class="sidebar settings-side">${SECTIONS.map(([k,l])=>
      `<button class="side-item" data-sec="${k}">${l}</button>`).join("")}</aside>
    <div class="main-pane" data-main></div></div>`;
  const main=$("[data-main]",win.body);
  const set=(k,v,logMsg)=>{settings[k]=v;saveSettings();applySettings();if(logMsg)logEvent("config",logMsg)};
  function row(label,control){return `<div class="set-row"><span>${label}</span><span>${control}</span></div>`}
  function render(){
    $$("[data-sec]",win.body).forEach(b=>b.classList.toggle("sel",b.dataset.sec===section));
    if(section==="sobre"){
      main.innerHTML=`<div style="text-align:center;padding:18px">
        <div class="splash-logo small">◆</div><h2 style="margin:6px 0">Nexa OS</h2>
        <p class="muted">Versão fase 5 — App Builder e Code avançados, sobre os 25 apps das fases 1 a 4.</p>
        <p>Sistema operacional web original, em HTML, CSS e JS, rodando localmente no navegador.
        Sem marca, logo, papel de parede ou textos de terceiros.</p>
        <p><a href="https://github.com/AriannTech/NexaOS" target="_blank" rel="noopener">Repositório do projeto</a></p>
        <p class="muted small">Preview no Render · dados salvos só neste navegador (localStorage).</p></div>`;
    }
    else if(section==="conta"){
      main.innerHTML=`<h3 style="margin-top:0">Conta</h3>
        <p class="muted">Sessão de convidado local, sem conta e sem nuvem.</p>
        ${row("Nome do convidado",`<input type="text" data-guest value="${esc(settings.guestName||"Convidado")}">`)}
        <p class="muted small">O nome aparece no widget Conta e na barra superior.</p>
        <button class="btn" data-act="logout">Sair para a tela de boas-vindas</button>
        <p class="muted small">Sair não apaga arquivos nem configurações.</p>`;
      $("[data-guest]",main).oninput=e=>set("guestName",e.target.value.trim()||"Convidado");
      $("[data-act=logout]",main).onclick=()=>{logEvent("sessao","Saiu para a tela de boas-vindas");
        $("#desktop").classList.add("hidden");$("#welcome").classList.remove("hidden")};
    }
    else if(section==="aparencia"){
      main.innerHTML=`<h3 style="margin-top:0">Aparência</h3>
        ${row("Tema",`<select data-k="themeMode">
          ${[["claro","Claro"],["escuro","Escuro"],["auto","Automático (sistema)"]].map(([v,l])=>
            `<option value="${v}" ${settings.themeMode===v?"selected":""}>${l}</option>`).join("")}</select>`)}
        ${row("Modo de dispositivo",`<select data-k="device">
          ${[["desktop","Desktop"],["tablet","Tablet"],["phone","Telefone"]].map(([v,l])=>
            `<option value="${v}" ${settings.device===v?"selected":""}>${l}</option>`).join("")}</select>`)}
        ${row("Cor de destaque",`<input type="color" data-k="accent" value="${settings.accent}">`)}
        ${row("Tamanho dos ícones",`<input type="range" min="40" max="64" step="2" data-k="iconSize" value="${settings.iconSize}">
          <span data-iconval>${settings.iconSize}px</span>`)}
        ${row("Reduzir transparência (vidro fosco)",`<input type="checkbox" data-k="reduceBlur" ${settings.reduceBlur?"checked":""}>`)}
        <p class="muted small">Tablet estreita os widgets e o cartão; Telefone ocupa a tela com as janelas e grade de atalhos menor.</p>`;
      $$("[data-k]",main).forEach(inp=>inp.onchange=inp.oninput=()=>{
        const k=inp.dataset.k;const v=inp.type==="checkbox"?inp.checked:inp.type==="range"?+inp.value:inp.value;
        if(k==="iconSize")$("[data-iconval]",main).textContent=v+"px";
        set(k,v,k==="themeMode"?"Tema: "+v:null)});
    }
    else if(section==="papel"){
      main.innerHTML=`<h3 style="margin-top:0">Papel de parede</h3>
        <p class="muted small">Gradientes originais do Nexa OS, ou uma imagem sua.</p>
        <div class="row" style="flex-wrap:wrap;align-items:start" data-walls></div>
        ${row("Enviar imagem própria",`<label class="btn small">Escolher imagem<input type="file" accept="image/*" hidden data-wallfile></label>`)}
        <p class="muted small">Limite de 800 KB: a imagem fica salva no navegador como data URL e conta no armazenamento local.</p>
        ${row("Escurecer fundo com janela aberta",`<input type="checkbox" data-k="wallDim" ${settings.wallDim?"checked":""}>`)}
        ${row("Misturar aleatório ao entrar",`<input type="checkbox" data-k="wallRandom" ${settings.wallRandom?"checked":""}>`)}`;
      const walls=$("[data-walls]",main);
      WALLS.forEach(([id,name,grad])=>{const wrap=el("div","",
        `<button class="wall-dot ${settings.wall===id?"sel":""}" style="background:${grad}" title="${name}"></button>
         <div class="small" style="text-align:center">${name}</div>`);
        $("button",wrap).onclick=()=>{set("wall",id,"Papel de parede: "+name);render()};walls.append(wrap)});
      if(settings.wallCustom){const wrap=el("div","",
        `<button class="wall-dot ${settings.wall==="custom"?"sel":""}" style="background-image:url(${settings.wallCustom});background-size:cover"></button>
         <div class="small" style="text-align:center">Minha imagem</div>`);
        $("button",wrap).onclick=()=>{set("wall","custom");render()};walls.append(wrap)}
      $("[data-wallfile]",main).onchange=e=>{const f=e.target.files[0];if(!f)return;
        if(f.size>800000)return toast("Imagem grande demais (máx. 800 KB). Reduza e tente de novo.");
        const rd=new FileReader();rd.onload=()=>{settings.wallCustom=rd.result;set("wall","custom","Papel de parede: imagem própria");render()};
        rd.readAsDataURL(f)};
      $$("[data-k]",main).forEach(inp=>inp.onchange=()=>set(inp.dataset.k,inp.checked));
    }
    else if(section==="armazenamento"){
      const{rows,total}=storageBreakdown();const counts=countFS();const max=Math.max(...rows.map(r=>r.bytes),1);
      main.innerHTML=`<h3 style="margin-top:0">Armazenamento</h3>
        <p><strong>${(total/1024).toFixed(1)} KB</strong> usados · ${counts.files} arquivo(s), ${counts.folders} pasta(s).</p>
        ${rows.map(r=>`<div class="storage-row"><span>${esc(r.label)}</span>
          <span class="storage-bar"><span style="width:${r.bytes/max*100}%"></span></span>
          <span>${(r.bytes/1024).toFixed(1)} KB</span></div>`).join("")}
        <button class="btn" data-act="activity">Abrir Activity Monitor</button>
        <button class="btn danger" data-act="clear">Apagar todos os dados locais…</button>`;
      $("[data-act=activity]",main).onclick=()=>openApp("activity");
      $("[data-act=clear]",main).onclick=()=>confirmBox("Apagar dados locais",
        "Isso apaga arquivos, notas, tarefas, eventos, apps instalados e configurações. Continuar?",
        [{label:"Cancelar"},{label:"Continuar",cls:"danger",fn:()=>
          confirmBox("Tem certeza mesmo?","Segunda confirmação: não há como desfazer.",
            [{label:"Cancelar"},{label:"Apagar tudo",cls:"danger",fn:()=>{
              Object.keys(localStorage).filter(k=>k.startsWith("nexa_lobaite_")).forEach(k=>localStorage.removeItem(k));
              location.reload()}}])}]);
    }
    else if(section==="atalhos"){
      main.innerHTML=`<h3 style="margin-top:0">Atalhos rápidos</h3>
        <p class="muted small">Apps do cartão de boas-vindas, na ordem exibida. Use ↑ ↓ para reordenar.</p>
        <div data-list></div>
        <h4>Adicionar</h4><div data-add></div>
        <button class="btn small" data-act="reset">Restaurar padrões</button>`;
      const list=$("[data-list]",main);
      settings.quick.forEach((id,i)=>{const a=appById(id);if(!a||(typeof lbCanOpenApp==="function"&&!lbCanOpenApp(id)))return;
        const r=el("div","set-row",`<span>${iconHTML(a,true)} ${esc(a.name)}</span>
          <span><button class="btn small" data-up>↑</button> <button class="btn small" data-down>↓</button>
          <button class="btn small danger" data-del>Remover</button></span>`);
        $("[data-up]",r).onclick=()=>{if(i>0){[settings.quick[i-1],settings.quick[i]]=[settings.quick[i],settings.quick[i-1]];
          saveSettings();renderQuick();render()}};
        $("[data-down]",r).onclick=()=>{if(i<settings.quick.length-1){
          [settings.quick[i+1],settings.quick[i]]=[settings.quick[i],settings.quick[i+1]];
          saveSettings();renderQuick();render()}};
        $("[data-del]",r).onclick=()=>{settings.quick=settings.quick.filter(x=>x!==id);
          saveSettings();renderQuick();render()};
        list.append(r)});
      const add=$("[data-add]",main);
      APPS.filter(a=>!settings.quick.includes(a.id)&&(typeof lbCanOpenApp!=="function"||lbCanOpenApp(a.id))).forEach(a=>{
        const b=el("button","chip","+ "+esc(a.name));
        b.onclick=()=>{settings.quick.push(a.id);saveSettings();renderQuick();render()};add.append(b," ")});
      $("[data-act=reset]",main).onclick=()=>{settings.quick=[...SETTINGS_DEFAULT.quick];
        saveSettings();renderQuick();render();toast("Atalhos restaurados.")};
    }
    else if(section==="widgets"){
      const labels={conta:"Conta",relogio:"Relógio e data",clima:"Clima ilustrativo",recentes:"Arquivos recentes",tocando:"Tocando agora (Music)"};
      main.innerHTML=`<h3 style="margin-top:0">Widgets do desktop</h3><div data-list></div>
        ${row("Relógio 24 horas",`<input type="checkbox" data-k="clock24" ${settings.clock24?"checked":""}>`)}
        ${row("Mostrar segundos",`<input type="checkbox" data-k="clockSeconds" ${settings.clockSeconds?"checked":""}>`)}
        ${row("Arquivos recentes",`<select data-k="recentsCount">
          ${[3,5,7].map(n=>`<option ${settings.recentsCount===n?"selected":""}>${n}</option>`).join("")}</select>`)}
        <button class="btn small" data-act="reset">Restaurar padrões</button>`;
      const list=$("[data-list]",main);
      settings.widgetOrder.forEach((k,i)=>{
        const r=el("div","set-row",`<span><label class="row"><input type="checkbox" data-on ${settings.widgets[k]?"checked":""}>
          ${labels[k]||k}</label></span>
          <span><button class="btn small" data-up>↑</button> <button class="btn small" data-down>↓</button></span>`);
        $("[data-on]",r).onchange=e=>{settings.widgets[k]=e.target.checked;saveSettings();renderWidgets()};
        $("[data-up]",r).onclick=()=>{if(i>0){[settings.widgetOrder[i-1],settings.widgetOrder[i]]=
          [settings.widgetOrder[i],settings.widgetOrder[i-1]];saveSettings();renderWidgets();render()}};
        $("[data-down]",r).onclick=()=>{if(i<settings.widgetOrder.length-1){
          [settings.widgetOrder[i+1],settings.widgetOrder[i]]=[settings.widgetOrder[i],settings.widgetOrder[i+1]];
          saveSettings();renderWidgets();render()}};
        list.append(r)});
      $$("[data-k]",main).forEach(inp=>inp.onchange=()=>{
        set(inp.dataset.k,inp.type==="checkbox"?inp.checked:+inp.value)});
      $("[data-act=reset]",main).onclick=()=>{settings.widgets=structuredClone(SETTINGS_DEFAULT.widgets);
        settings.widgetOrder=[...SETTINGS_DEFAULT.widgetOrder];settings.clock24=true;
        settings.clockSeconds=false;settings.recentsCount=5;saveSettings();applySettings();render();
        toast("Widgets restaurados.")};
    }
    else if(section==="associacoes"){
      const exts=[["txt","Texto (.txt)",["write","code"]],["md","Markdown (.md)",["write","code"]],
        ["html","HTML (.html)",["write","code","browser"]],["csv","Planilha CSV (.csv)",["data","code"]],
        ["data","Planilha Data (.data)",["data"]],["pres","Apresentação (.pres)",["presentation"]],
        ["js","JavaScript (.js)",["code","write"]],["json","JSON (.json)",["code","write"]],
        ["png","Imagem (.png)",["photos","draw"]],["jpg","Imagem (.jpg)",["photos","draw"]],
        ["jpeg","Imagem (.jpeg)",["photos","draw"]],["gif","Imagem (.gif)",["photos","draw"]],
        ["webp","Imagem (.webp)",["photos","draw"]],["draw","Desenho (.draw)",["draw"]],
        ["mp3","Áudio (.mp3)",["music"]],["wav","Áudio (.wav)",["music"]],["ogg","Áudio (.ogg)",["music"]],
        ["mp4","Vídeo (.mp4)",["video"]],["webm","Vídeo (.webm)",["video"]],["pdf","PDF (.pdf)",["pdf"]],["eml","E-mail (.eml)",["mail"]],["url","Atalho web (.url)",["browser"]]];
      main.innerHTML=`<h3 style="margin-top:0">Associações de arquivo</h3>
        <p class="muted small">App que o Files usa ao abrir cada tipo de arquivo.</p>`+
        exts.map(([ext,label,opts])=>row(label,`<select data-ext="${ext}">
          ${opts.map(o=>`<option value="${o}" ${settings.assoc[ext]===o?"selected":""}>${esc(appById(o).name)}</option>`).join("")}
          </select>`)).join("");
      $$("[data-ext]",main).forEach(sel=>sel.onchange=()=>{
        settings.assoc[sel.dataset.ext]=sel.value;saveSettings();
        logEvent("config",`Associação .${sel.dataset.ext} → ${sel.value}`);toast("Associação salva.")});
    }
    else if(section==="downloads"){
      const folder=nodeAt(["Downloads"]);
      main.innerHTML=`<h3 style="margin-top:0">Downloads</h3>
        <h4>Gerados nesta sessão e anteriores</h4>
        ${downloadsLog.length?`<table class="file-list"><tr><th>Arquivo</th><th>Tamanho</th><th>Quando</th></tr>
          ${downloadsLog.map(d=>`<tr><td>${esc(d.name)}</td><td>${(d.size/1024).toFixed(1)} KB</td>
          <td>${new Date(d.t).toLocaleString("pt-BR")}</td></tr>`).join("")}</table>`
          :'<p class="muted">Nenhum download gerado pelos apps ainda.</p>'}
        <h4>Pasta Downloads do Files</h4>
        ${folder&&folder.children.length?folder.children.map(c=>
          `<button class="side-item" data-dl="${esc(c.name)}">▢ ${esc(c.name)}</button>`).join("")
          :'<p class="muted">A pasta Downloads está vazia.</p>'}
        <button class="btn small" data-act="open">Abrir pasta Downloads</button>`;
      $$("[data-dl]",main).forEach(b=>b.onclick=()=>openFilePath(["Downloads",b.dataset.dl]));
      $("[data-act=open]",main).onclick=()=>openApp("files",["Downloads"]);
    }
    else if(section==="acessibilidade"){
      main.innerHTML=`<h3 style="margin-top:0">Acessibilidade</h3>
        ${row("Tamanho da fonte da interface",`<input type="range" min="85" max="125" step="5" data-k="fontScale" value="${settings.fontScale}">
          <span data-fontval>${settings.fontScale}%</span>`)}
        ${row("Contraste alto",`<input type="checkbox" data-k="highContrast" ${settings.highContrast?"checked":""}>`)}
        ${row("Reduzir animações",`<input type="checkbox" data-k="reduceMotion" ${settings.reduceMotion?"checked":""}>`)}
        ${row("Reduzir transparência",`<input type="checkbox" data-k="reduceBlur" ${settings.reduceBlur?"checked":""}>`)}`;
      $$("[data-k]",main).forEach(inp=>inp.onchange=inp.oninput=()=>{
        const v=inp.type==="checkbox"?inp.checked:+inp.value;
        if(inp.dataset.k==="fontScale")$("[data-fontval]",main).textContent=v+"%";
        set(inp.dataset.k,v)});
    }
  }
  $$("[data-sec]",win.body).forEach(b=>b.onclick=()=>{section=b.dataset.sec;render()});
  render();
}


/* ---------- Fase 3: mídia (helpers) ---------- */
let nowPlaying={title:"",artist:"",playing:false};
function fmtTime(s){s=Math.max(0,Math.floor(+s||0));const m=Math.floor(s/60),r=s%60;return m+":"+String(r).padStart(2,"0")}
function dataURLtoBlob(u){const[mime,b64]=u.split(/[:;,]/).length?[u.slice(5,u.indexOf(";")),u.slice(u.indexOf(",")+1)]:["application/octet-stream",""];
  const bin=atob(b64||"");const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return new Blob([arr],{type:mime||"application/octet-stream"})}
function downloadBlob(name,blob){downloadsLog=[{name,t:Date.now(),size:blob.size},...downloadsLog].slice(0,100);save("downloads",downloadsLog);
  logEvent("download","Baixou "+name);const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function downloadData(name,dataUrl){try{downloadBlob(name,dataURLtoBlob(dataUrl))}catch(e){toast("Não foi possível baixar este arquivo.")}}
function saveToFolder(folderName,name,content){const dir=nodeAt([folderName])||nodeAt(["Home"]);
  const existing=dir.children.find(c=>c.name===name&&c.type==="file");
  if(existing){existing.content=content;existing.modified=Date.now()}else dir.children.push(file(name,content));
  saveFS();return[folderName,name]}
function readAsDataURL(f){return new Promise((res,rej)=>{const rd=new FileReader();rd.onload=()=>res(rd.result);rd.onerror=rej;rd.readAsDataURL(f)})}
function extOf(name){return (String(name).split(".").pop()||"").toLowerCase()}
function fsMedia(folderName,exts){const dir=nodeAt([folderName]);if(!dir)return[];
  return dir.children.filter(c=>c.type==="file"&&exts.includes(extOf(c.name)))
    .map(c=>({id:"fs:"+folderName+"/"+c.name,name:c.name,src:(/^(data:|https?:)/.test(c.content||"")?c.content:""),
      record:c.content||"",origin:"Files / "+folderName,created:c.created,modified:c.modified,path:[folderName,c.name],node:c}))}
function moveNodeToTrash(path){const parent=nodeAt(path.slice(0,-1));if(!parent)return false;
  const i=parent.children.findIndex(c=>c.name===path[path.length-1]);if(i<0)return false;
  const[node]=parent.children.splice(i,1);nodeAt(["Trash"]).children.push(node);saveFS();return true}
function setNowPlaying(title,artist,playing){nowPlaying={title:title||"",artist:artist||"",playing:!!playing};renderWidgets()}

/* ---------- Draw — fase 3 ---------- */
function floodFillPixels(data,w,h,sx,sy,rgba,tol=32){
  sx=Math.floor(sx);sy=Math.floor(sy);if(sx<0||sy<0||sx>=w||sy>=h)return 0;
  const si=(sy*w+sx)*4,target=[data[si],data[si+1],data[si+2],data[si+3]];
  if(target.every((v,i)=>Math.abs(v-rgba[i])<=tol))return 0;
  const seen=new Uint8Array(w*h),stack=[[sx,sy]];let count=0;
  while(stack.length){const[x,y]=stack.pop();if(x<0||y<0||x>=w||y>=h)continue;const p=y*w+x;if(seen[p])continue;seen[p]=1;
    const i=p*4;if(Math.abs(data[i]-target[0])>tol||Math.abs(data[i+1]-target[1])>tol||
      Math.abs(data[i+2]-target[2])>tol||Math.abs(data[i+3]-target[3])>tol)continue;
    data[i]=rgba[0];data[i+1]=rgba[1];data[i+2]=rgba[2];data[i+3]=rgba[3];count++;
    stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
  return count}
function hexRGBA(hex,alpha=1){const n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255,Math.round(alpha*255)]}
function buildDraw(win,arg){
  let W=1200,H=800,tool="pincel",color="#17202b",size=6,opacity=1,hardness=80,zoom=.62,grid=false,dirty=false,docName="Desenho sem título";
  let layers=[],active=0,undoStack=[],redoStack=[],drawing=false,start=null,previewShape=null,moveStart=null;
  win.onCloseCheck=()=>dirty;
  function newLayer(name,fill){const c=document.createElement("canvas");c.width=W;c.height=H;
    if(fill){const x=c.getContext("2d");x.fillStyle=fill;x.fillRect(0,0,W,H)}
    return{name,canvas:c,visible:true,opacity:1,x:0,y:0}}
  function reset(withBg=true){layers=[newLayer("Fundo",withBg?"#ffffff":null),newLayer("Camada 1")];active=1;undoStack=[];redoStack=[];dirty=false}
  reset();
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar" data-menus>
      ${["Arquivo","Editar","Imagem","Camada","Exibir"].map(m=>`<button class="btn small" data-menu="${m}">${m} ▾</button>`).join("")}
      <span class="spacer"></span><span class="muted small" data-docname></span>
      <button class="btn small" data-a="undo">↩ Desfazer</button><button class="btn small" data-a="redo">Refazer ↪</button>
      <button class="btn small" data-a="save">Salvar</button><button class="btn small primary" data-a="png">Baixar PNG</button></div>
    <div class="draw-wrap">
      <div class="draw-tools">
        ${[["mover","✥ Mover camada"],["pincel","✎ Pincel"],["borracha","⌫ Borracha"],["linha","╱ Linha"],["retangulo","▭ Retângulo"],
           ["elipse","◯ Elipse"],["texto","T Texto"],["preencher","▽ Preencher"],["conta-gotas","◐ Conta-gotas"],["nota","▤ Nota adesiva"]]
          .map(([k,l])=>`<button class="tool-btn" data-tool="${k}">${l}</button>`).join("")}
        <label>Cor <input type="color" data-color value="#17202b"></label>
        <label>Traço <input type="range" min="1" max="60" value="6" data-size><span data-sizeval>6px</span></label>
        <label>Opacidade <input type="range" min="10" max="100" value="100" data-opacity></label>
        <label>Dureza <input type="range" min="0" max="100" value="80" data-hardness></label>
        <label>Zoom <input type="range" min="25" max="150" value="62" data-zoom><span data-zoomval>62%</span></label>
        <label class="row"><input type="checkbox" data-grid> Grade</label>
      </div>
      <div class="draw-stage"><canvas data-canvas width="1200" height="800"></canvas></div>
      <aside class="draw-layers"><h4>Camadas</h4><div data-layers></div>
        <div class="row" style="flex-wrap:wrap"><button class="btn small" data-l="add">+ Nova</button>
        <button class="btn small" data-l="dup">Duplicar</button><button class="btn small" data-l="up">↑</button>
        <button class="btn small" data-l="down">↓</button><button class="btn small danger" data-l="del">Excluir</button></div>
        <p class="muted small">Canvas 1200×800. Salvar guarda as camadas em .draw; PNG achata tudo.</p></aside>
    </div>
    <div class="statusbar"><span data-status>Pronto</span><span data-pos></span></div></div>`;
  const canvas=$("[data-canvas]",win.body),ctx=canvas.getContext("2d");
  const layer=()=>layers[active];
  function composite(target=ctx,tw=W,th=H){target.clearRect(0,0,tw,th);
    layers.forEach(l=>{if(!l.visible)return;target.globalAlpha=l.opacity;target.drawImage(l.canvas,l.x,l.y)});target.globalAlpha=1}
  function render(){canvas.width=W;canvas.height=H;composite();
    if(previewShape){ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=opacity;ctx.lineWidth=size;ctx.lineCap="round";
      const s=previewShape;ctx.beginPath();
      if(s.type==="linha"){ctx.moveTo(s.x1,s.y1);ctx.lineTo(s.x2,s.y2)}
      else if(s.type==="retangulo")ctx.rect(Math.min(s.x1,s.x2),Math.min(s.y1,s.y2),Math.abs(s.x2-s.x1),Math.abs(s.y2-s.y1));
      else ctx.ellipse((s.x1+s.x2)/2,(s.y1+s.y2)/2,Math.abs(s.x2-s.x1)/2,Math.abs(s.y2-s.y1)/2,0,0,Math.PI*2);
      ctx.stroke();ctx.restore()}
    if(grid){ctx.save();ctx.strokeStyle="rgba(120,140,160,.35)";ctx.lineWidth=1;
      for(let x=0;x<=W;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
      for(let y=0;y<=H;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.restore()}
    canvas.style.width=(W*zoom)+"px";canvas.style.height=(H*zoom)+"px";
    $("[data-docname]",win.body).textContent=docName+(dirty?" · não salvo":"");
    $$("[data-tool]",win.body).forEach(b=>b.classList.toggle("sel",b.dataset.tool===tool));
    renderLayers()}
  function renderLayers(){const box=$("[data-layers]",win.body);box.innerHTML="";
    [...layers].reverse().forEach(l=>{const i=layers.indexOf(l);
      const row=el("div","layer-row"+(i===active?" sel":""),
        `<button data-eye title="Mostrar/ocultar">${l.visible?"◉":"○"}</button>
         <span class="spacer" style="text-align:left">${esc(l.name)}</span>
         <input type="range" min="10" max="100" value="${Math.round(l.opacity*100)}" data-lop title="Opacidade da camada">`);
      row.onclick=e=>{if(e.target.closest("[data-eye],[data-lop]"))return;active=i;render()};
      $("[data-eye]",row).onclick=()=>{l.visible=!l.visible;dirty=true;render()};
      $("[data-lop]",row).oninput=e=>{l.opacity=e.target.value/100;dirty=true;composite();renderLayersSoft()};
      box.append(row)})}
  function renderLayersSoft(){/* mantém foco no slider durante o ajuste */}
  function snapshot(){undoStack.push({i:active,data:layer().canvas.toDataURL(),x:layer().x,y:layer().y});
    if(undoStack.length>25)undoStack.shift();redoStack=[]}
  function restoreSnap(snap,stack){const cur={i:snap.i,data:layers[snap.i].canvas.toDataURL(),x:layers[snap.i].x,y:layers[snap.i].y};
    stack.push(cur);const img=new Image();img.onload=()=>{const l=layers[snap.i];const x=l.canvas.getContext("2d");
      x.clearRect(0,0,W,H);x.drawImage(img,0,0);l.x=snap.x;l.y=snap.y;active=snap.i;dirty=true;render()};img.src=snap.data}
  function pos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
  function strokeTo(p){const l=layer(),x=l.canvas.getContext("2d");x.save();
    x.globalAlpha=opacity;x.lineWidth=size;x.lineCap="round";x.lineJoin="round";
    x.shadowBlur=(100-hardness)/100*size;x.shadowColor=color;
    if(tool==="borracha"){x.globalCompositeOperation="destination-out";x.strokeStyle="rgba(0,0,0,1)"}else x.strokeStyle=color;
    x.beginPath();x.moveTo(start.x-l.x,start.y-l.y);x.lineTo(p.x-l.x,p.y-l.y);x.stroke();x.restore();start=p;dirty=true;render()}
  canvas.addEventListener("pointerdown",e=>{const p=pos(e);canvas.setPointerCapture(e.pointerId);
    if(tool==="conta-gotas"){composite();const d=ctx.getImageData(Math.floor(p.x),Math.floor(p.y),1,1).data;
      color="#"+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,"0")).join("");
      $("[data-color]",win.body).value=color;$("[data-status]",win.body).textContent="Cor capturada: "+color;return}
    if(tool==="texto"||tool==="nota"){snapshot();
      modal(tool==="texto"?"Adicionar texto":"Nota adesiva",'<label>Texto</label><input type="text" value="Texto">',ov=>{
        const t=$("input",ov).value;if(!t)return false;const l=layer(),x=l.canvas.getContext("2d");x.save();
        if(tool==="nota"){x.fillStyle="#fff3a3";x.shadowColor="rgba(0,0,0,.25)";x.shadowBlur=8;
          x.fillRect(p.x-l.x,p.y-l.y,220,120);x.shadowBlur=0;x.fillStyle="#17202b";x.font="20px system-ui";
          wrapCanvasText(x,t,p.x-l.x+14,p.y-l.y+34,192,24)}
        else{x.globalAlpha=opacity;x.fillStyle=color;x.font=`700 ${Math.max(18,size*5)}px system-ui`;x.fillText(t,p.x-l.x,p.y-l.y)}
        x.restore();dirty=true;render()});return}
    snapshot();drawing=true;start=p;moveStart={...p,lx:layer().x,ly:layer().y};
    if(tool==="preencher"){const l=layer(),x=l.canvas.getContext("2d");
      const img=x.getImageData(0,0,W,H);floodFillPixels(img.data,W,H,p.x-l.x,p.y-l.y,hexRGBA(color,opacity),40);
      x.putImageData(img,0,0);dirty=true;drawing=false;render();return}
    if(tool==="pincel"||tool==="borracha")strokeTo(p)});
  canvas.addEventListener("pointermove",e=>{const p=pos(e);
    $("[data-pos]",win.body).textContent=`${Math.round(p.x)}, ${Math.round(p.y)} · ${W}×${H}`;
    if(!drawing)return;
    if(tool==="pincel"||tool==="borracha")strokeTo(p);
    else if(tool==="mover"){layer().x=moveStart.lx+(p.x-moveStart.x);layer().y=moveStart.ly+(p.y-moveStart.y);dirty=true;render()}
    else{previewShape={type:tool,x1:start.x,y1:start.y,x2:p.x,y2:p.y};render()}});
  canvas.addEventListener("pointerup",e=>{if(!drawing)return;drawing=false;const p=pos(e);
    if(previewShape){const l=layer(),x=l.canvas.getContext("2d");x.save();x.strokeStyle=color;x.globalAlpha=opacity;
      x.lineWidth=size;x.lineCap="round";const s=previewShape;x.beginPath();
      if(s.type==="linha"){x.moveTo(s.x1-l.x,s.y1-l.y);x.lineTo(p.x-l.x,p.y-l.y)}
      else if(s.type==="retangulo")x.rect(Math.min(s.x1,p.x)-l.x,Math.min(s.y1,p.y)-l.y,Math.abs(p.x-s.x1),Math.abs(p.y-s.y1));
      else x.ellipse((s.x1+p.x)/2-l.x,(s.y1+p.y)/2-l.y,Math.abs(p.x-s.x1)/2,Math.abs(p.y-s.y1)/2,0,0,Math.PI*2);
      x.stroke();x.restore();previewShape=null;dirty=true}
    render()});
  function wrapCanvasText(x,text,px,py,maxW,lh){const words=text.split(/\s+/);let line="",y=py;
    words.forEach(w=>{const test=line?line+" "+w:w;if(x.measureText(test).width>maxW&&line){x.fillText(line,px,y);line=w;y+=lh}else line=test});
    if(line)x.fillText(line,px,y)}
  function exportPNGData(){const c=document.createElement("canvas");c.width=W;c.height=H;composite(c.getContext("2d"));return c.toDataURL("image/png")}
  function saveDraw(){modal("Salvar desenho",`<label>Nome</label><input type="text" value="${esc(docName)}">
    <p class="muted small">Guarda camadas em Documents (.draw) e uma cópia PNG em Pictures.
    Desenhos muito grandes podem estourar o armazenamento local.</p>`,ov=>{
    const name=$("input",ov).value.trim()||"Desenho";docName=name;
    const payload=JSON.stringify({app:"nexa-draw",w:W,h:H,layers:layers.map(l=>
      ({name:l.name,visible:l.visible,opacity:l.opacity,x:l.x,y:l.y,data:l.canvas.toDataURL("image/png")}))});
    if(payload.length>2600000){toast("Desenho grande demais para guardar com camadas. Baixe o PNG.");return false}
    saveToFolder("Documents",name.replace(/\.(draw|png)$/i,"")+".draw",payload);
    saveToFolder("Pictures",name.replace(/\.(draw|png)$/i,"")+".png",exportPNGData());
    dirty=false;logEvent("arquivo","Salvou desenho "+name);toast("Desenho salvo em Documents e Pictures.");render()})}
  function openDrawData(text,name){try{const d=JSON.parse(text);W=d.w||1200;H=d.h||800;layers=[];let pending=d.layers.length;
      d.layers.forEach(ld=>{const l=newLayer(ld.name);l.visible=ld.visible!==false;l.opacity=ld.opacity??1;l.x=ld.x||0;l.y=ld.y||0;
        const img=new Image();img.onload=()=>{l.canvas.getContext("2d").drawImage(img,0,0);if(--pending===0)render()};
        img.onerror=()=>{if(--pending===0)render()};img.src=ld.data;layers.push(l)});
      active=layers.length-1;docName=(name||"Desenho").replace(/\.draw$/i,"");dirty=false;undoStack=[];redoStack=[];render();
      return true}catch(e){return false}}
  function openImageSrc(src,name){const img=new Image();img.crossOrigin="anonymous";
    img.onload=()=>{reset(false);const l=layer(),x=l.canvas.getContext("2d");
      const scale=Math.min(W/img.width,H/img.height,1);const w=img.width*scale,h=img.height*scale;
      x.drawImage(img,(W-w)/2,(H-h)/2,w,h);docName=(name||"Imagem").replace(/\.[^.]+$/,"");dirty=true;render();
      logEvent("arquivo","Abriu imagem no Draw: "+docName)};
    img.onerror=()=>toast("Não foi possível carregar esta imagem (URL ou formato).");img.src=src}
  function applyPixels(fn){snapshot();const l=layer(),x=l.canvas.getContext("2d");
    const img=x.getImageData(0,0,W,H),d=img.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]===0)continue;const[r,g,b]=fn(d[i],d[i+1],d[i+2]);d[i]=r;d[i+1]=g;d[i+2]=b}
    x.putImageData(img,0,0);dirty=true;render()}
  function transformLayer(kind){snapshot();const l=layer();const src=document.createElement("canvas");
    src.width=W;src.height=H;src.getContext("2d").drawImage(l.canvas,0,0);const x=l.canvas.getContext("2d");
    x.clearRect(0,0,W,H);x.save();
    if(kind==="flip-h"){x.translate(W,0);x.scale(-1,1);x.drawImage(src,0,0)}
    else if(kind==="flip-v"){x.translate(0,H);x.scale(1,-1);x.drawImage(src,0,0)}
    else{x.translate(W/2,H/2);x.rotate(kind==="rot90"?Math.PI/2:-Math.PI/2);
      x.drawImage(src,-W/2,-H/2)}
    x.restore();dirty=true;render()}
  const menus={
    "Arquivo":[{label:"Novo desenho",fn:()=>confirmBox("Novo desenho","Descartar o desenho atual?",
        [{label:"Cancelar"},{label:"Novo",cls:"danger",fn:()=>{reset();docName="Desenho sem título";render()}}])},
      {label:"Abrir do Files…",fn:()=>{const files=allFiles().filter(f=>/\.(draw|png|jpg|jpeg|gif|webp)$/i.test(f.node.name));
        modal("Abrir no Draw",files.length?files.map((f,i)=>`<button class="side-item" data-f="${i}">▦ ${esc(f.path.join("/"))}</button>`).join("")
          :'<p class="muted">Nenhuma imagem ou desenho no Files.</p>',null);
        $$("[data-f]").forEach(b=>b.onclick=()=>{const f=files[+b.dataset.f];$("#modal-root").innerHTML="";
          if(/\.draw$/i.test(f.node.name))openDrawData(f.node.content,f.node.name);else openImageSrc(f.node.content,f.node.name)})}},
      {label:"Enviar imagem…",fn:()=>{const inp=document.createElement("input");inp.type="file";inp.accept="image/*";
        inp.onchange=()=>{const f=inp.files[0];if(f)readAsDataURL(f).then(u=>openImageSrc(u,f.name))};inp.click()}},
      {label:"Salvar (.draw + PNG)",fn:saveDraw},
      {label:"Baixar PNG",fn:()=>{downloadData(docName+".png",exportPNGData());logEvent("download","PNG do Draw: "+docName)}},
      {label:"Imprimir",fn:()=>{const f=document.createElement("iframe");f.style.display="none";
        f.srcdoc=`<img src="${exportPNGData()}" style="max-width:100%">`;document.body.append(f);
        f.onload=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),1000)}}}],
    "Editar":[{label:"Desfazer",fn:()=>{const s=undoStack.pop();if(s)restoreSnap(s,redoStack)}},
      {label:"Refazer",fn:()=>{const s=redoStack.pop();if(s)restoreSnap(s,undoStack)}},
      {label:"Limpar camada",fn:()=>{snapshot();layer().canvas.getContext("2d").clearRect(0,0,W,H);dirty=true;render()}}],
    "Imagem":[{label:"Inverter cores",fn:()=>applyPixels((r,g,b)=>[255-r,255-g,255-b])},
      {label:"Tons de cinza",fn:()=>applyPixels((r,g,b)=>{const v=Math.round(.299*r+.587*g+.114*b);return[v,v,v]})},
      {label:"Espelhar horizontal",fn:()=>transformLayer("flip-h")},
      {label:"Espelhar vertical",fn:()=>transformLayer("flip-v")},
      {label:"Rotacionar 90°",fn:()=>transformLayer("rot90")},
      {label:"Tamanho do canvas…",fn:()=>modal("Tamanho do canvas",
        `<label>Largura</label><input type="number" data-w value="${W}"><label>Altura</label><input type="number" data-h value="${H}">`,ov=>{
        const nw=Math.max(200,Math.min(2400,+$("[data-w]",ov).value||W)),nh=Math.max(200,Math.min(2400,+$("[data-h]",ov).value||H));
        layers.forEach(l=>{const c=document.createElement("canvas");c.width=nw;c.height=nh;
          c.getContext("2d").drawImage(l.canvas,0,0);l.canvas=c});W=nw;H=nh;dirty=true;render()})}],
    "Camada":[{label:"Nova camada",fn:()=>{layers.push(newLayer("Camada "+layers.length));active=layers.length-1;dirty=true;render()}},
      {label:"Duplicar camada",fn:()=>duplicateLayer()},
      {label:"Excluir camada",fn:()=>deleteLayer()},
      {label:"Achatar e baixar PNG",fn:()=>downloadData(docName+".png",exportPNGData())}],
    "Exibir":[{label:"Grade ligar/desligar",fn:()=>{grid=!grid;$("[data-grid]",win.body).checked=grid;render()}},
      {label:"Zoom 50%",fn:()=>setZoom(.5)},{label:"Zoom 100%",fn:()=>setZoom(1)}]};
  function duplicateLayer(){const src=layer();const l=newLayer(src.name+" cópia");
    l.canvas.getContext("2d").drawImage(src.canvas,0,0);l.opacity=src.opacity;l.visible=src.visible;l.x=src.x+16;l.y=src.y+16;
    layers.splice(active+1,0,l);active++;dirty=true;render()}
  function deleteLayer(){if(layers.length<=1)return toast("É preciso pelo menos uma camada.");
    layers.splice(active,1);active=Math.max(0,active-1);dirty=true;render()}
  function setZoom(z){zoom=z;$("[data-zoom]",win.body).value=Math.round(z*100);
    $("[data-zoomval]",win.body).textContent=Math.round(z*100)+"%";render()}
  $$("[data-menu]",win.body).forEach(b=>b.onclick=e=>{const r=b.getBoundingClientRect();contextMenu(r.left,r.bottom+4,menus[b.dataset.menu])});
  $$("[data-tool]",win.body).forEach(b=>b.onclick=()=>{tool=b.dataset.tool;render()});
  $("[data-color]",win.body).oninput=e=>color=e.target.value;
  $("[data-size]",win.body).oninput=e=>{size=+e.target.value;$("[data-sizeval]",win.body).textContent=size+"px"};
  $("[data-opacity]",win.body).oninput=e=>opacity=e.target.value/100;
  $("[data-hardness]",win.body).oninput=e=>hardness=+e.target.value;
  $("[data-zoom]",win.body).oninput=e=>setZoom(e.target.value/100);
  $("[data-grid]",win.body).onchange=e=>{grid=e.target.checked;render()};
  win.body.addEventListener("click",e=>{
    const a=e.target.closest("[data-a]")?.dataset.a;
    if(a==="undo"){const s=undoStack.pop();if(s)restoreSnap(s,redoStack)}
    if(a==="redo"){const s=redoStack.pop();if(s)restoreSnap(s,undoStack)}
    if(a==="save")saveDraw();
    if(a==="png")downloadData(docName+".png",exportPNGData());
    const l=e.target.closest("[data-l]")?.dataset.l;
    if(l==="add"){layers.push(newLayer("Camada "+layers.length));active=layers.length-1;dirty=true;render()}
    if(l==="dup")duplicateLayer();
    if(l==="del")deleteLayer();
    if(l==="up"&&active<layers.length-1){[layers[active],layers[active+1]]=[layers[active+1],layers[active]];active++;dirty=true;render()}
    if(l==="down"&&active>0){[layers[active],layers[active-1]]=[layers[active-1],layers[active]];active--;dirty=true;render()}});
  if(Array.isArray(arg)){const n=nodeAt(arg);if(n){addRecent(arg);
      if(/\.draw$/i.test(n.name))openDrawData(n.content,n.name);
      else if(/^(data:|https?:)/.test(n.content||""))openImageSrc(n.content,n.name);
      else toast("Este arquivo não guarda a imagem (só registro). Envie a imagem de novo no Draw.")}}
  else if(arg&&arg.src)openImageSrc(arg.src,arg.name);
  render();logEvent("app","Abriu o Draw");
}

/* ---------- Photos — fase 3 ---------- */
const GENERATED_PHOTOS=[
  {id:"gen:aurora",name:"Aurora gerada",generated:true,origin:"Gerada pelo sistema",
   grad:"linear-gradient(150deg,#0b2a4a,#126e82,#3aa17e,#f2c879)"},
  {id:"gen:sol",name:"Pôr do sol gerado",generated:true,origin:"Gerada pelo sistema",
   grad:"linear-gradient(160deg,#2b1055,#7597de,#ff7e5f,#feb47b)"},
  {id:"gen:oceano",name:"Oceano gerado",generated:true,origin:"Gerada pelo sistema",
   grad:"linear-gradient(170deg,#02111b,#073b5c,#0e7c86,#7fd1c0)"},
  {id:"gen:floresta",name:"Floresta gerada",generated:true,origin:"Gerada pelo sistema",
   grad:"linear-gradient(155deg,#0d2818,#14532d,#3f7d4e,#cfe8a8)"}];
function buildPhotos(win,arg){
  let stored=load("photos",[]),favs=new Set(load("photoFavs",[])),hidden=new Set(load("photoHidden",[]));
  let query="",sort="data",onlyFav=false,viewIndex=-1,zoom=1,rot=0,slideTimer=null,slideMs=3000;
  const saveStored=()=>save("photos",stored);
  const saveFavs=()=>save("photoFavs",[...favs]);
  function items(){let list=[...fsMedia("Pictures",["png","jpg","jpeg","gif","webp","bmp","svg"]),
      ...stored,...GENERATED_PHOTOS.filter(g=>!hidden.has(g.id))];
    list=list.filter(i=>!query||i.name.toLowerCase().includes(query));
    if(onlyFav)list=list.filter(i=>favs.has(i.id));
    list.sort((a,b)=>sort==="nome"?a.name.localeCompare(b.name):(b.created||0)-(a.created||0));
    return list}
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>Photos</strong><span class="spacer"></span>
      <input type="search" placeholder="Buscar por nome…" data-q>
      <select data-sort><option value="data">Mais recentes</option><option value="nome">Nome</option></select>
      <button class="btn small" data-a="fav">★ Favoritas</button>
      <label class="btn small">Enviar imagem<input type="file" accept="image/*" multiple hidden data-upload></label>
      <button class="btn small" data-a="url">Imagem por URL</button>
      <button class="btn small" data-a="slides">▶ Slides</button></div>
    <div class="main-pane" data-main></div>
    <div class="statusbar"><span data-status></span><span>Uploads até 800 KB ficam salvos no navegador</span></div></div>`;
  const main=$("[data-main]",win.body);
  function thumbHTML(it){return it.generated
    ?`<span class="photo-thumb" style="background:${it.grad}"></span>`
    :it.src?`<img class="photo-thumb" src="${esc(it.src)}" alt="">`
    :`<span class="photo-thumb photo-record">▦</span>`}
  function render(){clearInterval(slideTimer);slideTimer=null;viewIndex=-1;
    const list=items();
    $("[data-status]",win.body).textContent=list.length+" imagem(ns)"+(onlyFav?" favorita(s)":"");
    if(!list.length){main.innerHTML=`<div class="start-screen"><h2>Nenhuma foto ainda</h2>
      <p class="muted">Envie imagens suas ou adicione por URL. Imagens salvas pelo Draw em Pictures aparecem aqui.</p></div>`;return}
    main.innerHTML=`<div class="photo-grid">${list.map((it,i)=>`
      <button class="photo-item" data-i="${i}">${thumbHTML(it)}
      <span>${favs.has(it.id)?"★ ":""}${esc(it.name)}</span>
      <span class="muted small">${esc(it.origin||"")}</span></button>`).join("")}</div>`;
    $$("[data-i]",main).forEach(b=>b.onclick=()=>openViewer(list,+b.dataset.i))}
  function openViewer(list,i){viewIndex=i;zoom=1;rot=0;const it=list[i];if(!it)return;
    main.innerHTML=`<div class="viewer">
      <div class="toolbar" style="border:none">
        <button class="btn small" data-v="back">← Biblioteca</button><strong>${esc(it.name)}</strong><span class="spacer"></span>
        <button class="btn small" data-v="prev">‹ Anterior</button><button class="btn small" data-v="next">Próxima ›</button>
        <button class="btn small" data-v="zin">Zoom +</button><button class="btn small" data-v="zout">Zoom −</button>
        <button class="btn small" data-v="rot">Rotacionar</button>
        <button class="btn small" data-v="fav">${favs.has(it.id)?"★ Favorita":"☆ Favoritar"}</button>
        <button class="btn small" data-v="wall">Papel de parede</button>
        <button class="btn small" data-v="draw">Abrir no Draw</button>
        <button class="btn small" data-v="dl">Baixar</button>
        <button class="btn small" data-v="info">Informações</button>
        <button class="btn small danger" data-v="del">Excluir</button></div>
      <div class="viewer-stage">${it.generated
        ?`<div class="viewer-img" style="background:${it.grad};width:min(860px,92%);aspect-ratio:3/2"></div>`
        :it.src?`<img class="viewer-img" src="${esc(it.src)}" alt="${esc(it.name)}">`
        :`<div class="start-screen"><h3>Só registro</h3><p class="muted">Este arquivo foi enviado grande demais e o conteúdo não ficou guardado. Envie a imagem de novo aqui no Photos (até 800 KB).</p></div>`}
      </div>
      <div class="row" style="justify-content:center"><span class="muted small">${i+1} de ${list.length} · ${esc(it.origin||"")}</span></div></div>`;
    const img=$(".viewer-img",main);
    const applyT=()=>{if(img)img.style.transform=`scale(${zoom}) rotate(${rot}deg)`};
    if(img&&img.tagName==="IMG")img.onload=()=>{it._w=img.naturalWidth;it._h=img.naturalHeight};
    $$("[data-v]",main).forEach(b=>b.onclick=()=>{const v=b.dataset.v;
      if(v==="back")render();
      if(v==="prev")openViewer(list,(i-1+list.length)%list.length);
      if(v==="next")openViewer(list,(i+1)%list.length);
      if(v==="zin"){zoom=Math.min(4,zoom+.25);applyT()}
      if(v==="zout"){zoom=Math.max(.25,zoom-.25);applyT()}
      if(v==="rot"){rot=(rot+90)%360;applyT()}
      if(v==="fav"){favs.has(it.id)?favs.delete(it.id):favs.add(it.id);saveFavs();openViewer(list,i)}
      if(v==="wall"){if(it.src&&it.src.startsWith("data:")){settings.wallCustom=it.src;settings.wall="custom";
          saveSettings();applySettings();logEvent("config","Papel de parede: foto "+it.name);toast("Papel de parede definido.")}
        else toast("Só imagens enviadas (guardadas no navegador) viram papel de parede.")}
      if(v==="draw"){if(it.src)openApp("draw",{src:it.src,name:it.name});else toast("Sem conteúdo de imagem para abrir no Draw.")}
      if(v==="dl"){if(it.src&&it.src.startsWith("data:"))downloadData(it.name,it.src);
        else if(it.src)window.open(it.src,"_blank");else toast("Nada para baixar: só há o registro.")}
      if(v==="info")modal("Informações da foto",`<p><strong>Nome:</strong> ${esc(it.name)}</p>
        <p><strong>Origem:</strong> ${esc(it.origin||"—")}</p>
        <p><strong>Dimensões:</strong> ${it._w?it._w+"×"+it._h:"não disponíveis"}</p>
        <p><strong>Tamanho guardado:</strong> ${it.src?Math.round(it.src.length/1024)+" KB":"só registro"}</p>
        <p><strong>Data:</strong> ${it.created?new Date(it.created).toLocaleString("pt-BR"):"—"}</p>`,null);
      if(v==="del")confirmBox("Excluir foto","Mover esta imagem para a lixeira ou removê-la da biblioteca?",
        [{label:"Cancelar"},{label:"Excluir",cls:"danger",fn:()=>{
          if(it.path)moveNodeToTrash(it.path);
          else if(it.generated){hidden.add(it.id);save("photoHidden",[...hidden])}
          else{stored=stored.filter(s=>s.id!==it.id);saveStored()}
          favs.delete(it.id);saveFavs();logEvent("arquivo","Excluiu foto "+it.name);render()}}]);
    })}
  function startSlides(){const list=items();if(!list.length)return toast("Nenhuma foto para apresentar.");
    let i=0;const show=()=>{openViewer(list,i);
      const bar=$(".toolbar",main);const ctl=el("span","row",
        `<button class="btn small" data-sl="pause">⏸ Pausar slides</button>
         <select data-sl="ms">${[2000,3000,5000,8000].map(ms=>`<option value="${ms}" ${ms===slideMs?"selected":""}>${ms/1000}s</option>`).join("")}</select>`);
      bar.append(ctl);
      $("[data-sl=pause]",ctl).onclick=()=>{clearInterval(slideTimer);slideTimer=null;render()};
      $("[data-sl=ms]",ctl).onchange=e=>{slideMs=+e.target.value;restart()}};
    const restart=()=>{clearInterval(slideTimer);
      slideTimer=setInterval(()=>{i=(i+1)%list.length;show()},slideMs)};
    show();restart();logEvent("app","Apresentação de slides no Photos")}
  $("[data-q]",win.body).oninput=e=>{query=e.target.value.trim().toLowerCase();render()};
  $("[data-sort]",win.body).onchange=e=>{sort=e.target.value;render()};
  win.body.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
    if(a==="fav"){onlyFav=!onlyFav;render()}
    if(a==="slides")startSlides();
    if(a==="url")modal("Imagem por URL",'<label>Endereço da imagem</label><input type="text" placeholder="https://…"><label>Nome</label><input type="text" placeholder="Minha imagem">',ov=>{
      const[url,name]=$$("input",ov).map(i=>i.value.trim());
      if(!/^https?:\/\//.test(url))return toast("Informe um endereço http(s) válido."),false;
      stored.unshift({id:uid(),name:name||url.split("/").pop()||"Imagem",src:url,origin:"URL",created:Date.now()});
      saveStored();logEvent("arquivo","Adicionou foto por URL");render()})});
  $("[data-upload]",win.body).onchange=async e=>{
    for(const f of e.target.files){
      if(f.size>800000){toast(f.name+" passa de 800 KB e não foi guardada.");continue}
      const url=await readAsDataURL(f);
      saveToFolder("Pictures",f.name,url);logEvent("arquivo","Enviou foto "+f.name)}
    render()};
  win.onCleanup=()=>clearInterval(slideTimer);
  if(Array.isArray(arg)){const list=items();const i=list.findIndex(x=>x.path&&x.path.join("/")===arg.join("/"));
    if(i>=0)openViewer(list,i);else render()}else render();
  logEvent("app","Abriu o Photos");
}

/* ---------- Music — fase 3 ---------- */
const GENERATED_TRACKS=[
  {id:"gen:amanhecer",name:"Amanhecer (gerada)",artist:"Nexa OS · WebAudio",generated:true,origin:"Gerada pelo sistema",
   notes:[[523,.4],[587,.4],[659,.4],[784,.8],[659,.4],[587,.4],[523,1.2]]},
  {id:"gen:rio",name:"Rio calmo (gerada)",artist:"Nexa OS · WebAudio",generated:true,origin:"Gerada pelo sistema",
   notes:[[392,.6],[440,.6],[494,.6],[440,.6],[392,1.2],[330,.6],[392,1.6]]},
  {id:"gen:noite",name:"Noite estrelada (gerada)",artist:"Nexa OS · WebAudio",generated:true,origin:"Gerada pelo sistema",
   notes:[[659,.5],[784,.5],[880,.5],[784,.5],[659,.5],[587,.5],[523,1.4]]}];
function trackDuration(t){return t.notes?t.notes.reduce((a,n)=>a+n[1],0):0}
function buildMusic(win,arg){
  let stored=load("music",[]),stations=load("radio",[]),favs=new Set(load("musicFavs",[]));
  let session=[],tab="biblioteca",current=null,playing=false,queue=[],repeat="off",shuffle=false;
  let audio=new Audio();audio.preload="metadata";
  let actx=null,genStart=0,genOffset=0,genTimer=null,genNodes=[];
  const saveStored=()=>save("music",stored),saveFavs=()=>save("musicFavs",[...favs]);
  function tracks(){return[...GENERATED_TRACKS,...fsMedia("Music",["mp3","wav","ogg","m4a"])
    .map(t=>({...t,artist:t.origin})),...stored,...session]}
  win.body.innerHTML=`<div class="app-col">
    <div class="ribbon-tabs">${[["tocando","Tocando agora"],["biblioteca","Biblioteca"],["favoritos","Favoritos"],["radio","Rádio (suas URLs)"]]
      .map(([k,l],i)=>`<button data-tab="${k}" class="${i===1?"sel":""}">${l}</button>`).join("")}</div>
    <div class="toolbar">
      <label class="btn small">Enviar áudio<input type="file" accept="audio/*" multiple hidden data-upload></label>
      <button class="btn small" data-a="url">Áudio por URL</button>
      <span class="muted small">Até ~1,5 MB fica guardado; maior toca só nesta sessão.</span></div>
    <div class="main-pane" data-main></div>
    <div class="player-bar">
      <div class="cover" data-cover>♪</div>
      <div class="player-info"><strong data-title>Nenhuma faixa</strong><div class="muted small" data-artist>Escolha uma faixa da biblioteca</div>
        <div class="row"><span data-cur>0:00</span><input type="range" min="0" max="1000" value="0" data-seek style="flex:1"><span data-dur>0:00</span></div></div>
      <div class="player-controls">
        <button class="btn small" data-p="shuffle" title="Aleatório">⇄</button>
        <button class="btn small" data-p="prev">⏮</button>
        <button class="btn primary" data-p="play">▶</button>
        <button class="btn small" data-p="next">⏭</button>
        <button class="btn small" data-p="repeat" title="Repetir">↻</button>
        <button class="btn small" data-p="mute">🔊</button>
        <input type="range" min="0" max="100" value="80" data-vol title="Volume">
      </div></div></div>`;
  const main=$("[data-main]",win.body);
  function coverGrad(name){let h=0;for(const c of name)h=(h*31+c.charCodeAt(0))%360;
    return`linear-gradient(135deg,hsl(${h},70%,45%),hsl(${(h+70)%360},70%,60%))`}
  function render(){
    $$("[data-tab]",win.body).forEach(b=>b.classList.toggle("sel",b.dataset.tab===tab));
    if(tab==="radio"){
      main.innerHTML=`<h3 style="margin-top:0">Rádio pelas suas URLs</h3>
        <p class="muted small">Sem estações inventadas: adicione o endereço de um stream de áudio seu.</p>
        <div class="row"><input type="text" data-rname placeholder="Nome da estação" style="flex:1">
        <input type="text" data-rurl placeholder="https://…/stream" style="flex:2">
        <button class="btn small primary" data-radd>Adicionar</button></div>
        <div data-stations style="margin-top:12px"></div>`;
      const box=$("[data-stations]",main);
      if(!stations.length)box.innerHTML='<p class="muted">Nenhuma estação adicionada.</p>';
      stations.forEach((s,i)=>{const r=el("div","set-row",
        `<span>◉ <strong>${esc(s.name)}</strong> <span class="muted small">${esc(s.url)}</span></span>
         <span><button class="btn small" data-play>▶ Ouvir</button> <button class="btn small danger" data-del>Excluir</button></span>`);
        $("[data-play]",r).onclick=()=>playTrack({id:"radio:"+i,name:s.name,artist:"Rádio (sua URL)",src:s.url,origin:"Rádio"},[s]);
        $("[data-del]",r).onclick=()=>{stations.splice(i,1);save("radio",stations);render()};
        box.append(r)});
      $("[data-radd]",main).onclick=()=>{const name=$("[data-rname]",main).value.trim(),url=$("[data-rurl]",main).value.trim();
        if(!name||!/^https?:\/\//.test(url))return toast("Informe nome e endereço http(s) do stream.");
        stations.push({name,url});save("radio",stations);render()};
      return}
    let list=tracks();if(tab==="favoritos")list=list.filter(t=>favs.has(t.id));
    if(tab==="tocando"&&current)list=[current,...list.filter(t=>t.id!==current.id)];
    if(!list.length){main.innerHTML='<div class="start-screen"><h2>Nada por aqui</h2><p class="muted">Envie um áudio, adicione por URL ou favorite uma faixa.</p></div>';return}
    main.innerHTML=`<table class="file-list"><tr><th></th><th>Faixa</th><th>Origem</th><th></th></tr>
      ${list.map((t,i)=>`<tr data-i="${i}" class="${current&&current.id===t.id?"sel":""}">
        <td><span class="cover sm" style="background:${coverGrad(t.name)}">${esc(t.name.slice(0,1).toUpperCase())}</span></td>
        <td><strong>${esc(t.name)}</strong><div class="muted small">${esc(t.artist||t.origin||"")}${t.generated?" · tons gerados por código":""}</div></td>
        <td>${esc(t.origin||"")}</td>
        <td><button class="btn small" data-fav>${favs.has(t.id)?"★":"☆"}</button>
            <button class="btn small" data-info>Info</button>
            ${t.generated?"":'<button class="btn small danger" data-del>Excluir</button>'}</td></tr>`).join("")}</table>`;
    $$("[data-i]",main).forEach(tr=>{const t=list[+tr.dataset.i];
      tr.ondblclick=()=>playTrack(t,list);
      tr.onclick=e=>{if(e.target.closest("button"))return;playTrack(t,list)};
      $("[data-fav]",tr).onclick=()=>{favs.has(t.id)?favs.delete(t.id):favs.add(t.id);saveFavs();render()};
      $("[data-info]",tr).onclick=()=>modal("Informações da faixa",
        `<p><strong>Nome:</strong> ${esc(t.name)}</p><p><strong>Artista/origem:</strong> ${esc(t.artist||t.origin||"—")}</p>
         <p><strong>Duração:</strong> ${t.generated?fmtTime(trackDuration(t)):"ver no player ao tocar"}</p>
         <p><strong>Fonte:</strong> ${t.generated?"melodia gerada com WebAudio":t.sessionOnly?"arquivo desta sessão (não guardado)":esc(t.origin||"")}</p>`,null);
      const del=$("[data-del]",tr);if(del)del.onclick=()=>confirmBox("Excluir faixa","Remover esta faixa da biblioteca?",
        [{label:"Cancelar"},{label:"Excluir",cls:"danger",fn:()=>{
          if(t.path)moveNodeToTrash(t.path);
          stored=stored.filter(s=>s.id!==t.id);session=session.filter(s=>s.id!==t.id);saveStored();render()}}])});
  }
  function stopGenerated(){genNodes.forEach(n=>{try{n.stop()}catch(e){}});genNodes=[];
    clearInterval(genTimer);genTimer=null;if(actx){actx.close().catch(()=>{});actx=null}}
  function playGenerated(t,offset=0){
    stopGenerated();audio.pause();
    actx=new (window.AudioContext||window.webkitAudioContext)();
    const master=actx.createGain();master.gain.value=$("[data-vol]",win.body).value/100;master.connect(actx.destination);
    let at=actx.currentTime+.05,elapsed=0;
    t.notes.forEach(([freq,dur])=>{const end=elapsed+dur;
      if(end>offset){const skip=Math.max(0,offset-elapsed);
        const o=actx.createOscillator(),g=actx.createGain();o.type="sine";o.frequency.value=freq;
        g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.25,at+.03);
        g.gain.setValueAtTime(.25,at+dur-skip-.05);g.gain.linearRampToValueAtTime(0,at+dur-skip);
        o.connect(g);g.connect(master);o.start(at);o.stop(at+dur-skip+.05);genNodes.push(o);at+=dur-skip}
      elapsed=end});
    genStart=performance.now();genOffset=offset;playing=true;updatePlayer();
    genTimer=setInterval(()=>{const cur=genOffset+(performance.now()-genStart)/1000;
      setProgress(cur,trackDuration(t));
      if(cur>=trackDuration(t))onEnded()},200)}
  function playTrack(t,list){
    if(!t.generated&&!t.src)return toast("Esta faixa é só um registro no Files (conteúdo não guardado). Envie o áudio aqui no Music.");
    current=t;queue=list&&list.length?list:tracks();genOffset=0;
    $("[data-title]",win.body).textContent=t.name;
    $("[data-artist]",win.body).textContent=t.artist||t.origin||"";
    $("[data-cover]",win.body).style.background=coverGrad(t.name);
    $("[data-cover]",win.body).textContent=t.name.slice(0,1).toUpperCase();
    logEvent("musica","Tocando "+t.name);
    if(t.generated)playGenerated(t,0);
    else{stopGenerated();audio.src=t.src;audio.volume=$("[data-vol]",win.body).value/100;
      audio.play().then(()=>{playing=true;updatePlayer()}).catch(()=>toast("O navegador não conseguiu tocar este áudio (formato ou URL)."))}
    setNowPlaying(t.name,t.artist||t.origin,true);render()}
  function updatePlayer(){$("[data-p=play]",win.body).textContent=playing?"⏸":"▶";
    $("[data-p=shuffle]",win.body).classList.toggle("primary",shuffle);
    $("[data-p=repeat]",win.body).textContent=repeat==="one"?"↻¹":"↻";
    $("[data-p=repeat]",win.body).classList.toggle("primary",repeat!=="off");
    if(current)setNowPlaying(current.name,current.artist||current.origin,playing)}
  function setProgress(cur,dur){$("[data-cur]",win.body).textContent=fmtTime(cur);
    $("[data-dur]",win.body).textContent=dur&&isFinite(dur)?fmtTime(dur):"—";
    if(dur&&isFinite(dur))$("[data-seek]",win.body).value=Math.round(cur/dur*1000)}
  function step(dir){if(!queue.length)queue=tracks();if(!current)return playTrack(queue[0],queue);
    let i=queue.findIndex(t=>t.id===current.id);
    i=shuffle?Math.floor(Math.random()*queue.length):(i+dir+queue.length)%queue.length;
    playTrack(queue[i],queue)}
  function onEnded(){if(repeat==="one"&&current)return playTrack(current,queue);
    if(repeat==="off"&&queue.length&&current&&queue[queue.length-1].id===current.id&&!shuffle){
      playing=false;updatePlayer();setProgress(0,current.generated?trackDuration(current):audio.duration);return}
    step(1)}
  audio.addEventListener("timeupdate",()=>{if(current&&!current.generated)setProgress(audio.currentTime,audio.duration)});
  audio.addEventListener("loadedmetadata",()=>setProgress(0,audio.duration));
  audio.addEventListener("ended",onEnded);
  audio.addEventListener("play",()=>{playing=true;updatePlayer()});
  audio.addEventListener("pause",()=>{if(current&&!current.generated){playing=false;updatePlayer()}});
  win.body.addEventListener("click",e=>{
    const tabBtn=e.target.closest("[data-tab]");if(tabBtn){tab=tabBtn.dataset.tab;render();return}
    const a=e.target.closest("[data-a]")?.dataset.a;
    if(a==="url")modal("Áudio por URL",'<label>Endereço do áudio</label><input type="text" placeholder="https://…/musica.mp3"><label>Nome</label><input type="text" placeholder="Minha faixa">',ov=>{
      const[url,name]=$$("input",ov).map(i=>i.value.trim());
      if(!/^https?:\/\//.test(url))return toast("Informe um endereço http(s) válido."),false;
      stored.unshift({id:uid(),name:name||url.split("/").pop()||"Faixa",artist:"URL",src:url,origin:"URL",created:Date.now()});
      saveStored();render()});
    const p=e.target.closest("[data-p]")?.dataset.p;if(!p)return;
    if(p==="play"){if(!current){const list=tracks();if(list.length)playTrack(list[0],list);return}
      if(current.generated){if(playing){genOffset=genOffset+(performance.now()-genStart)/1000;stopGenerated();playing=false}
        else playGenerated(current,genOffset)}
      else if(audio.paused)audio.play();else audio.pause();
      updatePlayer()}
    if(p==="next")step(1);if(p==="prev")step(-1);
    if(p==="shuffle"){shuffle=!shuffle;updatePlayer()}
    if(p==="repeat"){repeat=repeat==="off"?"all":repeat==="all"?"one":"off";updatePlayer()}
    if(p==="mute"){audio.muted=!audio.muted;e.target.closest("[data-p]").textContent=audio.muted?"🔇":"🔊"}});
  $("[data-seek]",win.body).oninput=e=>{if(!current)return;const ratio=e.target.value/1000;
    if(current.generated)playGenerated(current,ratio*trackDuration(current));
    else if(isFinite(audio.duration))audio.currentTime=ratio*audio.duration};
  $("[data-vol]",win.body).oninput=e=>{audio.volume=e.target.value/100};
  $("[data-upload]",win.body).onchange=async e=>{
    for(const f of e.target.files){
      if(f.size<=1500000){const url=await readAsDataURL(f);
        saveToFolder("Music",f.name,url);logEvent("arquivo","Enviou áudio "+f.name)}
      else{session.unshift({id:uid(),name:f.name,artist:"Nesta sessão",src:URL.createObjectURL(f),
        origin:"Upload (sessão)",sessionOnly:true,created:Date.now()});
        toast(f.name+" é grande: toca só nesta sessão, sem guardar.")}}
    tab="biblioteca";render()};
  win.onCleanup=()=>{audio.pause();stopGenerated();setNowPlaying("","",false)};
  render();updatePlayer();
  if(Array.isArray(arg)){const t=tracks().find(x=>x.path&&x.path.join("/")===arg.join("/"));
    if(t)playTrack(t,tracks())}
  logEvent("app","Abriu o Music");
}

/* ---------- Video — fase 3 ---------- */
function buildVideo(win,arg){
  let stored=load("videos",[]),favs=new Set(load("videoFavs",[])),session=[],current=null,demoTimer=null,demoT=0,demoPlaying=false;
  const saveStored=()=>save("videos",stored),saveFavs=()=>save("videoFavs",[...favs]);
  const DEMO={id:"gen:demo",name:"Demonstração gerada",origin:"Gerada pelo sistema",demo:true,created:0};
  function items(){return[DEMO,...fsMedia("Videos",["mp4","webm","mov","ogv"]),...stored,...session]}
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>Video</strong><span class="spacer"></span>
      <label class="btn small">Enviar vídeo<input type="file" accept="video/*" multiple hidden data-upload></label>
      <button class="btn small" data-a="url">Vídeo por URL</button></div>
    <div class="video-stage" data-stage>
      <div class="start-screen" style="color:#fff"><h2>Nenhum vídeo selecionado</h2>
      <p>Escolha um vídeo da biblioteca, envie um arquivo ou veja a demonstração gerada por código.</p></div>
    </div>
    <div class="player-bar">
      <div class="player-info"><strong data-title>—</strong>
        <div class="row"><span data-cur>0:00</span><input type="range" min="0" max="1000" value="0" data-seek style="flex:1"><span data-dur>0:00</span></div></div>
      <div class="player-controls">
        <button class="btn primary" data-p="play">▶</button>
        <input type="range" min="0" max="100" value="80" data-vol title="Volume">
        <select data-speed title="Velocidade">${[.5,.75,1,1.25,1.5,2].map(s=>`<option value="${s}" ${s===1?"selected":""}>${s}×</option>`).join("")}</select>
        <button class="btn small" data-p="pip">Miniplayer</button>
        <button class="btn small" data-p="full">Tela cheia</button>
      </div></div>
    <div class="main-pane" data-main style="flex:none;max-height:38%"></div></div>`;
  const stage=$("[data-stage]",win.body),main=$("[data-main]",win.body);let video=null;
  function render(){const list=items();
    main.innerHTML=`<table class="file-list"><tr><th>Vídeo</th><th>Origem</th><th></th></tr>
      ${list.map((t,i)=>`<tr data-i="${i}" class="${current&&current.id===t.id?"sel":""}">
        <td>▶ <strong>${esc(t.name)}</strong>${t.demo?' <span class="muted small">animação em canvas, sem arquivo de terceiros</span>':""}</td>
        <td>${esc(t.origin||"")}</td>
        <td><button class="btn small" data-fav>${favs.has(t.id)?"★":"☆"}</button>
            <button class="btn small" data-info>Info</button>
            ${t.demo?"":'<button class="btn small danger" data-del>Excluir</button>'}</td></tr>`).join("")}</table>
      <p class="muted small">Vídeos enviados tocam nesta sessão (arquivos grandes não cabem no armazenamento local).
      Por URL ficam salvos na biblioteca.</p>`;
    $$("[data-i]",main).forEach(tr=>{const t=list[+tr.dataset.i];
      tr.onclick=e=>{if(e.target.closest("button"))return;play(t)};
      $("[data-fav]",tr).onclick=()=>{favs.has(t.id)?favs.delete(t.id):favs.add(t.id);saveFavs();render()};
      $("[data-info]",tr).onclick=()=>modal("Informações do vídeo",
        `<p><strong>Nome:</strong> ${esc(t.name)}</p><p><strong>Origem:</strong> ${esc(t.origin||"—")}</p>
         <p><strong>Fonte:</strong> ${t.demo?"animação gerada em canvas":t.sessionOnly?"arquivo desta sessão":t.src?"URL ou conteúdo guardado":"só registro no Files"}</p>`,null);
      const del=$("[data-del]",tr);if(del)del.onclick=()=>confirmBox("Excluir vídeo","Remover da biblioteca?",
        [{label:"Cancelar"},{label:"Excluir",cls:"danger",fn:()=>{
          if(t.path)moveNodeToTrash(t.path);
          stored=stored.filter(s=>s.id!==t.id);session=session.filter(s=>s.id!==t.id);saveStored();render()}}])})}
  function setProgress(cur,dur){$("[data-cur]",win.body).textContent=fmtTime(cur);
    $("[data-dur]",win.body).textContent=dur&&isFinite(dur)?fmtTime(dur):"—";
    if(dur&&isFinite(dur))$("[data-seek]",win.body).value=Math.round(cur/dur*1000)}
  function stopDemo(){cancelAnimationFrame(demoTimer);demoTimer=null;demoPlaying=false}
  function playDemo(){stopDemo();video=null;
    stage.innerHTML='<canvas data-demo width="960" height="540" style="width:100%;height:100%;display:block"></canvas>';
    const c=$("[data-demo]",stage),x=c.getContext("2d");demoPlaying=true;demoT=0;
    const balls=Array.from({length:26},(_,i)=>({x:Math.random()*960,y:Math.random()*540,
      vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,r:14+Math.random()*38,h:(i*37)%360}));
    let last=performance.now();
    const frame=now=>{if(!demoPlaying)return;const dt=Math.min(50,now-last);last=now;demoT+=dt/1000;
      const g=x.createLinearGradient(0,0,960,540);g.addColorStop(0,"#0b2a4a");g.addColorStop(.6,"#126e82");g.addColorStop(1,"#3aa17e");
      x.fillStyle=g;x.fillRect(0,0,960,540);
      balls.forEach(b=>{b.x+=b.vx;b.y+=b.vy;if(b.x<b.r||b.x>960-b.r)b.vx*=-1;if(b.y<b.r||b.y>540-b.r)b.vy*=-1;
        x.beginPath();x.arc(b.x,b.y,b.r,0,Math.PI*2);x.fillStyle=`hsla(${b.h},80%,65%,.55)`;x.fill()});
      x.fillStyle="#fff";x.font="700 44px system-ui";x.textAlign="center";
      x.fillText("◆ Nexa OS",480,260);x.font="24px system-ui";
      x.fillText("Demonstração gerada por código (canvas)",480,300);
      setProgress(demoT%30,30);demoTimer=requestAnimationFrame(frame)};
    demoTimer=requestAnimationFrame(frame);
    $("[data-p=play]",win.body).textContent="⏸";logEvent("video","Demonstração gerada do Video")}
  function play(t){
    if(!t.demo&&!t.src)return toast("Este vídeo é só um registro no Files (conteúdo não guardado). Envie o vídeo aqui no Video.");
    current=t;$("[data-title]",win.body).textContent=t.name;render();
    if(t.demo)return playDemo();
    stopDemo();
    stage.innerHTML='<video data-video style="width:100%;height:100%;display:block;background:#000" playsinline></video>';
    video=$("[data-video]",stage);video.src=t.src;
    video.volume=$("[data-vol]",win.body).value/100;video.playbackRate=+$("[data-speed]",win.body).value;
    video.addEventListener("timeupdate",()=>setProgress(video.currentTime,video.duration));
    video.addEventListener("loadedmetadata",()=>setProgress(0,video.duration));
    video.addEventListener("play",()=>$("[data-p=play]",win.body).textContent="⏸");
    video.addEventListener("pause",()=>$("[data-p=play]",win.body).textContent="▶");
    video.play().catch(()=>toast("O navegador não conseguiu tocar este vídeo (formato ou URL)."));
    logEvent("video","Tocando "+t.name)}
  win.body.addEventListener("click",e=>{
    const a=e.target.closest("[data-a]")?.dataset.a;
    if(a==="url")modal("Vídeo por URL",'<label>Endereço do vídeo (.mp4/.webm)</label><input type="text" placeholder="https://…/video.mp4"><label>Nome</label><input type="text" placeholder="Meu vídeo">',ov=>{
      const[url,name]=$$("input",ov).map(i=>i.value.trim());
      if(!/^https?:\/\//.test(url))return toast("Informe um endereço http(s) válido."),false;
      stored.unshift({id:uid(),name:name||url.split("/").pop()||"Vídeo",src:url,origin:"URL",created:Date.now()});
      saveStored();render()});
    const p=e.target.closest("[data-p]")?.dataset.p;if(!p)return;
    if(p==="play"){if(!current)return play(DEMO);
      if(current.demo){if(demoPlaying){stopDemo();$("[data-p=play]",win.body).textContent="▶"}else playDemo()}
      else if(video)video.paused?video.play():video.pause()}
    if(p==="full"){const el2=video||stage;if(el2.requestFullscreen)el2.requestFullscreen().catch(()=>toast("Tela cheia não disponível."))}
    if(p==="pip"){if(video&&document.pictureInPictureEnabled)video.requestPictureInPicture().catch(()=>toast("Miniplayer não disponível para este vídeo."));
      else toast("Miniplayer (picture-in-picture) não suportado aqui.")}});
  $("[data-seek]",win.body).oninput=e=>{if(video&&isFinite(video.duration))video.currentTime=e.target.value/1000*video.duration};
  $("[data-vol]",win.body).oninput=e=>{if(video)video.volume=e.target.value/100};
  $("[data-speed]",win.body).onchange=e=>{if(video)video.playbackRate=+e.target.value};
  $("[data-upload]",win.body).onchange=e=>{
    [...e.target.files].forEach(f=>session.unshift({id:uid(),name:f.name,src:URL.createObjectURL(f),
      origin:"Upload (sessão)",sessionOnly:true,created:Date.now()}));
    render();if(session.length)play(session[0])};
  win.onCleanup=()=>{stopDemo();if(video)video.pause()};
  render();
  if(Array.isArray(arg)){const t=items().find(x=>x.path&&x.path.join("/")===arg.join("/"));if(t)play(t)}
  logEvent("app","Abriu o Video");
}

/* ---------- PDF — fase 3 ---------- */
function pdfEscapeText(s){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/[^\x20-\x7E\n]/g,"?").replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)")}
function makePDF(title,text){
  const wrap=(line,max)=>{const out=[];let cur="";
    line.split(/\s+/).filter(Boolean).forEach(w=>{if((cur+" "+w).trim().length>max){if(cur)out.push(cur);cur=w}else cur=(cur+" "+w).trim()});
    out.push(cur);return out};
  let lines=[];if(title)lines.push(...wrap(title,70),"");
  String(text||"").split("\n").forEach(l=>lines.push(...(l.trim()?wrap(l,92):[""])));
  const perPage=44,pages=[];
  for(let i=0;i<lines.length;i+=perPage)pages.push(lines.slice(i,i+perPage));
  if(!pages.length)pages.push([""]);
  const objects=[];const add=s=>{objects.push(s);return objects.length};
  const fontId=3,pagesId=2;let nextId=4;const pageIds=[],contentIds=[];
  pages.forEach(()=>{pageIds.push(nextId++);contentIds.push(nextId++)});
  objects[0]="<< /Type /Catalog /Pages 2 0 R >>";
  objects[1]=`<< /Type /Pages /Kids [${pageIds.map(id=>id+" 0 R").join(" ")}] /Count ${pages.length} >>`;
  objects[2]="<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  pages.forEach((pageLines,pi)=>{
    objects[pageIds[pi]-1]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentIds[pi]} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >>`;
    const stream=["BT /F1 12 Tf 50 790 Td 16 TL",
      ...pageLines.map((l,i)=>(i?"T* ":"")+`(${pdfEscapeText(l)}) Tj`),"ET"].join("\n");
    objects[contentIds[pi]-1]=`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`});
  let out="%PDF-1.4\n";const offsets=[];
  objects.forEach((body,i)=>{offsets[i]=out.length;out+=`${i+1} 0 obj\n${body}\nendobj\n`});
  const xrefAt=out.length;
  out+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  offsets.forEach(o=>{out+=String(o).padStart(10,"0")+" 00000 n \n"});
  out+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  return out}
function estimatePdfPages(text){const counts=[...String(text).matchAll(/\/Count\s+(\d+)/g)].map(m=>+m[1]);
  if(counts.length)return Math.max(...counts);
  const pages=(String(text).match(/\/Type\s*\/Page(?![s])/g)||[]).length;
  return pages||null}
function buildPDF(win,arg){
  let stored=load("pdfs",[]),current=null,blobUrl=null,zoom="page-fit";
  const saveStored=()=>save("pdfs",stored);
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>PDF</strong><span class="spacer"></span>
      <label class="btn small">Abrir PDF do dispositivo<input type="file" accept="application/pdf,.pdf" hidden data-upload></label>
      <button class="btn small" data-a="create">Criar PDF de texto</button>
      <select data-zoom title="Zoom do visualizador">
        <option value="page-fit">Ajustar página</option><option value="page-width">Largura</option>
        <option value="50">50%</option><option value="100">100%</option><option value="150">150%</option></select>
      <button class="btn small" data-a="print">Imprimir</button>
      <button class="btn small" data-a="tab">Nova guia</button>
      <button class="btn small" data-a="dl">Baixar original</button></div>
    <div class="split" style="flex:1"><aside class="sidebar" data-list></aside>
      <div class="pdf-stage" data-stage>
        <div class="start-screen"><h2>Nenhum PDF aberto</h2>
        <p class="muted">Abra um PDF do dispositivo ou da lista. A visualização usa o leitor nativo do navegador.</p>
        <p class="muted small">Sem biblioteca externa, não há edição de PDF existente nem assistente de IA aqui —
        mas você pode criar um PDF simples a partir de texto.</p></div>
      </div></div>
    <div class="statusbar"><span data-status>Pronto</span><span>Guardados até ~1,5 MB; maiores só nesta sessão</span></div></div>`;
  const list=$("[data-list]",win.body),stage=$("[data-stage]",win.body);
  function fsPdfs(){return fsMedia("Documents",["pdf"]).concat(fsMedia("Downloads",["pdf"]))
    .map(t=>({id:t.id,name:t.name,origin:t.origin,path:t.path,created:t.created,
      data:t.src&&t.src.startsWith("data:")?t.src:"",size:t.record?t.record.length:0}))}
  function allItems(){return[...fsPdfs(),...stored]}
  function renderList(){const items=allItems();
    list.innerHTML="<h5>PDFS</h5>"+(items.length?"":'<p class="muted small">Nenhum PDF salvo.</p>');
    items.forEach(it=>{const b=el("button","side-item"+(current&&current.id===it.id?" sel":""),
      `▤ <span>${esc(it.name)}</span>`);
      b.onclick=()=>openItem(it);list.append(b);
      const del=el("button","btn small danger","Excluir");
      del.onclick=()=>confirmBox("Excluir PDF","Remover este PDF da lista?",
        [{label:"Cancelar"},{label:"Excluir",cls:"danger",fn:()=>{
          if(it.path)moveNodeToTrash(it.path);
          stored=stored.filter(s=>s.id!==it.id);saveStored();renderList()}}]);
      list.append(del)})}
  function showBlob(blob,name){if(blobUrl)URL.revokeObjectURL(blobUrl);
    blobUrl=URL.createObjectURL(blob);
    stage.innerHTML=`<iframe data-frame title="${esc(name)}" src="${blobUrl}#zoom=${zoom}"></iframe>`;
    $("[data-status]",win.body).textContent=name+" · "+Math.round(blob.size/1024)+" KB";
    logEvent("arquivo","Abriu PDF "+name)}
  function openItem(it){current=it;renderList();
    if(it.data){showBlob(dataURLtoBlob(it.data),it.name);
      if(it.pagesEst)$("[data-status]",win.body).textContent+=` · ~${it.pagesEst} página(s) (estimativa)`}
    else if(it.sessionBlob)showBlob(it.sessionBlob,it.name);
    else{$("[data-status]",win.body).textContent=it.name+" é só um registro (conteúdo não guardado).";
      toast("Este PDF é só um registro no Files. Abra o arquivo de novo aqui no PDF.")}}
  async function openFile(f){const buf=await f.arrayBuffer();
    const text=new TextDecoder("latin1").decode(new Uint8Array(buf.slice(0,2000000)));
    const pagesEst=estimatePdfPages(text);
    const blob=new Blob([buf],{type:"application/pdf"});
    if(f.size<=1500000){const data=await readAsDataURL(f);
      const item={id:uid(),name:f.name,origin:"Dispositivo",created:Date.now(),size:f.size,pagesEst,data};
      stored.unshift(item);saveStored();current=item;renderList();showBlob(blob,f.name);
      saveToFolder("Documents",f.name,data)}
    else{current={id:uid(),name:f.name,origin:"Sessão",created:Date.now(),size:f.size,pagesEst,sessionBlob:blob};
      renderList();showBlob(blob,f.name);
      toast("PDF grande: fica só nesta sessão, sem guardar.")}
    if(pagesEst)$("[data-status]",win.body).textContent+=` · ~${pagesEst} página(s) (estimativa)`}
  $("[data-upload]",win.body).onchange=e=>{const f=e.target.files[0];if(f)openFile(f)};
  $("[data-zoom]",win.body).onchange=e=>{zoom=e.target.value;
    const fr=$("[data-frame]",stage);if(fr&&blobUrl)fr.src=blobUrl+"#zoom="+zoom};
  win.body.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
    if(a==="print"){const fr=$("[data-frame]",stage);
      if(fr)try{fr.contentWindow.focus();fr.contentWindow.print()}catch(err){toast("Use o botão de imprimir do visualizador.")}
      else toast("Abra um PDF primeiro.")}
    if(a==="tab"){if(blobUrl)window.open(blobUrl,"_blank");else toast("Abra um PDF primeiro.")}
    if(a==="dl"){if(current&&current.data)downloadData(current.name,current.data);
      else if(current&&current.sessionBlob)downloadBlob(current.name,current.sessionBlob);
      else toast("Nada para baixar: abra um PDF com conteúdo guardado.")}
    if(a==="create")modal("Criar PDF de texto",
      '<label>Título</label><input type="text" value="Documento Nexa OS"><label>Texto</label><textarea rows="9" placeholder="Escreva o conteúdo…"></textarea>',
      ov=>{const title=$("input",ov).value.trim()||"Documento";
        const text=$("textarea",ov).value;
        const pdf=makePDF(title,text);
        const blob=new Blob([pdf],{type:"application/pdf"});
        const name=title.replace(/[^\wÀ-ÿ -]/g,"").trim().replace(/\s+/g,"-")+".pdf";
        downloadBlob(name,blob);
        const rd=new FileReader();rd.onload=()=>{const item={id:uid(),name,origin:"Criado no Nexa OS",
          created:Date.now(),size:blob.size,pagesEst:estimatePdfPages(pdf),data:rd.result};
          stored.unshift(item);saveStored();saveToFolder("Documents",name,rd.result);
          current=item;renderList();showBlob(blob,name);
          logEvent("arquivo","Criou PDF "+name)};
        rd.readAsDataURL(blob);toast("PDF criado e baixado.")})});
  win.onCleanup=()=>{if(blobUrl)URL.revokeObjectURL(blobUrl)};
  renderList();
  if(Array.isArray(arg)){const it=allItems().find(x=>x.path&&x.path.join("/")===arg.join("/"));
    if(it)openItem(it);else{const n=nodeAt(arg);
      if(n&&/^(data:)/.test(n.content||"")){current={id:uid(),name:n.name,data:n.content,origin:"Files"};
        showBlob(dataURLtoBlob(n.content),n.name)}}}
  logEvent("app","Abriu o PDF");
}

/* ---------- Fase 4: Browser, Connect, Mail, Pods, Workspaces (tudo local, sem conta) ---------- */
const CATALOG_WEB={Wikipedia:"https://pt.wikipedia.org","Wayback Machine":"https://web.archive.org",Excalidraw:"https://excalidraw.com",Penpot:"https://penpot.app",NPR:"https://www.npr.org","BBC News":"https://www.bbc.com/news","Bleacher Report":"https://bleacherreport.com"};
function searchURL(engine,q){const e=encodeURIComponent(q);
  return engine==="bing"?"https://www.bing.com/search?q="+e:engine==="google"?"https://www.google.com/search?q="+e:"https://html.duckduckgo.com/html/?q="+e}
function normalizeBrowserInput(input,engine="duck"){
  const s=String(input||"").trim();if(!s)return"nexa:home";
  if(s==="nexa:home"||s==="about:home")return"nexa:home";
  if(/^https?:\/\//i.test(s))return s;
  if(/^localhost(:\d+)?(\/\S*)?$/i.test(s)||/^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/\S*)?$/.test(s))return"http://"+s;
  if(!/\s/.test(s)&&/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#]\S*)?$/i.test(s))return"https://"+s;
  return searchURL(engine,s);
}
function hostOf(url){try{return new URL(url).hostname}catch(e){return url}}
function buildBrowser(win,arg){
  let st=load("browser",null);
  if(!st||!Array.isArray(st.tabs))st={favs:[],history:[],engine:"duck",home:"nexa:home",tabs:[],active:null};
  st.favs=st.favs||[];st.history=st.history||[];st.engine=st.engine||"duck";st.home=st.home||"nexa:home";
  const persist=()=>save("browser",{favs:st.favs,history:st.history.slice(0,200),engine:st.engine,home:st.home,
    tabs:st.tabs.map(t=>({id:t.id,url:t.url,title:t.title,hist:t.hist,idx:t.idx})),active:st.active});
  function newTab(url){const t={id:uid(),url:url||st.home,title:"Nova aba",hist:[url||st.home],idx:0};st.tabs.push(t);st.active=t.id;return t}
  if(!st.tabs.length)newTab(st.home);
  st.tabs.forEach(t=>{if(!Array.isArray(t.hist)||!t.hist.length){t.hist=[t.url||st.home];t.idx=0}});
  if(!st.tabs.some(t=>t.id===st.active))st.active=st.tabs[0].id;
  const tab=()=>st.tabs.find(t=>t.id===st.active)||st.tabs[0];
  let panel="",loadTimer=null;
  win.body.innerHTML=`<div class="app-col">
    <div class="browser-tabs" data-tabs></div>
    <div class="toolbar">
      <button class="btn small" data-a="back" title="Voltar">←</button>
      <button class="btn small" data-a="fwd" title="Avançar">→</button>
      <button class="btn small" data-a="reload" title="Recarregar">↻</button>
      <button class="btn small" data-a="home" title="Página inicial">⌂</button>
      <input type="text" data-addr placeholder="Endereço ou busca…" style="flex:1" aria-label="Endereço">
      <button class="btn small" data-a="fav" title="Favoritar">☆</button>
      <button class="btn small" data-a="external" title="Abrir em nova guia do navegador real">Nova guia ↗</button>
      <button class="btn small" data-a="shortcut" title="Salvar atalho em Downloads">Salvar atalho</button>
    </div>
    <div class="toolbar">
      <button class="btn small" data-panel="favs">Favoritos</button>
      <button class="btn small" data-panel="history">Histórico</button>
      <button class="btn small" data-panel="config">Configurações</button>
      <span class="muted small">Ctrl+T nova aba · Ctrl+L endereço · Ctrl+W fechar aba (com foco nesta janela)</span>
    </div>
    <div data-panelbox></div>
    <div class="notice hidden" data-notice></div>
    <div class="browser-stage" data-stage></div>
    <div class="statusbar"><span data-status>Pronto</span><span class="muted">Sites podem bloquear a incorporação em iframe; use “Nova guia ↗”.</span></div></div>`;
  const stage=$("[data-stage]",win.body),addr=$("[data-addr]",win.body),status=$("[data-status]",win.body);
  function titleFor(url){return url==="nexa:home"?"Página inicial":hostOf(url)}
  function renderTabs(){const box=$("[data-tabs]",win.body);box.innerHTML="";
    st.tabs.forEach(t=>{const b=el("button","browser-tab"+(t.id===st.active?" sel":""),
      `<span>${esc(t.title||titleFor(t.url))}</span><span data-close="${t.id}" title="Fechar aba">✕</span>`);
      b.onclick=e=>{if(e.target.closest("[data-close]")){closeTab(t.id);return}st.active=t.id;persist();render()};
      box.append(b)});
    const add=el("button","btn small","+ Nova aba");add.onclick=()=>{newTab(st.home);persist();render()};box.append(add)}
  function closeTab(id){st.tabs=st.tabs.filter(t=>t.id!==id);
    if(!st.tabs.length)newTab(st.home);
    if(!st.tabs.some(t=>t.id===st.active))st.active=st.tabs[st.tabs.length-1].id;
    persist();render()}
  function navigate(raw,push=true){
    const t=tab();const url=normalizeBrowserInput(raw,st.engine);
    t.url=url;t.title=titleFor(url);
    if(push){t.hist=t.hist.slice(0,t.idx+1);t.hist.push(url);t.idx=t.hist.length-1}
    if(url!=="nexa:home"){st.history=[{url,title:t.title,t:Date.now()},...st.history.filter(h=>h.url!==url)].slice(0,200)}
    persist();render();logEvent("browser","Visitou "+(url==="nexa:home"?"página inicial":hostOf(url)))}
  function renderPanel(){const box=$("[data-panelbox]",win.body);
    if(!panel){box.innerHTML="";return}
    if(panel==="favs"){box.innerHTML=`<div class="browser-panel"><strong>Favoritos</strong>
      ${st.favs.length?st.favs.map((f,i)=>`<div class="row"><button class="side-item" data-fav="${i}" style="flex:1">★ ${esc(f.title)} <span class="muted small">${esc(f.url)}</span></button>
        <button class="btn small danger" data-favdel="${i}">Excluir</button></div>`).join(""):'<p class="muted">Nenhum favorito. Use ☆ na barra de endereço.</p>'}</div>`;
      $$("[data-fav]",box).forEach(b=>b.onclick=()=>navigate(st.favs[+b.dataset.fav].url));
      $$("[data-favdel]",box).forEach(b=>b.onclick=()=>{st.favs.splice(+b.dataset.favdel,1);persist();render()})}
    else if(panel==="history"){box.innerHTML=`<div class="browser-panel"><div class="row between"><strong>Histórico local</strong>
      <button class="btn small danger" data-clearhist>Limpar histórico</button></div>
      <input type="search" placeholder="Buscar no histórico…" data-hq style="width:100%;margin:8px 0">
      <div data-hlist></div></div>`;
      const draw=q=>{const list=st.history.filter(h=>(h.title+h.url).toLowerCase().includes(q.toLowerCase()));
        $("[data-hlist]",box).innerHTML=list.length?list.map(h=>
          `<button class="side-item" data-hurl="${esc(h.url)}">${esc(h.title)} <span class="muted small">${esc(h.url)} · ${new Date(h.t).toLocaleString("pt-BR")}</span></button>`).join("")
          :'<p class="muted">Nada no histórico.</p>';
        $$("[data-hurl]",box).forEach(b=>b.onclick=()=>navigate(b.dataset.hurl))};
      draw("");$("[data-hq]",box).oninput=e=>draw(e.target.value);
      $("[data-clearhist]",box).onclick=()=>{st.history=[];persist();render();toast("Histórico local limpo.")}}
    else{box.innerHTML=`<div class="browser-panel"><strong>Configurações do Browser local</strong>
      <label>Busca <select data-engine>
        <option value="duck" ${st.engine==="duck"?"selected":""}>DuckDuckGo</option>
        <option value="bing" ${st.engine==="bing"?"selected":""}>Bing</option>
        <option value="google" ${st.engine==="google"?"selected":""}>Google</option></select></label>
      <label>Página inicial <input type="text" data-home value="${esc(st.home)}" placeholder="nexa:home ou https://…"></label>
      <div class="row"><button class="btn small" data-savecfg>Salvar</button>
      <button class="btn small danger" data-cleardata>Limpar dados do navegador local</button></div>
      <p class="muted small">Favoritos, histórico e abas ficam só neste navegador (localStorage), sem conta nem sincronização.</p></div>`;
      $("[data-savecfg]",box).onclick=()=>{st.engine=$("[data-engine]",box).value;
        st.home=normalizeBrowserInput($("[data-home]",box).value||"nexa:home",st.engine);persist();toast("Configurações salvas.")};
      $("[data-cleardata]",box).onclick=()=>confirmBox("Limpar dados locais","Apagar favoritos, histórico e abas salvas do Browser?",
        [{label:"Cancelar"},{label:"Limpar",cls:"danger",fn:()=>{st.favs=[];st.history=[];st.tabs=[];newTab(st.home);persist();render();toast("Dados locais do Browser limpos.")}}])}}
  function render(){
    renderTabs();renderPanel();const t=tab();
    addr.value=t.url==="nexa:home"?"":t.url;
    $("[data-a=fav]",win.body).textContent=st.favs.some(f=>f.url===t.url)?"★":"☆";
    $("[data-a=back]",win.body).disabled=t.idx<=0;
    $("[data-a=fwd]",win.body).disabled=t.idx>=t.hist.length-1;
    const notice=$("[data-notice]",win.body);notice.classList.add("hidden");clearTimeout(loadTimer);
    if(t.url==="nexa:home"){
      status.textContent="Página inicial do Nexa OS";
      stage.innerHTML=`<div class="browser-home"><div class="splash-logo small">◆</div><h2>Nexa OS</h2>
        <form data-home-search style="display:flex;gap:8px;justify-content:center;margin:16px auto;max-width:560px">
          <input type="search" data-home-q placeholder="Buscar na web ou digitar endereço…" style="flex:1;padding:12px 16px;border-radius:999px;border:1px solid rgba(120,140,160,.4)">
          <button class="btn primary" type="submit">Buscar</button></form>
        <p class="muted">Atalhos:</p>
        <div class="cards">${[["Wikipedia","https://pt.wikipedia.org"],["DuckDuckGo","https://duckduckgo.com"],
          ["OpenStreetMap","https://www.openstreetmap.org"],["Arquivo da web","https://web.archive.org"],
          ["Excalidraw","https://excalidraw.com"],["Penpot","https://penpot.app"]]
          .map(([n,u])=>`<button class="start-card" data-short="${u}"><span class="g">◎</span><strong>${n}</strong><span class="muted small">${hostOf(u)}</span></button>`).join("")}</div>
        ${st.favs.length?`<h3>Favoritos</h3><div class="row" style="justify-content:center;flex-wrap:wrap">${st.favs.map(f=>
          `<button class="chip" data-short="${esc(f.url)}">★ ${esc(f.title)}</button>`).join("")}</div>`:""}
        <p class="muted small">Alguns sites bloqueiam abrir dentro de outro site (iframe). Se ficar em branco, use “Nova guia ↗”.</p></div>`;
      $$("[data-short]",stage).forEach(b=>b.onclick=()=>navigate(b.dataset.short));
      const hf=$("[data-home-search]",stage);
      if(hf)hf.onsubmit=e=>{e.preventDefault();const q=$("[data-home-q]",stage).value.trim();if(q)navigate(q)};
      return;
    }
    status.textContent="Carregando "+hostOf(t.url)+"…";
    stage.innerHTML="";
    const frame=el("iframe","browser-frame");
    frame.setAttribute("sandbox","allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals");
    frame.setAttribute("referrerpolicy","no-referrer");
    frame.title=t.title;frame.src=t.url;
    let loaded=false;
    const showBlocked=()=>{
      if(loaded||tab().url!==t.url)return;
      status.textContent="Não abriu dentro do Browser: "+hostOf(t.url);
      notice.innerHTML=`<strong>Este site não permite abrir dentro do Browser</strong>
        <span>Ele bloqueia incorporação em outro site (iframe), então a área abaixo pode ficar em branco.
        Isso é uma proteção do próprio site — o Nexa OS não contorna esse bloqueio.</span>
        <span class="row" style="margin-top:8px">
          <button class="btn small primary" data-open-ext>Abrir em nova guia ↗</button>
          <button class="btn small" data-retry>Tentar de novo</button>
          <button class="btn small" data-gohome>Página inicial</button>
        </span>`;
      notice.classList.remove("hidden");
      const b=$("[data-open-ext]",notice);if(b)b.onclick=()=>window.open(t.url,"_blank","noopener");
      const r=$("[data-retry]",notice);if(r)r.onclick=()=>render();
      const h=$("[data-gohome]",notice);if(h)h.onclick=()=>navigate(st.home);
    };
    frame.addEventListener("load",()=>{
      // Páginas bloqueadas por X-Frame-Options costumam disparar load com documento vazio;
      // só confirmamos sucesso se der para ler algo ou após um instante sem erro visível.
      let blank=false;
      try{
        const d=frame.contentDocument;
        if(d&&(!d.body||!d.body.children.length)&&!d.title)blank=true;
      }catch(e){/* origem cruzada: carregou de verdade */}
      if(blank){setTimeout(showBlocked,700);return}
      loaded=true;status.textContent=hostOf(t.url);
      notice.classList.add("hidden");clearTimeout(loadTimer);
    });
    frame.addEventListener("error",showBlocked);
    loadTimer=setTimeout(showBlocked,5000);
    stage.append(frame);
  }
  addr.addEventListener("keydown",e=>{if(e.key==="Enter")navigate(addr.value)});
  win.body.addEventListener("keydown",e=>{
    if(!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
    if(k==="t"){e.preventDefault();newTab(st.home);persist();render()}
    if(k==="l"){e.preventDefault();addr.focus();addr.select()}
    if(k==="w"){e.preventDefault();closeTab(st.active)}});
  win.body.addEventListener("click",e=>{
    const p=e.target.closest("[data-panel]")?.dataset.panel;
    if(p){panel=panel===p?"":p;renderPanel();return}
    const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;const t=tab();
    if(a==="back"&&t.idx>0){t.idx--;t.url=t.hist[t.idx];t.title=titleFor(t.url);persist();render()}
    if(a==="fwd"&&t.idx<t.hist.length-1){t.idx++;t.url=t.hist[t.idx];t.title=titleFor(t.url);persist();render()}
    if(a==="reload")render();
    if(a==="home")navigate(st.home);
    if(a==="external"){if(t.url==="nexa:home")toast("Abra um site primeiro.");else window.open(t.url,"_blank","noopener")}
    if(a==="fav"){const i=st.favs.findIndex(f=>f.url===t.url);
      if(i>=0)st.favs.splice(i,1);else if(t.url!=="nexa:home")st.favs.unshift({url:t.url,title:t.title});
      persist();render()}
    if(a==="shortcut"){if(t.url==="nexa:home")return toast("Abra um site primeiro.");
      const name=(t.title||"atalho").replace(/[^\wÀ-ÿ -]/g,"").trim()||"atalho";
      const content="[InternetShortcut]\nURL="+t.url+"\n";
      saveToFolder("Downloads",name+".url",content);download(name+".url",content);
      toast("Atalho salvo em Downloads e registrado em Settings › Downloads.")}});
  win.onCleanup=()=>clearTimeout(loadTimer);
  render();
  if(typeof arg==="string"&&arg)navigate(arg);
  else if(Array.isArray(arg)){const n=nodeAt(arg);
    if(n){const m=String(n.content||"").match(/^URL=(.+)$/m);
      if(m)navigate(m[1].trim());else if(/\.html$/i.test(n.name)){const t=tab();t.url="nexa:home";render();
        stage.innerHTML="";const f=el("iframe","browser-frame");f.setAttribute("sandbox","allow-scripts");
        f.srcdoc=n.content||"";stage.append(f);addr.value=arg.join("/");status.textContent="Arquivo local: "+arg.join("/")}}}
  else if(arg&&arg.url)navigate(arg.url);
  logEvent("app","Abriu o Browser");
}

/* ---------- Connect (comunidade local) ---------- */
function validateConnectData(o){
  if(!o||typeof o!=="object")return{ok:false,error:"Arquivo não é um objeto JSON."};
  if(!Array.isArray(o.channels)||!Array.isArray(o.posts))return{ok:false,error:"Faltam canais ou posts."};
  for(const c of o.channels)if(!c.id||!c.name)return{ok:false,error:"Canal sem id ou nome."};
  for(const p of o.posts)if(!p.id||!p.channel||typeof p.body!=="string")return{ok:false,error:"Post inválido."};
  return{ok:true,channels:o.channels.length,posts:o.posts.length};
}
function buildConnect(win){
  let st=load("connect",null);
  if(!st||!Array.isArray(st.channels)){
    st={channels:[{id:"geral",name:"geral",desc:"Conversa geral da comunidade local",own:false},
                  {id:"avisos",name:"avisos",desc:"Avisos do sistema",own:false}],
      posts:[
        {id:uid(),channel:"avisos",author:"Nexa OS (sistema)",system:true,own:false,pinned:true,likes:0,liked:false,
         body:"Bem-vindo ao Connect! Esta é uma comunidade LOCAL, de demonstração: canais, posts e comentários ficam só neste navegador, sem servidor e sem outras pessoas de verdade. Exporte em JSON para levar seus dados.",
         t:Date.now()-3600000,comments:[]},
        {id:uid(),channel:"geral",author:"Nexa OS (sistema)",system:true,own:false,pinned:false,likes:0,liked:false,
         body:"Publique como "+(settings.guestName||"Convidado")+", crie canais, curta e comente. Posts de exemplo são do sistema e estão rotulados — nenhuma pessoa real foi inventada aqui.",
         t:Date.now()-1800000,comments:[]}],
      profile:{bio:""}};
    save("connect",st);
  }
  st.profile=st.profile||{bio:""};
  let channel=st.channels[0]?.id||"geral",q="",view="feed";
  const persist=()=>save("connect",st);
  const me=()=>settings.guestName||"Convidado";
  win.body.innerHTML=`<div class="app-col">
    <div class="notice">Comunidade <strong>local</strong> neste navegador — sem servidor, sem conta e sem outras pessoas.
    Conectar gente de verdade exige backend (fase futura).</div>
    <div class="split" style="flex:1">
      <aside class="sidebar" data-side></aside>
      <div class="main-pane" data-main></div>
    </div></div>`;
  const side=$("[data-side]",win.body),main=$("[data-main]",win.body);
  function renderSide(){
    const initials=me().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase()||"C";
    side.innerHTML=`<div class="profile-box"><span class="avatar">${esc(initials)}</span>
      <strong>${esc(me())}</strong><div class="muted small">${esc(st.profile.bio||"Perfil local")}</div>
      <div class="muted small">${st.posts.filter(p=>p.own).length} posts · ${st.channels.length} canais</div>
      <button class="btn small" data-a="profile">Editar perfil</button></div>
      <h5>CANAIS</h5>
      ${st.channels.map(c=>`<button class="side-item ${view==="feed"&&channel===c.id?"sel":""}" data-ch="${c.id}"># ${esc(c.name)}
        <span class="muted small">${st.posts.filter(p=>p.channel===c.id).length}</span></button>`).join("")}
      <button class="btn small" data-a="newchannel">+ Novo canal</button>
      <h5>DADOS</h5>
      <button class="side-item" data-a="export">Exportar JSON</button>
      <label class="side-item" style="cursor:pointer">Importar JSON<input type="file" accept=".json,application/json" hidden data-import></label>`;
    $$("[data-ch]",side).forEach(b=>b.onclick=()=>{channel=b.dataset.ch;view="feed";render()});
    $("[data-a=profile]",side).onclick=()=>modal("Perfil local",
      `<label>Nome (vale para todo o Nexa OS)</label><input type="text" value="${esc(me())}" data-name>
       <label>Bio</label><textarea rows="3" data-bio>${esc(st.profile.bio||"")}</textarea>`,ov=>{
      const name=$("[data-name]",ov).value.trim();if(name){settings.guestName=name;saveSettings();applySettings()}
      st.profile.bio=$("[data-bio]",ov).value.trim();persist();render();toast("Perfil local salvo.")});
    $("[data-a=newchannel]",side).onclick=()=>modal("Novo canal local",
      '<label>Nome</label><input type="text" placeholder="meu-canal"><label>Descrição</label><input type="text">',ov=>{
      const[name,desc]=$$("input",ov).map(i=>i.value.trim());
      if(!name)return toast("Dê um nome ao canal."),false;
      const c={id:uid(),name:name.replace(/^#/,""),desc,own:true};st.channels.push(c);channel=c.id;persist();
      logEvent("connect","Criou canal #"+c.name);render()},"Criar");
    $("[data-a=export]",side).onclick=()=>{
      const data=JSON.stringify({app:"nexa-connect",exportedAt:new Date().toISOString(),channels:st.channels,posts:st.posts,profile:st.profile},null,2);
      saveToFolder("Documents","connect-local.json",data);download("connect-local.json",data,"application/json");
      toast("Connect exportado para Documents e baixado.")};
    $("[data-import]",side).onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{
      let obj;try{obj=JSON.parse(t)}catch(err){return toast("JSON inválido.")}
      const v=validateConnectData(obj);if(!v.ok)return toast("Importação recusada: "+v.error);
      confirmBox("Importar Connect",`Substituir a comunidade local por ${v.channels} canais e ${v.posts} posts do arquivo?`,
        [{label:"Cancelar"},{label:"Importar",cls:"primary",fn:()=>{st={channels:obj.channels,posts:obj.posts,profile:obj.profile||{bio:""}};
          channel=st.channels[0]?.id;persist();render();toast("Connect importado.")}}])})};
  }
  function postCard(p){
    const card=el("div","post-card");
    card.innerHTML=`<div class="row"><span class="avatar sm">${esc(p.author.slice(0,1).toUpperCase())}</span>
      <strong>${esc(p.author)}</strong>${p.system?'<span class="phase-tag">sistema · demonstração local</span>':""}
      ${p.pinned?'<span class="phase-tag">fixado</span>':""}
      <span class="muted small">${new Date(p.t).toLocaleString("pt-BR")}</span><span class="spacer"></span>
      <button class="btn small" data-pin>${p.pinned?"Desfixar":"Fixar"}</button>
      ${p.own?'<button class="btn small" data-edit>Editar</button><button class="btn small danger" data-del>Excluir</button>':""}</div>
      <p>${esc(p.body).replace(/\n/g,"<br>")}</p>
      <div class="row"><button class="btn small ${p.liked?"primary":""}" data-like>♥ ${p.likes||0}</button>
      <span class="muted small">${(p.comments||[]).length} comentário(s)</span></div>
      <div data-comments>${(p.comments||[]).map(c=>`<div class="comment"><strong>${esc(c.author)}</strong>
        <span class="muted small">${new Date(c.t).toLocaleString("pt-BR")}</span><div>${esc(c.body)}</div></div>`).join("")}</div>
      <div class="row"><input type="text" placeholder="Comentar como ${esc(me())}…" data-comment style="flex:1">
      <button class="btn small" data-send>Comentar</button></div>`;
    $("[data-like]",card).onclick=()=>{p.liked=!p.liked;p.likes=(p.likes||0)+(p.liked?1:-1);persist();render()};
    $("[data-pin]",card).onclick=()=>{p.pinned=!p.pinned;persist();render()};
    const ed=$("[data-edit]",card);if(ed)ed.onclick=()=>modal("Editar post",
      `<label>Texto</label><textarea rows="5">${esc(p.body)}</textarea>`,ov=>{
      const v=$("textarea",ov).value.trim();if(!v)return false;p.body=v;persist();render()});
    const del=$("[data-del]",card);if(del)del.onclick=()=>confirmBox("Excluir post","Excluir este post local?",
      [{label:"Cancelar"},{label:"Excluir",cls:"danger",fn:()=>{st.posts=st.posts.filter(x=>x!==p);persist();render()}}]);
    const send=()=>{const inp=$("[data-comment]",card);const v=inp.value.trim();if(!v)return;
      p.comments=p.comments||[];p.comments.push({id:uid(),author:me(),body:v,t:Date.now()});persist();render()};
    $("[data-send]",card).onclick=send;
    $("[data-comment]",card).addEventListener("keydown",e=>{if(e.key==="Enter")send()});
    return card;
  }
  function render(){
    renderSide();const ch=st.channels.find(c=>c.id===channel)||st.channels[0];if(!ch){main.innerHTML='<p class="muted">Nenhum canal.</p>';return}
    channel=ch.id;
    main.innerHTML=`<div class="row between"><div><h3 style="margin:0"># ${esc(ch.name)}</h3>
      <div class="muted small">${esc(ch.desc||"Canal local")}</div></div>
      <div class="row">${ch.own?'<button class="btn small" data-a="rename">Renomear</button><button class="btn small danger" data-a="delchannel">Excluir canal</button>':""}</div></div>
      <div class="toolbar" style="border:none;padding-left:0"><input type="search" placeholder="Buscar posts…" data-q value="${esc(q)}" style="flex:1"></div>
      <div class="composer"><textarea rows="3" placeholder="Publicar em #${esc(ch.name)} como ${esc(me())}…" data-body></textarea>
      <div class="row" style="justify-content:flex-end"><button class="btn primary small" data-a="post">Publicar</button></div></div>
      <div data-feed></div>`;
    const feed=$("[data-feed]",main);
    const posts=st.posts.filter(p=>p.channel===ch.id&&(p.body+p.author).toLowerCase().includes(q.toLowerCase()))
      .sort((a,b)=>(b.pinned-a.pinned)||b.t-a.t);
    if(!posts.length)feed.innerHTML='<p class="muted">Nenhum post aqui ainda.</p>';
    posts.forEach(p=>feed.append(postCard(p)));
    $("[data-q]",main).oninput=e=>{q=e.target.value;const pos=e.target.selectionStart;render();
      const inp=$("[data-q]",main);inp.focus();inp.setSelectionRange(pos,pos)};
    $("[data-a=post]",main).onclick=()=>{const v=$("[data-body]",main).value.trim();if(!v)return toast("Escreva algo para publicar.");
      st.posts.unshift({id:uid(),channel:ch.id,author:me(),own:true,system:false,pinned:false,likes:0,liked:false,body:v,t:Date.now(),comments:[]});
      persist();logEvent("connect","Publicou em #"+ch.name);render()};
    const rn=$("[data-a=rename]",main);if(rn)rn.onclick=()=>modal("Renomear canal",
      `<label>Nome</label><input type="text" value="${esc(ch.name)}"><label>Descrição</label><input type="text" value="${esc(ch.desc||"")}">`,ov=>{
      const[name,desc]=$$("input",ov).map(i=>i.value.trim());if(!name)return false;ch.name=name;ch.desc=desc;persist();render()});
    const dc=$("[data-a=delchannel]",main);if(dc)dc.onclick=()=>confirmBox("Excluir canal",
      `Excluir #${ch.name} e seus posts locais?`,[{label:"Cancelar"},{label:"Excluir",cls:"danger",fn:()=>{
      st.channels=st.channels.filter(c=>c!==ch);st.posts=st.posts.filter(p=>p.channel!==ch.id);
      channel=st.channels[0]?.id;persist();render()}}]);
  }
  render();logEvent("app","Abriu o Connect (local)");
}

/* ---------- Mail (correio local) ---------- */
function decodeMimeWord(s){
  return String(s||"").replace(/=\?([^?]+)\?([bqBQ])\?([^?]*)\?=/g,(m,cs,enc,data)=>{
    try{if(enc.toLowerCase()==="b")return decodeURIComponent(escape(atob(data)));
      return decodeURIComponent(data.replace(/_/g," ").replace(/=([0-9A-Fa-f]{2})/g,"%$1"))}catch(e){return data}});
}
function parseEML(text){
  const raw=String(text||"").replace(/\r\n/g,"\n");
  const split=raw.indexOf("\n\n");
  const head=split>=0?raw.slice(0,split):raw, bodyRaw=split>=0?raw.slice(split+2):"";
  const headers={};let last="";
  head.split("\n").forEach(line=>{
    if(/^\s/.test(line)&&last){headers[last]+=" "+line.trim();return}
    const i=line.indexOf(":");if(i>0){last=line.slice(0,i).trim().toLowerCase();headers[last]=line.slice(i+1).trim()}});
  let body=bodyRaw;
  if(/text\/html/i.test(headers["content-type"]||"")||/<html[\s>]/i.test(body))
    body=body.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n\n").replace(/<[^>]+>/g,"")
      .replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");
  if(/quoted-printable/i.test(headers["content-transfer-encoding"]||""))
    body=body.replace(/=\n/g,"").replace(/=([0-9A-Fa-f]{2})/g,(m,h)=>String.fromCharCode(parseInt(h,16)));
  const date=headers.date?Date.parse(headers.date):NaN;
  return{from:decodeMimeWord(headers.from||""),to:decodeMimeWord(headers.to||""),
    subject:decodeMimeWord(headers.subject||"(sem assunto)"),date:isNaN(date)?Date.now():date,
    body:body.trim()};
}
function toEML(m){
  return["From: "+(m.from||""),"To: "+(m.to||""),"Subject: "+(m.subject||""),
    "Date: "+new Date(m.t||Date.now()).toUTCString(),"Content-Type: text/plain; charset=utf-8","",
    m.body||""].join("\r\n");
}
function buildMail(win,arg){
  let st=load("mail",null);
  if(!st||!Array.isArray(st.messages)){
    st={messages:[{id:uid(),box:"entrada",from:"Nexa OS (sistema)",to:"convidado@nexa.local",
      subject:"Bem-vindo ao Mail local",read:false,starred:true,t:Date.now()-3600000,system:true,attachments:[],
      body:"Este é o correio LOCAL do Nexa OS.\n\nMensagens ficam só neste navegador: escrever e “enviar” guarda em Enviados e entrega na sua Entrada quando o destino é local. Nada sai para a internet sem servidor SMTP e conta de verdade — e esta fase nunca pede sua senha nem OAuth.\n\nVocê pode importar e exportar arquivos .eml e anexar arquivos do Files como referência."}],
      settings:{name:"",address:"convidado@nexa.local",signature:""}};
    save("mail",st);
  }
  st.settings=Object.assign({name:"",address:"convidado@nexa.local",signature:""},st.settings||{});
  let box="entrada",q="",selected=null,composing=null;
  const persist=()=>save("mail",st);
  const myName=()=>st.settings.name||settings.guestName||"Convidado";
  const myAddr=()=>st.settings.address||"convidado@nexa.local";
  const BOXES=[["entrada","Entrada"],["enviados","Enviados"],["rascunhos","Rascunhos"],["lixeira","Lixeira"]];
  win.body.innerHTML=`<div class="app-col">
    <div class="notice">Correio <strong>local</strong>: nada é enviado para a internet sem servidor SMTP/conta.
    Nenhuma senha é pedida nesta fase.</div>
    <div class="split" style="flex:1"><aside class="sidebar" data-side></aside>
    <div class="main-pane" data-main></div></div></div>`;
  const side=$("[data-side]",win.body),main=$("[data-main]",win.body);
  function renderSide(){
    side.innerHTML=`<button class="btn primary" data-a="compose" style="width:100%">Escrever</button><h5>CAIXAS</h5>
      ${BOXES.map(([id,label])=>{const list=st.messages.filter(m=>m.box===id);
        const unread=list.filter(m=>!m.read).length;
        return`<button class="side-item ${box===id&&!composing?"sel":""}" data-box="${id}">${label}
          <span class="muted small">${list.length}${unread?" · "+unread+" não lida(s)":""}</span></button>`}).join("")}
      <h5>ARQUIVOS</h5>
      <label class="side-item" style="cursor:pointer">Importar .eml<input type="file" accept=".eml,message/rfc822" hidden data-import></label>
      <button class="side-item" data-a="config">Configurações</button>
      <p class="muted small">Endereço local:<br>${esc(myAddr())}</p>`;
    $$("[data-box]",side).forEach(b=>b.onclick=()=>{box=b.dataset.box;selected=null;composing=null;render()});
    $("[data-a=compose]",side).onclick=()=>startCompose();
    $("[data-a=config]",side).onclick=config;
    $("[data-import]",side).onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>importEML(t,f.name))};
  }
  function importEML(text,name){
    const p=parseEML(text);
    const m={id:uid(),box:"entrada",from:p.from||"(remetente desconhecido)",to:p.to||myAddr(),
      subject:p.subject,body:p.body,t:p.date,read:false,starred:false,attachments:[],imported:name||""};
    st.messages.unshift(m);box="entrada";selected=m.id;composing=null;persist();
    logEvent("mail","Importou .eml "+(name||""));render();toast("Mensagem importada para a Entrada.")}
  function config(){
    modal("Configurações do Mail local",
      `<label>Nome exibido</label><input type="text" data-name value="${esc(st.settings.name)}" placeholder="${esc(settings.guestName||"Convidado")}">
       <label>Endereço local exibido</label><input type="text" data-addr value="${esc(myAddr())}">
       <label>Assinatura</label><textarea rows="3" data-sig>${esc(st.settings.signature||"")}</textarea>
       <p class="muted small">Para e-mail de verdade faltaria um servidor (SMTP/IMAP) ou provedor com OAuth,
       com conta e consentimento próprios. Esta fase não pede senha, não guarda credencial e não envia nada para fora.</p>`,ov=>{
      st.settings.name=$("[data-name]",ov).value.trim();
      st.settings.address=$("[data-addr]",ov).value.trim()||"convidado@nexa.local";
      st.settings.signature=$("[data-sig]",ov).value;persist();render();toast("Configurações locais salvas.")});
  }
  function startCompose(draft){
    composing=draft||{id:uid(),box:"rascunhos",from:myName()+" <"+myAddr()+">",to:"",subject:"",
      body:st.settings.signature?"\n\n"+st.settings.signature:"",t:Date.now(),read:true,starred:false,attachments:[]};
    if(!st.messages.some(m=>m.id===composing.id))st.messages.unshift(composing);
    persist();render();
  }
  function renderCompose(){
    const d=composing;
    main.innerHTML=`<h3 style="margin-top:0">Escrever mensagem local</h3>
      <label class="field">Para <input type="text" data-to value="${esc(d.to)}" placeholder="nome@exemplo.com ou ${esc(myAddr())}"></label>
      <label class="field">Assunto <input type="text" data-subject value="${esc(d.subject)}"></label>
      <div class="toolbar" style="border:none;padding-left:0">
        <button class="btn small" data-fmt="bold"><b>B</b></button>
        <button class="btn small" data-fmt="italic"><i>I</i></button>
        <button class="btn small" data-fmt="underline"><u>U</u></button>
        <button class="btn small" data-a="attach">Anexar do Files</button>
        <span class="muted small" data-draft>Rascunho salvo automaticamente</span></div>
      <div class="mail-editor" contenteditable="true" data-body>${esc(d.body).replace(/\n/g,"<br>")}</div>
      <div data-atts>${(d.attachments||[]).map((a,i)=>`<span class="chip">▣ ${esc(a.name)} (${esc(a.size)})
        <button data-attdel="${i}">✕</button></span>`).join("")}</div>
      <div class="row" style="margin-top:12px">
        <button class="btn primary" data-a="send">Enviar (local)</button>
        <button class="btn" data-a="discard">Descartar rascunho</button>
        <button class="btn" data-a="back">Voltar</button></div>
      <p class="muted small">“Enviar” guarda em Enviados. Se o destino for ${esc(myAddr())} ou outro endereço
      @nexa.local, uma cópia chega na Entrada. Para endereços externos, nada sai deste navegador.</p>`;
    const sync=()=>{d.to=$("[data-to]",main).value;d.subject=$("[data-subject]",main).value;
      d.body=$("[data-body]",main).innerText;d.t=Date.now();persist();
      $("[data-draft]",main).textContent="Rascunho salvo às "+new Date().toLocaleTimeString("pt-BR")};
    ["[data-to]","[data-subject]","[data-body]"].forEach(sel=>$(sel,main).addEventListener("input",sync));
    $$("[data-fmt]",main).forEach(b=>b.onclick=()=>{document.execCommand(b.dataset.fmt);sync()});
    $$("[data-attdel]",main).forEach(b=>b.onclick=()=>{d.attachments.splice(+b.dataset.attdel,1);persist();render()});
    $("[data-a=attach]",main).onclick=()=>{sync();
      const files=allFiles();
      modal("Anexar arquivo do Files",files.length?files.map((f,i)=>
        `<button class="side-item" data-f="${i}">▢ ${esc(f.path.join("/"))} <span class="muted small">${fmtSize(f.node)}</span></button>`).join("")
        :'<p class="muted">Nenhum arquivo no Files.</p>',null);
      $$("[data-f]").forEach(b=>b.onclick=()=>{const f=files[+b.dataset.f];
        d.attachments=d.attachments||[];d.attachments.push({name:f.node.name,size:fmtSize(f.node),path:f.path.join("/")});
        persist();$("#modal-root").innerHTML="";render();
        toast("Anexo registrado como referência local (não é enviado para fora).")})};
    $("[data-a=discard]",main).onclick=()=>confirmBox("Descartar rascunho","Excluir este rascunho?",
      [{label:"Cancelar"},{label:"Descartar",cls:"danger",fn:()=>{st.messages=st.messages.filter(m=>m.id!==d.id);
        composing=null;box="rascunhos";persist();render()}}]);
    $("[data-a=back]",main).onclick=()=>{sync();composing=null;box="rascunhos";render()};
    $("[data-a=send]",main).onclick=()=>{sync();
      if(!d.to.trim())return toast("Informe o destinatário.");
      const sent={...d,id:uid(),box:"enviados",t:Date.now(),read:true};
      st.messages=st.messages.filter(m=>m.id!==d.id);st.messages.unshift(sent);
      const localDest=/@nexa\.local\b/i.test(d.to)||d.to.toLowerCase().includes(myAddr().toLowerCase());
      if(localDest)st.messages.unshift({id:uid(),box:"entrada",from:sent.from,to:d.to,subject:d.subject,
        body:d.body,t:Date.now(),read:false,starred:false,attachments:structuredClone(d.attachments||[])});
      composing=null;box="enviados";selected=sent.id;persist();
      logEvent("mail",localDest?"Mensagem local entregue na Entrada":"Mensagem guardada em Enviados (sem envio externo)");
      render();toast(localDest?"Entregue na sua Entrada (local).":"Guardada em Enviados. Nada saiu para a internet.")};
  }
  function render(){
    renderSide();
    if(composing)return renderCompose();
    const list=st.messages.filter(m=>m.box===box&&
      (m.from+m.to+m.subject+m.body).toLowerCase().includes(q.toLowerCase()))
      .sort((a,b)=>b.t-a.t);
    const sel=st.messages.find(m=>m.id===selected&&m.box===box);
    main.innerHTML=`<div class="toolbar" style="border:none;padding-left:0">
      <input type="search" placeholder="Buscar mensagens…" data-q value="${esc(q)}" style="flex:1"></div>
      <div class="mail-split">
      <div class="mail-list">${list.length?list.map(m=>`<button class="mail-item ${sel&&sel.id===m.id?"sel":""} ${m.read?"":"unread"}" data-id="${m.id}">
        <span>${m.starred?"★":"☆"} <strong>${esc(box==="enviados"||box==="rascunhos"?m.to||"(sem destino)":m.from)}</strong>
        ${m.system?'<span class="phase-tag">sistema</span>':""}</span>
        <span>${esc(m.subject||"(sem assunto)")}</span>
        <span class="muted small">${new Date(m.t).toLocaleString("pt-BR")}</span></button>`).join("")
        :'<p class="muted">Nenhuma mensagem nesta caixa.</p>'}</div>
      <div class="mail-read" data-read></div></div>`;
    const read=$("[data-read]",main);
    if(!sel)read.innerHTML='<p class="muted">Selecione uma mensagem para ler.</p>';
    else{
      read.innerHTML=`<h3 style="margin-top:0">${esc(sel.subject||"(sem assunto)")}</h3>
        <p class="muted small">De: ${esc(sel.from)}<br>Para: ${esc(sel.to)}<br>${new Date(sel.t).toLocaleString("pt-BR")}
        ${sel.system?"<br>Mensagem do sistema, de demonstração local.":""}</p>
        <div class="mail-body">${esc(sel.body).replace(/\n/g,"<br>")}</div>
        ${(sel.attachments||[]).length?`<h4>Anexos (referências locais)</h4>${sel.attachments.map(a=>
          `<div class="chip">▣ ${esc(a.name)} (${esc(a.size)})</div>`).join("")}`:""}
        <div class="row" style="flex-wrap:wrap;margin-top:14px">
          <button class="btn small" data-m="star">${sel.starred?"Desmarcar estrela":"Estrela"}</button>
          <button class="btn small" data-m="unread">Marcar não lida</button>
          ${box==="rascunhos"?'<button class="btn small primary" data-m="edit">Continuar escrevendo</button>':""}
          <button class="btn small" data-m="reply">Responder</button>
          <button class="btn small" data-m="export">Exportar .eml</button>
          ${box==="lixeira"?'<button class="btn small" data-m="restore">Restaurar</button><button class="btn small danger" data-m="forever">Excluir de vez</button>'
            :'<button class="btn small danger" data-m="trash">Mover para lixeira</button>'}
        </div>`;
      $$("[data-m]",read).forEach(b=>b.onclick=()=>{const a=b.dataset.m;
        if(a==="star"){sel.starred=!sel.starred;persist();render()}
        if(a==="unread"){sel.read=false;persist();render()}
        if(a==="edit")startCompose(sel);
        if(a==="reply")startCompose({id:uid(),box:"rascunhos",from:myName()+" <"+myAddr()+">",
          to:sel.from,subject:/^re:/i.test(sel.subject)?sel.subject:"Re: "+sel.subject,
          body:"\n\n— Em "+new Date(sel.t).toLocaleString("pt-BR")+", "+sel.from+" escreveu:\n> "+
            sel.body.replace(/\n/g,"\n> "),t:Date.now(),read:true,starred:false,attachments:[]});
        if(a==="export")download((sel.subject||"mensagem").replace(/[^\wÀ-ÿ -]/g,"").trim().replace(/\s+/g,"-")+".eml",toEML(sel),"message/rfc822");
        if(a==="trash"){sel.box="lixeira";selected=null;persist();render()}
        if(a==="restore"){sel.box="entrada";selected=null;persist();render()}
        if(a==="forever")confirmBox("Excluir de vez","Excluir esta mensagem definitivamente?",
          [{label:"Cancelar"},{label:"Excluir",cls:"danger",fn:()=>{st.messages=st.messages.filter(m=>m!==sel);selected=null;persist();render()}}])});
    }
    $$("[data-id]",main).forEach(b=>b.onclick=()=>{selected=b.dataset.id;
      const m=st.messages.find(x=>x.id===selected);if(m&&m.box!=="rascunhos")m.read=true;persist();render()});
    $("[data-q]",main).oninput=e=>{q=e.target.value;const pos=e.target.selectionStart;render();
      const inp=$("[data-q]",main);inp.focus();inp.setSelectionRange(pos,pos)};
  }
  render();
  if(Array.isArray(arg)){const n=nodeAt(arg);if(n)importEML(n.content||"",n.name)}
  logEvent("app","Abriu o Mail (local)");
}

/* ---------- Pods (podcasts) ---------- */
const POD_CATS=["Crime","História","Notícias","Comédia","Negócios","Tecnologia","Ciência","Educação",
  "Saúde e bem-estar","Esportes","Sociedade e cultura","Artes","Ficção","Música","TV e cinema",
  "Crianças e família","Lazer"];
function xmlText(block,tag){
  const m=block.match(new RegExp("<"+tag+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+tag+">","i"));
  if(!m)return"";
  return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]+>/g,"")
    .replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").trim();
}
function parseRSS(xml){
  const s=String(xml||"");
  const channel=(s.match(/<channel[\s>][\s\S]*?<\/channel>/i)||[s])[0];
  const head=channel.split(/<item[\s>]/i)[0];
  const title=xmlText(head,"title")||"Podcast sem título";
  const desc=xmlText(head,"description");
  const items=[...s.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)].map(m=>{
    const b=m[1];
    const enc=b.match(/<enclosure[^>]*url="([^"]+)"/i)||b.match(/<enclosure[^>]*url='([^']+)'/i);
    const guid=xmlText(b,"guid");
    return{id:guid||enc?.[1]||xmlText(b,"title"),title:xmlText(b,"title")||"Episódio",
      audioUrl:enc?enc[1]:"",date:xmlText(b,"pubDate"),duration:xmlText(b,"itunes:duration")||xmlText(b,"duration"),
      desc:xmlText(b,"description").slice(0,500)};
  }).filter(e=>e.title);
  return{title,desc,episodes:items};
}
function buildPods(win){
  let st=load("pods",null);
  const demoEps=[
    {id:"demo:1",title:"Episódio de demonstração 1 — sons gerados",demo:true,duration:"1:00",date:"",
     desc:"Demonstração gerada por código (WebAudio) para testar o player sem rede. Não é um podcast real."},
    {id:"demo:2",title:"Episódio de demonstração 2 — outra melodia gerada",demo:true,duration:"1:00",date:"",
     desc:"Segunda demonstração gerada. Adicione um feed RSS ou episódio por URL para ouvir podcasts de verdade."}];
  if(!st||!Array.isArray(st.subs)){
    st={subs:[{id:"demo",title:"Demonstrações do Nexa OS",feedUrl:"",category:"Tecnologia",
      desc:"Episódios gerados pelo sistema, rotulados como demonstração.",episodes:demoEps,own:false}],
      positions:{},heard:{},favs:{},queue:[]};
    save("pods",st);
  }
  st.positions=st.positions||{};st.heard=st.heard||{};st.favs=st.favs||{};st.queue=st.queue||[];
  let tab="biblioteca",cat="Todas",q="",openSub=null,current=null,playing=false,speed=1;
  let demoTimer=null,demoPos=0,audio=new Audio();
  const persist=()=>save("pods",st);
  const allEps=()=>st.subs.flatMap(s=>s.episodes.map(e=>({...e,subId:s.id,subTitle:s.title,category:s.category})));
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>Pods</strong><span class="spacer"></span>
      <button class="btn small" data-a="feed">Adicionar feed RSS</button>
      <button class="btn small" data-a="manual">Episódio por URL</button></div>
    <div class="ribbon-tabs">${[["biblioteca","Biblioteca"],["assinados","Assinados"],["andamento","Em andamento"],["categorias","Categorias"]]
      .map(([v,l])=>`<button data-tab="${v}" class="${v==="biblioteca"?"sel":""}">${l}</button>`).join("")}</div>
    <div class="toolbar"><input type="search" placeholder="Buscar podcasts e episódios…" data-q style="flex:1">
      <span class="muted small">Feeds são buscados direto do navegador; alguns bloqueiam por CORS.</span></div>
    <div class="main-pane" data-main></div>
    <div class="player-bar">
      <div class="player-info"><strong data-title>Nenhum episódio</strong>
        <div class="row"><span data-cur>0:00</span><input type="range" min="0" max="1000" value="0" data-seek style="flex:1"><span data-dur>0:00</span></div></div>
      <div class="player-controls">
        <button class="btn small" data-p="back">−15s</button>
        <button class="btn primary" data-p="play">▶</button>
        <button class="btn small" data-p="fwd">+30s</button>
        <select data-speed title="Velocidade">${[.75,1,1.25,1.5,2].map(s=>`<option value="${s}" ${s===1?"selected":""}>${s}×</option>`).join("")}</select>
        <button class="btn small" data-p="queue-next">Próximo da fila</button>
      </div></div></div>`;
  const main=$("[data-main]",win.body);
  function epRow(e){
    const pos=st.positions[e.id]||0,heard=st.heard[e.id],fav=st.favs[e.id];
    return`<div class="pod-ep" data-ep="${esc(e.id)}">
      <button class="btn small primary" data-play>▶</button>
      <div style="flex:1"><strong>${esc(e.title)}</strong>${e.demo?' <span class="phase-tag">demonstração gerada</span>':""}
      ${heard?' <span class="phase-tag">ouvido</span>':pos>5?' <span class="phase-tag">continuar em '+fmtTime(pos)+"</span>":""}
      <div class="muted small">${esc(e.subTitle||"")}${e.date?" · "+esc(e.date):""}${e.duration?" · "+esc(e.duration):""}</div>
      ${e.desc?`<div class="small">${esc(e.desc)}</div>`:""}</div>
      <button class="btn small" data-fav title="Favoritar">${fav?"★":"☆"}</button>
      <button class="btn small" data-heard title="Marcar ouvido">${heard?"↩":"✓"}</button>
      <button class="btn small" data-enqueue title="Adicionar à fila">+ Fila</button>
      <button class="btn small" data-meta title="Baixar metadados">Metadados</button></div>`;
  }
  function wireEps(list){
    $$("[data-ep]",main).forEach(row=>{const e=list.find(x=>x.id===row.dataset.ep);if(!e)return;
      $("[data-play]",row).onclick=()=>play(e);
      $("[data-fav]",row).onclick=()=>{st.favs[e.id]=!st.favs[e.id];persist();render()};
      $("[data-heard]",row).onclick=()=>{st.heard[e.id]=!st.heard[e.id];if(st.heard[e.id])delete st.positions[e.id];persist();render()};
      $("[data-enqueue]",row).onclick=()=>{st.queue.push(e.id);persist();toast("Adicionado à fila ("+st.queue.length+").")};
      $("[data-meta]",row).onclick=()=>download(e.title.replace(/[^\wÀ-ÿ -]/g,"").trim().replace(/\s+/g,"-")+".json",
        JSON.stringify(e,null,2),"application/json")});
  }
  function render(){
    $$("[data-tab]",win.body).forEach(b=>b.classList.toggle("sel",b.dataset.tab===tab));
    const query=q.toLowerCase();
    if(tab==="categorias"&&!openSub){
      main.innerHTML=`<div class="store-grid">${["Todas",...POD_CATS].map(c=>{
        const n=c==="Todas"?st.subs.length:st.subs.filter(s=>s.category===c).length;
        return`<button class="store-card" data-cat="${esc(c)}"><strong>${esc(c)}</strong>
          <span class="muted small">${n} podcast(s) na biblioteca local</span></button>`}).join("")}</div>
        <p class="muted small">Categorias organizam a sua biblioteca local; não há catálogo remoto sem um serviço de podcasts.</p>`;
      $$("[data-cat]",main).forEach(b=>b.onclick=()=>{cat=b.dataset.cat;tab="biblioteca";render()});
      return;
    }
    if(openSub){
      const s=st.subs.find(x=>x.id===openSub);if(!s){openSub=null;return render()}
      const eps=s.episodes.map(e=>({...e,subId:s.id,subTitle:s.title,category:s.category}))
        .filter(e=>(e.title+e.desc).toLowerCase().includes(query));
      main.innerHTML=`<button class="btn small" data-a="back">← Biblioteca</button>
        <h3>${esc(s.title)}</h3><p class="muted">${esc(s.desc||"")}</p>
        <p class="muted small">Categoria: ${esc(s.category||"—")}${s.feedUrl?" · Feed: "+esc(s.feedUrl):" · sem feed (manual/demonstração)"}</p>
        <div class="row">${s.feedUrl?'<button class="btn small" data-a="refresh">Atualizar feed</button>':""}
        ${s.id!=="demo"?'<button class="btn small danger" data-a="unsub">Cancelar assinatura</button>':""}</div>
        <h4>Episódios (${eps.length})</h4>${eps.map(epRow).join("")||'<p class="muted">Nenhum episódio.</p>'}`;
      $("[data-a=back]",main).onclick=()=>{openSub=null;render()};
      const rf=$("[data-a=refresh]",main);if(rf)rf.onclick=()=>fetchFeed(s.feedUrl,s);
      const un=$("[data-a=unsub]",main);if(un)un.onclick=()=>confirmBox("Cancelar assinatura",
        `Remover “${s.title}” e seus episódios da biblioteca local?`,
        [{label:"Cancelar"},{label:"Remover",cls:"danger",fn:()=>{st.subs=st.subs.filter(x=>x!==s);openSub=null;persist();render()}}]);
      wireEps(eps);return;
    }
    if(tab==="andamento"){
      const eps=allEps().filter(e=>(st.positions[e.id]>5&&!st.heard[e.id])||st.favs[e.id])
        .filter(e=>(e.title+e.subTitle).toLowerCase().includes(query));
      main.innerHTML=`<h3>Em andamento e favoritos</h3>${eps.map(epRow).join("")||
        '<p class="muted">Nada em andamento. Comece um episódio e volte aqui para continuar de onde parou.</p>'}
        ${st.queue.length?`<h4>Fila (${st.queue.length})</h4><p class="muted small">${st.queue.map(id=>{
          const e=allEps().find(x=>x.id===id);return esc(e?e.title:id)}).join(" → ")}</p>
          <button class="btn small" data-a="clearqueue">Limpar fila</button>`:""}`;
      const cq=$("[data-a=clearqueue]",main);if(cq)cq.onclick=()=>{st.queue=[];persist();render()};
      wireEps(eps);return;
    }
    const subs=st.subs.filter(s=>(cat==="Todas"||s.category===cat)&&
      (s.title+s.desc+s.episodes.map(e=>e.title).join(" ")).toLowerCase().includes(query));
    main.innerHTML=`${cat!=="Todas"?`<p>Filtrando: <strong>${esc(cat)}</strong> <button class="btn small" data-a="allcat">Ver todas</button></p>`:""}
      <div class="store-grid">${subs.map(s=>`<button class="store-card" data-sub="${s.id}">
        <span class="app-icon" style="background:linear-gradient(135deg,#7c2d12,#fb923c)">◉</span>
        <strong>${esc(s.title)}</strong><span class="muted small">${esc(s.category||"")} · ${s.episodes.length} episódio(s)</span>
        <span class="small">${esc((s.desc||"").slice(0,120))}</span></button>`).join("")}</div>
      ${subs.length?"":'<p class="muted">Nenhum podcast aqui. Adicione um feed RSS ou episódio por URL.</p>'}`;
    $$("[data-sub]",main).forEach(b=>b.onclick=()=>{openSub=b.dataset.sub;render()});
    const ac=$("[data-a=allcat]",main);if(ac)ac.onclick=()=>{cat="Todas";render()};
  }
  async function fetchFeed(url,existing){
    toast("Buscando feed…");
    try{
      const r=await fetch(url);if(!r.ok)throw new Error("HTTP "+r.status);
      const parsed=parseRSS(await r.text());
      if(!parsed.episodes.length)throw new Error("feed sem episódios reconhecíveis");
      if(existing){existing.title=parsed.title;existing.desc=parsed.desc;existing.episodes=parsed.episodes;openSub=existing.id}
      else{const s={id:uid(),title:parsed.title,desc:parsed.desc,feedUrl:url,category:"Tecnologia",episodes:parsed.episodes,own:true};
        st.subs.unshift(s);openSub=s.id}
      persist();logEvent("pods","Feed atualizado: "+parsed.title);render();toast("Feed carregado: "+parsed.title);
    }catch(err){
      modal("Não foi possível buscar o feed",
        `<p>O navegador não conseguiu ler <code>${esc(url)}</code> (${esc(err.message)}).
         Isso costuma ser bloqueio de CORS do servidor do podcast ou rede.</p>
         <p class="muted">Alternativa honesta: adicione o episódio manualmente pela URL direta do áudio,
         ou tente outro feed que permita acesso do navegador.</p>`,null);
    }
  }
  let actx=null,osc=null;
  function stopDemo(){clearInterval(demoTimer);demoTimer=null;
    if(osc){try{osc.stop()}catch(e){}osc=null}}
  function setProgressUI(cur,dur){$("[data-cur]",win.body).textContent=fmtTime(cur);
    $("[data-dur]",win.body).textContent=dur&&isFinite(dur)?fmtTime(dur):"—";
    if(dur&&isFinite(dur))$("[data-seek]",win.body).value=Math.round(cur/dur*1000)}
  function play(e){
    current=e;playing=true;
    $("[data-title]",win.body).textContent=e.title;
    $("[data-p=play]",win.body).textContent="⏸";
    logEvent("pods","Tocando "+e.title);
    if(e.demo){
      audio.pause();stopDemo();demoPos=st.positions[e.id]||0;
      try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();
        osc=actx.createOscillator();const g=actx.createGain();g.gain.value=.04;
        osc.type="sine";osc.frequency.value=e.id==="demo:1"?262:330;osc.connect(g);g.connect(actx.destination);osc.start()}catch(err){}
      demoTimer=setInterval(()=>{demoPos+=speed;st.positions[e.id]=demoPos;persist();setProgressUI(demoPos,60);
        if(demoPos>=60)finish()},1000);
      setProgressUI(demoPos,60);return;
    }
    if(!e.audioUrl)return toast("Este episódio não tem URL de áudio no feed.");
    stopDemo();audio.src=e.audioUrl;audio.playbackRate=speed;
    audio.addEventListener("loadedmetadata",()=>{const pos=st.positions[e.id]||0;
      if(pos>5&&pos<audio.duration-5)audio.currentTime=pos},{once:true});
    audio.play().catch(()=>toast("O navegador não conseguiu tocar este episódio (formato, URL ou rede)."));
  }
  function finish(){playing=false;$("[data-p=play]",win.body).textContent="▶";stopDemo();
    if(current){st.heard[current.id]=true;delete st.positions[current.id];persist()}
    const nextId=st.queue.shift();persist();
    if(nextId){const e=allEps().find(x=>x.id===nextId);if(e)return play(e)}
    render()}
  audio.addEventListener("timeupdate",()=>{if(!current||current.demo)return;
    st.positions[current.id]=audio.currentTime;persist();setProgressUI(audio.currentTime,audio.duration)});
  audio.addEventListener("ended",finish);
  audio.addEventListener("pause",()=>{if(current&&!current.demo){playing=false;$("[data-p=play]",win.body).textContent="▶"}});
  audio.addEventListener("play",()=>{playing=true;$("[data-p=play]",win.body).textContent="⏸"});
  win.body.addEventListener("click",e=>{
    const t=e.target.closest("[data-tab]")?.dataset.tab;if(t){tab=t;openSub=null;render();return}
    const a=e.target.closest("[data-a]")?.dataset.a;
    if(a==="feed")modal("Adicionar podcast por feed RSS",
      `<label>URL do feed</label><input type="text" placeholder="https://…/feed.xml">
       <label>Categoria</label><select>${POD_CATS.map(c=>`<option>${c}</option>`).join("")}</select>
       <p class="muted small">O feed é buscado direto pelo seu navegador. Se o servidor bloquear (CORS), você verá o aviso e poderá adicionar episódios por URL.</p>`,ov=>{
      const url=$("input",ov).value.trim();const category=$("select",ov).value;
      if(!/^https?:\/\//.test(url))return toast("Informe uma URL http(s) válida."),false;
      fetchFeed(url).then(()=>{const s=st.subs.find(x=>x.feedUrl===url);if(s){s.category=category;persist();render()}})},"Adicionar");
    if(a==="manual")modal("Episódio por URL de áudio",
      `<label>URL do áudio (.mp3/.ogg/.wav)</label><input type="text" placeholder="https://…/episodio.mp3">
       <label>Título do episódio</label><input type="text">
       <label>Podcast</label><input type="text" placeholder="Meus episódios">
       <label>Categoria</label><select>${POD_CATS.map(c=>`<option>${c}</option>`).join("")}</select>`,ov=>{
      const[url,title,pod]=$$("input",ov).map(i=>i.value.trim());const category=$("select",ov).value;
      if(!/^https?:\/\//.test(url))return toast("Informe uma URL http(s) válida."),false;
      let s=st.subs.find(x=>x.title===(pod||"Meus episódios")&&!x.feedUrl);
      if(!s){s={id:uid(),title:pod||"Meus episódios",feedUrl:"",category,desc:"Episódios adicionados manualmente por URL.",episodes:[],own:true};st.subs.unshift(s)}
      s.episodes.unshift({id:uid(),title:title||url.split("/").pop()||"Episódio",audioUrl:url,date:new Date().toLocaleDateString("pt-BR"),duration:"",desc:""});
      openSub=s.id;persist();render();toast("Episódio adicionado.")},"Adicionar");
    const p=e.target.closest("[data-p]")?.dataset.p;if(!p)return;
    if(p==="play"){if(!current){const e=allEps()[0];if(e)play(e);return}
      if(current.demo){if(playing){playing=false;stopDemo();$("[data-p=play]",win.body).textContent="▶"}else play(current)}
      else audio.paused?audio.play():audio.pause()}
    if(p==="back"||p==="fwd"){const d=p==="back"?-15:30;
      if(current&&current.demo){demoPos=Math.max(0,Math.min(60,demoPos+d));st.positions[current.id]=demoPos;persist();setProgressUI(demoPos,60)}
      else if(isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+d))}
    if(p==="queue-next"){const nextId=st.queue.shift();persist();
      const e=allEps().find(x=>x.id===nextId);if(e)play(e);else toast("Fila vazia.")}});
  $("[data-speed]",win.body).onchange=e=>{speed=+e.target.value;audio.playbackRate=speed};
  $("[data-seek]",win.body).oninput=e=>{const r=e.target.value/1000;
    if(current&&current.demo){demoPos=r*60;st.positions[current.id]=demoPos;persist();setProgressUI(demoPos,60)}
    else if(isFinite(audio.duration))audio.currentTime=r*audio.duration};
  $("[data-q]",win.body).oninput=e=>{q=e.target.value;render()};
  win.onCleanup=()=>{audio.pause();stopDemo()};
  render();logEvent("app","Abriu o Pods");
}

/* ---------- Workspaces (projetos) ---------- */
function projectProgress(tasks){
  const total=tasks.length,done=tasks.filter(t=>t.done||t.col==="feito").length;
  return{total,done,pct:total?Math.round(done/total*100):0};
}
function ensureProjectFolder(name){
  const docs=nodeAt(["Documents"]);if(!docs)return null;
  let root=docs.children.find(c=>c.name==="Projetos"&&c.type==="folder");
  if(!root){root=folder("Projetos");docs.children.push(root)}
  const safe=String(name).replace(/[\\/:*?"<>|]/g,"-").trim()||"Projeto";
  let dir=root.children.find(c=>c.name===safe&&c.type==="folder");
  if(!dir){dir=folder(safe);root.children.push(dir);
    dir.children.push(file("Sobre.txt","Projeto: "+name+"\nPasta criada pelo Workspaces do Nexa OS.\n"))}
  saveFS();return["Documents","Projetos",safe];
}
function buildWorkspaces(win){
  let projects=load("projects",[]);
  let openId=null,showArchived=false;
  const persist=()=>save("projects",projects);
  const getTasks=()=>load("tasks",[]),getNotes=()=>load("notes",[]),getEvents=()=>load("events",[]);
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>Workspaces</strong><span class="muted small">Projetos locais que reúnem Tasks, Notes, Calendar e Files — sem duplicar dados.</span>
    <span class="spacer"></span>
    <label class="row small"><input type="checkbox" data-arch> Mostrar arquivados</label>
    <button class="btn primary small" data-a="new">Novo projeto</button></div>
    <div class="main-pane" data-main></div></div>`;
  const main=$("[data-main]",win.body);
  function linked(p){return{tasks:getTasks().filter(t=>t.projectId===p.id),
    notes:getNotes().filter(n=>n.projectId===p.id),
    events:getEvents().filter(e=>e.projectId===p.id)}}
  function projectForm(p,onSave){
    modal(p?"Editar projeto":"Novo projeto",
      `<label>Nome</label><input type="text" data-name value="${esc(p?.name||"")}" placeholder="Meu projeto">
       <label>Descrição</label><textarea rows="3" data-desc>${esc(p?.desc||"")}</textarea>
       <div class="row"><label>Ícone <input type="text" data-icon maxlength="2" value="${esc(p?.icon||"◆")}" style="width:64px"></label>
       <label>Cor <input type="color" data-color value="${esc(p?.color||"#0e7c86")}"></label></div>`,ov=>{
      const name=$("[data-name]",ov).value.trim();if(!name)return toast("Dê um nome ao projeto."),false;
      onSave({name,desc:$("[data-desc]",ov).value.trim(),icon:$("[data-icon]",ov).value.trim()||"◆",
        color:$("[data-color]",ov).value})},p?"Salvar":"Criar");
  }
  function render(){
    if(openId)return renderProject();
    const tasks=getTasks(),events=getEvents();
    const visible=projects.filter(p=>showArchived||!p.archived);
    if(!projects.length){
      main.innerHTML=`<div class="start-screen"><h2>Seu primeiro projeto começa aqui</h2>
        <p class="muted">Um projeto reúne tarefas, notas, eventos e uma pasta de arquivos, tudo local.</p>
        <button class="btn primary big" data-a="first" style="max-width:320px;margin:14px auto">Criar primeiro projeto</button>
        <div class="cards">
          <div class="start-card"><span class="g">✓</span><strong>Planejar o trabalho</strong><span class="muted small">Tarefas do Tasks ligadas ao projeto</span></div>
          <div class="start-card"><span class="g">✦</span><strong>Guardar ideias</strong><span class="muted small">Notas do Notes sem duplicar</span></div>
          <div class="start-card"><span class="g">▤</span><strong>Marcar o tempo</strong><span class="muted small">Eventos do Calendar do projeto</span></div>
          <div class="start-card"><span class="g">▣</span><strong>Manter junto</strong><span class="muted small">Pasta em Documents/Projetos</span></div>
        </div></div>`;
      $("[data-a=first]",main).onclick=newProject;return;
    }
    main.innerHTML=`<div class="store-grid">${visible.map(p=>{
      const mine=tasks.filter(t=>t.projectId===p.id),prog=projectProgress(mine);
      const nextEv=events.filter(e=>e.projectId===p.id&&e.date>=new Date().toISOString().slice(0,10))
        .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
      return`<div class="store-card" data-proj="${p.id}" style="cursor:pointer">
        <span class="app-icon" style="background:${esc(p.color||"#0e7c86")}">${esc(p.icon||"◆")}</span>
        <strong>${esc(p.name)}${p.archived?' <span class="phase-tag">arquivado</span>':""}</strong>
        <span class="small">${esc(p.desc||"")}</span>
        <span class="muted small">${prog.done}/${prog.total} tarefas · ${prog.pct}%</span>
        <span class="progress"><span style="width:${prog.pct}%;background:${esc(p.color||"#0e7c86")}"></span></span>
        ${nextEv?`<span class="muted small">Próximo evento: ${esc(nextEv.title)} · ${new Date(nextEv.date+"T12:00").toLocaleDateString("pt-BR")} ${esc(nextEv.time||"")}</span>`:""}
        <span class="row"><button class="btn small primary" data-open>Abrir</button></span></div>`}).join("")}</div>
      ${visible.length?"":'<p class="muted">Nenhum projeto ativo. Marque “Mostrar arquivados” ou crie um novo.</p>'}`;
    $$("[data-proj]",main).forEach(card=>{card.onclick=()=>{openId=card.dataset.proj;render()}});
  }
  function newProject(){
    projectForm(null,data=>{
      const p={id:uid(),...data,archived:false,created:Date.now()};
      projects.unshift(p);persist();ensureProjectFolder(p.name);
      logEvent("projeto","Criou projeto "+p.name);openId=p.id;render();toast("Projeto criado com pasta em Documents/Projetos.")});
  }
  function linkPicker(kind,p){
    const stores={tasks:[getTasks,"tasks",t=>t.title],notes:[getNotes,"notes",n=>n.title],
      events:[getEvents,"events",e=>e.title+" · "+e.date]};
    const[get,key,label]=stores[kind];const items=get().filter(x=>x.projectId!==p.id);
    modal("Vincular ao projeto",items.length?items.map((x,i)=>
      `<div class="row"><span style="flex:1">${esc(label(x))}${x.projectId?' <span class="muted small">(já em outro projeto)</span>':""}</span>
       <button class="btn small" data-link="${i}">Vincular</button></div>`).join("")
      :'<p class="muted">Nada disponível para vincular.</p>',null);
    $$("[data-link]").forEach(b=>b.onclick=()=>{const all=get();const target=items[+b.dataset.link];
      const real=all.find(x=>x.id===target.id);if(real)real.projectId=p.id;
      save(key,all);$("#modal-root").innerHTML="";render();toast("Vinculado ao projeto, sem duplicar.")});
  }
  function unlink(kind,id){
    const key=kind;const all=load(key,[]);const item=all.find(x=>x.id===id);
    if(item)delete item.projectId;save(key,all);render();toast("Desvinculado (o item continua existindo).");
  }
  function renderProject(){
    const p=projects.find(x=>x.id===openId);if(!p){openId=null;return render()}
    const{tasks,notes,events}=linked(p);const prog=projectProgress(tasks);
    const folderPath=ensureProjectFolder(p.name);const dir=nodeAt(folderPath);
    const activity=eventLog.filter(e=>e.msg.toLowerCase().includes(p.name.toLowerCase())).slice(0,8);
    const upcoming=[...events].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
    main.innerHTML=`
      <button class="btn small" data-a="back">← Projetos</button>
      <div class="row" style="margin-top:10px"><span class="app-icon" style="background:${esc(p.color||"#0e7c86")}">${esc(p.icon||"◆")}</span>
      <div style="flex:1"><h2 style="margin:0">${esc(p.name)}${p.archived?' <span class="phase-tag">arquivado</span>':""}</h2>
      <div class="muted">${esc(p.desc||"Sem descrição.")}</div>
      <div class="muted small">${tasks.length} tarefas · ${notes.length} notas · ${events.length} eventos · pasta ${esc(folderPath.join("/"))}</div></div>
      <div class="row" style="flex-wrap:wrap">
        <button class="btn small" data-a="edit">Editar</button>
        <button class="btn small" data-a="archive">${p.archived?"Desarquivar":"Arquivar"}</button>
        <button class="btn small" data-a="export-json">Exportar JSON</button>
        <button class="btn small" data-a="export-md">Exportar Markdown</button>
        <button class="btn small danger" data-a="delete">Excluir</button></div></div>
      <h4>Progresso: ${prog.done}/${prog.total} tarefas (${prog.pct}%)</h4>
      <span class="progress big"><span style="width:${prog.pct}%;background:${esc(p.color||"#0e7c86")}"></span></span>
      <div class="proj-cols">
        <section><div class="row between"><h4>Tarefas</h4><span class="row">
          <button class="btn small" data-add="task">+ Nova</button>
          <button class="btn small" data-linkkind="tasks">Vincular</button></span></div>
          ${tasks.length?tasks.map(t=>`<div class="row"><input type="checkbox" data-taskdone="${t.id}" ${t.done||t.col==="feito"?"checked":""}>
            <span style="flex:1;${t.done||t.col==="feito"?"text-decoration:line-through;opacity:.6":""}">${esc(t.title)}</span>
            <span class="muted small">${esc(t.col||"")}</span>
            <button class="btn small" data-unlink="tasks:${t.id}" title="Desvincular">✕</button></div>`).join("")
            :'<p class="muted small">Nenhuma tarefa ligada.</p>'}
          <button class="btn small" data-openapp="tasks">Abrir Tasks</button></section>
        <section><div class="row between"><h4>Notas</h4><span class="row">
          <button class="btn small" data-add="note">+ Nova</button>
          <button class="btn small" data-linkkind="notes">Vincular</button></span></div>
          ${notes.length?notes.map(n=>`<div class="note-card"><strong>${esc(n.title)}</strong>
            <div class="small">${esc((n.body||"").slice(0,180))}</div>
            <button class="btn small" data-unlink="notes:${n.id}">Desvincular</button></div>`).join("")
            :'<p class="muted small">Nenhuma nota ligada.</p>'}
          <button class="btn small" data-openapp="notes">Abrir Notes</button></section>
        <section><div class="row between"><h4>Eventos</h4><span class="row">
          <button class="btn small" data-add="event">+ Novo</button>
          <button class="btn small" data-linkkind="events">Vincular</button></span></div>
          ${upcoming.length?upcoming.map(e=>`<div class="row"><span style="flex:1">${esc(e.title)}
            <span class="muted small">${new Date(e.date+"T12:00").toLocaleDateString("pt-BR")} ${esc(e.time||"")}</span></span>
            <button class="btn small" data-unlink="events:${e.id}">✕</button></div>`).join("")
            :'<p class="muted small">Nenhum evento ligado.</p>'}
          <button class="btn small" data-openapp="calendar">Abrir Calendar</button></section>
        <section><div class="row between"><h4>Arquivos</h4>
          <button class="btn small" data-a="openfolder">Abrir pasta</button></div>
          ${dir&&dir.children.length?dir.children.map(c=>`<button class="side-item" data-file="${esc(c.name)}">
            ${glyphFor(c)} ${esc(c.name)} <span class="muted small">${fmtSize(c)}</span></button>`).join("")
            :'<p class="muted small">Pasta do projeto vazia.</p>'}
          <h4>Atividade recente</h4>
          ${activity.length?activity.map(e=>`<div class="small">${new Date(e.t).toLocaleString("pt-BR")} — ${esc(e.msg)}</div>`).join("")
            :'<p class="muted small">Sem atividade registrada com o nome do projeto no barramento.</p>'}
        </section>
      </div>`;
    $("[data-a=back]",main).onclick=()=>{openId=null;render()};
    $("[data-a=edit]",main).onclick=()=>projectForm(p,data=>{Object.assign(p,data);persist();
      ensureProjectFolder(p.name);logEvent("projeto","Editou projeto "+p.name);render()});
    $("[data-a=archive]",main).onclick=()=>{p.archived=!p.archived;persist();render()};
    $("[data-a=delete]",main).onclick=()=>confirmBox("Excluir projeto",
      `Excluir “${p.name}”? Tarefas, notas, eventos e arquivos NÃO são apagados, só desvinculados.`,
      [{label:"Cancelar"},{label:"Excluir projeto",cls:"danger",fn:()=>{
        ["tasks","notes","events"].forEach(key=>{const all=load(key,[]);
          all.forEach(x=>{if(x.projectId===p.id)delete x.projectId});save(key,all)});
        projects=projects.filter(x=>x!==p);openId=null;persist();render();toast("Projeto excluído; itens mantidos.")}}]);
    const summary=()=>({projeto:{nome:p.name,descricao:p.desc,criado:new Date(p.created).toISOString(),arquivado:!!p.archived},
      progresso:prog,tarefas:tasks,notas:notes,eventos:events,
      arquivos:dir?dir.children.map(c=>c.name):[],pasta:folderPath.join("/")});
    $("[data-a=export-json]",main).onclick=()=>{
      const data=JSON.stringify(summary(),null,2);
      saveToFolder("Documents",p.name.replace(/[^\wÀ-ÿ -]/g,"").trim().replace(/\s+/g,"-")+"-resumo.json",data);
      download(p.name.replace(/\s+/g,"-")+"-resumo.json",data,"application/json");toast("Resumo JSON exportado.")};
    $("[data-a=export-md]",main).onclick=()=>{
      const md=`# ${p.name}\n\n${p.desc||""}\n\nProgresso: ${prog.done}/${prog.total} tarefas (${prog.pct}%)\n\n`+
        `## Tarefas\n${tasks.map(t=>`- [${t.done||t.col==="feito"?"x":" "}] ${t.title}`).join("\n")||"- Nenhuma"}\n\n`+
        `## Notas\n${notes.map(n=>`### ${n.title}\n${n.body||""}`).join("\n\n")||"Nenhuma."}\n\n`+
        `## Eventos\n${events.map(e=>`- ${e.date} ${e.time||""} ${e.title}`).join("\n")||"- Nenhum"}\n\n`+
        `## Arquivos (${folderPath.join("/")})\n${dir?dir.children.map(c=>"- "+c.name).join("\n"):""}\n`;
      saveToFolder("Documents",p.name.replace(/[^\wÀ-ÿ -]/g,"").trim().replace(/\s+/g,"-")+"-resumo.md",md);
      download(p.name.replace(/\s+/g,"-")+"-resumo.md",md);toast("Resumo Markdown exportado.")};
    $("[data-a=openfolder]",main).onclick=()=>openApp("files",folderPath);
    $$("[data-file]",main).forEach(b=>b.onclick=()=>openFilePath([...folderPath,b.dataset.file]));
    $$("[data-openapp]",main).forEach(b=>b.onclick=()=>openApp(b.dataset.openapp));
    $$("[data-linkkind]",main).forEach(b=>b.onclick=()=>linkPicker(b.dataset.linkkind,p));
    $$("[data-unlink]",main).forEach(b=>b.onclick=()=>{const[kind,id]=b.dataset.unlink.split(":");unlink(kind,id)});
    $$("[data-taskdone]",main).forEach(inp=>inp.onchange=()=>{const all=getTasks();
      const t=all.find(x=>x.id===inp.dataset.taskdone);
      if(t){t.done=inp.checked;t.col=t.done?"feito":"fazer";save("tasks",all);
        logEvent("projeto",(t.done?"Concluiu tarefa em ":"Reabriu tarefa em ")+p.name+": "+t.title)}
      render()});
    $$("[data-add]",main).forEach(b=>b.onclick=()=>{const kind=b.dataset.add;
      if(kind==="task")modal("Nova tarefa do projeto",'<label>Título</label><input type="text">',ov=>{
        const v=$("input",ov).value.trim();if(!v)return false;const all=getTasks();
        all.push({id:uid(),title:v,col:"fazer",done:false,projectId:p.id});save("tasks",all);render()},"Criar");
      if(kind==="note")modal("Nova nota do projeto",
        '<label>Título</label><input type="text"><label>Texto</label><textarea rows="5"></textarea>',ov=>{
        const title=$("input",ov).value.trim();if(!title)return false;const all=getNotes();
        all.unshift({id:uid(),title,body:$("textarea",ov).value,pinned:false,updated:Date.now(),projectId:p.id});
        save("notes",all);render()},"Criar");
      if(kind==="event")modal("Novo evento do projeto",
        `<label>Título</label><input type="text"><label>Data</label>
         <input type="date" value="${new Date().toISOString().slice(0,10)}"><label>Hora</label><input type="time" value="09:00">`,ov=>{
        const title=$("input",ov).value.trim();if(!title)return false;const all=getEvents();
        all.push({id:uid(),title,date:$("input[type=date]",ov).value,time:$("input[type=time]",ov).value,projectId:p.id});
        save("events",all);render()},"Criar")});
  }
  win.body.addEventListener("click",e=>{
    if(e.target.closest("[data-a=new]"))newProject()});
  $("[data-arch]",win.body).onchange=e=>{showArchived=e.target.checked;openId=null;render()};
  render();logEvent("app","Abriu o Workspaces");
}


/* ---------- Fase 5: App Builder e Code avançados (tudo local, sem conta) ---------- */
/*PHASE5-ENGINE-START*/
function normText(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function normalizeAppPath(input){
  if(input==null)input="";
  const raw=String(input).replace(/\\/g,"/").trim();
  if(raw.includes("\0"))return null;
  const parts=[];
  for(const seg of raw.split("/")){
    if(seg===""||seg===".")continue;
    if(seg===".."){if(!parts.length)return null;parts.pop();continue}
    if(seg.length>120)return null;
    parts.push(seg);
  }
  return parts;
}
function checkAppPermission(perms,op,path){
  const p=perms||{};
  const need=(op==="read"||op==="list"||op==="exists"||op==="storageGet")?"read":"write";
  if(p[need]===false)return{ok:false,error:"Permissão negada: este app não tem permissão de "+(need==="read"?"leitura":"escrita")+" da pasta própria. Ative em App Builder › Info › Permissões."};
  const segs=normalizeAppPath(path);
  if(segs===null)return{ok:false,error:"Caminho bloqueado: apps só acessam a própria pasta privada (Home/.apps/<app>/)."};
  return{ok:true,segments:segs};
}
function validateManifest(m){
  const errors=[],warnings=[];
  if(!m||typeof m!=="object"||Array.isArray(m))return{ok:false,errors:["O manifesto precisa ser um objeto JSON."],warnings,normalized:null};
  if(m.nexa!==1)warnings.push("Campo \"nexa\" ausente ou diferente de 1; tratando como pacote Nexa OS.");
  const name=String(m.name||"").trim();
  if(!name)errors.push("Nome do app é obrigatório.");
  if(name.length>60)errors.push("Nome do app passa de 60 caracteres.");
  const html=typeof m.html==="string"?m.html:"";
  if(!html.trim())errors.push("Código HTML do app está vazio.");
  if(html.length>600000)errors.push("Código HTML passa de 600 KB (limite do armazenamento local).");
  const width=Number(m.width||760),height=Number(m.height||540);
  if(!(width>=280&&width<=2400))errors.push("Largura da janela deve ficar entre 280 e 2400.");
  if(!(height>=220&&height<=1800))errors.push("Altura da janela deve ficar entre 220 e 1800.");
  const version=String(m.version||"1.0.0");
  if(!/^\d+\.\d+(\.\d+)?$/.test(version))warnings.push("Versão fora do formato x.y.z: "+version);
  const perms=m.permissions&&typeof m.permissions==="object"?m.permissions:{};
  const origins=Array.isArray(perms.networkOrigins)?perms.networkOrigins.map(x=>String(x).trim()).filter(Boolean):[];
  if(origins.length>32)errors.push("Origens de rede permitidas: no máximo 32.");
  origins.forEach(o=>{try{const u=new URL(o);
    if(u.protocol!=="https:"&&u.hostname!=="localhost")errors.push("Origem de rede precisa ser HTTPS: "+o);
  }catch(e){errors.push("Origem de rede inválida: "+o)}});
  const exts=(Array.isArray(m.fileExtensions)?m.fileExtensions:String(m.fileExtensions||"").split(/[\s,;]+/))
    .map(x=>String(x).trim().replace(/^\./,"").toLowerCase()).filter(Boolean);
  exts.forEach(x=>{if(!/^[a-z0-9]{1,12}$/.test(x))errors.push("Extensão de arquivo inválida: "+x)});
  const iconImage=typeof m.iconImage==="string"&&m.iconImage.startsWith("data:image/")?m.iconImage:"";
  if(iconImage.length>800000)errors.push("Imagem de ícone passa de ~800 KB.");
  const normalized={nexa:1,name:name||"Meu App",description:String(m.description||""),
    author:String(m.author||""),storeId:String(m.storeId||""),
    closeBehavior:m.closeBehavior==="minimize"?"minimize":"close",
    fileExtensions:[...new Set(exts)],
    icon:String(m.icon||"◆").slice(0,4),iconImage,
    iconBgMode:["solid","gradient","css"].includes(m.iconBgMode)?m.iconBgMode:"gradient",
    iconCss:String(m.iconCss||""),iconAngle:Number.isFinite(+m.iconAngle)?+m.iconAngle:135,
    iconGradient:Array.isArray(m.iconGradient)&&m.iconGradient.length>=2?[String(m.iconGradient[0]),String(m.iconGradient[1])]:["#0e7c86","#db2777"],
    version,width:Math.round(width)||760,height:Math.round(height)||540,
    permissions:{read:perms.read!==false,write:perms.write!==false,
      networkOrigins:[...new Set(origins)].slice(0,32),assistant:!!perms.assistant},html};
  return{ok:!errors.length,errors,warnings,normalized};
}
function splitArgs(line){
  const out=[];let cur="",q=null;
  for(let i=0;i<String(line).length;i++){const ch=line[i];
    if(q){if(ch===q)q=null;else if(ch==="\\"&&q==='"'&&i+1<line.length)cur+=line[++i];else cur+=ch}
    else if(ch==='"'||ch==="'")q=ch;
    else if(/\s/.test(ch)){if(cur!==""){out.push(cur);cur=""}}
    else cur+=ch}
  if(cur!=="")out.push(cur);
  return out;
}
function fuzzyScore(query,text){
  const q=normText(query),t=normText(text);if(!q)return 1;
  let qi=0,score=0,last=-2;
  for(let i=0;i<t.length&&qi<q.length;i++)if(t[i]===q[qi]){score+=i===last+1?3:1;if(i===0||/[\/._-]/.test(t[i-1]))score+=2;last=i;qi++}
  return qi===q.length?score-Math.abs(t.length-q.length)*0.01:-1;
}
function diffLines(a,b){
  const A=String(a??"").split("\n"),B=String(b??"").split("\n");
  const n=A.length,m=B.length;
  if(n*m>400000){ // fallback simples para arquivos grandes
    const out=[];const setB=new Set(B),setA=new Set(A);
    A.forEach(l=>{if(!setB.has(l))out.push({type:"-",text:l})});
    B.forEach(l=>{if(!setA.has(l))out.push({type:"+",text:l})});
    return out;
  }
  const dp=Array.from({length:n+1},()=>new Uint32Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=A[i]===B[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  const out=[];let i=0,j=0;
  while(i<n&&j<m){if(A[i]===B[j]){out.push({type:" ",text:A[i]});i++;j++}
    else if(dp[i+1][j]>=dp[i][j+1]){out.push({type:"-",text:A[i]});i++}
    else{out.push({type:"+",text:B[j]});j++}}
  while(i<n)out.push({type:"-",text:A[i++]});
  while(j<m)out.push({type:"+",text:B[j++]});
  return out;
}
function vcsHeadFiles(repo){
  if(!repo)return{};
  const id=repo.branches[repo.current];const c=id&&repo.commits[id];
  return c?Object.assign({},c.files):{};
}
function vcsStatus(repo,currentFiles){
  const head=vcsHeadFiles(repo),staged=(repo&&repo.staged)||{};
  const paths=new Set([...Object.keys(head),...Object.keys(currentFiles||{}),...Object.keys(staged)]);
  const changes=[];
  [...paths].sort().forEach(p=>{
    const inHead=p in head,inCur=p in (currentFiles||{}),inStaged=p in staged;
    let state=null;
    if(inStaged)state=staged[p]===null?"excluído (preparado)":(inHead?"modificado (preparado)":"novo (preparado)");
    else if(!inHead&&inCur)state="novo";
    else if(inHead&&!inCur)state="excluído";
    else if(inHead&&inCur&&head[p]!==currentFiles[p])state="modificado";
    if(state)changes.push({path:p,state});
  });
  return{branch:repo?repo.current:null,changes,clean:!changes.length};
}
function vcsCommit(repo,message,files,now){
  if(!repo)throw new Error("repositório não inicializado");
  const msg=String(message||"").trim();if(!msg)throw new Error("mensagem de commit vazia");
  const parent=repo.branches[repo.current]||null;
  const id="c"+Math.abs([...msg+JSON.stringify(files)+(now||Date.now())].reduce((a,ch)=>(a*31+ch.charCodeAt(0))|0,7)).toString(36)+(now||Date.now()).toString(36);
  const commit={id,message:msg,time:now||Date.now(),parent,branch:repo.current,files:Object.assign({},files)};
  repo.commits[id]=commit;repo.branches[repo.current]=id;repo.staged={};
  return commit;
}
function vcsCommitStaged(repo,message,now){
  const files=vcsHeadFiles(repo);
  Object.entries(repo.staged||{}).forEach(([p,v])=>{if(v===null)delete files[p];else files[p]=v});
  return vcsCommit(repo,message,files,now);
}
function vcsBranch(repo,name){
  const n=String(name||"").trim();
  if(!/^[A-Za-z0-9._/-]+$/.test(n))throw new Error("nome de branch inválido");
  if(repo.branches[n]!==undefined)throw new Error("branch já existe: "+n);
  repo.branches[n]=repo.branches[repo.current]||null;
  return n;
}
function vcsCheckout(repo,name){
  if(repo.branches[name]===undefined)throw new Error("branch não encontrada: "+name);
  repo.current=name;repo.staged={};
  return vcsHeadFiles(repo);
}
function vcsLog(repo){
  const out=[];let id=repo&&repo.branches[repo.current];const seen=new Set();
  while(id&&repo.commits[id]&&!seen.has(id)){seen.add(id);out.push(repo.commits[id]);id=repo.commits[id].parent}
  return out;
}
/* --- Python: subconjunto honesto e testado (sem bibliotecas) --- */
function runPython(code){
  const out=[];
  const lines=String(code).split("\n");
  // tokeniza uma linha em blocos por indentação
  function parseBlock(start,indent){
    const stmts=[];let i=start;
    while(i<lines.length){
      const raw=lines[i];
      if(!raw.trim()||raw.trim().startsWith("#")){i++;continue}
      const ind=raw.match(/^ */)[0].length;
      if(ind<indent)break;
      if(ind>indent)throw new Error("indentação inesperada na linha "+(i+1));
      const text=raw.trim();
      if(/^(if|elif|else|for|while|def)\b/.test(text)&&text.endsWith(":")){
        const [body,next]=parseBlock(i+1,indent+ (lines[i+1]!==undefined?Math.max(1,(lines[nextNonEmpty(i+1)]||"").match(/^ */)[0].length-indent):4));
        stmts.push({text,body,line:i+1});i=next;continue;
      }
      stmts.push({text,line:i+1});i++;
    }
    return[stmts,i];
  }
  function nextNonEmpty(i){while(i<lines.length&&!lines[i].trim())i++;return i}
  const [program]=parseBlock(0,0);
  const globals={};
  const truthy=v=>!(v===false||v===null||v===undefined||v===0||v===""||(Array.isArray(v)&&!v.length));
  function fmt(v){
    if(v===true)return"True";if(v===false)return"False";if(v===null||v===undefined)return"None";
    if(Array.isArray(v))return"["+v.map(x=>typeof x==="string"?"'"+x+"'":fmt(x)).join(", ")+"]";
    return String(v);
  }
  // avaliador de expressões: números, strings, listas, nomes, chamadas, operadores
  function evalExpr(src,env,line){
    let i=0;const s=String(src);
    const skip=()=>{while(s[i]===" ")i++};
    const peek=()=>s[i];
    function parseOr(){let v=parseAnd();for(;;){skip();if(s.startsWith(" or ",i)||s.slice(i,i+3)===" or"&&!/[A-Za-z0-9_]/.test(s[i+3]||" ")){i+=3;const r=parseAnd();v=truthy(v)?v:r}else return v}}
    function parseAnd(){let v=parseNot();for(;;){skip();if(s.slice(i,i+4)===" and"&&!/[A-Za-z0-9_]/.test(s[i+4]||" ")){i+=4;const r=parseNot();v=truthy(v)?r:v}else return v}}
    function parseNot(){skip();if(s.slice(i,i+4)==="not "){i+=4;return!truthy(parseNot())}return parseCmp()}
    function parseCmp(){let v=parseAdd();for(;;){skip();const m=/^(==|!=|>=|<=|>|<)/.exec(s.slice(i));
      if(!m)return v;i+=m[0].length;const r=parseAdd();
      v=m[0]==="=="?v===r:m[0]==="!="?v!==r:m[0]===">="?v>=r:m[0]==="<="?v<=r:m[0]===">"?v>r:v<r}}
    function parseAdd(){let v=parseTerm();for(;;){skip();if(peek()==="+"){i++;const r=parseTerm();
        v=(Array.isArray(v)&&Array.isArray(r))?v.concat(r):(typeof v==="string"||typeof r==="string")?fmt(v)+fmt(r):v+r}
      else if(peek()==="-"){i++;v=v-parseTerm()}else return v}}
    function parseTerm(){let v=parseFactor();for(;;){skip();
      if(s.startsWith("//",i)){i+=2;v=Math.floor(v/parseFactor())}
      else if(peek()==="*"){i++;const r=parseFactor();
        v=typeof v==="string"&&typeof r==="number"?v.repeat(Math.max(0,r)):Array.isArray(v)&&typeof r==="number"?Array.from({length:r},()=>v).flat():v*r}
      else if(peek()==="/"){i++;const d=parseFactor();if(d===0)throw new Error("ZeroDivisionError na linha "+line);v=v/d}
      else if(peek()==="%"){i++;v=v%parseFactor()}
      else return v}}
    function parseFactor(){let v=parseUnary();skip();if(s.startsWith("**",i)){i+=2;v=Math.pow(v,parseFactor())}return v}
    function parseUnary(){skip();if(peek()==="-"){i++;return-parseUnary()}if(peek()==="+"){i++;return+parseUnary()}return parsePostfix()}
    function parsePostfix(){
      let v=parseAtom();
      for(;;){skip();
        if(peek()==="["){i++;skip();
          if(peek()===":"){i++;let end=null;skip();if(peek()!=="]")end=parseOr();skip();
            if(peek()!=="]")throw new Error("falta ] na linha "+line);i++;
            v=typeof v==="string"||Array.isArray(v)?v.slice(0,end==null?undefined:end):(()=>{throw new Error("não fatiável na linha "+line)})();continue}
          const idx=parseOr();skip();
          if(peek()===":"){i++;let end=null;skip();if(peek()!=="]")end=parseOr();skip();
            if(peek()!=="]")throw new Error("falta ] na linha "+line);i++;
            v=v.slice(idx,end==null?undefined:end);continue}
          if(peek()!=="]")throw new Error("falta ] na linha "+line);i++;
          v=Array.isArray(v)||typeof v==="string"?v[idx<0?v.length+idx:idx]:undefined;continue}
        if(peek()==="."){const m=/^\.([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(s.slice(i));
          if(m){i+=m[0].length;const args=parseArgs();
            if(Array.isArray(v)&&m[1]==="append"){v.push(args[0]);v=null;continue}
            if(Array.isArray(v)&&m[1]==="pop"){v=v.pop();continue}
            if(typeof v==="string"&&m[1]==="upper"){v=v.toUpperCase();continue}
            if(typeof v==="string"&&m[1]==="lower"){v=v.toLowerCase();continue}
            if(typeof v==="string"&&m[1]==="strip"){v=v.trim();continue}
            if(typeof v==="string"&&m[1]==="split"){v=v.split(args[0]??/\s+/).filter(x=>x!=="");continue}
            if(typeof v==="string"&&m[1]==="join"){v=(args[0]||[]).map(fmt).join(v);continue}
            throw new Error("método não suportado neste subconjunto: ."+m[1]+" (linha "+line+")")}}
        return v;
      }
    }
    function parseArgs(){const args=[];skip();if(peek()===")"){i++;return args}
      for(;;){args.push(parseOr());skip();if(peek()===","){i++;continue}break}
      skip();if(peek()!==")")throw new Error("falta ) na linha "+line);i++;return args}
    function parseAtom(){
      skip();
      if(peek()==="("){i++;const v=parseOr();skip();if(peek()!==")")throw new Error("falta ) na linha "+line);i++;return v}
      if(peek()==="["){i++;const arr=[];skip();if(peek()==="]"){i++;return arr}
        for(;;){arr.push(parseOr());skip();if(peek()===","){i++;continue}break}
        skip();if(peek()!=="]")throw new Error("falta ] na linha "+line);i++;return arr}
      if(peek()==='"'||peek()==="'"){const q=s[i++];let out2="";
        while(i<s.length&&s[i]!==q){if(s[i]==="\\"){i++;out2+={n:"\n",t:"\t","\\":"\\","'":"'",'"':'"'}[s[i]]??s[i];i++}else out2+=s[i++]}
        if(s[i]!==q)throw new Error("string não fechada na linha "+line);i++;return out2}
      const rest=s.slice(i);let m=/^\d+(\.\d+)?/.exec(rest);
      if(m){i+=m[0].length;return Number(m[0])}
      m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(rest);
      if(m){const name=m[0];i+=name.length;skip();
        if(peek()==="("){i++;const args=parseArgs();return callBuiltin(name,args,env,line)}
        if(name==="True")return true;if(name==="False")return false;if(name==="None")return null;
        if(name in env)return env[name];
        if(name in globals)return globals[name];
        throw new Error("NameError: '"+name+"' não definido (linha "+line+")")}
      throw new Error("sintaxe não suportada perto de '"+rest.slice(0,16)+"' (linha "+line+")");
    }
    function callBuiltin(name,args,env2,line2){
      switch(name){
        case "print":out.push(args.map(fmt).join(" "));return null;
        case "len":return (args[0]||"").length;
        case "range":{const[a,b,c]=args.length===1?[0,args[0],1]:[args[0],args[1],args[2]||1];
          const r=[];if(c>0)for(let x=a;x<b;x+=c)r.push(x);else if(c<0)for(let x=a;x>b;x+=c)r.push(x);return r}
        case "str":return fmt(args[0]);
        case "int":return Math.trunc(Number(args[0]));
        case "float":return Number(args[0]);
        case "abs":return Math.abs(args[0]);
        case "min":return Math.min(...(Array.isArray(args[0])?args[0]:args));
        case "max":return Math.max(...(Array.isArray(args[0])?args[0]:args));
        case "sum":return (args[0]||[]).reduce((a,b)=>a+b,0);
        case "sorted":return[...(args[0]||[])].sort((a,b)=>a<b?-1:a>b?1:0);
        case "input":throw new Error("input() não é suportado neste subconjunto local (linha "+line2+")");
        default:{
          const fn=(name in env2?env2[name]:globals[name]);
          if(fn&&fn.__pyFn)return callPyFn(fn,args,line2);
          throw new Error("NameError: função '"+name+"' não definida neste subconjunto (linha "+line2+")")}
      }
    }
    const v=parseOr();skip();
    if(i<s.length)throw new Error("sintaxe não suportada perto de '"+s.slice(i,i+16)+"' (linha "+line+")");
    return v;
  }
  function callPyFn(fn,args,line){
    const env=Object.assign({},fn.closure);
    fn.params.forEach((p,idx)=>{env[p]=args[idx]});
    const r=execBlock(fn.body,env);
    return r&&r.__return!==undefined?r.__return:null;
  }
  let steps=0;
  function execBlock(stmts,env){
    for(let idx=0;idx<stmts.length;idx++){
      if(++steps>200000)throw new Error("limite de passos excedido (possível laço infinito)");
      const st=stmts[idx],text=st.text;
      let m;
      if(m=/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/.exec(text)){
        env[m[1]]={__pyFn:true,params:m[2].split(",").map(x=>x.trim()).filter(Boolean),body:st.body,closure:Object.assign({},env)};
        continue;
      }
      if(/^if\b.*:$/.test(text)){
        let done=false;
        if(truthy(evalExpr(text.slice(2,-1).trim(),env,st.line))){const r=execBlock(st.body,env);if(r)return r;done=true}
        let j=idx+1;
        while(j<stmts.length&&/^(elif|else)\b/.test(stmts[j].text)){
          const branch=stmts[j];
          if(!done){
            if(branch.text.startsWith("else")){const r=execBlock(branch.body,env);if(r)return r;done=true}
            else if(truthy(evalExpr(branch.text.slice(4,-1).trim(),env,branch.line))){const r=execBlock(branch.body,env);if(r)return r;done=true}
          }
          j++;
        }
        idx=j-1;continue;
      }
      if(m=/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/.exec(text)){
        const seq=evalExpr(m[2],env,st.line);
        const items=Array.isArray(seq)?seq:typeof seq==="string"?[...seq]:null;
        if(!items)throw new Error("for sobre valor não iterável na linha "+st.line);
        for(const item of items){env[m[1]]=item;const r=execBlock(st.body,env);
          if(r&&r.__break)break;if(r&&r.__return!==undefined)return r}
        continue;
      }
      if(/^while\b.*:$/.test(text)){
        let guard=0;
        while(truthy(evalExpr(text.slice(5,-1).trim(),env,st.line))){
          if(++guard>100000)throw new Error("limite de iterações do while excedido (linha "+st.line+")");
          const r=execBlock(st.body,env);
          if(r&&r.__break)break;if(r&&r.__return!==undefined)return r;
        }
        continue;
      }
      if(text==="break")return{__break:true};
      if(text==="continue")continue;
      if(text==="pass")continue;
      if(m=/^return\b\s*(.*)$/.exec(text))return{__return:m[1]?evalExpr(m[1],env,st.line):null};
      if((m=/^([A-Za-z_]\w*)\s*(\+=|-=|\*=|\/=|=)\s*(.+)$/.exec(text))&&!/==/.test(text)){
        const val=evalExpr(m[3],env,st.line);
        if(m[2]==="=")env[m[1]]=val;
        else{const cur=m[1] in env?env[m[1]]:globals[m[1]];
          env[m[1]]=m[2]==="+="?(typeof cur==="string"||typeof val==="string"?fmt(cur)+fmt(val):Array.isArray(cur)?cur.concat(val):cur+val)
            :m[2]==="-="?cur-val:m[2]==="*="?cur*val:cur/val}
        continue;
      }
      if(/^(import|from|class|try|with|lambda)\b/.test(text))
        throw new Error("recurso fora do subconjunto Python local: '"+text.split(/\s+/)[0]+"' (linha "+st.line+")");
      evalExpr(text,env,st.line);
    }
    return null;
  }
  execBlock(program,globals);
  return out;
}
/* --- Assistente local do App Builder (regras, sem IA em nuvem) --- */
function assistantTemplate(kind){
  const page=(title,body,script,style="")=>`<!DOCTYPE html>\n<html lang="pt-BR"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:sans-serif;padding:28px;background:#f8fafc;color:#17202b}button{padding:9px 16px;border-radius:9px;border:0;background:#0e7c86;color:#fff;font-weight:600;cursor:pointer}input,textarea{padding:9px;border-radius:9px;border:1px solid #cbd5e1;font:inherit}${style}</style></head><body>\n${body}\n<script>${script}<\/script></body></html>`;
  switch(kind){
    case "pomodoro":return{name:"Pomodoro",html:page("Pomodoro",`<h1>Pomodoro</h1><div id="t" style="font-size:72px;font-weight:800">25:00</div><button id="b">Iniciar</button> <button onclick="location.reload()">Reiniciar</button>`,`let s=1500,id;b.onclick=()=>{clearInterval(id);id=setInterval(()=>{s--;t.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(s<=0){clearInterval(id);nexa.notify('Pomodoro','Tempo esgotado!')}},1000)}`)};
    case "relogio":return{name:"Relógio",html:page("Relógio",`<div style="text-align:center"><div id="h" style="font-size:64px;font-weight:800"></div><div id="d"></div></div>`,`setInterval(()=>{const n=new Date();h.textContent=n.toLocaleTimeString('pt-BR');d.textContent=n.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})},500)`)};
    case "notas":return{name:"Notas que salvam",html:page("Notas",`<h1>Notas</h1><textarea id="n" style="width:100%;height:55vh" placeholder="Escreva… salva na pasta privada do app"></textarea><p id="s"></p>`,`(async()=>{try{n.value=await nexa.fs.readFile('nota.txt')}catch(e){n.value=''}let t;n.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{await nexa.fs.writeFile('nota.txt',n.value);s.textContent='Salvo em Home/.apps/'+(await nexa.info()).id+'/nota.txt'},400)}})()`)};
    case "tarefas":return{name:"Lista de tarefas",html:page("Tarefas",`<h1>Tarefas</h1><input id="i" placeholder="Nova tarefa"> <button id="a">Adicionar</button><ul id="l"></ul>`,`let itens=[];async function salvar(){await nexa.storage.set('tarefas',itens)}function desenhar(){l.innerHTML='';itens.forEach((x,idx)=>{const li=document.createElement('li');li.textContent=x.t;li.style.textDecoration=x.ok?'line-through':'';li.onclick=async()=>{x.ok=!x.ok;await salvar();desenhar()};l.append(li)})}(async()=>{itens=await nexa.storage.get('tarefas')||[];desenhar()})();a.onclick=async()=>{if(!i.value.trim())return;itens.push({t:i.value.trim(),ok:false});i.value='';await salvar();desenhar()}`)};
    case "calculadora":return{name:"Calculadora",html:page("Calculadora",`<h1>Calculadora</h1><input id="a" type="number" value="10"> <select id="op"><option>+</option><option>-</option><option>*</option><option>/</option></select> <input id="b" type="number" value="5"> <button id="c">Calcular</button><h2 id="r"></h2>`,`c.onclick=()=>{const x=+a.value,y=+b.value;r.textContent='Resultado: '+({'+':x+y,'-':x-y,'*':x*y,'/':y===0?'divisão por zero':x/y}[op.value])}`)};
    case "gorjeta":return{name:"Gorjeta",html:page("Gorjeta",`<h1>Gorjeta</h1><label>Conta (R$) <input id="v" type="number" value="100"></label><br><br><label>Porcentagem <input id="p" type="number" value="10">%</label><h2 id="r"></h2>`,`function c(){r.textContent='Total: R$ '+(v.value*(1+p.value/100)).toFixed(2)}v.oninput=p.oninput=c;c()`)};
    case "sorteio":return{name:"Sorteio",html:page("Sorteio",`<h1>Sorteio</h1><textarea id="n" rows="6" style="width:100%" placeholder="Um nome por linha"></textarea><br><br><button id="b">Sortear</button><h2 id="r"></h2>`,`b.onclick=()=>{const nomes=n.value.split('\\n').map(x=>x.trim()).filter(Boolean);r.textContent=nomes.length?'Sorteado: '+nomes[Math.floor(Math.random()*nomes.length)]:'Escreva pelo menos um nome.'}`)};
    case "contador":return{name:"Contador persistente",html:page("Contador",`<h1>Contador</h1><div id="n" style="font-size:72px;font-weight:800">0</div><button id="mais">+1</button> <button id="menos">-1</button> <button id="zero">Zerar</button>`,`let v=0;async function mostrar(){n.textContent=v;await nexa.storage.set('contador',v)}(async()=>{v=await nexa.storage.get('contador')||0;n.textContent=v})();mais.onclick=()=>{v++;mostrar()};menos.onclick=()=>{v--;mostrar()};zero.onclick=()=>{v=0;mostrar()}`)};
    case "quiz":return{name:"Quiz simples",html:page("Quiz",`<h1>Quiz</h1><p id="q"></p><div id="o"></div><p id="s"></p>`,`const perguntas=[{q:'Quanto é 7 × 8?',o:['54','56','64'],c:1},{q:'Capital do Brasil?',o:['São Paulo','Brasília','Rio de Janeiro'],c:1},{q:'Qual planeta é o planeta vermelho?',o:['Vênus','Júpiter','Marte'],c:2}];let i=0,pontos=0;function mostrar(){if(i>=perguntas.length){q.textContent='Fim! Pontos: '+pontos+'/'+perguntas.length;o.innerHTML='';return}q.textContent=perguntas[i].q;o.innerHTML='';perguntas[i].o.forEach((texto,idx)=>{const b=document.createElement('button');b.textContent=texto;b.style.margin='4px';b.onclick=()=>{if(idx===perguntas[i].c)pontos++;i++;mostrar()};o.append(b)})}mostrar()`)};
    case "desenho":return{name:"Desenho",html:page("Desenho",`<h1>Desenho</h1><input type="color" id="c" value="#0e7c86"> <button id="limpar">Limpar</button><br><br><canvas id="cv" width="640" height="420" style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;touch-action:none"></canvas>`,`const x=cv.getContext('2d');let desenhando=false;cv.onpointerdown=e=>{desenhando=true;x.beginPath();x.moveTo(e.offsetX,e.offsetY)};cv.onpointermove=e=>{if(!desenhando)return;x.strokeStyle=c.value;x.lineWidth=4;x.lineCap='round';x.lineTo(e.offsetX,e.offsetY);x.stroke()};addEventListener('pointerup',()=>desenhando=false);limpar.onclick=()=>x.clearRect(0,0,cv.width,cv.height)`)};
    case "adivinhar":return{name:"Adivinhe o número",html:page("Adivinhe",`<h1>Adivinhe o número</h1><p>Entre 1 e 100</p><input id="g" type="number"> <button id="b">Chutar</button><p id="m"></p>`,`const alvo=1+Math.floor(Math.random()*100);let n=0;b.onclick=()=>{n++;m.textContent=+g.value===alvo?'Acertou em '+n+' tentativas!':+g.value<alvo?'Maior…':'Menor…'}`)};
    case "cronometro":return{name:"Cronômetro",html:page("Cronômetro",`<h1>Cronômetro</h1><div id="t" style="font-size:64px;font-weight:800">00:00.0</div><button id="b">Iniciar/Pausar</button> <button id="z">Zerar</button>`,`let inicio=0,acumulado=0,id=null;function mostrar(ms){t.textContent=String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+Math.floor(ms/100)%10}b.onclick=()=>{if(id){acumulado+=Date.now()-inicio;clearInterval(id);id=null}else{inicio=Date.now();id=setInterval(()=>mostrar(acumulado+Date.now()-inicio),100)}};z.onclick=()=>{acumulado=0;mostrar(0)}`)};
    case "imc":return{name:"IMC",html:page("IMC",`<h1>Índice de massa corporal</h1><label>Peso (kg) <input id="p" type="number" value="70"></label><br><br><label>Altura (m) <input id="a" type="number" step="0.01" value="1.70"></label><br><br><button id="b">Calcular</button><h2 id="r"></h2>`,`b.onclick=()=>{const imc=p.value/(a.value*a.value);r.textContent='IMC: '+imc.toFixed(1)+' — '+(imc<18.5?'abaixo do peso':imc<25?'faixa saudável':imc<30?'sobrepeso':'obesidade')}`)};
    case "conversor":return{name:"Conversor de unidades",html:page("Conversor",`<h1>Conversor</h1><input id="v" type="number" value="100"> <select id="u"><option value="cm">cm → m</option><option value="km">km → milhas</option><option value="c">°C → °F</option><option value="kg">kg → libras</option></select> <button id="b">Converter</button><h2 id="r"></h2>`,`b.onclick=()=>{const x=+v.value;r.textContent={cm:(x/100)+' m',km:(x*0.621371).toFixed(2)+' milhas',c:(x*9/5+32).toFixed(1)+' °F',kg:(x*2.20462).toFixed(2)+' lb'}[u.value]}`)};
    case "senhas":return{name:"Gerador de senhas",html:page("Senhas",`<h1>Gerador de senhas</h1><label>Tamanho <input id="n" type="number" value="16" min="6" max="64"></label> <button id="b">Gerar</button><h2 id="r" style="word-break:break-all"></h2><p>Gerada no aparelho, sem enviar para lugar nenhum.</p>`,`b.onclick=()=>{const cs='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';const buf=new Uint32Array(+n.value);crypto.getRandomValues(buf);r.textContent=[...buf].map(x=>cs[x%cs.length]).join('')}`)};
    case "habitos":return{name:"Hábitos",html:page("Hábitos",`<h1>Hábitos de hoje</h1><input id="i" placeholder="Novo hábito"> <button id="a">Adicionar</button><ul id="l"></ul>`,`let itens=[];async function salvar(){await nexa.storage.set('habitos',itens)}function desenhar(){l.innerHTML='';itens.forEach((x,idx)=>{const li=document.createElement('li');li.textContent=(x.ok?'✓ ':'○ ')+x.t;li.onclick=async()=>{x.ok=!x.ok;await salvar();desenhar()};l.append(li)})}(async()=>{itens=await nexa.storage.get('habitos')||[{t:'Beber água',ok:false},{t:'Ler 10 minutos',ok:false}];desenhar()})();a.onclick=async()=>{if(!i.value.trim())return;itens.push({t:i.value.trim(),ok:false});i.value='';await salvar();desenhar()}`)};
    case "flashcards":return{name:"Flashcards",html:page("Flashcards",`<h1>Flashcards</h1><div id="cartao" style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:42px;text-align:center;font-size:28px;cursor:pointer"></div><p><button id="ant">Anterior</button> <button id="prox">Próximo</button></p><p>Clique no cartão para virar.</p>`,`const cartoes=[['Capital do Brasil?','Brasília'],['7 × 8 = ?','56'],['H2O é…','Água']];let i=0,verso=false;function mostrar(){cartao.textContent=verso?cartoes[i][1]:cartoes[i][0]}cartao.onclick=()=>{verso=!verso;mostrar()};prox.onclick=()=>{i=(i+1)%cartoes.length;verso=false;mostrar()};ant.onclick=()=>{i=(i+cartoes.length-1)%cartoes.length;verso=false;mostrar()};mostrar()`)};
    case "despesas":return{name:"Controle de despesas",html:page("Despesas",`<h1>Despesas</h1><input id="d" placeholder="Descrição"> <input id="v" type="number" placeholder="R$"> <button id="a">Adicionar</button><ul id="l"></ul><h2 id="total"></h2>`,`let itens=[];async function salvar(){await nexa.storage.set('despesas',itens)}function desenhar(){l.innerHTML='';let soma=0;itens.forEach(x=>{soma+=x.v;const li=document.createElement('li');li.textContent=x.d+' — R$ '+x.v.toFixed(2);l.append(li)});total.textContent='Total: R$ '+soma.toFixed(2)}(async()=>{itens=await nexa.storage.get('despesas')||[];desenhar()})();a.onclick=async()=>{if(!d.value.trim()||!v.value)return;itens.push({d:d.value.trim(),v:+v.value});d.value='';v.value='';await salvar();desenhar()}`)};
  }
  return null;
}
function assistantGenerate(prompt,currentCode){
  const p=normText(prompt);
  if(!p.trim())return{ok:false,message:"Escreva um pedido, por exemplo: “crie um pomodoro” ou “modo escuro”."};
  // edições simples sobre o código atual
  if(currentCode){
    if(/modo escuro|tema escuro|fundo preto/.test(p)){
      const style='<style id="nexa-assistente">body{background:#111827!important;color:#f9fafb!important}input,textarea,select{background:#1f2937;color:#f9fafb;border-color:#4b5563}</style>';
      const html=currentCode.includes('id="nexa-assistente"')?currentCode.replace(/<style id="nexa-assistente">[\s\S]*?<\/style>/,style)
        :currentCode.includes("</head>")?currentCode.replace("</head>",style+"</head>"):style+currentCode;
      return{ok:true,kind:"edit",html,message:"Apliquei o modo escuro ao código atual (regra local)."};
    }
    if(/modo claro|tema claro|fundo branco/.test(p)){
      const html=currentCode.replace(/<style id="nexa-assistente">[\s\S]*?<\/style>/,"");
      return{ok:true,kind:"edit",html,message:"Removi o estilo escuro do assistente e voltei ao claro."};
    }
    let m=/t[ií]tulo\s+(?:para\s+|seja\s+)?["']?([^"'\n]{1,60})["']?\s*$/i.exec(String(prompt).trim());
    if(/titulo/.test(p)&&m){
      const title=m[1].trim();
      let html=currentCode.replace(/<title>[\s\S]*?<\/title>/i,"<title>"+title+"</title>");
      if(!/<title>/i.test(currentCode))html=html.replace(/<head([^>]*)>/i,"<head$1><title>"+title+"</title>");
      html=html.replace(/<h1([^>]*)>[\s\S]*?<\/h1>/i,"<h1$1>"+title+"</h1>");
      return{ok:true,kind:"edit",html,message:"Troquei o título para “"+title+"”."};
    }
    const cores={azul:"#2563eb",verde:"#16a34a",vermelho:"#dc2626",roxo:"#7c3aed",rosa:"#db2777",laranja:"#ea580c",amarelo:"#eab308",preto:"#111827",branco:"#ffffff",cinza:"#6b7280",turquesa:"#0e7c86"};
    m=/cor\s+(?:de fundo\s+)?(?:para\s+)?([a-z]+)/.exec(p);
    if(m&&cores[m[1]]){
      const style='<style id="nexa-assistente-cor">body{background:'+cores[m[1]]+'!important}</style>';
      const html=currentCode.includes('id="nexa-assistente-cor"')?currentCode.replace(/<style id="nexa-assistente-cor">[\s\S]*?<\/style>/,style)
        :currentCode.includes("</head>")?currentCode.replace("</head>",style+"</head>"):style+currentCode;
      return{ok:true,kind:"edit",html,message:"Mudei a cor de fundo para "+m[1]+" ("+cores[m[1]]+")."};
    }
  }
  const kinds=[["pomodoro",/pomodoro|foco/],["relogio",/relogio|hora/],["notas",/nota|bloco|diario/],
    ["tarefas",/tarefa|lista|afazeres/],["gorjeta",/gorjeta/],["calculadora",/calculadora|calcular/],
    ["sorteio",/sorteio|sortear|rifa/],["contador",/contador|contar/],["quiz",/quiz|perguntas|trivia/],
    ["desenho",/desenho|desenhar|pintar|canvas/],["adivinhar",/adivinh|numero secreto|jogo/],
    ["cronometro",/cronometro|temporizador/],["imc",/\bimc\b|massa corporal/],
    ["conversor",/conversor|converter unidade/],["senhas",/senha/],
    ["habitos",/habito|rotina/],["flashcards",/flashcard|cartao de estudo|memorizar/],
    ["despesas",/despesa|gasto|orcamento/]];
  for(const[kind,re]of kinds)if(re.test(p)){
    const t=assistantTemplate(kind);
    return{ok:true,kind:"template",name:t.name,html:t.html,
      message:"Gerei “"+t.name+"” a partir de um modelo local por palavra-chave. Edite o código à vontade."};
  }
  return{ok:false,message:"Não reconheci esse pedido. Sou um assistente local por regras, sem IA em nuvem. Sei criar: pomodoro, relógio, notas que salvam, tarefas, calculadora, gorjeta, sorteio, contador persistente, quiz, desenho, adivinhar número, cronômetro, IMC, conversor, senhas, hábitos, flashcards e despesas; e editar: modo escuro/claro, título X, cor Y."};
}
function mdToHtml(md){
  const escMd=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const inline=s=>escMd(s)
    .replace(/`([^`]+)`/g,"<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g,"<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out=[];let inCode=false,inList=false,inOl=false;
  const closeLists=()=>{if(inList){out.push("</ul>");inList=false}if(inOl){out.push("</ol>");inOl=false}};
  for(const line of String(md).split("\n")){
    if(/^```/.test(line)){closeLists();out.push(inCode?"</code></pre>":"<pre><code>");inCode=!inCode;continue}
    if(inCode){out.push(escMd(line));continue}
    let m;
    if(m=/^(#{1,6})\s+(.*)$/.exec(line)){closeLists();out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`)}
    else if(/^\s*[-*]\s+/.test(line)){if(!inList){closeLists();out.push("<ul>");inList=true}
      out.push("<li>"+inline(line.replace(/^\s*[-*]\s+/,""))+"</li>")}
    else if(/^\s*\d+[.)]\s+/.test(line)){if(!inOl){closeLists();out.push("<ol>");inOl=true}
      out.push("<li>"+inline(line.replace(/^\s*\d+[.)]\s+/,""))+"</li>")}
    else if(/^>\s?/.test(line)){closeLists();out.push("<blockquote>"+inline(line.replace(/^>\s?/,""))+"</blockquote>")}
    else if(/^\s*(-{3,}|\*{3,})\s*$/.test(line)){closeLists();out.push("<hr>")}
    else if(!line.trim())closeLists();
    else{closeLists();out.push("<p>"+inline(line)+"</p>")}
  }
  if(inCode)out.push("</code></pre>");
  closeLists();
  return out.join("\n");
}
function highlightCode(code,lang){
  const escH=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  const src=String(code);
  const wrap=(cls,text)=>'<span class="tok-'+cls+'">'+escH(text)+"</span>";
  function tokenize(patterns){
    let out="",i=0;
    while(i<src.length){
      let matched=false;
      for(const[cls,re]of patterns){
        re.lastIndex=i;const m=re.exec(src);
        if(m&&m.index===i&&m[0].length){out+=cls?wrap(cls,m[0]):escH(m[0]);i+=m[0].length;matched=true;break}
      }
      if(!matched){out+=escH(src[i]);i++}
    }
    return out;
  }
  const str=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/y;
  const num=/\b\d+(?:\.\d+)?\b/y;
  if(lang==="json")return tokenize([["str",/"(?:\\.|[^"\\])*"(?=\s*:)/y],["str2",str],["num",num],
    ["kw",/\b(true|false|null)\b/y],["pun",/[{}[\],:]/y]]);
  if(lang==="html")return tokenize([["com",/<!--[\s\S]*?-->/y],["tag",/<\/?[A-Za-z][^>\s]*/y],
    ["attr",/[A-Za-z-]+(?==)/y],["str",str],["pun",/\/?>|=/y]]);
  if(lang==="css")return tokenize([["com",/\/\*[\s\S]*?\*\//y],["str",str],["num",/#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms)?\b/y],
    ["prop",/[a-z-]+(?=\s*:)/y],["sel",/[.#][A-Za-z][\w-]*/y],["pun",/[{}():;,]/y]]);
  if(lang==="md")return tokenize([["kw",/^#{1,6}.*$/my],["str",/`[^`]+`/y],["num",/\*\*[^*]+\*\*/y],
    ["tag",/\[[^\]]+\]\([^)]+\)/y]]);
  if(lang==="py")return tokenize([["com",/#.*$/my],["str",str],["num",num],
    ["kw",/\b(def|return|if|elif|else|for|while|in|and|or|not|True|False|None|break|continue|pass|import|from|class|lambda)\b/y],
    ["fn",/\b(print|len|range|str|int|float|abs|min|max|sum|sorted|input)\b/y]]);
  // js e genérico
  return tokenize([["com",/\/\/.*$|\/\*[\s\S]*?\*\//my],["str",str],["num",num],
    ["kw",/\b(const|let|var|function|return|if|else|for|while|new|class|extends|await|async|try|catch|throw|typeof|instanceof|of|in|switch|case|break|continue|this|null|undefined|true|false)\b/y],
    ["fn",/[A-Za-z_$][\w$]*(?=\s*\()/y]]);
}
function langOf(name){
  const ext=String(name||"").split(".").pop().toLowerCase();
  return{js:"js",mjs:"js",html:"html",htm:"html",css:"css",json:"json",md:"md",markdown:"md",py:"py"}[ext]||"txt";
}
function formatCodeSimple(code,lang){
  if(lang==="json"){try{return JSON.stringify(JSON.parse(code),null,2)}catch(e){return code}}
  const lines=String(code).split("\n").map(l=>l.trim()).filter((l,i,a)=>l!==""||(a[i-1]&&a[i-1]!==""));
  let depth=0;const out=[];
  for(const line of lines){
    let d=depth;
    if(/^[}\])]/.test(line)||/^<\//.test(line))d=Math.max(0,depth-1);
    out.push("  ".repeat(d)+line);
    const opens=(line.match(/[{[(]/g)||[]).length,closes=(line.match(/[}\])]/g)||[]).length;
    const tagOpen=/^<([A-Za-z][\w-]*)(?:\s[^>]*)?>$/.test(line)&&!/^<(br|hr|img|input|meta|link)\b/.test(line)?1:0;
    const tagClose=/^<\//.test(line)?1:0;
    depth=Math.max(0,depth+opens-closes+tagOpen-tagClose);
  }
  return out.join("\n");
}
/*PHASE5-ENGINE-END*/


/* ---------- Ponte window.nexa para apps criados (fase 5) ---------- */
function appSlug(name){return normText(name).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,32)||"app"}
function ensureFolderPath(path){
  let node=FS;
  for(const seg of path){
    let child=(node.children||[]).find(c=>c.name===seg);
    if(!child){child=folder(seg);node.children.push(child)}
    if(child.type!=="folder")throw new Error(seg+" não é uma pasta.");
    node=child;
  }
  return node;
}
function privateAppFolder(appId,create=true){
  const home=nodeAt(["Home"])||ensureFolderPath(["Home"]);
  let apps=home.children.find(c=>c.name===".apps");
  if(!apps){if(!create)return null;apps=folder(".apps");home.children.push(apps)}
  let mine=apps.children.find(c=>c.name===appId);
  if(!mine){if(!create)return null;mine=folder(appId);apps.children.push(mine);saveFS()}
  return mine;
}
function migrateInstalled(){
  let changed=false;
  installed.forEach(a=>{
    if(!a.permissions){a.permissions={read:true,write:true,networkOrigins:[],assistant:false};changed=true}
    if(!Array.isArray(a.permissions.networkOrigins)){a.permissions.networkOrigins=[];changed=true}
    if(!a.closeBehavior){a.closeBehavior="close";changed=true}
    if(!Array.isArray(a.fileExtensions)){a.fileExtensions=[];changed=true}
    if(!a.version){a.version="1.0.0";changed=true}
  });
  if(changed)save("installed",installed);
}
function appOriginAllowed(appMeta,url){
  let u;try{u=new URL(String(url))}catch(e){return{ok:false,error:"URL inválida: "+url}}
  if(u.protocol!=="https:"&&u.hostname!=="localhost")
    return{ok:false,error:"Rede do app só permite HTTPS (ou localhost): "+u.origin};
  const allowed=((appMeta.permissions||{}).networkOrigins||[]);
  const hit=allowed.some(o=>{
    try{const a=new URL(o);return a.origin===u.origin||a.hostname===u.hostname}catch(e){return false}
  });
  if(!hit)return{ok:false,error:"Origem não permitida para este app: "+u.origin+
    ". Declare em App Builder › Info › Origens de rede permitidas."};
  return{ok:true,url:u};
}
async function appNetFetch(appMeta,url,opts){
  const chk=appOriginAllowed(appMeta,url);
  if(!chk.ok)throw new Error(chk.error);
  const o=opts&&typeof opts==="object"?opts:{};
  let res;
  try{
    res=await fetch(chk.url.href,{method:String(o.method||"GET"),
      headers:o.headers&&typeof o.headers==="object"?o.headers:undefined,
      body:o.body==null?undefined:String(o.body)});
  }catch(e){
    throw new Error("Falha de rede/CORS ao buscar "+chk.url.origin+
      ": o servidor pode não permitir leitura a partir do navegador. ("+e.message+")");
  }
  const text=await res.text();
  let json=null;try{json=JSON.parse(text)}catch(e){}
  return{ok:res.ok,status:res.status,url:res.url,text:text.slice(0,500000),json};
}
function appFsHost(appMeta,method,args){
  const perms=appMeta.permissions||{read:true,write:true};
  const opMap={"fs.readFile":"read","fs.list":"list","fs.exists":"exists","fs.writeFile":"write","fs.delete":"write",
    "storage.get":"storageGet","storage.set":"storageSet","notify":"notify","info":"info",
    "net.fetch":"net","assistant.ask":"assistant"};
  const op=opMap[method];
  if(!op)throw new Error("Método desconhecido da ponte nexa: "+method);
  if(op==="notify"){toast(String(args[0]||appMeta.name)+": "+String(args[1]||""));
    logEvent("app","Notificação de "+appMeta.name+": "+String(args[1]||""));return true}
  if(op==="info")return{id:appMeta.id,name:appMeta.name,version:appMeta.version||"1.0.0",
    author:appMeta.author||"",fileExtensions:appMeta.fileExtensions||[],
    openFile:appMeta.openFile||null,
    permissions:{read:perms.read!==false,write:perms.write!==false,
      networkOrigins:perms.networkOrigins||[],assistant:!!perms.assistant},
    pasta:"Home/.apps/"+appMeta.id};
  if(op==="net")return appNetFetch(appMeta,args[0],args[1]);
  if(op==="assistant"){
    if(!perms.assistant)throw new Error("Assistente local não permitido para este app. Ative em App Builder › Info › Permissões.");
    const r=assistantGenerate(String(args[0]||""),appMeta.html||"");
    return{ok:r.ok,message:r.message,name:r.name||null,html:r.html||null};
  }
  if(op==="storageGet"||op==="storageSet"){
    const chk=checkAppPermission(perms,op,"");
    if(!chk.ok)throw new Error(chk.error);
    const key="appstorage_"+appMeta.id;
    const data=load(key,{});
    if(op==="storageGet")return args[0] in data?data[args[0]]:null;
    data[String(args[0])]=args[1]===undefined?null:args[1];
    if(JSON.stringify(data).length>400000)throw new Error("Armazenamento privado do app cheio (limite local de ~400 KB).");
    save(key,data);return true;
  }
  const chk=checkAppPermission(perms,op,args[0]||"");
  if(!chk.ok)throw new Error(chk.error);
  const segs=chk.segments;
  const root=privateAppFolder(appMeta.id,true);
  const navigate=(create)=>{
    let node=root;
    for(const seg of segs){
      let child=(node.children||[]).find(c=>c.name===seg);
      if(!child){
        if(!create)return null;
        child=folder(seg);node.children.push(child);
      }
      node=child;
    }
    return node;
  };
  if(method==="fs.exists")return!!navigate(false);
  if(method==="fs.list"){
    const node=navigate(false);
    if(!node)throw new Error("Pasta não encontrada na pasta privada: "+(args[0]||"/"));
    if(node.type!=="folder")throw new Error("Não é uma pasta: "+args[0]);
    return node.children.map(c=>({name:c.name,type:c.type,size:c.type==="file"?(c.content||"").length:0,modified:c.modified}));
  }
  if(method==="fs.readFile"){
    const node=navigate(false);
    if(!node||node.type!=="file")throw new Error("Arquivo não encontrado na pasta privada: "+args[0]);
    return node.content||"";
  }
  if(method==="fs.writeFile"){
    if(!segs.length)throw new Error("Informe o nome do arquivo.");
    const content=String(args[1]??"");
    if(content.length>500000)throw new Error("Arquivo grande demais para o armazenamento local (limite ~500 KB por arquivo do app).");
    const parentSegs=segs.slice(0,-1);let parent=root;
    for(const seg of parentSegs){
      let child=parent.children.find(c=>c.name===seg);
      if(!child){child=folder(seg);parent.children.push(child)}
      if(child.type!=="folder")throw new Error(seg+" não é uma pasta.");
      parent=child;
    }
    const name=segs[segs.length-1];
    let node=parent.children.find(c=>c.name===name);
    if(node&&node.type==="folder")throw new Error(name+" é uma pasta.");
    if(!node){node=file(name,content);parent.children.push(node)}
    else{node.content=content;node.modified=Date.now()}
    saveFS();logEvent("app",appMeta.name+" gravou "+segs.join("/")+" na pasta privada");
    return true;
  }
  if(method==="fs.delete"){
    if(!segs.length)throw new Error("Não é possível apagar a pasta privada inteira.");
    let parent=root;
    for(const seg of segs.slice(0,-1)){
      parent=(parent.children||[]).find(c=>c.name===seg);
      if(!parent)throw new Error("Não encontrado: "+args[0]);
    }
    const i=parent.children.findIndex(c=>c.name===segs[segs.length-1]);
    if(i<0)throw new Error("Não encontrado: "+args[0]);
    parent.children.splice(i,1);saveFS();return true;
  }
  throw new Error("Método desconhecido: "+method);
}
function nexaClientScript(appMeta){
  return `<script>(function(){
  var pendentes={},seq=0;
  var standalone=(window.parent===window);
  function localCall(method,args){
    var ns="nexa_lobaite_standalone_"+${JSON.stringify(appMeta.id)}+"_";
    if(method==="info")return Promise.resolve({id:${JSON.stringify(appMeta.id)},name:${JSON.stringify(appMeta.name)},version:${JSON.stringify(appMeta.version||"1.0.0")},permissions:${JSON.stringify(appMeta.permissions||{read:true,write:true})},pasta:"(página única: armazenamento do navegador)"});
    if(method==="notify"){alert(String(args[0]||"")+"\\n"+String(args[1]||""));return Promise.resolve(true)}
    if(method==="storage.get"){try{return Promise.resolve(JSON.parse(localStorage.getItem(ns+"storage")||"{}")[args[0]]??null)}catch(e){return Promise.resolve(null)}}
    if(method==="storage.set"){var d={};try{d=JSON.parse(localStorage.getItem(ns+"storage")||"{}")}catch(e){}d[args[0]]=args[1];localStorage.setItem(ns+"storage",JSON.stringify(d));return Promise.resolve(true)}
    if(method==="fs.readFile"){var v=localStorage.getItem(ns+"fs:"+args[0]);return v==null?Promise.reject(new Error("Arquivo não encontrado: "+args[0])):Promise.resolve(v)}
    if(method==="fs.writeFile"){localStorage.setItem(ns+"fs:"+args[0],String(args[1]??""));return Promise.resolve(true)}
    if(method==="fs.exists")return Promise.resolve(localStorage.getItem(ns+"fs:"+args[0])!=null);
    if(method==="fs.delete"){localStorage.removeItem(ns+"fs:"+args[0]);return Promise.resolve(true)}
    if(method==="fs.list"){var out=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(ns+"fs:")===0)out.push({name:k.slice((ns+"fs:").length),type:"file",size:(localStorage.getItem(k)||"").length})}return Promise.resolve(out)}
    if(method==="assistant.ask")return Promise.reject(new Error("Assistente local só funciona dentro do Nexa OS."));
    if(method==="net.fetch"){
      var allowed=${JSON.stringify((appMeta.permissions||{}).networkOrigins||[])};
      var u;try{u=new URL(args[0])}catch(e){return Promise.reject(new Error("URL inválida: "+args[0]))}
      var hit=allowed.some(function(o){try{var a=new URL(o);return a.origin===u.origin||a.hostname===u.hostname}catch(e){return false}});
      if(!hit)return Promise.reject(new Error("Origem não permitida para este app: "+u.origin));
      return fetch(u.href,args[1]||{}).then(function(r){return r.text().then(function(text){
        var json=null;try{json=JSON.parse(text)}catch(e){}
        return{ok:r.ok,status:r.status,url:r.url,text:text,json:json}})});
    }
    return Promise.reject(new Error("Método desconhecido: "+method));
  }
  function call(method,args){
    if(standalone)return localCall(method,args);
    return new Promise(function(resolve,reject){
      var id=++seq;pendentes[id]={resolve:resolve,reject:reject};
      parent.postMessage({nexaCall:{id:id,method:method,args:args}},"*");
      setTimeout(function(){if(pendentes[id]){delete pendentes[id];reject(new Error("A ponte nexa não respondeu (tempo esgotado)."))}},6000);
    });
  }
  addEventListener("message",function(e){
    if(e.data&&e.data.nexaResult&&pendentes[e.data.nexaResult.id]){
      var p=pendentes[e.data.nexaResult.id];delete pendentes[e.data.nexaResult.id];
      if(e.data.nexaResult.ok)p.resolve(e.data.nexaResult.value);
      else p.reject(new Error(e.data.nexaResult.error||"Erro na ponte nexa"));
    }
  });
  window.nexa={
    fs:{
      readFile:function(p){return call("fs.readFile",[p])},
      writeFile:function(p,c){return call("fs.writeFile",[p,c])},
      list:function(p){return call("fs.list",[p||""])},
      delete:function(p){return call("fs.delete",[p])},
      exists:function(p){return call("fs.exists",[p])}
    },
    storage:{
      get:function(k){return call("storage.get",[k])},
      set:function(k,v){return call("storage.set",[k,v])}
    },
    notify:function(t,txt){return call("notify",[t,txt])},
    net:{fetch:function(url,opts){return call("net.fetch",[url,opts||{}])}},
    assistant:{ask:function(prompt){return call("assistant.ask",[prompt])}},
    info:function(){return call("info",[])}
  };
})();<\/script>`;
}
function injectNexaBridge(html,appMeta,withConsole){
  const consoleHook=withConsole?`<script>(function(){var send=function(t,a){parent.postMessage({nexaConsole:t,msg:a.map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*")};
    ["log","warn","error","info"].forEach(function(k){var o=console[k];console[k]=function(){send(k,[].slice.call(arguments));o.apply(console,arguments)}});
    addEventListener("error",function(e){send("error",[e.message])});
    addEventListener("unhandledrejection",function(e){send("error",[String(e.reason&&e.reason.message||e.reason)])});
    addEventListener("message",function(e){if(e.data&&e.data.nexaEval!=null){try{send("log",["→ "+eval(e.data.nexaEval)])}catch(err){send("error",[err.message])}}});
  })();<\/script>`:"";
  const inject=nexaClientScript(appMeta)+consoleHook;
  if(/<body[^>]*>/i.test(html))return html.replace(/<body[^>]*>/i,m=>m+inject);
  if(/<head[^>]*>/i.test(html))return html.replace(/<head[^>]*>/i,m=>m+inject);
  return inject+html;
}
function attachNexaBridge(frame,appMeta,onWrite){
  const handler=async e=>{
    if(!frame.contentWindow||e.source!==frame.contentWindow)return;
    const call=e.data&&e.data.nexaCall;
    if(!call)return;
    let result;
    try{result={id:call.id,ok:true,value:await appFsHost(appMeta,call.method,call.args||[])}}
    catch(err){result={id:call.id,ok:false,error:err.message}}
    if(frame.contentWindow)frame.contentWindow.postMessage({nexaResult:result},"*");
    if(result.ok&&/write|delete|storage\.set/.test(call.method)&&onWrite)onWrite(call);
  };
  addEventListener("message",handler);
  return()=>removeEventListener("message",handler);
}
function openCustomApp(win,app,arg){
  migrateInstalled();
  privateAppFolder(app.id,true);
  let openFile=null;
  if(Array.isArray(arg)){const n=nodeAt(arg);
    if(n&&n.type==="file")openFile={path:arg.join("/"),name:n.name,content:n.content||""};}
  const meta={...app,openFile};
  const f=el("iframe","preview");f.setAttribute("sandbox","allow-scripts");
  f.srcdoc=injectNexaBridge(app.html,meta,false);
  win.body.append(f);
  const cleanup=attachNexaBridge(f,meta);
  win.onCleanup=cleanup;
  logEvent("app","Abriu app criado "+app.name+" (pasta privada Home/.apps/"+app.id+")");
}
const BUILDER_TEMPLATES_V5=[
  ...BUILDER_TEMPLATES.filter(t=>!["Notas rápidas","Lista de tarefas"].includes(t.name)),
  {name:"Notas que salvam",desc:"Salva na pasta privada (nexa.fs)",kind:"notas"},
  {name:"Lista de tarefas",desc:"Persiste com nexa.storage",kind:"tarefas"},
  {name:"Contador persistente",desc:"Lembra o valor (nexa.storage)",kind:"contador"},
  {name:"Sorteio",desc:"Sortear nomes",kind:"sorteio"},
  {name:"Quiz simples",desc:"Perguntas e pontos",kind:"quiz"},
  {name:"Desenho",desc:"Canvas para desenhar",kind:"desenho"},
  {name:"Calculadora",desc:"Quatro operações",kind:"calculadora"},
  {name:"Cronômetro",desc:"Iniciar, pausar, zerar",kind:"cronometro"},
  {name:"IMC",desc:"Índice de massa corporal",kind:"imc"},
  {name:"Conversor de unidades",desc:"Comprimento, temperatura e peso",kind:"conversor"},
  {name:"Gerador de senhas",desc:"Senha forte gerada no aparelho",kind:"senhas"},
  {name:"Hábitos",desc:"Checklist diária que persiste",kind:"habitos"},
  {name:"Flashcards",desc:"Cartões de estudo",kind:"flashcards"},
  {name:"Controle de despesas",desc:"Gastos que persistem",kind:"despesas"},
].map(t=>{
  const cats={"Relógio":"Utilidades","Pomodoro":"Produtividade","Gorjeta":"Finanças","Adivinhe o número":"Jogos",
    "Notas que salvam":"Produtividade","Lista de tarefas":"Produtividade","Contador persistente":"Utilidades",
    "Sorteio":"Utilidades","Quiz simples":"Jogos","Desenho":"Criatividade","Calculadora":"Utilidades",
    "Cronômetro":"Utilidades","IMC":"Saúde","Conversor de unidades":"Utilidades","Gerador de senhas":"Utilidades",
    "Hábitos":"Produtividade","Flashcards":"Educação","Controle de despesas":"Finanças"};
  const base=t.kind?{name:t.name,desc:t.desc,html:assistantTemplate(t.kind).html}:t;
  return {...base,cat:t.cat||cats[t.name]||"Geral"};
});

function buildAppBuilder(win,arg){
  migrateInstalled();
  const st=load("builder",{});
  const defaults={name:"Meu App",description:"",author:"",storeId:"",icon:"◆",iconImage:"",
    iconBgMode:"gradient",iconCss:"",iconAngle:135,iconGradient:["#0e7c86","#db2777"],
    width:760,height:540,version:"1.0.0",closeBehavior:"close",fileExtensions:[],
    permissions:{read:true,write:true,networkOrigins:[],assistant:false}};
  let info={...structuredClone(defaults),...(st.builderInfo||{})};
  info.permissions={...defaults.permissions,...(info.permissions||{})};
  let code=st.builderCode||"<!DOCTYPE html>\n<html lang=\"pt-BR\">\n<head><meta charset=\"utf-8\"><title>Meu App</title>\n<style>body{font-family:sans-serif;padding:32px;background:#f8fafc;color:#17202b}button{padding:10px 18px;border-radius:10px;border:0;background:#0e7c86;color:#fff;font-weight:600;cursor:pointer}</style></head>\n<body>\n<h1>Meu App</h1>\n<p>Edite o código à esquerda; o preview atualiza sozinho.</p>\n<button id=\"b\">Clique</button> <span id=\"n\">0</span>\n<script>\nlet v=0;\nb.onclick=()=>{n.textContent=++v};\n<\/script>\n</body></html>";
  let currentTab="editor",previewTab="preview",subTab="index.html",device="desktop";
  let autoRun=true,layoutMode="split",consoleLogs=[],cleanupPreview=null,dirty=false;
  let savedPath=st.builderPath||null;

  win.body.innerHTML=`
  <div class="app-col builder">
    <div class="builder-head">
      <div class="builder-brand"><span class="builder-logo">⌘</span>
        <span><strong>App Builder</strong><small data-bname></small></span></div>
      <nav class="builder-tabs" role="tablist">
        <button data-tab="editor" class="on">Editor</button>
        <button data-tab="info">Info</button>
        <button data-tab="manifest">Manifest</button>
      </nav>
      <span class="spacer"></span>
      <button class="btn small ghost" data-menu="view">Exibir ▾</button>
      <button class="btn small ghost" data-menu="run">Executar ▾</button>
      <button class="btn small ghost" data-menu="app">App ▾</button>
      <button class="btn small" data-save title="Salvar projeto nos Files (Ctrl+S)">Salvar</button>
      <span class="run-split">
        <button class="btn primary" data-run>▶ Executar no sistema</button>
        <button class="btn primary run-chev" data-runmenu aria-label="Opções de execução">▾</button>
      </span>
    </div>
    <div class="builder-main" data-main>
      <section class="builder-left" data-left></section>
      <section class="builder-right" data-right>
        <div class="preview-head">
          <span class="seg">
            <button data-ptab="preview" class="on">Preview</button>
            <button data-ptab="files">Arquivos</button>
          </span>
          <span class="spacer"></span>
          <span class="seg" data-devices>
            <button data-dev="mobile" title="Mobile">▯</button>
            <button data-dev="tablet" title="Tablet">▭</button>
            <button data-dev="desktop" class="on" title="Desktop">▬</button>
          </span>
          <button class="btn small" data-reload title="Recarregar preview">⟳</button>
          <span class="check" data-check title="Verificação do manifesto e do código">✓ Verificado</span>
        </div>
        <div class="preview-wrap" data-pwrap></div>
      </section>
    </div>
    <div class="builder-status" data-status></div>
  </div>`;
  const left=$("[data-left]",win.body),right=$("[data-right]",win.body),
    pwrap=$("[data-pwrap]",win.body),statusBar=$("[data-status]",win.body);
  const draftMeta=()=>({
    id:slugify(info.name)||"meu-app",nexa:1,name:info.name,description:info.description,
    author:info.author,storeId:info.storeId,icon:info.icon,iconImage:info.iconImage,
    iconBgMode:info.iconBgMode,iconCss:info.iconCss,iconAngle:+info.iconAngle||135,
    iconGradient:info.iconGradient,version:info.version,
    width:+info.width||760,height:+info.height||540,closeBehavior:info.closeBehavior,
    fileExtensions:info.fileExtensions||[],
    permissions:{read:info.permissions.read!==false,write:info.permissions.write!==false,
      networkOrigins:info.permissions.networkOrigins||[],assistant:!!info.permissions.assistant},
    html:code});
  const persist=()=>{
    save("builder",{builderInfo:info,builderCode:code,builderPath:savedPath});
    $("[data-bname]",win.body).textContent=" · "+info.name+(savedPath?" · "+savedPath:"")+(dirty?" •":"");
    const lines=code.split("\n").length;
    statusBar.textContent=`${lines} linhas · ${code.length} caracteres · ${autoRun?"execução automática":"execução manual"} · ${layoutMode==="split"?"lado a lado":"por abas"}`;
    const v=validateManifest(draftMeta());
    const chk=$("[data-check]",win.body);
    chk.textContent=v.ok?"✓ Verificado":"⚠ "+v.errors[0];
    chk.classList.toggle("bad",!v.ok);
  };
  const logConsole=(kind,text)=>{
    consoleLogs.push({kind,text:String(text),at:new Date().toLocaleTimeString("pt-BR")});
    if(consoleLogs.length>300)consoleLogs.shift();
    const box=$("[data-console]",win.body);
    if(box){box.innerHTML=consoleLogs.map(l=>
      `<div class="log ${l.kind}"><span class="muted">${l.at}</span> ${esc(l.text)}</div>`).join("");
      box.scrollTop=box.scrollHeight;}
  };
  function renderPreview(){
    if(previewTab!=="preview"){renderAppFiles();return}
    if(cleanupPreview){cleanupPreview();cleanupPreview=null}
    pwrap.innerHTML="";
    const frameWrap=el("div","device-frame "+device);
    const f=el("iframe","preview");f.setAttribute("sandbox","allow-scripts");
    const meta=draftMeta();
    privateAppFolder(meta.id,true);
    f.srcdoc=injectNexaBridge(code,meta,true);
    frameWrap.append(f);pwrap.append(frameWrap);
    cleanupPreview=attachNexaBridge(f,meta,call=>logConsole("ok","nexa."+call.method+" gravou na pasta do app"));
    const onMsg=e=>{
      if(!f.contentWindow||e.source!==f.contentWindow)return;
      const d=e.data||{};
      if(d.nexaConsole)logConsole(d.nexaConsole==="error"?"err":d.nexaConsole,d.msg||"");
    };
    addEventListener("message",onMsg);
    const prevCleanup=cleanupPreview;
    cleanupPreview=()=>{removeEventListener("message",onMsg);if(prevCleanup)prevCleanup()};
    persist();
  }
  function renderAppFiles(){
    const meta=draftMeta();privateAppFolder(meta.id,true);
    const folderNode=privateAppFolder(meta.id,true);
    const files=(folderNode.children||[]).filter(c=>c.type==="file")
      .map(c=>({name:c.name,size:(c.content||"").length}));
    pwrap.innerHTML=`<div class="app-files">
      <p class="muted small">Pasta privada do app: <code>Home/.apps/${esc(meta.id)}/</code>
      — é aqui que <code>nexa.fs</code> e <code>nexa.storage</code> gravam.</p>
      ${files.length?files.map(f=>`<div class="file-row"><span>▤ ${esc(f.name)}</span>
        <span class="muted small">${f.size} B</span><span class="spacer"></span>
        <button class="btn small" data-view="${esc(f.name)}">Ver</button>
        <button class="btn small danger" data-del="${esc(f.name)}">Excluir</button></div>`).join("")
        :'<p class="muted">Nenhum arquivo ainda. Rode o app e grave com nexa.fs.writeFile.</p>'}
      <div class="row" style="margin-top:10px">
        <button class="btn small" data-openfiles>Abrir nos Files</button>
        <button class="btn small" data-refresh>Atualizar</button></div></div>`;
    $$("[data-view]",pwrap).forEach(b=>b.onclick=()=>{
      try{const txt=appFsHost(meta,"fs.readFile",[b.dataset.view]);
        modal(b.dataset.view,`<pre class="manifest">${esc(String(txt).slice(0,20000))}</pre>`,null,{okLabel:"Fechar",hideCancel:true});
      }catch(e){toast(e.message)}});
    $$("[data-del]",pwrap).forEach(b=>b.onclick=()=>{
      try{appFsHost(meta,"fs.delete",[b.dataset.del]);toast("Arquivo excluído.");renderAppFiles()}
      catch(e){toast(e.message)}});
    $("[data-openfiles]",pwrap).onclick=()=>openApp("files",["Home",".apps",meta.id]);
    $("[data-refresh]",pwrap).onclick=renderAppFiles;
  }
  let runTimer=null;
  const scheduleRun=()=>{if(!autoRun)return;clearTimeout(runTimer);runTimer=setTimeout(renderPreview,450)};

  function editorHTML(){
    return `<div class="subtabs">
      <button data-sub="index.html" class="${subTab==="index.html"?"on":""}">index.html</button>
      <button data-sub="assistente" class="${subTab==="assistente"?"on":""}">Assistente</button>
      <button data-sub="console" class="${subTab==="console"?"on":""}">Console</button>
      <span class="spacer"></span>
      <button class="btn small" data-templates>Modelos</button>
      <button class="btn small" data-format>Formatar</button>
    </div>
    <div class="editor-wrap">
      <pre class="line-nums" data-lines></pre>
      <div class="hl-wrap">
        <pre class="hl-pre" data-hl aria-hidden="true"></pre>
        <textarea class="code hl-ta" data-code spellcheck="false" aria-label="Código do app"></textarea>
      </div>
    </div>
    <div class="console-box ${subTab==="console"?"":"hidden"}" data-console-wrap>
      <div class="row"><strong>Console</strong><span class="spacer"></span>
        <button class="btn small" data-clear-console>Limpar</button></div>
      <div class="console-logs" data-console></div>
      <div class="toolbar" style="border:none;padding-left:0">
        <input type="text" data-repl placeholder="JavaScript no preview… (Enter executa)" style="flex:1"></div>
    </div>`;
  }
  function bindEditor(){
    const ta=$("[data-code]",left),hl=$("[data-hl]",left),nums=$("[data-lines]",left);
    ta.value=code;
    const sync=()=>{
      hl.innerHTML=highlightCode(code,"html")+"\n";
      nums.textContent=code.split("\n").map((_,i)=>i+1).join("\n");
      hl.scrollTop=ta.scrollTop;hl.scrollLeft=ta.scrollLeft;nums.scrollTop=ta.scrollTop;
    };
    ta.oninput=()=>{code=ta.value;dirty=true;sync();persist();scheduleRun()};
    ta.onscroll=sync;
    ta.onkeydown=e=>{
      if(e.key==="Tab"){e.preventDefault();
        const s=ta.selectionStart;ta.setRangeText("  ",s,ta.selectionEnd,"end");
        code=ta.value;dirty=true;sync();persist();scheduleRun()}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();saveProject()}
    };
    sync();
    $$("[data-sub]",left).forEach(b=>b.onclick=()=>{
      subTab=b.dataset.sub;
      if(subTab==="assistente"){openAssistant();subTab="index.html";showTab("editor");return}
      showTab("editor");
      if(subTab==="console"){const r=$("[data-repl]",left);if(r)r.focus()}
    });
    $("[data-templates]",left).onclick=openTemplates;
    $("[data-format]",left).onclick=()=>{
      code=code.replace(/>\s*</g,">\n<").split("\n").map(l=>l.trim()).filter(Boolean).join("\n");
      dirty=true;showTab("editor");scheduleRun();toast("Código formatado (quebras simples).")};
    const clearBtn=$("[data-clear-console]",left);
    if(clearBtn)clearBtn.onclick=()=>{consoleLogs=[];logConsole("ok","Console limpo.")};
    const repl=$("[data-repl]",left);
    if(repl)repl.onkeydown=e=>{
      if(e.key!=="Enter")return;
      const expr=repl.value.trim();if(!expr)return;
      repl.value="";logConsole("in","> "+expr);
      const f=$("iframe.preview",pwrap);
      if(f&&f.contentWindow)f.contentWindow.postMessage({nexaEval:expr},"*");
      else logConsole("err","Preview não está aberto.");
    };
    logConsole("ok","Console pronto. console.log do preview aparece aqui.");
  }
  function infoHTML(){
    const p=info.permissions;
    const presets=[["#0e7c86","#db2777"],["#2563eb","#06b6d4"],["#16a34a","#84cc16"],
      ["#f59e0b","#ef4444"],["#7c3aed","#db2777"],["#111827","#374151"],["#0ea5e9","#6366f1"],["#ec4899","#f97316"]];
    return `<div class="info-form">
      <div class="row" style="align-items:center;gap:14px">
        <span data-iconprev>${iconHTML({icon:info.icon,iconGradient:info.iconGradient,iconImage:info.iconImage,iconCss:info.iconCss,iconBgMode:info.iconBgMode,iconAngle:info.iconAngle})}</span>
        <span><strong data-infoname>${esc(info.name)}</strong><br>
        <span class="muted small">ID: ${esc(slugify(info.name)||"meu-app")} · pasta Home/.apps/${esc(slugify(info.name)||"meu-app")}/</span></span>
      </div>
      <label class="field">Nome <input data-i="name" value="${esc(info.name)}"></label>
      <label class="field">Descrição <textarea data-i="description" rows="2">${esc(info.description)}</textarea></label>
      <div class="grid2">
        <label class="field">Emoji do ícone <input data-i="icon" maxlength="4" value="${esc(info.icon)}"></label>
        <label class="field">Versão <input data-i="version" value="${esc(info.version)}"></label>
        <label class="field">Autor <input data-i="author" value="${esc(info.author)}" placeholder="Seu nome"></label>
        <label class="field">ID na loja <input data-i="storeId" value="${esc(info.storeId)}" placeholder="meu-app"></label>
        <label class="field">Largura da janela <input data-i="width" type="number" min="280" max="2400" value="${info.width}"></label>
        <label class="field">Altura da janela <input data-i="height" type="number" min="220" max="1800" value="${info.height}"></label>
        <label class="field">Ao fechar a janela
          <select data-i="closeBehavior">
            <option value="close" ${info.closeBehavior!=="minimize"?"selected":""}>Fechar o app</option>
            <option value="minimize" ${info.closeBehavior==="minimize"?"selected":""}>Minimizar para o dock</option>
          </select></label>
        <label class="field">Extensões de arquivo associadas
          <input data-i="fileExtensions" value="${esc((info.fileExtensions||[]).join(", "))}" placeholder="ex.: nota, lista"></label>
      </div>
      <p class="muted small">Arquivos com essas extensões abrem neste app pelo Files;
      o conteúdo chega em <code>(await nexa.info()).openFile</code>.</p>
      <h4>Fundo do ícone</h4>
      <div class="row">
        ${[["solid","Sólido"],["gradient","Gradiente"],["css","CSS personalizado"]].map(([v,l])=>
          `<label class="chk"><input type="radio" name="bgmode" value="${v}" ${info.iconBgMode===v?"checked":""}> ${l}</label>`).join("")}
      </div>
      <div class="row" style="margin:8px 0">
        ${presets.map(([a,b])=>`<button class="preset" data-preset="${a}|${b}" title="${a} → ${b}"
          style="background:linear-gradient(135deg,${a},${b})"></button>`).join("")}
      </div>
      <div class="grid2">
        <label class="field">Cor 1 <input type="color" data-c="0" value="${esc(info.iconGradient[0])}"></label>
        <label class="field">Cor 2 <input type="color" data-c="1" value="${esc(info.iconGradient[1])}"></label>
        <label class="field">Ângulo do gradiente <input data-i="iconAngle" type="number" min="0" max="360" value="${info.iconAngle}"></label>
      </div>
      <label class="field">CSS personalizado do fundo
        <input data-i="iconCss" value="${esc(info.iconCss||"")}" placeholder="ex.: radial-gradient(circle at 30% 30%, #fde68a, #f59e0b)"></label>
      <div class="row">
        <label class="btn small">Enviar imagem de ícone<input type="file" accept="image/*" data-iconfile hidden></label>
        ${info.iconImage?'<button class="btn small danger" data-clearicon>Remover imagem</button>':""}
        <span class="muted small">PNG/JPG/WebP até ~800 KB; substitui o emoji.</span>
      </div>
      <h4>Permissões</h4>
      <label class="chk"><input type="checkbox" data-p="read" ${p.read!==false?"checked":""}> Ler a pasta privada do app (Home/.apps/…)</label>
      <label class="chk"><input type="checkbox" data-p="write" ${p.write!==false?"checked":""}> Gravar na pasta privada do app</label>
      <label class="chk"><input type="checkbox" data-p="assistant" ${p.assistant?"checked":""}> Acesso ao assistente local (<code>nexa.assistant.ask</code>)</label>
      <label class="field">Origens de rede permitidas (uma por linha, HTTPS)
        <textarea data-origins rows="3" placeholder="https://api.exemplo.com">${esc((p.networkOrigins||[]).join("\n"))}</textarea></label>
      <p class="muted small"><code>nexa.net.fetch(url)</code> só busca origens declaradas aqui;
      qualquer outra é negada, e CORS do servidor continua valendo.</p>
      <h4>Diretórios</h4>
      <p class="muted small">Legível/gravável: somente <code>Home/.apps/${esc(slugify(info.name)||"meu-app")}/</code>
      (conforme as permissões acima). Nenhum outro diretório do sistema é acessível ao app.</p>
    </div>`;
  }
  function bindInfo(){
    const refreshIcon=()=>{
      const prev=$("[data-iconprev]",left);
      if(prev)prev.innerHTML=iconHTML({icon:info.icon,iconGradient:info.iconGradient,
        iconImage:info.iconImage,iconCss:info.iconCss,iconBgMode:info.iconBgMode,iconAngle:info.iconAngle});
      const n=$("[data-infoname]",left);if(n)n.textContent=info.name;
      persist();
    };
    $$("[data-i]",left).forEach(inp=>{
      inp.oninput=()=>{
        const k=inp.dataset.i;
        if(k==="fileExtensions")info.fileExtensions=inp.value.split(/[\s,;]+/).map(x=>x.replace(/^\./,"").toLowerCase()).filter(Boolean);
        else if(["width","height","iconAngle"].includes(k))info[k]=+inp.value||info[k];
        else info[k]=inp.value;
        dirty=true;refreshIcon();
      };
    });
    $$("[name=bgmode]",left).forEach(r=>r.onchange=()=>{info.iconBgMode=r.value;dirty=true;refreshIcon()});
    $$("[data-preset]",left).forEach(b=>b.onclick=()=>{
      info.iconGradient=b.dataset.preset.split("|");
      if(info.iconBgMode==="solid")info.iconBgMode="gradient";
      dirty=true;showTab("info")});
    $$("[data-c]",left).forEach(inp=>inp.oninput=()=>{
      info.iconGradient[+inp.dataset.c]=inp.value;dirty=true;refreshIcon()});
    const file=$("[data-iconfile]",left);
    if(file)file.onchange=()=>{
      const f=file.files[0];if(!f)return;
      if(f.size>800000){toast("Imagem passa de ~800 KB.");return}
      const rd=new FileReader();
      rd.onload=()=>{info.iconImage=String(rd.result);dirty=true;showTab("info");toast("Imagem de ícone aplicada.")};
      rd.readAsDataURL(f);
    };
    const clear=$("[data-clearicon]",left);
    if(clear)clear.onclick=()=>{info.iconImage="";dirty=true;showTab("info")};
    $$("[data-p]",left).forEach(c=>c.onchange=()=>{
      info.permissions[c.dataset.p]=c.checked;dirty=true;persist()});
    const origins=$("[data-origins]",left);
    if(origins)origins.oninput=()=>{
      info.permissions.networkOrigins=origins.value.split(/\n/).map(x=>x.trim()).filter(Boolean);
      dirty=true;persist()};
  }
  function manifestHTML(){
    const meta=draftMeta();const{html,...rest}=meta;
    return `<div class="info-form">
      <p class="muted small">Manifesto do pacote <code>.nexa.json</code> (o código vai no campo <code>html</code>).</p>
      <pre class="manifest" data-manifest>${esc(JSON.stringify({...rest,html:code.slice(0,400)+(code.length>400?"…":"")},null,2))}</pre>
      <div class="row">
        <button class="btn small" data-copy>Copiar manifesto</button>
        <button class="btn small" data-export>Exportar pacote .nexa.json</button>
        <button class="btn small" data-exporthtml>Exportar HTML avulso</button>
        <label class="btn small">Importar pacote<input type="file" accept=".json,application/json" data-import hidden></label>
      </div>
      <label class="field">Editar manifesto (JSON sem o html)
        <textarea data-manifest-edit rows="10">${esc(JSON.stringify(rest,null,2))}</textarea></label>
      <button class="btn small primary" data-apply-manifest>Aplicar manifesto</button>
    </div>`;
  }
  function bindManifest(){
    $("[data-copy]",left).onclick=async()=>{
      const meta=draftMeta();
      try{await navigator.clipboard.writeText(JSON.stringify(meta,null,2));toast("Manifesto copiado.")}
      catch(e){toast("Não deu para copiar automaticamente.")}};
    $("[data-export]",left).onclick=()=>{
      download((slugify(info.name)||"meu-app")+".nexa.json",
        JSON.stringify(draftMeta(),null,2),"application/json")};
    $("[data-exporthtml]",left).onclick=()=>{
      const meta=draftMeta();
      download((slugify(info.name)||"meu-app")+".html",
        injectNexaBridge(code,meta,true),"text/html")};
    const imp=$("[data-import]",left);
    imp.onchange=async()=>{
      const f=imp.files[0];if(!f)return;
      try{applyPackage(JSON.parse(await f.text()));toast("Pacote importado.")}
      catch(e){toast("Importação falhou: "+e.message)}};
    $("[data-apply-manifest]",left).onclick=()=>{
      try{
        const parsed=JSON.parse($("[data-manifest-edit]",left).value);
        applyPackage({...parsed,html:code});
        toast("Manifesto aplicado.");
      }catch(e){toast("Manifesto inválido: "+e.message)}};
  }
  function applyPackage(pkg){
    const v=validateManifest(pkg);
    if(!v.ok)throw new Error(v.errors.join(" "));
    const n=v.normalized;
    info={...structuredClone(defaults),...n};delete info.html;delete info.nexa;
    code=n.html;dirty=true;
    showTab("editor");renderPreview();
  }
  function showTab(tab){
    currentTab=tab;
    $$("[data-tab]",win.body).forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));
    if(tab==="editor"){left.innerHTML=editorHTML();bindEditor()}
    else if(tab==="info"){left.innerHTML=infoHTML();bindInfo()}
    else{left.innerHTML=manifestHTML();bindManifest()}
    persist();
  }
  function openTemplates(){
    const cats=["Todas",...new Set(BUILDER_TEMPLATES_V5.map(t=>t.cat))];
    modal("Começar de um modelo",`
      <input type="search" data-tq placeholder="Buscar modelo…" style="width:100%;padding:10px;border-radius:9px">
      <div class="row" style="margin:10px 0">${cats.map((c,i)=>
        `<button class="btn small ${i===0?"primary":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <div class="template-grid" data-tgrid></div>`,
      null,{okLabel:"Fechar",hideCancel:true,wide:true});
    const ov=$(".modal-overlay:last-child");
    let cat="Todas";
    const draw=()=>{
      const q=normText($("[data-tq]",ov).value);
      const list=BUILDER_TEMPLATES_V5.filter(t=>(cat==="Todas"||t.cat===cat)&&
        (!q||normText(t.name+" "+t.desc+" "+t.cat).includes(q)));
      $("[data-tgrid]",ov).innerHTML=list.length?list.map(t=>
        `<button class="template-card" data-t="${esc(t.name)}"><strong>${esc(t.name)}</strong>
         <span>${esc(t.desc)}</span><small>${esc(t.cat)}</small></button>`).join("")
        :'<p class="muted">Nenhum modelo encontrado.</p>';
      $$("[data-t]",ov).forEach(b=>b.onclick=()=>{
        const t=BUILDER_TEMPLATES_V5.find(x=>x.name===b.dataset.t);
        code=t.html;info.name=t.name;dirty=true;
        ov.remove();showTab("editor");renderPreview();
        toast("Modelo “"+t.name+"” carregado.")});
    };
    $("[data-tq]",ov).oninput=draw;
    $$("[data-cat]",ov).forEach(b=>b.onclick=()=>{
      cat=b.dataset.cat;
      $$("[data-cat]",ov).forEach(x=>x.classList.toggle("primary",x===b));draw()});
    draw();
  }
  function openAssistant(){
    const suggestions=["Crie um pomodoro","Crie notas que salvam","Crie um quiz",
      "Crie um controle de despesas","Modo escuro","Cor de fundo azul","Título Meu App Novo"];
    let refImage="";
    modal("Assistente local",`
      <p class="muted small">Assistente por regras, sem IA em nuvem. Toque numa sugestão ou escreva o pedido.</p>
      <div class="row" style="flex-wrap:wrap">${suggestions.map(s=>
        `<button class="btn small" data-sug="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <label class="field" style="margin-top:10px">Pedido
        <input type="text" data-ask placeholder="Ex.: crie um contador persistente"></label>
      <div class="row">
        <label class="btn small">Anexar imagem de referência
          <input type="file" accept="image/*" data-ref hidden></label>
        <span data-refbox></span>
      </div>
      <div class="row hidden" data-refactions>
        <button class="btn small" data-ref-icon>Usar como ícone</button>
        <button class="btn small" data-ref-bg>Usar como fundo do app</button>
      </div>
      <p data-answer class="muted"></p>`,
      ov=>{
        const prompt=$("[data-ask]",ov).value;
        const r=assistantGenerate(prompt,code);
        $("[data-answer]",ov).textContent=r.message;
        if(r.ok){
          code=r.html;if(r.name)info.name=r.name;dirty=true;
          showTab("editor");renderPreview();
        }
        return r.ok;
      },{okLabel:"Gerar / aplicar",wide:true});
    const ov=$(".modal-overlay:last-child");
    $$("[data-sug]",ov).forEach(b=>b.onclick=()=>{
      $("[data-ask]",ov).value=b.dataset.sug;
      $("[data-ask]",ov).focus()});
    const ref=$("[data-ref]",ov);
    ref.onchange=()=>{
      const f=ref.files[0];if(!f)return;
      if(f.size>1200000){toast("Imagem de referência passa de ~1,2 MB.");return}
      const rd=new FileReader();
      rd.onload=()=>{
        refImage=String(rd.result);
        $("[data-refbox]",ov).innerHTML=`<img src="${refImage}" alt="Referência" class="ref-thumb">`;
        $("[data-refactions]",ov).classList.remove("hidden");
      };
      rd.readAsDataURL(f);
    };
    $("[data-ref-icon]",ov).onclick=()=>{
      if(!refImage)return;
      info.iconImage=refImage;dirty=true;persist();
      toast("Imagem de referência virou o ícone do app.")};
    $("[data-ref-bg]",ov).onclick=()=>{
      if(!refImage)return;
      const style=`<style id="nexa-ref-bg">body{background-image:url(${refImage});background-size:cover;background-position:center}</style>`;
      code=code.includes('id="nexa-ref-bg"')
        ?code.replace(/<style id="nexa-ref-bg">[\s\S]*?<\/style>/,style)
        :code.includes("</head>")?code.replace("</head>",style+"</head>"):style+code;
      dirty=true;showTab("editor");renderPreview();
      toast("Imagem de referência virou o fundo do app.")};
  }
  function install(runAfter){
    const meta=draftMeta();
    const v=validateManifest(meta);
    if(!v.ok){toast("Não deu para instalar: "+v.errors.join(" "));showTab("info");return}
    const p=meta.permissions;
    const perms=[
      p.read?"Ler a pasta privada Home/.apps/"+meta.id+"/":null,
      p.write?"Gravar na pasta privada Home/.apps/"+meta.id+"/":null,
      ...(p.networkOrigins||[]).map(o=>"Acessar a rede: "+o),
      p.assistant?"Usar o assistente local":null,
      ...(meta.fileExtensions||[]).map(x=>"Abrir arquivos ."+x+" pelo Files"),
      meta.closeBehavior==="minimize"?"Minimizar (em vez de fechar) ao clicar no X":null,
    ].filter(Boolean);
    modal("Instalar “"+meta.name+"”?",`
      <div class="row" style="align-items:center;gap:12px">${iconHTML(meta)}
        <span><strong>${esc(meta.name)}</strong> <span class="muted">v${esc(meta.version)}</span><br>
        <span class="muted small">${esc(meta.description||"Sem descrição.")}</span></span></div>
      <h4>Permissões pedidas</h4>
      ${perms.length?`<ul>${perms.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`
        :'<p class="muted">Nenhuma permissão especial.</p>'}
      <p class="muted small">O app roda isolado (iframe sandbox) e só fala com o sistema pela ponte <code>window.nexa</code>.</p>`,
      ()=>{
        const n=v.normalized;
        const app={id:meta.id,...n,custom:true,installedAt:Date.now()};
        const idx=installed.findIndex(a=>a.id===app.id);
        if(idx>=0)installed[idx]=app;else installed.push(app);
        save("installed",installed);
        privateAppFolder(app.id,true);
        dirty=false;persist();renderWidgets();renderQuick();renderDock();
        toast("“"+app.name+"” instalado no sistema.");
        logConsole("ok","Instalado: "+app.name+" ("+app.id+")");
        if(runAfter)openApp(app.id);
      },{okLabel:runAfter?"Instalar e executar":"Instalar"});
  }
  function saveProject(){
    const folders=allFolders();
    const suggested=(slugify(info.name)||"meu-app")+".nexa.json";
    modal("Salvar projeto nos Files",`
      <label class="field">Nome do arquivo <input data-sname value="${esc(suggested)}"></label>
      <label class="field">Pasta <select data-sfolder>
        ${folders.map(f=>`<option value="${esc(f.join("/"))}" ${f.join("/")=="Documents"?"selected":""}>${esc(f.join("/"))}</option>`).join("")}
      </select></label>
      <p class="muted small">O projeto (.nexa.json) reabre no App Builder pelo Files.</p>`,
      ov=>{
        let name=$("[data-sname]",ov).value.trim()||suggested;
        if(!name.toLowerCase().endsWith(".nexa.json"))name+=".nexa.json";
        const folder=$("[data-sfolder]",ov).value.split("/");
        writeFileAt([...folder,name],JSON.stringify(draftMeta(),null,2));
        savedPath=[...folder,name].join("/");dirty=false;persist();
        toast("Projeto salvo em "+savedPath);
      },{okLabel:"Salvar"});
  }
  function menu(kind,ev){
    const items={
      view:[
        {label:(layoutMode==="split"?"✓ ":"")+"Divisão lado a lado",fn:()=>setLayout("split")},
        {label:(layoutMode==="tabs"?"✓ ":"")+"Divisão por abas",fn:()=>setLayout("tabs")},
        {label:(autoRun?"✓ ":"")+"Execução automática",fn:()=>{autoRun=!autoRun;persist();if(autoRun)renderPreview()}},
        {label:"Mobile",fn:()=>setDevice("mobile")},
        {label:"Tablet",fn:()=>setDevice("tablet")},
        {label:"Desktop",fn:()=>setDevice("desktop")},
      ],
      run:[
        {label:"Executar no sistema",fn:()=>install(true)},
        {label:"Só instalar",fn:()=>install(false)},
        {label:"Recarregar preview",fn:renderPreview},
        {label:"Abrir console",fn:()=>{subTab="console";showTab("editor")}},
      ],
      app:[
        {label:"Começar de um modelo…",fn:openTemplates},
        {label:"Salvar projeto nos Files…",fn:saveProject},
        {label:"Baixar manifesto (.nexa.json)",fn:()=>{showTab("manifest");$("[data-export]",left).click()}},
        {label:"Assistente local…",fn:openAssistant},
        {label:"Redefinir projeto",fn:()=>{
          confirmModal("Redefinir o projeto? Código e informações voltam ao padrão.",()=>{
            info=structuredClone(defaults);
            code="<!DOCTYPE html>\n<html lang=\"pt-BR\"><head><meta charset=\"utf-8\"><title>Meu App</title></head>\n<body><h1>Meu App</h1></body></html>";
            savedPath=null;dirty=true;showTab("editor");renderPreview();
          })}},
      ],
    }[kind];
    contextMenu(ev.clientX,ev.clientY,items);
  }
  function setLayout(mode){
    layoutMode=mode;
    $("[data-main]",win.body).classList.toggle("tabs-mode",mode==="tabs");
    persist();
  }
  function setDevice(d){
    device=d;
    $$("[data-dev]",win.body).forEach(b=>b.classList.toggle("on",b.dataset.dev===d));
    renderPreview();
  }
  $$("[data-tab]",win.body).forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
  $$("[data-ptab]",win.body).forEach(b=>b.onclick=()=>{
    previewTab=b.dataset.ptab;
    $$("[data-ptab]",win.body).forEach(x=>x.classList.toggle("on",x===b));
    renderPreview();
  });
  $$("[data-dev]",win.body).forEach(b=>b.onclick=()=>setDevice(b.dataset.dev));
  $("[data-reload]",win.body).onclick=renderPreview;
  $("[data-save]",win.body).onclick=saveProject;
  $("[data-run]",win.body).onclick=()=>install(true);
  $("[data-runmenu]",win.body).onclick=e=>contextMenu(e.clientX,e.clientY,[
    {label:"Executar no sistema",fn:()=>install(true)},
    {label:"Só instalar",fn:()=>install(false)},
    {label:"Só recarregar o preview",fn:renderPreview},
  ]);
  $$("[data-menu]",win.body).forEach(b=>b.onclick=e=>menu(b.dataset.menu,e));
  win.onCleanup=()=>{if(cleanupPreview)cleanupPreview()};

  // Abrir projeto .nexa.json vindo do Files
  if(Array.isArray(arg)){
    const n=nodeAt(arg);
    if(n&&n.type==="file"){
      try{
        applyPackage(JSON.parse(n.content||"{}"));
        savedPath=arg.join("/");dirty=false;
        toast("Projeto aberto: "+savedPath);
      }catch(e){toast("Não deu para abrir o projeto: "+e.message)}
    }
  }
  showTab("editor");
  renderPreview();
  persist();
}

let vcsStore=load("vcs",{repos:{}});
const saveVcs=()=>{
  const size=JSON.stringify(vcsStore).length;
  if(size>1800000)toast("Aviso: versões locais ocupando "+Math.round(size/1024)+" KB do armazenamento do navegador.");
  save("vcs",vcsStore);
};
const repoKey=path=>path.join("/");
function snapshotFolder(path){
  const root=nodeAt(path);const files={};let total=0;
  if(!root||root.type!=="folder")return files;
  (function walk(node,rel){
    (node.children||[]).forEach(c=>{
      const r=rel?rel+"/"+c.name:c.name;
      if(c.type==="folder")walk(c,r);
      else{
        const content=c.content||"";
        if(content.startsWith("data:")&&content.length>200000)return; // mídia grande fora do snapshot
        files[r]=content;total+=content.length;
      }
    });
  })(root,"");
  if(total>900000)toast("Aviso: snapshot grande ("+Math.round(total/1024)+" KB). Versões locais têm limite do navegador.");
  return files;
}
function applySnapshot(path,files){
  const root=ensureFolderPath(path);
  const keep=new Set(Object.keys(files));
  (function prune(node,rel){
    node.children=(node.children||[]).filter(c=>{
      const r=rel?rel+"/"+c.name:c.name;
      if(c.type==="folder"){prune(c,r);return c.children.length>0||[...keep].some(k=>k.startsWith(r+"/"))}
      return keep.has(r);
    });
  })(root,"");
  Object.entries(files).forEach(([rel,content])=>{
    const segs=rel.split("/");let node=root;
    segs.slice(0,-1).forEach(seg=>{
      let child=node.children.find(c=>c.name===seg);
      if(!child){child=folder(seg);node.children.push(child)}
      node=child;
    });
    const name=segs[segs.length-1];
    let f=node.children.find(c=>c.name===name);
    if(!f){f=file(name,content);node.children.push(f)}
    else{f.content=content;f.modified=Date.now()}
  });
  saveFS();
}
function findRepo(path){
  for(let i=path.length;i>=1;i--){
    const key=repoKey(path.slice(0,i));
    if(vcsStore.repos[key])return{key,root:path.slice(0,i),repo:vcsStore.repos[key]};
  }
  return null;
}
function gitLocal(cwd,args,print){
  const sub=args[0];
  const usage="Uso: git init | status | add <arquivo|.> | commit -m \"mensagem\" | log | branch [nome] | checkout <branch>\nVersões locais, sem servidor: não há remoto nem push sem conta.";
  if(!sub)return print(usage);
  if(sub==="init"){
    const key=repoKey(cwd);
    if(vcsStore.repos[key])return print("Já existe um repositório de versões locais em /"+key);
    vcsStore.repos[key]={root:cwd,current:"main",branches:{main:null},commits:{},staged:{},created:Date.now()};
    saveVcs();logEvent("versoes","Inicializou versões locais em /"+key);
    return print("Repositório de versões locais criado em /"+key+" (branch main, sem servidor).");
  }
  const found=findRepo(cwd);
  if(!found)return print("git: nenhum repositório de versões locais aqui. Use 'git init' nesta pasta.");
  const{key,root,repo}=found;
  const relOf=p=>p.slice(root.length).join("/");
  if(sub==="status"){
    const st=vcsStatus(repo,snapshotFolder(root));
    print("Em /"+key+" · branch "+repo.current+" (versões locais, sem servidor)");
    if(st.clean)print("Nada para commitar: pasta igual ao último commit.");
    else st.changes.forEach(c=>print("  "+c.state+": "+c.path));
    return;
  }
  if(sub==="add"){
    const target=args[1];
    if(!target)return print("Uso: git add <arquivo> ou git add .");
    const snap=snapshotFolder(root);
    if(target==="."||target==="*"){
      Object.entries(snap).forEach(([p,c])=>repo.staged[p]=c);
      Object.keys(vcsHeadFiles(repo)).forEach(p=>{if(!(p in snap))repo.staged[p]=null});
      saveVcs();return print("Tudo preparado para commit ("+Object.keys(repo.staged).length+" item(ns)).");
    }
    const abs=[...cwd,...target.split("/").filter(x=>x&&x!==".")];
    const rel=relOf(abs);
    if(rel in snap){repo.staged[rel]=snap[rel];saveVcs();return print("Preparado: "+rel)}
    if(rel in vcsHeadFiles(repo)){repo.staged[rel]=null;saveVcs();return print("Exclusão preparada: "+rel)}
    return print("git add: arquivo não encontrado: "+target);
  }
  if(sub==="commit"){
    const mi=args.indexOf("-m");
    const msg=mi>=0?args.slice(mi+1).join(" "):"";
    if(!msg)return print('Uso: git commit -m "mensagem"');
    if(!Object.keys(repo.staged||{}).length)
      return print("Nada preparado. Use 'git add .' antes do commit.");
    try{
      const c=vcsCommitStaged(repo,msg);
      if(Object.keys(repo.commits).length>100)print("Aviso: mais de 100 commits locais; considere exportar o histórico no Code.");
      saveVcs();logEvent("versoes","Commit local em /"+key+": "+msg);
      print("["+repo.current+" "+c.id.slice(0,7)+"] "+msg);
    }catch(e){print("git commit: "+e.message)}
    return;
  }
  if(sub==="log"){
    const log=vcsLog(repo);
    if(!log.length)return print("(sem commits ainda)");
    log.forEach(c=>print(c.id.slice(0,7)+"  "+new Date(c.time).toLocaleString("pt-BR")+"  "+c.message));
    return;
  }
  if(sub==="branch"){
    if(!args[1]){
      Object.keys(repo.branches).forEach(b=>print((b===repo.current?"* ":"  ")+b));
      return;
    }
    try{vcsBranch(repo,args[1]);saveVcs();print("Branch local criada: "+args[1])}
    catch(e){print("git branch: "+e.message)}
    return;
  }
  if(sub==="checkout"){
    if(!args[1])return print("Uso: git checkout <branch>");
    try{
      const files=vcsCheckout(repo,args[1]);
      applySnapshot(root,files);saveVcs();
      logEvent("versoes","Trocou para a branch local "+args[1]+" em /"+key);
      print("Agora na branch "+args[1]+". Arquivos restaurados do último commit dela.");
    }catch(e){print("git checkout: "+e.message)}
    return;
  }
  if(sub==="push"||sub==="pull"||sub==="remote"||sub==="clone")
    return print("git "+sub+": sem servidor/conta nesta fase. As versões são locais; exporte o histórico em JSON pelo Code › Versões.");
  print("git: comando não suportado neste motor local: "+sub+"\n"+usage);
}

/* ---------- NodeJS simulado no navegador (sobre o FS virtual) ---------- */
function nodeResolvePath(cwd,p){
  p=String(p||"");
  let parts=p.startsWith("/")?[]:[...cwd];
  p.split("/").filter(Boolean).forEach(s=>{
    if(s==="..")parts.pop();else if(s!==".")parts.push(s);
  });
  return parts;
}
function runNodeSimulated(code,opts={}){
  const cwd=opts.cwd||["Home"];
  const filename=opts.filename||"script.js";
  const argv=opts.argv||[];
  const out=[];
  const print=(kind,args)=>{
    out.push(args.map(a=>{
      if(typeof a==="string")return a;
      try{const j=JSON.stringify(a);return j===undefined?String(a):j}catch(e){return String(a)}
    }).join(" "));
    if(opts.onLine)opts.onLine(kind,out[out.length-1]);
  };
  const timers=new Set();
  const fakeSetTimeout=(fn,ms,...rest)=>{
    const id=setTimeout(()=>{timers.delete(id);
      try{fn(...rest)}catch(e){print("error",["Erro (setTimeout): "+e.message])}},
      Math.min(+ms||0,10000));
    timers.add(id);return id;
  };
  const fakeSetInterval=(fn,ms,...rest)=>{
    let n=0;
    const id=setInterval(()=>{if(++n>100){clearInterval(id);timers.delete(id);return}
      try{fn(...rest)}catch(e){print("error",["Erro (setInterval): "+e.message]);clearInterval(id)}},
      Math.max(10,Math.min(+ms||0,10000)));
    timers.add(id);return id;
  };
  const pathMod={
    join:(...parts)=>"/"+parts.join("/").split("/").filter(s=>s&&s!==".").reduce((acc,s)=>{
      if(s==="..")acc.pop();else acc.push(s);return acc},[]).join("/"),
    resolve:(...parts)=>"/"+nodeResolvePath(cwd,parts.join("/")).join("/"),
    basename:p=>String(p).split("/").filter(Boolean).pop()||"",
    dirname:p=>{const a=String(p).split("/").filter(Boolean);a.pop();return "/"+a.join("/")},
    extname:p=>{const b=pathMod.basename(p);const i=b.lastIndexOf(".");return i>0?b.slice(i):""},
    parse:p=>({dir:pathMod.dirname(p),base:pathMod.basename(p),
      ext:pathMod.extname(p),name:pathMod.basename(p).replace(/\.[^.]*$/,"")}),
    sep:"/",
  };
  const fsMod={
    readFileSync:(p,enc)=>{
      const parts=nodeResolvePath(cwd,p);const n=nodeAt(parts);
      if(!n||n.type!=="file")throw new Error("ENOENT: arquivo não encontrado: "+p);
      return n.content||"";
    },
    writeFileSync:(p,data)=>{
      const parts=nodeResolvePath(cwd,p);
      writeFileAt(parts,String(data));
    },
    appendFileSync:(p,data)=>{
      const parts=nodeResolvePath(cwd,p);const n=nodeAt(parts);
      writeFileAt(parts,(n&&n.type==="file"?n.content||"":"")+String(data));
    },
    existsSync:p=>!!nodeAt(nodeResolvePath(cwd,p)),
    readdirSync:p=>{
      const n=nodeAt(nodeResolvePath(cwd,p||"."));
      if(!n||n.type!=="folder")throw new Error("ENOENT: pasta não encontrada: "+p);
      return n.children.map(c=>c.name);
    },
    mkdirSync:(p,o)=>{
      const parts=nodeResolvePath(cwd,p);
      let dir=FS;
      for(const seg of parts){
        let child=(dir.children||[]).find(c=>c.name===seg);
        if(!child){child=folder(seg);dir.children.push(child)}
        dir=child;
      }
      saveFS();
    },
    statSync:p=>{
      const n=nodeAt(nodeResolvePath(cwd,p));
      if(!n)throw new Error("ENOENT: não encontrado: "+p);
      return{isFile:()=>n.type==="file",isDirectory:()=>n.type==="folder",
        size:(n.content||"").length,mtime:new Date(n.modified||Date.now())};
    },
    unlinkSync:p=>{
      const parts=nodeResolvePath(cwd,p);
      const parent=nodeAt(parts.slice(0,-1));
      if(!parent)throw new Error("ENOENT: "+p);
      parent.children=parent.children.filter(c=>c.name!==parts[parts.length-1]);
      saveFS();
    },
  };
  const osMod={
    platform:()=>"nexa-os (navegador)",arch:()=>"web",
    hostname:()=>"nexa-os",homedir:()=>"/Home",
    userInfo:()=>({username:"convidado",homedir:"/Home"}),
    cpus:()=>[{},{}],totalmem:()=>0,freemem:()=>0,
    tmpdir:()=>"/Downloads",EOL:"\n",
  };
  class EventEmitter{
    constructor(){this._ev={}}
    on(ev,fn){(this._ev[ev]=this._ev[ev]||[]).push(fn);return this}
    once(ev,fn){const w=(...a)=>{this.off(ev,w);fn(...a)};return this.on(ev,w)}
    off(ev,fn){this._ev[ev]=(this._ev[ev]||[]).filter(f=>f!==fn);return this}
    emit(ev,...args){(this._ev[ev]||[]).slice().forEach(fn=>fn(...args));
      return!!(this._ev[ev]||[]).length}
  }
  const moduleCache=new Map();
  function makeRequire(fromDir){
    return function requireSim(name){
      const mod=String(name).replace(/^node:/,"");
      if(mod==="fs")return fsMod;
      if(mod==="path")return pathMod;
      if(mod==="os")return osMod;
      if(mod==="events")return{EventEmitter};
      if(mod==="util")return{format:(...a)=>a.map(String).join(" "),
        inspect:v=>{try{return JSON.stringify(v)}catch(e){return String(v)}}};
      if(mod.startsWith(".")||mod.startsWith("/")){
        let parts=nodeResolvePath(fromDir,mod);
        let n=nodeAt(parts);
        if(!n||n.type!=="file"){
          const withJs=[...parts.slice(0,-1),parts[parts.length-1]+".js"];
          if(nodeAt(withJs)){parts=withJs;n=nodeAt(parts)}
        }
        if(!n||n.type!=="file")throw new Error("Cannot find module '"+name+"'");
        const key=parts.join("/");
        if(moduleCache.has(key))return moduleCache.get(key);
        if(moduleCache.size>50)throw new Error("Módulos demais (limite da simulação).");
        const sub={exports:{}};
        moduleCache.set(key,sub.exports);
        execModule(n.content||"",parts.slice(0,-1),parts[parts.length-1],sub);
        moduleCache.set(key,sub.exports);
        return sub.exports;
      }
      throw new Error("Cannot find module '"+name+
        "' (Node simulado: fs, path, os, events, util e arquivos .js relativos)");
    };
  }
  function execModule(src,dir,name,mod){
    const processSim={
      argv:["node",filename,...argv],
      env:{HOME:"/Home",USER:"convidado",NEXA_OS:"1",NODE_ENV:"development"},
      cwd:()=>"/"+cwd.join("/"),platform:"nexa-os (navegador)",
      version:"v20.0.0-simulado",exit:(c=0)=>{throw Object.assign(
        new Error("process.exit("+c+")"),{__exit:c})},
      stdout:{write:s=>print("log",[String(s).replace(/\n$/,"")])},
      stderr:{write:s=>print("error",[String(s).replace(/\n$/,"")])},
    };
    const consoleSim={
      log:(...a)=>print("log",a),info:(...a)=>print("log",a),
      warn:(...a)=>print("warn",a),error:(...a)=>print("error",a),
      debug:(...a)=>print("log",a),
      table:v=>print("log",[v]),dir:v=>print("log",[v]),
    };
    const fn=new Function("console","process","require","module","exports",
      "__filename","__dirname","setTimeout","setInterval","clearTimeout","clearInterval",
      "Buffer","global",
      '"use strict";\n'+src);
    fn(consoleSim,processSim,makeRequire(dir),mod,mod.exports,
      "/"+[...dir,name].join("/"),"/"+dir.join("/"),
      fakeSetTimeout,fakeSetInterval,
      id=>{clearTimeout(id);clearInterval(id);timers.delete(id)},
      id=>{clearInterval(id);timers.delete(id)},
      {from:s=>String(s),alloc:n=>"".padStart(n,"\0")},{});
  }
  const mainModule={exports:{}};
  try{
    execModule(String(code),cwd,filename,mainModule);
  }catch(e){
    if(e&&e.__exit!==undefined){
      if(e.__exit!==0)print("error",["processo terminou com código "+e.__exit]);
    }else{
      const stack=String(e.stack||"").split("\n").slice(0,3).join("\n");
      print("error",["Erro: "+e.message+(stack?"\n"+stack:"")]);
      return{ok:false,lines:out,error:e.message,exports:mainModule.exports};
    }
  }
  return{ok:true,lines:out,exports:mainModule.exports};
}

/* ---------- Terminal ampliado (fase 5) ---------- */
function createTerminal(container){
  let cwd=["Home"];const hist=[];let hi=0;
  container.innerHTML="";
  const term=el("div","term");container.append(term);
  const print=t=>{term.append(document.createTextNode(String(t)+"\n"));term.scrollTop=term.scrollHeight};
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
    // echo com redirecionamento: echo texto > arquivo / >> arquivo
    const redir=/^echo\s+(.*?)\s*(>>?)\s*(\S+)\s*$/.exec(cmdline);
    if(redir){
      const text=redir[1].replace(/^["']|["']$/g,"");
      const p=resolve(redir[3]);const dir=nodeAt(p.slice(0,-1));
      if(!dir||dir.type!=="folder")return print("echo: pasta não encontrada para "+redir[3]);
      let f=dir.children.find(c=>c.name===p[p.length-1]);
      if(!f){f=file(p[p.length-1],"");dir.children.push(f)}
      f.content=redir[2]===">>"?(f.content||"")+text+"\n":text+"\n";
      f.modified=Date.now();saveFS();logEvent("arquivo","Terminal gravou "+p.join("/"));
      return;
    }
    const args=splitArgs(cmdline);const cmd=args[0];const rest=args.slice(1);const arg=rest.join(" ");
    const dir=nodeAt(cwd);
    switch(cmd){
      case "help":print("Comandos: help, ls [pasta], cd <pasta>, pwd, cat <arquivo>, touch <arquivo>, mkdir <pasta>,\n"+
        "rm <nome>, cp <origem> <destino>, mv <origem> <destino>, echo <texto> [> arquivo], clear, date, whoami,\n"+
        "hostname, neofetch, history, open <arquivo>, grep <texto> [arquivo], find [termo], tree, wc <arquivo>,\n"+
        "head [-n N] <arquivo>, tail [-n N] <arquivo>,\n"+
        "git init|status|add|commit -m \"msg\"|log|branch|checkout  (versões locais, sem servidor),\n"+
        "node <arquivo.js> [args] | node -e \"código\"  (NodeJS simulado no navegador, FS virtual)");
        break;
      case "ls":{const d=nodeAt(resolve(rest[0]||""));if(!d)print("ls: não encontrado: "+arg);
        else if(d.type==="file")print(d.name);
        else print(d.children.filter(c=>!c.name.startsWith(".")||cwd.includes(".apps"))
          .map(c=>c.type==="folder"?c.name+"/":c.name).join("  ")||"(vazio)");break}
      case "cd":{const p=resolve(rest[0]||"Home");const d=nodeAt(p);
        if(d&&d.type==="folder")cwd=p;else print("cd: pasta não encontrada: "+arg);break}
      case "pwd":print("/"+cwd.join("/"));break;
      case "cat":{const d=nodeAt(resolve(rest[0]||""));print(d&&d.type==="file"?d.content||"(vazio)":"cat: arquivo não encontrado: "+arg);break}
      case "touch":if(rest[0]&&dir){if(!dir.children.some(c=>c.name===rest[0]))dir.children.push(file(rest[0],""));saveFS();print("criado: "+rest[0])}break;
      case "mkdir":if(rest[0]&&dir){if(!dir.children.some(c=>c.name===rest[0]))dir.children.push(folder(rest[0]));saveFS();print("pasta criada: "+rest[0])}break;
      case "rm":{const i=dir?dir.children.findIndex(c=>c.name===rest[0]):-1;
        if(i>=0){const [gone]=dir.children.splice(i,1);nodeAt(["Trash"]).children.push(gone);saveFS();print("movido para a lixeira: "+rest[0])}
        else print("rm: não encontrado: "+arg);break}
      case "cp":case "mv":{
        if(rest.length<2){print("Uso: "+cmd+" <origem> <destino>");break}
        const srcPath=resolve(rest[0]),src=nodeAt(srcPath);
        if(!src){print(cmd+": origem não encontrada: "+rest[0]);break}
        let dstPath=resolve(rest[1]);let dstDir=nodeAt(dstPath);
        if(dstDir&&dstDir.type==="folder")dstPath=[...dstPath,src.name];
        const parent=nodeAt(dstPath.slice(0,-1));
        if(!parent||parent.type!=="folder"){print(cmd+": destino inválido: "+rest[1]);break}
        const copy=structuredClone(src);copy.id=uid();copy.name=uniqueName(parent,dstPath[dstPath.length-1]);
        parent.children.push(copy);
        if(cmd==="mv"){const sp=nodeAt(srcPath.slice(0,-1));
          sp.children=sp.children.filter(c=>c!==src)}
        saveFS();print((cmd==="cp"?"copiado":"movido")+": "+rest[0]+" → "+dstPath.join("/"));break}
      case "echo":print(arg);break;
      case "clear":term.innerHTML="";break;
      case "date":print(new Date().toLocaleString("pt-BR"));break;
      case "whoami":print("convidado");break;
      case "hostname":print("nexa-os");break;
      case "history":print(hist.map((h,i)=>`${i+1}  ${h}`).join("\n")||"(sem histórico)");break;
      case "open":{const p=resolve(rest[0]||"");if(nodeAt(p))openFilePath(p);else print("open: não encontrado: "+arg);break}
      case "grep":{
        if(!rest[0]){print("Uso: grep <texto> [arquivo]");break}
        const term2=rest[0].toLowerCase();
        const targets=rest[1]?[{node:nodeAt(resolve(rest[1])),path:resolve(rest[1])}]
          :allFiles(nodeAt(cwd),cwd);
        let hits=0;
        targets.forEach(t=>{if(!t.node||t.node.type!=="file")return;
          String(t.node.content||"").split("\n").forEach((line,idx)=>{
            if(line.toLowerCase().includes(term2)){hits++;print(t.path.join("/")+" · linha "+(idx+1)+": "+line.trim())}})});
        if(!hits)print("grep: nada encontrado para “"+rest[0]+"”");
        break}
      case "find":{
        const q=(rest[0]||"").toLowerCase();let hits=0;
        (function walk(node,path){(node.children||[]).forEach(c=>{const p=[...path,c.name];
          if(!q||c.name.toLowerCase().includes(q)){print("/"+p.join("/")+(c.type==="folder"?"/":""));hits++}
          if(c.type==="folder")walk(c,p)})})(nodeAt(cwd),cwd);
        if(!hits)print("find: nada encontrado.");
        break}
      case "tree":{
        print("/"+cwd.join("/"));
        (function walk(node,prefix){const kids=(node.children||[]).filter(c=>!c.name.startsWith("."));
          kids.forEach((c,i)=>{const last=i===kids.length-1;
            print(prefix+(last?"└── ":"├── ")+c.name+(c.type==="folder"?"/":""));
            if(c.type==="folder")walk(c,prefix+(last?"    ":"│   "))})})(nodeAt(cwd),"");
        break}
      case "wc":{const d=nodeAt(resolve(rest[0]||""));
        if(!d||d.type!=="file")print("wc: arquivo não encontrado: "+arg);
        else{const t=d.content||"";print(`  ${t.split("\n").length} linhas  ${t.split(/\s+/).filter(Boolean).length} palavras  ${t.length} caracteres  ${rest[0]}`)}
        break}
      case "head":case "tail":{
        let n=10;const a=[...rest];
        if(a[0]==="-n"){n=+a[1]||10;a.splice(0,2)}
        else if(/^-\d+$/.test(a[0]||"")){n=+a[0].slice(1);a.shift()}
        const d=nodeAt(resolve(a[0]||""));
        if(!d||d.type!=="file")print(cmd+": arquivo não encontrado: "+(a[0]||""));
        else{const ls2=String(d.content||"").split("\n");
          print((cmd==="head"?ls2.slice(0,n):ls2.slice(-n)).join("\n"))}
        break}
      case "git":gitLocal(cwd,rest,print);break;
      case "node":{
        print("NodeJS simulado no navegador (FS virtual; fs/path/os/events).");
        if(rest[0]==="-e"){
          const src=rest.slice(1).join(" ");
          if(!src){print('Uso: node -e "código"');break}
          runNodeSimulated(src,{cwd,filename:"[eval]",argv:[],onLine:(k,t)=>print(t)});
        }else if(rest[0]){
          const p=resolve(rest[0]);const n=nodeAt(p);
          if(!n||n.type!=="file"){print("node: arquivo não encontrado: "+rest[0]);break}
          runNodeSimulated(n.content||"",{cwd:p.slice(0,-1),filename:p[p.length-1],
            argv:rest.slice(1),onLine:(k,t)=>print(t)});
          logEvent("codigo","Terminal executou node "+p.join("/"));
        }else print("Uso: node <arquivo.js> [args] ou node -e \"código\"");
        break}
      case "neofetch":print("◆ Nexa OS (fase 5)\n  Usuário: convidado (sessão local)\n  Shell: nexa-term 1.0\n  Arquivos: "+allFiles().length+" no sistema virtual\n  Data: "+new Date().toLocaleString("pt-BR"));break;
      default:print(`comando não encontrado: ${cmd} (digite 'help')`);
    }
  }
  term.addEventListener("click",()=>{const i=$("input:not([disabled])",term);if(i)i.focus()});
  promptLine();
  return term;
}

/* ---------- Code avançado (fase 5) ---------- */
function buildCode(win,openPath){
  let tabs=[],active=null,theme=load("code-theme","claro");
  const buffers=new Map(); // chave caminho -> {content,dirty}
  const keyOf=p=>p.join("/");
  let bottomTab="saida",problems=[];
  win.body.innerHTML=`<div class="app-col">
    <div class="toolbar"><strong>Code</strong>
    <button class="btn small" data-a="newfile">Novo arquivo</button><button class="btn small" data-a="newfolder">Nova pasta</button>
    <button class="btn small" data-a="save">Salvar</button>
    <button class="btn small primary" data-a="run">▶ Executar</button>
    <label class="small">Execução <select data-runmode>
      <option value="auto">Automático</option><option value="browser">Navegador</option>
      <option value="node">NodeJS</option><option value="python">Python</option></select></label>
    <button class="btn small" data-a="preview">Preview HTML</button>
    <button class="btn small" data-a="search">Buscar (Ctrl+Shift+F)</button>
    <button class="btn small" data-a="palette">Comandos (Ctrl+Shift+P)</button>
    <button class="btn small" data-a="quickopen">Arquivo (Ctrl+P)</button>
    <span class="spacer"></span>
    <label class="small">Tema <select data-theme>
      <option value="claro">Claro</option><option value="dark">Escuro</option><option value="emerald">Esmeralda</option>
      <option value="cobalt">Cobalto</option><option value="dracula">Drácula</option></select></label>
    <button class="btn small" data-a="term">Terminal</button></div>
    <div class="split" style="flex:1;min-height:0">
      <aside class="sidebar" style="width:230px">
        <div class="tabs" style="padding:0 0 6px">
          <button data-side="explorer" class="sel">Arquivos</button>
          <button data-side="search">Buscar</button>
          <button data-side="versions">Versões</button>
        </div>
        <div data-sidepane></div>
      </aside>
      <div class="app-col" style="flex:1;min-width:0">
        <div class="tabs" data-editortabs></div>
        <div class="code-split">
          <div class="editor-wrap"><div class="line-nums">1</div>
            <div class="hl-wrap"><pre class="hl-pre" aria-hidden="true"></pre>
            <textarea class="code hl-ta" spellcheck="false" placeholder="Abra um arquivo na árvore ao lado, ou crie um novo. Ctrl+P abre arquivo, Ctrl+Shift+P comandos."></textarea></div></div>
          <section data-htmlpreview class="html-preview hidden">
            <div class="preview-head">
              <strong>Preview HTML</strong>
              <span class="seg" data-pvdevices>
                <button data-pvdev="mobile" title="Mobile">▯</button>
                <button data-pvdev="tablet" title="Tablet">▭</button>
                <button data-pvdev="desktop" class="on" title="Desktop">▬</button>
              </span>
              <label class="chk small"><input type="checkbox" data-pvauto checked> Automático</label>
              <button class="btn small" data-a="pv-reload">⟳</button>
              <button class="btn small" data-a="pv-browser">Abrir no Browser</button>
              <button class="btn small" data-a="pv-close">✕</button>
            </div>
            <div class="preview-wrap" data-pvwrap></div>
            <div class="pv-console" data-pvconsole>Console do preview aparece aqui.</div>
          </section>
        </div>
        <div data-bottom style="height:230px;display:flex;flex-direction:column;border-top:1px solid rgba(120,140,160,.3)">
          <div class="tabs" data-bottomtabs style="padding-top:4px">
            <button data-bt="saida" class="sel">Saída</button>
            <button data-bt="problemas">Problemas <span data-probcount></span></button>
            <button data-bt="terminal">Terminal</button>
            <span class="spacer"></span>
            <button class="btn small" data-a="hidebottom">Ocultar painel</button>
          </div>
          <div data-bottompane style="flex:1;min-height:0;display:flex;flex-direction:column"></div>
        </div>
        <div class="statusbar"><span data-file>Nenhum arquivo</span><span data-lang></span><span>UTF-8</span><span data-pos>Ln 1, Col 1</span>
          <span class="muted">Python: subconjunto local · Git: versões locais sem servidor</span></div>
      </div></div></div>`;
  const sidePane=$("[data-sidepane]",win.body),tabsEl=$("[data-editortabs]",win.body),
    ta=$("textarea.code",win.body),nums=$(".line-nums",win.body),pre=$(".hl-pre",win.body),
    bottom=$("[data-bottom]",win.body),bottomPane=$("[data-bottompane]",win.body);
  let termHost=null;
  let outputLines=["Saída de execução aparece aqui. ▶ Executar roda JS/HTML/JSON/Markdown/Python (subconjunto) do arquivo atual."];
  let previewHTML=null;
  let runMode=load("code-runmode","auto"),pvOpen=false,pvDevice="desktop",pvTimer=null;
  const pvPane=$("[data-htmlpreview]",win.body),pvWrap=$("[data-pvwrap]",win.body),
    pvConsole=$("[data-pvconsole]",win.body);
  $("[data-runmode]",win.body).value=runMode;
  $("[data-runmode]",win.body).onchange=e=>{runMode=e.target.value;save("code-runmode",runMode);
    printOut("Modo de execução: "+e.target.selectedOptions[0].textContent)};
  function pvLog(text){
    if(pvConsole.dataset.empty!=="1"){pvConsole.textContent="";pvConsole.dataset.empty="1"}
    pvConsole.textContent+=text+"\n";pvConsole.scrollTop=pvConsole.scrollHeight;
  }
  function renderHtmlPreview(){
    if(!pvOpen)return;
    pvWrap.innerHTML="";
    const wrap=el("div","device-frame "+pvDevice);
    const f=el("iframe","preview");f.setAttribute("sandbox","allow-scripts");
    const hook=`<script>(function(){var send=function(t,a){parent.postMessage({nexaPvConsole:t,msg:a.map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*")};
      ["log","warn","error","info"].forEach(function(k){var o=console[k];console[k]=function(){send(k,[].slice.call(arguments));o.apply(console,arguments)}});
      addEventListener("error",function(e){send("error",[e.message])});
      addEventListener("unhandledrejection",function(e){send("error",[String(e.reason&&e.reason.message||e.reason)])});
    })();<\/script>`;
    let html=ta.value;
    if(currentLang()==="md")html="<!DOCTYPE html><html><head><meta charset='utf-8'><style>body{font-family:sans-serif;padding:22px;line-height:1.55}</style></head><body>"+mdToHtml(html)+"</body></html>";
    else if(currentLang()!=="html")html="<!DOCTYPE html><html><body style='font-family:sans-serif;padding:24px'><h3>Preview HTML</h3><p>Abra um arquivo .html (ou .md) para ver a prévia ao vivo aqui. Arquivo atual: "+esc(active?active.join("/"):"nenhum")+"</p></body></html>";
    f.srcdoc=hook+html;
    wrap.append(f);pvWrap.append(wrap);
  }
  function togglePreview(force){
    pvOpen=force!==undefined?force:!pvOpen;
    pvPane.classList.toggle("hidden",!pvOpen);
    if(pvOpen){pvConsole.textContent="Console do preview aparece aqui.";delete pvConsole.dataset.empty;
      renderHtmlPreview()}
  }
  addEventListener("message",e=>{
    const f=$("iframe.preview",pvWrap);
    if(!f||e.source!==f.contentWindow)return;
    if(e.data&&e.data.nexaPvConsole)pvLog("["+e.data.nexaPvConsole+"] "+e.data.msg);
  });
  $$("[data-pvdev]",win.body).forEach(b=>b.onclick=()=>{
    pvDevice=b.dataset.pvdev;
    $$("[data-pvdev]",win.body).forEach(x=>x.classList.toggle("on",x===b));
    renderHtmlPreview();
  });
  $("[data-theme]",win.body).value=theme;applyTheme();
  function applyTheme(){
    const wrap=$(".hl-wrap",win.body);
    wrap.className="hl-wrap"+(theme==="claro"?"":" "+theme);
    save("code-theme",theme);refreshHighlight();
  }
  function currentLang(){return active?langOf(active[active.length-1]):"txt"}
  function refreshHighlight(){
    pre.innerHTML=highlightCode(ta.value,currentLang())+"\n";
    pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;
    nums.innerHTML=Array.from({length:ta.value.split("\n").length},(_,i)=>i+1).join("<br>");
    nums.scrollTop=ta.scrollTop;
  }
  function markDirty(){
    if(!active)return;
    const b=buffers.get(keyOf(active));
    if(b){b.content=ta.value;b.dirty=true}
    renderTabs();updateStatus();
  }
  function updateStatus(){
    const up=ta.value.slice(0,ta.selectionStart);
    $("[data-pos]",win.body).textContent=`Ln ${up.split("\n").length}, Col ${up.split("\n").pop().length+1}`;
    $("[data-file]",win.body).textContent=active?active.join("/"):"Nenhum arquivo";
    $("[data-lang]",win.body).textContent=active?({js:"JavaScript",html:"HTML",css:"CSS",json:"JSON",md:"Markdown",py:"Python (subconjunto)"}[currentLang()]||"Texto"):"";
  }
  function renderTree(){
    sidePane.innerHTML="<h5>EXPLORADOR</h5><div class=\"tree\"></div>";
    const tree=$(".tree",sidePane);
    const walk=(node,path,depth)=>{
      (node.children||[]).filter(c=>!c.name.startsWith(".")||path.includes(".apps")).forEach(c=>{
        const p=[...path,c.name];
        const d=el("div","t-item"+(active&&keyOf(active)===keyOf(p)?" sel":""),
          `${"&nbsp;".repeat(depth*3)}${c.type==="folder"?"▸":"▢"} ${esc(c.name)}`);
        d.onclick=()=>{if(c.type==="file")openTab(p)};
        d.oncontextmenu=e=>{e.preventDefault();contextMenu(e.clientX,e.clientY,[
          ...(c.type==="file"?[{label:"Abrir",fn:()=>openTab(p)}]:[]),
          {label:"Novo arquivo aqui",fn:()=>newFile(c.type==="folder"?p:path)},
          {label:"Mover para a lixeira",fn:()=>{const parent=nodeAt(path);
            parent.children=parent.children.filter(x=>x!==c);
            nodeAt(["Trash"]).children.push(c);saveFS();renderTree()}}])};
        tree.append(d);if(c.type==="folder")walk(c,p,depth+1)});
    };
    walk(FS,[],0);
  }
  function renderSearch(){
    sidePane.innerHTML=`<h5>BUSCAR NOS ARQUIVOS</h5>
      <input type="search" data-q placeholder="Texto ou nome…" style="width:100%;padding:8px;border-radius:8px">
      <div data-results style="margin-top:8px"></div>`;
    const q=$("[data-q]",sidePane),res=$("[data-results]",sidePane);
    const doSearch=()=>{
      const term=q.value.trim().toLowerCase();res.innerHTML="";
      if(!term){res.innerHTML='<p class="muted small">Busca por nome e conteúdo em todo o FS virtual.</p>';return}
      let count=0;
      allFiles().forEach(({node,path})=>{
        if(node.name.toLowerCase().includes(term)&&count<80){
          count++;
          const b=el("button","side-item",`▢ ${esc(path.join("/"))}`);
          b.onclick=()=>openTab(path);res.append(b);
        }
        String(node.content||"").split("\n").forEach((line,idx)=>{
          if(count>=80)return;
          if(line.toLowerCase().includes(term)&&!String(node.content).startsWith("data:")){
            count++;
            const b=el("button","side-item",
              `<span>${esc(path.join("/"))} · linha ${idx+1}<br><span class="muted small">${esc(line.trim().slice(0,90))}</span></span>`);
            b.onclick=()=>openTab(path,idx+1);res.append(b);
          }
        });
      });
      if(!count)res.innerHTML='<p class="muted small">Nada encontrado.</p>';
      else res.prepend(el("p","muted small",count+" resultado(s)"));
    };
    q.oninput=doSearch;doSearch();q.focus();
  }
  function repoRootForUI(){
    if(active){const found=findRepo(active.slice(0,-1));if(found)return found.root;
      return active.slice(0,-1).length?active.slice(0,-1):["Home"]}
    return["Home"];
  }
  function renderVersions(){
    const root=repoRootForUI(),key=repoKey(root),repo=vcsStore.repos[key];
    if(!repo){
      sidePane.innerHTML=`<h5>VERSÕES LOCAIS</h5>
        <p class="small muted">Controle de versão estilo Git, <strong>local, sem servidor</strong>:
          commits, branches e histórico ficam neste navegador. Sem remoto/push sem conta.</p>
        <p class="small">Pasta atual: <code>/${esc(key)}</code></p>
        <button class="btn primary small" data-v="init">Inicializar versões nesta pasta</button>
        <p class="muted small">Ou no Terminal: <code>git init</code></p>`;
      $("[data-v=init]",sidePane).onclick=()=>{
        vcsStore.repos[key]={root,current:"main",branches:{main:null},commits:{},staged:{},created:Date.now()};
        saveVcs();logEvent("versoes","Inicializou versões locais em /"+key);renderVersions();
      };
      return;
    }
    const snap=snapshotFolder(root),st=vcsStatus(repo,snap),log=vcsLog(repo);
    sidePane.innerHTML=`<h5>VERSÕES LOCAIS · /${esc(key)}</h5>
      <p class="small">Branch <strong>${esc(repo.current)}</strong> · ${log.length} commit(s) · sem servidor</p>
      <div class="row" style="flex-wrap:wrap">
        <select data-branch>${Object.keys(repo.branches).map(b=>
          `<option ${b===repo.current?"selected":""}>${esc(b)}</option>`).join("")}</select>
        <button class="btn small" data-v="checkout">Trocar</button>
        <button class="btn small" data-v="newbranch">Nova branch</button>
      </div>
      <h5>STATUS</h5>
      ${st.clean?'<p class="muted small">Nada para commitar.</p>'
        :st.changes.map(c=>`<div class="small">• ${esc(c.state)}: ${esc(c.path)}
            <button class="btn small" data-diff="${esc(c.path)}">diff</button></div>`).join("")}
      <div class="row" style="flex-wrap:wrap;margin-top:8px">
        <button class="btn small" data-v="addall">Preparar tudo (add .)</button>
      </div>
      <label class="field">Mensagem do commit<input type="text" data-msg placeholder="Ex.: primeira versão"></label>
      <button class="btn primary small" data-v="commit">Commit local</button>
      <h5>HISTÓRICO</h5>
      ${log.length?log.map(c=>`<div class="small" style="margin:6px 0">
          <code>${esc(c.id.slice(0,7))}</code> ${esc(c.message)}<br>
          <span class="muted">${new Date(c.time).toLocaleString("pt-BR")} · ${Object.keys(c.files).length} arquivo(s)</span>
          <button class="btn small" data-restore="${esc(c.id)}">Restaurar arquivos…</button></div>`).join("")
        :'<p class="muted small">Sem commits ainda.</p>'}
      <div class="row" style="flex-wrap:wrap;margin-top:10px">
        <button class="btn small" data-v="export">Exportar histórico JSON</button>
        <button class="btn small" data-v="refresh">Atualizar</button>
      </div>
      <div data-diffview style="margin-top:10px"></div>`;
    $("[data-v=refresh]",sidePane).onclick=renderVersions;
    $("[data-v=addall]",sidePane).onclick=()=>{
      Object.entries(snap).forEach(([p,c])=>repo.staged[p]=c);
      Object.keys(vcsHeadFiles(repo)).forEach(p=>{if(!(p in snap))repo.staged[p]=null});
      saveVcs();renderVersions();toast("Tudo preparado para commit.");
    };
    $("[data-v=commit]",sidePane).onclick=()=>{
      const msg=$("[data-msg]",sidePane).value.trim();
      if(!msg)return toast("Escreva a mensagem do commit.");
      if(!Object.keys(repo.staged||{}).length)return toast("Prepare as mudanças antes (add .).");
      try{const c=vcsCommitStaged(repo,msg);saveVcs();
        logEvent("versoes","Commit local em /"+key+": "+msg);
        toast("Commit local "+c.id.slice(0,7)+": "+msg);renderVersions()}
      catch(e){toast(e.message)}
    };
    $("[data-v=newbranch]",sidePane).onclick=()=>modal("Nova branch local",
      '<label>Nome</label><input type="text" value="experimento">',ov=>{
        const v=$("input",ov).value.trim();if(!v)return false;
        try{vcsBranch(repo,v);saveVcs();renderVersions();toast("Branch local criada: "+v)}
        catch(e){toast(e.message);return false}
      },"Criar");
    $("[data-v=checkout]",sidePane).onclick=()=>{
      const name=$("[data-branch]",sidePane).value;
      if(name===repo.current)return toast("Você já está na branch "+name+".");
      confirmBox("Trocar para a branch "+name+"?",
        "Os arquivos da pasta /"+key+" serão restaurados do último commit dessa branch. Mudanças não commitadas podem ser perdidas.",
        [{label:"Cancelar"},{label:"Trocar branch",fn:()=>{
          try{const files=vcsCheckout(repo,name);applySnapshot(root,files);saveVcs();
            buffers.clear();tabs=[];active=null;ta.value="";renderTabs();refreshHighlight();updateStatus();
            logEvent("versoes","Trocou para a branch local "+name+" em /"+key);
            renderVersions();toast("Agora na branch "+name+".")}
          catch(e){toast(e.message)}}}]);};
    $("[data-v=export]",sidePane).onclick=()=>{
      download("historico-versoes-"+key.replace(/\//g,"-")+".json",
        JSON.stringify({pasta:key,exportadoEm:new Date().toISOString(),repo},null,2),"application/json");
    };
    $$("[data-diff]",sidePane).forEach(b=>b.onclick=()=>{
      const p=b.dataset.diff;
      const before=vcsHeadFiles(repo)[p]??"",after=snap[p]??"";
      const d=diffLines(before,after).filter(l=>l.type!==" ");
      $("[data-diffview]",sidePane).innerHTML=`<h5>DIFF · ${esc(p)}</h5>
        <pre class="diff-view">${d.length?d.map(l=>
          `<span class="${l.type==="+"?"diff-add":"diff-del"}">${esc(l.type+" "+l.text)}</span>`).join("\n")
          :"(sem diferença de linhas)"}</pre>`;
    });
    $$("[data-restore]",sidePane).forEach(b=>b.onclick=()=>{
      const commit=repo.commits[b.dataset.restore];if(!commit)return;
      const names=Object.keys(commit.files);
      if(!names.length)return toast("Este commit não tem arquivos.");
      const ov=modal("Restaurar arquivo do commit "+commit.id.slice(0,7),
        names.map((n,i)=>`<button class="side-item" data-rf="${i}">▢ ${esc(n)}</button>`).join(""),null);
      $$("[data-rf]",ov).forEach(btn=>btn.onclick=()=>{
        const rel=names[+btn.dataset.rf];
        applySnapshot(root,Object.assign({},snapshotFolder(root),{[rel]:commit.files[rel]}));
        ov.remove();buffers.delete(keyOf([...root,...rel.split("/")]));renderVersions();
        toast("Restaurado: "+rel+" (do commit "+commit.id.slice(0,7)+")");
      });
    });
  }
  let sideTab="explorer";
  function renderSide(){
    $$("[data-side]",win.body).forEach(b=>b.classList.toggle("sel",b.dataset.side===sideTab));
    if(sideTab==="explorer")renderTree();
    else if(sideTab==="search")renderSearch();
    else renderVersions();
  }
  $$("[data-side]",win.body).forEach(b=>b.onclick=()=>{sideTab=b.dataset.side;renderSide()});
  function openTab(path,line){
    const k=keyOf(path);
    if(!tabs.some(t=>keyOf(t)===k))tabs.push(path);
    active=path;
    if(!buffers.has(k)){
      const n=nodeAt(path);
      buffers.set(k,{content:n?n.content||"":"",dirty:false});
    }
    ta.value=buffers.get(k).content;
    renderTabs();if(sideTab==="explorer")renderTree();
    refreshHighlight();updateStatus();addRecent(path);checkProblems();
    if(line){
      const pos=ta.value.split("\n").slice(0,line-1).join("\n").length+(line>1?1:0);
      ta.focus();ta.setSelectionRange(pos,pos);
      ta.scrollTop=Math.max(0,(line-4)*20);ta.onscroll&&ta.onscroll();
      refreshHighlight();updateStatus();
    }
  }
  function renderTabs(){
    tabsEl.innerHTML="";
    tabs.forEach(p=>{
      const b=buffers.get(keyOf(p));
      const btn=el("button",active&&keyOf(active)===keyOf(p)?"sel":"",
        esc(p[p.length-1])+(b&&b.dirty?" ●":"")+' <span data-close>✕</span>');
      btn.onclick=e=>{
        if(e.target.dataset.close!==undefined&&e.target.textContent==="✕"){
          const close=()=>{
            tabs=tabs.filter(t=>keyOf(t)!==keyOf(p));buffers.delete(keyOf(p));
            if(active&&keyOf(active)===keyOf(p)){active=tabs[0]||null;
              if(active)openTab(active);else{ta.value="";renderTabs();refreshHighlight();updateStatus()}}
            else renderTabs();
          };
          if(b&&b.dirty)confirmBox("Fechar sem salvar?",
            p[p.length-1]+" tem alterações não salvas neste editor.",
            [{label:"Cancelar"},{label:"Fechar sem salvar",cls:"danger",fn:close}]);
          else close();
        }else openTab(p);
      };
      tabsEl.append(btn);
    });
  }
  ta.addEventListener("input",()=>{markDirty();refreshHighlight();
    if(pvOpen&&$("[data-pvauto]",win.body).checked){
      clearTimeout(pvTimer);pvTimer=setTimeout(renderHtmlPreview,400)}});
  ta.addEventListener("scroll",()=>{nums.scrollTop=ta.scrollTop;pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft});
  ta.addEventListener("keyup",updateStatus);
  ta.addEventListener("click",updateStatus);
  ta.addEventListener("keydown",e=>{
    if(e.key==="Tab"){e.preventDefault();
      ta.setRangeText("  ",ta.selectionStart,ta.selectionEnd,"end");markDirty();refreshHighlight()}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();saveFile()}
    if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==="p"){e.preventDefault();commandPalette()}
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="p"){e.preventDefault();quickOpen()}
    if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==="f"){e.preventDefault();sideTab="search";renderSide()}
  });
  function saveFile(){
    if(!active)return toast("Abra ou crie um arquivo primeiro.");
    const n=nodeAt(active);
    if(n){n.content=ta.value;n.modified=Date.now();saveFS();
      const b=buffers.get(keyOf(active));if(b){b.content=ta.value;b.dirty=false}
      renderTabs();checkProblems();logEvent("arquivo","Code salvou "+active.join("/"));
      toast("Salvo: "+active.join("/"))}
  }
  function checkProblems(){
    problems=[];
    if(!active){renderBottom();return}
    const lang=currentLang(),name=active[active.length-1];
    if(lang==="js"){
      try{new Function(ta.value)}catch(e){
        problems.push({file:name,line:null,msg:"JavaScript: "+e.message})}
    }
    if(lang==="json"&&ta.value.trim()){
      try{JSON.parse(ta.value)}catch(e){
        const m=/position (\d+)/.exec(e.message);
        const line=m?ta.value.slice(0,+m[1]).split("\n").length:null;
        problems.push({file:name,line,msg:"JSON inválido: "+e.message});
      }
    }
    if(lang==="py"){
      // checagem leve: recursos fora do subconjunto
      ta.value.split("\n").forEach((l,i)=>{
        if(/^\s*(import|from|class|try|with|lambda)\b/.test(l))
          problems.push({file:name,line:i+1,msg:"Python: recurso fora do subconjunto local: "+l.trim().split(/\s+/)[0]});
      });
    }
    $("[data-probcount]",win.body).textContent=problems.length?"("+problems.length+")":"";
    if(bottomTab==="problemas")renderBottom();
  }
  function renderBottom(){
    $$("[data-bt]",win.body).forEach(b=>b.classList.toggle("sel",b.dataset.bt===bottomTab));
    bottom.classList.remove("hidden");
    if(bottomTab==="terminal"){
      if(!termHost){termHost=el("div");termHost.dataset.termhost="1";
        termHost.style.cssText="flex:1;display:flex;flex-direction:column;min-height:0";
        createTerminal(termHost)}
      bottomPane.innerHTML="";bottomPane.append(termHost);
      const inp=termHost.querySelector("input:not([disabled])");if(inp)inp.focus();
      return;
    }
    if(bottomTab==="problemas"){
      bottomPane.innerHTML=problems.length
        ?problems.map((p,i)=>`<button class="side-item" data-prob="${i}">⚠ ${esc(p.file)}${p.line?" · linha "+p.line:""} — ${esc(p.msg)}</button>`).join("")
        :'<p class="muted small" style="padding:10px">Nenhum problema detectado no arquivo atual (JS/JSON/Python conferidos ao salvar e executar).</p>';
      $$("[data-prob]",bottomPane).forEach(b=>b.onclick=()=>{
        const p=problems[+b.dataset.prob];
        if(p&&p.line&&active)openTab(active,p.line);
      });
      return;
    }
    // saída
    bottomPane.innerHTML="";
    const out=el("div","term");out.style.flex="1";
    out.textContent=outputLines.join("\n");
    bottomPane.append(out);
    if(previewHTML!=null){
      const f=el("iframe","preview");f.setAttribute("sandbox","allow-scripts");
      f.style.cssText="flex:1;min-height:120px;border-top:1px solid rgba(120,140,160,.3)";
      f.srcdoc=previewHTML;bottomPane.append(f);
    }
    out.scrollTop=out.scrollHeight;
  }
  $$("[data-bt]",win.body).forEach(b=>b.onclick=()=>{bottomTab=b.dataset.bt;renderBottom()});
  function printOut(lines){
    outputLines.push(...[].concat(lines));
    if(outputLines.length>400)outputLines=outputLines.slice(-400);
    bottomTab="saida";renderBottom();
  }
  function runCurrent(){
    if(!active)return toast("Abra um arquivo para executar.");
    const lang=currentLang(),name=active[active.length-1];
    previewHTML=null;checkProblems();
    printOut("▶ Executando "+active.join("/")+" …");
    const looksNode=/\brequire\s*\(|\bprocess\.|module\.exports/.test(ta.value);
    const mode=runMode!=="auto"?runMode
      :lang==="py"?"python":lang==="html"||lang==="md"?"html"
      :lang==="js"&&looksNode?"node":"browser";
    if(mode==="node"){
      printOut("NodeJS simulado no navegador (FS virtual; fs/path/os/events).");
      const r=runNodeSimulated(ta.value,{cwd:active.slice(0,-1),
        filename:name,argv:[],onLine:(k,t)=>printOut(t)});
      printOut(r.ok?"— fim (NodeJS simulado)":"— terminou com erro (NodeJS simulado)");
      logEvent("codigo","Executou NodeJS simulado "+active.join("/"));
      return;
    }
    if(mode==="python"&&lang!=="py"){
      try{const lines=runPython(ta.value);
        printOut(lines.length?lines:"(sem saída — use print(...))");
      }catch(e){printOut("Erro: "+e.message)}
      return;
    }
    if(lang==="js"){
      const frame=el("iframe");frame.setAttribute("sandbox","allow-scripts");
      frame.style.display="none";win.body.append(frame);
      const handler=e=>{
        if(e.source!==frame.contentWindow)return;
        if(e.data&&e.data.nexaConsole)printOut("["+e.data.nexaConsole+"] "+e.data.msg);
        if(e.data&&e.data.nexaDone){removeEventListener("message",handler);frame.remove()}
      };
      addEventListener("message",handler);
      const hook=`<script>(function(){var send=function(t,a){parent.postMessage({nexaConsole:t,msg:a.map(function(x){try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*")};
        ["log","warn","error","info"].forEach(function(k){var o=console[k];console[k]=function(){send(k,[].slice.call(arguments));o.apply(console,arguments)}});
        addEventListener("error",function(e){send("error",[e.message])});
        addEventListener("unhandledrejection",function(e){send("error",[String(e.reason&&e.reason.message||e.reason)])});
      })();<\/script>`;
      frame.srcdoc=hook+"<script>try{\n"+ta.value.replace(/<\/script>/gi,"<\\/script>")+
        "\n}catch(e){console.error(e.message)}parent.postMessage({nexaDone:true},'*')<\/script>";
      setTimeout(()=>{removeEventListener("message",handler);frame.remove()},8000);
      logEvent("codigo","Executou JS "+active.join("/"));
    }else if(lang==="html"){
      togglePreview(true);
      printOut("Preview HTML ao vivo ao lado do editor. Para a ponte window.nexa, use o App Builder.");
    }else if(lang==="json"){
      try{const v=JSON.parse(ta.value);
        printOut("JSON válido. Chaves de topo: "+(v&&typeof v==="object"?Object.keys(v).join(", ")||"(array/valor)":typeof v));
        ta.value=JSON.stringify(v,null,2);markDirty();refreshHighlight();
        printOut("Formatado com 2 espaços (salve para gravar).");
      }catch(e){printOut("JSON inválido: "+e.message);bottomTab="problemas";renderBottom()}
    }else if(lang==="md"){
      togglePreview(true);
      printOut("Preview Markdown ao lado do editor (parser simples próprio).");
    }else if(lang==="py"){
      try{
        const lines=runPython(ta.value);
        printOut(lines.length?lines:"(sem saída — use print(...))");
        printOut("— fim (subconjunto Python local, sem bibliotecas)");
      }catch(e){
        printOut("Erro: "+e.message);
        problems.push({file:name,line:null,msg:"Python: "+e.message});
        $("[data-probcount]",win.body).textContent="("+problems.length+")";
      }
      logEvent("codigo","Executou Python (subconjunto) "+active.join("/"));
    }else if(lang==="css"){
      printOut("CSS não executa sozinho. Abra um HTML que o use, ou formate com a paleta de comandos.");
    }else{
      printOut("Sem executor para ."+(name.split(".").pop()||"txt")+". Suportados: JS, HTML, JSON, Markdown e Python (subconjunto).");
    }
  }
  function newFile(inPath){
    modal("Novo arquivo",`<label>Nome</label><input type="text" value="novo.js">
      <label>Pasta</label><select>${["Home","Documents","Desktop"].map(d=>
        `<option ${inPath&&inPath[0]===d?"selected":""}>${d}</option>`).join("")}</select>`,ov=>{
      const name=$("input",ov).value.trim();if(!name)return false;
      const inFolder=inPath&&nodeAt(inPath)&&nodeAt(inPath).type==="folder";
      const dirPath=inFolder?inPath:[$("select",ov).value];
      const dir=nodeAt(dirPath);
      const real=uniqueName(dir,name);dir.children.push(file(real,""));saveFS();
      if(sideTab==="explorer")renderTree();
      openTab([...dirPath,real])});
  }
  function paletteModal(title,items){
    const ov=modal(title,
      `<input type="search" data-pal placeholder="Digite para filtrar…" style="width:100%;padding:10px;border-radius:9px">
       <div data-pal-list style="margin-top:10px;max-height:46vh;overflow:auto"></div>`,null);
    const input=$("[data-pal]",ov),list=$("[data-pal-list]",ov);
    const render=()=>{
      const q=input.value.trim();
      const scored=items.map(it=>({it,score:fuzzyScore(q,it.label)}))
        .filter(x=>x.score>=0).sort((a,b)=>b.score-a.score).slice(0,40);
      list.innerHTML=scored.length?"":'<p class="muted small">Nada encontrado.</p>';
      scored.forEach(({it})=>{
        const b=el("button","side-item",esc(it.label)+(it.hint?` <span class="muted small">${esc(it.hint)}</span>`:""));
        b.onclick=()=>{ov.remove();it.fn()};list.append(b);
      });
    };
    input.oninput=render;render();input.focus();
    input.onkeydown=e=>{if(e.key==="Enter"){const first=$("button",list);if(first)first.click()}};
  }
  function quickOpen(){
    paletteModal("Ir para arquivo (Ctrl+P)",
      allFiles().map(({path})=>({label:path.join("/"),fn:()=>openTab(path)})));
  }
  function commandPalette(){
    const themes=[["claro","Claro"],["dark","Escuro"],["emerald","Esmeralda"],["cobalt","Cobalto"],["dracula","Drácula"]];
    paletteModal("Paleta de comandos (Ctrl+Shift+P)",[
      {label:"Novo arquivo",fn:()=>newFile(null)},
      {label:"Salvar arquivo",hint:"Ctrl+S",fn:saveFile},
      {label:"Executar arquivo atual",fn:runCurrent},
      {label:"Preview HTML ao vivo",fn:()=>togglePreview(true)},
      {label:"Executar como NodeJS (simulado)",fn:()=>{runMode="node";$("[data-runmode]",win.body).value="node";runCurrent()}},
      {label:"Executar no navegador",fn:()=>{runMode="browser";$("[data-runmode]",win.body).value="browser";runCurrent()}},
      {label:"Buscar nos arquivos",hint:"Ctrl+Shift+F",fn:()=>{sideTab="search";renderSide()}},
      {label:"Ir para arquivo",hint:"Ctrl+P",fn:quickOpen},
      {label:"Abrir terminal integrado",fn:()=>{bottomTab="terminal";renderBottom()}},
      {label:"Versões locais (Git sem servidor)",fn:()=>{sideTab="versions";renderSide()}},
      {label:"Formatar documento",fn:()=>{ta.value=formatCodeSimple(ta.value,currentLang());markDirty();refreshHighlight();toast("Formatado.")}},
      {label:"Problemas do arquivo",fn:()=>{checkProblems();bottomTab="problemas";renderBottom()}},
      ...themes.map(([v,l])=>({label:"Tema do editor: "+l,fn:()=>{theme=v;$("[data-theme]",win.body).value=v;applyTheme()}})),
    ]);
  }
  win.body.addEventListener("click",e=>{
    const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
    if(a==="save")saveFile();
    if(a==="newfile")newFile(null);
    if(a==="run")runCurrent();
    if(a==="preview")togglePreview();
    if(a==="pv-reload")renderHtmlPreview();
    if(a==="pv-close")togglePreview(false);
    if(a==="pv-browser"){
      if(active&&currentLang()==="html"){saveFile();openApp("browser",active)}
      else toast("Abra um arquivo .html para abrir no Browser.");
    }
    if(a==="search"){sideTab="search";renderSide()}
    if(a==="palette")commandPalette();
    if(a==="quickopen")quickOpen();
    if(a==="hidebottom")bottom.classList.add("hidden");
    if(a==="newfolder")modal("Nova pasta",'<label>Nome</label><input type="text" value="projeto">',ov=>{
      const v=$("input",ov).value.trim();if(!v)return false;const home=nodeAt(["Home"]);
      home.children.push(folder(uniqueName(home,v)));saveFS();
      if(sideTab==="explorer")renderTree()});
    if(a==="term"){bottomTab=bottomTab==="terminal"&&!bottom.classList.contains("hidden")?"saida":"terminal";renderBottom()}
  });
  $("[data-theme]",win.body).onchange=e=>{theme=e.target.value;applyTheme()};
  renderSide();renderBottom();
  if(openPath&&nodeAt(openPath)&&nodeAt(openPath).type==="file")openTab(openPath);
  else{const readme=["Home","README.md"];if(nodeAt(readme))openTab(readme)}
  updateStatus();
}


/* ================= NexaOS Lobaite (TESTE local) =================
   Edição separada do 7Play/LobaiteOS original. Dados locais de demonstração,
   barramento institucional simulado e rotulado. Ver lobaite/ADAPTADOR.md. */
const LB_TEAMS_SEED=[
 {id:"tesaka",name:"Tesaka",desc:"Tesaka Notícias e comunicação",color:"#0e7c86"},
 {id:"qgroup",name:"QGroup",desc:"Operação QGroup",color:"#2563eb"},
 {id:"polos",name:"Polos",desc:"Polos e distribuição de membros",color:"#16a34a"},
 {id:"tv",name:"TV Singular",desc:"Grade e programação",color:"#9333ea"},
 {id:"rh",name:"RH",desc:"Pessoas, vagas e aprovações",color:"#ea580c"}];
const LB_USERS_SEED=[
 {id:"u-adv",name:"Advancer Demo",email:"advancer@mygroup.my",role:"Advancer",teamId:"tesaka",online:true,active:true},
 {id:"u-sub-tesaka",name:"SubAdvancer Tesaka",email:"sub.tesaka@mygroup.my",role:"SubAdvancer",teamId:"tesaka",online:true,active:true},
 {id:"u-fun-tesaka",name:"Funcionário Tesaka",email:"func.tesaka@mygroup.my",role:"Funcionário",teamId:"tesaka",online:true,active:true},
 {id:"u-sub-qgroup",name:"SubAdvancer QGroup",email:"sub.qgroup@mygroup.my",role:"SubAdvancer",teamId:"qgroup",online:true,active:true},
 {id:"u-fun-qgroup",name:"Funcionário QGroup",email:"func.qgroup@mygroup.my",role:"Funcionário",teamId:"qgroup",online:false,active:true},
 {id:"u-sub-polos",name:"SubAdvancer Polos",email:"sub.polos@mygroup.my",role:"SubAdvancer",teamId:"polos",online:true,active:true},
 {id:"u-fun-polos",name:"Funcionário Polos",email:"func.polos@mygroup.my",role:"Funcionário",teamId:"polos",online:true,active:true},
 {id:"u-sub-tv",name:"SubAdvancer TV",email:"sub.tv@mygroup.my",role:"SubAdvancer",teamId:"tv",online:false,active:true},
 {id:"u-fun-tv",name:"Funcionário TV",email:"func.tv@mygroup.my",role:"Funcionário",teamId:"tv",online:true,active:true},
 {id:"u-sub-rh",name:"SubAdvancer RH",email:"sub.rh@mygroup.my",role:"SubAdvancer",teamId:"rh",online:true,active:true},
 {id:"u-fun-rh",name:"Funcionário RH",email:"func.rh@mygroup.my",role:"Funcionário",teamId:"rh",online:false,active:true},
 {id:"u-resp",name:"Responsável Demo",email:"responsavel@mygroup.my",role:"Responsável",teamId:"tesaka",online:true,active:true}];
function lbSeed(){
 const now=Date.now();
 return {version:1,teams:structuredClone(LB_TEAMS_SEED),users:structuredClone(LB_USERS_SEED),
  polos:[{id:"p1",name:"Polo Central",city:"São Paulo",teamId:"polos",active:true},{id:"p2",name:"Polo Norte",city:"Campinas",teamId:"polos",active:true}],
  vagas:[{id:"v1",title:"Editor de notícias",teamId:"tesaka",status:"aberta"},{id:"v2",title:"Atendente de polo",teamId:"polos",status:"aberta"}],
  denuncias:[{id:"d1",title:"Relato aguardando análise",body:"Relato anônimo de demonstração.",teamId:"rh",status:"pendente",anonymous:true,from:null,t:now-86400000},
   {id:"d2",title:"Relato identificado de demonstração",body:"Preciso de retorno sobre o atendimento.",teamId:"tesaka",status:"pendente",anonymous:false,from:"u-fun-tesaka",t:now-43200000}],
  alertas:[{id:"a1",title:"Manutenção programada do portal",teamId:"qgroup",status:"ativo",t:now-3600000}],
  noticias:[{id:"n1",title:"Tesaka Notícias: edição de teste no ar",body:"O NexaOS Lobaite é um ambiente local de demonstração, separado do sistema original.",teamId:"tesaka",author:"SubAdvancer Tesaka",t:now-7200000}],
  enquetes:[{id:"e1",question:"Qual app testar primeiro?",options:["TeamChat","Carta","ADM"],votes:[2,1,1],teamId:"tesaka"}],
  tesakapedia:[{id:"w1",title:"Equipes e Turmas",body:"No LobaiteOS, Turma é Equipe. Cada usuário pertence a uma única equipe permanente.",status:"publicado",author:"Sistema"},
   {id:"w2",title:"Carta e SubAdvancer online",body:"A Carta abre ativa imediatamente quando o SubAdvancer está online.",status:"pendente",author:"Funcionário Tesaka"}],
  tvGrade:[{id:"tv1",title:"Jornal Tesaka",time:"19:00",teamId:"tv"},{id:"tv2",title:"Fast TV — reprise",time:"20:00",teamId:"tv"}],
  tasks:[{id:"t1",title:"Revisar pauta da semana",teamId:"tesaka",assignee:"u-fun-tesaka",createdBy:"u-sub-tesaka",status:"aberta",attachment:""},
         {id:"t2",title:"Conferir lista do Polo Central",teamId:"polos",assignee:"u-fun-polos",createdBy:"u-sub-polos",status:"aberta",attachment:""}],
  approvals:[{id:"ap1",type:"despesa",refId:"f2",title:"Despesa: material de escritório",teamId:"tesaka",status:"pendente",requestedBy:"u-fun-tesaka",t:now-1800000}],
  finance:[
   {id:"f1",kind:"receita",desc:"Patrocínio institucional",amount:5000,account:"Receitas",category:"Patrocínio",teamId:"tesaka",status:"paga",date:now-86400000*3,createdBy:"u-sub-tesaka"},
   {id:"f2",kind:"despesa",desc:"Material de escritório",amount:320,account:"Despesas operacionais",category:"Material",teamId:"tesaka",status:"pendente",date:now-1800000,createdBy:"u-fun-tesaka"},
   {id:"f3",kind:"fatura",desc:"Fatura de serviço — Polo Central",amount:1800,account:"Contas a receber",category:"Serviços",teamId:"polos",status:"aberta",date:now-86400000,due:now+86400000*7,createdBy:"u-sub-polos"},
   {id:"f4",kind:"despesa",desc:"Transporte da equipe",amount:210,account:"Despesas operacionais",category:"Transporte",teamId:"polos",status:"aprovada",date:now-86400000*2,createdBy:"u-sub-polos"}],
  accounts:["Caixa","Receitas","Despesas operacionais","Contas a receber","Impostos"],
  events:[{id:"ev1",t:now-7200000,type:"noticia.publicada",source:"Tesaka Notícias",title:"Notícia publicada",body:"Tesaka Notícias: edição de teste no ar",teamId:"tesaka"},
          {id:"ev2",t:now-3600000,type:"alerta.criado",source:"QGroup",title:"Alerta ativo",body:"Manutenção programada do portal",teamId:"qgroup"}],
  notifications:[{id:"nt1",t:now-3600000,title:"Aviso do Portal da Transparência (simulado)",body:"Manutenção programada do portal",source:"Portal da Transparência",app:"locomunite",teamId:"qgroup",read:false}],
  carta:[{id:"c1",from:"u-fun-tesaka",to:"u-sub-tesaka",status:"ativa",t:now-900000,messages:[
    {id:"m1",author:"u-fun-tesaka",body:"Olá, preciso falar sobre a pauta.",t:now-900000},
    {id:"m2",author:"u-sub-tesaka",body:"Claro, estou online. Pode escrever. (resposta de demonstração local)",t:now-840000}]}],
  teamMsgs:[{id:"tm1",channel:"tesaka",author:"u-sub-tesaka",body:"Bom dia, equipe Tesaka. Pauta revisada hoje.",t:now-600000,reactions:{},thread:[]}],
  connectMsgs:[{id:"cm1",channel:"tesaka",author:"u-sub-tesaka",body:"Canal da equipe Tesaka no Connect (RocketOS).",t:now-600000,reactions:{"👍":1},thread:[]},
               {id:"cm2",channel:"geral",author:"u-adv",body:"Bem-vindos ao Connect fundido com o RocketOS — teste local.",t:now-500000,reactions:{},thread:[]}],
  portalTables:{"Persona Non Grata":[{id:"pn1",name:"Registro de exemplo",note:"Linha inicial de demonstração",t:now-86400000}],
   "Casos Evangélicos":[{id:"ce1",name:"Caso de exemplo",note:"Aguardando atualização",t:now-86400000}],
   "Políticos":[{id:"po1",name:"Nome de exemplo",note:"Registro público de demonstração",t:now-86400000}]},
  tvEnquetes:[{id:"tve1",question:"Qual programa reprisar no sábado?",options:["Jornal Tesaka","Fast TV"],votes:[3,1],kind:"multipla",answers:[]}],
  audit:[{id:"au1",t:now-7200000,actor:"sistema",action:"Edição de teste inicializada com dados locais"}]};
}
let LB=load("lobaite_state",null);
if(!LB||LB.version!==1||!Array.isArray(LB.users)){LB=lbSeed();save("lobaite_state",LB)}
let lbSession=load("lobaite_session",{userId:""});
const lbSave=()=>save("lobaite_state",LB);
const lbMe=()=>LB.users.find(u=>u.id===lbSession.userId&&u.active)||null;
const lbTeam=id=>LB.teams.find(t=>t.id===id)||{name:id||"—"};
const lbUser=id=>LB.users.find(u=>u.id===id)||{name:"Sistema",role:"Sistema",teamId:""};
const lbIsAdv=()=>lbMe()?.role==="Advancer";
const lbIsSub=()=>lbMe()?.role==="SubAdvancer";
const lbCanSeeTeam=teamId=>{const m=lbMe();return !!m&&(m.role==="Advancer"||m.teamId===teamId)};
const lbVisibleTeams=()=>LB.teams.filter(t=>lbCanSeeTeam(t.id));
const lbCanManageTeam=teamId=>{const m=lbMe();return !!m&&(m.role==="Advancer"||(m.role==="SubAdvancer"&&m.teamId===teamId))};
const lbCanPublishNews=()=>{const m=lbMe();return !!m&&(m.role==="Advancer"||(m.role==="SubAdvancer"&&m.teamId==="tesaka"))};
const lbMoney=v=>"R$ "+Number(v||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const lbWhen=t=>new Date(t).toLocaleString("pt-BR");
function lbBadgeText(){const m=lbMe();return m?`${m.name} · ${m.role} · ${lbTeam(m.teamId).name}`:"Lobaite · teste local"}
function lbUpdateBadge(){const b=$("#lb-notif-badge");if(b)b.textContent=LB.notifications.filter(n=>!n.read&&lbCanSeeTeam(n.teamId)).length;
 const u=$("#lb-user-badge");if(u)u.textContent=lbBadgeText()}
function lbEmit(type,source,title,body,opts={}){
 const m=lbMe();const teamId=opts.teamId||m?.teamId||"tesaka";
 const ev={id:uid(),t:Date.now(),type,source,title,body,teamId,actor:m?.id||"sistema",simulated:true};
 LB.events.unshift(ev);
 LB.notifications.unshift({id:uid(),t:Date.now(),title,body,source,app:opts.app||"notificacao",teamId,read:false,simulated:true});
 LB.audit.unshift({id:uid(),t:Date.now(),actor:m?.name||"sistema",action:`${source}: ${title}`});
 lbSave();lbUpdateBadge();
 if(opts.toast!==false)toast(title+" · registrado no Portal da Transparência (simulado)");
 return ev;
}
function lbSimulateIncoming(source="Portal da Transparência"){
 const titles={"Portal da Transparência":"Novo aviso do Portal da Transparência","QGroup":"Atualização do QGroup","Polos":"Atualização de Polos","Tesaka Notícias":"Nova notícia Tesaka","Aprovações":"Nova aprovação aguardando"};
 return lbEmit("institucional.recebido",source,titles[source]||"Aviso institucional",
  "Aviso recebido pelo barramento local simulado. Na ligação futura, este evento virá da API real.",{app:"locomunite",teamId:lbMe()?.teamId||"tesaka"});
}
function lbValidateLogin(email){
 email=String(email||"").trim().toLowerCase();
 if(!/^[^@\s]+@[^@\s]+\.my$/.test(email))return{ok:false,error:"Use um e-mail .my válido, por exemplo nome@mygroup.my."};
 if(email.endsWith("@tesschool.my"))return{ok:false,error:"@tesschool.my pertence ao TesSchool e não entra no NexaOS Lobaite."};
 if(email.endsWith("@doctor.my"))return{ok:false,error:"@doctor.my pertence ao TesClinica e não entra no NexaOS Lobaite."};
 if(!email.endsWith("@mygroup.my"))return{ok:false,error:"Nesta edição só entra @mygroup.my. Outros domínios .my pertencem a outros sistemas."};
 const user=LB.users.find(u=>u.email===email);
 if(!user)return{ok:false,error:"Conta demo não encontrada. Escolha uma conta demo abaixo ou peça criação no ADM (teste local)."};
 if(!user.active)return{ok:false,error:"Conta desativada no teste local."};
 if(user.role==="Responsável")return{ok:false,error:"Responsável não entra no LobaiteOS, conforme as regras atuais. Acesso fica em TesSchool/TesClinica."};
 return{ok:true,user};
}
function lbLogin(email){
 const v=lbValidateLogin(email);if(!v.ok)return v;
 lbSession={userId:v.user.id};save("lobaite_session",lbSession);
 settings.guestName=v.user.name;saveSettings();
 return v;
}
function lbInitLogin(){
 const box=$("#lb-demo-users"),input=$("#lb-email"),err=$("#lb-login-error");
 if(box){box.innerHTML="<p class=\"muted small\">Contas demo (clique para entrar, sem senha real):</p>"+
  LB.users.map(u=>`<button class="btn small lb-demo" data-email="${esc(u.email)}">${esc(u.name)} · ${esc(u.role)} · ${esc(lbTeam(u.teamId).name)}${u.online?" · online":""}</button>`).join(" ");
  $$(".lb-demo",box).forEach(b=>b.onclick=()=>{input.value=b.dataset.email;$("#btn-enter").click()});}
 const enter=()=>{const v=lbLogin(input.value);
   if(!v.ok){if(err)err.textContent=v.error;toast(v.error);return}
   if(err)err.textContent="";enterDesktop();toast("Bem-vindo, "+v.user.name+" ("+v.user.role+")")};
 $("#btn-enter").onclick=enter;
 if(input)input.addEventListener("keydown",e=>{if(e.key==="Enter")enter()});
 const nb=$("#lb-notif-btn");if(nb)nb.onclick=()=>openApp("notificacao");
 lbUpdateBadge();
}
function lbAfterEnter(){lbUpdateBadge();applySettings();
 if(!lbAfterEnter.done){lbAfterEnter.done=true;
  setTimeout(()=>{if(lbMe())lbSimulateIncoming("Portal da Transparência")},45000)}}
function lbGuard(win){if(lbMe())return true;
 win.body.innerHTML='<div class="start-screen"><h2>Entre com e-mail .my</h2><p class="muted">Esta edição de teste não tem convidado. Volte à tela inicial e escolha uma conta demo @mygroup.my.</p></div>';return false}
function lbTabs(win,tabs,active,render){
 win.body.innerHTML=`<div class="app-col"><div class="notice">NexaOS Lobaite · <strong>teste local</strong> — dados de demonstração, tempo real simulado e barramento institucional simulado. Separado do 7Play/LobaiteOS original.</div>
 <div class="lb-tabs">${tabs.map(t=>`<button class="btn small ${t.id===active?"primary":""}" data-tab="${t.id}">${esc(t.label)}</button>`).join("")}</div>
 <div class="main-pane" data-lb-main></div></div>`;
 $$("[data-tab]",win.body).forEach(b=>b.onclick=()=>render(b.dataset.tab));
 return $("[data-lb-main]",win.body);
}
const lbCard=(title,body,extra="")=>`<div class="post-card"><strong>${esc(title)}</strong><div>${body}</div>${extra}</div>`;
function lbCreateTask(title,teamId,assignee){
 const m=lbMe();if(!m)return{ok:false,error:"Sem sessão."};
 if(m.role==="Funcionário")return{ok:false,error:"Funcionário não pode criar nem editar tarefa."};
 if(!lbCanManageTeam(teamId))return{ok:false,error:"Você só gerencia tarefas da sua equipe."};
 const task={id:uid(),title,teamId,assignee:assignee||m.id,createdBy:m.id,status:"aberta",attachment:""};
 LB.tasks.unshift(task);lbSave();
 lbEmit("tarefa.criada","TeamChat","Tarefa criada: "+title,"Equipe "+lbTeam(teamId).name,{teamId,app:"teamchat"});
 return{ok:true,task};
}
function lbAttachTask(taskId,fileName){
 const task=LB.tasks.find(t=>t.id===taskId);if(!task)return{ok:false,error:"Tarefa não encontrada."};
 task.attachment=fileName||"arquivo.txt";task.status="feita";lbSave();
 lbEmit("tarefa.concluida","TeamChat","Tarefa feita: "+task.title,"Arquivo anexado: "+task.attachment,{teamId:task.teamId,app:"teamchat"});
 return{ok:true,task};
}

function lbOpenCarta(subId){
 const m=lbMe();const sub=LB.users.find(u=>u.id===subId);
 if(!m||!sub)return{ok:false,error:"Usuário não encontrado."};
 if(sub.role!=="SubAdvancer")return{ok:false,error:"Carta é para falar com SubAdvancer."};
 let conv=LB.carta.find(c=>c.from===m.id&&c.to===subId);
 if(!conv){conv={id:uid(),from:m.id,to:subId,status:sub.online?"ativa":"espera",t:Date.now(),messages:[]};
  LB.carta.unshift(conv)}
 else if(sub.online)conv.status="ativa";
 lbSave();
 if(conv.status==="ativa")
  lbEmit("carta.aprovada","Carta","Carta aprovada imediatamente","Conversa ativa com "+sub.name+" (SubAdvancer online).",{teamId:sub.teamId,app:"carta"});
 else
  lbEmit("carta.espera","Carta","Carta em lista de espera",sub.name+" está offline; você já pode escrever enquanto espera.",{teamId:sub.teamId,app:"carta"});
 return{ok:true,conv};
}
function lbRequestCarta(){
 const m=lbMe();if(!m)return{ok:false,error:"Sem sessão."};
 const online=LB.users.filter(u=>u.role==="SubAdvancer"&&u.online&&u.active);
 if(!online.length)return{ok:false,error:"Nenhum SubAdvancer online na simulação. Escolha um na lista para entrar na espera escrevendo."};
 // Sorteio entre online; Funcionário tem preferência de atendimento (simulado e rotulado).
 const pool=m.role==="Funcionário"?online:online;
 const sub=pool[Math.floor(Math.random()*pool.length)];
 return lbOpenCarta(sub.id);
}
function lbAddFinance(kind,desc,amount,category,teamId){
 const m=lbMe();amount=Number(amount);
 if(!m||!desc||!(amount>0))return{ok:false,error:"Informe descrição e valor positivo."};
 if(!lbCanSeeTeam(teamId))return{ok:false,error:"Sem acesso a esta equipe."};
 const status=kind==="despesa"&&m.role==="Funcionário"?"pendente":kind==="fatura"?"aberta":kind==="despesa"?"aprovada":"paga";
 const entry={id:uid(),kind,desc,amount,category:category||"Geral",
  account:kind==="fatura"?"Contas a receber":kind==="despesa"?"Despesas operacionais":"Receitas",
  teamId,status,date:Date.now(),due:kind==="fatura"?Date.now()+7*86400000:null,createdBy:m.id};
 LB.finance.unshift(entry);
 if(status==="pendente")LB.approvals.unshift({id:uid(),type:"despesa",refId:entry.id,title:"Despesa: "+desc,teamId,status:"pendente",requestedBy:m.id,t:Date.now()});
 lbSave();
 lbEmit(kind+".registrada",kind==="despesa"?"Despesas":kind==="fatura"?"Faturamento":"Contabilidade",
  (kind==="despesa"?"Despesa":kind==="fatura"?"Fatura":"Lançamento")+" registrada: "+desc,
  lbMoney(amount)+" · "+lbTeam(teamId).name+" · status "+status,{teamId,app:kind==="despesa"?"despesas":kind==="fatura"?"faturamento":"contabilidade"});
 return{ok:true,entry};
}
function lbDecideApproval(id,decision){
 const ap=LB.approvals.find(a=>a.id===id);if(!ap)return{ok:false,error:"Aprovação não encontrada."};
 if(!lbCanManageTeam(ap.teamId))return{ok:false,error:"Você não aprova itens de outra equipe."};
 ap.status=decision==="aprovar"?"aprovada":"recusada";ap.decidedBy=lbMe().id;ap.decidedAt=Date.now();
 const entry=LB.finance.find(f=>f.id===ap.refId);
 if(entry&&ap.type==="despesa")entry.status=ap.status;
 lbSave();
 lbEmit("aprovacao."+ap.status,"Aprovações","Pedido "+ap.status+": "+ap.title,"Decisão registrada e refletida no app de origem.",{teamId:ap.teamId,app:"locomunite"});
 return{ok:true,approval:ap,entry};
}
function lbReportData(teamId){
 const teams=teamId&&teamId!=="todas"?[teamId]:lbVisibleTeams().map(t=>t.id);
 const fin=LB.finance.filter(f=>teams.includes(f.teamId));
 return{geradoEm:new Date().toISOString(),equipes:teams.map(id=>lbTeam(id).name),
  tarefas:{total:LB.tasks.filter(t=>teams.includes(t.teamId)).length,feitas:LB.tasks.filter(t=>teams.includes(t.teamId)&&t.status==="feita").length},
  financeiro:{despesasAprovadas:fin.filter(f=>f.kind==="despesa"&&f.status==="aprovada").reduce((s,f)=>s+f.amount,0),
   receitas:fin.filter(f=>f.kind==="receita").reduce((s,f)=>s+f.amount,0),
   aReceber:fin.filter(f=>f.kind==="fatura"&&f.status==="aberta").reduce((s,f)=>s+f.amount,0),lancamentos:fin},
  carta:LB.carta.filter(c=>teams.includes(lbUser(c.to).teamId)).length,
  aprovacoes:LB.approvals.filter(a=>teams.includes(a.teamId)),
  transparencia:LB.events.filter(e=>teams.includes(e.teamId)).slice(0,50)};
}
function lbExportState(){return JSON.stringify({app:"nexaos-lobaite-teste",version:1,exportedAt:new Date().toISOString(),state:LB},null,2)}
function lbImportState(text){
 let obj;try{obj=JSON.parse(text)}catch(e){return{ok:false,error:"JSON inválido."}}
 const st=obj.state||obj;
 if(!st||!Array.isArray(st.users)||!Array.isArray(st.teams)||!Array.isArray(st.finance))return{ok:false,error:"Estado Lobaite inválido: faltam usuários, equipes ou financeiro."};
 LB=st;lbSave();lbUpdateBadge();return{ok:true};
}
/* ---------- Permissões de apps (correções 2026-12-11) ---------- */
function lbCanOpenApp(id){
 try{
  const advOnly=["adm","relatorio","despesas","faturamento","contabilidade"];
  if(!advOnly.includes(id))return true;
  const m=(typeof lbMe==="function")?lbMe():null;
  return !!m&&m.role==="Advancer";
 }catch(e){return false}
}
function lbAdvGuard(win,name){
 if(!lbGuard(win))return false;
 if(lbIsAdv())return true;
 win.body.innerHTML=`<div class="start-screen"><h2>Sem acesso</h2>
 <p class="muted"><strong>${esc(name)}</strong> é somente do <strong>Advancer</strong> no LobaiteOS.</p>
 <p class="muted small">Você entrou como ${esc(lbMe().name)} (${esc(lbMe().role)} · ${esc(lbTeam(lbMe().teamId).name)}). Este app não aparece no lançador, no dock nem nos atalhos para o seu papel.</p></div>`;
 return false;
}
const lbInitials=name=>String(name||"?").split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join("")||"?";
function lbGeraisUsers(){
 const m=lbMe();if(!m)return[];
 if(m.role==="Advancer")return LB.users.filter(u=>u.email.endsWith("@mygroup.my"));
 return LB.users.filter(u=>u.teamId===m.teamId&&u.email.endsWith("@mygroup.my"));
}
function lbMigrate(){
 LB.portalTables=LB.portalTables||{"Persona Non Grata":[{id:"pn1",name:"Registro de exemplo",note:"Linha inicial de demonstração",t:Date.now()-86400000}],
  "Casos Evangélicos":[{id:"ce1",name:"Caso de exemplo",note:"Aguardando atualização",t:Date.now()-86400000}],
  "Políticos":[{id:"po1",name:"Nome de exemplo",note:"Registro público de demonstração",t:Date.now()-86400000}]};
 LB.tvEnquetes=LB.tvEnquetes||[{id:"tve1",question:"Qual programa reprisar no sábado?",options:["Jornal Tesaka","Fast TV"],votes:[3,1],kind:"multipla"}];
 LB.denuncias.forEach(d=>{if(d.anonymous===undefined)d.anonymous=true;d.body=d.body||d.title});
 if(!LB.denuncias.some(d=>!d.anonymous))LB.denuncias.push({id:"d2",title:"Relato identificado de demonstração",body:"Preciso de retorno sobre o atendimento.",teamId:"tesaka",status:"pendente",anonymous:false,from:"u-fun-tesaka",t:Date.now()-43200000});
 LB.tesakapedia.forEach(w=>{w.status=w.status||"publicado"});
 if(!LB.tesakapedia.some(w=>w.status==="pendente"))LB.tesakapedia.push({id:"w2",title:"Carta e SubAdvancer online",body:"A Carta abre ativa imediatamente quando o SubAdvancer está online.",status:"pendente",author:"Funcionário Tesaka"});
 LB.enquetes.forEach(q=>{q.kind=q.kind||"multipla";q.answers=q.answers||[]});
 LB.polos.forEach(p=>{p.location=p.location||p.city});
 lbSave();
}
/* ---------- Institucionais: acesso e ações ---------- */
const LB_INST_WINDOWS=[
 ["noticias","📰","Notícias Tesaka","Criar notícia para LoComunite e Tesakapédia","tesaka"],
 ["vagas","💼","Vagas","Criar vaga para QGroup > Vagas","rh"],
 ["polos","📍","Polos e Localização","Criar polo e distribuir membros","rh"],
 ["portal","🏛","Portal Transparência","Persona Non Grata, Casos Evangélicos e Políticos","qgroup"],
 ["denuncias","🚨","Denúncias","Receber e responder pela Carta","qgroup"],
 ["tv","📺","TV Singular","Grade FAST TV e enquetes","tv"],
 ["enquetes","🗳","Enquetes","Enquetes de múltipla escolha ou escrita",""],
 ["wiki","📚","Tesakapédia","Aprovar tópicos novos ou alterados","tesaka"],
 ["emails","✉","Criar e-mails .my","@mygroup.my, @tesschool.my e @doctor.my",""]];
function lbInstAccess(id){
 const m=lbMe();if(!m)return{ok:false,reason:"Sem sessão."};
 if(m.role==="Advancer")return{ok:true};
 const w=LB_INST_WINDOWS.find(x=>x[0]===id);const team=w?w[4]:"";
 if(!team)return{ok:true};
 if(m.teamId===team)return{ok:true};
 return{ok:false,team,reason:`Esta tela institucional é da equipe ${lbTeam(team).name}. Você é da equipe ${lbTeam(m.teamId).name}, por isso ela fica sem acesso, como no LobaiteOS original.`};
}
function lbInstDeny(id){const a=lbInstAccess(id);return a.ok?null:{ok:false,error:a.reason}}
function lbInstCreateNews(title,body){
 const d=lbInstDeny("noticias");if(d)return d;
 if(!lbCanPublishNews())return{ok:false,error:"Publica notícia só Advancer ou SubAdvancer da equipe Tesaka."};
 if(!title||!body)return{ok:false,error:"Escreva título e texto."};
 const n={id:uid(),title,body,teamId:"tesaka",author:lbMe().name,t:Date.now()};
 LB.noticias.unshift(n);
 LB.tesakapedia.unshift({id:uid(),title,body,status:"publicado",author:lbMe().name});
 lbSave();lbEmit("noticia.publicada","Tesaka Notícias","Notícia publicada: "+title,body,{teamId:"tesaka",app:"locomunite"});
 return{ok:true,noticia:n};
}
function lbInstCreateVaga(title,desc){
 const d=lbInstDeny("vagas");if(d)return d;
 if(!title)return{ok:false,error:"Informe o título da vaga."};
 const v={id:uid(),title,desc:desc||"",teamId:lbMe().teamId,status:"aberta",t:Date.now()};
 LB.vagas.unshift(v);lbSave();
 lbEmit("vaga.publicada","QGroup","Vaga publicada: "+title,"Visível em LoComunite > QGroup > Vagas.",{teamId:v.teamId,app:"locomunite"});
 return{ok:true,vaga:v};
}
function lbInstCreatePolo(name,city,location){
 const d=lbInstDeny("polos");if(d)return d;
 if(!name)return{ok:false,error:"Informe o nome do polo."};
 const p={id:uid(),name,city:city||"",location:location||city||"",teamId:"polos",active:true};
 LB.polos.unshift(p);lbSave();
 lbEmit("polo.criado","Polos","Polo criado: "+name,"Visível em LoComunite > QGroup > Quem Somos e Pontilhismo.",{teamId:"polos",app:"locomunite"});
 return{ok:true,polo:p};
}
function lbInstDistributeMember(userId,teamId){
 const d=lbInstDeny("polos");if(d)return d;
 const u=LB.users.find(x=>x.id===userId);if(!u||!LB.teams.some(t=>t.id===teamId))return{ok:false,error:"Usuário ou equipe inválido."};
 u.teamId=teamId;lbSave();
 lbEmit("membro.distribuido","Polos","Membro distribuído: "+u.name,"Nova equipe: "+lbTeam(teamId).name,{teamId,app:"teamchat"});
 return{ok:true,user:u};
}
function lbInstPortalRow(table,name,note){
 const d=lbInstDeny("portal");if(d)return d;
 if(!LB.portalTables[table])return{ok:false,error:"Tabela de transparência inválida."};
 if(!name)return{ok:false,error:"Informe o nome da linha."};
 const row={id:uid(),name,note:note||"",t:Date.now(),by:lbMe().name};
 LB.portalTables[table].unshift(row);lbSave();
 lbEmit("transparencia.linha","Portal da Transparência",table+": "+name,note||"Nova linha na tabela "+table,{teamId:lbMe().teamId,app:"locomunite"});
 return{ok:true,row};
}
function lbInstCreateDenuncia(title,body,anonymous){
 if(!title)return{ok:false,error:"Descreva a denúncia."};
 const den={id:uid(),title,body:body||title,teamId:lbMe().teamId,status:"pendente",anonymous:!!anonymous,
  from:anonymous?null:lbMe().id,t:Date.now()};
 LB.denuncias.unshift(den);lbSave();
 lbEmit("denuncia.recebida","Portal da Transparência","Denúncia recebida",anonymous?"Registro anônimo aguardando análise.":"Registro identificado de "+lbMe().name,{teamId:den.teamId,app:"teamchat"});
 return{ok:true,denuncia:den};
}
function lbInstRespondDenuncia(id,text){
 const d=lbInstDeny("denuncias");if(d)return d;
 const den=LB.denuncias.find(x=>x.id===id);if(!den)return{ok:false,error:"Denúncia não encontrada."};
 if(den.anonymous||!den.from)return{ok:false,error:"Denúncia anônima não recebe resposta pela Carta."};
 if(!text)return{ok:false,error:"Escreva a resposta."};
 den.status="respondida";den.response=text;
 let conv=LB.carta.find(c=>c.from===den.from&&c.to===lbMe().id);
 if(!conv){conv={id:uid(),from:den.from,to:lbMe().id,status:"ativa",t:Date.now(),messages:[]};LB.carta.unshift(conv)}
 conv.status="ativa";
 conv.messages.push({id:uid(),author:lbMe().id,body:"Resposta à sua denúncia “"+den.title+"”: "+text,t:Date.now()});
 lbSave();
 lbEmit("denuncia.respondida","Carta","Denúncia respondida pela Carta",den.title,{teamId:den.teamId,app:"carta"});
 return{ok:true,denuncia:den,conv};
}
function lbInstTvProgram(title,time){
 const d=lbInstDeny("tv");if(d)return d;
 if(!title||!time)return{ok:false,error:"Informe programa e horário."};
 const g={id:uid(),title,time,teamId:"tv"};LB.tvGrade.push(g);
 LB.tvGrade.sort((a,b)=>a.time.localeCompare(b.time));lbSave();
 lbEmit("tv.grade","TV Singular","Grade atualizada: "+time+" "+title,"FAST TV / TV Singular.",{teamId:"tv",app:"teamchat"});
 return{ok:true,programa:g};
}
function lbInstCreateEnquete(question,options,kind,scope){
 if(!question)return{ok:false,error:"Escreva a pergunta."};
 const opts=(options||[]).map(x=>String(x).trim()).filter(Boolean);
 if(kind!=="escrita"&&opts.length<2)return{ok:false,error:"Enquete de múltipla escolha precisa de pelo menos 2 opções."};
 const q={id:uid(),question,options:opts,votes:opts.map(()=>0),answers:[],kind:kind||"multipla",teamId:lbMe().teamId,author:lbMe().name};
 if(scope==="tv"){const d=lbInstDeny("tv");if(d)return d;LB.tvEnquetes.unshift(q)}
 else LB.enquetes.unshift(q);
 lbSave();lbEmit("enquete.criada",scope==="tv"?"TV Singular":"Enquetes","Enquete criada: "+question,"Responda no TeamChat > Institucionais.",{teamId:q.teamId,app:"teamchat"});
 return{ok:true,enquete:q};
}
function lbInstVoteEnquete(id,choice,scope){
 const list=scope==="tv"?LB.tvEnquetes:LB.enquetes;
 const q=list.find(x=>x.id===id);if(!q)return{ok:false,error:"Enquete não encontrada."};
 if(q.kind==="escrita"){if(!String(choice||"").trim())return{ok:false,error:"Escreva sua resposta."};
  q.answers=q.answers||[];q.answers.push({author:lbMe().id,body:String(choice).trim(),t:Date.now()})}
 else{const i=Number(choice);if(!(i>=0&&i<q.options.length))return{ok:false,error:"Opção inválida."};q.votes[i]++}
 lbSave();return{ok:true,enquete:q};
}
function lbInstWikiPropose(title,body){
 if(!title||!body)return{ok:false,error:"Escreva título e texto do tópico."};
 const w={id:uid(),title,body,status:"pendente",author:lbMe().name};
 LB.tesakapedia.unshift(w);lbSave();
 lbEmit("wiki.topico","Tesakapédia","Tópico aguardando aprovação: "+title,"Equipe Tesaka aprova em Institucionais.",{teamId:"tesaka",app:"teamchat"});
 return{ok:true,topico:w};
}
function lbInstWikiApprove(id){
 const d=lbInstDeny("wiki");if(d)return d;
 const w=LB.tesakapedia.find(x=>x.id===id);if(!w)return{ok:false,error:"Tópico não encontrado."};
 w.status="publicado";lbSave();
 lbEmit("wiki.aprovado","Tesakapédia","Tópico aprovado: "+w.title,w.body,{teamId:"tesaka",app:"locomunite"});
 return{ok:true,topico:w};
}
function lbInstCreateEmail(name,email,role,teamId){
 email=String(email||"").trim().toLowerCase();
 if(!name||!/^[^@\s]+@(mygroup|tesschool|doctor)\.my$/.test(email))
  return{ok:false,error:"Use @mygroup.my, @tesschool.my ou @doctor.my."};
 if(LB.users.some(u=>u.email===email))return{ok:false,error:"E-mail já existe."};
 const domain=email.split("@")[1];
 const finalRole=domain==="tesschool.my"?(role==="Responsável"?"Responsável":"Funcionário")
  :domain==="doctor.my"?"Funcionário":(role||"Funcionário");
 const u={id:uid(),name,email,role:finalRole,teamId:teamId||lbMe().teamId,online:false,active:true};
 LB.users.push(u);lbSave();
 lbEmit("email.criado","ADM","Conta .my criada: "+email,
  domain==="mygroup.my"?"Equipe "+lbTeam(u.teamId).name:"Domínio de outro sistema; não entra no LobaiteOS.",
  {teamId:u.teamId,app:"adm"});
 return{ok:true,user:u};
}
/* ---------- LoComunite ---------- */
function buildLoComunite(win){
 if(!lbGuard(win))return;let tab="portal";
 const render=(t=tab)=>{tab=t;const main=lbTabs(win,[
  {id:"portal",label:"Portal da Transparência"},{id:"qgroup",label:"QGroup"},{id:"polos",label:"Polos"},
  {id:"noticias",label:"Tesaka Notícias"},{id:"aprovacoes",label:"Aprovações"}],tab,render);
  if(tab==="portal"){
   main.innerHTML=`<h3>Portal da Transparência</h3><p class="muted">Tudo o que acontece nos apps gera registro aqui (barramento local simulado). Avisos institucionais recebidos também aparecem em Notificação.</p>
   <div class="row"><button class="btn small" data-sim>Simular aviso recebido</button></div>`+
   LB.events.filter(e=>lbCanSeeTeam(e.teamId)).map(e=>lbCard(e.title,`<span class="phase-tag">${esc(e.source)}</span> <span class="muted small">${lbWhen(e.t)} · ${esc(lbTeam(e.teamId).name)}</span><p>${esc(e.body)}</p>`)).join("");
   $("[data-sim]",main).onclick=()=>{lbSimulateIncoming("Portal da Transparência");render()};
  }else if(tab==="qgroup"){
   main.innerHTML="<h3>QGroup</h3><h4>Alertas</h4>"+LB.alertas.filter(a=>lbCanSeeTeam(a.teamId)).map(a=>lbCard(a.title,`<span class="muted small">${esc(a.status)} · ${lbWhen(a.t)}</span>`)).join("")+
   "<h4>Vagas</h4>"+LB.vagas.filter(v=>v.status==="aberta").map(v=>lbCard(v.title,`${esc(v.desc||"")} <span class="muted small">equipe ${esc(lbTeam(v.teamId).name)}</span>`)).join("")+
   "<h4>Quem Somos</h4>"+LB.polos.filter(p=>p.active).map(p=>lbCard(p.name,`${esc(p.city)} · ${esc(p.location||"")}`)).join("")+
   "<h4>Pontilhismo</h4><p class='muted small'>Pontos e polos no mapa institucional (demonstração local).</p>"+
   LB.polos.map(p=>lbCard("📍 "+p.name,`${esc(p.location||p.city)} · ${p.active?"ativo":"inativo"}`)).join("")+
   LB.events.filter(e=>e.source==="QGroup"&&lbCanSeeTeam(e.teamId)).map(e=>lbCard(e.title,esc(e.body))).join("");
  }else if(tab==="polos"){
   main.innerHTML="<h3>Polos</h3>"+LB.polos.map(p=>lbCard(p.name,`${esc(p.city)} · ${esc(p.location||"")} · ${p.active?"ativo":"inativo"} · equipe ${esc(lbTeam(p.teamId).name)}`)).join("");
  }else if(tab==="noticias"){
   main.innerHTML=`<h3>Tesaka Notícias</h3><p class="muted small">Publicar: Advancer ou SubAdvancer da equipe Tesaka. Demais usuários leem.</p>
   ${lbCanPublishNews()?'<div class="composer"><input type="text" data-nt placeholder="Título" style="width:100%"><textarea data-nb rows="3" placeholder="Texto da notícia" style="width:100%"></textarea><button class="btn primary small" data-pub>Publicar</button></div>':""}`+
   LB.noticias.map(n=>lbCard(n.title,`<span class="muted small">${esc(n.author)} · ${lbWhen(n.t)}</span><p>${esc(n.body)}</p>`)).join("");
   const pub=$("[data-pub]",main);if(pub)pub.onclick=()=>{const title=$("[data-nt]",main).value.trim(),body=$("[data-nb]",main).value.trim();
    if(!title||!body)return toast("Escreva título e texto.");
    LB.noticias.unshift({id:uid(),title,body,teamId:"tesaka",author:lbMe().name,t:Date.now()});lbSave();
    lbEmit("noticia.publicada","Tesaka Notícias","Notícia publicada: "+title,body,{teamId:"tesaka",app:"locomunite"});render()};
  }else{
   const list=LB.approvals.filter(a=>lbCanSeeTeam(a.teamId));
   main.innerHTML="<h3>Aprovações</h3>"+(list.length?list.map(a=>lbCard(a.title,
    `<span class="muted small">${esc(a.status)} · ${esc(lbTeam(a.teamId).name)} · pedido de ${esc(lbUser(a.requestedBy).name)}</span>`,
    a.status==="pendente"&&lbCanManageTeam(a.teamId)?`<div class="row"><button class="btn small primary" data-ok="${a.id}">Aprovar</button><button class="btn small danger" data-no="${a.id}">Recusar</button></div>`:"")).join(""):'<p class="muted">Nenhuma aprovação.</p>');
   $$("[data-ok]",main).forEach(b=>b.onclick=()=>{lbDecideApproval(b.dataset.ok,"aprovar");render()});
   $$("[data-no]",main).forEach(b=>b.onclick=()=>{lbDecideApproval(b.dataset.no,"recusar");render()});
  }};
 render();logEvent("app","Abriu o LoComunite (teste)");
}
/* ---------- TeamChat (layout azul do original) ---------- */
function lbTcShell(win,tabs,active,render,subtitle){
 win.body.innerHTML=`<div class="tc-app">
  <div class="tc-head"><div class="tc-logo">💬</div><div><strong>TeamChat</strong>
   <small>${esc(subtitle||"Equipes, projetos e institucionais")} · teste local</small></div>
   <span class="tc-me">${esc(lbMe().name)} · ${esc(lbMe().role)} · ${esc(lbTeam(lbMe().teamId).name)}</span></div>
  <div class="tc-tabs">${tabs.map(t=>`<button class="tc-tab ${t.id===active?"sel":""}" data-tab="${t.id}">${esc(t.label)}</button>`).join("")}</div>
  <div class="tc-main" data-lb-main></div></div>`;
 $$("[data-tab]",win.body).forEach(b=>b.onclick=()=>render(b.dataset.tab));
 return $("[data-lb-main]",win.body);
}
function lbTcBubbles(msgs,channel){
 const list=msgs.filter(m=>m.channel===channel).slice().reverse();
 if(!list.length)return '<p class="muted">Sem mensagens ainda. Escreva a primeira abaixo.</p>';
 return list.map(m=>{const mine=m.author===lbMe().id;const u=lbUser(m.author);
  return `<div class="tc-msg ${mine?"mine":""}"><span class="tc-avatar">${esc(lbInitials(u.name))}</span>
   <div class="tc-bubble"><strong>${esc(u.name)}</strong> <small>${esc(u.role)} · ${lbWhen(m.t)}</small>
   <p>${esc(m.body)}</p></div></div>`}).join("");
}
function lbTcUserRow(u,actions){
 return `<div class="tc-user"><span class="tc-avatar">${esc(lbInitials(u.name))}</span>
  <div class="tc-user-info"><strong>${esc(u.name)}</strong>
  <small>${esc(u.email)} · ${esc(u.role)} · ${esc(lbTeam(u.teamId).name)}</small></div>
  <span class="tc-presence ${u.online?"on":""}">${u.online?"● online":"○ offline"}</span>
  <span class="row">${actions||""}</span></div>`;
}
function buildTeamChat(win,arg){
 if(!lbGuard(win))return;
 let tab=(arg&&arg.tab)||"conversa",channel=(arg&&arg.channel)||lbMe().teamId,inst=null;
 const render=(t=tab)=>{tab=t;
  const main=lbTcShell(win,[
   {id:"conversa",label:"Conversa"},{id:"projetos",label:"Projetos"},{id:"gerais",label:"Gerais"},
   {id:"institucionais",label:"Institucionais"},{id:"turmas",label:"Turmas"}],tab,render);
  if(tab==="conversa"){
   const chans=[...lbVisibleTeams().map(x=>({id:x.id,label:"# "+x.name})),
    ...LB.users.filter(u=>u.id!==lbMe().id&&lbCanSeeTeam(u.teamId))
      .map(u=>({id:"dm:"+[lbMe().id,u.id].sort().join(":"),label:"@ "+u.name}))];
   if(!chans.some(c=>c.id===channel))channel=chans[0].id;
   main.innerHTML=`<div class="tc-split"><aside class="tc-side"><h5>CANAIS DA EQUIPE</h5>
    ${chans.map(c=>`<button class="tc-side-item ${channel===c.id?"sel":""}" data-ch="${esc(c.id)}">${esc(c.label)}</button>`).join("")}
    <h5>PRESENÇA SIMULADA</h5>${LB.users.filter(u=>lbCanSeeTeam(u.teamId)).map(u=>`<div class="tc-presence-row">${u.online?"🟢":"⚪"} ${esc(u.name)}</div>`).join("")}</aside>
    <section class="tc-chat"><div class="tc-chat-head">${esc(chans.find(c=>c.id===channel).label)}</div>
    <div class="tc-msgs">${lbTcBubbles(LB.teamMsgs,channel)}</div>
    <div class="tc-composer"><textarea data-body rows="2" placeholder="Mensagem como ${esc(lbMe().name)}…"></textarea>
    <button class="tc-send" data-send>Enviar</button></div></section></div>`;
   $$("[data-ch]",main).forEach(b=>b.onclick=()=>{channel=b.dataset.ch;render()});
   $("[data-send]",main).onclick=()=>{const v=$("[data-body]",main).value.trim();if(!v)return;
    LB.teamMsgs.unshift({id:uid(),channel,author:lbMe().id,body:v,t:Date.now(),reactions:{},thread:[]});lbSave();render()};
  }else if(tab==="projetos"){
   const tasks=LB.tasks.filter(x=>lbCanSeeTeam(x.teamId));
   main.innerHTML=`<div class="tc-pane"><h3>Projetos e tarefas</h3>
   <p class="muted small">Funcionário não cria nem edita tarefa. A tarefa só vira feita quando o arquivo é anexado.</p>
   ${lbMe().role!=="Funcionário"?`<div class="tc-form"><input data-tt placeholder="Nova tarefa">
     <select data-team>${lbVisibleTeams().map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select>
     <button class="tc-btn" data-new>Criar tarefa</button></div>`:""}
   ${tasks.map(x=>`<div class="tc-card"><strong>${esc(x.title)}</strong>
     <small>${esc(x.status)} · ${esc(lbTeam(x.teamId).name)} · responsável ${esc(lbUser(x.assignee).name)}${x.attachment?" · anexo "+esc(x.attachment):""}</small>
     ${x.status!=="feita"?`<label class="tc-btn ghost">Anexar arquivo e concluir<input type="file" hidden data-attach="${x.id}"></label>`:""}</div>`).join("")||'<p class="muted">Nenhuma tarefa.</p>'}</div>`;
   const nw=$("[data-new]",main);if(nw)nw.onclick=()=>{const v=$("[data-tt]",main).value.trim();if(!v)return;
    const r=lbCreateTask(v,$("[data-team]",main).value,lbMe().id);if(!r.ok)toast(r.error);render()};
   $$("[data-attach]",main).forEach(inp=>inp.onchange=()=>{lbAttachTask(inp.dataset.attach,inp.files[0]?.name||"arquivo.txt");render()});
  }else if(tab==="gerais"){
   const users=lbGeraisUsers();
   main.innerHTML=`<div class="tc-pane"><h3>Gerais — usuários ${lbIsAdv()?"@mygroup.my do sistema":"da equipe "+esc(lbTeam(lbMe().teamId).name)}</h3>
   <p class="muted small">${users.length} usuário(s) · presença simulada neste teste local.</p>
   ${users.map(u=>lbTcUserRow(u,
     u.id!==lbMe().id?`<button class="tc-btn small" data-msg="${u.id}">Mensagem</button>
     ${u.role==="SubAdvancer"?`<button class="tc-btn small ghost" data-carta="${u.id}">Carta</button>`:""}`:"")).join("")}</div>`;
   $$("[data-msg]",main).forEach(b=>b.onclick=()=>{channel="dm:"+[lbMe().id,b.dataset.msg].sort().join(":");tab="conversa";render()});
   $$("[data-carta]",main).forEach(b=>b.onclick=()=>{const r=lbOpenCarta(b.dataset.carta);
    toast(r.ok?(r.conv.status==="ativa"?"Carta ativa imediatamente.":"Carta em lista de espera; você já pode escrever."):r.error);
    if(r.ok)openApp("carta",{convId:r.conv.id})});
  }else if(tab==="turmas"){
   main.innerHTML=`<div class="tc-pane"><h3>Turmas = Equipes</h3>`+lbVisibleTeams().map(team=>
    `<div class="tc-card"><strong>${esc(team.name)}</strong><small>${esc(team.desc)}</small>
     ${LB.users.filter(u=>u.teamId===team.id).map(u=>lbTcUserRow(u)).join("")}</div>`).join("")+"</div>";
  }else{
   if(!inst){
    main.innerHTML=`<div class="tc-pane"><h3>Institucionais — serviços do SubAdvancer</h3>
    <p class="muted small">As 9 janelas do original, com trava por equipe. Advancer acessa todas.</p>
    <div class="tc-inst-grid">${LB_INST_WINDOWS.map(w=>{const a=lbInstAccess(w[0]);
     return `<button class="tc-inst ${a.ok?"":"locked"}" data-inst="${w[0]}"><span>${w[1]} ${esc(w[2])}</span>
      <small>${esc(w[3])}${a.ok?"":" · sem acesso para sua equipe"}</small></button>`}).join("")}</div></div>`;
    $$("[data-inst]",main).forEach(b=>b.onclick=()=>{inst=b.dataset.inst;render()});
    return;
   }
   const w=LB_INST_WINDOWS.find(x=>x[0]===inst);const access=lbInstAccess(inst);
   const head=`<div class="tc-inst-head"><button class="tc-btn ghost small" data-back>← Institucionais</button>
     <h3>${w[1]} ${esc(w[2])}</h3></div>`;
   if(!access.ok){
    main.innerHTML=`<div class="tc-pane">${head}<div class="tc-denied"><strong>Sem acesso</strong><p>${esc(access.reason)}</p></div></div>`;
    $("[data-back]",main).onclick=()=>{inst=null;render()};return;
   }
   const done=r=>{if(r&&!r.ok)toast(r.error);render()};
   if(inst==="noticias"){
    main.innerHTML=`<div class="tc-pane">${head}
    ${lbCanPublishNews()?`<div class="tc-form col"><input data-nt placeholder="Título da notícia">
      <textarea data-nb rows="3" placeholder="Texto da notícia"></textarea>
      <button class="tc-btn" data-pub>Publicar notícia</button></div>`
     :'<p class="muted small">Publica só Advancer ou SubAdvancer da equipe Tesaka. Você pode ler.</p>'}
    ${LB.noticias.map(n=>`<div class="tc-card"><strong>${esc(n.title)}</strong>
      <small>${esc(n.author)} · ${lbWhen(n.t)}</small><p>${esc(n.body)}</p></div>`).join("")}</div>`;
    const pub=$("[data-pub]",main);if(pub)pub.onclick=()=>done(lbInstCreateNews($("[data-nt]",main).value.trim(),$("[data-nb]",main).value.trim()));
   }else if(inst==="vagas"){
    main.innerHTML=`<div class="tc-pane">${head}
    <div class="tc-form"><input data-vt placeholder="Título da vaga"><input data-vd placeholder="Descrição">
    <button class="tc-btn" data-add>Publicar vaga</button></div>
    <p class="muted small">A vaga aparece em LoComunite &gt; QGroup &gt; Vagas.</p>
    ${LB.vagas.map(v=>`<div class="tc-card"><strong>${esc(v.title)}</strong><small>${esc(lbTeam(v.teamId).name)} · ${esc(v.status)}</small><p>${esc(v.desc||"")}</p></div>`).join("")}</div>`;
    $("[data-add]",main).onclick=()=>done(lbInstCreateVaga($("[data-vt]",main).value.trim(),$("[data-vd]",main).value.trim()));
   }else if(inst==="polos"){
    const semEquipe=LB.users.filter(u=>!u.teamId);
    main.innerHTML=`<div class="tc-pane">${head}
    <div class="tc-form"><input data-pn placeholder="Nome do polo"><input data-pc placeholder="Cidade">
    <input data-pl placeholder="Localização"><button class="tc-btn" data-add>Criar polo</button></div>
    <p class="muted small">O polo aparece em LoComunite &gt; QGroup &gt; Quem Somos e Pontilhismo.</p>
    ${LB.polos.map(p=>`<div class="tc-card"><strong>${esc(p.name)}</strong><small>${esc(p.city)} · ${esc(p.location||"")} · ${p.active?"ativo":"inativo"}</small></div>`).join("")}
    <h4>Distribuição de membros</h4>
    <div class="tc-form"><select data-du>${LB.users.filter(u=>u.email.endsWith("@mygroup.my")).map(u=>`<option value="${u.id}">${esc(u.name)} (${esc(lbTeam(u.teamId).name)})</option>`).join("")}</select>
    <select data-dt>${LB.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select>
    <button class="tc-btn" data-dist>Distribuir</button></div>
    ${semEquipe.length?`<p class="muted small">${semEquipe.length} usuário(s) sem equipe aguardando distribuição.</p>`:""}</div>`;
    $("[data-add]",main).onclick=()=>done(lbInstCreatePolo($("[data-pn]",main).value.trim(),$("[data-pc]",main).value.trim(),$("[data-pl]",main).value.trim()));
    $("[data-dist]",main).onclick=()=>done(lbInstDistributeMember($("[data-du]",main).value,$("[data-dt]",main).value));
   }else if(inst==="portal"){
    main.innerHTML=`<div class="tc-pane">${head}
    ${Object.keys(LB.portalTables).map(table=>`<h4>${esc(table)}</h4>
      <div class="tc-form"><input data-pn="${esc(table)}" placeholder="Nome"><input data-pnote="${esc(table)}" placeholder="Observação">
      <button class="tc-btn" data-addrow="${esc(table)}">Adicionar linha</button></div>
      <table class="tc-table"><tr><th>Nome</th><th>Observação</th><th>Data</th></tr>
      ${LB.portalTables[table].map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.note)}</td><td>${lbWhen(r.t)}</td></tr>`).join("")}</table>`).join("")}</div>`;
    $$("[data-addrow]",main).forEach(b=>b.onclick=()=>{const table=b.dataset.addrow;
     done(lbInstPortalRow(table,main.querySelector(`[data-pn="${table}"]`).value.trim(),main.querySelector(`[data-pnote="${table}"]`).value.trim()))});
   }else if(inst==="denuncias"){
    main.innerHTML=`<div class="tc-pane">${head}
    <div class="tc-form col"><input data-dt placeholder="Título da denúncia">
    <textarea data-db rows="2" placeholder="Relato"></textarea>
    <label><input type="checkbox" data-da checked> Denúncia anônima (sem resposta pela Carta)</label>
    <button class="tc-btn" data-add>Enviar denúncia</button></div>
    ${LB.denuncias.map(d=>`<div class="tc-card"><strong>${esc(d.title)}</strong>
      <small>${esc(d.status)} · ${d.anonymous?"anônima":"identificada: "+esc(lbUser(d.from).name)} · ${lbWhen(d.t)}</small>
      <p>${esc(d.body||"")}</p>
      ${!d.anonymous&&d.status!=="respondida"?`<div class="tc-form"><input data-resp="${d.id}" placeholder="Resposta pela Carta">
        <button class="tc-btn small" data-respond="${d.id}">Responder pela Carta</button></div>`
       :d.anonymous?'<small class="muted">Anônima: não recebe resposta pela Carta.</small>':""}</div>`).join("")}</div>`;
    $("[data-add]",main).onclick=()=>done(lbInstCreateDenuncia($("[data-dt]",main).value.trim(),$("[data-db]",main).value.trim(),$("[data-da]",main).checked));
    $$("[data-respond]",main).forEach(b=>b.onclick=()=>done(lbInstRespondDenuncia(b.dataset.respond,main.querySelector(`[data-resp="${b.dataset.respond}"]`).value.trim())));
   }else if(inst==="tv"){
    main.innerHTML=`<div class="tc-pane">${head}<h4>Grade de programação FAST TV</h4>
    <div class="tc-form"><input data-tt type="time" value="21:00"><input data-tp placeholder="Programa">
    <button class="tc-btn" data-add>Adicionar à grade</button></div>
    <table class="tc-table"><tr><th>Horário</th><th>Programa</th></tr>
    ${LB.tvGrade.map(g=>`<tr><td>${esc(g.time)}</td><td>${esc(g.title)}</td></tr>`).join("")}</table>
    <h4>Enquetes da TV Singular</h4>
    <div class="tc-form"><input data-eq placeholder="Pergunta"><input data-eo placeholder="Opções separadas por vírgula">
    <select data-ek><option value="multipla">Múltipla escolha</option><option value="escrita">Escrita</option></select>
    <button class="tc-btn" data-addeq>Criar enquete TV</button></div>
    ${LB.tvEnquetes.map(q=>lbTcEnquete(q,"tv")).join("")}</div>`;
    $("[data-add]",main).onclick=()=>done(lbInstTvProgram($("[data-tp]",main).value.trim(),$("[data-tt]",main).value));
    $("[data-addeq]",main).onclick=()=>done(lbInstCreateEnquete($("[data-eq]",main).value.trim(),$("[data-eo]",main).value.split(","),$("[data-ek]",main).value,"tv"));
    lbTcBindEnquetes(main,"tv",render);
   }else if(inst==="enquetes"){
    main.innerHTML=`<div class="tc-pane">${head}
    <p class="muted small">Enquetes respondidas localmente, estilo Taz.AI (simulado e rotulado).</p>
    <div class="tc-form"><input data-eq placeholder="Pergunta"><input data-eo placeholder="Opções separadas por vírgula">
    <select data-ek><option value="multipla">Múltipla escolha</option><option value="escrita">Escrita</option></select>
    <button class="tc-btn" data-addeq>Criar enquete</button></div>
    ${LB.enquetes.map(q=>lbTcEnquete(q,"geral")).join("")}</div>`;
    $("[data-addeq]",main).onclick=()=>done(lbInstCreateEnquete($("[data-eq]",main).value.trim(),$("[data-eo]",main).value.split(","),$("[data-ek]",main).value,"geral"));
    lbTcBindEnquetes(main,"geral",render);
   }else if(inst==="wiki"){
    main.innerHTML=`<div class="tc-pane">${head}
    <div class="tc-form col"><input data-wt placeholder="Título do tópico">
    <textarea data-wb rows="3" placeholder="Texto do tópico"></textarea>
    <button class="tc-btn" data-propose>Enviar tópico para aprovação</button></div>
    <h4>Aguardando aprovação</h4>
    ${LB.tesakapedia.filter(w=>w.status==="pendente").map(w=>`<div class="tc-card"><strong>${esc(w.title)}</strong>
      <small>por ${esc(w.author||"")}</small><p>${esc(w.body)}</p>
      <button class="tc-btn small" data-approve="${w.id}">Aprovar tópico</button></div>`).join("")||'<p class="muted">Nenhum tópico pendente.</p>'}
    <h4>Publicados</h4>
    ${LB.tesakapedia.filter(w=>w.status!=="pendente").map(w=>`<div class="tc-card"><strong>${esc(w.title)}</strong><p>${esc(w.body)}</p></div>`).join("")}</div>`;
    $("[data-propose]",main).onclick=()=>done(lbInstWikiPropose($("[data-wt]",main).value.trim(),$("[data-wb]",main).value.trim()));
    $$("[data-approve]",main).forEach(b=>b.onclick=()=>done(lbInstWikiApprove(b.dataset.approve)));
   }else{
    main.innerHTML=`<div class="tc-pane">${head}
    <p class="muted small">Cria conta demo local. @mygroup.my entra no LobaiteOS; @tesschool.my e @doctor.my pertencem a TesSchool/TesClinica.</p>
    <div class="tc-form"><input data-en placeholder="Nome"><input data-ee placeholder="nome@mygroup.my">
    <select data-er><option>Funcionário</option><option>SubAdvancer</option><option>Responsável</option></select>
    <select data-et>${LB.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select>
    <button class="tc-btn" data-add>Criar e-mail .my</button></div>
    ${LB.users.map(u=>lbTcUserRow(u)).join("")}</div>`;
    $("[data-add]",main).onclick=()=>done(lbInstCreateEmail($("[data-en]",main).value.trim(),$("[data-ee]",main).value,$("[data-er]",main).value,$("[data-et]",main).value));
   }
   const back=$("[data-back]",main);if(back)back.onclick=()=>{inst=null;render()};
  }};
 render();logEvent("app","Abriu o TeamChat (teste)");
}
function lbTcEnquete(q,scope){
 if(q.kind==="escrita")return `<div class="tc-card"><strong>${esc(q.question)}</strong>
  <small>Enquete escrita</small>
  ${(q.answers||[]).map(a=>`<div>✍ ${esc(lbUser(a.author).name)}: ${esc(a.body)}</div>`).join("")}
  <div class="tc-form"><input data-answer="${q.id}" placeholder="Sua resposta">
  <button class="tc-btn small" data-vote="${scope}:${q.id}:escrita">Responder</button></div></div>`;
 return `<div class="tc-card"><strong>${esc(q.question)}</strong><small>Múltipla escolha</small>
  <div class="row">${q.options.map((o,i)=>`<button class="tc-btn small ghost" data-vote="${scope}:${q.id}:${i}">${esc(o)} (${q.votes[i]||0})</button>`).join("")}</div></div>`;
}
function lbTcBindEnquetes(main,scope,render){
 $$("[data-vote]",main).forEach(b=>b.onclick=()=>{const[s,id,choice]=b.dataset.vote.split(":");
  const value=choice==="escrita"?main.querySelector(`[data-answer="${id}"]`).value:choice;
  const r=lbInstVoteEnquete(id,value,s);if(!r.ok)toast(r.error);render()});
}
/* ---------- ADM (somente Advancer: Turmas e Usuários) ---------- */
function buildADM(win){
 if(!lbAdvGuard(win,"ADM"))return;let tab="turmas";
 const render=(t=tab)=>{tab=t;
  win.body.innerHTML=`<div class="app-col"><div class="lb-adm-head"><h3 style="margin:0">ADM · NexaOS Lobaite (teste)</h3>
   <div>${LB.teams.length} Turmas (Equipes) · ${LB.users.filter(u=>u.email.endsWith("@mygroup.my")).length} Usuários @mygroup.my</div>
   <small>Somente Advancer. As demais funções vivem em TeamChat &gt; Institucionais e no LoComunite.</small></div>
   <div class="lb-tabs">
    <button class="btn small ${tab==="turmas"?"primary":""}" data-tab="turmas">👥 Turmas</button>
    <button class="btn small ${tab==="usuarios"?"primary":""}" data-tab="usuarios">🧑 Usuários</button></div>
   <div class="main-pane" data-lb-main></div></div>`;
  $$("[data-tab]",win.body).forEach(b=>b.onclick=()=>render(b.dataset.tab));
  const main=$("[data-lb-main]",win.body);
  if(tab==="turmas"){
   const semEquipe=LB.users.filter(u=>!u.teamId&&u.email.endsWith("@mygroup.my"));
   main.innerHTML=`<p class="muted small">5 equipes permanentes, sem excluir nem renomear. Turma = Equipe, 1 usuário = 1 equipe.</p>`+
   LB.teams.map(team=>{const members=LB.users.filter(u=>u.teamId===team.id);
    const gerente=members.find(u=>u.role==="SubAdvancer");
    return lbCard(team.name,`<p>${esc(team.desc)}</p>
     <small>Gerente: ${gerente?esc(gerente.name):"—"} · ${members.length} membro(s)</small>`+
     members.map(u=>`<div>${u.online?"🟢":"⚪"} ${esc(u.name)} <span class="muted small">${esc(u.role)} · ${esc(u.email)}${u.active?"":" · desativado"}</span></div>`).join(""))}).join("")+
   `<h4>Usuários sem equipe</h4>`+(semEquipe.length?semEquipe.map(u=>lbCard(u.name,esc(u.email),
     `<span class="row"><select data-alloc-team="${u.id}">${LB.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select>
      <button class="btn small primary" data-alloc="${u.id}">Alocar</button></span>`)).join("")
    :'<p class="muted">Nenhum usuário sem equipe.</p>');
   $$("[data-alloc]",main).forEach(b=>b.onclick=()=>{
    const r=lbInstDistributeMember(b.dataset.alloc,main.querySelector(`[data-alloc-team="${b.dataset.alloc}"]`).value);
    if(!r.ok)toast(r.error);render()});
  }else{
   main.innerHTML=`<div class="composer"><input data-un placeholder="Nome">
    <input data-ue placeholder="nome@mygroup.my">
    <select data-ur><option>Funcionário</option><option>SubAdvancer</option><option>Advancer</option></select>
    <select data-ut>${LB.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select>
    <button class="btn small primary" data-create>Criar usuário demo</button></div>
   <table class="tc-table"><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Equipe</th><th>Status</th><th></th></tr>
   ${LB.users.filter(u=>u.email.endsWith("@mygroup.my")).map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td>
     <td>${esc(u.role)}</td><td>${esc(lbTeam(u.teamId).name)}</td><td>${u.active?"ativo":"desativado"}</td>
     <td>${u.id!==lbMe().id?`<button class="btn small" data-toggle="${u.id}">${u.active?"Desativar":"Ativar"}</button>`:""}</td></tr>`).join("")}</table>
   <h4>Estado do teste</h4>
   <div class="row"><button class="btn small" data-export>Exportar estado JSON</button>
   <label class="btn small">Importar estado JSON<input type="file" accept=".json" hidden data-import></label>
   <button class="btn small" data-sim>Simular aviso institucional</button>
   <button class="btn small danger" data-reset>Restaurar dados demo</button></div>`;
   $("[data-create]",main).onclick=()=>{
    const r=lbInstCreateEmail($("[data-un]",main).value.trim(),$("[data-ue]",main).value,$("[data-ur]",main).value,$("[data-ut]",main).value);
    if(!r.ok)toast(r.error);render()};
   $$("[data-toggle]",main).forEach(b=>b.onclick=()=>{const u=LB.users.find(x=>x.id===b.dataset.toggle);
    u.active=!u.active;lbSave();
    lbEmit("usuario.alterado","ADM","Usuário "+(u.active?"ativado":"desativado")+": "+u.name,u.email,{teamId:u.teamId,app:"adm"});render()});
   $("[data-export]",main).onclick=()=>{download("nexaos-lobaite-estado.json",lbExportState(),"application/json");toast("Estado exportado.")};
   $("[data-import]",main).onchange=e=>{const f=e.target.files[0];if(!f)return;
    f.text().then(t=>{const r=lbImportState(t);toast(r.ok?"Estado importado.":r.error);render()})};
   $("[data-sim]",main).onclick=()=>{lbSimulateIncoming("Aprovações");render()};
   $("[data-reset]",main).onclick=()=>confirmBox("Restaurar demo","Substituir os dados locais de teste pelos dados iniciais?",
    [{label:"Cancelar"},{label:"Restaurar",cls:"danger",fn:()=>{LB=lbSeed();lbMigrate();render()}}]);
  }};
 render();logEvent("app","Abriu o ADM (teste)");
}
/* ---------- Carta (layout do original) ---------- */
function buildCarta(win,arg){
 if(!lbGuard(win))return;
 let active=(arg&&arg.convId)||LB.carta.find(c=>c.from===lbMe().id||c.to===lbMe().id)?.id||"";
 const render=()=>{
  const subs=LB.users.filter(u=>u.role==="SubAdvancer");
  const convs=LB.carta.filter(c=>c.from===lbMe().id||c.to===lbMe().id);
  const conv=LB.carta.find(c=>c.id===active)||convs[0];
  if(conv)active=conv.id;
  const other=conv?(conv.from===lbMe().id?lbUser(conv.to):lbUser(conv.from)):null;
  win.body.innerHTML=`<div class="carta-app">
   <aside class="carta-side"><div class="carta-side-head"><strong>✉ Carta</strong>
    <small>Fale direto com um SubAdvancer</small></div>
    <button class="tc-btn carta-call" data-call>Falar com SubAdvancer online</button>
    <h5>CONVERSAS</h5>
    ${convs.map(c=>{const o=c.from===lbMe().id?lbUser(c.to):lbUser(c.from);
     const last=c.messages[c.messages.length-1];
     return `<button class="carta-conv ${conv&&c.id===conv.id?"sel":""}" data-conv="${c.id}">
      <span class="tc-avatar">${esc(lbInitials(o.name))}</span>
      <span><strong>${esc(o.name)}</strong><small>${esc(lbTeam(o.teamId).name)} · ${c.status==="ativa"?"conversa ativa":"lista de espera"}</small>
      <small>${esc(last?last.body.slice(0,42):"Sem mensagens")}</small></span></button>`}).join("")||'<p class="muted small">Nenhuma conversa ainda.</p>'}
    <h5>SUBADVANCERS</h5>
    ${subs.map(u=>`<button class="carta-conv" data-sub="${u.id}">
      <span class="tc-avatar">${esc(lbInitials(u.name))}</span>
      <span><strong>${esc(u.name)}</strong><small>${esc(lbTeam(u.teamId).name)} · ${u.online?"🟢 online, aprova na hora":"⚪ offline, lista de espera"}</small></span></button>`).join("")}
   </aside>
   <section class="carta-main">
   ${conv?`<div class="carta-head"><span class="tc-avatar">${esc(lbInitials(other.name))}</span>
     <div><strong>${esc(other.name)}</strong>
     <small>${esc(other.role)} · equipe ${esc(lbTeam(other.teamId).name)} · ${other.online?"🟢 online":"⚪ offline"} ·
     ${conv.status==="ativa"?"conversa ativa":"lista de espera, você já pode escrever"}</small></div></div>
    <div class="carta-msgs">${conv.messages.map(m=>{const mine=m.author===lbMe().id;
      return `<div class="tc-msg ${mine?"mine":""}"><span class="tc-avatar">${esc(lbInitials(lbUser(m.author).name))}</span>
       <div class="tc-bubble"><strong>${esc(lbUser(m.author).name)}</strong> <small>${lbWhen(m.t)}</small>
       <p>${esc(m.body)}</p></div></div>`}).join("")||'<p class="muted">Escreva a primeira mensagem abaixo.</p>'}</div>
    <div class="carta-foot"><div class="tc-composer"><textarea data-body rows="2" placeholder="Escreva sua carta…"></textarea>
     <button class="tc-send" data-send>Enviar</button></div>
     <small>Sem convite: a conversa com SubAdvancer online abre ativa imediatamente. Respostas são simuladas neste teste local.</small></div>`
   :`<div class="carta-empty"><h3>Carta</h3><p class="muted">Escolha um SubAdvancer ao lado ou toque em
     “Falar com SubAdvancer online”. Sem convite, sem espera quando ele está online.</p></div>`}
   </section></div>`;
  $$("[data-conv]",win.body).forEach(b=>b.onclick=()=>{active=b.dataset.conv;render()});
  $$("[data-sub]",win.body).forEach(b=>b.onclick=()=>{const r=lbOpenCarta(b.dataset.sub);
   if(!r.ok)return toast(r.error);active=r.conv.id;
   toast(r.conv.status==="ativa"?"Carta aprovada imediatamente.":"Você entrou na lista de espera e já pode escrever.");render()});
  $("[data-call]",win.body).onclick=()=>{const r=lbRequestCarta();
   if(!r.ok)return toast(r.error);active=r.conv.id;
   toast("Atendimento com "+lbUser(r.conv.to).name+" aprovado imediatamente.");render()};
  const send=$("[data-send]",win.body);
  if(send)send.onclick=()=>{const v=$("[data-body]",win.body).value.trim();if(!v||!conv)return;
   conv.messages.push({id:uid(),author:lbMe().id,body:v,t:Date.now()});lbSave();
   lbEmit("carta.mensagem","Carta","Nova mensagem de Carta","Para "+other.name,
    {teamId:other.teamId,app:"carta",toast:false});
   render();
   if(conv.status==="ativa")setTimeout(()=>{conv.messages.push({id:uid(),author:other.id,
     body:"Recebido. Vou verificar e retorno por aqui. (resposta simulada local)",t:Date.now()});lbSave();
     if(document.body.contains(win.body))render()},900)};
 };
 render();logEvent("app","Abriu a Carta (teste)");
}
/* ---------- Notificação ---------- */
function buildNotificacao(win){
 if(!lbGuard(win))return;let filter="todas";
 const render=()=>{const main=lbTabs(win,[{id:"n",label:"Notificação"}],"n",render);
  const sources=["todas",...new Set(LB.notifications.map(n=>n.source))];
  const list=LB.notifications.filter(n=>lbCanSeeTeam(n.teamId)&&(filter==="todas"||n.source===filter));
  main.innerHTML=`<div class="row"><select data-filter>${sources.map(s=>`<option ${s===filter?"selected":""}>${esc(s)}</option>`).join("")}</select>
  <button class="btn small" data-readall>Marcar todas como lidas</button></div>`+
  (list.length?list.map(n=>lbCard((n.read?"":"● ")+n.title,`<span class="muted small">${esc(n.source)} · ${lbWhen(n.t)} · ${esc(lbTeam(n.teamId).name)}</span><p>${esc(n.body)}</p>`,
   `<button class="btn small" data-open="${n.id}">Abrir app relacionado</button>`)).join(""):'<p class="muted">Nenhuma notificação.</p>');
  $("[data-filter]",main).onchange=e=>{filter=e.target.value;render()};
  $("[data-readall]",main).onclick=()=>{LB.notifications.forEach(n=>{if(lbCanSeeTeam(n.teamId))n.read=true});lbSave();lbUpdateBadge();render()};
  $$("[data-open]",main).forEach(b=>b.onclick=()=>{const n=LB.notifications.find(x=>x.id===b.dataset.open);n.read=true;lbSave();lbUpdateBadge();openApp(n.app||"locomunite")});
 };
 render();logEvent("app","Abriu Notificação (teste)");
}
/* ---------- Relatório e financeiro básico (somente Advancer) ---------- */
function lbBasicShell(win,title){
 win.body.innerHTML=`<div class="app-col"><div class="fin-head"><strong>${esc(title)}</strong>
  <small>Somente Advancer · teste local</small></div>
  <div class="main-pane" data-lb-main></div></div>`;
 return $("[data-lb-main]",win.body);
}
function lbFinTable(entries,extra){
 if(!entries.length)return '<p class="muted">Nenhum lançamento.</p>';
 return `<table class="tc-table"><tr><th>Descrição</th><th>Tipo</th><th>Equipe</th><th>Status</th><th>Valor</th><th></th></tr>
 ${entries.map(f=>`<tr><td>${esc(f.desc)}<br><small>${esc(f.category)} · ${esc(f.account)}</small></td>
  <td>${esc(f.kind)}</td><td>${esc(lbTeam(f.teamId).name)}</td><td>${esc(f.status)}</td>
  <td>${lbMoney(f.amount)}</td><td>${extra?extra(f):""}</td></tr>`).join("")}</table>`;
}
function lbFinForm(main,kind,render){
 const form=document.createElement("div");form.className="tc-form";
 form.innerHTML=`<input data-desc placeholder="Descrição">
  <input data-amount type="number" min="0" step="0.01" placeholder="Valor">
  <input data-cat placeholder="Categoria">
  <select data-team>${LB.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select>
  <button class="tc-btn" data-add>Registrar</button>`;
 main.append(form);
 form.querySelector("[data-add]").onclick=()=>{
  const r=lbAddFinance(kind,form.querySelector("[data-desc]").value.trim(),
   form.querySelector("[data-amount]").value,form.querySelector("[data-cat]").value.trim(),
   form.querySelector("[data-team]").value);
  if(!r.ok)return toast(r.error);render()};
}
function buildRelatorio(win){
 if(!lbAdvGuard(win,"Relatório"))return;let team="todas";
 const render=()=>{const main=lbBasicShell(win,"Relatório");const r=lbReportData(team);
  const html=`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>Relatório NexaOS Lobaite</title><body style="font-family:sans-serif;padding:32px"><h1>Relatório NexaOS Lobaite (teste)</h1><p>Equipes: ${esc(r.equipes.join(", "))}</p><p>Tarefas: ${r.tarefas.feitas}/${r.tarefas.total}</p><p>Receitas ${lbMoney(r.financeiro.receitas)} · Despesas aprovadas ${lbMoney(r.financeiro.despesasAprovadas)} · A receber ${lbMoney(r.financeiro.aReceber)}</p></body></html>`;
  main.innerHTML=`<div class="tc-form"><select data-team><option value="todas">Todas as equipes</option>
   ${LB.teams.map(t=>`<option value="${t.id}" ${team===t.id?"selected":""}>${esc(t.name)}</option>`).join("")}</select>
   <button class="btn small" data-html>Exportar HTML</button>
   <button class="btn small" data-json>Exportar JSON</button>
   <button class="btn small" data-files>Salvar nos Files</button></div>
  <table class="tc-table"><tr><th>Resumo</th><th>Valor</th></tr>
  <tr><td>Equipes</td><td>${esc(r.equipes.join(", "))}</td></tr>
  <tr><td>Tarefas feitas</td><td>${r.tarefas.feitas} de ${r.tarefas.total}</td></tr>
  <tr><td>Receitas</td><td>${lbMoney(r.financeiro.receitas)}</td></tr>
  <tr><td>Despesas aprovadas</td><td>${lbMoney(r.financeiro.despesasAprovadas)}</td></tr>
  <tr><td>A receber</td><td>${lbMoney(r.financeiro.aReceber)}</td></tr>
  <tr><td>Conversas de Carta</td><td>${r.carta}</td></tr>
  <tr><td>Aprovações</td><td>${r.aprovacoes.length}</td></tr>
  <tr><td>Registros de transparência</td><td>${r.transparencia.length}</td></tr></table>
  <h4>Lançamentos</h4>${lbFinTable(r.financeiro.lancamentos)}`;
  $("[data-team]",main).onchange=e=>{team=e.target.value;render()};
  $("[data-html]",main).onclick=()=>download("relatorio-lobaite.html",html,"text/html");
  $("[data-json]",main).onclick=()=>download("relatorio-lobaite.json",JSON.stringify(r,null,2),"application/json");
  $("[data-files]",main).onclick=()=>{writeFileAt(["Documents","Relatorio-Lobaite.html"],html);
   toast("Salvo em Documents/Relatorio-Lobaite.html")};
 };
 render();logEvent("app","Abriu Relatório (teste)");
}
function buildContabilidade(win){
 if(!lbAdvGuard(win,"Contabilidade"))return;
 const render=()=>{const main=lbBasicShell(win,"Contabilidade");
  const entries=LB.finance;
  main.innerHTML=`<h4>Balancete simples</h4>
  <table class="tc-table"><tr><th>Conta</th><th>Saldo</th></tr>
  ${LB.accounts.map(acc=>{const total=entries.filter(f=>f.account===acc&&["paga","aprovada","aberta"].includes(f.status))
    .reduce((s,f)=>s+(f.kind==="despesa"?-f.amount:f.amount),0);
   return `<tr><td>${esc(acc)}</td><td>${lbMoney(total)}</td></tr>`}).join("")}</table>
  <h4>Lançamentos compartilhados</h4>${lbFinTable(entries)}`;
  lbFinForm(main,"receita",render)};
 render();logEvent("app","Abriu Contabilidade (teste)");
}
function buildDespesas(win){
 if(!lbAdvGuard(win,"Despesas"))return;
 const render=()=>{const main=lbBasicShell(win,"Despesas");
  const list=LB.finance.filter(f=>f.kind==="despesa");
  main.innerHTML=`<p>Total aprovado: <strong>${lbMoney(list.filter(f=>f.status==="aprovada").reduce((s,f)=>s+f.amount,0))}</strong>
   · Pendente: <strong>${lbMoney(list.filter(f=>f.status==="pendente").reduce((s,f)=>s+f.amount,0))}</strong></p>
   ${lbFinTable(list)}`;
  lbFinForm(main,"despesa",render)};
 render();logEvent("app","Abriu Despesas (teste)");
}
function buildFaturamento(win){
 if(!lbAdvGuard(win,"Faturamento"))return;
 const render=()=>{const main=lbBasicShell(win,"Faturamento");
  const inv=LB.finance.filter(f=>f.kind==="fatura");
  main.innerHTML=`<p>Total a receber: <strong>${lbMoney(inv.filter(f=>f.status==="aberta").reduce((s,f)=>s+f.amount,0))}</strong></p>
   ${lbFinTable(inv,f=>f.status==="aberta"?`<button class="btn small primary" data-pay="${f.id}">Dar baixa</button>`:"")}`;
  $$("[data-pay]",main).forEach(b=>b.onclick=()=>{const f=LB.finance.find(x=>x.id===b.dataset.pay);
   f.status="paga";f.account="Receitas";lbSave();
   lbEmit("fatura.baixada","Faturamento","Fatura baixada: "+f.desc,
    lbMoney(f.amount)+" refletido na Contabilidade.",{teamId:f.teamId,app:"faturamento"});render()});
  lbFinForm(main,"fatura",render)};
 render();logEvent("app","Abriu Faturamento (teste)");
}
/* ---------- Connect (RocketOS) ---------- */
function buildConnectRocket(win){
 if(!lbGuard(win))return;let channel=lbMe().teamId,q="",threadId="";
 const render=()=>{const main=lbTabs(win,[{id:"connect",label:"Connect (RocketOS)"}],"connect",render);
  const chans=[{id:"geral",label:"# geral"},...lbVisibleTeams().map(t=>({id:t.id,label:"# "+t.name})),
   ...LB.users.filter(u=>u.id!==lbMe().id&&lbCanSeeTeam(u.teamId)).map(u=>({id:"dm:"+[lbMe().id,u.id].sort().join(":"),label:"DM "+u.name}))];
  const msgs=LB.connectMsgs.filter(m=>m.channel===channel&&(m.body+lbUser(m.author).name).toLowerCase().includes(q.toLowerCase())).slice().reverse();
  main.innerHTML=`<div class="split"><aside class="sidebar"><h5>CANAIS E DMs</h5>
   ${chans.map(c=>`<button class="side-item ${channel===c.id?"sel":""}" data-ch="${esc(c.id)}">${esc(c.label)}</button>`).join("")}
   <h5>PRESENÇA SIMULADA</h5>${LB.users.filter(u=>lbCanSeeTeam(u.teamId)).map(u=>`<div>${u.online?"🟢":"⚪"} ${esc(u.name)} <span class="muted small">${esc(u.role)}</span></div>`).join("")}</aside>
   <div class="main-pane"><div class="row"><strong>${esc(chans.find(c=>c.id===channel)?.label||channel)}</strong>
   <input type="search" data-q placeholder="Buscar mensagens…" value="${esc(q)}" style="flex:1"></div>
   <div>${msgs.map(m=>lbCard(lbUser(m.author).name,`<span class="muted small">${lbWhen(m.t)}</span><p>${esc(m.body)}</p>
     <div class="row">${["👍","❤️","🎉"].map(e=>`<button class="btn small" data-react="${m.id}:${e}">${e} ${m.reactions?.[e]||0}</button>`).join("")}
     <button class="btn small" data-thread="${m.id}">Tópico (${(m.thread||[]).length})</button></div>
     ${threadId===m.id?`<div>${(m.thread||[]).map(r=>`<div class="comment"><strong>${esc(lbUser(r.author).name)}</strong> ${esc(r.body)}</div>`).join("")}
      <div class="row"><input data-reply placeholder="Responder no tópico" style="flex:1"><button class="btn small primary" data-sendreply="${m.id}">Responder</button></div></div>`:""}`)).join("")||'<p class="muted">Sem mensagens.</p>'}</div>
   <div class="composer"><textarea data-body rows="2" style="width:100%" placeholder="Mensagem no Connect (RocketOS)…"></textarea>
   <button class="btn primary small" data-send>Enviar</button></div></div></div>`;
  $$("[data-ch]",main).forEach(b=>b.onclick=()=>{channel=b.dataset.ch;threadId="";render()});
  $("[data-q]",main).oninput=e=>{q=e.target.value;render();const i=$("[data-q]",main);i.focus();i.setSelectionRange(i.value.length,i.value.length)};
  $("[data-send]",main).onclick=()=>{const v=$("[data-body]",main).value.trim();if(!v)return;
   LB.connectMsgs.unshift({id:uid(),channel,author:lbMe().id,body:v,t:Date.now(),reactions:{},thread:[]});lbSave();render()};
  $$("[data-react]",main).forEach(b=>b.onclick=()=>{const[id,e]=b.dataset.react.split(":");const m=LB.connectMsgs.find(x=>x.id===id);
   m.reactions=m.reactions||{};m.reactions[e]=(m.reactions[e]||0)+1;lbSave();render()});
  $$("[data-thread]",main).forEach(b=>b.onclick=()=>{threadId=threadId===b.dataset.thread?"":b.dataset.thread;render()});
  const sr=$("[data-sendreply]",main);if(sr)sr.onclick=()=>{const v=$("[data-reply]",main).value.trim();if(!v)return;
   const m=LB.connectMsgs.find(x=>x.id===sr.dataset.sendreply);m.thread=m.thread||[];
   m.thread.push({id:uid(),author:lbMe().id,body:v,t:Date.now()});lbSave();render()};
 };
 render();logEvent("app","Abriu Connect (RocketOS) (teste)");
}
lbMigrate();
window.__LB_TEST__={get state(){return LB},login:lbLogin,validateLogin:lbValidateLogin,me:lbMe,
 createTask:lbCreateTask,attachTask:lbAttachTask,openCarta:lbOpenCarta,addFinance:lbAddFinance,
 decideApproval:lbDecideApproval,report:lbReportData,exportState:lbExportState,importState:lbImportState,
 simulateIncoming:lbSimulateIncoming,emit:lbEmit,canOpenApp:lbCanOpenApp,geraisUsers:lbGeraisUsers,
 instAccess:lbInstAccess,instNews:lbInstCreateNews,instVaga:lbInstCreateVaga,instPolo:lbInstCreatePolo,
 instDistribute:lbInstDistributeMember,instPortalRow:lbInstPortalRow,instDenuncia:lbInstCreateDenuncia,
 instRespondDenuncia:lbInstRespondDenuncia,instTv:lbInstTvProgram,instEnquete:lbInstCreateEnquete,
 instVote:lbInstVoteEnquete,instWikiPropose:lbInstWikiPropose,instWikiApprove:lbInstWikiApprove,
 instEmail:lbInstCreateEmail,requestCarta:lbRequestCarta};

/* ---------- Inicialização ---------- */
function enterDesktop(){
  if(settings.wallRandom){const ids=WALLS.map(w=>w[0]);settings.wall=ids[Math.floor(Math.random()*ids.length)];saveSettings()}
  $("#welcome").classList.add("hidden");$("#desktop").classList.remove("hidden");
  logEvent("sessao","Entrou no NexaOS Lobaite como "+(settings.guestName||"Usuário")); if(typeof lbAfterEnter==="function")lbAfterEnter();
  applySettings();renderDock();tickClock();
}
window.addEventListener("DOMContentLoaded",()=>{
  setTimeout(()=>{$("#splash").classList.add("hidden");$("#welcome").classList.remove("hidden")},900);
  lbInitLogin();
  $("#menu-btn").onclick=()=>{
    const m=$("#sys-menu");m.classList.toggle("hidden");m.innerHTML="";
    [["◆ Nexa OS — sessão local",null],["Configurações…",()=>openApp("settings")],["Monitor de atividade…",()=>openApp("activity")],["Planilha Data…",()=>openApp("data")],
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
