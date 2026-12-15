"use strict";
/* Editor de Páginas v0.1.10 — editor visual HTML/CSS/JS, sem build.
   Hierarquia: Seção azul > Linha verde (colunas) > Módulo preto. */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function mod(type,extra={}){return Object.assign({id:uid(),type,text:"",fontSize:16,color:"#17202b",align:"left"},extra)}
function logoModule(extra={}){return mod("logo",Object.assign({text:"Minha marca",src:"",alt:"Minha marca",logoHeight:34,logoWidth:0,fontSize:18,fontWeight:600,color:"#ffffff"},extra))}
function headerSection(){return{id:uid(),name:"Cabeçalho",bg:"#034694",padY:12,rows:[{id:uid(),alignItems:"center",cols:[
 {id:uid(),width:24,minWidth:150,padding:0,modules:[logoModule({logoHeight:36,fontSize:20,fontWeight:700})]},
 {id:uid(),width:54,minWidth:300,padding:0,modules:[mod("menu",{items:[{label:"Início",href:"index.html"},{label:"Serviços",href:"servicos.html"},{label:"Sobre",href:"#sobre"},{label:"Contato",href:"#contato"}],gap:28,fontSize:15,fontWeight:600,color:"#ffffff",align:"right"})]},
 {id:uid(),width:22,minWidth:150,padding:0,modules:[mod("button",{text:"Fale conosco",href:"#contato",fontSize:14,fontWeight:700,color:"#034694",bg:"#ffffff",radius:999,padY:9,padX:18,align:"right"})]}
]}]}}
function footerSection(){return{id:uid(),name:"Rodapé",bg:"#034694",padY:12,rows:[{id:uid(),cols:[
 {id:uid(),modules:[logoModule({logoHeight:24,fontSize:15})]},
 {id:uid(),modules:[mod("menu",{items:[{label:"Início",href:"index.html"},{label:"Serviços",href:"servicos.html"},{label:"Contato",href:"#contato"}],gap:16,fontSize:13,fontWeight:500,color:"#ffffff",align:"center"})]},
 {id:uid(),modules:[mod("text",{text:"© 2026 Minha marca",fontSize:12,color:"#ffffff",align:"right"})]}
]}]}}
function defaultProject(){return{current:"index.html",files:{
 "index.html":{title:"Início",sections:[headerSection(),
  {id:uid(),name:"Início",bg:"#ffffff",padY:48,rows:[{id:uid(),cols:[{id:uid(),modules:[
    mod("title",{text:"Bem-vindo",fontSize:40}),
    mod("text",{text:"Clique neste texto para editar. Use o + dentro de cada nível: azul cria linha, verde escolhe colunas, preto adiciona ferramenta."}),
    mod("button",{text:"Ver serviços",href:"servicos.html"})
  ]}]}]},
  footerSection()]},
 "servicos.html":{title:"Serviços",sections:[headerSection(),
  {id:uid(),name:"Serviços",bg:"#ffffff",padY:48,rows:[{id:uid(),cols:[{id:uid(),modules:[
    mod("title",{text:"Serviços",fontSize:36}),
    mod("accordion",{items:[{title:"Serviço 1",body:"Descrição do serviço."},{title:"Serviço 2",body:"Outra descrição."}]})
  ]}]}]},
  footerSection()]}
}}}

