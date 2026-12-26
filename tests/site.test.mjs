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
