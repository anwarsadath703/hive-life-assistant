(()=>{'use strict';
const home=document.getElementById('home'),greet=home?.querySelector('.greet');
if(greet){const clock=document.createElement('time');clock.className='hive-robot-clock';clock.setAttribute('aria-label','Local time');greet.append(clock);
 const tick=()=>{const d=new Date();clock.textContent=d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit',hour12:false});clock.dateTime=d.toISOString()};tick();setInterval(()=>{if(!document.hidden)tick()},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});}
const brain=document.getElementById('brain'),chat=document.getElementById('chat');let wasVisible=false;
function sync(){if(!brain||!chat)return;const visible=!brain.hidden;if(!visible&&wasVisible){chat.replaceChildren();}wasVisible=visible;}
if(brain){new MutationObserver(sync).observe(brain,{attributes:true,attributeFilter:['hidden']});sync();}
})();