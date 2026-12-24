// Sends due notifications. Called every minute by Supabase Cron.
import webpush from "web-push";
const SUPABASE_URL = "https://uyfktllbknsfeseapowe.supabase.co";
const PUBLIC_KEY = "BFgYSNGrP45Ia6_j5ww-65Uwv4kFw5DRITAb2KT_YMHBvH09a91S6P5OJFwuhPK98TlZttNAbzE50t8xwxW_u6w";
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  const { CRON_SECRET, VAPID_PRIVATE_KEY, SUPABASE_SECRET_KEY: key } = process.env;
  if (!CRON_SECRET || req.headers["x-cron-secret"] !== CRON_SECRET) return res.status(401).json({ error: "Not allowed." });
  if (!VAPID_PRIVATE_KEY || !key) return res.status(500).json({ error: "Push settings are missing in Vercel." });
  const headers = { apikey: key, "Content-Type": "application/json", ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}) };
  try {
    webpush.setVapidDetails("https://hive-life-assistant.vercel.app", PUBLIC_KEY, VAPID_PRIVATE_KEY);
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/due_notifications`, { method: "POST", headers, body: "{}" });
    if (!r.ok) { console.error("push: database status", r.status); return res.status(502).json({ error: "Database error." }); }
    const items = await r.json();
    let sent = 0;
    await Promise.all(items.map(async i => {
      try {
        await webpush.sendNotification({ endpoint: i.endpoint, keys: { p256dh: i.p256dh, auth: i.auth } },
          JSON.stringify({ title: i.title, body: i.body }), { TTL: 3600, urgency: "high", timeout: 10000 });
        sent++;
      } catch (e) {
        console.error("push failed", e.statusCode || e.message);
        if (e.statusCode === 404 || e.statusCode === 410)
          await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(i.endpoint)}`, { method: "DELETE", headers });
      }
    }));
    return res.status(200).json({ due: items.length, sent });
  } catch (e) {
    console.error("push error", e.message);
    return res.status(500).json({ error: "Push failed." });
  }
}
