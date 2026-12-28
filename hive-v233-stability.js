(()=>{'use strict';if(window.__hiveV233)return;window.__hiveV233=true;
const findEmergency=()=>{const brain=document.getElementById('brain');if(!brain)return null;return [...brain.querySelectorAll('button,div,section,article')].filter(e=>e.textContent?.includes('Emergency')&&/999/.test(e.textContent)&&/998/.test(e.textContent)&&/997/.test(e.textContent)).sort((a,b)=>a.textContent.length-b.textContent.length)[0]||null};
function move(){const home=document.getElementById('home'),brain=document.getElementById('brain');if(!home||!brain)return;const card=findEmergency()||document.querySelector('#home [data-hive-emergency="true"]');if(!card)return;const upcoming=[...home.querySelectorAll('h1,h2,h3,h4')].find(e=>/Upcoming Renewals/i.test(e.textContent||''));const host=upcoming?.closest('.box,.panel,.card,section')||home.querySelector('#upcomingList')?.parentElement;card.dataset.hiveEmergency='true';card.classList.add('hive-v233-emergency');if(host&&host.parentElement){host.insertAdjacentElement('afterend',card)}else home.append(card);card.hidden=false;card.style.display='';
// Keep existing click handler/expanded details and tap-to-call behavior; only relocate DOM node.
}
function start(){move();let timer=setInterval(()=>{move();if(document.querySelector('#home [data-hive-emergency="true"]'))clearInterval(timer)},1200);setTimeout(()=>clearInterval(timer),20000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
