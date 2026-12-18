const KEY='vertrieb_app_v1';
const DEFAULT={people:[],rates:{recruit:400,diff:600,own:500},payments:{}};
let state=load();
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(Number(n)||0);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
function load(){try{return {...structuredClone(DEFAULT),...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{return structuredClone(DEFAULT)}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function mentorNames(){return state.people.filter(p=>p.isMentor).map(p=>p.name)}
function statsFor(p){const recruits=state.people.filter(x=>x.referrer===p.name).length;const mentor=mentorNames().includes(p.name);const refMentor=mentorNames().includes(p.referrer);return {recruits,mentor,refMentor,stage:recruits>=2?2:1,onboarding:recruits>=2};}
function commissionItems(){
 const rows=[];
 state.people.forEach(p=>{
  const s=statsFor(p);
  // Excel rules: mentor person => 600 EUR differential + 400 EUR future-rep commission.
  if(s.mentor){
   rows.push({id:`${p.id}-diff`,person:p.name,beneficiary:p.referrer||'—',type:'Differenzprovision',amount:+state.rates.diff||0,reason:'Person ist als Mentor geführt.'});
   rows.push({id:`${p.id}-future`,person:p.name,beneficiary:p.name,type:'Provision zukünftiger Vertriebler',amount:+state.rates.recruit||0,reason:'Person ist als Mentor geführt.'});
  }
  if(p.forMentor&&s.refMentor){
   rows.push({id:`${p.id}-own`,person:p.name,beneficiary:p.referrer,type:'Eigene Provision',amount:+state.rates.own||0,reason:'Anwerbung für Mentor selbst; Anwerber ist Mentor.'});
  }
 });
 return rows.map(r=>({...r,paid:!!state.payments[r.id]}));
}
function goto(view){$$('.view').forEach(x=>x.classList.toggle('active',x.id===`view-${view}`));$$('.nav-link').forEach(x=>x.classList.toggle('active',x.dataset.view===view));$('#page-title').textContent=({dashboard:'Übersicht',people:'Vertriebler',structure:'Mentorstruktur',commissions:'Provisionen',settings:'Einstellungen'})[view];if(view==='people')renderPeople();if(view==='structure')renderTree();if(view==='commissions')renderCommissions();if(view==='settings')fillSettings();window.scrollTo(0,0)}
function render(){
 const mentors=mentorNames(), items=commissionItems(),open=items.filter(x=>!x.paid).reduce((a,x)=>a+x.amount,0),paid=items.filter(x=>x.paid).reduce((a,x)=>a+x.amount,0);
 $('#stat-people').textContent=state.people.length;$('#stat-mentors').textContent=mentors.length;$('#stat-open').textContent=money(open);$('#stat-paid').textContent=money(paid);
 $('#bar-open-label').textContent=money(open);$('#bar-paid-label').textContent=money(paid);let max=Math.max(open,paid,1);$('#bar-open').style.width=(open/max*100)+'%';$('#bar-paid').style.width=(paid/max*100)+'%';$('#bar-paid').classList.add('paid');
 const recent=[...state.people].sort((a,b)=>(b.created||'').localeCompare(a.created||'')).slice(0,5);
 $('#recent-list').innerHTML=recent.length?recent.map(p=>`<div class="compact-row"><div class="person-chip"><div class="avatar">${esc(initials(p.name))}</div><div><b>${esc(p.name)}</b><div class="muted">Angeworben von ${esc(p.referrer||'—')}</div></div></div><span class="muted">${statsFor(p).mentor?'Mentor':'Vertriebler'}</span></div>`).join(''):'<div class="empty">Noch keine Personen erfasst.</div>';
 const openRows=items.filter(x=>!x.paid).slice(0,6);$('#dashboard-open').innerHTML=renderCommissionTable(openRows,false);
 $('#people-count').textContent=state.people.length+' Personen';
}
function renderPeople(){
 const q=($('#people-search').value||'').toLowerCase();
 const arr=state.people.filter(p=>(p.name+' '+p.referrer).toLowerCase().includes(q));
 $('#people-table').innerHTML=arr.length?`<table><thead><tr><th>Name</th><th>Angeworben von</th><th>Anwerbungen</th><th>Stufe</th><th>Mentorstatus</th><th>Onboarding</th><th></th></tr></thead><tbody>${arr.map(p=>{let s=statsFor(p);return `<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.referrer||'—')}</td><td>${s.recruits}</td><td>Stufe ${s.stage}</td><td><span class="status ${s.mentor?'yes':'no'}">${s.mentor?'Mentor':'Nein'}</span></td><td><span class="status ${s.onboarding?'yes':'no'}">${s.onboarding?'Ja':'Nein'}</span></td><td><div class="row-actions"><button class="mini-btn" data-edit="${p.id}">Bearbeiten</button><button class="mini-btn" data-delete="${p.id}">Löschen</button></div></td></tr>`}).join('')}</tbody></table>`:'<div class="empty-state">Keine passenden Personen gefunden. Lege den ersten Vertriebler an.</div>';
 $('#people-table').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openPerson(b.dataset.edit));$('#people-table').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deletePerson(b.dataset.delete));
}
function renderTree(){
 const filter=$('#mentor-filter').value;const mentors=mentorNames();$('#mentor-filter').innerHTML='<option value="">Alle Mentoren</option>'+mentors.map(m=>`<option ${filter===m?'selected':''} value="${esc(m)}">${esc(m)}</option>`).join('');
 const roots=state.people.filter(p=>!p.referrer||!state.people.some(x=>x.name===p.referrer));const shown=filter?state.people.filter(p=>p.name===filter):roots;
 const html=shown.map(p=>{const children=state.people.filter(x=>x.referrer===p.name);return `<div class="tree-root"><div class="tree-person"><div class="avatar">${esc(initials(p.name))}</div><div><b>${esc(p.name)}</b> ${mentorNames().includes(p.name)?'<span class="status yes">Mentor</span>':''}<div class="muted">${children.length} direkt angeworbene Person(en)</div></div></div>${children.length?`<div class="tree-children">${children.map(c=>`<div class="tree-child"><span>${esc(c.name)}</span><span class="muted">${statsFor(c).recruits} Anwerbung(en)</span></div>`).join('')}</div>`:'<div class="muted" style="margin:12px 0 0 42px">Noch keine direkt angeworbenen Personen.</div>'}</div>`}).join('');
 $('#tree').innerHTML=html||'<div class="empty-state">Noch keine Mentorstruktur vorhanden.</div>';
}
function renderCommissionTable(rows,actions=true){return rows.length?`<table><thead><tr><th>Begünstigter</th><th>Bezug zu</th><th>Provisionsart</th><th>Betrag</th><th>Status</th>${actions?'<th>Aktion</th>':''}</tr></thead><tbody>${rows.map(x=>`<tr><td><b>${esc(x.beneficiary)}</b></td><td>${esc(x.person)}</td><td>${esc(x.type)}</td><td><b>${money(x.amount)}</b></td><td><span class="status ${x.paid?'paid':'open'}">${x.paid?'Ausgezahlt':'Offen'}</span></td>${actions?`<td><button class="mini-btn" data-pay="${x.id}">${x.paid?'Zurücksetzen':'Als bezahlt markieren'}</button></td>`:''}</tr>`).join('')}</tbody></table>`:'<div class="empty-state">Aktuell sind keine Provisionen berechnet.</div>'}
function renderCommissions(){const items=commissionItems(),open=items.filter(x=>!x.paid).reduce((a,x)=>a+x.amount,0),paid=items.filter(x=>x.paid).reduce((a,x)=>a+x.amount,0);$('#comm-open').textContent=money(open);$('#comm-paid').textContent=money(paid);$('#comm-total').textContent=money(open+paid);$('#commission-table').innerHTML=renderCommissionTable(items,true);$('#commission-table').querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{state.payments[b.dataset.pay]=!state.payments[b.dataset.pay];save();renderCommissions()})}
function fillSettings(){$('#rate-recruit').value=state.rates.recruit;$('#rate-diff').value=state.rates.diff;$('#rate-own').value=state.rates.own}
function openPerson(id=''){
 const p=state.people.find(x=>x.id===id);$('#person-form').reset();$('#person-error').textContent='';$('#person-id').value=p?.id||'';$('#modal-title').textContent=p?'Vertriebler bearbeiten':'Vertriebler anlegen';$('#person-name').value=p?.name||'';$('#person-date').value=p?.date||'';$('#person-for-mentor').checked=!!p?.forMentor;$('#person-is-mentor').checked=!!p?.isMentor;$('#person-note').value=p?.note||'';
 $('#person-referrer').innerHTML='<option value="">— Kein Anwerber —</option>'+state.people.filter(x=>x.id!==id).map(x=>`<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('');$('#person-referrer').value=p?.referrer||'';$('#person-modal').hidden=false;$('#person-name').focus();
}
function closePerson(){$('#person-modal').hidden=true}
function deletePerson(id){const p=state.people.find(x=>x.id===id);if(!p)return;if(!confirm(`„${p.name}“ wirklich löschen? Zugeordnete Personen bleiben erhalten, verlieren aber ihre Zuordnung nicht automatisch.`))return;state.people=state.people.filter(x=>x.id!==id);save();renderPeople();toast('Person gelöscht.')}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)}
function download(name,data,type='application/json'){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function backup(){download('vertriebsverwaltung-backup.json',JSON.stringify(state,null,2))}
$$('.nav-link').forEach(b=>b.addEventListener('click',()=>goto(b.dataset.view)));
$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>goto(b.dataset.goto)));
$('#addTopBtn').onclick=$('#addPersonBtn').onclick=()=>openPerson();
$('#closeModal').onclick=$('#cancelModal').onclick=closePerson;
$('#person-modal').addEventListener('click',e=>{if(e.target.id==='person-modal')closePerson()});
$('#person-form').addEventListener('submit',e=>{e.preventDefault();const id=$('#person-id').value,name=$('#person-name').value.trim(),referrer=$('#person-referrer').value;if(!name)return;const duplicate=state.people.find(x=>x.name.toLowerCase()===name.toLowerCase()&&x.id!==id);if(duplicate){$('#person-error').textContent='Dieser Name ist bereits vorhanden. Bitte unterscheide die Personen eindeutig.';return}if(referrer===name){$('#person-error').textContent='Eine Person kann sich nicht selbst als Anwerber eintragen.';return}const old=state.people.find(x=>x.id===id);const p={id:id||crypto.randomUUID(),name,referrer,date:$('#person-date').value,forMentor:$('#person-for-mentor').checked,isMentor:$('#person-is-mentor').checked,note:$('#person-note').value,created:old?.created||new Date().toISOString()};if(old)state.people=state.people.map(x=>x.id===id?p:x);else state.people.push(p);save();closePerson();renderPeople();toast('Vertriebler gespeichert.')});
$('#people-search').addEventListener('input',renderPeople);
$('#mentor-filter').addEventListener('change',renderTree);
$('#settings-form').addEventListener('submit',e=>{e.preventDefault();state.rates={recruit:Number($('#rate-recruit').value),diff:Number($('#rate-diff').value),own:Number($('#rate-own').value)};save();toast('Provisionswerte gespeichert.')});
$('#exportBtn').onclick=backup;$('#backupBtn').onclick=backup;
$('#restoreInput').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.people)||!data.rates)throw Error('Ungültiges Backup');if(confirm('Aktuelle Daten durch das Backup ersetzen?')){state=data;save();toast('Backup eingespielt.')}}catch(err){alert('Backup konnte nicht gelesen werden: '+err.message)}e.target.value=''});
$('#resetBtn').onclick=()=>{if(confirm('Wirklich alle Vertriebler, Einstellungen und Zahlungsdaten löschen? Diese Aktion kann nicht rückgängig gemacht werden.')){state=structuredClone(DEFAULT);save();toast('Alle Daten gelöscht.')}};
$('#printBtn').onclick=()=>window.print();
render();goto('dashboard');
