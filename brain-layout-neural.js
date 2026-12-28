(()=>{'use strict';
const root=document.getElementById('brain');if(!root)return;
if(window.__hiveBrainNeuralController){window.__hiveBrainNeuralController.destroy();}
const old=root.querySelector('#hiveBrainLivingCanvas');if(old)old.remove();
const canvas=document.createElement('canvas');canvas.id='hiveBrainLivingCanvas';canvas.setAttribute('aria-hidden','true');root.prepend(canvas);
const ctx=canvas.getContext('2d');if(!ctx)return;
let points=[],width=0,height=0,frame=0,raf=0,visible=false,last=0;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function size(){const r=root.getBoundingClientRect();const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(root.scrollHeight));if(w===width&&h===height)return;width=w;height=h;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);canvas.style.height=h+'px';ctx.setTransform(d,0,0,d,0,0);points=Array.from({length:100},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5}));}
function draw(ts){raf=0;if(!visible)return;if(ts-last<38){raf=requestAnimationFrame(draw);return;}last=ts;size();ctx.clearRect(0,0,width,height);ctx.lineWidth=1.5;for(let i=0;i<points.length;i++){const a=points[i];if(!reduced.matches){a.x+=a.vx;a.y+=a.vy;if(a.x<2||a.x>width-2)a.vx*=-1;if(a.y<2||a.y>height-2)a.vy*=-1;a.x=Math.max(2,Math.min(width-2,a.x));a.y=Math.max(2,Math.min(height-2,a.y));}for(let j=i+1;j<points.length;j++){const b=points[j],dx=a.x-b.x,dy=a.y-b.y,dist=Math.hypot(dx,dy);if(dist<160){ctx.strokeStyle='#22d3ee';ctx.globalAlpha=(1-dist/160)*.8;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}ctx.globalAlpha=1;ctx.fillStyle='#22d3ee';ctx.beginPath();ctx.arc(a.x,a.y,2.6,0,Math.PI*2);ctx.fill();}if(!reduced.matches)raf=requestAnimationFrame(draw);}
function sync(){const active=!document.hidden&&!root.hidden&&root.getClientRects().length>0;visible=active;if(!active){if(raf)cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,width,height);}else if(!raf){last=0;raf=requestAnimationFrame(draw);}}
const observer=new MutationObserver(sync);observer.observe(root,{attributes:true,attributeFilter:['hidden','style','class']});const onResize=()=>{width=0;sync()};const onNav=()=>setTimeout(sync,80);
document.addEventListener('visibilitychange',sync);window.addEventListener('resize',onResize);
reduced.addEventListener?.('change',sync);
const navButtons=[...document.querySelectorAll('nav button')];navButtons.forEach(b=>b.addEventListener('click',onNav));
const timer=setInterval(()=>{if(!document.hidden)sync()},1500);
window.__hiveBrainNeuralController={destroy(){visible=false;if(raf)cancelAnimationFrame(raf);clearInterval(timer);observer.disconnect();document.removeEventListener('visibilitychange',sync);window.removeEventListener('resize',onResize);reduced.removeEventListener?.('change',sync);navButtons.forEach(b=>b.removeEventListener('click',onNav));canvas.remove();}};
sync();
})();
