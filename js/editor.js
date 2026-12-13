"use strict";
/* Editor de Páginas v0.1.0 — editor visual HTML/CSS/JS, sem build.
   Hierarquia: Seção azul > Linha verde (colunas) > Módulo preto. */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function mod(type,extra={}){return Object.assign({id:uid(),type,text:"",fontSize:16,color:"#17202b",align:"left"},extra)}
function headerSection(){return{id:uid(),bg:"#034694",padY:14,rows:[{id:uid(),cols:[
 {id:uid(),modules:[mod("text",{text:"Minha marca",fontSize:22,color:"#ffffff"})]},
 {id:uid(),modules:[mod("menu",{items:[{label:"Início",href:"index.html"},{label:"Serviços",href:"servicos.html"},{label:"Sobre",href:"#sobre"},{label:"Contato",href:"#contato"}],gap:24,fontSize:16,color:"#ffffff"})]}
]}]}}
function footerSection(){return{id:uid(),bg:"#034694",padY:22,rows:[{id:uid(),cols:[{id:uid(),modules:[
 mod("text",{text:"Minha marca — © 2026",color:"#ffffff",align:"center"})]}]}]}}
function defaultProject(){return{current:"index.html",files:{
 "index.html":{title:"Início",sections:[headerSection(),
  {id:uid(),bg:"#ffffff",padY:48,rows:[{id:uid(),cols:[{id:uid(),modules:[
    mod("title",{text:"Bem-vindo",fontSize:40}),
    mod("text",{text:"Clique neste texto para editar. Use o + dentro de cada nível: azul cria linha, verde escolhe colunas, preto adiciona ferramenta."}),
    mod("button",{text:"Ver serviços",href:"servicos.html"})
  ]}]}]},
  footerSection()]},
 "servicos.html":{title:"Serviços",sections:[headerSection(),
  {id:uid(),bg:"#ffffff",padY:48,rows:[{id:uid(),cols:[{id:uid(),modules:[
    mod("title",{text:"Serviços",fontSize:36}),
    mod("accordion",{items:[{title:"Serviço 1",body:"Descrição do serviço."},{title:"Serviço 2",body:"Outra descrição."}]})
  ]}]}]},
  footerSection()]}
}}}

let project;
try{project=JSON.parse(localStorage.getItem("editor-de-paginas:v1"))||defaultProject()}
catch{project=defaultProject()}
let selected=null; // {kind:'section'|'row'|'col'|'module', id}
let panelMode={kind:"help"}; // help | addRow{sectionId} | addModule{colId} | settings
let undoStack=[];

const file=()=>project.files[project.current];
function save(){localStorage.setItem("editor-de-paginas:v1",JSON.stringify(project));
 $("#saveStatus").textContent="Salvo neste navegador · "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}
function snapshot(){undoStack.push(JSON.stringify(project));if(undoStack.length>40)undoStack.shift()}
function toast(msg,undo){const t=$("#toast");t.innerHTML=esc(msg)+(undo?' <button id="undoBtn">Desfazer</button>':"");t.hidden=false;
 if(undo)$("#undoBtn").onclick=()=>{const s=undoStack.pop();if(s){project=JSON.parse(s);selected=null;render()}t.hidden=true};
 clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,6000)}

/* ---------- busca na árvore ---------- */
function findSection(id){return file().sections.find(s=>s.id===id)}
function findRow(id){for(const s of file().sections){const r=s.rows.find(r=>r.id===id);if(r)return{section:s,row:r}}return{}}
function findCol(id){for(const s of file().sections)for(const r of s.rows){const c=r.cols.find(c=>c.id===id);if(c)return{section:s,row:r,col:c}}return{}}
function findModule(id){for(const s of file().sections)for(const r of s.rows)for(const c of r.cols){
 const i=c.modules.findIndex(m=>m.id===id);if(i>=0)return{section:s,row:r,col:c,module:c.modules[i],index:i}}return{}}

/* ---------- render do canvas ---------- */
function bar(kind,id,label,color){
 return `<div class="bar ${color}" data-bar="${kind}:${id}">
  <button data-act="up" title="Mover para cima">↑</button>
  <button data-act="down" title="Mover para baixo">↓</button>
  <button data-act="settings" title="Ajustes de ${label}">⚙</button>
  <button data-act="dup" title="Duplicar">⧉</button>
  <button data-act="del" title="Apagar ${label}">✕</button></div>`}
