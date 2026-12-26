import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const home = read('index.html');
const css = read('css/site.css');
const js = read('js/site.js');

test('Homepage retains the eight original scenes, Earth covers and vector lockup', () => {
  assert.deepEqual([...home.matchAll(/class="scene ([^"]+)"/g)].map(m => m[1]),
    ['identity','about','aircraft','calculator','recognition','qinghai','discussion','contact'].map(id => id + '-scene'));
  assert.match(home, /earth-sunset-1600\.webp/);
  assert.match(home, /earth-blue-1600\.webp/);
  assert.match(home, /<svg [^>]*class="cover-logo"[^>]*>[\s\S]*?<path /);
  assert.doesNotMatch(home, /我目前仍是高中生|currently a high school student/i);
});

test('Dark header gradient, scrolling, snapping and repeat reveals remain enabled', () => {
  for (const rule of ['--header-bg:linear-gradient(', '--header-bg-solid:linear-gradient(',
    'background:var(--header-bg)', 'background:var(--header-bg-solid)', 'scroll-snap-type:y proximity',
    'scroll-snap-align:start', 'scroll-snap-align:end','prefers-reduced-motion:reduce']) assert.ok(css.includes(rule),rule);
  assert.ok(js.includes("classList.toggle('is-hidden'"));
  assert.ok(js.includes("else entry.target.classList.remove('is-visible')"));
});

test('Pages retain language choice, dynamic year and restricted document links', () => {
  for (const file of readdirSync(new URL('../',import.meta.url)).filter(f=>f.endsWith('.html'))) {
    const html = read(file);
    for(const marker of ['data-theme="dark"','data-choice="zh"','data-choice="en"','data-year'])
      assert.ok(html.includes(marker),file + ' ' + marker);
    assert.doesNotMatch(html,/data-theme-toggle|css\/reading\.css|assets\/(?:docs|pdf|previews\/resume-)|releases\/download\//);
  }
  assert.match(read('resume.html'), /data-cv-tab="zh"[\s\S]*data-cv-tab="en"/);
  assert.match(read('documents.html'),/mailto:/);
  assert.match(read('album-xining.html'),/申请原图/);
});

test('The CV can be downloaded in either language without restoring indexed PDF paths',()=>{
  const cv=read('resume.html');
  const links=[...cv.matchAll(/href="data:application\/pdf;base64,([^"]+)" download="Yichen-Kong-(zh|en).pdf"/g)];
  assert.equal(links.length,2);
  for(const [,data] of links)assert.equal(Buffer.from(data,'base64').subarray(0,5).toString(),'%PDF-');
  assert.doesNotMatch(cv,/邮件申请|申请简历/);
  assert.match(home,/很高兴认识你/);
  assert.doesNotMatch(home,/申请简历|我住在西宁|成果与荣誉 · 2025/);
  assert.match(home,/name="robots" content="noindex/);
  assert.doesNotMatch(read('robots.txt'),/Disallow: *\//);
});
test('Both variants share the drawing coordinates on transparent backgrounds',()=>{
  const marks=read('identity.html').split('class="logo-variants"')[1].split('class="collage-gallery"')[0];
  assert.equal(marks.match(/viewBox="66.48 216.50 891.04 591.00"/g)?.length,2);
  assert.doesNotMatch(marks,/<rect |<image /);
});
