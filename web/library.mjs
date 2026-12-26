import { posts, series, topics, site } from './catalog.mjs';
import { icon } from './art.mjs';
import { detectorPlate } from './plate.mjs';
import { esc } from './render.mjs';
import { routeMap } from './explorer.mjs';

export const library = {title:'Library',route:'library',href:'library.html'};
export const explorePage = {title:'Explore',route:'explore',href:'explore.html'};
export const about = {title:'About',route:'about',href:'about.html'};
const areas = [
  ['CMS','atom',['CMS 검출기','검출기와 트리거','사건 재구성','CMS 분석 기초','CMSSW 기초','CMS WorkBook']],
  ['가속기와 중이온','wave',['가속기와 빔','중이온 물리']],
  ['이론물리','wave',['양자장론','QCD']],
  ['수학','math',['수학']], ['프로그래밍','code',['프로그래밍']]
];
const known = new Set(areas.flatMap(([, ,names])=>names));
export function groupTopics(entries) {
  return areas.map(([name,symbol,names])=>[name,symbol,names.map(n=>entries.find(g=>g.title===n)).filter(Boolean)])
    .concat(entries.filter(g=>!known.has(g.title)).map(g=>[g.title,'folder',[g]]))
    .filter(([, ,items])=>items.length);
}
const groups = groupTopics(topics);
const hardware = posts.find(p => p.hardware);
// Use the same heading order as the hardware guide, including non-device sections.
const devices = hardware ? hardware.body.split(/^## /m).slice(1).flatMap((section, index) => {
  if (!section.includes('<!-- hardware:')) return [];
  return [{ title:section.split('\n')[0].trim(), href:`${hardware.href}#section-${index + 1}` }];
}) : [];

