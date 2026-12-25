/* Safe local functions only; no fake server mutations. */
(()=>{
if(!document.getElementById('dash'))return;
const root=document.documentElement;
try{const mode=localStorage.getItem('hive-admin-mode');if(mode==='light'||mode==='dark')root.dataset.mode=mode;}catch{}
function icons(){const light=root.dataset.mode==='light';const t=document.getElementById('theme');if(t)t.textContent=light?'🌙':'☀️';document.querySelectorAll('.mode').forEach(b=>b.textContent=light?'🌙 Dark mode':'☀️ Light mode');}
icons();
document.querySelectorAll('#theme,.mode').forEach(b=>b.addEventListener('click',()=>{setTimeout(()=>{try{localStorage.setItem('hive-admin-mode',root.dataset.mode||'dark');}catch{}icons();},0)}));
const csv=Array.from(document.querySelectorAll('#users button')).find(b=>b.textContent.trim()==='CSV');
if(csv){csv.disabled=true;csv.title='Export unavailable until secure admin API is connected';csv.setAttribute('aria-label','CSV export unavailable in demo');}
})();
