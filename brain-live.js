(()=>{'use strict';
const cards=()=>[...document.querySelectorAll('#brain [data-intel]')];
let exchangeRates=null,exchangeDate=null;
const symbols={INR:'₹',PHP:'₱',PKR:'Rs ',USD:'$'};
function selected(){try{return localStorage.getItem('hive-currency')||'INR';}catch{return 'INR';}}
function displayExchange(){const code=selected(),rate=Number(exchangeRates?.[code]);if(!Number.isFinite(rate)||rate<=0)return;set('exchange',symbols[code]+rate.toFixed(code==='USD'?4:2),`1 AED → ${code} · ${exchangeDate||'Reference rate'}`);}
function initSelector(){const el=document.getElementById('hiveCurrency');if(!el)return;el.value=['INR','PHP','PKR','USD'].includes(selected())?selected():'INR';el.addEventListener('change',()=>{try{localStorage.setItem('hive-currency',el.value);}catch{}displayExchange();});}
function set(id,value,foot){const c=cards().find(x=>x.dataset.intel===id);if(!c)return;c.querySelector('[data-value]').textContent=value;c.querySelector('[data-foot]').textContent=foot;}
async function update(){try{const r=await fetch('/api/brain-public');if(!r.ok)throw Error('Feed unavailable');const d=await r.json();
if(d.fuel?.status==='reference')set('petrol',`AED ${Number(d.fuel.special95).toFixed(2)}`,`Special 95 · ${d.fuel.month} reference`);
if(d.gold?.status==='live')set('gold',`AED ${Number(d.gold.aedPerGram24k).toFixed(2)}`,`24K spot /g · ${d.gold.updatedAt?new Date(d.gold.updatedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'Source time unavailable'}`);
if(d.weather?.status==='live')set('weather',`${Number(d.weather.tempC).toFixed(1)}°C`,`Dubai · AQI ${d.weather.aqiScale1to5??'—'}/5 (provider scale)`);
if(d.exchange?.status==='live'){exchangeRates=d.exchange.rates;exchangeDate=d.exchange.date;displayExchange();}
if(d.holidays?.next){const h=d.holidays.next;const date=new Date(h.date+'T12:00:00');set('holidays',date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),h.name+' · fixed date');}
}catch(e){}finally{for(const id of ['petrol','gold','weather','exchange','holidays']){const c=cards().find(x=>x.dataset.intel===id);if(c&&c.querySelector('[data-value]').textContent==='Checking…')set(id,'See source ↗','Live feed unavailable');}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{initSelector();update();});else{initSelector();update();}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
})();