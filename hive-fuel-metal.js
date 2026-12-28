(()=>{'use strict';
const specs={petrol:[['special95','Special 95'],['super98','Super 98'],['eplus91','E-Plus 91'],['diesel','Diesel']],gold:[['24k','24K Gold'],['22k','22K Gold'],['18k','18K Gold'],['silver','Silver']]};
const stores={petrol:'hiveFuelChoice',gold:'hiveMetalChoice'};
for(const kind of Object.keys(specs)){
 const card=document.querySelector('#brain .hive-intel-card[data-intel="'+kind+'"]');if(!card)continue;
 const value=card.querySelector('.intel-value')||[...card.querySelectorAll('b')].find(el=>/AED/.test(el.textContent));
 const select=document.createElement('select');select.className='hive-v221-select';select.setAttribute('aria-label',kind==='petrol'?'Fuel type':'Metal type');
 for(const [id,label] of specs[kind]){const o=document.createElement('option');o.value=id;o.textContent=label;select.append(o)}
 const saved=localStorage.getItem(stores[kind]);select.value=specs[kind].some(x=>x[0]===saved)?saved:specs[kind][0][0];
 const originalFoot=card.querySelector('.intel-foot');const hint=document.createElement('small');hint.className='hive-v221-status';card.append(select,hint);const subtitle=card.querySelector(".intel-top small");const labels={petrol:" · AED/L",gold:" · AED/gram"};const updateLabel=()=>{if(subtitle)subtitle.textContent=select.selectedOptions[0].textContent+labels[kind]};updateLabel();
 let request=0;
 async function update(){const current=++request;localStorage.setItem(stores[kind],select.value);if(value)value.textContent='Loading…';hint.textContent='Checking source';if(originalFoot)originalFoot.textContent=select.selectedOptions[0].textContent+' · Checking source';
 try{const response=await fetch('/api/brain-prices?type='+(kind==='petrol'?'fuel':'metal')+'&grade='+encodeURIComponent(select.value));const data=await response.json();if(current!==request)return;
 if(!response.ok||!Number.isFinite(Number(data.price))||Number(data.price)<=0)throw Error('unavailable');
 if(value)value.textContent='AED '+Number(data.price).toFixed(2);const reference=(kind==='petrol'?'December 2026 reference':'Spot reference');
   const selectedName=select.selectedOptions[0].textContent;
   const updated=data.updatedAt?new Date(data.updatedAt).toLocaleDateString():'';
   hint.textContent=reference+' · '+(data.unit||'AED')+(updated?' · '+updated:'');
   if(originalFoot)originalFoot.textContent=selectedName+' · '+reference+(updated?' · '+updated:'');
 }catch{if(current!==request)return;if(value)value.textContent='Rate unavailable';hint.textContent='Source not connected or unavailable';if(originalFoot)originalFoot.textContent=select.selectedOptions[0].textContent+' · Rate unavailable';}}
 select.addEventListener('click',e=>{e.stopPropagation()});select.addEventListener('change',e=>{e.stopPropagation();updateLabel();update()});
 card.addEventListener('click',e=>{if(e.target===select||select.contains(e.target))e.preventDefault()});
 update();
}
})();