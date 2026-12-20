import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { posts, topics, series } from './catalog.mjs';

const read = file => readFileSync(file, 'utf8');
const docs = ['references.html',...posts.map(p=>p.href)];
const archives = ['index.html','topics.html','series.html',...[...topics,...series].map(g=>g.href)];
const files = readdirSync('_site',{recursive:true}).filter(f => f.endsWith('.html'));
const explorer = 'pbpb/index.html';
assert.deepEqual(files.sort(), [...docs,...archives,explorer].sort());
const entries = JSON.parse(read('_site/search-data.js').split(' = ').slice(1).join(' = ').slice(0,-1));
assert.deepEqual(entries.map(e=>e.href).sort(),docs.sort());
const home = read('_site/index.html');
assert(home.includes('href="pbpb/"'));
assert.equal((read('_site/'+explorer).match(/data-photo="/g)||[]).length, 17);
for(const p of posts) {
  assert(home.includes('href="'+p.href+'"'), p.href);
  const html = read('_site/'+p.href);
  assert.equal(html.includes('aria-label="시리즈 순서"'),Boolean(p.series),p.file);
}
for(const group of [...topics,...series]) {
  const body = read('_site/'+group.href);
  let pos=-1;
  for (const p of group.items) {
    const next = body.indexOf('href="../'+p.href+'"');
    assert(next>pos,group.href+' '+p.href);
    pos=next;
  }
}
let checked = 0, equations = 0;
for (const file of files) {
  const path = join('_site',file);
  const text = read(path);
  const isExplorer = file === explorer;
  assert.equal((text.match(/<h1(?:\s[^>]*)?>/g)||[]).length,1,path);
  assert(!/katex-error|@eq-|\$\$/.test(text), `${file} 수식 오류`);
  equations += (text.match(/class="katex"/g)||[]).length;
  for(const [,ref] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(ref)) continue;
    // The explorer uses hash routes and embeds its accelerator photographs.
    if (isExplorer && (ref.startsWith('data:image/webp;base64,') || ref === '#all')) continue;
    const [url, hash] = ref.split('#');
    const target = url ? join(dirname(path),decodeURI(url)) : path;
    if (isExplorer) assert(target.startsWith('_site/pbpb/'), ref);
    assert(target.startsWith('_site/') && existsSync(target),`${path} → ${ref}`);
    if (hash) assert(read(target).includes(`id="${hash}"`), `${path} → ${ref}`);
    checked++;
  }
}
console.log(`검사 통과: 페이지 ${files.length}개 · 내부 링크와 파일 참조 ${checked}개 · 수식 ${equations}개 · 검색 대상 ${entries.length}개`);
