/* Original HIVE_ floating-node look, battery-aware. No network calls. */
(()=>{
const admin=!!document.getElementById('dash');
const panel=admin?document.body:document.getElementById('brain');if(!panel)return;
let canvas=document.getElementById('neural')||document.getElementById('brainNeuralCanvas');
if(!canvas){canvas=document.createElement('canvas');canvas.id='brainNeuralCanvas';canvas.setAttribute('aria-hidden','true');panel.prepend(canvas);}
const ctx=canvas.getContext('2d');if(!ctx)return;
const mq=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:600px)').matches;
let nodes=[],w=0,h=0,frame=0,active=false,last=0;
const count=mobile?24:42,delay=1000/(mobile?24:30);
function size(){const rect=admin?{width:innerWidth,height:innerHeight}:panel.getBoundingClientRect();const scale=Math.min(devicePixelRatio||1,2);w=Math.max(1,rect.width);h=Math.max(1,rect.height);canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);if(!nodes.length)nodes=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6}));}
function eligible(){return !document.hidden&&!mq.matches&&(admin||(!panel.hidden&&getComputedStyle(panel).display!=='none'));}
function stop(){active=false;if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
function tick(t){if(!active)return;frame=requestAnimationFrame(tick);if(t-last<delay)return;last=t;ctx.clearRect(0,0,w,h);
const light=document.documentElement.dataset.mode==='light'||document.documentElement.dataset.theme==='light';const color=light?'14,116,144':'34,211,238';
for(let i=0;i<nodes.length;i++){const a=nodes[i];for(let j=i+1;j<nodes.length;j++){const b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<140){ctx.strokeStyle=`rgba(${color},${(1-d/140)*.32})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}if(d>0&&d<25){const f=.012/d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f;}}
a.vx=Math.max(-.6,Math.min(.6,a.vx*.998));a.vy=Math.max(-.6,Math.min(.6,a.vy*.998));a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1;a.x=Math.max(0,Math.min(w,a.x));a.y=Math.max(0,Math.min(h,a.y));ctx.fillStyle=`rgba(${color},.75)`;ctx.beginPath();ctx.arc(a.x,a.y,2.1,0,Math.PI*2);ctx.fill();}}
function sync(){if(!eligible()){stop();return;}if(active)return;size();active=true;frame=requestAnimationFrame(tick);}
document.addEventListener('visibilitychange',sync);addEventListener('pagehide',stop);addEventListener('pageshow',sync);addEventListener('resize',()=>{if(active)size();});mq.addEventListener?.('change',sync);
if(!admin){new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden','style','class']});document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>setTimeout(sync,0)));}
sync();
})();