let project;
try{project=JSON.parse(localStorage.getItem("editor-de-paginas:v1"))||defaultProject()}
catch{project=defaultProject()}
function normalizeHref(href){
 const h=String(href??"").trim();if(!h)return"#";
 if(/^(#|\/|\.\/|\.\.\/|mailto:|tel:|https?:\/\/)/i.test(h))return h;
 if(/\.html($|[#?])/i.test(h))return h;
 if(/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(h))return"https://"+h;
 return h}
function sectionName(s,i){return s.name||("Seção "+(i+1))}
function normalizeProject(){Object.values(project.files||{}).forEach(f=>{
 (f.sections||[]).forEach((s,i)=>{if(!s.name)s.name="Seção "+(i+1);
  /* projetos salvos antes da v0.1.3: "Minha marca" vira módulo de logo clicável */
  if(s.name==="Cabeçalho"||s.name==="Rodapé"){
   const first=s.rows?.[0]?.cols?.[0]?.modules?.[0];
   if(first&&first.type==="text"&&!first.src){
     first.type="logo";first.alt=first.alt||first.text||"Minha marca";
     first.logoHeight=first.logoHeight||(s.name==="Cabeçalho"?34:24);first.logoWidth=first.logoWidth||0;
     first.fontWeight=first.fontWeight||600;
     if(s.padY>14)s.padY=s.name==="Cabeçalho"?10:12;}
  }})});
 if(!project.files[project.current])project.current=Object.keys(project.files)[0]}
normalizeProject();
let selected=null; // {kind:'section'|'row'|'col'|'module', id}
let panelMode={kind:"help"}; // help | addRow{sectionId} | addModule{colId} | settings
let undoStack=[];let redoStack=[];

const file=()=>project.files[project.current];
function save(){try{localStorage.setItem("editor-de-paginas:v1",JSON.stringify(project))}
 catch{toast("O salvamento local encheu, provavelmente por uma logo muito grande. Troque por uma imagem menor.");return}
 $("#saveStatus").textContent="Salvo neste navegador · "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}
function snapshot(){undoStack.push(JSON.stringify(project));if(undoStack.length>40)undoStack.shift();
 redoStack=[];updateHistoryButtons()}
function updateHistoryButtons(){const u=$("#undoBtnTop"),r=$("#redoBtnTop");
 if(u)u.disabled=!undoStack.length;if(r)r.disabled=!redoStack.length}
function doUndo(){const s=undoStack.pop();if(!s)return;
 redoStack.push(JSON.stringify(project));project=JSON.parse(s);
 selected=null;panelMode={kind:"help"};render();updateHistoryButtons();toast("Desfeito.")}
function doRedo(){const s=redoStack.pop();if(!s)return;
 undoStack.push(JSON.stringify(project));project=JSON.parse(s);
 selected=null;panelMode={kind:"help"};render();updateHistoryButtons();toast("Refeito.")}
function toast(msg,undo){const t=$("#toast");t.innerHTML=esc(msg)+(undo?' <button id="undoBtn">Desfazer</button>':"");t.hidden=false;
 if(undo)$("#undoBtn").onclick=()=>{t.hidden=true;doUndo()};
 clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,6000)}

/* ---------- menu de criar seção (em branco, cabeçalho ou rodapé) ---------- */
let sectionMenuTrigger=null;
function closeSectionMenu(returnFocus){
 const menu=$("#sectionMenu");if(!menu||menu.hidden)return;
 menu.hidden=true;
 if(sectionMenuTrigger){sectionMenuTrigger.setAttribute("aria-expanded","false");
  if(returnFocus&&document.contains(sectionMenuTrigger))sectionMenuTrigger.focus()}
 sectionMenuTrigger=null}
function openSectionMenu(trigger){
 const menu=$("#sectionMenu");if(!menu)return;
 if(!menu.hidden&&sectionMenuTrigger===trigger){closeSectionMenu(true);return}
 closeSectionMenu();
 sectionMenuTrigger=trigger;trigger.setAttribute("aria-expanded","true");
 menu.hidden=false;
 const r=trigger.getBoundingClientRect(),mw=menu.offsetWidth,mh=menu.offsetHeight;
 const left=Math.max(8,Math.min(r.left+(r.width-mw)/2,window.innerWidth-mw-8));
 let top=r.bottom+8;
 if(top+mh>window.innerHeight-8)top=r.top-mh-8;
 top=Math.max(8,Math.min(top,window.innerHeight-mh-8));
 menu.style.left=left+"px";menu.style.top=top+"px";
 const first=menu.querySelector("button");if(first)first.focus()}
document.querySelectorAll("[data-create-section]").forEach(b=>b.onclick=()=>{
 const kind=b.dataset.createSection;closeSectionMenu();
 if(kind==="blank")addSection();else addPreset(kind)});
document.addEventListener("click",e=>{
 const menu=$("#sectionMenu");if(!menu||menu.hidden)return;
 if(e.target.closest("#sectionMenu"))return;
 if(sectionMenuTrigger&&(e.target===sectionMenuTrigger||sectionMenuTrigger.contains(e.target)))return;
 closeSectionMenu()});
document.addEventListener("keydown",e=>{
 const menu=$("#sectionMenu");if(!menu||menu.hidden)return;
 if(e.key==="Escape"){e.preventDefault();closeSectionMenu(true);return}
 if(!["ArrowDown","ArrowUp","Home","End"].includes(e.key))return;
 const items=[...menu.querySelectorAll("button")];if(!items.length)return;
 e.preventDefault();
 const i=items.indexOf(document.activeElement);
 const next=e.key==="Home"?0:e.key==="End"?items.length-1
  :e.key==="ArrowDown"?(i+1)%items.length:(i-1+items.length)%items.length;
 items[next].focus()});
window.addEventListener("resize",()=>closeSectionMenu());
window.addEventListener("scroll",()=>closeSectionMenu(),{capture:true,passive:true});

/* ---------- busca na árvore ---------- */
function findSection(id){return file().sections.find(s=>s.id===id)}
function findRow(id){for(const s of file().sections){const r=s.rows.find(r=>r.id===id);if(r)return{section:s,row:r}}return{}}
function findCol(id){for(const s of file().sections)for(const r of s.rows){const c=r.cols.find(c=>c.id===id);if(c)return{section:s,row:r,col:c}}return{}}
function findModule(id){for(const s of file().sections)for(const r of s.rows)for(const c of r.cols){
 const i=c.modules.findIndex(m=>m.id===id);if(i>=0)return{section:s,row:r,col:c,module:c.modules[i],index:i}}return{}}

/* ---------- ajustes de caixa (todos os níveis) ---------- */
const BOX_DEFAULTS={section:{w:100,maxW:"",minH:0,margin:0,padding:null},
 row:{w:92,maxW:1100,minH:0,margin:0,padding:0},
 col:{w:"",maxW:"",minH:0,margin:0,padding:6},
 module:{w:"",maxW:"",minH:0,margin:0,padding:0}};
function boxStyle(o,kind){
 const d=BOX_DEFAULTS[kind]||{};
 /* undefined = nunca mexido, vale o padrão do nível (linha: 1100px).
    "" = limpo de propósito pelo usuário, sem limite — não volta ao padrão. */
 const v=(k,def)=>o[k]===undefined?def:o[k];
 const parts=["box-sizing:border-box"];
 const w=v("width",d.w); if(w!==""&&w!==null)parts.push(`width:${w}%`);
 if(kind==="col"&&w!==""&&w!==null)parts.push(`flex:0 1 ${w}%`);
 if(kind==="col"&&+o.minWidth>0)parts.push(`min-width:${o.minWidth}px`);
 const mw=v("maxWidth",d.maxW);
 if(mw===""||mw===null)parts.push("max-width:none");
 else if(+mw>0)parts.push(`max-width:${mw}px`);
 const mh=v("minHeight",d.minH); if(+mh>0)parts.push(`min-height:${mh}px`);
 const mg=v("margin",d.margin);
 if(kind==="section"||kind==="row"){
  const full=+w>=100&&(mw===""||mw===null);
  parts.push(`margin:${mg||0}px ${full?"0":"auto"}`)}
 else if(+mg)parts.push(`margin:${mg}px`);
 const pd=kind==="section"?(o.padding!==undefined?o.padding:(o.padY??32)):v("padding",d.padding);
 if(pd!==null&&pd!==undefined)parts.push(kind==="section"?`padding:${pd}px 0`:`padding:${pd}px`);
 if(+o.borderWidth>0)parts.push(`border:${o.borderWidth}px solid ${esc(o.borderColor||"#d8dee8")}`);
 if(+o.borderRadius>0)parts.push(`border-radius:${o.borderRadius}px`);
 if(o.bg&&kind!=="section"&&o.type!=="button")parts.push(`background:${esc(o.bg)}`);
 if(o.align&&(kind==="row"||kind==="col"))parts.push(`text-align:${o.align}`);
 return parts.join(";")}
function styleFields(o,kind){
 const d=BOX_DEFAULTS[kind]||{};
 /* projeto salvo antigo pode não ter os campos (undefined): o painel mostra
    sempre o valor efetivo que está valendo, nunca um vazio escondendo padrão */
 const eff=(k,def)=>o[k]===undefined?def:(o[k]===null?(k==="width"||k==="maxWidth"?"":def):o[k]);
 /* campo numérico com o padrão legível ao lado do rótulo e botão de restaurar
    sempre visível ao lado (desabilitado quando já está no padrão), para ser
    descobrível mesmo em projeto antigo com campos indefinidos */
 const num=(id,label,val,min,max,def,defLabel)=>{
  const norm=v=>v===""||v===undefined||v===null?"":String(+v);
  const differs=norm(val)!==norm(def)&&!(norm(val)==="0"&&norm(def)==="")&&!(norm(val)===""&&norm(def)==="0");
  const ph=(id==="sMaxWidth"&&val==="")?"sem limite":def===""?(id==="sMaxWidth"?"sem limite":"automática"):"padrão: "+def;
  return `<label class="field"><span class="field-label">${label} <small>padrão: ${defLabel??(def===""?"sem limite":def)}</small></span>`
   +`<span class="num-row"><input type="number" id="${id}" value="${val??""}" min="${min}" max="${max}" placeholder="${ph}">`
   +`<button type="button" class="restore-btn" data-restore="${id}" data-default="${def}"`
   +` title="Restaurar padrão (${defLabel??(def===""?"sem limite":def)})" aria-label="Restaurar padrão de ${label}" ${differs?"":"disabled"}>↺</button></span></label>`};
 const maxW=eff("maxWidth",d.maxW);
 const padDef=kind==="section"?(o.padYDefault??o.padY??32):d.padding;
 const parentPad=kind==="row"?(findRow(o.id).section?.padY??10):null;
 const hint=kind==="row"
  ?`A seção azul é largura total; a linha verde é o contêiner interno (padrão: 92% até 1100px). “100% sem limite” encosta nas duas bordas da seção. A faixa azul acima e abaixo é o padding vertical da seção azul (${parentPad}px): selecione a seção azul para ajustar.`
  :"Apague o valor ou use Sem limite para a largura acompanhar o contêiner, respeitando a Largura (%).";
 return `<h3 class="panel-sub">Tamanho e espaçamento</h3>`
 +num("sWidth","Largura (%)",eff("width",d.w),10,100,d.w,d.w===""?"automática":d.w)
 +num("sMaxWidth","Largura máxima (px)",maxW,0,9999,d.maxW)
 +`<div class="field-hint"><span>${hint}</span><span class="field-hint-actions">`
 +(kind==="row"?`<button id="sFullWidth" type="button">100% sem limite</button>`:"")
 +`<button id="sMaxWidthNone" type="button" ${maxW===""?"disabled":""}>${maxW===""?"Sem limite ✓":"Sem limite"}</button></span></div>`
 +num("sMinHeight","Altura mínima (px)",eff("minHeight",d.minH),0,1200,d.minH)
 +num("sMargin","Margem (px)",eff("margin",d.margin),0,240,d.margin)
 +num("sPadding",kind==="section"?"Padding vertical (px)":"Padding (px)",kind==="section"?((o.padding===""||o.padding==null)?(o.padY??32):o.padding):eff("padding",d.padding),0,240,padDef)
 +`<h3 class="panel-sub">Borda e fundo</h3>`
 +num("sBorderWidth","Largura da borda (px)",(o.borderWidth===""||o.borderWidth==null)?0:o.borderWidth,0,24,0)
 +field("Cor da borda",`<input type="color" id="sBorderColor" value="${esc(o.borderColor||"#d8dee8")}">`)
 +num("sBorderRadius","Raio dos cantos (px)",(o.borderRadius===""||o.borderRadius==null)?0:o.borderRadius,0,120,0)
 +(kind==="section"?"":field("Cor de fundo (opcional)",`<input type="color" id="sBg" value="${esc(o.bg||"#ffffff")}">`)
   +`<button id="sBgClear" type="button">Sem fundo</button>`)
 +(kind==="row"?field("Alinhamento vertical das colunas",
   `<select id="sAlignItems">${["stretch","center","flex-start","flex-end"].map(a=>`<option ${(o.alignItems||"stretch")===a?"selected":""}>${a}</option>`).join("")}</select>`):"")
 +((kind==="row"||kind==="col")?field("Alinhamento do conteúdo",
   `<select id="sAlign">${["left","center","right"].map(a=>`<option ${(o.align||"left")===a?"selected":""}>${a}</option>`).join("")}</select>`):"")}
function bindStyleFields(o,kind){
 /* aplica ao digitar, sem re-renderizar o painel (senão o foco se perde):
    atualiza o estilo do elemento no canvas e o autosave; o render completo
    acontece ao sair do campo. Snapshot uma vez por foco, para o Desfazer. */
 const numOrEmpty=v=>v===""?"":+v;
 const setters={
  sWidth:v=>o.width=numOrEmpty(v),sMaxWidth:v=>o.maxWidth=numOrEmpty(v),
  sMinHeight:v=>o.minHeight=numOrEmpty(v),sMargin:v=>o.margin=numOrEmpty(v),
  sPadding:v=>{if(kind==="section"&&o.padYDefault===undefined)o.padYDefault=o.padY??32;
   o.padding=numOrEmpty(v);if(kind==="section"&&v!=="")o.padY=+v},
  sBorderWidth:v=>o.borderWidth=numOrEmpty(v),sBorderRadius:v=>o.borderRadius=numOrEmpty(v),
  sBorderColor:v=>o.borderColor=v,sBg:v=>o.bg=v,sAlign:v=>o.align=v,sAlignItems:v=>o.alignItems=v};
 const norm=v=>v===""||v===undefined||v===null?"":String(+v);
 const refreshRestore=(id,val)=>{
  const btn=document.querySelector(`[data-restore="${id}"]`);if(!btn)return;
  const def=btn.dataset.default;
  btn.disabled=norm(val)===norm(def)||(norm(val)==="0"&&norm(def)==="")||(norm(val)===""&&norm(def)==="0");
  if(id==="sMaxWidth"){const none=$("#sMaxWidthNone");
   if(none){none.disabled=val==="";none.textContent=val===""?"Sem limite ✓":"Sem limite"}}};
 const on=(id,fn)=>{const el=$("#"+id);if(!el)return;let snapped=false;
  el.addEventListener("focus",()=>snapped=false);
  el.addEventListener("input",e=>{if(!snapped){snapshot();snapped=true}
   fn(e.target.value);refreshRestore(id,e.target.value);
   const target=selected&&document.querySelector(`[data-kind="${kind}"][data-id="${selected.id}"]`);
   if(target)target.style.cssText=(kind==="section"?`background:${esc(o.bg)};`:"")+boxStyle(o,kind);
   save()});
  el.addEventListener("change",e=>{if(!snapped)snapshot();fn(e.target.value);render()})};
 Object.entries(setters).forEach(([id,fn])=>on(id,fn));
 /* restaurar padrão só daquele campo, com Desfazer */
 document.querySelectorAll("[data-restore]").forEach(btn=>{
  btn.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();
   const id=btn.dataset.restore,def=btn.dataset.default;
   snapshot();setters[id](def);
   if(id==="sPadding"&&kind==="section")o.padY=+def;
   render()})});
 const clear=$("#sBgClear");if(clear)clear.onclick=()=>{snapshot();o.bg="";render()};
 const none=$("#sMaxWidthNone");if(none)none.onclick=()=>{snapshot();o.maxWidth="";render()};
 const full=$("#sFullWidth");if(full)full.onclick=()=>{snapshot();o.width=100;o.maxWidth="";render()}}
/* ---------- render do canvas ---------- */
function bar(kind,id,label,color){
 return `<div class="bar ${color}" data-bar="${kind}:${id}">
  <button data-act="up" title="Mover para cima">↑</button>
  <button data-act="down" title="Mover para baixo">↓</button>
  <button data-act="settings" title="Ajustes de ${label}">⚙</button>
  <button data-act="code" title="Ver no código">&lt;/&gt;</button>
  <button data-act="dup" title="Duplicar">⧉</button>
  <button data-act="del" title="Apagar ${label}">✕</button></div>`}
function moduleHTML(m,editing,forExport){
 const st=`font-size:${m.fontSize||16}px;font-weight:${m.fontWeight||400};color:${esc(m.color||"#17202b")};text-align:${m.align||"left"}`;
 const ed=editing?'contenteditable="true" spellcheck="false"':"";
 switch(m.type){
  case "title":return `<h2 ${ed} data-text style="${st};margin:.2em 0">${esc(m.text)}</h2>`;
  case "text":return `<p ${ed} data-text style="${st};line-height:1.55">${esc(m.text)}</p>`;
  case "logo":{
   const src=forExport?exportSrc(m):(m.src||"");
   const h=m.logoHeight||34,w=m.logoWidth?`width:${m.logoWidth}px;`:"";
   const inner=src
     ?`<img class="logo-module" src="${esc(src)}" alt="${esc(m.alt||m.text||"Logo")}" style="height:${h}px;${w}">`
     :`<span class="logo-text" style="font-size:${m.fontSize||18}px;font-weight:${m.fontWeight||600};color:${esc(m.color||"#ffffff")}">${esc(m.text||"Minha marca")}</span>`;
   const justify=m.align==="center"?"center":m.align==="right"?"flex-end":"flex-start";
   return `<div class="logo-wrap" ${editing?'data-logo title="Clique para enviar ou trocar a logo"':""} style="display:flex;align-items:center;justify-content:${justify};text-align:${m.align||"left"}">${inner}</div>`}
  case "image":return `<img class="img-module" src="${esc(forExport?exportSrc(m):(m.src||"https://placehold.co/800x450/e8eef6/034694?text=Imagem"))}" alt="${esc(m.alt||"")}">`;
  case "button":return `<div style="text-align:${m.align||"left"}"><a class="btn-module" href="${esc(normalizeHref(m.href||"#"))}" style="font-size:${m.fontSize||16}px;font-weight:${m.fontWeight||700};background:${esc(m.bg||"#034694")};color:${esc(m.color&&m.color!=="#17202b"?m.color:"#ffffff")};border-radius:${m.radius??8}px;padding:${m.padY??11}px ${m.padX??20}px">${esc(m.text||"Botão")}</a></div>`;
  case "menu":return `<nav class="menu-module" style="gap:${m.gap||24}px;justify-content:${m.align==="left"?"flex-start":m.align==="center"?"center":"flex-end"}">${(m.items||[]).map(i=>
    `<a href="${esc(normalizeHref(i.href))}" style="font-size:${m.fontSize||16}px;font-weight:${m.fontWeight||500};color:${esc(m.color||"#17202b")}">${esc(i.label)}</a>`).join("")}</nav>`;
  case "accordion":return (m.items||[]).map((i,idx)=>`<div class="accordion-item">
    <button type="button" data-acc="${idx}">${esc(i.title)}</button>
    <div class="accordion-body" ${idx?"hidden":""}>${esc(i.body)}</div></div>`).join("");
  case "separator":return `<hr class="separator">`;
  default:return `<p style="${st}">${esc(m.text)}</p>`}}
function render(){
 closeSectionMenu();
 const sel=$("#fileSelect");sel.innerHTML=Object.keys(project.files).map(f=>
  `<option ${f===project.current?"selected":""}>${esc(f)}</option>`).join("");
 const secs=file().sections;
 $("#canvas").innerHTML=(secs.length?secs.map(s=>`
  <section class="ed-section ${selected?.id===s.id?"selected":""}" data-kind="section" data-id="${s.id}"
    style="background:${esc(s.bg)};${boxStyle(s,"section")}">
   ${bar("section",s.id,"seção","blue")}
   ${s.rows.length?s.rows.map(r=>`
    <div class="ed-row ${selected?.id===r.id?"selected":""}" data-kind="row" data-id="${r.id}" style="${boxStyle(r,"row")}">
     ${bar("row",r.id,"linha","green")}
     <div class="ed-cols" style="align-items:${esc(r.alignItems||"stretch")}">${r.cols.map(c=>`
      <div class="ed-col ${c.modules.length?"has-modules":"empty"} ${selected?.id===c.id?"selected":""}" data-kind="col" data-id="${c.id}" style="${boxStyle(c,"col")}">
       ${c.modules.map(m=>`<div class="ed-module ${selected?.id===m.id?"selected":""}" data-kind="module" data-type="${m.type}" data-id="${m.id}" style="${boxStyle(m,"module")}">
         ${bar("module",m.id,"módulo","dark")}${moduleHTML(m,true)}</div>`).join("")}
       ${c.modules.length
         ?`<div class="add-module add-module-mini" data-add-module="${c.id}" role="button" tabindex="0" title="Adicionar outro módulo nesta coluna">+ módulo</div>`
         :`<div class="add-module" data-add-module="${c.id}" role="button" tabindex="0">+ Adicionar módulo</div>`}
      </div>`).join("")}</div>
    </div>`).join("")
   :`<div class="add-inside" data-add-row="${s.id}">+ Adicionar linha<br><small>escolher as colunas</small></div>`}
  </section>`).join("")
  :`<div class="blank" id="blankAdd" role="button" tabindex="0" aria-label="Criar a primeira seção" aria-haspopup="menu" aria-expanded="false"><div class="plus">+</div><strong>Criar a primeira seção</strong></div>`)
  +(secs.length
   ?`<div class="add-row"><button class="add-section" id="addSectionBtn" type="button" aria-haspopup="menu" aria-expanded="false">+ Seção</button></div>`
   :"");
 bindCanvas();renderPanel();renderOutline();save();updateHistoryButtons();
}
function bindCanvas(){
 const addBtn=$("#addSectionBtn");
 if(addBtn)addBtn.onclick=e=>{e.stopPropagation();openSectionMenu(addBtn)};
 const blank=$("#blankAdd");if(blank){blank.onclick=e=>{e.stopPropagation();openSectionMenu(blank)};
  blank.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openSectionMenu(blank)}}}
 document.querySelectorAll("[data-add-row]").forEach(el=>el.onclick=e=>{e.stopPropagation();
   panelMode={kind:"addRow",sectionId:el.dataset.addRow};renderPanel()});
 document.querySelectorAll("[data-add-module]").forEach(el=>{
   const open=e=>{e.stopPropagation();panelMode={kind:"addModule",colId:el.dataset.addModule};renderPanel()};
   el.onclick=open;
   el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(e)}}});
 document.querySelectorAll("[data-kind]").forEach(el=>el.addEventListener("click",e=>{
   if(e.target.closest(".bar")||e.target.closest("[data-add-module]")||e.target.closest("[data-add-row]"))return;
   e.stopPropagation();
   if(e.target.closest("[data-text]")){
     /* editar no lugar: seleciona sem re-renderizar, para não perder o foco/cursor */
     const modEl=e.target.closest("[data-kind=module]");
     selected={kind:"module",id:modEl.dataset.id};panelMode={kind:"settings"};
     document.querySelectorAll(".selected").forEach(x=>x.classList.remove("selected"));
     modEl.classList.add("selected");renderPanel();renderOutline();return}
   selected={kind:el.dataset.kind,id:el.dataset.id};panelMode={kind:"settings"};render()}));
 document.querySelectorAll("[data-bar]").forEach(b=>b.addEventListener("click",e=>{
   const act=e.target.dataset.act;if(!act)return;e.stopPropagation();
   const[kind,id]=b.dataset.bar.split(":");barAction(kind,id,act)}));
 document.querySelectorAll("[data-text]").forEach(el=>{
   el.title="Clique para editar o texto";
   el.addEventListener("focus",()=>{el._before=el.textContent;el._undo=JSON.stringify(project)});
   el.addEventListener("input",()=>{const id=el.closest("[data-kind=module]").dataset.id;
     const{module}=findModule(id);if(!module)return;module.text=el.textContent;
     const f=$("#fText");if(f&&selected?.id===id)f.value=el.textContent;save()});
   el.addEventListener("keydown",e=>{if(e.key==="Enter"&&el.tagName!=="P"){e.preventDefault();el.blur()}});
   el.addEventListener("blur",()=>{const id=el.closest("[data-kind=module]").dataset.id;
     const{module}=findModule(id);if(!module)return;
     if(el._before!==undefined&&el._before!==el.textContent){
       undoStack.push(el._undo||JSON.stringify(project));redoStack=[];updateHistoryButtons();}
     module.text=el.textContent.trim();el.textContent=module.text;save();renderOutline()})});
 document.querySelectorAll("#canvas a").forEach(a=>a.addEventListener("click",e=>e.preventDefault()));
 document.querySelectorAll("#canvas [data-acc]").forEach(b=>b.onclick=()=>{
   const body=b.nextElementSibling;body.hidden=!body.hidden});
}
function addSection(){snapshot();const s={id:uid(),name:"Seção "+(file().sections.length+1),bg:"#ffffff",padY:40,rows:[]};
 file().sections.push(s);selected={kind:"section",id:s.id};panelMode={kind:"addRow",sectionId:s.id};render();
 toast("Seção azul criada. Agora escolha as colunas da linha verde.")}
