import { mkdirSync, cpSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, relative } from 'node:path/posix';
import { readPage, render, esc, math } from './render.mjs';
import { icon } from './art.mjs';
import { site, posts, topics, series, groupHref } from './catalog.mjs';

import { library, explorePage, about, bookshelf, welcome, libraryIndex, introduction } from './library.mjs';
import { routeMap, explore, articleLinks, trackingExercise, sceneEntries, withLibraryLinks, libraryScript } from './explorer.mjs';

const map = routeMap(posts);
const refs = readPage('references.qmd');
const home = { href:'index.html', title:'Home', route:'index' };
const topicIndex = { href:'topics.html', title:'주제', route:'topics' };
const seriesIndex = { href:'series.html', title:'시리즈', route:'series' };
const pages = [home,library,explorePage,about,topicIndex,seriesIndex,...topics,...series,...posts,refs];
const names = new Map([['프로그래밍','code'],['수학','math'],['양자장론','wave'],['QCD','atom']]);
const topicIcon = title => icon(names.get(title) || 'folder');
const sample = p => p.sample ? '<span>예시 글</span>' : '';
const date = p => p.date ? `<time datetime="${p.date}">${p.date.replaceAll('-', '. ')}</time>` : '';
const chapter = p => p.series ? `${esc(p.chapter)}장` : '';

function topicLinks(root) {
  return topics.map(g => `<a class="topic" href="${root}${g.href}">
    ${topicIcon(g.title)}<span>${esc(g.title)}</span><small>${g.items.length}</small></a>`).join('');
}
function seriesLinks(root) {
  return series.map(g => `<a class="series-item" href="${root}${g.href}">
    <span class="spine" aria-hidden="true">${icon('book')}</span>
    <span>${esc(g.title)}<small>글 ${g.items.length}편</small></span></a>`).join('');
}
function postList(items, root, inSeries = false) {
  if (!items.length) return '<p class="empty">아직 공개된 글이 없습니다.</p>';
  return `<ol class="post-list">${items.map(p => `<li>
    <a class="post-link" href="${root}${esc(p.href)}">
      <div class="meta"><strong>${inSeries ? chapter(p) : esc(p.topic)}</strong>
        ${!inSeries && p.series ? `<span>시리즈 · ${chapter(p)}</span>` : ''}
        ${date(p)}${sample(p)}</div>
      <h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p>
      ${inSeries && p.formula ? `<span class="formula">${math(p.formula)}</span>` : ''}
    </a>
  </li>`).join('')}</ol>`;
}
function archive(page, root) {
  const byTopic = page.route === 'topics';
  const parent = byTopic ? topicIndex : seriesIndex;
  const links = byTopic ? topicLinks(root) : seriesLinks(root);
  return `<div class="archive">
    <a class="trail" href="${root}${page.items ? parent.href : home.href}">${icon('back')}${page.items ? parent.title : '홈'}</a>
    <h1>${esc(page.title)}</h1>
    ${page.items ? postList(page.items,root,!byTopic) : links || '<p class="empty">등록된 글이 없습니다.</p>'}
  </div>`;
}

