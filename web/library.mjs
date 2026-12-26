import { posts, series, topics, site } from './catalog.mjs';
import { icon } from './art.mjs';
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

// Each note has one place in Material's tree, even if it also belongs to a series.
export function courseTree(link) {
  function lessons(items) {
    return items.map(p => link(p, p.series ? `${p.chapter} · ${p.title}` : p.title));
  }
  function subject(topic) {
    const children = topic.sections
      ? topic.sections.map(([name, items]) => ({ [name]: lessons(items) }))
      : lessons(topic.items);
    return [link(topic, '전체 문서'), ...children];
  }
  return groups.map(([name, , items]) => ({
    [name]: items.length === 1 && items[0].title === name
      ? subject(items[0])
      : items.map(topic => ({ [topic.title]: subject(topic) }))
  }));
}

export function welcome() {
  const labs = routeMap(posts);
  const shortcuts = [
    ['reco-cms-track','궤적 후보 비교','히트 위치와 χ²'],
    ['reco-cms-charged','하전 강입자','트랙과 열량계 신호'],
    ['analysis-cms','제트 배경 보정','배경 밀도와 제트 면적']
  ];
  return `<h1>충돌에서 입자까지</h1>
    <p>납 이온이 가속기를 지나 충돌하고, 검출기에 남은 신호가 입자로 재구성되는 과정을 따라갑니다.</p>
    <h2 id="explore">LHC Explorer</h2>
    <ol>
      <li><a href="explore.html">이온원에서 빔 덤프까지</a></li>
      <li><a href="explore.html#ip-cms">CMS 충돌 지점</a></li>
    </ol>
    <h2 id="detectors">CMS 검출기</h2>
    <p><a href="notes/cms-hardware.html">CMS부터 보기</a> · <a href="notes/cms-detector.html">입자별 검출기 반응</a> · <a href="notes/cms-trigger.html">검출기와 트리거</a></p>
    <ul class="devices">${devices.map(d => `<li><a href="${esc(d.href)}">${esc(d.title)}</a></li>`).join('')}</ul>
    <h2 id="reconstruction">사건 재구성</h2>
    <p><a href="notes/cms-tracking.html">왜 가장 가까운 히트만 고르면 안 될까?</a></p>
    <ul>${shortcuts.map(([id,title,caption]) =>
      `<li><a href="${labs[id].href}#${id}">${title}</a> — ${caption}</li>`).join('')}</ul>
    <h2 id="workbook">CMS WorkBook</h2>
    <p><a href="notes/cms-workbook.html">CMS WorkBook 실습 가이드</a></p>
    <ol>
      <li><a href="notes/cms-dimuon.html">네 사건에서 뮤온쌍 고르기</a></li>
      <li><a href="notes/cms-objects.html">제트 겹침 제거</a></li>
      <li><a href="notes/cms-fit.html">일곱 구간의 신호량 적합</a></li>
    </ol>
    <h2 id="subjects">주제 색인</h2>
    <ul>${groups.map(([name, , items]) =>
      `<li><strong>${esc(name)}</strong> · ${items.map(t => `<a href="${t.href}">${esc(t.title)}</a>`).join(' · ')}</li>`).join('')}</ul>`;
}

export function libraryIndex(root,postList) {
  return `<div class="library-index"><div class="list-head"><h1>Library</h1>
    <nav><a href="topics.html">전체 주제</a><a href="series.html">시리즈</a></nav></div>
    ${groups.map(([name, ,items], index)=>`<section><h2 id="area-${index+1}">${esc(name)}</h2>
      ${postList(items.flatMap(g=>g.items),root)}</section>`).join('')}</div>`;
}

export function introduction() {
  return `<article class="intro"><header class="chapter-title"><div class="eyeline">About</div><h1>${esc(site.name)}</h1></header>
    <div class="prose"><p>물리학을 공부하며 쓴 노트와 직접 만든 시뮬레이션을 모아 두는 개인 공간입니다.</p>
    <h2>공부 기록</h2><p><a href="library.html">Library</a>에서는 ${posts.length}편의 글을 주제별로, <a href="series.html">독서 노트</a>에서는 책의 순서대로 읽을 수 있습니다. 예시 글에는 별도로 표시했습니다.</p>
    <h2>실습과 출처</h2><p><a href="explore.html">LHC Explorer</a>는 납 이온의 가속과 CMS 사건 재구성을 설명하는 교육용 모형입니다. 실제 충돌 기록이나 CMS의 공식 소프트웨어가 아닙니다. 개별 실습마다 가정과 수치가 다릅니다.</p>
    <p><a href="references.html">참고 문헌</a> · <a href="pbpb/detectors/SOURCES.md">사진 출처 (© CERN)</a></p></div></article>`;
}