function addPreset(kind){snapshot();
 const s=kind==="header"?headerSection():footerSection();
 if(kind==="header")file().sections.unshift(s);else file().sections.push(s);
 selected={kind:"section",id:s.id};panelMode={kind:"settings"};render();
 toast(kind==="header"?"Cabeçalho criado. Clique em Minha marca para enviar sua logo."
                     :"Rodapé criado. Clique nos textos para editar.")}
function clone(o){const c=JSON.parse(JSON.stringify(o));
 (function re(x){if(x&&typeof x==="object"){if(x.id)x.id=uid();Object.values(x).forEach(re)}})(c);return c}
function barAction(kind,id,act){
 if(act==="settings"){selected={kind,id};panelMode={kind:"settings"};render();return}
 if(act==="code"){selected={kind,id};openCode(kind,id);return}
 snapshot();
 const list=kind==="section"?file().sections:kind==="row"?findRow(id).section.rows:findColOfModule(id);
 const i=list.findIndex(x=>x.id===id);if(i<0)return;
 if(act==="del"){list.splice(i,1);selected=null;panelMode={kind:"help"};render();
   toast("Apagado com um X.",true);return}
 if(act==="dup"){list.splice(i+1,0,clone(list[i]))}
 if(act==="up"&&i>0)[list[i-1],list[i]]=[list[i],list[i-1]];
 if(act==="down"&&i<list.length-1)[list[i+1],list[i]]=[list[i],list[i+1]];
 render();
}
function findColOfModule(id){return findModule(id).col.modules}

/* ---------- painel ---------- */
const LAYOUTS=[["1 coluna",1],["2 colunas",2],["3 colunas",3],["4 colunas",4],
 ["Maior à esquerda",2],["Maior à direita",2]];