function moduleHTML(m,editing){
 const st=`font-size:${m.fontSize||16}px;color:${esc(m.color||"#17202b")};text-align:${m.align||"left"}`;
 const ed=editing?'contenteditable="true" spellcheck="false"':"";
 switch(m.type){
  case "title":return `<h2 ${ed} data-text style="${st};margin:.2em 0">${esc(m.text)}</h2>`;
  case "text":return `<p ${ed} data-text style="${st};line-height:1.55">${esc(m.text)}</p>`;
  case "image":return `<img class="img-module" src="${esc(m.src||"https://placehold.co/800x450/e8eef6/034694?text=Imagem")}" alt="${esc(m.alt||"")}">`;
  case "button":return `<a class="btn-module" href="${esc(m.href||"#")}" style="font-size:${m.fontSize||16}px">${esc(m.text||"Botão")}</a>`;
  case "menu":return `<nav class="menu-module" style="gap:${m.gap||24}px">${(m.items||[]).map(i=>
    `<a href="${esc(i.href)}" style="font-size:${m.fontSize||16}px;color:${esc(m.color||"#17202b")}">${esc(i.label)}</a>`).join("")}</nav>`;
  case "accordion":return (m.items||[]).map((i,idx)=>`<div class="accordion-item">
    <button type="button" data-acc="${idx}">${esc(i.title)}</button>
    <div class="accordion-body" ${idx?"hidden":""}>${esc(i.body)}</div></div>`).join("");
  case "separator":return `<hr class="separator">`;
  default:return `<p style="${st}">${esc(m.text)}</p>`}}
function render(){
 const sel=$("#fileSelect");sel.innerHTML=Object.keys(project.files).map(f=>
  `<option ${f===project.current?"selected":""}>${esc(f)}</option>`).join("");
 const secs=file().sections;
 $("#canvas").innerHTML=(secs.length?secs.map(s=>`
  <section class="ed-section ${selected?.id===s.id?"selected":""}" data-kind="section" data-id="${s.id}"
    style="background:${esc(s.bg)};padding:${s.padY||32}px 0">
   ${bar("section",s.id,"seção","blue")}
   ${s.rows.length?s.rows.map(r=>`
    <div class="ed-row ${selected?.id===r.id?"selected":""}" data-kind="row" data-id="${r.id}">
     ${bar("row",r.id,"linha","green")}
     <div class="ed-cols">${r.cols.map(c=>`
      <div class="ed-col ${selected?.id===c.id?"selected":""}" data-kind="col" data-id="${c.id}">
       ${c.modules.map(m=>`<div class="ed-module ${selected?.id===m.id?"selected":""}" data-kind="module" data-id="${m.id}">
         ${bar("module",m.id,"módulo","dark")}${moduleHTML(m,true)}</div>`).join("")}
       <div class="add-module" data-add-module="${c.id}">+ Adicionar módulo</div>
      </div>`).join("")}</div>
    </div>`).join("")
   :`<div class="add-inside" data-add-row="${s.id}">+ Adicionar linha<br><small>escolher as colunas</small></div>`}
  </section>`).join("")
  :`<div class="blank" id="blankAdd"><div class="plus">+</div><strong>Criar a primeira seção</strong>
     <p>Seção azul de largura total. Dentro dela, a linha verde com as colunas.</p></div>`)
  +`<button class="add-section" id="addSectionBtn" type="button">+ Seção</button>`;
 bindCanvas();renderPanel();save();
}
function bindCanvas(){
 $("#addSectionBtn").onclick=addSection;
 const blank=$("#blankAdd");if(blank)blank.onclick=addSection;
 document.querySelectorAll("[data-add-row]").forEach(el=>el.onclick=e=>{e.stopPropagation();
   panelMode={kind:"addRow",sectionId:el.dataset.addRow};renderPanel()});
 document.querySelectorAll("[data-add-module]").forEach(el=>el.onclick=e=>{e.stopPropagation();
   panelMode={kind:"addModule",colId:el.dataset.addModule};renderPanel()});
 document.querySelectorAll("[data-kind]").forEach(el=>el.addEventListener("click",e=>{
   if(e.target.closest(".bar")||e.target.closest("[data-add-module]")||e.target.closest("[data-add-row]"))return;
   e.stopPropagation();selected={kind:el.dataset.kind,id:el.dataset.id};panelMode={kind:"settings"};render()}));
 document.querySelectorAll("[data-bar]").forEach(b=>b.addEventListener("click",e=>{
   const act=e.target.dataset.act;if(!act)return;e.stopPropagation();
   const[kind,id]=b.dataset.bar.split(":");barAction(kind,id,act)}));
 document.querySelectorAll("[data-text]").forEach(el=>{
   el.addEventListener("blur",()=>{const id=el.closest("[data-kind=module]").dataset.id;
     const{module}=findModule(id);if(module&&module.text!==el.textContent){snapshot();module.text=el.textContent.trim();save()}})});
 document.querySelectorAll("#canvas a").forEach(a=>a.addEventListener("click",e=>e.preventDefault()));
 document.querySelectorAll("#canvas [data-acc]").forEach(b=>b.onclick=()=>{
   const body=b.nextElementSibling;body.hidden=!body.hidden});
}
function addSection(){snapshot();const s={id:uid(),bg:"#ffffff",padY:40,rows:[]};
 file().sections.push(s);selected={kind:"section",id:s.id};panelMode={kind:"addRow",sectionId:s.id};render();
 toast("Seção azul criada. Agora escolha as colunas da linha verde.")}
