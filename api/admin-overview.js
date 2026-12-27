// HIVE_ read-only admin endpoint. All secret credentials remain server-side.
export default async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET') return res.status(405).json({error:'Method not allowed'});
  const base=(process.env.SUPABASE_URL||'').replace(/\/$/, '');
  const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base||!secret) return res.status(503).json({error:'Admin backend not configured'});
  const token=/^Bearer (.+)$/i.exec(req.headers.authorization||'')?.[1];
  if (!token || token.length>8192) return res.status(401).json({error:'Sign in required'});
  // New sb_secret keys are API keys, not JWTs. Legacy service_role is a JWT.
  const headers={apikey:secret};
  if (!secret.startsWith('sb_secret_')) headers.Authorization=`Bearer ${secret}`;
  const get=async (url, extra={})=>{
    const r=await fetch(url,{headers:{...headers,...extra},signal:AbortSignal.timeout(8000)});
    if(!r.ok) throw new Error(`upstream ${r.status} at ${new URL(url).pathname}`);
    return r.json();
  };
  try {
    // Verify caller JWT with Auth, not client-submitted email or user ID.
    const identity=await get(`${base}/auth/v1/user`,{Authorization:`Bearer ${token}`});
    if (!identity?.id) return res.status(401).json({error:'Invalid session'});
    // Membership lookup is performed server-side using a secret key.
    const check=await get(`${base}/rest/v1/admins?user_id=eq.${encodeURIComponent(identity.id)}&select=user_id&limit=1`);
    if (!Array.isArray(check)||check.length!==1) return res.status(403).json({error:'Admin access denied'});
    const users=[];
    for(let page=1;page<=10;page++) {
      const data=await get(`${base}/auth/v1/admin/users?page=${page}&per_page=500`);
      if(!Array.isArray(data.users)) throw new Error('Invalid user response');
      users.push(...data.users);
      if(data.users.length<500) break;
      if(page===10) return res.status(503).json({error:'User directory exceeds current reporting limit'});
    }
    const today=new Date().toISOString().slice(0,10);
    const list=users.map(u=>({id:u.id,email:u.email||'',createdAt:u.created_at||null,lastSignInAt:u.last_sign_in_at||null,confirmed:!!u.email_confirmed_at}));
    let ai=null;
    // Optional events: no guessed provider breakdowns or quota percentages.
    try {
      const events=await get(`${base}/rest/v1/usage_events?select=event_type,success,created_at&created_at=gte.${today}T00%3A00%3A00Z&limit=1000`);
      if(Array.isArray(events)) ai={eventsRetrieved:events.length,partial:events.length===1000,byType:events.reduce((a,e)=>{const k=String(e.event_type||'unknown').slice(0,50);a[k]=(a[k]||0)+1;return a;},{})};
    } catch { /* absence is explicitly reported */ }
    return res.status(200).json({totalUsers:list.length,newToday:list.filter(u=>u.createdAt?.slice(0,10)===today).length,users:list,ai,generatedAt:new Date().toISOString(),timezone:'UTC'});
  } catch(e) { console.error('admin overview failed:',e.message);return res.status(503).json({error:'Admin data temporarily unavailable'}); }
}
