/* HIVE_ Brain public data enhancement: no personal information or AI calls. */
(()=>{'use strict';
 const cards=[...document.querySelectorAll('#brain .hive-intel-card, #brain [data-intel], #brain .brain-intel-card')];
 function findCard(word){return cards.find(c=>((c.dataset.intel||'')+' '+(c.textContent||'')).toLowerCase().includes(word));}
 function add(card,id,text){if(!card)return;let el=card.querySelector('[data-hive-live="'+id+'"]');if(!el){el=document.createElement('div');el.dataset.hiveLive=id;el.style.cssText='margin-top:8px;color:#53e0e8;font-size:.88em;line-height:1.4';card.appendChild(el);}el.textContent=text;}
 async function refresh(){try{const response=await fetch('/api/brain-public',{cache:'no-store'});if(!response.ok)throw Error('feed');const feed=await response.json();const exchange=findCard('exchange');if(feed.exchange?.status==='live'){const x=feed.exchange;add(exchange,'exchange',`1 AED = ${x.rates.INR?.toFixed(2)||'—'} INR · ${x.rates.PHP?.toFixed(2)||'—'} PHP · ${x.rates.PKR?.toFixed(2)||'—'} PKR | Rate date: ${x.date||'unknown'}`);}else add(exchange,'exchange','Rates temporarily unavailable · Tap for source');if(feed.weather?.status==='live') {const w=feed.weather;add(findCard('weather'),'weather',`${Number(w.tempC).toFixed(1)}°C · ${w.description||'Dubai'} · Air quality index ${w.aqiScale1to5??'—'}/5 (OpenWeather scale)`);}
 if(feed.gold?.status==='live')add(findCard('gold'),'gold',`24K spot: AED ${Number(feed.gold.aedPerGram24k).toFixed(2)}/g · ${feed.gold.updatedAt||'Source time unavailable'} · Not retail price`);
 if(feed.holidays?.next)add(findCard('holidays'),'holidays',`${feed.holidays.next.name} · ${feed.holidays.next.date} (fixed-date holiday)`);
 const fuel=findCard('petrol')||findCard('fuel');if(feed.fuel?.status==='reference')add(fuel,'fuel',`Special 95: AED ${feed.fuel.special95.toFixed(2)}/L · ${feed.fuel.month} reference (not live)`);}catch(e){add(findCard('exchange'),'exchange','Live rates unavailable · Tap for source');}}
 function init(){refresh();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
