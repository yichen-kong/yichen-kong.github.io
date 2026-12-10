const BJ_OFFSET_MS = 8 * 3600 * 1000;

function beijingDate(ts = Date.now()) {
  return new Date(ts + BJ_OFFSET_MS).toISOString().slice(0, 10);
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function parseUA(ua = '') {
  const device = /Mobile|Android|iPhone|iPad/i.test(ua) ? (/iPad|Tablet/i.test(ua) ? 'Tablet' : 'Mobile') : 'Desktop';
  let browser = 'Other';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua)) browser = 'Safari';
  let os = 'Other';
  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iOS/i.test(ua)) os = 'iOS';
  else if (/Linux/i.test(ua)) os = 'Linux';
  return { device, browser, os };
}

function inc(map, key, by = 1) {
  if (!key) return;
  map[key] = (map[key] || 0) + by;
}

async function sha256Short(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '*';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (request.method === 'POST' && url.pathname === '/collect') {
      let payload = {};
      try {
        payload = await request.json();
      } catch {
        return new Response('Bad JSON', { status: 400, headers: corsHeaders(origin) });
      }

      const today = beijingDate();
      const kvKey = `day:${today}`;
      const raw = await env.ANALYTICS_KV.get(kvKey, 'json');
      const data = raw || {
        pv: 0,
        uvHashes: [],
        countries: {},
        regions: {},
        cities: {},
        pages: {},
        referrers: {},
        devices: {},
        browsers: {},
        os: {},
        languages: {},
        events: {},
        files: {},
      };

      const cf = request.cf || {};
      const ua = request.headers.get('User-Agent') || '';
      const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
      const visitorHash = await sha256Short(`${today}|${ip}|${ua}`);
      if (!data.uvHashes.includes(visitorHash) && data.uvHashes.length < 5000) {
        data.uvHashes.push(visitorHash);
      }

      const type = payload.type || 'pageview';
      if (type === 'pageview') {
        data.pv += 1;
        inc(data.pages, payload.path || '/');
        let ref = '(直接访问)';
        if (payload.referrer) {
          try {
            ref = new URL(payload.referrer).hostname || payload.referrer;
          } catch {
            ref = payload.referrer;
          }
        }
        inc(data.referrers, ref);
        inc(data.countries, cf.country || 'Unknown');
        inc(data.regions, cf.region || cf.regionCode || 'Unknown');
        inc(data.cities, cf.city || 'Unknown');
        const { device, browser, os } = parseUA(ua);
        inc(data.devices, device);
        inc(data.browsers, browser);
        inc(data.os, os);
        inc(data.languages, payload.lang || 'Unknown');
      } else {
        inc(data.events, type);
        if (payload.file) {
          const label =
            type === 'download'
              ? `[下载] ${payload.file}`
              : type === 'pdf_open'
                ? `[PDF在线查看] ${payload.file}`
                : type === 'original_download'
                  ? `[原图/大文件] ${payload.file}`
                  : `[${type}] ${payload.file}`;
          inc(data.files, label);
        }
      }

      await env.ANALYTICS_KV.put(kvKey, JSON.stringify(data), { expirationTtl: 60 * 60 * 24 * 400 });
      return new Response('ok', { status: 202, headers: corsHeaders(origin) });
    }

    if (request.method === 'GET' && url.pathname === '/report') {
      const auth = request.headers.get('Authorization') || '';
      if (!env.ANALYTICS_API_KEY || auth !== `Bearer ${env.ANALYTICS_API_KEY}`) {
        return new Response('Unauthorized', { status: 401, headers: corsHeaders(origin) });
      }
      const start = url.searchParams.get('start') || beijingDate();
      const end = url.searchParams.get('end') || start;

      const summary = {
        pv: 0,
        uv: 0,
        countries: {},
        regions: {},
        cities: {},
        pages: {},
        referrers: {},
        devices: {},
        browsers: {},
        os: {},
        languages: {},
        events: {},
        files: {},
      };
      const uvSet = new Set();

      let cur = new Date(`${start}T00:00:00Z`);
      const endDate = new Date(`${end}T00:00:00Z`);
      for (let i = 0; i < 40 && cur <= endDate; i++) {
        const dayStr = cur.toISOString().slice(0, 10);
        const dayData = await env.ANALYTICS_KV.get(`day:${dayStr}`, 'json');
        if (dayData) {
          summary.pv += dayData.pv || 0;
          for (const h of dayData.uvHashes || []) uvSet.add(h);
          for (const field of ['countries', 'regions', 'cities', 'pages', 'referrers', 'devices', 'browsers', 'os', 'languages', 'events', 'files']) {
            for (const [k, v] of Object.entries(dayData[field] || {})) {
              inc(summary[field], k, v);
            }
          }
        }
        cur = new Date(cur.getTime() + 86400000);
      }
      summary.uv = uvSet.size;

      return new Response(JSON.stringify(summary), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
      });
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders(origin) });
  },

  async scheduled(_event, env) {
    if (!env.GITHUB_TOKEN) return;
    await fetch('https://api.github.com/repos/yichen-kong/yichen-kong.github.io/actions/workflows/analytics-report.yml/dispatches', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'yk-site-analytics-worker',
      },
      body: JSON.stringify({ ref: 'main', inputs: { report_mode: 'auto' } }),
    });
  },
};