const MODULES=[["title","Título"],["text","Texto"],["image","Imagem"],["button","Botão"],
 ["logo","Logo"],["menu","Menu"],["accordion","Sanfona"],["separator","Separador"]];
function renderPanel(){
 const p=$("#panelContent");
 const showPanel=panelMode.kind!=="help";
 document.querySelector("#workspace").classList.toggle("no-panel",!showPanel);
 if(!showPanel){p.innerHTML="";return}
 if(panelMode.kind==="addRow"){p.innerHTML=`<h2>Linha verde</h2>
  <p>Escolha a separação de colunas dentro da seção azul.</p>
  <div class="choice-grid">${LAYOUTS.map(([label,n],i)=>
   `<button class="choice" data-layout="${i}">${"▦".repeat(n)}<small>${label}</small></button>`).join("")}</div>`;
  p.querySelectorAll("[data-layout]").forEach(b=>b.onclick=()=>{
   snapshot();const[label,n]=LAYOUTS[+b.dataset.layout];
   const row={id:uid(),cols:Array.from({length:n},()=>({id:uid(),modules:[]}))};
   findSection(panelMode.sectionId).rows.push(row);
   selected={kind:"col",id:row.cols[0].id};panelMode={kind:"addModule",colId:row.cols[0].id};render()});return}
 if(panelMode.kind==="addModule"){p.innerHTML=`<h2>Módulo preto</h2>
  <p>Ferramentas finais, dentro da coluna escolhida.</p>
  <div class="choice-grid">${MODULES.map(([type,label])=>
   `<button class="choice" data-module="${type}">${label}</button>`).join("")}</div>`;
  p.querySelectorAll("[data-module]").forEach(b=>b.onclick=()=>{
   snapshot();const type=b.dataset.module;
   const defaults={title:{text:"Novo título",fontSize:32},text:{text:"Novo texto. Clique para editar."},
    button:{text:"Botão",href:"#",color:"#ffffff",fontWeight:700},image:{src:"",alt:"Imagem"},
    logo:{text:"Minha marca",src:"",alt:"Minha marca",logoHeight:34,logoWidth:0,fontSize:18,fontWeight:600},menu:{items:[{label:"Início",href:"index.html"},{label:"Serviços",href:"servicos.html"}],gap:24},
    accordion:{items:[{title:"Pergunta",body:"Resposta."}]},separator:{}};
   const m=mod(type,defaults[type]);findCol(panelMode.colId).col.modules.push(m);
   selected={kind:"module",id:m.id};panelMode={kind:"settings"};render()});return}
 if(panelMode.kind==="settings"&&selected){renderSettings(p);enhanceColorFields(p);return}
 p.innerHTML="";
}
function field(label,input){return `<label class="field">${label}${input}</label>`}
function enhanceColorFields(p){
 p.querySelectorAll('input[type="color"]').forEach(input=>{
  const wrap=document.createElement("span");wrap.className="color-field";
  input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
  const hex=document.createElement("span");hex.className="color-hex";
  hex.textContent=(input.value||"").toUpperCase();wrap.appendChild(hex);
  input.addEventListener("input",()=>hex.textContent=input.value.toUpperCase());
  input.addEventListener("change",()=>hex.textContent=input.value.toUpperCase())})}
