import './style.css';
import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import JsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import CssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import HtmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import TsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
self.MonacoEnvironment={getWorker(_id,label){if(label==='json')return new JsonWorker();if(['css','scss','less'].includes(label))return new CssWorker();if(['html','handlebars','razor'].includes(label))return new HtmlWorker();if(['typescript','javascript'].includes(label))return new TsWorker();return new EditorWorker();}};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seed={'README.md':'# serakib-workspace\n\nA developer workspace for exploring verified websites, repositories and experiments.\n\n- Ctrl/Cmd + P: open files\n- Ctrl/Cmd + Shift + P: command palette\n- Ctrl/Cmd + S: save changes in this browser\n\nThe terminal is simulated and does not execute operating-system commands.','profile.md':'# Serakib\n\nDeveloper workspace\n\nEdit this file to update your public introduction.','projects/medical-admission-tracker.md':'# Medical Admission Tracker\n\n- Website: https://serakib.github.io/Medical-Admission-Tracker/\n- Repository: https://github.com/serakib/Medical-Admission-Tracker\n\nA confirmed published project.','data/projects.json':'{\n  "owner": "serakib",\n  "projects": [{"name":"Medical Admission Tracker","website":"https://serakib.github.io/Medical-Admission-Tracker/","repository":"https://github.com/serakib/Medical-Admission-Tracker"}]\n}','notes.md':'# Notes\n\nYour workspace notes go here.','experiments.js':'function helloWorkspace() {\n  console.log("Workspace ready.");\n}\nhelloWorkspace();'};
const S={files:{},active:'README.md',open:[],expanded:new Set(['projects','data']),activity:'explorer',split:false,dirty:new Set(),models:new Map(),editors:[],history:[],ctx:''};
function load(){try{const d=JSON.parse(localStorage.getItem('serakib-workspace-v2')||'null');S.files=d?.files||{...seed};S.open=(d?.open||['README.md']).filter(p=>S.files[p]);S.active=S.files[d?.active]?d.active:(S.open[0]||'README.md');}catch{S.files={...seed};S.open=['README.md'];}if(!S.open.length)S.open=[S.active];}
function persist(){try{localStorage.setItem('serakib-workspace-v2',JSON.stringify({files:S.files,open:S.open,active:S.active}));}catch{toast('Storage full — export your workspace.');}}
function toast(t){const n=$('#toast');n.textContent=t;n.classList.add('show');setTimeout(()=>n.classList.remove('show'),2000);}
function lang(p){return({js:'javascript',ts:'typescript',json:'json',css:'css',html:'html',md:'markdown',py:'python',yml:'yaml'})[p.split('.').pop()]||'plaintext';}
function model(p){if(!S.models.has(p))S.models.set(p,monaco.editor.createModel(S.files[p]||'',lang(p),monaco.Uri.parse('file:///'+p)));return S.models.get(p);}
function makeTree(){const root={};Object.keys(S.files).sort().forEach(p=>{let n=root;const a=p.split('/');a.forEach((x,i)=>{n[x]||={kids:{}};if(i<a.length-1)n=n[x].kids;});});return root;}
function treeHTML(obj,prefix=''){return Object.entries(obj).map(([name,v])=>{const p=prefix?prefix+'/'+name:name,dir=Object.keys(v.kids).length>0;if(dir){const opened=S.expanded.has(p);return '<div><button class="tree-row folder-row" data-folder="'+esc(p)+'"><span class="chev '+(opened?'open':'')+'"><svg viewBox="0 0 16 16"><path d="m5 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span><svg viewBox="0 0 20 20"><path d="M2 5h6l2 2h8v9H2z" fill="none" stroke="#c5a76b" stroke-width="1.2"/></svg> '+esc(name)+'</button><div class="children '+(opened?'':'hidden')+'">'+treeHTML(v.kids,p)+'</div></div>';}return '<button class="tree-row '+(S.active===p?'selected':'')+'" data-file="'+esc(p)+'"><span class="file-icon">'+esc(p.split('.').pop().toUpperCase().slice(0,2))+'</span> '+esc(name)+(S.dirty.has(p)?'<i class="dirty-dot"></i>':'')+'</button>';}).join('');}
function sidebar(){const h=$('#side-content');if(S.activity==='search'){h.innerHTML='<div class="side-heading">SEARCH</div><input id="search-input" placeholder="Search in files"><div id="search-results"></div>';return;}if(S.activity==='git'){h.innerHTML='<div class="side-heading">SOURCE CONTROL</div><div class="side-section">LOCAL WORKSPACE</div><p class="side-copy">This browser workspace is not connected to GitHub sync. Export your edited files to keep a copy.</p><button class="side-action" data-cmd="export">Export workspace</button>';return;}if(S.activity==='extensions'){h.innerHTML='<div class="side-heading">EXTENSIONS</div><div class="side-section">EDITOR</div><p class="side-copy">Monaco Editor powers code editing here. VS Code desktop extensions are not supported in this browser workspace.</p>';return;}h.innerHTML='<div class="side-heading">EXPLORER <span><button data-cmd="newFile" title="New File">＋</button><button data-cmd="newFolder" title="New Folder">▱</button><button data-cmd="collapse" title="Collapse">⌄</button></span></div><div class="workspace-label">⌄　SERAKIB-WORKSPACE</div>'+treeHTML(makeTree());}
function tabs(){$('#tabs').innerHTML=S.open.map(p=>'<button class="tab '+(p===S.active?'active':'')+'" data-tab="'+esc(p)+'">'+esc(p.split('/').pop())+' <i data-close="'+esc(p)+'">'+(S.dirty.has(p)?'●':'×')+'</i></button>').join('');}
function mount(){const h=$('#editor-host');h.innerHTML='<div id="editor-one" class="monaco"></div>'+(S.split?'<div class="split-rule"></div><div id="editor-two" class="monaco"></div>':'');S.editors.forEach(e=>e.dispose());S.editors=[];const opts={theme:'vs-dark',automaticLayout:true,fontSize:13,fontFamily:"'Cascadia Code',Consolas,monospace",minimap:{enabled:true},smoothScrolling:true,scrollBeyondLastLine:false,bracketPairColorization:{enabled:true},guides:{indentation:true,bracketPairs:true},padding:{top:12}};const a=monaco.editor.create($('#editor-one'),{...opts,model:model(S.active)});a.onDidChangeModelContent(()=>{S.files[S.active]=model(S.active).getValue();S.dirty.add(S.active);tabs();$('#saved').textContent='● Unsaved';persist();});a.onDidChangeCursorPosition(e=>$('#position').textContent='Ln '+e.position.lineNumber+', Col '+e.position.column);S.editors.push(a);if(S.split)S.editors.push(monaco.editor.create($('#editor-two'),{...opts,model:model(S.active),minimap:{enabled:false}}));$('#language').textContent=lang(S.active);$('#saved').textContent=S.dirty.size?'● Unsaved':'✓ Saved';}
function open(p){if(!(p in S.files))return;S.active=p;if(!S.open.includes(p))S.open.push(p);tabs();$('#crumb').textContent=p.split('/').join('  ›  ');sidebar();mount();persist();}
function save(p=S.active){if(!(p in S.files))return;S.files[p]=model(p).getValue();S.dirty.delete(p);tabs();$('#saved').textContent='✓ Saved';persist();toast('Saved '+p);}
function close(p){if(S.dirty.has(p)){if(!confirm('Save changes to '+p+' before closing?'))return;save(p);}S.open=S.open.filter(x=>x!==p);if(!S.open.length)S.open=[Object.keys(S.files)[0]];if(S.active===p)S.active=S.open[S.open.length-1];tabs();$('#crumb').textContent=S.active;sidebar();mount();persist();}
function createFile(){const p=prompt('New file path (example: src/app.js):');if(!p)return;if(p in S.files)return toast('File already exists');S.files[p]='';p.split('/').slice(0,-1).forEach((_,i,a)=>S.expanded.add(a.slice(0,i+1).join('/')));open(p);S.dirty.add(p);}
function createFolder(){const p=prompt('New folder path:');if(!p)return;const folder=p.endsWith('/')?p.slice(0,-1):p;S.files[folder+'/.gitkeep']='';S.expanded.add(folder);sidebar();persist();}
function rename(p){const n=prompt('Rename file:',p);if(!n||n===p||n in S.files)return;S.files[n]=S.files[p];delete S.files[p];const m=S.models.get(p);if(m){const v=m.getValue();m.dispose();S.models.delete(p);S.models.set(n,monaco.editor.createModel(v,lang(n),monaco.Uri.parse('file:///'+n)));}S.open=S.open.map(x=>x===p?n:x);if(S.active===p)S.active=n;tabs();sidebar();mount();persist();}
function remove(p){if(!confirm('Delete '+p+' from this browser workspace?'))return;delete S.files[p];S.open=S.open.filter(x=>x!==p);S.dirty.delete(p);if(!S.open.length)S.open=[Object.keys(S.files)[0]];if(S.active===p)S.active=S.open[0];tabs();sidebar();mount();persist();}
function context(p,x,y){S.ctx=p;const n=$('#context-menu');n.innerHTML='<button data-context="open">Open</button><button data-context="rename">Rename</button><button data-context="delete">Delete</button><button data-context="copy">Copy Path</button>';n.style.left=x+'px';n.style.top=y+'px';n.classList.remove('hidden');}
const commands=[['New File','newFile'],['New Folder','newFolder'],['Open File','files'],['Save','save'],['Save All','saveAll'],['Search','search'],['Toggle Explorer','explorer'],['Toggle Terminal','terminal'],['Split Editor','split'],['Close Editor','close'],['Export Workspace','export'],['Change Theme','theme']];
function palette(files=false){const i=$('#palette-input');i.dataset.files=files?'1':'0';i.value='';$('#palette-overlay').classList.remove('hidden');listPalette('');i.focus();}
function listPalette(q){const fs=$('#palette-input').dataset.files==='1',items=fs?Object.keys(S.files).map(p=>[p,'openFile']):commands,arr=items.filter(x=>x[0].toLowerCase().includes(q.toLowerCase()));$('#palette-list').innerHTML=arr.map(x=>'<button data-action="'+x[1]+'" data-path="'+esc(x[0])+'">'+esc(x[0])+'</button>').join('')||'No results';}
function run(c){if(c==='newFile')createFile();if(c==='newFolder')createFolder();if(c==='files')palette(true);if(c==='save')save();if(c==='saveAll')[...S.dirty].forEach(save);if(c==='search'){S.activity='search';sidebar();}if(c==='explorer')$('#sidebar').classList.toggle('hidden');if(c==='terminal')$('#panel').classList.toggle('hidden');if(c==='split'){S.split=!S.split;mount();}if(c==='close')close(S.active);if(c==='theme')document.body.classList.toggle('light');if(c==='collapse'){S.expanded.clear();sidebar();}if(c==='export'){const text=Object.entries(S.files).map(([p,v])=>'--- '+p+' ---\\n'+v).join('\\n\\n'),url=URL.createObjectURL(new Blob([text],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='workspace-export.txt';a.click();URL.revokeObjectURL(url);}}
function search(q){const h=$('#search-results'),found=[];Object.entries(S.files).forEach(([p,v])=>v.split('\\n').forEach((line,i)=>{if(q&&line.toLowerCase().includes(q.toLowerCase()))found.push({p,line:i+1,text:line});}));h.innerHTML=found.map(x=>'<button data-result="'+esc(x.p)+'" data-line="'+x.line+'"><b>'+esc(x.p)+'</b><small>'+x.line+': '+esc(x.text)+'</small></button>').join('')||'No results';}
function terminal(raw){const o=$('#terminal-output'),write=t=>{const d=document.createElement('p');d.textContent=t;o.append(d);};if(!raw.trim())return;write('➜ '+raw);const [c,...args]=raw.split(/\\s+/),p=args.join(' ');if(c==='clear')o.innerHTML='';else if(c==='help')write('help, pwd, ls, cat <file>, open <file>, date, whoami, clear');else if(c==='pwd')write('/workspace/serakib-workspace');else if(c==='ls')Object.keys(S.files).forEach(write);else if(c==='cat')write(S.files[p]??'File not found');else if(c==='open'&&p in S.files){open(p);write('Opened '+p);}else if(c==='date')write(new Date().toString());else if(c==='whoami')write('serakib');else write('Not available in safe browser terminal. Type help.');o.scrollTop=o.scrollHeight;}
function resize(e,which){e.preventDefault();const start=which==='side'?e.clientX:e.clientY,el=which==='side'?$('#sidebar'):$('#panel'),size=which==='side'?el.offsetWidth:el.offsetHeight;const move=n=>{const d=which==='side'?n.clientX-start:start-n.clientY;el.style[which==='side'?'width':'height']=Math.max(160,Math.min(600,size+d))+'px';};const done=()=>{window.removeEventListener('pointermove',move);S.editors.forEach(x=>x.layout());};window.addEventListener('pointermove',move);window.addEventListener('pointerup',done,{once:true});}
function render(){ $('#app').innerHTML=`
<header class="titlebar">
 <div class="vscode-logo" aria-label="Visual Studio Code"><svg viewBox="0 0 24 24"><path fill="#007acc" d="M17.2 1.5 8.4 9.2 3.1 5.1 1 6.2v11.6l2.1 1.1 5.3-4.1 8.8 7.7 5.8-2.3V3.8zM3.5 8.1l3.6 3.9-3.6 3.9zm6.2 3.9 6.8-5.3v10.6z"/></svg></div>
 <nav class="menu" aria-label="Application menu"><button>File</button><button>Edit</button><button>Selection</button><button>View</button><button>Go</button><button>Run</button><button>Terminal</button><button>Help</button></nav>
 <button class="command-center" id="title-search"><span class="command-search-icon">⌕</span><span>serakib-workspace</span><kbd>Ctrl+P</kbd></button>
 <div class="titlebar-layout" aria-label="Editor layout"><button title="Toggle Primary Side Bar" data-title-action="sidebar"><svg viewBox="0 0 16 16"><rect x="1.5" y="2" width="13" height="12" rx="1" fill="none" stroke="currentColor"/><path d="M5 2v12" stroke="currentColor"/></svg></button><button title="Toggle Panel" data-title-action="panel"><svg viewBox="0 0 16 16"><rect x="1.5" y="2" width="13" height="12" rx="1" fill="none" stroke="currentColor"/><path d="M2 9.5h12" stroke="currentColor"/></svg></button><button title="Toggle Secondary Side Bar" data-layout="secondary"><svg viewBox="0 0 16 16"><rect x="1.5" y="2" width="13" height="12" rx="1" fill="none" stroke="currentColor"/><path d="M11 2v12" stroke="currentColor"/></svg></button></div>
 <div class="window-actions"><button aria-label="Minimize">—</button><button aria-label="Maximize">□</button><button aria-label="Close">×</button></div>
</header>
<div class="workbench">
 <aside class="activity" aria-label="Activity Bar">
  <button data-activity="explorer" class="active" title="Explorer"><svg viewBox="0 0 24 24"><path d="M3 5.5 8 3l5 2.5v15L8 21l-5-2.5zM8 3v18m5-15 8-2v15l-8 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></button>
  <button data-activity="search" title="Search"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="1.6"/></svg></button>
  <button data-activity="git" title="Source Control"><svg viewBox="0 0 24 24"><circle cx="6" cy="5" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="19" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="19" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6 7v10m0-5h6a4 4 0 0 0 4-4V5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
  <button data-activity="extensions" title="Extensions"><svg viewBox="0 0 24 24"><path d="M9 3H4v6h5v2h2V9h2V7h-2V5H9zm4 0v4h2v2h4V3zm-4 10H4v8h8v-8h-3zm6 0v2h2v2h4v-4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></button>
  <span></span><button class="activity-bottom" title="Accounts">◉</button><button class="activity-bottom" title="Manage">⚙</button>
 </aside>
 <aside id="sidebar"><div id="side-content"></div></aside><div id="side-resize"></div>
 <main>
  <div class="editor-tabs"><div id="tabs"></div><div class="editor-actions"><button id="split" title="Split Editor Right">▥</button><button title="More Actions">···</button></div></div>
  <div id="crumb"></div><div id="editor-host"></div><div id="panel-resize"></div>
  <section id="panel"><header><div class="panel-tabs"><button data-panel="problems">PROBLEMS</button><button data-panel="output">OUTPUT</button><button data-panel="debug">DEBUG CONSOLE</button><button data-panel="terminal" class="active">TERMINAL</button></div><div class="panel-actions"><button title="New Terminal">＋</button><button title="Split Terminal">▥</button><button title="Kill Terminal">□</button><button id="maximize-panel" title="Maximize Panel">⌃</button><button id="panel-close" title="Hide Panel">×</button></div></header>
   <div id="terminal-view"><div id="terminal-output"><p class="muted">Browser terminal · safe mode · type help</p></div><form id="terminal-form">› <input id="terminal-input" placeholder="Supported workspace commands"></form></div>
   <div id="problems-view" class="hidden">No diagnostics available in this workspace.</div>
  </section>
  <footer><span class="status-left"><span>⑂ main</span><span>⟳</span><span id="saved">✓ Saved</span></span><span id="position">Ln 1, Col 1</span><span>Spaces: 2</span><span>UTF-8</span><span>LF</span><span id="language">markdown</span><span>◖</span><span>♢</span></footer>
 </main>
</div>
<div id="palette-overlay" class="hidden"><div class="palette"><input id="palette-input" placeholder="Type a command or search files"><div id="palette-list"></div></div></div><div id="context-menu" class="hidden"></div><div id="toast"></div>`;
 sidebar();tabs();$('#crumb').textContent=S.active.split('/').join('  ›  ');mount();events();}
function events(){document.addEventListener('click',e=>{const f=e.target.closest('[data-file]');if(f){open(f.dataset.file);return;}const c=e.target.closest('[data-close]');if(c){e.stopPropagation();close(c.dataset.close);return;}const t=e.target.closest('[data-tab]');if(t){open(t.dataset.tab);return;}const d=e.target.closest('[data-folder]');if(d){const p=d.dataset.folder;S.expanded.has(p)?S.expanded.delete(p):S.expanded.add(p);sidebar();return;}const ac=e.target.closest('[data-activity]');if(ac){S.activity=ac.dataset.activity;$$('[data-activity]').forEach(x=>x.classList.toggle('active',x===ac));sidebar();return;}const cmd=e.target.closest('[data-cmd]');if(cmd){run(cmd.dataset.cmd);return;}const pa=e.target.closest('[data-action]');if(pa){$('#palette-overlay').classList.add('hidden');if(pa.dataset.action==='openFile')open(pa.dataset.path);else run(pa.dataset.action);return;}const cx=e.target.closest('[data-context]');if(cx){const p=S.ctx,a=cx.dataset.context;$('#context-menu').classList.add('hidden');if(a==='open')open(p);if(a==='rename')rename(p);if(a==='delete')remove(p);if(a==='copy')navigator.clipboard?.writeText(p);return;}const r=e.target.closest('[data-result]');if(r){open(r.dataset.result);const n=+r.dataset.line;S.editors[0].revealLineInCenter(n);return;}const pt=e.target.closest('[data-panel]');if(pt){$('#terminal-view').classList.toggle('hidden',pt.dataset.panel!=='terminal');$('#problems-view').classList.toggle('hidden',pt.dataset.panel==='terminal');document.querySelectorAll('[data-panel]').forEach(x=>x.classList.toggle('active',x===pt));return;}if(!e.target.closest('#context-menu'))$('#context-menu').classList.add('hidden');});
$('#side-content').addEventListener('contextmenu',e=>{const f=e.target.closest('[data-file]');if(f){e.preventDefault();context(f.dataset.file,e.clientX,e.clientY);}});
$('#side-content').addEventListener('input',e=>{if(e.target.id==='search-input')search(e.target.value);});
$('#terminal-form').onsubmit=e=>{e.preventDefault();terminal($('#terminal-input').value);$('#terminal-input').value='';};
$('#palette-input').oninput=e=>listPalette(e.target.value);$('#palette-input').onkeydown=e=>{if(e.key==='Escape')$('#palette-overlay').classList.add('hidden');if(e.key==='Enter')$('#palette-list button')?.click();};
$('#title-search').onclick=()=>palette(true);$('#split').onclick=()=>run('split');$('#panel-close').onclick=()=>$('#panel').classList.add('hidden');
$('#side-resize').onpointerdown=e=>resize(e,'side');$('#panel-resize').onpointerdown=e=>resize(e,'panel');
document.addEventListener('keydown',e=>{const m=e.ctrlKey||e.metaKey;if(m&&e.key.toLowerCase()==='s'){e.preventDefault();save();}if(m&&e.key.toLowerCase()==='p'){e.preventDefault();palette(true);}if(m&&e.shiftKey&&e.key.toLowerCase()==='p'){e.preventDefault();palette(false);}if(m&&e.key.toLowerCase()==='b')$('#sidebar').classList.toggle('hidden');if(m&&e.keyCode===192)$('#panel').classList.toggle('hidden');if(e.key==='Escape'){$('#palette-overlay').classList.add('hidden');$('#context-menu').classList.add('hidden');}});}
load();render();

// --- Custom Layout controls inspired by the VS Code workbench ---
const layoutState={secondary:false,sideRight:false,activityPosition:'default',activityHidden:false,panelPosition:'bottom',panelAlign:'center',panelMax:false,zen:false,centered:false,minimap:true,breadcrumbs:true,density:'default',menuOpen:false};
const layoutMenu=document.createElement('div');layoutMenu.id='layout-menu';layoutMenu.className='layout-menu hidden';
layoutMenu.innerHTML='<div class="layout-menu-title">Customize Layout</div><div class="layout-menu-grid"><button data-layout="primary">Primary Side Bar</button><button data-layout="secondary">Secondary Side Bar</button><button data-layout="panel">Panel</button><button data-layout="activity">Activity Bar</button></div><div class="layout-menu-title">Layout</div><button data-layout="zen">Zen Mode</button><button data-layout="centered">Centered Layout</button><button data-layout="fullscreen">Full Screen</button><div class="layout-menu-title">Editor</div><button data-layout="minimap">Toggle Minimap</button><button data-layout="breadcrumbs">Toggle Breadcrumbs</button><div class="layout-menu-title">Layout Density</div><button data-layout="density">Switch Default / Compact</button><div class="layout-menu-title">Panel Position</div><div class="layout-menu-grid"><button data-layout="panel-bottom">Bottom</button><button data-layout="panel-left">Left</button><button data-layout="panel-right">Right</button><button data-layout="panel-top">Top</button></div>';
document.body.append(layoutMenu);
const secondary=document.createElement('aside');secondary.id='secondary-sidebar';secondary.className='hidden';secondary.innerHTML='<div class="side-heading">SECONDARY SIDE BAR <button data-layout="secondary-close">×</button></div><div class="secondary-content"><div class="side-section">OPEN EDITORS</div><div id="secondary-open-editors"></div><div class="side-section">WORKSPACE</div><p class="side-copy">A second view alongside the primary sidebar.</p></div>';
document.querySelector('.workbench').append(secondary);
const layoutButton=document.createElement('button');layoutButton.id='layout-button';layoutButton.title='Customize Layout';layoutButton.textContent='▦';document.querySelector('.titlebar').append(layoutButton);
const layoutCssClass=(name,on)=>document.body.classList.toggle(name,on);
function syncLayout(){
 const wb=document.querySelector('.workbench'),side=document.querySelector('#sidebar'),act=document.querySelector('.activity'),panel=document.querySelector('#panel'),host=document.querySelector('main');
 side.style.order=layoutState.sideRight?'4':'0';act.style.order=layoutState.sideRight?'5':'0';
 secondary.classList.toggle('hidden',!layoutState.secondary);
 secondary.style.order=layoutState.sideRight?'0':'3';
 layoutCssClass('side-right',layoutState.sideRight);
 layoutCssClass('activity-hidden',layoutState.activityHidden);
 layoutCssClass('activity-top',layoutState.activityPosition==='top');
 layoutCssClass('activity-bottom',layoutState.activityPosition==='bottom');
 layoutCssClass('panel-left',layoutState.panelPosition==='left');
 layoutCssClass('panel-right',layoutState.panelPosition==='right');
 layoutCssClass('panel-top',layoutState.panelPosition==='top');
 layoutCssClass('panel-maximized',layoutState.panelMax);
 layoutCssClass('zen-mode',layoutState.zen);
 layoutCssClass('centered-layout',layoutState.centered);
 layoutCssClass('compact-layout',layoutState.density==='compact');
 layoutCssClass('hide-minimap',!layoutState.minimap);
 document.querySelector('#crumb').classList.toggle('hidden',!layoutState.breadcrumbs);
 document.querySelector('#secondary-open-editors').innerHTML=S.open.map(p=>'<button class="tree-row" data-secondary-file="'+esc(p)+'">'+esc(p.split('/').pop())+'</button>').join('');
}
function setPanelPosition(pos){layoutState.panelPosition=pos;const panel=document.querySelector('#panel');panel.style.order=pos==='top'?'0':pos==='bottom'?'3':'2';syncLayout();}
function toggleLayoutMenu(){layoutMenu.classList.toggle('hidden');}
layoutButton.addEventListener('click',e=>{e.stopPropagation();toggleLayoutMenu();});
layoutMenu.addEventListener('click',e=>{
 const b=e.target.closest('[data-layout]');if(!b)return;const a=b.dataset.layout;
 if(a==='primary'){layoutState.sideRight=!layoutState.sideRight;}
 if(a==='secondary'){layoutState.secondary=!layoutState.secondary;}
 if(a==='secondary-close'){layoutState.secondary=false;}
 if(a==='panel')document.querySelector('#panel').classList.toggle('hidden');
 if(a==='activity')layoutState.activityHidden=!layoutState.activityHidden;
 if(a==='zen'){layoutState.zen=!layoutState.zen;}
 if(a==='centered'){layoutState.centered=!layoutState.centered;}
 if(a==='fullscreen'){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();}
 if(a==='minimap'){layoutState.minimap=!layoutState.minimap;}
 if(a==='breadcrumbs'){layoutState.breadcrumbs=!layoutState.breadcrumbs;}
 if(a==='density'){layoutState.density=layoutState.density==='default'?'compact':'default';}
 if(a.startsWith('panel-'))setPanelPosition(a.slice(6));
 syncLayout();layoutMenu.classList.add('hidden');
});
document.addEventListener('click',e=>{if(!e.target.closest('#layout-menu')&&!e.target.closest('#layout-button'))layoutMenu.classList.add('hidden');const f=e.target.closest('[data-secondary-file]');if(f)open(f.dataset.secondaryFile);});
document.querySelectorAll('.menu button').forEach(btn=>btn.addEventListener('click',()=>{
 const label=btn.textContent.trim();
 if(label==='View'){layoutMenu.classList.toggle('hidden');}
 else if(label==='Terminal'){document.querySelector('#panel').classList.remove('hidden');}
 else if(label==='File'){palette(false);}
 else if(label==='Edit'||label==='Selection'||label==='Go'||label==='Run'||label==='Help'){palette(false);}
}));

document.querySelector('#maximize-panel').addEventListener('click',()=>{layoutState.panelMax=!layoutState.panelMax;syncLayout();});
document.querySelector('#side-content').addEventListener('contextmenu',e=>{if(e.target.closest('[data-file]')||e.target.closest('[data-folder]'))return;e.preventDefault();layoutMenu.style.left=e.clientX+'px';layoutMenu.style.top=e.clientY+'px';layoutMenu.classList.remove('hidden');});
syncLayout();

// Layout control follow-up: secondary sidebar close and correct right-side ordering.
secondary.querySelector('[data-layout="secondary-close"]').addEventListener('click',()=>{layoutState.secondary=false;syncLayout();});

document.querySelectorAll('[data-title-action]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.titleAction==='sidebar')$('#sidebar').classList.toggle('hidden');if(b.dataset.titleAction==='panel')$('#panel').classList.toggle('hidden');}));

document.querySelectorAll('.titlebar [data-layout="secondary"]').forEach(b=>b.addEventListener('click',()=>{layoutState.secondary=!layoutState.secondary;syncLayout();}));
