import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { icon } from './art.mjs';
import { esc } from './render.mjs';

// Use the exported lesson's own states and calculations for the inline exercise.
const lessons = runInNewContext(readFileSync('pbpb/lead-after.js', 'utf8') + '\nrecoLab;', {lang: ko => ko});
export const simulator = 'pbpb/index.html';
export const stages = [
  ['source','이온원'], ['linac','Linac3'], ['foil','첫 박막'], ['leir','LEIR'], ['ps','PS'],
  ['strip','완전 박리'], ['sps','SPS'], ['lhc','LHC'], ['ip-cms','충돌'], ['response-cms','검출기 응답'],
  ['digi-cms','ADC'], ['l1-cms','L1'], ['daq-cms','DAQ'], ['trigger-cms','HLT'], ['tracks-cms','궤적'],
  ['vertex-cms','꼭짓점'], ['reco-cms','Particle Flow'], ['analysis-cms','중이온 분석'], ['dump-cms','빔 덤프']
];
const sections = [
  [1,8,'납 이온 가속','이온원에서 나온 납이 여러 가속기를 거쳐 LHC에 도달한다.'],
  [9,14,'충돌과 사건 선택','검출기 신호를 읽고 어떤 충돌을 저장할지 결정한다.'],
  [15,17,'사건 재구성','흩어진 히트를 궤적으로 잇고 입자의 종류와 운동량을 추정한다.'],
  [18,18,'제트와 배경','입자를 묶어 제트를 만들고 중이온 충돌의 배경을 추정한다.']
];
const comparisons = Object.entries(lessons).map(([key,mod]) => ['reco-cms-'+key,mod.name,mod.options]);
export const scenes = [...stages,...comparisons];
export const sceneEntries = scenes.map(([id,name,options])=>({
  title:name, english:id, topic:options?'RECO 비교 실습':'LHC Explorer', href:simulator+'#'+id,
  summary:options ? options.join(' / ') : 'PbPb · '+id.split('-')[0], body:'CMS PbPb '+id.replaceAll('-',' ')+(id.includes('track')?' Tracking 궤적 재구성 트랙 CKF':'')
}));

export function routeMap(posts) {
  const map = {};
  for (const page of posts) for (const id of page.scenes || []) {
    if (!scenes.some(([key])=>key===id) || map[id]) throw Error(`실습 연결 오류: ${page.file} → ${id}`);
    map[id]={href:page.href, title:page.title};
  }
  return map;
}

export function explore(map) {
  const paper = id=>map[id] ? `<a class="read-link" href="${map[id].href}">${icon('book')}${esc(map[id].title)}</a>` : '';
  const chapter = ([start,end,title,intro]) => `<section class="station">
    <div class="station-no">${String(start).padStart(2,'0')}${end!==start?'–'+String(end).padStart(2,'0'):''}</div>
    <div><h2><a href="${simulator}#${stages[start-1][0]}">${title} ${icon('next')}</a></h2><p>${intro}</p>
      <nav aria-label="${title}">${stages.slice(start-1,end).map(([id,name])=>`<a href="${simulator}#${id}">${name}</a>`).join('')}</nav>
      ${[...new Set(stages.slice(start-1,end).map(([id])=>paper(id)))].join('')}
    </div></section>`;
  return `<div class="guide"><div class="eyeline">LHC Explorer &nbsp; / &nbsp; PbPb</div>
    <h1>납 이온의 여정</h1><p>가속기부터 CMS 분석까지 이어지는 교육용 모형이다. 아래에서 단계를 고르거나 전체 지도에서 출발할 수 있다.</p>
    <a class="action" href="${simulator}#all">전체 지도 열기 ${icon('next')}</a>
    <div class="journey-layout"><div>${sections.map(chapter).join('')}
    ${chapter([19,19,'가속기에서 남은 빔은?','충돌 후 데이터 분석과는 별개로, 운전을 마친 빔을 안전하게 꺼낸다.'])}</div>
    <aside id="labs"><h2>RECO 비교 실습</h2><p>각 실습은 독립적인 예제다. 같은 사건의 다음 단계가 아니다.</p>
    ${comparisons.map(([id,name,options])=>`<a class="lab" href="${simulator}#${id}"><strong>${esc(name)} ${icon('next')}</strong><span>${options.map(esc).join(' / ')}</span></a>`).join('')}
    </aside></div>
    <p class="credits">교육용 예시로 실제 측정 데이터나 CMSSW 출력이 아닙니다. 사진 © CERN · <a href="pbpb/detectors/SOURCES.md">사진 출처</a></p></div>`;
}

export function articleLinks(page, root) {
  if (!page.scenes) return '';
  const link = id=>`<a href="${root}${simulator}#${id}">${esc(scenes.find(([key])=>key===id)[1])} ${icon('next')}</a>`;
  const group = (label,items)=>items.length ? `<div><strong>${label}</strong>${items.map(link).join('')}</div>` : '';
  return `<nav class="crosslinks" aria-label="연결된 실습">${group('사건 따라가기',page.scenes.filter(id=>!id.startsWith('reco-cms-')))}${group('독립 비교 실습',page.scenes.filter(id=>id.startsWith('reco-cms-')))}</nav>`;
}