function clone(o){const c=JSON.parse(JSON.stringify(o));
 (function re(x){if(x&&typeof x==="object"){if(x.id)x.id=uid();Object.values(x).forEach(re)}})(c);return c}
function barAction(kind,id,act){
 if(act==="settings"){selected={kind,id};panelMode={kind:"settings"};render();return}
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
 ["menu","Menu"],["accordion","Sanfona"],["separator","Separador"]];
function renderPanel(){
 const p=$("#panelContent");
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
    button:{text:"Botão",href:"#"},image:{src:"",alt:"Imagem"},
    menu:{items:[{label:"Início",href:"index.html"},{label:"Serviços",href:"servicos.html"}],gap:24},
    accordion:{items:[{title:"Pergunta",body:"Resposta."}]},separator:{}};
   const m=mod(type,defaults[type]);findCol(panelMode.colId).col.modules.push(m);
   selected={kind:"module",id:m.id};panelMode={kind:"settings"};render()});return}
 if(panelMode.kind==="settings"&&selected){renderSettings(p);return}
 p.innerHTML=`<h2>Como funciona</h2>
  <p><strong style="color:var(--blue)">Azul</strong> é a seção, a div grandona de largura total.</p>
  <p><strong style="color:var(--green)">Verde</strong> é a linha, onde você escolhe as colunas.</p>
  <p><strong>Preto</strong> é o módulo, a ferramenta final: texto, imagem, botão, menu, sanfona.</p>
  <p>Cada + mostra só as opções daquele nível. Clique num nível para ajustar, duplicar, mover ou apagar com um X.</p>
  <p>Arquivos do projeto: ${Object.keys(project.files).map(esc).join(", ")}, compartilhando style.css e script.js.</p>`;
}
function field(label,input){return `<label class="field">${label}${input}</label>`}
function renderSettings(p){
 const{kind,id}=selected;
 if(kind==="section"){const s=findSection(id);if(!s)return;
  p.innerHTML=`<h2>Seção azul</h2>
   ${field("Cor de fundo",`<input type="color" id="fBg" value="${esc(s.bg)}">`)}
   ${field("Altura / espaçamento vertical (px)",`<input type="number" id="fPad" value="${s.padY||32}" min="0" max="240">`)}
   <button id="fAddRow" type="button">+ Adicionar linha verde</button>`;
  $("#fBg").oninput=e=>{s.bg=e.target.value;render()};
  $("#fPad").onchange=e=>{snapshot();s.padY=+e.target.value||0;render()};
  $("#fAddRow").onclick=()=>{panelMode={kind:"addRow",sectionId:id};renderPanel()};return}
 if(kind==="row"||kind==="col"){p.innerHTML=`<h2>${kind==="row"?"Linha verde":"Coluna"}</h2>
   <p>Use o + dentro da coluna para adicionar a ferramenta preta.</p>`;return}
 const{module:m}=findModule(id);if(!m)return;
 let extra="";
 if(m.type==="image")extra=field("URL da imagem",`<input id="fSrc" value="${esc(m.src||"")}" placeholder="https://…">`)
   +field("Texto alternativo",`<input id="fAlt" value="${esc(m.alt||"")}">`);
 if(m.type==="button")extra=field("Destino do link",`<input id="fHref" value="${esc(m.href||"#")}" placeholder="#secao ou servicos.html">`);
 if(m.type==="menu")extra=field("Espaço entre menus (px)",`<input type="number" id="fGap" value="${m.gap||24}" min="0" max="80">`)
   +field("Itens (rótulo | destino, um por linha)",`<textarea id="fItems" rows="5">${esc((m.items||[]).map(i=>i.label+" | "+i.href).join("\n"))}</textarea>`);
 if(m.type==="accordion")extra=field("Itens (título | texto, um por linha)",`<textarea id="fAcc" rows="5">${esc((m.items||[]).map(i=>i.title+" | "+i.body).join("\n"))}</textarea>`);
 p.innerHTML=`<h2>Módulo: ${esc(m.type)}</h2>
  ${["title","text","button"].includes(m.type)?field("Texto",`<input id="fText" value="${esc(m.text||"")}">`):""}
  ${field("Tamanho da fonte (px)",`<input type="number" id="fFont" value="${m.fontSize||16}" min="10" max="96">`)}
  ${field("Cor do texto",`<input type="color" id="fColor" value="${esc(m.color||"#17202b")}">`)}
  ${field("Alinhamento",`<select id="fAlign">${["left","center","right"].map(a=>
    `<option ${m.align===a?"selected":""}>${a}</option>`).join("")}</select>`)}
  ${extra}`;
 const on=(sel,fn)=>{const el=$(sel);if(el)el.onchange=e=>{snapshot();fn(e.target.value);render()}};
 on("#fText",v=>m.text=v);on("#fFont",v=>m.fontSize=+v||16);on("#fColor",v=>m.color=v);
 on("#fAlign",v=>m.align=v);on("#fSrc",v=>m.src=v);on("#fAlt",v=>m.alt=v);
 on("#fHref",v=>m.href=v);on("#fGap",v=>m.gap=+v||0);
 on("#fItems",v=>m.items=v.split("\n").filter(Boolean).map(l=>{const[a,b]=l.split("|");
   return{label:(a||"").trim(),href:(b||"#").trim()}}));
 on("#fAcc",v=>m.items=v.split("\n").filter(Boolean).map(l=>{const[a,b]=l.split("|");
   return{title:(a||"").trim(),body:(b||"").trim()}}));
}

/* ---------- arquivos do projeto ---------- */
$("#fileSelect").onchange=e=>{project.current=e.target.value;selected=null;panelMode={kind:"help"};render()};
$("#newFileBtn").onclick=()=>{const name=prompt("Nome do arquivo HTML novo:", "sobre.html");if(!name)return;
 const clean=name.trim().toLowerCase().replace(/\s+/g,"-");
 const final=clean.endsWith(".html")?clean:clean+".html";
 if(project.files[final]){toast("Esse arquivo já existe.");return}
 snapshot();project.files[final]={title:final.replace(".html",""),sections:[headerSection(),footerSection()]};
 project.current=final;render();toast("Arquivo "+final+" criado com cabeçalho e rodapé.")};

/* ---------- pré-visualizar ---------- */
function pageHTML(name){
 const f=project.files[name];
 const body=f.sections.map(s=>`<section style="background:${esc(s.bg)};padding:${s.padY||32}px 0">`+
  s.rows.map(r=>`<div style="width:min(1100px,92%);margin:0 auto;display:flex;gap:18px;flex-wrap:wrap">`+
   r.cols.map(c=>`<div style="flex:1;min-width:220px">`+
    c.modules.map(m=>moduleHTML(m,false)).join("")+"</div>").join("")+"</div>").join("")+"</section>").join("\n");
 return{title:f.title,body};
}
function exportedFile(name){
 const{title,body}=pageHTML(name);
 return `<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n${body}\n<script src="script.js"><\/script>\n</body>\n</html>\n`;
}
const EXPORT_CSS=`body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#17202b}
.menu-module{display:flex;flex-wrap:wrap;justify-content:flex-end}
.menu-module a{color:inherit;text-decoration:none;font-weight:600}
.btn-module{display:inline-block;background:#034694;color:#fff;padding:11px 20px;border-radius:8px;text-decoration:none;font-weight:700}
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
    toast("O arquivo "+href+" ainda não existe no projeto. Crie com + Arquivo.");return}
  a.target="_blank";a.rel="noopener";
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
 snapshot();file().sections=[{id:uid(),bg:"#ffffff",padY:40,rows:[{id:uid(),cols:[{id:uid(),modules}]}]}];
 $("#importDialog").close();render();toast("HTML importado como módulos editáveis.")};
function download(name,content,type="text/plain"){
 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function exportFiles(){const out={};Object.keys(project.files).forEach(f=>out[f]=exportedFile(f));
 out["style.css"]=EXPORT_CSS;out["script.js"]=EXPORT_JS;return out}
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
  const nameB=enc.encode(name),data=enc.encode(content),crc=crc32(data);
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
 navigator.serviceWorker.register("service-worker.js").then(reg=>{
  reg.addEventListener("updatefound",()=>{const sw=reg.installing;
   sw.addEventListener("statechange",()=>{
    if(sw.state==="installed"&&navigator.serviceWorker.controller)$("#updateBar").hidden=false})});
 }).catch(()=>{});
 $("#updateBtn").onclick=()=>location.reload();
}
render();
