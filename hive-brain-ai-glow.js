(()=>{'use strict';
if(window.__hiveBrainGlowInstalled)return;window.__hiveBrainGlowInstalled=true;
const nativeFetch=window.fetch.bind(window);let active=0;
window.fetch=function(input,init){
 const url=typeof input==='string'?input:(input&&input.url)||'';
 const brain=document.getElementById('brain');
 const isChat=/\/api\/chat(?:[?#]|$)/i.test(url)&&brain&&!brain.hidden&&brain.getClientRects().length>0;
 if(!isChat)return nativeFetch(input,init);
 active++;brain.classList.add('hive-ai-thinking');
 let result;try{result=nativeFetch(input,init);}catch(err){if(!--active)brain.classList.remove('hive-ai-thinking');throw err;}
 return Promise.resolve(result).finally(()=>{active=Math.max(0,active-1);if(!active)brain.classList.remove('hive-ai-thinking');});
};
})();
