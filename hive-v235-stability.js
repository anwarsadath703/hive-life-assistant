(()=>{'use strict';if(window.__hiveV235)return;window.__hiveV235=true;
const ready=()=>{
 const input=document.getElementById('q'),mic=document.getElementById('brainVoice'),form=document.getElementById('chatform');
 if(input&&mic&&form){
  // Capture the existing microphone control and stop its active session before typing.
  const stop=()=>{if(mic.getAttribute('aria-pressed')==='true'||/stop listening/i.test(mic.getAttribute('aria-label')||'')||mic.textContent.trim()==='⏹')mic.click();};
  input.addEventListener('pointerdown',stop,{capture:true});
  input.addEventListener('focus',stop,{capture:true});
  form.addEventListener('submit',stop,{capture:true});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey)stop()},{capture:true});
 }
 const home=document.getElementById('home'),brain=document.getElementById('brain');
 if(home&&brain){
  const relocate=()=>{const cards=[...brain.querySelectorAll('article,section,div,button')].filter(e=>{const t=e.textContent||'';return /Emergency/i.test(t)&&/999/.test(t)&&/998/.test(t)&&/997/.test(t)}).sort((a,b)=>(a.textContent||'').length-(b.textContent||'').length);const card=cards[0];if(!card)return;card.classList.add('hive-v235-emergency');const target=home.querySelector('#upcomingList')?.closest('.box')||home.querySelector('#upcomingList');if(target&&card.previousElementSibling!==target)target.insertAdjacentElement('afterend',card);};
  relocate();let n=0;const interval=setInterval(()=>{relocate();if(++n>=20)clearInterval(interval)},900);
 }
};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
