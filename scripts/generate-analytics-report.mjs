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

function renderVisitors(visitors = []) {
  if (!visitors.length) {
    return `<div style="margin:16px 0;">
      <h3 style="margin:0 0 8px;font-size:14px;color:#11161d;">按设备归类的访客明细</h3>
      <div style="padding:10px;font-size:13px;color:#87929f;background:#fff;border:1px solid #e3e8ef;">暂无数据</div>
    </div>`;
  }

  const cards = visitors
    .slice(0, 30)
    .map((v, idx) => {
      const loc = [v.country, v.region, v.city].filter(Boolean).join(' · ') || '未知地区';
      const timeRange = v.firstSeen === v.lastSeen ? v.firstSeen : `${v.firstSeen}–${v.lastSeen}`;
      const isProxy = v.proxy && v.proxy.includes('代理');
      const badgeStyle = isProxy
        ? 'background:#fff3cd;color:#8a5300;border:1px solid #f0d58c;'
        : 'background:#e8f5e9;color:#1b5e20;border:1px solid #b7dfb9;';
      const proxyText = v.proxyReason ? `${v.proxy}（${v.proxyReason}）` : v.proxy || '直连/常规网络';
      const deviceInfo = [v.device, v.os, v.browser, v.screen ? `屏幕 ${v.screen}` : ''].filter(Boolean).join(' / ');
      const pagesHtml = (v.pages || []).length ? escapeHtml(v.pages.join(' , ')) : '无';
      const filesHtml = (v.files || []).length ? escapeHtml(v.files.join(' , ')) : '无';

      return `<div style="padding:10px 12px;margin-bottom:10px;background:#fff;border:1px solid #e3e8ef;border-radius:6px;font-size:12px;line-height:1.7;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
          <strong style="color:#11161d;">设备 #${idx + 1}（${escapeHtml(v.id || '')}）· ${escapeHtml(v.date || '')} ${escapeHtml(timeRange || '')}</strong>
          <span style="padding:1px 7px;border-radius:4px;font-size:11px;${badgeStyle}">${escapeHtml(proxyText)}</span>
        </div>
        <div style="color:#3d4754;"><b>地区与网络：</b>${escapeHtml(loc)} ｜ 运营商：${escapeHtml(v.isp || '未知')}</div>
        <div style="color:#3d4754;"><b>设备环境：</b>${escapeHtml(deviceInfo)} ｜ 语言：${escapeHtml(v.lang || '未知')}${v.tz ? ` ｜ 时区：${escapeHtml(v.tz)}` : ''}</div>
        <div style="color:#3d4754;word-break:break-all;"><b>浏览页面（${v.pv || 0} 次）：</b>${pagesHtml}</div>
        <div style="color:#3d4754;word-break:break-all;"><b>下载 / 文件查看：</b>${filesHtml}</div>
      </div>`;
    })
    .join('');

  return `<div style="margin:16px 0;">
    <h3 style="margin:0 0 8px;font-size:14px;color:#11161d;">按设备归类的访客明细（同一设备合并显示）</h3>
    ${cards}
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
        <td style="padding:10px;text-align:center;border-right:1px solid #eef1f5;"><div style="font-size:11px;color:#5e6a78;">独立设备 (UV)</div><div style="font-size:20px;font-weight:700;color:#11161d;">${data.uv || 0}</div></td>
        <td style="padding:10px;text-align:center;"><div style="font-size:11px;color:#5e6a78;">下载 / 互动次数</div><div style="font-size:20px;font-weight:700;color:#11161d;">${totalDownloads}</div></td>
      </tr>
    </table>
    ${renderVisitors(data.visitors)}
    ${renderTable('网络类型（直连 vs 疑似代理/VPN）', data.networkTypes)}
    ${renderTable('运营商 / 网络 (ISP)', data.isps)}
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
