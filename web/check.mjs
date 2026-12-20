import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { posts, topics, series } from './catalog.mjs';

import { topicEntries } from './topics.mjs';
import { simulator, sceneEntries, routeMap } from './explorer.mjs';

const read = file => readFileSync(file, 'utf8');
const docs = ['references.html',...posts.map(p=>p.href)];
const archives = [simulator,'about.html','library.html','explore.html','index.html','topics.html','series.html',...[...topics,...series].map(g=>g.href)];
const files = readdirSync('_site',{recursive:true}).filter(f => f.endsWith('.html'));
assert.deepEqual(files.sort(), [...docs,...archives].sort());
const entries = JSON.parse(read('_site/search-data.js').split(' = ').slice(1).join(' = ').slice(0,-1));
assert.deepEqual(entries.map(e=>e.href).sort(),[...docs,...sceneEntries.map(e=>e.href),...topicEntries.map(e=>e.href)].sort());
const directory = read('_site/topics.html');
const resources = [ ...directory.matchAll(/href="((?:notes|pbpb)\/[^"]+)"/g) ].map(m=>m[1]).sort();
assert.deepEqual(resources,[...posts,...sceneEntries].map(e=>e.href).sort(), 'Topics: every note and scene exactly once');
for (const t of topicEntries) assert(directory.includes('id="'+t.href.split('#')[1]+'"'),t.href);
for (const t of topics) assert(directory.includes('href="'+t.href+'"'),t.href);
const reco = directory.split('class="subject" id="reco"')[1].split('class="subject"')[0];
assert(reco.includes('notes/cms-tracking.html') && reco.includes(simulator+'#reco-cms-track'));
const home = read('_site/index.html');
for(const p of posts) {
  assert(home.includes('href="'+p.href+'"'), p.href);
  const html = read('_site/'+p.href);
  assert.equal(html.includes('aria-label="시리즈 순서"'),Boolean(p.series),p.file);
}
for(const group of [...topics,...series]) {
  const body = read('_site/'+group.href);
  let pos=body.indexOf('class="archive"');
  for (const p of group.items) {
    const next = body.indexOf('href="../'+p.href+'"',pos+1);
    assert(next>pos,group.href+' '+p.href);
    pos=next;
  }
}
const book = read('_site/library.html');
const explore = read('_site/explore.html');
const tracking = read('_site/notes/cms-tracking.html');
for (const p of posts) assert(book.includes('href="'+p.href+'"'),p.href);
for (const item of sceneEntries) assert(explore.includes('href="'+item.href+'"'),item.href);
assert.equal(new Set(sceneEntries.map(s=>s.href)).size,27);
for (const score of ['0.44','5.05','4.85','2.25','26.2 GeV','36.0 GeV']) assert(tracking.includes(score),score);
const routes = routeMap(posts);
for (const [hash, page] of Object.entries(routes)) {
  assert(read('_site/'+page.href).includes('../'+simulator+'#'+hash),hash);
  assert(read('_site/pbpb/library-links.js').includes(page.href),page.href);
}
for (const {href,english} of sceneEntries) {
  assert(entries.some(e=>e.english===english && e.href===href));
  if (english.endsWith('-cms') && !english.startsWith('dump') || english.startsWith('reco-cms-')) assert(routes[english],english);
}
const player = read('_site/'+simulator);
assert(home.includes('href="'+simulator+'#ip-cms"'));
assert.equal((player.match(/data-photo="/g)||[]).length,17);
for (const id of ['readingLink','mobileReading','trackJump']) assert(player.includes('id="'+id+'"'));
const hashes = new Set(['all','details',...sceneEntries.map(e=>e.href.split('#')[1])]);
let checked = 0, equations = 0;
for (const file of files) {
  const path = join('_site',file);
  const text = read(path);
  if (file!==simulator) {
    const nav = text.split('<nav class="primary"')[1].split('</nav>')[0];
    assert(nav.includes('topics.html"') && nav.includes('explore.html"'), file);
    assert.equal(nav.match(/aria-current="page"/g)?.length,1,file);
  }
  assert.equal((text.match(/<h1(?:\s|>)/g)||[]).length,1,path);
  assert(!/katex-error|@eq-|\$\$/.test(text), `${file} 수식 오류`);
  equations += (text.match(/class="katex"/g)||[]).length;
  for(const [,ref] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:image\/)/.test(ref)) continue;
    const [url, hash] = ref.split('#');
    const target = url ? join(dirname(path),decodeURI(url)) : path;
    if (file===simulator && !['../library.html','../explore.html'].includes(url)) assert(target.startsWith('_site/pbpb/'),ref);
    assert(target.startsWith('_site/') && existsSync(target),`${path} → ${ref}`);
    if (hash && target==='_site/'+simulator) assert(hashes.has(hash),ref);
    else if (hash) assert(read(target).includes(`id="${hash}"`), `${path} → ${ref}`);
    checked++;
  }
}
console.log(`검사 통과: 페이지 ${files.length}개 · 내부 링크와 파일 참조 ${checked}개 · 수식 ${equations}개 · 검색 대상 ${entries.length}개`);
