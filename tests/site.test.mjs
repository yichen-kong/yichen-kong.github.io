import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const home = read('index.html');
const css = read('css/site.css');
const js = read('js/site.js');

test('Homepage keeps its scenes with a single projects entry, Earth covers and vector lockup', () => {
  assert.deepEqual([...home.matchAll(/class="scene ([^"]+)"/g)].map(m => m[1]),
    ['identity','about','projects','recognition','qinghai','discussion','contact'].map(id => id + '-scene'));
  assert.equal(home.match(/href="research\.html"/g)?.length,3);
  assert.match(home,/src="assets\/covers\/projects-1600\.webp"/);
  assert.doesNotMatch(home,/project-recoverable-sounding\.html|project-sounding-calculator\.html/);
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
    for(const marker of ['data-theme="dark"','navigator.language','localStorage.getItem','data-language-toggle','data-year'])
      assert.ok(html.includes(marker),file + ' ' + marker);
    assert.doesNotMatch(html,/data-theme-toggle|data-choice|css\/reading\.css|assets\/(?:docs|pdf|previews\/resume-)|releases\/download\//);
  }
  assert.match(read('resume.html'), /data-cv-tab="zh"[\s\S]*data-cv-tab="en"/);
  assert.match(read('documents.html'),/mailto:/);
  assert.doesNotMatch(read('album-xining.html'),/申请原图|Request original/);
  assert.doesNotMatch(read('awards.html'),/申请原图|Request original/);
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

test('No blocking language picker, public metadata contains no contact details',()=>{
  const schema=JSON.parse(home.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(schema['@type'],'Person');
  assert.ok(!schema.email&&!schema.telephone);
  assert.match(home,/property="og:image" content="https:\/\//);
  assert.match(home,/property="og:description"/);
  assert.doesNotMatch(read('calculator/index.html'),/data-locale/);
  assert.doesNotMatch(read('identity.html'),/研驰宸迹/);
  assert.match(read('awards.html'),/2026 世界顶尖科学家论坛/);
  assert.equal(read('awards.html').match(/href="assets\/events\/wla-2026\//g).length,5);
  assert.equal(read('awards.html').match(/src="assets\/previews\/wla-2026\//g).length,5);
  assert.match(home,/src="assets\/covers\/discussion-1600.webp"/);
  assert.match(read('discussion.html'),/src="assets\/covers\/discussion-1600.webp"/);
});

test('One recognition entry leads to the talk, awards with certificates, and other results',()=>{
  const section=home.split('id="recognition"')[1].split('</section>')[0];
  assert.equal(section.match(/href="awards.html/g)?.length,1);
  const detail=read('awards.html');
  assert.doesNotMatch(detail,/recognition-scene/);
  assert.match(detail,/id="wla"[\s\S]*id="competition"[\s\S]*id="photos"[\s\S]*id="results"/);
  for(const page of [home,read('discussion.html')]){
    for(const size of [900,1600,2400])assert.ok(page.includes(`discussion-${size}.webp`));
  }
});

test('Forum photographs stay inside their grid on desktop and mobile',()=>{
  assert.match(css,/\.forum-photos \.zoom-image img\{[^}]*width:100%;height:auto;aspect-ratio:3\/2/);
  assert.match(css,/\.forum-photos \.zoom-image:nth-child\(2\) img\{[^}]*position:absolute;inset:0;width:100%;height:100%/);
  assert.match(css,/@media\(max-width:650px\)\{[\s\S]*?\.forum-photos \.zoom-image:last-child\{grid-column:span 2\}/);
});

test('Both projects live on the projects page with the new background',()=>{
  const projectsPage=read('research.html');
  assert.match(projectsPage,/src="assets\/covers\/projects-1600\.webp"/);
  assert.match(projectsPage,/id="recoverable"[\s\S]*id="system"[\s\S]*id="testing"[\s\S]*id="calculator"[\s\S]*id="method"/);
  assert.equal(home.match(/id="recoverable"|id="calculator"/g),null);
  for(const file of ['project-recoverable-sounding.html','project-sounding-calculator.html']){
    assert.match(read(file),/http-equiv="refresh" content="0;url=research\.html#(?:recoverable|calculator)"/);
  }
});

test('Qinghai albums exclude the Gansu neighboring region',()=>{
  const qinghai=read('qinghai.html');
  assert.doesNotMatch(qinghai,/邻近地区|Neighboring regions|album-hexicorridor|河西走廊/);
  assert.doesNotMatch(readdirSync(new URL('../',import.meta.url)).join(','),/album-hexicorridor/);
});

test('Previews stay lightweight and the lightbox loads originals on click',()=>{
  const gallery=read('js/gallery.js');
  assert.doesNotMatch(gallery,/申请原图|Request original|pswp-original-link/);
  assert.match(gallery,/item\?\.original/);
  assert.match(gallery,/msrc:/);
  assert.match(read('album-xining.html'),/data-gallery-id="xining-01"[^>]*>[\s\S]*?src="assets\/gallery\/xining-01\/1280\.webp"/);
  assert.match(read('awards.html'),/href="assets\/img\/award-1\.jpg"[^>]*><img src="assets\/previews\/awards\/award-1\.webp"/);
});
