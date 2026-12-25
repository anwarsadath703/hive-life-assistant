// HIVE_ Brain public UAE feed. Vercel Node.js ES module.
// API keys are read only from Vercel environment variables.
const EXCHANGE_URL = 'https://api.frankfurter.dev/v2/rates?base=AED&quotes=INR,PHP,PKR,USD';
const timeout = (ms) => AbortSignal.timeout(ms);

async function jsonFrom(url, options = {}) {
  const response = await fetch(url, { ...options, signal: timeout(6500) });
  if (!response.ok) throw new Error(`Upstream HTTP ${response.status}`);
  return response.json();
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const out = {
    updatedAt: new Date().toISOString(),
    exchange: { status: 'unavailable' },
    weather: { status: 'unavailable' },
    gold: { status: 'unavailable' },
    fuel: {
      status: 'reference', month: '2026-12', currency: 'AED/L',
      special95: 3.16, super98: 3.28, eplus91: 3.09, diesel: 4.24,
      source: 'https://www.wam.ae/'
    }
  };

  const jobs = [];
  jobs.push((async () => {
    try {
      const data = await jsonFrom(EXCHANGE_URL);
      if (!Array.isArray(data)) return;
      const rates = {};
      for (const row of data) {
        const rate = Number(row.rate);
        if (['INR', 'PHP', 'PKR', 'USD'].includes(row.quote) && Number.isFinite(rate) && rate > 0) {
          rates[row.quote] = rate;
        }
      }
      if (Object.keys(rates).length) {
        out.exchange = { status: 'live', base: 'AED', rates, date: data[0]?.date ?? null, source: 'https://frankfurter.dev/' };
      }
    } catch (error) { console.warn('Brain exchange unavailable:', error.message); }
  })());

  if (process.env.OPENWEATHER_API_KEY) jobs.push((async () => {
    try {
      const key = encodeURIComponent(process.env.OPENWEATHER_API_KEY);
      const location = `lat=25.2048&lon=55.2708&appid=${key}`;
      const [w, a] = await Promise.all([
        jsonFrom(`https://api.openweathermap.org/data/2.5/weather?${location}&units=metric`),
        jsonFrom(`https://api.openweathermap.org/data/2.5/air_pollution?${location}`)
      ]);
      const temp = Number(w.main?.temp);
      const aqi = Number(a.list?.[0]?.main?.aqi);
      if (Number.isFinite(temp)) {
        out.weather = {
          status: 'live', city: 'Dubai', tempC: temp,
          description: w.weather?.[0]?.description ?? null,
          aqiScale1to5: Number.isInteger(aqi) && aqi >= 1 && aqi <= 5 ? aqi : null,
          observedAt: w.dt ? new Date(w.dt * 1000).toISOString() : null,
          source: 'https://openweathermap.org/'
        };
      }
    } catch (error) { console.warn('Brain weather unavailable:', error.message); }
  })());

  if (process.env.GOLDAPI_DEV_KEY) jobs.push((async () => {
    try {
      const g = await jsonFrom('https://goldapi.dev/api/v1/price/XAU/AED', {
        headers: { 'X-API-Key': process.env.GOLDAPI_DEV_KEY }
      });
      const gram = Number(g.gram);
      if (Number.isFinite(gram) && gram > 0) {
        out.gold = {
          status: 'live', aedPerGram24k: gram, updatedAt: g.updatedAt ?? null,
          source: 'https://goldapi.dev/', note: 'Indicative spot price, not jewellery retail price'
        };
      }
    } catch (error) { console.warn('Brain gold unavailable:', error.message); }
  })());

  await Promise.allSettled(jobs);

  // Only fixed-date UAE holidays. Religious holidays require official confirmation.
  const today = new Date().toISOString().slice(0, 10);
  const currentYear = Number(today.slice(0, 4));
  const holidays = [];
  for (const year of [currentYear, currentYear + 1]) {
    holidays.push(
      { date: `${year}-01-01`, name: "New Year's Day", status: 'fixed' },
      { date: `${year}-12-02`, name: 'Eid Al Etihad', status: 'fixed' },
      { date: `${year}-12-03`, name: 'Eid Al Etihad holiday', status: 'fixed' }
    );
  }
  holidays.sort((a, b) => a.date.localeCompare(b.date));
  out.holidays = {
    status: 'calendar', next: holidays.find(h => h.date >= today) ?? null,
    note: 'Fixed-date holidays only. Religious holiday dates require UAE confirmation.',
    source: 'https://u.ae/en/information-and-services/public-holidays-and-religious-affairs/public-holidays'
  };

  return res.status(200).json(out);
}
