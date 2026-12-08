import fs from 'node:fs';
import path from 'node:path';

const WEBSITE_ID = process.env.UMAMI_WEBSITE_ID?.trim();
const API_KEY = process.env.UMAMI_API_KEY?.trim();
const REPORT_MODE = (process.env.REPORT_MODE || 'auto').trim().toLowerCase();
const API_BASE = (process.env.UMAMI_API_BASE || 'https://api.umami.is/v1').replace(/\/$/, '');

if (!WEBSITE_ID || !API_KEY) {
  console.error('Missing UMAMI_WEBSITE_ID or UMAMI_API_KEY.');
  process.exit(1);
}

const BJ_OFFSET_MS = 8 * 3600 * 1000;

function toBeijingDateParts(utcMs = Date.now()) {
  const d = new Date(utcMs + BJ_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    weekday: d.getUTCDay(), // 0=Sun, 1=Mon
    isoDate: d.toISOString().slice(0, 10),
  };
}

function beijingMidnightUtcMs(year, month, day) {
  return Date.UTC(year, month - 1, day, 0, 0, 0, 0) - BJ_OFFSET_MS;
}

function addDays(year, month, day, delta) {
  const d = new Date(Date.UTC(year, month - 1, day + delta));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    isoDate: d.toISOString().slice(0, 10),
  };
}

function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
}

