const URL='https://api.frankfurter.dev/v2/rates?base=AED&quotes=INR,PHP,PKR,USD';
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','public, s-maxage=3600, stale-while-revalidate=86400');
 const out={updatedAt:new Date().toISOString(),exchange:{status:'unavailable'},fuel:{status:'reference',month:'2026-12',currency:'AED/L',special95:3.16,super98:3.28,eplus91:3.09,diesel:4.24,source:'https://www.wam.ae/'}};
 try {const r=await fetch(URL,{signal:AbortSignal.timeout(6500)});if(!r.ok)throw Error('upstream');const data=await r.json();if(!Array.isArray(data))throw Error('format');const rates={};for(const row of data){if(['INR','PHP','PKR','USD'].includes(row.quote)&&Number.isFinite(Number(row.rate)))rates[row.quote]=Number(row.rate);}if(Object.keys(rates).length)out.exchange={status:'live',base:'AED',rates,date:data[0].date,source:'https://frankfurter.dev/'};}catch(e){out.exchange={status:'unavailable'};}
 // Optional provider integrations. Secrets remain server-side.
 const key=process.env.OPENWEATHER_API_KEY;
 if(key){try{
  const urls=[`https://api.openweathermap.org/data/2.5/weather?lat=25.2048&lon=55.2708&units=metric&appid=${encodeURIComponent(key)}`,`https://api.openweathermap.org/data/2.5/air_pollution?lat=25.2048&lon=55.2708&appid=${encodeURIComponent(key)}`];
  const responses=await Promise.all(urls.map(u=>fetch(u,{signal:AbortSignal.timeout(6000)})));
  if(responses.every(r=>r.ok)){const [w,a]=await Promise.all(responses.map(r=>r.json()));out.weather={status:'live',city:'Dubai',tempC:w.main?.temp,description:w.weather?.[0]?.description,aqiScale1to5:a.list?.[0]?.main?.aqi,observedAt:w.dt?new Date(w.dt*1000).toISOString():null,source:'https://openweathermap.org/'};}
 }catch(e){out.weather={status:'unavailable'};}}
 const goldKey=process.env.GOLDAPI_DEV_KEY;
 if(goldKey){try{const r=await fetch('https://goldapi.dev/api/v1/price/XAU/AED',{headers:{'X-API-Key':goldKey},signal:AbortSignal.timeout(6000)});if(r.ok){const g=await r.json();if(Number.isFinite(Number(g.gram))&&Number(g.gram)>0)out.gold={status:'live',aedPerGram24k:Number(g.gram),updatedAt:g.updatedAt||null,source:'https://goldapi.dev/'};}}catch(e){out.gold={status:'unavailable'};}}
 const now=new Date();const year=now.getUTCFullYear();
 const holidays=[{date:`${year+1}-01-01`,name:'New Year’s Day',status:'fixed'},{date:`${year+1}-12-02`,name:'Eid Al Etihad',status:'fixed'},{date:`${year+1}-12-03`,name:'Eid Al Etihad holiday',status:'fixed'}];
 const upcoming=holidays.filter(h=>h.date>=now.toISOString().slice(0,10)).sort((a,b)=>a.date.localeCompare(b.date))[0];
 out.holidays={status:'calendar',next:upcoming||null,note:'Fixed-date holidays only. Religious holiday dates require UAE confirmation.',source:'https://u.ae/en/information-and-services/public-holidays-and-religious-affairs/public-holidays'};
 res.status(200).json(out);
};
