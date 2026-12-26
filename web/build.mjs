import { mkdirSync, cpSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path/posix';
import { readPage, render, esc, math } from './render.mjs';
import { icon } from './art.mjs';
import { site, posts, topics, series } from './catalog.mjs';

import { library, explorePage, about, courseTree, welcome, libraryIndex, introduction } from './library.mjs';
import { topicIndex, topicDirectory, topicEntries } from './topics.mjs';
import { routeMap, explore, embedLabs, labBundle, sharedMotion, trackingExercise, sceneEntries, withLibraryLinks, libraryScript } from './explorer.mjs';

const map = routeMap(posts);
const refs = readPage('references.qmd');
const home = { href:'index.html', title:'시작하기', route:'index' };
const seriesIndex = { href:'series.html', title:'시리즈', route:'series' };
const pages = [home, explorePage, topicIndex, about, library, seriesIndex, ...topics, ...series, ...posts, refs];
const source = page => page.href.replace(/\.html$/, '.md');
const link = (page, title = page.title) => ({ [title]: source(page) });
const nav = [
  { '강의 노트': [link(home), ...courseTree(link)] },
  link(explorePage), link(topicIndex, '주제 색인'),
  { '시리즈': [link(seriesIndex, '전체 시리즈'), ...series.map(group => link(group))] },
  link(library, '전체 문서'), link(refs, '참고 문헌'), link(about)
];

const sample = p => p.sample ? '<span>예시 글</span>' : '';
const date = p => p.date ? `<time datetime="${p.date}">${p.date.replaceAll('-', '. ')}</time>` : '';
const chapter = p => p.series ? `${esc(p.chapter)}장` : '';

function seriesLinks(root) {
  return series.map(g => `<a class="series-item" href="${root}${g.href}">
    <span class="spine" aria-hidden="true">${icon('book')}</span>
    <span>${esc(g.title)}<small>글 ${g.items.length}편</small></span></a>`).join('');
}
function postList(items, root, inSeries = false, heading = 'h2') {
  if (!items.length) return '<p class="empty">아직 공개된 글이 없습니다.</p>';
  return `<ol class="post-list">${items.map(p => `<li>
    <a class="post-link" href="${root}${esc(p.href)}">
      <div class="meta"><strong>${inSeries ? chapter(p) : esc(p.topic)}</strong>
        ${!inSeries && p.series ? `<span>시리즈 · ${chapter(p)}</span>` : ''}
        ${date(p)}${sample(p)}</div>
      <${heading}>${esc(p.title)}</${heading}><p>${esc(p.summary)}</p>
      ${inSeries && p.formula ? `<span class="formula">${math(p.formula)}</span>` : ''}
    </a>
    ${p.series && p.scenes?.length===1 ? `<a class="lab-shortcut" href="${root}${esc(p.href)}#${esc(p.scenes[0])}" aria-label="${esc(p.title)} 실습 열기">실습 열기 ${icon('next')}</a>` : ''}
  </li>`).join('')}</ol>`;
}
function archive(page, root) {
  const byTopic = page.route === 'topics';
  const parent = byTopic ? topicIndex : seriesIndex;
  function contents() {
    if (page.sections) return page.sections.map(([label,items],index)=>
      `<section id="part-${index + 1}"><h2>${esc(label)}</h2>${postList(items,root,false,'h3')}</section>`).join('');
    if (page.items) return postList(page.items,root,!byTopic);
    return seriesLinks(root) || '<p class="empty">등록된 글이 없습니다.</p>';
  }
  return `<div class="archive">
    <a class="trail" href="${root}${page.items ? parent.href : home.href}">${icon('back')}${page.items ? parent.title : '홈'}</a>
    <h1>${esc(page.title)}</h1>
    ${contents()}
  </div>`;
}

function relatedNotes(page, html, root) {
  // Use the author's in-text references, not the extra links injected by labs.
  const byHref = new Map(posts.map(p => [p.href, p]));
  const related = new Set();
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"#?]+)(?:[#?][^"]*)?"/g)) {
    if (/^(?:[a-z]+:|\/)/i.test(href)) continue;
    const target = byHref.get(join(dirname(page.href), href));
    if (target && target !== page) related.add(target);
    if (related.size === 5) break;
  }
  if (!related.size) return '';
  return `<nav class="related" aria-label="관련 문서"><strong>관련 문서</strong>
    ${[...related].map(p => `<a href="${root}${esc(p.href)}">${esc(p.title)}</a>`).join('')}
  </nav>`;
}