function article(page, root) {
  const { html, headers } = render(page);
  const group = series.find(g=>g.title===page.series);
  const idx = group?.items.indexOf(page);
  const topic = page.topic ? `<a href="${root}${groupHref('topics',page.topic)}">${esc(page.topic)}</a>` : '';
  const turn = (p,dir) => p ? `<a rel="${dir}" href="${root}${esc(p.href)}">
    ${icon(dir === 'prev' ? 'back' : 'next')}<span>${chapter(p)} · ${esc(p.title)}</span></a>` : '';
  const crumbs = group ? `<a class="trail" href="${root}${group.href}">${icon('back')} ${esc(group.title)}</a>`
    : `<a class="trail" href="${root}library.html">${icon('back')}Library</a>`;
  return `<div class="reading">
    <article>
      <header class="chapter-title">
        ${crumbs}
        <h1>${esc(page.title)}</h1>
        ${page.english ? `<p lang="en">${esc(page.english)}</p>` : ''}
        ${topic ? `<div class="meta">${topic}${group ? `<span>${chapter(page)}</span>` : ''}${date(page)}${sample(page)}</div>` : ''}
      </header>
      <div class="prose">${html.replace('<!-- tracking-exercise -->',trackingExercise)}</div>
      ${articleLinks(page,root)}
      <nav class="turn" aria-label="글 이동">${group
        ? turn(group.items[idx-1],'prev') + turn(group.items[idx+1],'next')
        : topic ? `<a href="${root}${groupHref('topics',page.topic)}">${icon('back')} ${esc(page.topic)} 글 목록</a>` : crumbs}</nav>
    </article>
    <aside class="local">
      ${headers.length ? `<nav class="toc" aria-label="이 글의 목차"><strong>이 글의 목차</strong>
        ${headers.map(h=>`<a href="#${h.id}">${esc(h.text)}</a>`).join('')}
      </nav>` : ''}
      ${group ? `<nav class="parts" aria-label="시리즈 순서"><strong><a href="${root}${group.href}">시리즈 목차</a></strong>
        ${group.items.map(p=>`<a href="${root}${esc(p.href)}" ${p===page?'aria-current="page"':''}>${chapter(p)} · ${esc(p.title)}</a>`).join('')}
      </nav>` : ''}
    </aside>
  </div>`;
}

function documentFor(page) {
  const root = relative(dirname(page.href), '.') ? relative(dirname(page.href), '.') + '/' : '';
  const title = page === home ? site.name : page.title + ' · ' + site.name;
  const active = [home, explorePage, about].includes(page) ? page : library;
  const html = page === home ? welcome()
    : page === library ? libraryIndex(root,postList)
    : page === explorePage ? explore(map)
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
</head>
<body id="top">
<a class="skip" href="#main">본문으로 이동</a>
<header class="mast">
  <div class="frame bar">
    <a class="identity" href="${root}index.html"><img src="${root}mark.svg" width="30" height="30" alt="">${esc(site.name)}</a>
    <nav class="primary" aria-label="메인 메뉴">
      ${[home,library,explorePage,about].map(p=>`<a href="${root}${p.href}" ${p===active?'aria-current="page"':''}>${p.title}</a>`).join('')}
    </nav>
    <button class="find" aria-label="글 검색" aria-haspopup="dialog">${icon('search')}<span>검색</span><kbd>⌘ K</kbd></button>
    <button class="theme square" aria-label="어두운 테마" aria-pressed="false">${icon('moon')}${icon('sun')}</button>
  </div>
</header>
<main class="frame" id="main"><div class="desk">${bookshelf(page,root)}<div class="workspace">${html}</div></div></main>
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

const documents = pages.map(p=>[p.href,documentFor(p)]);
rmSync('_site', { recursive: true, force: true });
for (const [href,html] of documents) write(href,html);
const entries = [...posts,refs].map(({title, english, topic, series, href, body, summary}) =>
  ({title, english, topic, series, href, summary, body: body.replace(/<!--.*?-->|\]\([^)]*\)/g,' ').replace(/[#*$]/g, '').replace(/\s+/g, ' ')}));
entries.push(...sceneEntries);
write('search-data.js', `window.notes = ${JSON.stringify(entries)};`);
for (const file of ['web/reader.js', 'web/mark.svg', 'web/library.css', 'web/style.css', 'web/blog.css', 'tokens.css']) {
  cpSync(file, '_site/' + file.replace('web/', ''));
}
cpSync('pbpb', '_site/pbpb', {recursive:true});
write('pbpb/index.html',withLibraryLinks());
write('pbpb/library-links.js', libraryScript(map));
cpSync('web/motion', '_site/motion', {recursive:true});
for (const file of ['katex.min.css', 'fonts']) cpSync('node_modules/katex/dist/' + file, '_site/katex/' + file, {recursive:true});
cpSync('node_modules/katex/LICENSE', '_site/katex/LICENSE');
if (existsSync('figures')) cpSync('figures', '_site/figures', {recursive:true});
write('.nojekyll','');
console.log(`글 ${posts.length}편 · 주제 ${topics.length}개 · 시리즈 ${series.length}개 · 실습 ${sceneEntries.length}개 · 총 ${pages.length+1}페이지`);
