import fs from 'node:fs';
import path from 'node:path';

const ENDPOINT = (process.env.ANALYTICS_ENDPOINT || '').trim().replace(/\/$/, '');
const API_KEY = (process.env.ANALYTICS_API_KEY || '').trim();
const REPORT_MODE = (process.env.REPORT_MODE || 'auto').trim().toLowerCase();

if (!ENDPOINT || !API_KEY) {
  console.error('Missing ANALYTICS_ENDPOINT or ANALYTICS_API_KEY.');
  process.exit(1);
}

const BJ_OFFSET_MS = 8 * 3600 * 1000;

function toBeijingDateParts(utcMs = Date.now()) {
  const d = new Date(utcMs + BJ_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    weekday: d.getUTCDay(), // 0=Sun, 1=Mon
    isoDate: d.toISOString().slice(0, 10),
  };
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

function escapeHtml(v) {
  return String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function mapToSortedRows(obj = {}) {
  return Object.entries(obj)
    .map(([x, y]) => ({ x, y: Number(y) || 0 }))
    .sort((a, b) => b.y - a.y);
}

function renderTable(title, obj, emptyText = '暂无数据') {
  const rows = mapToSortedRows(obj);
  const body = rows.length
    ? rows
        .slice(0, 15)
        .map(
          (r) =>
            `<tr><td style="padding:6px 10px;border-bottom:1px solid #eef1f5;word-break:break-all;">${escapeHtml(
              r.x,
            )}</td><td style="padding:6px 10px;border-bottom:1px solid #eef1f5;text-align:right;font-weight:600;white-space:nowrap;">${r.y.toLocaleString(
              'en-US',
            )}</td></tr>`,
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

async function fetchReport(startDate, endDate) {
  const url = `${ENDPOINT}/report?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Worker /report -> ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

async function buildPeriodSection(label, startDate, endDate) {
  const data = await fetchReport(startDate, endDate);
  const totalDownloads = Object.values(data.events || {}).reduce((s, n) => s + (Number(n) || 0), 0);

  return `<section style="margin-bottom:28px;padding:18px;background:#f7f9fc;border:1px solid #dde3ec;border-radius:8px;">
    <h2 style="margin:0 0 12px;font-size:18px;color:#0066b8;border-bottom:2px solid #0066b8;padding-bottom:6px;">${escapeHtml(label)}</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:16px;background:#fff;border:1px solid #e3e8ef;">
      <tr>
        <td style="padding:10px;text-align:center;border-right:1px solid #eef1f5;"><div style="font-size:11px;color:#5e6a78;">浏览量 (PV)</div><div style="font-size:20px;font-weight:700;color:#11161d;">${data.pv || 0}</div></td>
        <td style="padding:10px;text-align:center;border-right:1px solid #eef1f5;"><div style="font-size:11px;color:#5e6a78;">独立访客 (UV)</div><div style="font-size:20px;font-weight:700;color:#11161d;">${data.uv || 0}</div></td>
        <td style="padding:10px;text-align:center;"><div style="font-size:11px;color:#5e6a78;">下载 / 互动次数</div><div style="font-size:20px;font-weight:700;color:#11161d;">${totalDownloads}</div></td>
      </tr>
    </table>
    ${renderTable('下载与互动事件总览', data.events)}
    ${renderTable('文件下载 / PDF 查看明细', data.files)}
    ${renderTable('访客国家 / 地区', data.countries)}
    ${renderTable('访客省份 / 区域', data.regions)}
    ${renderTable('访客城市', data.cities)}
    ${renderTable('热门访问页面', data.pages)}
    ${renderTable('访问来源 (Referrer)', data.referrers)}
    ${renderTable('设备类型', data.devices)}
    ${renderTable('浏览器', data.browsers)}
    ${renderTable('操作系统', data.os)}
    ${renderTable('浏览器语言', data.languages)}
  </section>`;
}

async function main() {
  const today = toBeijingDateParts();
  const yesterday = addDays(today.year, today.month, today.day, -1);

  const periods = [];
  const isToday = REPORT_MODE === 'today' || (REPORT_MODE === 'auto' && today.hour >= 20);
  const dailyDate = isToday ? today : yesterday;
  const includeDaily = REPORT_MODE === 'auto' || REPORT_MODE === 'all' || REPORT_MODE === 'daily' || REPORT_MODE === 'today';
  const includeWeekly = REPORT_MODE === 'all' || REPORT_MODE === 'weekly' || (REPORT_MODE === 'auto' && !isToday && today.weekday === 1);
  const includeMonthly = REPORT_MODE === 'all' || REPORT_MODE === 'monthly' || (REPORT_MODE === 'auto' && !isToday && today.day === 1);

  if (includeDaily) {
    periods.push({
      tag: '日报',
      label: `${isToday ? '今日实时日报' : '日报'} · ${dailyDate.isoDate} (北京时间)`,
      startDate: dailyDate.isoDate,
      endDate: dailyDate.isoDate,
    });
  }

  if (includeWeekly) {
    const weekStart = addDays(today.year, today.month, today.day, -7);
    periods.push({
      tag: '周报',
      label: `周报 · ${weekStart.isoDate} 至 ${yesterday.isoDate} (过去 7 天)`,
      startDate: weekStart.isoDate,
      endDate: yesterday.isoDate,
    });
  }

  if (includeMonthly) {
    const prevMonthYear = today.month === 1 ? today.year - 1 : today.year;
    const prevMonth = today.month === 1 ? 12 : today.month - 1;
    const lastDayPrevMonth = new Date(Date.UTC(today.year, today.month - 1, 0)).getUTCDate();
    const monthPrefix = `${prevMonthYear}-${String(prevMonth).padStart(2, '0')}`;
    periods.push({
      tag: '月报',
      label: `月报 · ${monthPrefix} (完整自然月)`,
      startDate: `${monthPrefix}-01`,
      endDate: `${monthPrefix}-${String(lastDayPrevMonth).padStart(2, '0')}`,
    });
  }

  const sections = [];
  for (const p of periods) {
    sections.push(await buildPeriodSection(p.label, p.startDate, p.endDate));
  }

  const tags = periods.map((p) => p.tag).join(' + ');
  const subject = `yichen-kong.github.io 访客统计${tags} (${dailyDate.isoDate})`;
  const html = `<!doctype html>
<html lang="zh-CN">
<body style="margin:0;padding:20px;background:#ffffff;font-family:Arial,'PingFang SC','Microsoft YaHei',sans-serif;color:#11161d;line-height:1.6;">
  <div style="max-width:720px;margin:0 auto;">
    <h1 style="margin:0 0 6px;font-size:20px;">个人主页访问与下载统计（${escapeHtml(tags)}）</h1>
    <p style="margin:0 0 20px;font-size:13px;color:#5e6a78;">站点：yichen-kong.github.io · 统计时区：北京时间 (UTC+8)</p>
    ${sections.join('\n')}
    <p style="font-size:12px;color:#87929f;margin-top:24px;">由 Cloudflare Worker + GitHub Actions 自动生成并发送（全免费、无 Cookie）</p>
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
