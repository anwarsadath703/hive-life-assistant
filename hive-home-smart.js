(()=>{'use strict';if(window.__hiveHomeSmart)return;window.__hiveHomeSmart=true;
const home=()=>document.getElementById('home');let pending=0,successTimer=0;
const visible=()=>{const h=home();return !!(h&&!h.hidden&&h.getClientRects().length)};
const set=(name,on)=>home()?.classList.toggle('hive-home-'+name,!!on);
// Real Home AI requests only; never issue a request ourselves.
const fetchOriginal=window.fetch.bind(window);
window.fetch=function(input,init){const url=typeof input==='string'?input:(input&&input.url)||'';
const ai=visible()&&/\/api\/(?:chat|gemini|groq)(?:[/?#]|$)/i.test(url);
if(!ai)return fetchOriginal(input,init);
pending++;set('thinking',true);let promise;
try{promise=fetchOriginal(input,init)}catch(e){pending--;set('thinking',pending>0);throw e;}
return Promise.resolve(promise).finally(()=>{pending=Math.max(0,pending-1);set('thinking',pending>0)});
};
// Listen only to controls that actually enter a listening state.
const watch=new MutationObserver(()=>{if(!visible()){set('listening',false);return;}
const active=home().querySelector('[aria-pressed="true"][aria-label*="Speak" i], [aria-pressed="true"][aria-label*="mic" i], .listening, [data-listening="true"]');
set('listening',!!active);
});
function init(){const h=home();if(!h)return;watch.observe(h,{subtree:true,attributes:true,attributeFilter:['class','aria-pressed','data-listening','hidden']});
// A completion click produces visual feedback only; the app remains responsible for saving.
h.addEventListener('click',e=>{const el=e.target.closest('input[type="checkbox"],button[aria-label*="complete" i],button[title*="complete" i]');if(!el)return;set('success',true);clearTimeout(successTimer);successTimer=setTimeout(()=>set('success',false),650);});
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
