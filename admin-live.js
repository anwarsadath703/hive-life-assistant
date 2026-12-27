(() => {
'use strict';
const $=id=>document.getElementById(id);
const SUPABASE_URL='https://uyfktllbknsfeseapowe.supabase.co';
const SUPABASE_KEY='sb_publishable_AatDmsvJB-JnjzZotBwXRg_XmnJMc8v';
let sb, directory=[];
const login=$('hiveAdminGate');
const status=$('hiveGateMessage');
const setStatus=s=>{status.textContent=s};
const replace=(selector,value)=>{const el=document.querySelector(selector);if(el)el.textContent=value};
const unavailable=()=>{
  document.querySelectorAll('#over .grid .card .n').forEach(e=>e.textContent='—');
  document.querySelectorAll('#over .grid .trend').forEach(e=>e.textContent='Not tracked');
  document.querySelectorAll('#ai .donut b,#ai .key,#ai .bar + div,#ai .row b').forEach(e=>e.textContent='—');
  document.querySelectorAll('#health .ok').forEach(e=>{e.textContent='Not verified';e.className='soft'});
  document.querySelectorAll('#over svg').forEach(e=>e.replaceWith(Object.assign(document.createElement('p'),{textContent:'Activity history not connected.'})));
  document.querySelectorAll('#over .activity .row,#health .card:last-child .row').forEach(e=>e.remove());
  document.querySelectorAll('#over .card:not(.grid .card) .row b').forEach(e=>e.textContent='—');
  replace('#status','Live data is not loaded yet.');
  replace('#over .note','');
  // All demo notification and settings actions stay disabled.
  for(const id of ['test','all','yes']){const b=$(id);if(b){b.disabled=true;b.title='Broadcast backend not connected';}}
  document.querySelectorAll('#settings [data-done],#users .card button').forEach(b=>{b.disabled=true;b.title='Not connected';});
  document.querySelectorAll('#notify .card:last-child .row b,#notify .card:last-child .row small,#ai .bar span').forEach(e=>{if(e.tagName==='SPAN')e.style.width='0%';else e.textContent='—'});
  document.querySelectorAll('#ai .card').forEach(c=>{if(!c.querySelector('h2'))return;});
  document.querySelectorAll('#settings input[type=number]').forEach(e=>{e.value='';e.disabled=true;e.placeholder='Not connected';});
  document.querySelectorAll('#notify .preview').forEach(e=>e.setAttribute('aria-label','Preview only, sending disabled'));
  document.querySelectorAll('#health .card:last-child .row').forEach(e=>e.remove());
};
function drawUsers(){
  const q=($('q')?.value||'').trim().toLowerCase();const list=$('list');list.replaceChildren();
  const matches=directory.filter(u=>String(u.email||'').toLowerCase().includes(q)||String(u.id||'').toLowerCase().includes(q)).slice(0,100);
  for(const u of matches){const row=document.createElement('div');row.className='row';const t=document.createElement('span');t.textContent=u.email||'(no email)';const detail=document.createElement('small');detail.textContent=`Joined ${u.createdAt?.slice(0,10)||'unknown'} · Last sign-in ${u.lastSignInAt?.slice(0,10)||'unknown'}`;t.append(document.createElement('br'),detail);row.append(t);list.append(row);}
  if(!matches.length)list.textContent='No matching accounts.';
  $('msg').textContent=`Showing ${matches.length} of ${directory.length} registered accounts.`;
}
function renderAI(info){
  const area=$('ai');if(!area)return;
  area.replaceChildren();
  const card=document.createElement('div');card.className='card';
  const heading=document.createElement('h2');heading.textContent='AI activity · last 7 days';card.append(heading);
  const description=document.createElement('p');description.className='soft';
  if(!info?.available){description.textContent=info?.note||'Usage records not connected.';card.append(description);area.append(card);return;}
  description.textContent='Recorded usage events, UTC. Not provider token usage or billing.';card.append(description);
  const summary=document.createElement('div');summary.className='row';
  const left=document.createElement('span');left.textContent='Events today';
  const value=document.createElement('b');value.textContent=String(info.today);
  summary.append(left,value);card.append(summary);
  const failed=document.createElement('div');failed.className='row';
  const fl=document.createElement('span');fl.textContent='Recorded failures today';
  const fv=document.createElement('b');fv.textContent=String(info.failedToday);
  failed.append(fl,fv);card.append(failed);
  const seven=document.createElement('div');seven.className='row';
  const sl=document.createElement('span');sl.textContent='Events, last 7 days';
  const sv=document.createElement('b');sv.textContent=String(info.total)+(info.partial?' (partial)':'');
  seven.append(sl,sv);card.append(seven);
  const max=Math.max(1,...info.days.map(d=>d.total));
  const chart=document.createElement('div');chart.className='hive-ai-days';
  for(const d of info.days){
    const item=document.createElement('div');item.className='hive-ai-day';
    const num=document.createElement('b');num.textContent=String(d.total);
    const bar=document.createElement('div');bar.className='hive-ai-track';
    const fill=document.createElement('div');fill.className='hive-ai-fill';fill.style.height=(100*d.total/max)+'%';bar.append(fill);
    const label=document.createElement('small');label.textContent=d.date.slice(5);
    item.append(num,bar,label);chart.append(item);
  }
  card.append(chart);
  const subtitle=document.createElement('h3');subtitle.textContent='Recorded event types';card.append(subtitle);
  const entries=Object.entries(info.types||{}).sort((a,b)=>b[1]-a[1]);
  if(!entries.length){const none=document.createElement('p');none.textContent='No events in this period.';card.append(none);}
  for(const [type,count] of entries.slice(0,15)){
    const row=document.createElement('div');row.className='row';
    const name=document.createElement('span');name.textContent=type;
    const amount=document.createElement('b');amount.textContent=String(count);
    row.append(name,amount);card.append(row);
  }
  const note=document.createElement('p');note.className='soft';
  note.textContent='Gemini vs Groq request counts and token costs: not tracked by these records. Provider quotas must be checked separately.';
  card.append(note);area.append(card);
}
async function load(){
  const {data:{session}}=await sb.auth.getSession();if(!session){setStatus('Please sign in.');return;}
  setStatus('Verifying administrator access…');
  const r=await fetch('/api/admin-overview',{headers:{Authorization:`Bearer ${session.access_token}`},cache:'no-store'});
  const data=await r.json().catch(()=>({}));
  if(!r.ok){setStatus(data.error||`Admin access unavailable (${r.status})`);return;}
  directory=data.users||[];
  login.hidden=true;document.documentElement.classList.add('hive-admin-authorized');
  const cards=document.querySelectorAll('#over .grid .card .n');
  if(cards[0])cards[0].textContent=String(data.totalUsers);
  if(cards[2])cards[2].textContent=String(data.newToday);
  replace('#status',`Verified admin · Updated ${new Date(data.generatedAt).toLocaleString()} · registrations counted in UTC`);
  const note=document.querySelector('.note');if(note)note.textContent='Verified registration data · Other metrics require tracking';
  drawUsers();
  renderAI(data.ai);
  const refresh=$('hiveAdminRefresh');if(refresh)refresh.disabled=false;

}
async function start(){
  unavailable();
  if(!window.supabase){setStatus('Supabase SDK unavailable.');return;}
  sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  $('q').addEventListener('input',drawUsers);
  $('hiveLoginForm').addEventListener('submit',async e=>{e.preventDefault();setStatus('Signing in…');const {error}=await sb.auth.signInWithPassword({email:$('hiveLoginEmail').value.trim(),password:$('hiveLoginPassword').value});$('hiveLoginPassword').value='';if(error){setStatus(error.message);return;}await load();});
  $('hiveAdminSignOut').addEventListener('click',async()=>{await sb.auth.signOut();document.documentElement.classList.remove('hive-admin-authorized');login.hidden=false;directory=[];setStatus('Signed out.');});
  $('hiveAdminRefresh')?.addEventListener('click',async()=>{const b=$('hiveAdminRefresh');b.disabled=true;try{await load();}catch{setStatus('Refresh failed. Please retry.');b.disabled=false;}});
  await load();
}
start().catch(()=>setStatus('Unable to initialize Admin.'));
})();
