// HIVE_ server-only administrative user deletion. Never put secret keys in browser code.
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 const base=(process.env.SUPABASE_URL||'').replace(/\/$/,'');
 const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 const publicKey=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY||secret;
 if(!base||!secret||!publicKey)return res.status(503).json({error:'Admin backend not configured'});
 const token=/^Bearer (.+)$/i.exec(req.headers.authorization||'')?.[1];
 if(!token||token.length>8192)return res.status(401).json({error:'Sign in required'});
 const userId=req.body?.userId,confirmation=req.body?.confirmation;
 if(typeof userId!=='string'||!/^[0-9a-f]{8}-[0-9a-f-]{27,36}$/i.test(userId)||typeof confirmation!=='string'||confirmation.length>320)return res.status(400).json({error:'Invalid user or confirmation'});
 const adminHeaders={apikey:secret,...(!secret.startsWith('sb_secret_')?{Authorization:'Bearer '+secret}:{})};
 const call=async(url,headers=adminHeaders,method='GET')=>{
  const r=await fetch(url,{method,headers,signal:AbortSignal.timeout(12000)});
  const body=await r.json().catch(()=>({}));return {r,body};
 };
 try{
  const identity=await call(base+'/auth/v1/user',{apikey:publicKey,Authorization:'Bearer '+token});
  if(!identity.r.ok||!identity.body?.id)return res.status(401).json({error:'Invalid session'});
  const caller=identity.body.id;
  const membership=await call(base+'/rest/v1/admins?user_id=eq.'+encodeURIComponent(caller)+'&select=user_id&limit=1');
  if(!membership.r.ok)return res.status(503).json({error:'Cannot verify admin authorization'});
  if(!Array.isArray(membership.body)||membership.body.length!==1)return res.status(403).json({error:'Admin access denied'});
  if(userId===caller)return res.status(403).json({error:'Cannot delete your own admin account'});
  const protectedUser=await call(base+'/rest/v1/admins?user_id=eq.'+encodeURIComponent(userId)+'&select=user_id&limit=1');
  if(!protectedUser.r.ok)return res.status(503).json({error:'Cannot verify protected accounts'});
  if(!Array.isArray(protectedUser.body))return res.status(503).json({error:'Invalid admin membership response'});
  if(protectedUser.body.length)return res.status(403).json({error:'Administrator accounts cannot be deleted'});
  const target=await call(base+'/auth/v1/admin/users/'+encodeURIComponent(userId));
  if(!target.r.ok)return res.status(404).json({error:'User not found or cannot be verified'});
  const email=target.body?.email||target.body?.user?.email||'';
  if(confirmation!==(email||userId))return res.status(400).json({error:'Confirmation does not match the selected account'});
  const deleted=await call(base+'/auth/v1/admin/users/'+encodeURIComponent(userId),adminHeaders,'DELETE');
  if(!deleted.r.ok){console.error('admin delete rejected',deleted.r.status);return res.status(502).json({error:'Supabase did not delete this account'});}
  console.info('admin user deleted',{actor:caller,target:userId,at:new Date().toISOString()});
  return res.status(200).json({deleted:true,userId});
 }catch(e){console.error('admin deletion failed',e.name||'error');return res.status(503).json({error:'Deletion temporarily unavailable'});}
}
