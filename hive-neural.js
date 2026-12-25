/* HIVE_ original-style floating neural network. Same visual motion on Admin and customer app. */
(()=>{
'use strict';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const admin=!!document.getElementById('dash');
const brain=document.getElementById('brain');
if(!admin&&!brain)return;
let canvas=document.getElementById('neural')||document.getElementById('brainNeuralCanvas');
if(!canvas){canvas=document.createElement('canvas');canvas.id='neural';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);}
// The animation covers the entire app, not just the Brain tab.
const host=admin?document.body:brain;
if(canvas.parentElement!==host)host.prepend(canvas);
canvas.style.cssText=(admin?'position:fixed;':'position:absolute;')+'inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:'+(admin?'.45':'.95');
if(!admin){brain.style.position='relative';brain.style.isolation='isolate';}
const ctx=canvas.getContext('2d');if(!ctx)return;
let w=0,h=0,particles=[],frame=0,running=false,last=0;
const mobile=matchMedia('(max-width:600px)').matches;
const count=mobile?(admin?30:55):(admin?42:70);
const interval=1000/(mobile?24:30);
function size(){const scale=Math.min(devicePixelRatio||1,2);const rect=admin?{width:innerWidth,height:innerHeight}:brain.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);if(!particles.length){particles=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6}));}else{particles.forEach(p=>{p.x=Math.max(0,Math.min(w,p.x));p.y=Math.max(0,Math.min(h,p.y));});}}
function draw(now){if(!running)return;frame=requestAnimationFrame(draw);if(now-last<interval)return;last=now;
ctx.clearRect(0,0,w,h);
const light=document.documentElement.dataset.theme==='light'||document.documentElement.dataset.mode==='light';const rgb=light?'14,116,144':'34,211,238';
for(let i=0;i<particles.length;i++){
const a=particles[i];a.x+=a.vx;a.y+=a.vy;
if(a.x<=0||a.x>=w)a.vx*=-1;if(a.y<=0||a.y>=h)a.vy*=-1;
a.x=Math.max(0,Math.min(w,a.x));a.y=Math.max(0,Math.min(h,a.y));
for(let j=i+1;j<particles.length;j++){const b=particles[j];const d=Math.hypot(a.x-b.x,a.y-b.y);const maxD=admin?140:230;if(d<maxD){ctx.strokeStyle=`rgba(${rgb},${(1-d/maxD)*(admin?.33:.65)})`;ctx.lineWidth=admin?.8:1.1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
ctx.fillStyle=`rgba(${rgb},.78)`;ctx.beginPath();ctx.arc(a.x,a.y,2,0,Math.PI*2);ctx.fill();
}}
function stop(){running=false;if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
function sync(){if(document.hidden||reduce.matches||(!admin&&(brain.hidden||getComputedStyle(brain).display==='none'))){stop();canvas.style.opacity='0';return;}canvas.style.opacity=admin?'.45':'.95';if(!running){size();running=true;frame=requestAnimationFrame(draw);}}
document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',stop);window.addEventListener('pageshow',sync);window.addEventListener('resize',()=>{if(running)size();});reduce.addEventListener?.('change',sync);
if(!admin){new MutationObserver(sync).observe(brain,{attributes:true,attributeFilter:['hidden','style','class']});document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>setTimeout(sync,0)));}
sync();
})();