function article(page, root) {
  const { html, headers } = render(page);
  const group = series.find(g => g.title === page.series);
  const idx = group?.items.indexOf(page);
  const topic = topics.find(t => t.title === page.topic);
  const section = topic?.sections?.findIndex(([, items]) => items.includes(page)) ?? -1;
  const trail = [`<a href="${root}index.html">시작하기</a>`];
  if (topic) trail.push(`<a href="${root}${topic.href}">${esc(topic.title)}</a>`);
  if (section >= 0) trail.push(`<a href="${root}${topic.href}#part-${section + 1}">${esc(topic.sections[section][0])}</a>`);
  if (group) trail.push(`<a href="${root}${group.href}">${chapter(page)} · 시리즈</a>`);
  const turn = (p,dir) => p ? `<a rel="${dir}" href="${root}${esc(p.href)}">
    ${icon(dir === 'prev' ? 'back' : 'next')}<span>${chapter(p)} · ${esc(p.title)}</span></a>` : '';
  const chapters = group ? `<nav class="parts" aria-label="시리즈 순서">
    <strong><a href="${root}${group.href}">시리즈 목차</a></strong>
    ${group.items.map(p => `<a href="${root}${esc(p.href)}" ${p === page ? 'aria-current="page"' : ''}>${chapter(p)} · ${esc(p.title)}</a>`).join('')}
  </nav>` : '';
  const back = topic || library;
  return { headers, html: `<div class="reading">
      <header class="chapter-title">
        <nav class="wiki-path" aria-label="문서 위치">${trail.join('')}</nav>
        <h1>${esc(page.title)}</h1>
        ${page.english ? `<p lang="en">${esc(page.english)}</p>` : ''}
        ${page.date || page.sample ? `<div class="meta">${date(page)}${sample(page)}</div>` : ''}
      </header>
      <div class="prose">${embedLabs(page,html.replace('<!-- tracking-exercise -->',trackingExercise))}</div>
      ${relatedNotes(page, html, root)}
      <nav class="turn" aria-label="글 이동">${group
        ? turn(group.items[idx-1],'prev') + turn(group.items[idx+1],'next')
        : `<a href="${root}${back.href}">${icon('back')} ${esc(back.title)} 글 목록</a>`}</nav>
    ${chapters}
  </div>` };
}

// The article renderer owns note anchors. Index pages use their existing
// section IDs, including the part-N links in reconstruction breadcrumbs.
function directory(page, root) {
  const html = page === home ? welcome()
    : page === topicIndex ? topicDirectory()
    : page === library ? libraryIndex(root,postList)
    : page === explorePage ? explore()
    : page === about ? introduction()
    : archive(page, root);
  const headers = page.sections
    ? page.sections.map(([text], index) => ({ text, depth:2, id:'part-' + (index + 1) }))
    : [...html.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)]
        .map(([, id, text]) => ({ id, text, depth:2 }));
  return { html, headers };
}

const searchable = [...topicEntries, ...sceneEntries.map(entry => ({
  ...entry, href:(map[entry.english]?.href ?? explorePage.href) + '#' + entry.english
}))];

function documentFor(page) {
  const base = relative(dirname(page.href), '.');
  const root = base ? base + '/' : '';
  const body = page.route ? directory(page, root) : article(page, root);
  const script = page === explorePage || page.hardware || page.scenes?.length
    ? `<script defer src="${root}labs.js"></script>` : '';
  return {
    source:source(page), title:page.title, description:page.summary || page.title,
    headers:body.headers,
    html:body.html.replace('<h1>', '<h1 id="page-title">') + script,
    search:searchable.filter(entry => entry.href.startsWith(page.href + '#'))
      .map(entry => ({location:entry.href, title:entry.title,
        text:[entry.english, entry.summary, entry.body].filter(Boolean).join(' ')}))
  };
}

const output = process.argv[3];
if (process.argv[2] !== '--material' || !output) {
  throw new Error('Run npm run build or python3 -m mkdocs build');
}
function write(path, content) {
  const dest = join(output, path);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, content);
}

const documents = pages.map(documentFor);
write('labs.js',labBundle());

for (const file of ['web/labs.css','web/reader.js', 'web/mark.svg', 'tokens.css']) {
  cpSync(file, output+'/' + file.replace('web/', ''));
}
cpSync('pbpb', output+'/pbpb', {recursive:true});
// Keep the standalone export self-contained, using the exact same geometry as inline labs.
for(const name of sharedMotion){
  cpSync('web/'+name+'.js',output+'/pbpb/motion/'+name.split('/').at(-1)+'.js');
}
write('pbpb/index.html',withLibraryLinks());
write('pbpb/library-links.js', libraryScript(map));
for (const file of ['katex.min.css', 'fonts']) cpSync('node_modules/katex/dist/' + file, output+'/katex/' + file, {recursive:true});
cpSync('node_modules/katex/LICENSE', output+'/katex/LICENSE');
if (existsSync('figures')) cpSync('figures', output+'/figures', {recursive:true});
write('.nojekyll','');
process.stdout.write(JSON.stringify({ name:site.name, nav, pages:documents }));
