(()=>{
const $=id=>document.getElementById(id);
const defaults=['Train Simulator Classic','Simrail','Train Sim World 7','ZuSi3','Maszyna','Simulatore Treno 6.01','Running Train','JR East Train Simulator'];
const additions=['SubwaySim2','CTS: Tram Simulator'];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let sims=load('simturni_sims',defaults),turns=load('simturni_turns',[]),categories=load('simturni_categories',['Regionali','Intercity','Alta Velocità','Merci']),editing=null;
if(!localStorage.getItem('simturni_extra_sims_v1')){for(const name of additions)if(!sims.some(s=>s.toLowerCase()===name.toLowerCase()))sims.push(name);localStorage.setItem('simturni_extra_sims_v1','1')}
const save=()=>{localStorage.setItem('simturni_sims',JSON.stringify(sims));localStorage.setItem('simturni_turns',JSON.stringify(turns));localStorage.setItem('simturni_categories',JSON.stringify(categories))};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('today').textContent=new Intl.DateTimeFormat('it-IT',{weekday:'short',day:'numeric',month:'short'}).format(new Date());
function options(){$('fSim').innerHTML=sims.map(s=>`<option>${esc(s)}</option>`).join('')}
function categoryOptions(selected='') {const values=[...categories];if(selected&&!values.includes(selected))values.push(selected);$('fCategory').innerHTML='<option value="">Non specificata</option>'+values.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');$('fCategory').value=selected}
function renderCategories() {$('categoryList').innerHTML=categories.map((c,i)=>`<div class="simitem"><b>${esc(c)}</b><button class="action danger" data-category-remove="${i}">Rimuovi</button></div>`).join('')||'<div class="sub">Nessuna categoria. Aggiungine una qui sopra.</div>'}

function stats(){$('total').textContent=turns.length;$('completed').textContent=turns.filter(t=>t.status==='Eseguito').length;$('remaining').textContent=turns.filter(t=>t.status!=='Eseguito').length}
function render(){stats();options();renderCategories();$('simList').innerHTML=sims.map((s,i)=>`<div class="simitem"><div><b>${esc(s)}</b><div class="sub">${turns.filter(t=>t.sim===s).length} turni registrati</div></div><button class="action danger" data-remove="${i}">Rimuovi</button></div>`).join('')||'<div class="empty">Nessun simulatore presente.</div>';
let list=[...turns].sort((a,b)=>b.created-a.created);
const turnCard=t=>`<article class="trip"><div class="triptop"><span class="pill ${t.status==='Eseguito'?'done':'pending'}">${t.status==='Eseguito'?'✓ Eseguito':'◷ Da eseguire'}</span></div><h3>${esc(t.number)}</h3>${t.category?`<div class="category-tag">${esc(t.category)}</div>`:''}<div class="tripinfo"><div><small>Inizio</small><b>${esc(t.start||'--:--')}</b></div><div><small>Fine</small><b>${esc(t.end||'--:--')}</b></div><div><small>🚆 Materiale rotabile</small>${esc(t.stock||'Non specificato')}</div><div><small>🗺 DLC / Tratta</small>${esc(t.route||'Non specificata')}</div></div>${t.notes?`<p class="note">📝 ${esc(t.notes)}</p>`:''}<div class="tripbuttons"><button class="action" data-toggle="${t.id}">${t.status==='Eseguito'?'↶ Da eseguire':'✓ Segna eseguito'}</button><button class="action" data-edit="${t.id}">✎ Modifica</button><button class="action danger" data-delete="${t.id}">Elimina</button></div></article>`;
const groupNames=[...new Set([...sims,...list.map(t=>t.sim)])];const groups=groupNames.map(s=>({sim:s,items:list.filter(t=>t.sim===s)})).filter(g=>g.items.length);
$('turnList').innerHTML=groups.map(g=>`<section class="sim-group"><div class="sim-group-head"><h3>${esc(g.sim)}</h3><span>${g.items.length} ${g.items.length===1?'turno':'turni'}</span></div><div class="sim-group-turns">${g.items.map(turnCard).join('')}</div></section>`).join('')||'<div class="panel empty">🚆<p>Nessun turno trovato.</p><span class="sub">Aggiungi una simulazione con il pulsante qui sopra.</span></div>'}
function close(){$('editor').classList.add('hidden');editing=null}
function show(t=null){editing=t?.id||null;$('turnForm').reset();options();$('editorTitle').textContent=t?'Modifica turno':'Nuovo turno';$('returnFields').classList.add('hidden');categoryOptions(t?.category||'');$('roundTrip').checked=false;['rNumber','rStart','rEnd'].forEach(id=>$(id).required=false);
if(t){$('fSim').value=t.sim;$('fNumber').value=t.number;$('fStart').value=t.start;$('fEnd').value=t.end;$('fCategory').value=t.category||'';$('fStock').value=t.stock||'';$('fRoute').value=t.route||'';$('fStatus').value=t.status;$('fNotes').value=t.notes||'';if(t.returnId){let r=turns.find(x=>x.id===t.returnId);if(r){$('roundTrip').checked=true;$('returnFields').classList.remove('hidden');$('rNumber').value=r.number;$('rStart').value=r.start;$('rEnd').value=r.end;['rNumber','rStart','rEnd'].forEach(id=>$(id).required=true)}}}
$('editor').classList.remove('hidden');$('editor').scrollIntoView({behavior:'smooth',block:'start'})}
$('newTurn').onclick=()=>show();$('closeEditor').onclick=close;$('cancelEditor').onclick=close;
$('roundTrip').onchange=()=>{$('returnFields').classList.toggle('hidden',!$('roundTrip').checked);['rNumber','rStart','rEnd'].forEach(id=>$(id).required=$('roundTrip').checked)};
$('turnForm').onsubmit=e=>{e.preventDefault();let old=turns.find(t=>t.id===editing),id=editing||crypto.randomUUID(),d={id,sim:$('fSim').value,number:$('fNumber').value.trim(),category:$('fCategory').value,start:$('fStart').value,end:$('fEnd').value,stock:$('fStock').value.trim(),route:$('fRoute').value.trim(),status:$('fStatus').value,notes:$('fNotes').value.trim(),created:old?.created||Date.now(),returnId:old?.returnId||null};
if(old?.returnId&&!$('roundTrip').checked){turns=turns.filter(t=>t.id!==old.returnId);d.returnId=null}
if(old)turns=turns.map(t=>t.id===id?d:t);else turns.unshift(d);
if($('roundTrip').checked){let rid=old?.returnId||crypto.randomUUID(),r={...d,id:rid,number:$('rNumber').value.trim(),start:$('rStart').value,end:$('rEnd').value,notes:'Ritorno del turno '+d.number,returnId:id};d.returnId=rid;if(turns.some(t=>t.id===rid))turns=turns.map(t=>t.id===rid?r:t);else turns.unshift(r);turns=turns.map(t=>t.id===id?d:t)}
save();close();render()};
$('turnList').onclick=e=>{let b=e.target.closest('button');if(!b)return;let id=b.dataset.toggle||b.dataset.edit||b.dataset.delete,t=turns.find(x=>x.id===id);if(!t)return;
if(b.dataset.toggle){let status=t.status==='Eseguito'?'Da eseguire':'Eseguito',related=[id,t.returnId,turns.find(x=>x.returnId===id)?.id].filter(Boolean);turns=turns.map(x=>related.includes(x.id)?{...x,status}:x);save();render()}
if(b.dataset.edit!==undefined)show(t);
if(b.dataset.delete!==undefined&&confirm('Eliminare questo turno?'+(t.returnId?' Verrà eliminato anche il ritorno.':''))){turns=turns.filter(x=>x.id!==id&&x.id!==t.returnId&&x.returnId!==id);save();render()}};
$('simList').onclick=e=>{let b=e.target.closest('[data-remove]');if(!b)return;let s=sims[+b.dataset.remove];if(confirm('Rimuovere '+s+' dai simulatori? I turni restano salvati.')){sims=sims.filter(x=>x!==s);save();render()}};
$('addCategory').onclick=()=>{let c=$('newCategory').value.trim();if(!c)return;if(categories.some(x=>x.toLowerCase()===c.toLowerCase()))return alert('Categoria già presente.');categories.push(c);$('newCategory').value='';save();renderCategories();categoryOptions(c)};
$('newCategory').onkeydown=e=>{if(e.key==='Enter'){$('addCategory').click()}};
$('categoryList').onclick=e=>{let b=e.target.closest('[data-category-remove]');if(!b)return;let c=categories[+b.dataset.categoryRemove];if(confirm('Rimuovere la categoria '+c+'? I turni già assegnati manterranno la categoria registrata.')){categories=categories.filter(x=>x!==c);save();renderCategories();categoryOptions($('fCategory').value)}};
$('addSim').onclick=()=>{let s=$('newSim').value.trim();if(!s)return;if(sims.some(x=>x.toLowerCase()===s.toLowerCase()))return alert('Simulatore già presente.');sims.push(s);$('newSim').value='';save();render()};
$('newSim').onkeydown=e=>{if(e.key==='Enter'){$('addSim').click()}};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===b.dataset.view));$('editor').classList.add('hidden')});
render();
})();