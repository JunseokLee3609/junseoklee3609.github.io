import { hardwareBundle } from './hardware.mjs';
import { lessonFor, lessonPlate, lessonKeywords } from './principles.mjs';
import { mkdirSync, cpSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path/posix';
import { readPage, render, esc, math } from './render.mjs';
import { icon } from './art.mjs';
import { site, posts, topics, series } from './catalog.mjs';

import { library, explorePage, about, bookshelf, welcome, libraryIndex, introduction } from './library.mjs';
import { topicIndex, topicShelf, topicDirectory, topicEntries } from './topics.mjs';
import { routeMap, explore, embedLabs, labBundle, sharedMotion, trackingExercise, sceneEntries, withLibraryLinks, libraryScript, detectorParts } from './explorer.mjs';

const map = routeMap(posts);
const refs = readPage('references.qmd');
const home = { href:'index.html', title:'Home', route:'index' };
const seriesIndex = { href:'series.html', title:'시리즈', route:'series' };
const menu = [home, explorePage, topicIndex, about];
const menuLabels = new Map([[home, 'Wiki'], [topicIndex, '주제 색인']]);
const pages = [...menu,library,seriesIndex,...topics,...series,...posts,refs];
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
  const plate = lessonPlate(page, detectorParts);
  // Preserve the author's opening question before introducing the interactive model.
  const opening = plate ? /^\s*<p>.*?<\/p>/s.exec(html)?.[0] ?? '' : '';
  const overview = page.file === 'notes/cms-detector.qmd' ? `
    <figure class="cms-overview-photo">
      <a href="cms-hardware.html"><img src="../pbpb/detectors/cms.webp" width="540" height="360"
        alt="CMS 배럴과 열린 원판형 엔드캡. 가운데 구멍을 따라 빔이 지나간다."></a>
      <figcaption>빔 축을 따라 본 CMS. 입자는 충돌점에서 바깥쪽 검출층으로 진행한다.
        <a href="cms-hardware.html">장치별 단면도와 사진</a> ·
        <a href="https://cds.cern.ch/images/CERN-PHOTO-202108-102-7">© CERN ↗</a></figcaption>
    </figure>` : '';
  const content = html.slice(opening.length).replace('<!-- tracking-exercise -->', trackingExercise);
  const group = series.find(g => g.title === page.series);
  const idx = group?.items.indexOf(page);
  const topic = topics.find(t => t.title === page.topic);
  const section = topic?.sections?.findIndex(([, items]) => items.includes(page)) ?? -1;
  const trail = [`<a href="${root}index.html">Wiki</a>`];
  if (topic) trail.push(`<a href="${root}${topic.href}">${esc(topic.title)}</a>`);
  if (section >= 0) trail.push(`<a href="${root}${topic.href}#part-${section + 1}">${esc(topic.sections[section][0])}</a>`);
  if (group) trail.push(`<a href="${root}${group.href}">${chapter(page)} · 시리즈</a>`);
  const turn = (p,dir) => p ? `<a rel="${dir}" href="${root}${esc(p.href)}">
    ${icon(dir === 'prev' ? 'back' : 'next')}<span>${chapter(p)} · ${esc(p.title)}</span></a>` : '';
  const contents = headers.length ? `<nav class="toc" aria-label="이 문서의 목차">
    <strong>이 문서의 목차</strong>
    ${headers.map(h => `<a href="#${h.id}" data-depth="${h.depth}">${esc(h.text)}</a>`).join('')}
  </nav>` : '';
  const chapters = group ? `<nav class="parts" aria-label="시리즈 순서">
    <strong><a href="${root}${group.href}">시리즈 목차</a></strong>
    ${group.items.map(p => `<a href="${root}${esc(p.href)}" ${p === page ? 'aria-current="page"' : ''}>${chapter(p)} · ${esc(p.title)}</a>`).join('')}
  </nav>` : '';
  const back = topic || library;
  return `<div class="reading">
    <article>
      <header class="chapter-title">
        <nav class="wiki-path" aria-label="문서 위치">${trail.join('')}</nav>
        <h1>${esc(page.title)}</h1>
        ${page.english ? `<p lang="en">${esc(page.english)}</p>` : ''}
        ${page.date || page.sample ? `<div class="meta">${date(page)}${sample(page)}</div>` : ''}
      </header>
      ${opening ? `<div class="prose">${opening}</div>` : ''}
      ${overview}
      ${plate}
      <div class="prose">${embedLabs(page,content)}</div>
      ${relatedNotes(page, html, root)}
      <nav class="turn" aria-label="글 이동">${group
        ? turn(group.items[idx-1],'prev') + turn(group.items[idx+1],'next')
        : `<a href="${root}${back.href}">${icon('back')} ${esc(back.title)} 글 목록</a>`}</nav>
    </article>
    ${contents || chapters ? `<aside class="local" id="outline">${contents}${chapters}</aside>` : ''}
  </div>`;
}

