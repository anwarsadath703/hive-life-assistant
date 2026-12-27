// UAE monthly fuel reference and authenticated precious-metal spot quotes.
const fuel={special95:3.16,super98:3.28,eplus91:3.09,diesel:4.24};
const metals={"24k":["XAU",24],"22k":["XAU",22],"18k":["XAU",18],silver:["XAG",null]};
export default async function handler(req,res){
 res.setHeader('Cache-Control','public, s-maxage=3600, stale-while-revalidate=3600');
 const type=String(req.query?.type||'');const grade=String(req.query?.grade||'');
 if(type==='fuel')return res.status(200).json({type,grade,price:fuel[grade]??null,unit:'AED/L',period:'2026-12',source:'https://www.wam.ae/en/article/c3ilgt6-uae-petrol-diesel-prices-for-december-2026'});
 if(type!=='metal'||!metals[grade])return res.status(400).json({error:'Invalid selection'});
 const key=process.env.GOLDAPI_DEV_KEY;if(!key)return res.status(503).json({error:'Gold API key not configured'});
 const [symbol,karat]=metals[grade];const url=`https://goldapi.dev/api/v1/price/${symbol}/AED${karat?'/'+karat:''}`;
 try{const response=await fetch(url,{headers:{'X-API-Key':key},signal:AbortSignal.timeout(8000)});if(!response.ok)return res.status(502).json({error:'Metal source unavailable'});
 const data=await response.json();const price=Number(data.gram);if(!Number.isFinite(price)||price<=0)return res.status(502).json({error:'Metal rate unavailable'});
 return res.status(200).json({type,grade,price,unit:'AED/g',updatedAt:data.updatedAt||null,source:'https://goldapi.dev/'});
 }catch{return res.status(502).json({error:'Metal source unavailable'});}
}
