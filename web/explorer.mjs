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

const beam = [...stages.slice(0,9),stages.at(-1)];
const beamNotes = runInNewContext(['lead-data','lead-after'].map(file=>
  readFileSync('pbpb/'+file+'.js','utf8')).join('\n')+';[...ions,leadDump]',{preferences:{language:'ko'}});

export function labBundle() {
  // Keep the standalone PbPb page intact. Share its animated map, not its 19-step UI.
  const driver=readFileSync('pbpb/lead.js','utf8');
  const particles=driver.match(/function bunchPosition\([\s\S]*?(?=function schedule\()/)?.[0];
  if(!particles?.includes('function drawRepresentativeIons('))throw Error('PbPb map API changed');
  const map=readFileSync('web/beam.js','utf8').replace('/* PbPb map */',()=>[
    readFileSync('pbpb/motion/index.js','utf8'),particles,readFileSync('pbpb/lead-map.js','utf8')
  ].join('\n;\n'));
  const files = ['shared','geography','collision-experiments','lead-data','lead-after','lead-cms','motion/cms-views','motion/lead-diagrams'];
  const sources = files.map(f=>readFileSync('pbpb/'+f+'.js','utf8'));
  // Accept the individual figure's canvas rather than looking up the single map canvas.
  const draw = 'function draw(id,t,state,ip){';
  const diagram = sources.pop();
  if (!diagram.includes(draw) || !diagram.includes('byId("ionView")')) throw Error('PbPb draw API changed');
  sources.push(diagram.replace(draw,'function draw(id,t,state,ip,canvas){').replace('byId("ionView")','canvas'));
  return '(()=>{\n"use strict";\nconst preferences={language:"ko"},tr=s=>s;\n'+
    [...sources,map,readFileSync('web/labs.js','utf8')].join('\n;\n')+'\n})();';
}

function lab(ids, title, anchors=true) {
  const keys = ids.split(' ');
  return `<figure class="experiment" data-scenes="${ids}" aria-label="${esc(title)}">
    ${anchors && keys.map(k=>`<div class="lab-anchor" id="${k}"></div>`).join('') || ''}
    <div class="lab-bar"><strong>${esc(title)}</strong><button type="button" data-play>재생</button></div>
    <div class="lab-mode"></div>
    <canvas${anchors?'':' id="ionView"'} width="440" height="288" role="img" aria-label="${esc(title)}"></canvas>
    <div class="lab-controls"></div>
    <div class="lab-steps"></div>
    <figcaption aria-live="polite"><strong></strong><span></span></figcaption>
    <noscript>실습을 조작하려면 자바스크립트를 켜 주세요.</noscript>
  </figure>`;
}

export function embedLabs(page,html) {
  const found = [];
  const result = html.replace(/<!-- lab: ([a-z0-9 -]+) -->/g,(_,ids)=>{
    const keys = ids.split(' ');
    found.push(...keys);
    const title = keys.length>2 ? '입자 식별' : keys.map(key=>scenes.find(([id])=>id===key)?.[1]).join(' / ');
    return lab(ids,'실습 · '+title);
  });
  if (found.sort().join() !== [...page.scenes||[]].sort().join()) throw Error('본문 실습을 확인하세요: '+page.file);
  return result;
}

export function explore() {
  const branch = `<aside class="branch"><strong>충돌 신호는 어디로 갈까?</strong>
    <p>검출기 신호로 저장할 사건을 고르고 입자를 재구성합니다. 충돌하지 않고 링에 남은 빔의 경로는 ‘10 빔 덤프’ 탭에서 볼 수 있습니다.</p>
    <a href="notes/cms-trigger.html">검출기와 트리거 ${icon('next')}</a>
    <a href="topics.html#reco">사건 재구성 (RECO) ${icon('next')}</a></aside>`;
  const keys=beam.map(([key])=>key).join(' ');
  const nameAt=i=>beam[i][0]==='ip-cms'?'IP5 · CMS 충돌':beam[i][1];
  const number=i=>String(i+1).padStart(2,'0');
  return `<article class="beam-story" id="labs">
    <header><div class="eyeline">LHC Explorer / PbPb</div><h1>이온원에서 빔 덤프까지</h1></header>
    <nav class="beam-nav" role="tablist" aria-label="빔의 경로">
      ${beam.map(([key,name],i)=>`<a href="#${key}" id="${key}" role="tab" aria-controls="beam-panel" aria-selected="${i===0}" tabindex="${i===0?0:-1}"><span>${number(i)}</span>${name}</a>`).join('')}
    </nav>
    <div id="beam-panel" role="tabpanel" aria-labelledby="source" tabindex="0">
      <div class="beam-pair">
        ${lab(keys,'01 · 이온원',false)}
        <figure class="beam-map">
          <div class="lab-bar"><strong id="location">CERN · LHC</strong>
            <button type="button" id="overview" aria-pressed="false">LHC 전체 지도</button>
            <button type="button" data-zoom="-1" aria-label="지도 축소">−</button>
            <button type="button" data-zoom="1" aria-label="지도 확대">+</button>
          </div>
          <canvas id="ionMap" width="490" height="456" role="img" aria-label="가속기 지도" aria-describedby="mapNote"></canvas>
          <figcaption id="mapNote"></figcaption>
        </figure>
      </div>
      ${beam.map(([key],i)=>{
        const note=beamNotes[i];
        if(note.id!==key.split('-')[0]) throw Error('빔 경로 순서 오류: '+key);
        return `<section class="beam-copy" data-step="${key}" data-title="${number(i)} · ${nameAt(i)}" ${i?'hidden':''}>
          <h2>${esc(note.title)}</h2>
          <div class="beam-data">${esc(note.beam)} · ${esc(note.number)}</div>
          <p>${esc(note.intro)}</p>
          ${note.notes.map(n=>`<p>${esc(n)}</p>`).join('')}
          ${note.key?`<p><strong>${esc(note.key)}</strong></p>`:''}
          ${note.id==='ip'?branch:''}
        </section>`;
      }).join('')}
    </div>
    <div class="beam-end"><small>교육용 모형 · 장치의 크기와 진행 시간은 실제 비율과 다르다.</small>
      <a href="references.html">참고 문헌 ${icon('next')}</a></div>
  </article>`;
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