function renderSettings(p){
 const{kind,id}=selected;
 if(kind==="section"){const s=findSection(id);if(!s)return;
  p.innerHTML=`<h2>Seção azul</h2>
   ${field("Nome da seção",`<input id="fName" value="${esc(sectionName(s,file().sections.indexOf(s)))}" placeholder="Ex.: Cabeçalho">`)}
   ${field("Cor de fundo",`<input type="color" id="fBg" value="${esc(s.bg)}">`)}
   ${styleFields(s,"section")}
   <div class="panel-actions"><button id="fAddRow" type="button">+ Adicionar linha verde</button>
   <button id="fCode" type="button">&lt;/&gt; Ver no código</button></div>`;
  $("#fName").onchange=e=>{snapshot();s.name=e.target.value.trim()||s.name;render()};
  $("#fCode").onclick=()=>openCode("section",id);
  $("#fBg").oninput=e=>{s.bg=e.target.value;render()};
  bindStyleFields(s,"section");
  $("#fAddRow").onclick=()=>{panelMode={kind:"addRow",sectionId:id};renderPanel()};return}
 if(kind==="row"||kind==="col"){
  const obj=kind==="row"?findRow(id).row:findCol(id).col;if(!obj)return;
  p.innerHTML=`<h2>${kind==="row"?"Linha verde":"Coluna"}</h2>
   <p>${kind==="row"?"A linha define a área interna e as colunas.":"Use o + dentro da coluna para adicionar a ferramenta preta."}</p>
   ${styleFields(obj,kind)}
   <div class="panel-actions"><button id="fCode" type="button">&lt;/&gt; Ver no código</button></div>`;
  bindStyleFields(obj,kind);
  $("#fCode").onclick=()=>openCode(kind,id);return}
 const{module:m}=findModule(id);if(!m)return;
 let extra="";
 if(m.type==="image")extra=field("URL da imagem",`<input id="fSrc" value="${esc(m.src||"")}" placeholder="https://…">`)
   +field("Texto alternativo",`<input id="fAlt" value="${esc(m.alt||"")}">`);
 if(m.type==="logo")extra=`<h3 class="panel-sub">Logo</h3>
   <p>${m.src?"Logo atual aplicada. Envie outra para trocar.":"Ainda é texto. Envie a imagem da sua logo ou cole a URL dela."}</p>
   <div class="panel-actions">
     <button id="fLogoUpload" type="button" class="primary">${m.src?"Trocar logo":"Enviar logo"}</button>
     ${m.src?`<button id="fLogoRemove" type="button">Remover e voltar ao texto</button>`:""}
   </div>
   <input type="file" id="fLogoFile" accept="image/*" hidden>
   ${field("Ou cole a URL da logo",`<input id="fLogoUrl" value="${esc(m.src&&!m.src.startsWith("data:")?m.src:"")}" placeholder="https://…/logo.png">`)}
   <div class="panel-actions"><button id="fLogoUrlApply" type="button">Usar esta URL</button></div>
   ${field("Texto da marca (sem logo)",`<input id="fText" value="${esc(m.text||"")}">`)}
   ${field("Texto alternativo da logo",`<input id="fAlt" value="${esc(m.alt||"")}">`)}
   ${field("Altura da logo (px)",`<input type="number" id="fLogoHeight" value="${m.logoHeight||34}" min="14" max="160">`)}
   ${field("Largura da logo (px, 0 = automática)",`<input type="number" id="fLogoWidth" value="${m.logoWidth||0}" min="0" max="480">`)}`;
 if(m.type==="button")extra=field("Destino do link",`<input id="fHref" value="${esc(m.href||"#")}" placeholder="#secao ou servicos.html">`)
   +field("Raio dos cantos do botão (px)",`<input type="number" id="fBtnRadius" value="${m.radius??8}" min="0" max="999">`)
   +`<p>A cor de fundo do botão fica em “Cor de fundo”, em Borda e fundo, aqui embaixo.</p>`;
 if(m.type==="menu")extra=field("Espaço entre menus (px)",`<input type="number" id="fGap" value="${m.gap||24}" min="0" max="80">`)
   +field("Itens (rótulo | destino, um por linha)",`<textarea id="fItems" rows="5">${esc((m.items||[]).map(i=>i.label+" | "+i.href).join("\n"))}</textarea>`);
 if(m.type==="accordion")extra=field("Itens (título | texto, um por linha)",`<textarea id="fAcc" rows="5">${esc((m.items||[]).map(i=>i.title+" | "+i.body).join("\n"))}</textarea>`);
 p.innerHTML=`<h2>Módulo: ${esc(m.type)}</h2>
  ${["title","text","button"].includes(m.type)?field("Texto",`<input id="fText" value="${esc(m.text||"")}">`):""}
  ${field("Tamanho da fonte (px)",`<input type="number" id="fFont" value="${m.fontSize||16}" min="10" max="96">`)}
  ${field("Peso da fonte (font-weight)",`<select id="fWeight">${[400,500,600,700,800].map(w=>`<option ${(+m.fontWeight||400)===w?"selected":""}>${w}</option>`).join("")}</select>`)}
  ${field("Cor do texto",`<input type="color" id="fColor" value="${esc(m.color||"#17202b")}">`)}
  ${field("Alinhamento",`<select id="fAlign">${["left","center","right"].map(a=>
    `<option ${m.align===a?"selected":""}>${a}</option>`).join("")}</select>`)}
  ${extra}
  ${styleFields(m,"module")}
  <div class="panel-actions"><button id="fCode" type="button">&lt;/&gt; Ver no código</button></div>`;
 $("#fCode").onclick=()=>openCode("module",id);bindStyleFields(m,"module");
 const on=(sel,fn)=>{const el=$(sel);if(el)el.onchange=e=>{snapshot();fn(e.target.value);render()}};
 on("#fText",v=>m.text=v);on("#fFont",v=>m.fontSize=+v||16);on("#fColor",v=>m.color=v);
 on("#fWeight",v=>m.fontWeight=+v||400);on("#fBtnRadius",v=>m.radius=Math.max(0,+v||0));
 on("#fAlign",v=>m.align=v);on("#fSrc",v=>m.src=v);on("#fAlt",v=>m.alt=v);
 on("#fHref",v=>m.href=normalizeHref(v));on("#fGap",v=>m.gap=+v||0);
 on("#fItems",v=>m.items=v.split("\n").filter(Boolean).map(l=>{const[a,b]=l.split("|");
   return{label:(a||"").trim(),href:normalizeHref((b||"#").trim())}}));
 on("#fAcc",v=>m.items=v.split("\n").filter(Boolean).map(l=>{const[a,b]=l.split("|");
   return{title:(a||"").trim(),body:(b||"").trim()}}));
 on("#fLogoHeight",v=>m.logoHeight=Math.max(14,+v||34));
 on("#fLogoWidth",v=>m.logoWidth=Math.max(0,+v||0));
 const up=$("#fLogoUpload"),fileInput=$("#fLogoFile");
 if(up&&fileInput){up.onclick=()=>fileInput.click();
  fileInput.onchange=()=>{const f=fileInput.files&&fileInput.files[0];if(!f)return;
   processLogoFile(f,(dataUrl,note)=>{snapshot();m.src=dataUrl;m.alt=m.alt||m.text||"Logo";render();
    toast(note||"Logo aplicada e salva neste navegador.")},
   msg=>toast(msg))}}
 const rm=$("#fLogoRemove");
 if(rm)rm.onclick=()=>{snapshot();m.src="";render();toast("Logo removida. Voltou o texto da marca.")};
 const urlApply=$("#fLogoUrlApply");
 if(urlApply)urlApply.onclick=()=>{const v=$("#fLogoUrl").value.trim();
  if(!v){toast("Cole a URL da logo primeiro.");return}
  snapshot();m.src=normalizeHref(v);render();toast("Logo aplicada pela URL.")};
}

/* ---------- logo enviada: reduz para caber no salvamento local ---------- */
function processLogoFile(file,done,fail){
 if(!file.type||!file.type.startsWith("image/")){fail("Esse arquivo não é uma imagem.");return}
 const reader=new FileReader();
 reader.onerror=()=>fail("Não consegui ler essa imagem.");
 reader.onload=()=>{
  const original=String(reader.result||"");
  const KB=1024;
  /* SVG e imagem já leve entram como estão */
  if(file.type==="image/svg+xml"||original.length<260*KB){done(original);return}
  const img=new Image();
  img.onerror=()=>{ /* sem decodificar aqui: usa o original se couber */
    if(original.length<1400*KB)done(original,"Logo aplicada. Ela é grande, se o salvamento falhar troque por uma menor.");
    else fail("Essa logo é grande demais para o salvamento local. Exporte uma versão menor, de preferência PNG com até 600px de largura.")};
  img.onload=()=>{
   try{
    const maxW=600,scale=Math.min(1,maxW/(img.naturalWidth||maxW));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round((img.naturalWidth||maxW)*scale));
    canvas.height=Math.max(1,Math.round((img.naturalHeight||canvas.width)*scale));
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    let out=canvas.toDataURL("image/png");
    if(out.length>700*KB)out=canvas.toDataURL("image/webp",0.85);
    if(out.length>900*KB&&original.length<out.length)out=original;
    done(out,"Logo reduzida para caber no salvamento local e aplicada.");
   }catch{img.onerror()}};
  img.src=original;
 };
 reader.readAsDataURL(file);
}

/* ---------- arquivos do projeto ---------- */
$("#fileSelect").onchange=e=>{project.current=e.target.value;selected=null;panelMode={kind:"help"};render()};
$("#newFileBtn").onclick=()=>{const name=prompt("Nome do arquivo HTML novo:", "sobre.html");if(!name)return;
 const clean=name.trim().toLowerCase().replace(/\s+/g,"-");
 const final=clean.endsWith(".html")?clean:clean+".html";
 if(project.files[final]){toast("Esse arquivo já existe.");return}
 snapshot();project.files[final]={title:final.replace(".html",""),sections:[headerSection(),footerSection()]};
 project.current=final;render();toast("Arquivo "+final+" criado com cabeçalho e rodapé.")};

$("#deleteFileBtn").onclick=()=>{
 const names=Object.keys(project.files);
 if(names.length<=1){toast("Não dá para excluir o único arquivo do projeto.");return}
 if(project.current==="index.html"){toast("O index.html é a página inicial e não pode ser excluído, para não quebrar a navegação.");return}
 if(!confirm("Excluir o arquivo "+project.current+"? Dá para desfazer logo depois."))return;
 snapshot();const gone=project.current;delete project.files[gone];
 project.current=project.files["index.html"]?"index.html":Object.keys(project.files)[0];
 selected=null;panelMode={kind:"help"};render();toast("Arquivo "+gone+" excluído.",true)};
$("#renameFileBtn").onclick=()=>{
 if(project.current==="index.html"){toast("O index.html mantém esse nome, é a página inicial do site.");return}
 const name=prompt("Novo nome do arquivo:",project.current);if(!name)return;
 const clean=name.trim().toLowerCase().replace(/\s+/g,"-");
 const final=clean.endsWith(".html")?clean:clean+".html";
 if(final===project.current)return;
 if(project.files[final]){toast("Esse arquivo já existe.");return}
 snapshot();const old=project.current;
 project.files[final]=project.files[old];delete project.files[old];project.current=final;
 Object.values(project.files).forEach(f=>f.sections.forEach(s=>s.rows.forEach(r=>r.cols.forEach(c=>
  c.modules.forEach(m=>{if(m.href===old)m.href=final;
   (m.items||[]).forEach(i=>{if(i.href===old)i.href=final})}))))) ;
 render();toast("Arquivo renomeado para "+final+", links atualizados.")};

/* ---------- outline ---------- */
const MODULE_LABEL={title:"Título",text:"Texto",image:"Imagem",logo:"Logo",button:"Botão",menu:"Menu",accordion:"Sanfona",separator:"Separador"};
function outlineItem(kind,id,color,label,sub){
 return `<button type="button" class="outline-item ${selected?.id===id?"selected":""}" data-outline="${kind}:${id}">
  <span class="outline-dot" style="background:${color}"></span><span>${esc(label)}${sub?` <small>${esc(sub)}</small>`:""}</span></button>`}
function renderOutline(){
 const tree=$("#outlineTree");if(!tree)return;
 tree.innerHTML=`<p style="color:#5a6b7d;font-size:13px;margin:0 0 8px">${esc(project.current)} — arquitetura do projeto</p>`+
  file().sections.map((s,si)=>outlineItem("section",s.id,"#034694","Seção: "+sectionName(s,si))+
   `<div class="outline-children">`+s.rows.map((r,ri)=>
    outlineItem("row",r.id,"#2e9e5b","Linha "+(ri+1),r.cols.length+(r.cols.length===1?" coluna":" colunas"))+
    `<div class="outline-children">`+r.cols.map((c,ci)=>
     outlineItem("col",c.id,"#8fd0a8","Coluna "+(ci+1))+
     `<div class="outline-children">`+c.modules.map(m=>
      outlineItem("module",m.id,"#2b2f36",MODULE_LABEL[m.type]||m.type,(m.text||"").slice(0,28))).join("")+"</div>"
    ).join("")+"</div>").join("")+"</div>").join("");
 tree.querySelectorAll("[data-outline]").forEach(b=>b.onclick=()=>{
  const[kind,id]=b.dataset.outline.split(":");
  selected={kind,id};panelMode={kind:"settings"};render();
  const el=document.querySelector(`[data-kind="${kind}"][data-id="${id}"]`);
  if(el)el.scrollIntoView({behavior:"smooth",block:"center"})});
}
$("#outlineBtn").onclick=()=>{renderOutline();$("#outline").hidden=false};
$("#closeOutlineBtn").onclick=()=>{$("#outline").hidden=true};

/* ---------- pré-visualizar ---------- */
function commentName(s){return String(s||"").replace(/--+/g,"-").replace(/[<>]/g,"").trim()}
function assetPath(m){
 const mime=(/^data:image\/([a-z0-9.+-]+);/i.exec(m.src||"")||[])[1]||"png";
 const ext=mime==="jpeg"?"jpg":mime==="svg+xml"?"svg":mime.replace(/[^a-z0-9]/gi,"")||"png";
 return "assets/"+(m.type==="logo"?"logo":"imagem")+"-"+m.id+"."+ext}
function exportSrc(m){return m.src&&m.src.startsWith("data:")?assetPath(m):(m.src||"")}
function dataUrlBytes(dataUrl){
 const comma=dataUrl.indexOf(",");const meta=dataUrl.slice(0,comma);const data=dataUrl.slice(comma+1);
 if(/;base64/i.test(meta)){const bin=atob(data);const bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return bytes}
 return new TextEncoder().encode(decodeURIComponent(data))}
function pageHTML(name,forExport){
 const f=project.files[name];const lines=[];const map={};
 const push=(id,line)=>{if(id)map[id]=lines.length+1;lines.push(line)};
 f.sections.forEach((s,si)=>{
  push(s.id,`<!-- Seção: ${commentName(sectionName(s,si))} -->`);
  lines.push(`<section style="background:${esc(s.bg)};${boxStyle(s,"section")}">`);
  s.rows.forEach((r,ri)=>{
   push(r.id,`  <!-- Linha ${ri+1}: ${r.cols.length} ${r.cols.length===1?"coluna":"colunas"} -->`);
   lines.push(`  <div style="${boxStyle(r,"row")};display:flex;gap:18px;flex-wrap:wrap;align-items:${esc(r.alignItems||"stretch")}">`);
   r.cols.forEach((c,ci)=>{
    push(c.id,`    <!-- Coluna ${ci+1} -->`);
    lines.push(`    <div style="flex:1;min-width:${c.minWidth||220}px;${boxStyle(c,"col")}">`);
    c.modules.forEach(m=>{
     push(m.id,`      <!-- Módulo: ${MODULE_LABEL[m.type]||m.type} -->`);
     const ms=boxStyle(m,"module");
     lines.push("      "+(ms?`<div style="${ms}">`:"")+moduleHTML(m,false,forExport).replace(/\n/g,"\n      ")+(ms?"</div>":""))});
    lines.push("    </div>")});
   lines.push("  </div>")});
  lines.push("</section>")});
 return{title:f.title,body:lines.join("\n"),map};
}
function exportedFile(name){
 const{title,body}=pageHTML(name,true);
 return `<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n${body}\n<script src="script.js"><\/script>\n</body>\n</html>\n`;
}
const EXPORT_HEADER_LINES=9;
/* ---------- código gerado editável ----------
   O modal mostra o HTML exportado do arquivo e deixa editar direto.
   Aplicar relê o HTML de volta para o modelo seção azul > linha verde >
   coluna > módulo preto, preservando ids pela posição. O que relê bem:
   textos, links, imagens/logo, menu, sanfona e os styles que o painel
   conhece (largura, largura máxima, margem, padding, borda, raio, fundo,
   fonte, cor, alinhamento). O que não relê: tags/classes/estilos fora
   desse vocabulário são simplificados — nesses casos o modal avisa antes
   e só aplica no segundo clique ("Aplicar mesmo assim"). */
let codeSession=null;
const CODE_VOID=new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
function validateHTML(code){
 const errors=[];const stack=[];
 if(!/<!doctype\s+html/i.test(code))errors.push("Falta o <!doctype html> no começo.");
 const re=/<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?[a-zA-Z][a-zA-Z0-9-]*((?:"[^"]*")|(?:'[^']*')|[^'">])*\/?>/g;
 let m,lastIndex=0;
 const lineAt=idx=>code.slice(0,idx).split("\n").length;
 while((m=re.exec(code))){
  const between=code.slice(lastIndex,m.index);
  if(/<[a-zA-Z/!]/.test(between))errors.push("Linha "+lineAt(lastIndex+between.search(/<[a-zA-Z/!]/))+": tag malformada ou comentário sem fechar.");
  lastIndex=re.lastIndex;
  const tag=m[0];
  if(tag.startsWith("<!--")||/^<!doctype/i.test(tag))continue;
  const name=/^<\/?([a-zA-Z][a-zA-Z0-9-]*)/.exec(tag)[1].toLowerCase();
  const closing=tag.startsWith("</");
  const selfClose=/\/>$/.test(tag)||CODE_VOID.has(name);
  if(closing){
   const top=stack[stack.length-1];
   if(!top)errors.push("Linha "+lineAt(m.index)+": fechamento </"+name+"> sem abertura correspondente.");
   else if(top.name!==name)errors.push("Linha "+lineAt(m.index)+": esperado </"+top.name+"> (aberto na linha "+top.line+"), encontrado </"+name+">.");
   else stack.pop();
  }else if(!selfClose){
   stack.push({name,line:lineAt(m.index)});
   if(name==="script"||name==="style"){
    const close=code.toLowerCase().indexOf("</"+name,re.lastIndex);
    if(close<0){errors.push("Linha "+lineAt(m.index)+": <"+name+"> sem fechamento.");break}
    re.lastIndex=close;
   }
  }
 }
 const tail=code.slice(lastIndex);
 if(/<[a-zA-Z/!]/.test(tail))errors.push("Tag malformada no fim do código.");
 stack.forEach(t=>errors.push("Linha "+t.line+": <"+t.name+"> aberto e nunca fechado."));
 ["html","head","body"].forEach(t=>{
  if(!new RegExp("<"+t+"[\\s>]","i").test(code))errors.push("Falta a tag <"+t+">.");
  if(!new RegExp("</"+t+">","i").test(code))errors.push("Falta o fechamento </"+t+">.")});
 return errors;
}
function styleMap(el){
 const out={};const raw=el&&el.getAttribute?el.getAttribute("style")||"":"";
 raw.split(";").forEach(part=>{const i=part.indexOf(":");
  if(i>0)out[part.slice(0,i).trim().toLowerCase()]=part.slice(i+1).trim()});
 return out;
}
const CODE_KNOWN_STYLE=new Set(["box-sizing","width","max-width","min-width","min-height","margin","padding","border","border-radius","background","background-color","text-align","display","flex","flex-wrap","gap","align-items","justify-content","font-size","font-weight","color","line-height","height","object-fit","letter-spacing","text-decoration"]);
function noteUnknownStyle(el,warnings){
 Object.keys(styleMap(el)).forEach(p=>{
  if(!CODE_KNOWN_STYLE.has(p))warnings.add("O style \""+p+"\" não é um ajuste que o editor conhece e será simplificado ao reler.")});
}
const pxNum=v=>{const n=parseFloat(v);return Number.isFinite(n)?n:null};
function applyBoxFromStyle(o,el,kind,warnings){
 if(!el)return;noteUnknownStyle(el,warnings);
 const st=styleMap(el);
 if(st.width&&st.width.endsWith("%"))o.width=pxNum(st.width);
 if(st["max-width"]!==undefined)o.maxWidth=st["max-width"]==="none"?"":pxNum(st["max-width"]);
 if(st["min-height"]!==undefined)o.minHeight=pxNum(st["min-height"])||0;
 if(st.margin!==undefined)o.margin=pxNum(st.margin)||0;
 if(st.padding!==undefined){
  const pad=pxNum(st.padding)||0;
  if(kind==="section"){o.padY=pad;o.padding=pad}else o.padding=pad;
 }
 if(st.border!==undefined){
  const bm=/([\d.]+)px\s+\w+\s+(.+)/.exec(st.border);
  if(bm){o.borderWidth=+bm[1];o.borderColor=bm[2].trim()}else if(st.border==="none"||st.border==="0")o.borderWidth=0;
 }
 if(st["border-radius"]!==undefined&&kind!=="button")o.borderRadius=pxNum(st["border-radius"])||0;
 if((kind==="row"||kind==="col")&&st["text-align"])o.align=st["text-align"];
}
function applyFontFromStyle(o,el){
 if(!el)return;const st=styleMap(el);
 if(st["font-size"])o.fontSize=pxNum(st["font-size"])||o.fontSize;
 if(st["font-weight"])o.fontWeight=parseInt(st["font-weight"],10)||o.fontWeight;
 if(st.color)o.color=st.color;
 if(st["text-align"])o.align=st["text-align"];
}
function alignFromJustify(v,fallback){
 return v==="center"?"center":v==="flex-end"||v==="end"||v==="right"?"right":v==="flex-start"||v==="start"||v==="left"?"left":fallback;
}
function parseModuleGroup(els,old,warnings){
 /* desembrulha a div de caixa do módulo, quando ela é só o embrulho */
 let boxEl=null,inner=els;
 if(els.length===1&&els[0].tagName==="DIV"&&!els[0].className
    &&els[0].children.length>=1
    &&[...els[0].children].every(ch=>ch.classList.contains("accordion-item"))){
  boxEl=els[0];inner=[...els[0].children];
 }else if(els.length===1&&els[0].tagName==="DIV"&&!els[0].className&&els[0].children.length===1
    &&!els[0].querySelector(":scope > a.btn-module")){
  boxEl=els[0];inner=[els[0].children[0]];
 }
 const el=inner[0];
 if(!el){warnings.add("Um módulo vazio foi ignorado ao reler.");return null}
 const finish=m=>{
  if(boxEl)applyBoxFromStyle(m,boxEl,"module",warnings);
  return m;
 };
 const base=(type,extra)=>Object.assign(
  old&&old.type===type?JSON.parse(JSON.stringify(old)):mod(type),{type},extra||{});
 if(el.classList.contains("logo-wrap")||(old&&old.type==="logo"&&(el.tagName==="IMG"||el.tagName==="SPAN"||el.tagName==="DIV"))){
  const wrap=el.classList.contains("logo-wrap")?el:boxEl;
  const img=el.tagName==="IMG"?el:el.querySelector("img");
  const span=el.querySelector?el.querySelector(".logo-text,span"):null;
  const m=base("logo");
  const st=styleMap(wrap);
  m.align=alignFromJustify(st["justify-content"],st["text-align"]||m.align||"left");
  if(img){
   const src=img.getAttribute("src")||"";
   m.src=(old&&old.src&&old.src.startsWith("data:")&&src.startsWith("assets/"))?old.src:src;
   m.alt=img.getAttribute("alt")||m.alt||"";
   const ist=styleMap(img);
   if(ist.height)m.logoHeight=pxNum(ist.height)||m.logoHeight;
   m.logoWidth=ist.width?pxNum(ist.width)||0:0;
   noteUnknownStyle(img,warnings);
  }else if(span){
   m.src="";m.text=span.textContent.trim();applyFontFromStyle(m,span);
  }
  if(wrap&&wrap!==boxEl)noteUnknownStyle(wrap,warnings);
  return finish(m);
 }
 if(el.tagName==="NAV"||el.classList.contains("menu-module")){
  const m=base("menu");const st=styleMap(el);
  m.gap=pxNum(st.gap)||m.gap||24;
  m.align=alignFromJustify(st["justify-content"],m.align||"right");
  m.items=[...el.querySelectorAll("a")].map(a=>({label:a.textContent.trim(),href:a.getAttribute("href")||"#"}));
  const first=el.querySelector("a");if(first)applyFontFromStyle(m,first);
  noteUnknownStyle(el,warnings);
  return finish(m);
 }
 const btnA=el.tagName==="A"?el:el.querySelector?el.querySelector(":scope > a.btn-module, :scope > a"):null;
 if(btnA&&(btnA.classList.contains("btn-module")||(old&&old.type==="button"))){
  const m=base("button");
  m.text=btnA.textContent.trim();m.href=btnA.getAttribute("href")||"#";
  applyFontFromStyle(m,btnA);
  const st=styleMap(btnA);
  if(st.background)m.bg=st.background;
  if(st["background-color"])m.bg=st["background-color"];
  if(st["border-radius"])m.radius=pxNum(st["border-radius"])??m.radius;
  if(st.padding){const parts=st.padding.split(/\s+/).map(pxNum);
   if(parts[0]!==null)m.padY=parts[0];if(parts[1]!==null&&parts[1]!==undefined)m.padX=parts[1]}
  const wrapSt=styleMap(el.tagName==="A"?boxEl:el);
  m.align=alignFromJustify(wrapSt["justify-content"],wrapSt["text-align"]||m.align||"left");
  noteUnknownStyle(btnA,warnings);
  return finish(m);
 }
 if(inner.every(e=>e.classList&&e.classList.contains("accordion-item"))){
  const m=base("accordion");
  m.items=inner.map(item=>({
   title:(item.querySelector("button")||{}).textContent?.trim()||"",
   body:(item.querySelector(".accordion-body")||{}).textContent?.trim()||""}));
  return finish(m);
 }
 if(el.tagName==="IMG"){
  const m=base("image");const src=el.getAttribute("src")||"";
  m.src=(old&&old.src&&old.src.startsWith("data:")&&src.startsWith("assets/"))?old.src:src;
  m.alt=el.getAttribute("alt")||"";
  noteUnknownStyle(el,warnings);
  return finish(m);
 }
 if(/^H[1-6]$/.test(el.tagName)){
  const m=base("title");m.text=el.textContent.trim();applyFontFromStyle(m,el);
  noteUnknownStyle(el,warnings);return finish(m);
 }
 if(el.tagName==="HR"){return finish(base("separator"))}
 if(el.tagName==="P"||el.tagName==="DIV"||el.tagName==="SPAN"){
  const m=base("text");m.text=el.textContent.trim();applyFontFromStyle(m,el);
  noteUnknownStyle(el,warnings);return finish(m);
 }
 warnings.add("A tag <"+el.tagName.toLowerCase()+"> não é um módulo conhecido; ela vira um módulo de texto com o conteúdo dela.");
 const m=base("text");m.text=el.textContent.trim();
 return finish(m);
}
function parseEditedCode(code){
 const errors=validateHTML(code);
 if(errors.length)return{errors,warnings:[]};
 const warnings=new Set();
 const doc=new DOMParser().parseFromString(code,"text/html");
 if(!doc.body)return{errors:["Não consegui ler o <body> desse código."],warnings:[]};
 if(doc.querySelector("style"))warnings.add("Há uma tag <style> no código; o editor não relê CSS solto e ela será simplificada (o style.css exportado continua o padrão).");
 doc.querySelectorAll("script").forEach(s=>{
  if((s.getAttribute("src")||"")!=="script.js")warnings.add("Há um <script> fora do padrão script.js; ele não é relido para o modelo e será simplificado.")});
 if(!doc.querySelector('link[href="style.css"]'))warnings.add("O link para style.css sumiu; ao exportar ele volta, porque os arquivos compartilham o mesmo CSS.");
 const old=file();
 const oldModules=[];
 old.sections.forEach(s=>s.rows.forEach(r=>r.cols.forEach(c=>c.modules.forEach(m=>oldModules.push(m)))));
 let moduleIndex=0;
 const sections=[];let pendingName=null;
 const elementChildren=node=>[...node.children];
 for(const node of doc.body.childNodes){
  if(node.nodeType===8){
   const mm=/Seção:\s*(.+)/.exec(node.textContent);if(mm)pendingName=mm[1].trim();
   continue;
  }
  if(node.nodeType!==1)continue;
  if(node.tagName==="SCRIPT")continue;
  if(node.tagName!=="SECTION"){
   warnings.add("Há conteúdo fora de uma <section> ("+node.tagName.toLowerCase()+"); ele será colocado numa seção nova para não se perder.");
  }
  const si=sections.length;const oldS=old.sections[si];
  const s=oldS?JSON.parse(JSON.stringify(oldS)):{id:uid(),name:pendingName||("Seção "+(si+1)),bg:"#ffffff",padY:40,rows:[]};
  s.name=pendingName||s.name||("Seção "+(si+1));pendingName=null;
  const sst=styleMap(node);
  if(sst.background)s.bg=sst.background;
  if(sst["background-color"])s.bg=sst["background-color"];
  applyBoxFromStyle(s,node,"section",warnings);
  let rowEls=elementChildren(node).filter(e=>e.tagName==="DIV");
  const loose=elementChildren(node).filter(e=>e.tagName!=="DIV");
  if(loose.length)warnings.add("Há elementos soltos dentro da seção \""+s.name+"\" fora da linha verde; eles serão agrupados numa linha/coluna.");
  if(!rowEls.length&&loose.length)rowEls=[node];
  s.rows=rowEls.map((rowEl,ri)=>{
   const oldR=oldS&&oldS.rows[ri];
   const r=oldR?JSON.parse(JSON.stringify(oldR)):{id:uid(),cols:[]};
   if(rowEl!==node){applyBoxFromStyle(r,rowEl,"row",warnings);
    const rst=styleMap(rowEl);
    if(rst["align-items"])r.alignItems=rst["align-items"];}
   let colEls=rowEl===node?[node]:elementChildren(rowEl).filter(e=>e.tagName==="DIV");
   const looseInRow=rowEl===node?[]:elementChildren(rowEl).filter(e=>e.tagName!=="DIV");
   if(looseInRow.length){warnings.add("Há elementos soltos na linha verde fora de coluna; eles serão agrupados numa coluna.");colEls=[rowEl]}
   if(!colEls.length)colEls=[rowEl];
   r.cols=colEls.map((colEl,ci)=>{
    const oldC=oldR&&oldR.cols[ci];
    const c=oldC?JSON.parse(JSON.stringify(oldC)):{id:uid(),modules:[]};
    if(colEl!==rowEl&&colEl!==node){
     applyBoxFromStyle(c,colEl,"col",warnings);
     const cst=styleMap(colEl);
     if(cst["min-width"])c.minWidth=pxNum(cst["min-width"])||c.minWidth;
     if(cst.flex){const fm=/([\d.]+)%/.exec(cst.flex);if(fm)c.width=+fm[1]}
    }
    /* agrupa os módulos pelos comentários <!-- Módulo: ... --> */
    const groups=[];let current=null;
    for(const child of colEl.childNodes){
     if(child.nodeType===8&&/Módulo:/.test(child.textContent)){current=[];groups.push(current);continue}
     if(child.nodeType!==1)continue;
     if(colEl===rowEl&&child.tagName==="DIV"&&child!==colEl&&groups.length===0&&looseInRow.length===0){
      /* linha sem colunas reconhecíveis: trata cada div como módulo */
     }
     if(!current){current=[];groups.push(current)}
     const last=current[current.length-1];
     if(last&&last.classList&&last.classList.contains("accordion-item")
        &&child.classList&&child.classList.contains("accordion-item")
        &&!groups._commented){current.push(child)}
     else if(current.length&&!(last&&last.classList&&last.classList.contains("accordion-item")
        &&child.classList&&child.classList.contains("accordion-item"))){
      current=[child];groups.push(current);
     }else current.push(child);
    }
    c.modules=groups.map(g=>{
     const parsed=parseModuleGroup(g,oldModules[moduleIndex],warnings);
     moduleIndex++;
     return parsed;
    }).filter(Boolean);
    return c;
   });
   return r;
  });
  sections.push(s);
 }
 if(!sections.length)return{errors:["Não encontrei nenhuma <section> no código. Sem seção, não há o que aplicar sem apagar a página."],warnings:[...warnings]};
 if(sections.length<old.sections.length)
  warnings.add("O código tem "+sections.length+" seção(ões) e a página tinha "+old.sections.length+": aplicar apaga a(s) seção(ões) que faltam.");
 if(moduleIndex<oldModules.length)
  warnings.add("O código tem "+moduleIndex+" módulo(s) reconhecível(is) e a página tinha "+oldModules.length+": aplicar apaga o que faltar.");
 return{errors:[],warnings:[...warnings],title:doc.title||old.title,sections};
}
function renderCodeLines(){
 const ed=$("#codeEditor"),gutter=$("#codeLines");if(!ed||!gutter)return;
 const count=ed.value.split("\n").length;
 const target=codeSession?codeSession.target:null;
 let html="";
 for(let i=1;i<=count;i++)html+=`<span class="${target&&(i===target||i===target+1)?"hl":""}">${i}</span>`;
 gutter.innerHTML=html;gutter.scrollTop=ed.scrollTop;
}
function codeMsg(text,kind){
 const el=$("#codeMsg");if(!el)return;
 el.hidden=!text;el.textContent=text||"";
 el.className=kind?"code-msg "+kind:"code-msg";
}
function updateCodeButtons(){
 const ed=$("#codeEditor");if(!ed||!codeSession)return;
 const dirty=ed.value!==codeSession.lastApplied;
 $("#undoCodeBtn").disabled=!dirty&&!undoStack.length;
 $("#restoreCodeBtn").disabled=ed.value===codeSession.original&&!codeSession.applied;
}
function setCodeEditorValue(value,focusTarget){
 const ed=$("#codeEditor");ed.value=value;renderCodeLines();updateCodeButtons();
 if(focusTarget&&codeSession&&codeSession.target){
  const lines=value.split("\n");
  let start=0;for(let i=0;i<codeSession.target-1&&i<lines.length;i++)start+=lines[i].length+1;
  const end=start+(lines[codeSession.target-1]||"").length
   +1+(lines[codeSession.target]||"").length;
  ed.focus();ed.setSelectionRange(start,Math.min(end,value.length));
  const lineHeight=parseFloat(getComputedStyle(ed).lineHeight)||20;
  ed.scrollTop=Math.max(0,(codeSession.target-4)*lineHeight);
  $("#codeLines").scrollTop=ed.scrollTop;
 }
}
function openCode(kind,id){
 const code=exportedFile(project.current);
 const{map}=pageHTML(project.current);
 const target=id&&map[id]?map[id]+EXPORT_HEADER_LINES:null;
 codeSession={original:code,lastApplied:code,target,applied:false,warnFor:null,
  originalFile:JSON.stringify(file()),fileName:project.current};
 $("#codeTitle").textContent="Código gerado · "+project.current;
 $("#codeHint").textContent=(target
  ?"O trecho do elemento selecionado está destacado, a partir da linha "+target+". "
  :"Código completo do arquivo "+project.current+". ")
  +"Você pode editar direto aqui: Aplicar relê o código para a página, Restaurar volta ao código de antes de abrir e Desfazer desfaz.";
 codeMsg("");
 $("#applyCodeBtn").textContent="Aplicar";
 const d=$("#codeDialog");if(!d.open)d.showModal();
 setCodeEditorValue(code,true);
}
$("#codeBtn").onclick=()=>openCode(selected?.kind,selected?.id);
$("#closeCodeBtn").onclick=()=>{
 const ed=$("#codeEditor");
 if(codeSession&&ed.value!==codeSession.lastApplied
    &&!confirm("Há edição no código que ainda não foi aplicada. Fechar sem aplicar?"))return;
 $("#codeDialog").close()};
$("#codeEditor").addEventListener("input",()=>{
 renderCodeLines();
 if(codeSession){codeSession.warnFor=null;$("#applyCodeBtn").textContent="Aplicar";codeMsg("")}
 updateCodeButtons()});
$("#codeEditor").addEventListener("scroll",e=>{$("#codeLines").scrollTop=e.target.scrollTop});
$("#codeEditor").addEventListener("keydown",e=>{
 if(e.key==="Tab"){e.preventDefault();
  const ed=e.target;const s=ed.selectionStart;
  ed.setRangeText("  ",s,ed.selectionEnd,"end");
  ed.dispatchEvent(new Event("input",{bubbles:true}))}});
$("#applyCodeBtn").onclick=()=>{
 if(!codeSession)return;
 const code=$("#codeEditor").value;
 if(code===codeSession.lastApplied){codeMsg("Nada mudou no código desde a última aplicação.","ok");return}
 const result=parseEditedCode(code);
 if(result.errors.length){
  codeMsg("Não apliquei, o HTML está quebrado: "+result.errors.join(" ")+" Sua edição continua aí para corrigir.","error");
  return;
 }
 if(result.warnings.length&&codeSession.warnFor!==code){
  codeSession.warnFor=code;
  $("#applyCodeBtn").textContent="Aplicar mesmo assim";
  codeMsg("Antes de aplicar, confira o que a releitura simplifica: "+result.warnings.join(" ")
   +" Se estiver de acordo, clique em Aplicar mesmo assim. Nada foi alterado ainda.","warn");
  return;
 }
 snapshot();
 const f=project.files[codeSession.fileName]||file();
 f.title=result.title;f.sections=result.sections;
 if(selected&&!findSection(selected.id)&&!findRow(selected.id).row
    &&!findCol(selected.id).col&&!findModule(selected.id).module)selected=null;
 codeSession.applied=true;codeSession.lastApplied=code;codeSession.warnFor=null;
 $("#applyCodeBtn").textContent="Aplicar";
 render();
 codeMsg("Código aplicado à página. Canvas, salvamento, prévia e exportação já refletem a mudança. Desfazer volta atrás.","ok");
 updateCodeButtons();
 toast("Código aplicado.");
};
$("#restoreCodeBtn").onclick=()=>{
 if(!codeSession)return;
 const f=project.files[codeSession.fileName]||file();
 if(JSON.stringify(f)!==codeSession.originalFile){
  snapshot();
  project.files[codeSession.fileName]=JSON.parse(codeSession.originalFile);
  selected=null;panelMode={kind:"help"};render();
 }
 codeSession.applied=false;codeSession.lastApplied=codeSession.original;codeSession.warnFor=null;
 $("#applyCodeBtn").textContent="Aplicar";
 setCodeEditorValue(codeSession.original,true);
 codeMsg("Código restaurado para o de antes de abrir esta tela. Dá para desfazer a restauração.","ok");
 updateCodeButtons();
};
$("#undoCodeBtn").onclick=()=>{
 if(!codeSession)return;
 const ed=$("#codeEditor");
 if(ed.value!==codeSession.lastApplied){
  setCodeEditorValue(codeSession.lastApplied,false);
  codeMsg("Edição não aplicada desfeita.","ok");updateCodeButtons();return;
 }
 if(!undoStack.length)return;
 doUndo();
 const code=exportedFile(project.current);
 codeSession.lastApplied=code;
 codeSession.applied=code!==codeSession.original;
 setCodeEditorValue(code,false);
 codeMsg("Desfeito. O código acima é o da página agora.","ok");
 updateCodeButtons();
};
const EXPORT_CSS=`body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#17202b}
.menu-module{display:flex;flex-wrap:wrap;justify-content:flex-end}
.menu-module a{color:inherit;text-decoration:none;font-weight:500}
.menu-module a:hover{text-decoration:underline;text-underline-offset:5px}
.logo-wrap{display:flex;align-items:center}.logo-module{display:block;max-width:100%;object-fit:contain}.logo-text{letter-spacing:-.01em}
.btn-module{display:inline-block;background:#034694;color:#fff;padding:11px 20px;border-radius:8px;text-decoration:none;font-weight:700;transition:filter .15s ease}
.btn-module:hover{filter:brightness(1.12)}
.img-module{max-width:100%;border-radius:10px;display:block}
.accordion-item{border:1px solid #d8dee8;border-radius:10px;margin:8px 0}
.accordion-item>button{width:100%;text-align:left;border:0;background:#f7f9fc;font-weight:700;padding:13px;cursor:pointer}
.accordion-body{padding:4px 14px 14px}.separator{border:0;border-top:2px solid #cfd8e3;margin:18px 0}
`;
const EXPORT_JS=`document.querySelectorAll("[data-acc]").forEach(function(b){
  b.addEventListener("click",function(){var body=b.nextElementSibling;body.hidden=!body.hidden;});
});
`;
let previewFile=null;
function openPreview(name){
 previewFile=name||project.current;
 $("#previewTitle").textContent="Pré-visualização · "+previewFile;
 $("#previewBody").innerHTML=pageHTML(previewFile).body;
 $("#preview").hidden=false;$("#preview").scrollTop=0;
 $("#previewBody").querySelectorAll("a").forEach(a=>a.addEventListener("click",e=>{
  const href=a.getAttribute("href")||"#";
  if(href.startsWith("#")){e.preventDefault();
    const t=document.getElementById(href.slice(1));if(t)t.scrollIntoView({behavior:"smooth"});
    else toast("Âncora "+href+" ainda não existe nesta página.");return}
  if(project.files[href]){e.preventDefault();openPreview(href);return}
  if(/\.html($|[#?])/.test(href)){e.preventDefault();
    toast("O arquivo "+href+" ainda não existe no projeto. Crie com o botão + ao lado do arquivo.");return}
  e.preventDefault();window.open(normalizeHref(href),"_blank","noopener");
 }));
 $("#previewBody").querySelectorAll("[data-acc]").forEach(b=>b.onclick=()=>{
  const body=b.nextElementSibling;body.hidden=!body.hidden});
}
$("#previewBtn").onclick=()=>openPreview();
$("#closePreviewBtn").onclick=()=>{$("#preview").hidden=true;
 if(previewFile&&project.files[previewFile])project.current=previewFile;render()};
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#preview").hidden=true});

/* ---------- importar / exportar ---------- */
$("#importBtn").onclick=()=>$("#importDialog").showModal();
$("#doImportBtn").onclick=()=>{
 const doc=new DOMParser().parseFromString($("#importText").value,"text/html");
 const modules=[];
 doc.body.querySelectorAll("h1,h2,h3,p,img,a").forEach(el=>{
  if(el.tagName.startsWith("H"))modules.push(mod("title",{text:el.textContent.trim(),fontSize:32}));
  else if(el.tagName==="P"&&el.textContent.trim())modules.push(mod("text",{text:el.textContent.trim()}));
  else if(el.tagName==="IMG")modules.push(mod("image",{src:el.getAttribute("src")||"",alt:el.getAttribute("alt")||""}));
  else if(el.tagName==="A"&&el.textContent.trim())modules.push(mod("button",{text:el.textContent.trim(),href:el.getAttribute("href")||"#"}));
 });
 if(!modules.length){toast("Não encontrei títulos, textos, imagens ou botões nesse HTML.");return}
 snapshot();file().sections=[{id:uid(),name:"Conteúdo importado",bg:"#ffffff",padY:40,rows:[{id:uid(),cols:[{id:uid(),modules}]}]}];
 $("#importDialog").close();render();toast("HTML importado como módulos editáveis.")};
function download(name,content,type="text/plain"){
 const a=document.createElement("a");
 const mime=content instanceof Uint8Array
   ?({png:"image/png",jpg:"image/jpeg",svg:"image/svg+xml",webp:"image/webp",gif:"image/gif"}[name.split(".").pop()]||"application/octet-stream")
   :type;
 a.href=URL.createObjectURL(new Blob([content],{type:mime}));a.download=name.split("/").pop();a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function exportFiles(){const out={};Object.keys(project.files).forEach(f=>out[f]=exportedFile(f));
 out["style.css"]=EXPORT_CSS;out["script.js"]=EXPORT_JS;
 /* logo/imagem enviada vira asset de verdade dentro do ZIP */
 Object.values(project.files).forEach(f=>f.sections.forEach(s=>s.rows.forEach(r=>r.cols.forEach(c=>
  c.modules.forEach(m=>{if((m.type==="logo"||m.type==="image")&&m.src&&m.src.startsWith("data:"))
   out[assetPath(m)]=dataUrlBytes(m.src)})))));
 return out}
$("#exportBtn").onclick=()=>{const files=exportFiles();
 $("#exportList").innerHTML=Object.keys(files).map(f=>
  `<button type="button" data-dl="${esc(f)}">Baixar ${esc(f)}</button>`).join("");
 $("#exportList").querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>download(b.dataset.dl,files[b.dataset.dl]));
 $("#exportDialog").showModal()};
/* ZIP sem compressão (store), sem biblioteca externa */
const CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;
 for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(bytes){let c=0xFFFFFFFF;for(const b of bytes)c=CRC_TABLE[(c^b)&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipStore(files){
 const enc=new TextEncoder();const chunks=[];const central=[];let offset=0;
 for(const[name,content]of Object.entries(files)){
  const nameB=enc.encode(name),data=content instanceof Uint8Array?content:enc.encode(content),crc=crc32(data);
  const head=new DataView(new ArrayBuffer(30));
  head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(6,0x0800,true);
  head.setUint32(14,crc,true);head.setUint32(18,data.length,true);head.setUint32(22,data.length,true);
  head.setUint16(26,nameB.length,true);
  chunks.push(new Uint8Array(head.buffer),nameB,data);
  const cen=new DataView(new ArrayBuffer(46));
  cen.setUint32(0,0x02014b50,true);cen.setUint16(4,20,true);cen.setUint16(6,20,true);
  cen.setUint16(8,0x0800,true);cen.setUint32(16,crc,true);
  cen.setUint32(20,data.length,true);cen.setUint32(24,data.length,true);
  cen.setUint16(28,nameB.length,true);cen.setUint32(42,offset,true);
  central.push(new Uint8Array(cen.buffer),nameB);
  offset+=30+nameB.length+data.length;
 }
 const centralSize=central.reduce((a,c)=>a+c.length,0);
 const end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);
 end.setUint16(8,Object.keys(files).length,true);end.setUint16(10,Object.keys(files).length,true);
 end.setUint32(12,centralSize,true);end.setUint32(16,offset,true);
 return new Blob([...chunks,...central,new Uint8Array(end.buffer)],{type:"application/zip"});
}
$("#downloadZipBtn").onclick=()=>{const a=document.createElement("a");
 a.href=URL.createObjectURL(zipStore(exportFiles()));a.download="meu-site.zip";a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000)};

/* ---------- offline / atualização ---------- */
if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
 const hadController=!!navigator.serviceWorker.controller;let reloading=false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{
  if(hadController&&!reloading){reloading=true;location.reload()}});
 navigator.serviceWorker.register("service-worker.js").then(reg=>{reg.update().catch(()=>{});
  reg.addEventListener("updatefound",()=>{const sw=reg.installing;
   sw.addEventListener("statechange",()=>{
    if(sw.state==="installed"&&navigator.serviceWorker.controller)$("#updateBar").hidden=false})});
 }).catch(()=>{});
 $("#updateBtn").onclick=()=>location.reload();
}
$("#undoBtnTop").onclick=doUndo;
$("#redoBtnTop").onclick=doRedo;
document.addEventListener("keydown",e=>{
 const mod=e.ctrlKey||e.metaKey;if(!mod)return;
 if(e.target.matches&&e.target.matches("input,textarea,select"))return;
 const k=e.key.toLowerCase();
 if(k==="z"&&!e.shiftKey){e.preventDefault();doUndo()}
 else if((k==="z"&&e.shiftKey)||k==="y"){e.preventDefault();doRedo()}});
render();
