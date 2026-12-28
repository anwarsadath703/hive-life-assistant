(()=>{'use strict';
const brain=document.getElementById('brain'),home=document.getElementById('home');if(!brain||!home)return;
const grid=brain.querySelector('.hive-uae-grid');
if(!document.getElementById('hiveEmergency')){
const card=document.createElement('section');card.id='hiveEmergency';card.className='hive-emergency';
card.innerHTML='<button type="button" class="hive-emergency-head" aria-expanded="false" aria-controls="hiveEmergencyDetails"><span class="hive-siren">🚨</span><span class="hive-emergency-title"><b>Emergency</b><strong>999 · 998 · 997</strong><small>Police · Ambulance · Fire</small></span><span aria-hidden="true">➜</span></button><div id="hiveEmergencyDetails" hidden></div>';
const upcoming=home.querySelector('#upcomingList')?.closest('.box');if(upcoming)upcoming.insertAdjacentElement('afterend',card);else home.append(card);
const services=[['👮 Police','999'],['🚑 Ambulance','998'],['🚒 Fire / Civil Defence','997']];
const detail=card.querySelector('#hiveEmergencyDetails');for(const [name,number] of services){const row=document.createElement('div');row.className='hive-emergency-row';const label=document.createElement('span');label.textContent=name;const link=document.createElement('a');link.href='tel:'+number;link.textContent=number+' · Call';link.setAttribute('aria-label','Call '+name+' at '+number);row.append(label,link);detail.append(row)}

const source=document.createElement('a');source.href='https://u.ae/en/information-and-services/justice-safety-and-the-law/Safety/handling-emergencies';source.target='_blank';source.rel='noopener';source.textContent='UAE Government emergency directory ↗';detail.append(source);
const btn=card.querySelector('button');btn.addEventListener('click',()=>{detail.hidden=!detail.hidden;btn.setAttribute('aria-expanded',String(!detail.hidden))});}
const select=document.getElementById('hiveCurrency');if(select){
const choices=[['NPR','🇳🇵 Nepal'],['EGP','🇪🇬 Egypt'],['MAD','🇲🇦 Morocco'],['BDT','🇧🇩 Bangladesh'],['IRR','🇮🇷 Iran']];for(const [code,label] of choices){if(!select.querySelector('option[value="'+code+'"]')){const opt=document.createElement('option');opt.value=code;opt.textContent=label+' · '+code;select.append(opt)}}
const key='hivePreferredCurrency';let saved='';try{saved=localStorage.getItem(key)||''}catch{}if([...select.options].some(o=>o.value===saved))select.value=saved;
let serial=0;async function refresh(){const code=select.value;try{localStorage.setItem(key,code)}catch{}const box=select.closest('[data-intel="exchange"]');if(!box)return;const label=box.querySelector('.intel-top small');if(label)label.textContent='1 AED → '+code;const value=box.querySelector('[data-value]');const foot=box.querySelector('[data-foot]');const ticket=++serial;if(value)value.textContent='Checking…';try{const r=await fetch('https://api.frankfurter.dev/v2/rates?base=AED&quotes='+encodeURIComponent(code),{cache:'no-store'});if(!r.ok)throw Error('Rate unavailable');const data=await r.json();const entry=Array.isArray(data)?data.find(x=>x.quote===code):null;if(ticket!==serial)return;if(!entry||!Number.isFinite(Number(entry.rate)))throw Error('Rate unavailable');if(value)value.textContent=code+' '+Number(entry.rate).toLocaleString(undefined,{maximumFractionDigits:4});if(foot)foot.textContent='Reference rate · '+entry.date;}catch{if(ticket!==serial)return;if(value)value.textContent='Rate unavailable';if(foot)foot.textContent='Try again later · no estimate shown';}}
select.addEventListener('change',refresh);setTimeout(refresh,600);
}
const holiday=brain.querySelector('[data-intel="holidays"]');if(holiday){const info=document.createElement('span');info.className='hive-holiday-count';const next=new Date(new Date().getFullYear()+1,0,1);const today=new Date();const days=Math.ceil((Date.UTC(next.getFullYear(),0,1)-Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()))/86400000);info.textContent='🎉 New Year’s Day · Jan 1 · In '+days+' day'+(days===1?'':'s');holiday.append(info)}
})();