function documentFor(page) {
  const root = relative(dirname(page.href), '.') ? relative(dirname(page.href), '.') + '/' : '';
  const title = page === home ? site.name : page.title + ' · ' + site.name;
  const active = page.route === 'topics' ? topicIndex : menu.includes(page) ? page : home;
  const html = page === home ? welcome()
    : page === topicIndex ? topicDirectory()
    : page === library ? libraryIndex(root,postList)
    : page === explorePage ? explore()
    : page === about ? introduction()
    : page.route ? archive(page,root) : article(page,root);
  return `<!doctype html>
<html lang="ko" data-root="${root}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.summary || title)}">
<script>try { document.documentElement.dataset.theme = localStorage.getItem('physics-theme') || 'light' } catch {}</script>
<link rel="icon" href="${root}mark.svg">
<link rel="stylesheet" href="${root}katex/katex.min.css">
<link rel="stylesheet" href="${root}style.css">
<link rel="stylesheet" href="${root}blog.css">
<link rel="stylesheet" href="${root}library.css">
<script defer src="${root}search-data.js"></script>
<script defer src="${root}reader.js"></script>
<link rel="stylesheet" href="${root}labs.css">
${page === explorePage || lessonFor(page) ? `<link rel="stylesheet" href="${root}principles.css">` : ''}
${lessonFor(page) ? `<script defer src="${root}principles.js"></script>` : ''}
${page.hardware?`<script defer src="${root}hardware.js"></script>`:''}
${page===explorePage||page.hardware||page.scenes?.length?`<script defer src="${root}labs.js"></script>`:''}
</head>
<body id="top">
<a class="skip" href="#main">본문으로 이동</a>
<header class="mast">
  <div class="frame bar">
    <button class="tree-switch square" aria-label="${page === topicIndex ? '분야 바로가기' : '주제 목차'}" aria-controls="tree" aria-expanded="false">${icon('menu')}</button>
    <a class="identity" href="${root}index.html"><img src="${root}mark.svg" width="30" height="30" alt=""><span>${esc(site.name)}</span></a>
    <nav class="primary" aria-label="메인 메뉴">
      ${menu.map(p=>`<a href="${root}${p.href}" ${p===active?'aria-current="page"':''}>${menuLabels.get(p) || p.title}</a>`).join('')}
    </nav>
    ${html.includes('<aside class="local" id="outline">') ? `<button class="outline-switch" aria-controls="outline" aria-expanded="false">목차 ${icon('down')}</button>` : ''}
    <button class="find" aria-label="글 검색" aria-haspopup="dialog">${icon('search')}<span>위키 검색</span><kbd>⌘ K</kbd></button>
    <button class="theme square" aria-label="어두운 테마" aria-pressed="false">${icon('moon')}${icon('sun')}</button>
  </div>
</header>
<main class="frame" id="main"><div class="desk">${page === topicIndex ? topicShelf() : bookshelf(page,root)}<div class="workspace">${html}</div></div></main>
<footer class="frame"><span>© ${esc(site.name)}</span><a href="${root}about.html">About</a><a href="${root}references.html">참고 문헌</a><a href="#top">맨 위로 ${icon('up')}</a></footer>
<dialog aria-label="글 검색">
  <div class="search-bar">${icon('search')}<input type="search" aria-label="글 검색" placeholder="제목, 주제, 실습, 본문 검색" autocomplete="off" autofocus>
    <button class="dismiss square" aria-label="검색 닫기">${icon('close')}</button></div>
  <p id="status" role="status"></p><div id="results"></div>
</dialog>
</body></html>`;
}

function write(path, content) {
  mkdirSync(dirname('_site/' + path), { recursive: true });
  writeFileSync('_site/' + path, content);
}

function searchData() {
  const entries = [...posts,refs].map(page => {
    const {title, english, topic, series, href, body, summary} = page;
    const text = body.replace(/<!--.*?-->|\]\([^)]*\)/g,' ').replace(/[#*$]/g, '').replace(/\s+/g, ' ');
    return {title, english, topic, series, href, summary, body: text + ' ' + lessonKeywords(page)};
  });
  entries.unshift(...topicEntries);
  entries.push(...sceneEntries.map(e=>({...e,topic:map[e.english]?'본문 실습':'Explore',
    href:(map[e.english]?.href ?? 'explore.html')+'#'+e.english})));
  return `window.notes = ${JSON.stringify(entries)};`;
}

const assets = ['web/labs.css','web/principles.css','web/principles.js','web/reader.js', 'web/mark.svg', 'web/library.css', 'web/style.css', 'web/blog.css', 'tokens.css'];
const files = new Map(assets.map(file => [file.replace('web/', ''), file]));
for (const name of sharedMotion) {
  files.set('pbpb/motion/' + name.split('/').at(-1) + '.js', 'web/' + name + '.js');
}
files.set('katex/katex.min.css', 'node_modules/katex/dist/katex.min.css');
files.set('katex/LICENSE', 'node_modules/katex/LICENSE');
const directories = new Map([
  ['pbpb', 'pbpb'],
  ['motion', 'web/motion'],
  ['katex/fonts', 'node_modules/katex/dist/fonts']
]);
if (existsSync('figures')) directories.set('figures', 'figures');

const generated = new Map([
  ['labs.js', labBundle],
  ['hardware.js', hardwareBundle],
  ['search-data.js', searchData],
  ['pbpb/index.html', withLibraryLinks],
  ['pbpb/library-links.js', () => libraryScript(map)]
]);

if (process.argv[2] === '--preview') {
  const { servePreview } = await import('./preview.mjs');
  const routes = new Map(generated);
  for (const page of pages) routes.set(page.href, () => documentFor(page));
  servePreview(routes, files, directories, Number(process.argv[3] ?? 4310));
} else {
  const documents = pages.map(p => [p.href, documentFor(p)]);
  rmSync('_site', { recursive:true, force:true });
  for (const [href, html] of documents) write(href, html);
  // Overrides for standalone labs must follow the base directory copies.
  for (const [dest, source] of directories) cpSync(source, '_site/' + dest, {recursive:true});
  for (const [dest, source] of files) cpSync(source, '_site/' + dest);
  for (const [dest, renderFile] of generated) write(dest, renderFile());
  write('.nojekyll', '');
  console.log(`글 ${posts.length}편 · 주제 ${topicEntries.length}개 · 시리즈 ${series.length}개 · 실습 ${sceneEntries.length}개 · 총 ${pages.length+1}페이지`);
}