export function trackingExercise() {
  const {track} = lessons;
  const results = [track.run(false),track.run(true)];
  function panel(i) {
    const {branches,best,z,pt}=results[Math.max(0,i)];
    const initial=i===-1;
    const y=r=>145-24*r;
    const fix=n=>n.toFixed(2);
    return `<section data-case="${i}" ${initial?'':'hidden'}>
      <svg viewBox="0 0 420 230" role="img" aria-label="${initial?'L4 후보 A, B, C와 예상 위치':`후보 ${best.id} 선택, L5에서 측정한 잔차 ${z} mm`}">
        <path class="axis" d="M72 28V200 M213 28V200 M350 28V200 M32 145H390"/>
        <g text-anchor="middle"><text x="72" y="20">시드</text><text x="213" y="20">L4</text><text x="350" y="20">L5</text></g>
        <text x="15" y="220">점선 기준: 시드가 예측한 값 (0 mm)</text>
        ${branches.map(({r,id},j)=>`<g class="${j===2?'fail':j===1?'hyp-b':'hyp-a'}">
          <path fill="none" stroke="currentColor" stroke-width="${initial || id===best.id?2.5:1.1}" d="M72 145L213 ${y(r)}${!initial && j<2?`L350 ${y(z)}`:''}"/>
          <circle cx="213" cy="${y(r)}" r="4.5"/><text x="204" y="${y(r)-10}">${id}</text></g>`).join('')}
        <circle cx="72" cy="145" r="5"/>${initial?'<text x="344" y="132">?</text>':`<circle cx="350" cy="${y(z)}" r="5"/><text text-anchor="middle" x="353" y="${y(z)-22}">${z} mm</text>`}
      </svg>
      <div class="scores">${branches.map(b=>`<span>${b.id} · χ² <b>${!initial && b.chi<9 ? fix(b.score):fix(b.chi)}</b> ${b.chi>=9?'탈락':initial?'유지':b.id===best.id?'선택':''}</span>`).join('')}</div>
      <p>${initial?'L4에서 χ²가 9보다 작은 A와 B를 남긴다. L5 히트가 어느 쪽에 나타나는지 바꿔 보자.':`누적 χ²가 더 작은 <strong>${best.id}</strong>를 선택한다. 다시 맞춘 궤적의 횡운동량은 <strong>${pt.toFixed(1)} GeV</strong>다.`}</p>
    </section>`;
  }
  return `<div class="trial"><div role="group" aria-label="측정 조건 변경">${['L4까지만',...track.options].map((label,i)=>`<button type="button" aria-pressed="${i===0}" data-pick="${i-1}">${label}</button>`).join('')}</div><div aria-live="polite">${[-1,0,1].map(panel).join('')}</div></div>`;
}

// The standalone export stays intact. Only the published copy gains site navigation.
export function withLibraryLinks() {
  const source = readFileSync('pbpb/index.html','utf8');
  const brand = /<a class="brand"[^\n]+?<\/a>/;
  if (!brand.test(source)) throw Error('PbPb 머리글을 확인하세요.');
  return source.replace(brand,`<a class="brand" href="../explore.html">← Explore</a>`)
    .replace('<strong class="run">²⁰⁸Pb · RUN 3</strong>', '<a class="run" id="readingLink" href="../library.html">Library</a>')
    .replace('<a id="modeLink">', '<a id="mobileReading" href="../library.html">Library</a><a id="modeLink">')
    .replace('<span id="evidencePhase">','<a id="trackJump" hidden></a><span id="evidencePhase">')
    .replace('</head>',`<style>
    #evidenceView header{flex-wrap:wrap}
    #trackJump{padding:6px 8px;border:1px solid currentColor;border-radius:3px;line-height:1.4}
    #trackJump:hover{background:var(--highlight-surface)}
    @media(min-width:1001px){#mobileReading{display:none}}.masthead .run{margin-left:auto}</style>
    <script defer src="library-links.js"></script></head>`);
}

export function libraryScript(map) {
  return `(() => {
    const pages=${JSON.stringify(map).replaceAll('<','\\u003c')};
    function update(){
      const id=location.hash.slice(1).replace(/-details$/, '');
      const page=pages[id];
      const en=document.documentElement.lang==='en';
      const jump=document.getElementById('trackJump');
      const lab=id==='reco-cms-track';
      jump.hidden=!(lab || id==='tracks-cms');
      jump.href=lab?'#tracks-cms':'#reco-cms-track';
      jump.textContent=lab ? (en?'← Event #42':'← 사건 #42') : (en?'Try L5 hits →':'L5 히트 바꾸기 →');
      for (const key of ['readingLink','mobileReading']) {
        const el=document.getElementById(key);
        el.href='../'+(page?.href || 'library.html');
        el.textContent=page?(en?'Read (KO) · ':'문서 · ')+page.title:'Library';
      }
    }
    window.addEventListener('hashchange', update);
    update();
  })();`;
}