function escapeHtml(v) {
  return String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function umamiGet(endpoint, params = {}) {
  const url = new URL(`${API_BASE}${endpoint}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'x-umami-api-key': API_KEY,
      Authorization: `Bearer ${API_KEY}`,
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Umami API ${endpoint} -> ${res.status}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

async function safeMetric(type, startAt, endAt, limit = 10) {
  try {
    const rows = await umamiGet(`/websites/${WEBSITE_ID}/metrics`, { type, startAt, endAt, limit });
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    console.warn(`Metric ${type} failed:`, err.message);
    return [];
  }
}

async function safeEventFiles(eventName, startAt, endAt) {
  try {
    const rows = await umamiGet(`/websites/${WEBSITE_ID}/event-data/values`, {
      startAt,
      endAt,
      event: eventName,
      propertyName: 'file',
    });
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function statVal(obj, key) {
  const raw = obj?.[key];
  if (raw && typeof raw === 'object' && 'value' in raw) return Number(raw.value) || 0;
  return Number(raw) || 0;
}

function renderTable(title, rows, emptyText = '暂无数据') {
  const body = rows.length
    ? rows
        .slice(0, 12)
        .map(
          (r) =>
            `<tr><td style="padding:6px 10px;border-bottom:1px solid #eef1f5;word-break:break-all;">${escapeHtml(
              r.x || r.value || '(直接访问/未知)',
            )}</td><td style="padding:6px 10px;border-bottom:1px solid #eef1f5;text-align:right;font-weight:600;white-space:nowrap;">${Number(
              r.y ?? r.total ?? 0,
            ).toLocaleString('en-US')}</td></tr>`,
        )
        .join('')
    : `<tr><td colspan="2" style="padding:8px 10px;color:#87929f;">${emptyText}</td></tr>`;

  return `<div style="margin:16px 0;">
    <h3 style="margin:0 0 8px;font-size:14px;color:#11161d;">${escapeHtml(title)}</h3>
    <table style="width:100%;border-collapse:collapse;font-size:13px;background:#fff;border:1px solid #e3e8ef;">
      <tbody>${body}</tbody>
    </table>
  </div>`;
}

async function buildPeriodSection(label, startAt, endAt) {
  const [stats, countries, regions, cities, urls, referrers, events, devices, browsers, osList, languages, dlFiles, pdfFiles, origFiles] =
    await Promise.all([
      umamiGet(`/websites/${WEBSITE_ID}/stats`, { startAt, endAt }),
      safeMetric('country', startAt, endAt, 15),
      safeMetric('region', startAt, endAt, 15),
      safeMetric('city', startAt, endAt, 15),
      safeMetric('url', startAt, endAt, 15),
      safeMetric('referrer', startAt, endAt, 12),
      safeMetric('event', startAt, endAt, 15),
      safeMetric('device', startAt, endAt, 8),
      safeMetric('browser', startAt, endAt, 8),
      safeMetric('os', startAt, endAt, 8),
      safeMetric('language', startAt, endAt, 8),
      safeEventFiles('download', startAt, endAt),
      safeEventFiles('pdf_open', startAt, endAt),
      safeEventFiles('original_download', startAt, endAt),
    ]);

  const pageviews = statVal(stats, 'pageviews');
  const visitors = statVal(stats, 'visitors');
  const visits = statVal(stats, 'visits');
  const bounces = statVal(stats, 'bounces');
  const totaltime = statVal(stats, 'totaltime');
  const bounceRate = visits > 0 ? ((bounces / visits) * 100).toFixed(1) + '%' : '0%';
  const avgTime = visits > 0 ? formatDuration(totaltime / visits) : '0s';

  const fileRows = [
    ...dlFiles.map((r) => ({ x: `[下载] ${r.value}`, y: r.total })),
    ...pdfFiles.map((r) => ({ x: `[PDF在线查看] ${r.value}`, y: r.total })),
    ...origFiles.map((r) => ({ x: `[原图/大文件] ${r.value}`, y: r.total })),
  ].sort((a, b) => b.y - a.y);

  return `<section style="margin-bottom:28px;padding:18px;background:#f7f9fc;border:1px solid #dde3ec;border-radius:8px;">
    <h2 style="margin:0 0 12px;font-size:18px;color:#0066b8;border-bottom:2px solid #0066b8;padding-bottom:6px;">${escapeHtml(label)}</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:16px;background:#fff;border:1px solid #e3e8ef;">
      <tr>
        <td style="padding:10px;text-align:center;border-right:1px solid #eef1f5;"><div style="font-size:11px;color:#5e6a78;">浏览量 (PV)</div><div style="font-size:20px;font-weight:700;color:#11161d;">${pageviews}</div></td>
        <td style="padding:10px;text-align:center;border-right:1px solid #eef1f5;"><div style="font-size:11px;color:#5e6a78;">独立访客 (UV)</div><div style="font-size:20px;font-weight:700;color:#11161d;">${visitors}</div></td>
        <td style="padding:10px;text-align:center;border-right:1px solid #eef1f5;"><div style="font-size:11px;color:#5e6a78;">访问会话</div><div style="font-size:20px;font-weight:700;color:#11161d;">${visits}</div></td>
        <td style="padding:10px;text-align:center;border-right:1px solid #eef1f5;"><div style="font-size:11px;color:#5e6a78;">跳出率</div><div style="font-size:20px;font-weight:700;color:#11161d;">${bounceRate}</div></td>
        <td style="padding:10px;text-align:center;"><div style="font-size:11px;color:#5e6a78;">平均停留</div><div style="font-size:20px;font-weight:700;color:#11161d;">${avgTime}</div></td>
      </tr>
    </table>
    ${renderTable('下载与互动事件总览', events)}
    ${renderTable('文件下载 / PDF 查看明细', fileRows)}
    ${renderTable('访客国家 / 地区', countries)}
    ${renderTable('访客省份 / 区域', regions)}
    ${renderTable('访客城市', cities)}
    ${renderTable('热门访问页面', urls)}
    ${renderTable('访问来源 (Referrer)', referrers)}
    ${renderTable('设备类型', devices)}
    ${renderTable('浏览器', browsers)}
    ${renderTable('操作系统', osList)}
    ${renderTable('浏览器语言', languages)}
  </section>`;
}

async function main() {
  const today = toBeijingDateParts();
  const yesterday = addDays(today.year, today.month, today.day, -1);

  const periods = [];
  const includeDaily = REPORT_MODE === 'auto' || REPORT_MODE === 'all' || REPORT_MODE === 'daily';
  const includeWeekly = REPORT_MODE === 'all' || REPORT_MODE === 'weekly' || (REPORT_MODE === 'auto' && today.weekday === 1);
  const includeMonthly = REPORT_MODE === 'all' || REPORT_MODE === 'monthly' || (REPORT_MODE === 'auto' && today.day === 1);

  if (includeDaily) {
    periods.push({
      tag: '日报',
      label: `日报 · ${yesterday.isoDate} (北京时间)`,
      startAt: beijingMidnightUtcMs(yesterday.year, yesterday.month, yesterday.day),
      endAt: beijingMidnightUtcMs(today.year, today.month, today.day) - 1,
    });
  }

  if (includeWeekly) {
    const weekStart = addDays(today.year, today.month, today.day, -7);
    periods.push({
      tag: '周报',
      label: `周报 · ${weekStart.isoDate} 至 ${yesterday.isoDate} (过去 7 天)`,
      startAt: beijingMidnightUtcMs(weekStart.year, weekStart.month, weekStart.day),
      endAt: beijingMidnightUtcMs(today.year, today.month, today.day) - 1,
    });
  }

  if (includeMonthly) {
    const prevMonthYear = today.month === 1 ? today.year - 1 : today.year;
    const prevMonth = today.month === 1 ? 12 : today.month - 1;
    const monthLabel = `${prevMonthYear}-${String(prevMonth).padStart(2, '0')}`;
    periods.push({
      tag: '月报',
      label: `月报 · ${monthLabel} (完整自然月)`,
      startAt: beijingMidnightUtcMs(prevMonthYear, prevMonth, 1),
      endAt: beijingMidnightUtcMs(today.year, today.month, 1) - 1,
    });
  }

  const sections = [];
  for (const p of periods) {
    sections.push(await buildPeriodSection(p.label, p.startAt, p.endAt));
  }

  const tags = periods.map((p) => p.tag).join(' + ');
  const subject = `yichen-kong.github.io 访客统计${tags} (${yesterday.isoDate})`;
  const html = `<!doctype html>
<html lang="zh-CN">
<body style="margin:0;padding:20px;background:#ffffff;font-family:Arial,'PingFang SC','Microsoft YaHei',sans-serif;color:#11161d;line-height:1.6;">
  <div style="max-width:720px;margin:0 auto;">
    <h1 style="margin:0 0 6px;font-size:20px;">个人主页访问与下载统计（${escapeHtml(tags)}）</h1>
    <p style="margin:0 0 20px;font-size:13px;color:#5e6a78;">站点：yichen-kong.github.io · 统计时区：北京时间 (UTC+8)</p>
    ${sections.join('\n')}
    <p style="font-size:12px;color:#87929f;margin-top:24px;">由 Umami Cloud + GitHub Actions 自动生成并发送 · 完整后台可登录 cloud.umami.is 查看</p>
  </div>
</body>
</html>`;

  fs.writeFileSync(path.resolve('report-subject.txt'), subject, 'utf8');
  fs.writeFileSync(path.resolve('report-body.html'), html, 'utf8');
  console.log(`Generated ${subject}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
