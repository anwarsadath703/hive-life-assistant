/* HIVE_ lightweight local animation. No network or AI calls. */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.getElementById('neural')||document.getElementById('brainNeuralCanvas');
 if(!canvas)return;
 const brain=canvas.id==='brainNeuralCanvas';
 const panel=brain?document.getElementById('brain'):null;
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 let nodes=[],raf=0,last=0,w=0,h=0,active=false;
 const mobile=matchMedia('(max-width: 600px)').matches;
 const count=mobile?22:36,interval=1000/(mobile?24:30);
 function resize(){const box=brain?panel.getBoundingClientRect():{width:innerWidth,height:innerHeight};
  const dpr=Math.min(devicePixelRatio||1,2);w=Math.max(1,box.width);h=Math.max(1,box.height);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  if(!nodes.length)nodes=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32}));
 }
 function visible(){return !document.hidden&&!reduce.matches&&(!brain||!panel.hidden&&getComputedStyle(panel).display!=='none');}
 function stop(){active=false;if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function draw(t){if(!active)return;raf=requestAnimationFrame(draw);if(t-last<interval)return;last=t;
  ctx.clearRect(0,0,w,h);const light=document.documentElement.dataset.mode==='light'||document.documentElement.dataset.theme==='light';
  const rgb=light?'14,116,144':'34,211,238';
  for(let i=0;i<nodes.length;i++){const a=nodes[i];
   for(let j=i+1;j<nodes.length;j++){const b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
    if(d2>1&&d2<900){const force=.009/(Math.sqrt(d2)+1);a.vx+=dx*force;a.vy+=dy*force;b.vx-=dx*force;b.vy-=dy*force;}
    if(d2<18000){ctx.strokeStyle=`rgba(${rgb},${(1-Math.sqrt(d2)/135)*.22})`;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
   }
   a.vx=Math.max(-.42,Math.min(.42,a.vx*.995));a.vy=Math.max(-.42,Math.min(.42,a.vy*.995));a.x+=a.vx;a.y+=a.vy;
   if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1;
   a.x=Math.max(0,Math.min(w,a.x));a.y=Math.max(0,Math.min(h,a.y));
   ctx.fillStyle=`rgba(${rgb},.52)`;ctx.beginPath();ctx.arc(a.x,a.y,1.6,0,Math.PI*2);ctx.fill();
  }
 }
 function sync(){if(!visible()){stop();return;}if(active)return;resize();active=true;raf=requestAnimationFrame(draw);}
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',stop);window.addEventListener('pageshow',sync);
 window.addEventListener('resize',()=>{if(active)resize();});
 if(reduce.addEventListener)reduce.addEventListener('change',sync);
 if(panel){new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden','style','class']});
  document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>setTimeout(sync,0)));}
 sync();
})();