export function bookshelf(page, root) {
  const link = (p, label = p.title) =>
    `<a href="${root}${esc(p.href)}"${page.href === p.href ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  const leaves = items => items.map(p =>
    link(p, p.series ? `${p.chapter} · ${p.title}` : p.title)).join('');
  const active = topic => topic === page || topic.items.includes(page);

  function branch(label, children, open, symbol = '') {
    return `<details${open ? ' open' : ''}>
      <summary>${symbol ? icon(symbol) : ''}<strong>${esc(label)}</strong>${icon('down')}</summary>
      <div>${children}</div>
    </details>`;
  }

  function subject(topic) {
    if (topic.items[0] === hardware && devices.length) {
      return branch(topic.title, link(hardware, '검출기 개요') + leaves(devices), active(topic));
    }
    if (topic.items.length === 1) return link(topic.items[0], topic.title);
    const list = topic.sections
      ? topic.sections.map(([name, items]) =>
        branch(name, leaves(items), items.includes(page))).join('')
      : leaves(topic.items);
    return branch(topic.title, link(topic, '전체 문서') + list, active(topic));
  }

  const currentGroup = groups.find(([, ,items]) => items.some(active));
  const tree = groups.map(group => {
    const [name, symbol, topics] = group;
    const list = topics.length === 1 && topics[0].title === name
      ? leaves(topics[0].items) : topics.map(subject).join('');
    return branch(name, list, group === (currentGroup || groups[0]), symbol);
  }).join('');

  return `<aside class="shelf"><nav id="tree" aria-label="주제 목차">
    <a class="shelf-title" href="${root}index.html">${icon('book')}위키 홈</a>
    ${tree}
    <div class="shelf-extra">
      <a href="${root}${library.href}">전체 문서</a>
      ${series.length ? branch('시리즈', link({href:'series.html'},'전체 시리즈') +
        series.map(g => link(g)).join(''), page.route === 'series', 'papers') : ''}
      ${link({href:'references.html'},'참고 문헌')}
    </div>
  </nav></aside>`;
}

// The home page is a starting point; the tree and library retain every article.
function topicRow(topic) {
  const first = topic.items[0];
  const target = topic.items.length === 1 ? first : topic;
  const shortcuts = topic.sections
    ? topic.sections.map(([name], index) =>
      `<a href="${topic.href}#part-${index + 1}">${esc(name)}</a>`).join('')
    : topic.items.slice(0, topic.items.length > 3 ? 1 : 3).map(p =>
      `<a href="${p.href}">${esc(p.title)}</a>`).join('');
  return `<div class="index-row">
    <h3><a href="${target.href}">${esc(topic.title)}${icon('next')}</a></h3>
    <div>${shortcuts}</div>
  </div>`;
}

export function welcome() {
  const index = groups.map(([name, symbol, items]) => `<section class="wiki-group">
    <h2>${icon(symbol)}${esc(name)}</h2>
    ${items.map(topicRow).join('')}
  </section>`).join('');
  const labs = routeMap(posts);
  const shortcuts = [
    ['reco-cms-track','궤적 후보 비교','히트 위치와 χ²'],
    ['reco-cms-charged','하전 강입자','트랙과 열량계 신호'],
    ['analysis-cms','제트 배경 보정','배경 밀도와 제트 면적']
  ];
  return `<section class="cover">${detectorPlate()}<div class="cover-text">
    <div class="eyeline">LHC Explorer <span>/</span> PbPb</div>
    <h1>충돌에서 입자까지</h1>
    <p>납 이온이 가속기를 지나 충돌하고, 검출기에 남은 신호가 입자로 재구성되는 과정을 따라갑니다.</p>
    <div class="cover-actions"><a class="action" href="explore.html">탐색 시작 ${icon('next')}</a><a href="notes/cms-hardware.html">CMS부터 보기</a></div>
  </div></section>
  <div class="directory">
    <div class="wiki-index">
      <div class="list-head"><a href="topics.html">주제 색인 ${icon('next')}</a>
        <button class="density" aria-label="간단히 보기" title="간단히 보기" aria-pressed="false">${icon('rows')}${icon('grid')}</button>
      </div>
      ${index}
    </div>
    <aside class="jump">
      <h2><a href="topics.html#reco">실습 바로가기 ${icon('next')}</a></h2>
      ${shortcuts.map(([id,title,caption]) =>
        `<a class="shortcut" href="${labs[id].href}#${id}"><div><strong>${title}</strong><small>${caption}</small></div>${icon('next')}</a>`).join('')}
      <a class="feature-note" href="notes/cms-workbook.html">${icon('book')}CMS WorkBook 실습 가이드</a>
      <a class="feature-note" href="notes/cms-tracking.html">${icon('book')}왜 가장 가까운 히트만 고르면 안 될까?</a>
    </aside>
  </div>`;
}

export function libraryIndex(root,postList) {
  return `<div class="library-index"><div class="list-head"><h1>Library</h1>
    <nav><a href="topics.html">전체 주제</a><a href="series.html">시리즈</a></nav></div>
    ${groups.map(([name,symbol,items])=>`<section><h2>${icon(symbol)}${esc(name)}</h2>
      ${postList(items.flatMap(g=>g.items),root)}</section>`).join('')}</div>`;
}

export function introduction() {
  return `<article class="intro"><header class="chapter-title"><div class="eyeline">About</div><h1>${esc(site.name)}</h1></header>
    <div class="prose"><p>물리학을 공부하며 쓴 노트와 직접 만든 시뮬레이션을 모아 두는 개인 공간입니다.</p>
    <h2>공부 기록</h2><p><a href="library.html">Library</a>에서는 ${posts.length}편의 글을 주제별로, <a href="series.html">독서 노트</a>에서는 책의 순서대로 읽을 수 있습니다. 예시 글에는 별도로 표시했습니다.</p>
    <h2>실습과 출처</h2><p><a href="explore.html">LHC Explorer</a>는 납 이온의 가속과 CMS 사건 재구성을 설명하는 교육용 모형입니다. 실제 충돌 기록이나 CMS의 공식 소프트웨어가 아닙니다. 개별 실습마다 가정과 수치가 다릅니다.</p>
    <p><a href="references.html">참고 문헌</a> · <a href="pbpb/detectors/SOURCES.md">사진 출처 (© CERN)</a></p></div></article>`;
}
