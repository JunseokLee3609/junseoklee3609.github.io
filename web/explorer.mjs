import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { icon } from './art.mjs';
import { esc } from './render.mjs';
import { beamPrinciple } from './beam-physics.mjs';
import { hardwareGuide } from './hardware.mjs';
import { posts as articles } from './catalog.mjs';

// Use the exported lesson's own states and calculations for the inline exercise.
const {recoLab:lessons,leadPF} = runInNewContext(
  readFileSync('pbpb/lead-after.js', 'utf8') + '\n({recoLab,leadPF});', {lang: ko => ko});
const cmsLessons = runInNewContext(
  readFileSync('pbpb/lead-cms.js', 'utf8') + '\ncmsLab.lessons;', {lang: ko => ko});
// A comparison option changes the event, not the position in the animation.
const models = new Map([
  ...Object.entries(lessons).map(([key,lesson])=>['reco-cms-'+key,lesson]),
  ...Object.entries(cmsLessons).map(([key,lesson])=>[key+'-cms',lesson.flow]),
  ['reco-cms',{labels:leadPF.layers.map(([label])=>label)}]
]);
export const simulator = 'pbpb/index.html';
export const stages = [
  ['source','이온원'], ['linac','Linac3'], ['foil','첫 박막'], ['leir','LEIR'], ['ps','PS'],
  ['strip','완전 박리'], ['sps','SPS'], ['lhc','LHC'], ['ip-cms','충돌'], ['response-cms','검출기 응답'],
  ['digi-cms','ADC'], ['l1-cms','L1'], ['daq-cms','DAQ'], ['trigger-cms','HLT'], ['tracks-cms','궤적'],
  ['vertex-cms','꼭짓점'], ['reco-cms','Particle Flow'], ['analysis-cms','중이온 분석'], ['dump-cms','빔 덤프']
];
const comparisons = Object.entries(lessons).map(([key,mod]) => ['reco-cms-'+key,mod.name,mod.options]);
// One registration per set of article labs. The same model supplies metadata
// at build time and live values in the browser, outside the PbPb export.
const declared = new Set(articles.flatMap(article=>article.scenes??[]));
const labSets = [
  {prefix:'scope', model:'scopeLabs', draw:'drawScope', keywords:'CMS 검출기 EMTF LUT quality trigger HLT'},
  {prefix:'track', model:'trackLabs', draw:'drawTrack', event:'drawTrackEvent', keywords:'Track Analysis 트랙'},
  {prefix:'pme', model:'pmeLabs', draw:'drawPme', event:'drawPmeEvent', keywords:'PF 뮤온 전자'},
  {prefix:'gjm', model:'gjmLabs', draw:'drawGjm', event:'drawGjmEvent', keywords:'광자 제트 MET'},
  {prefix:'basics', model:'basicsLabs', draw:'drawBasics', event:'drawBasicsEvent', keywords:'CMS Analysis Basics 분석 기초 CMSSW'},
  {prefix:'cmssw', model:'cmsswLabs', draw:'drawCmssw', event:'drawCmsswEvent', keywords:'CMSSW Fundamentals 조건 데이터베이스'}
].filter(set=>[...declared].some(id=>id.startsWith(set.prefix+'-')));
const modelSource = prefix=>readFileSync(`web/${prefix}-model.js`,'utf8');
const inlineScenes = labSets.flatMap(({prefix,model,keywords})=>{
  const labs=runInNewContext(modelSource(prefix)+';'+model+';');
  return Object.entries(labs).filter(([key])=>declared.has(prefix+'-'+key))
    .map(([key,lab])=>{
      const id=prefix+'-'+key;
      models.set(id,lab);
      return [id,lab.name,lab.labels,keywords,lab.projections];
    });
});
const projected = new Set(inlineScenes.filter(scene=>scene[4]).map(([id])=>id));
export const detectorParts = models.get('scope-detector').parts;
export const scenes = [...stages,...comparisons,...inlineScenes];
export const sceneEntries = scenes.map(([id,name,options,keywords])=>({
  title:name, english:id, topic:keywords?'본문 실습':options?'RECO 비교 실습':'LHC Explorer', href:simulator+'#'+id,
  summary:options ? options.join(' / ') : 'PbPb · '+id.split('-')[0],
  body:keywords?'CMS '+keywords+' '+id.replaceAll('-',' '):'CMS PbPb '+id.replaceAll('-',' ')+(id.includes('track')?' Tracking 궤적 재구성 트랙 CKF':'')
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
  readFileSync('pbpb/'+file+'.js','utf8')).join('\n')+';[...ions.map(ion=>({...ion,source:sources[ion.ref]})),leadDump]',{preferences:{language:'ko'}});

// The simulator ships its own copy at build time; the source order is shared.
export const sharedMotion=['motion/core','cms-geometry','motion/cms-section','cms-display'];
export function labBundle() {
  // Keep the standalone PbPb page intact. Share its animated map, not its 19-step UI.
  const driver=readFileSync('pbpb/lead.js','utf8');
  const particles=driver.match(/function bunchPosition\([\s\S]*?(?=function schedule\()/)?.[0];
  if(!particles?.includes('function drawRepresentativeIons('))throw Error('PbPb map API changed');
  const map=readFileSync('web/beam.js','utf8').replace('/* PbPb map */',()=>[
    readFileSync('pbpb/motion/index.js','utf8'),particles,readFileSync('pbpb/lead-map.js','utf8')
  ].join('\n;\n'));
  const files = ['geography','collision-experiments','lead-data','lead-after','lead-cms','motion/cms-views','motion/lead-diagrams'];
  const sources = files.map(f=>readFileSync('pbpb/'+f+'.js','utf8'));
  // Accept the individual figure's canvas rather than looking up the single map canvas.
  const draw = 'function draw(id,t,state,ip){';
  const diagram = sources.pop();
  if (!diagram.includes(draw) || !diagram.includes('byId("ionView")')) throw Error('PbPb draw API changed');
  sources.push(diagram.replace(draw,'function draw(id,t,state,ip,canvas){').replace('byId("ionView")','canvas'));
  const web=file=>readFileSync('web/'+file+'.js','utf8');
  const sets=labSets.map(({prefix,model,draw,event})=>`
    ${modelSource(prefix)}
    ${web('motion/'+prefix)}
    inlineSets.set('${prefix}',{labs:${model},draw:${draw}${event?',event:'+event:''}});`);
  const scripts=[
    readFileSync('pbpb/shared.js','utf8'),...sharedMotion.map(web),...sources,map,
    web('motion/cms-event'),web('motion/trigger'),'const inlineSets=new Map()',...sets,web('labs')
  ];
  return '(()=>{\n"use strict";\nconst preferences={language:"ko"},tr=s=>s;\n'+
    scripts.join('\n;\n')+'\n})();';
}

const detectorNotes = `<details class="cms-notes"><summary>CMS Phase-1 · 설계 치수와 모형의 한계</summary>
  <p>횡단면은 중앙 휠을 빔 축 방향에서 본 그림입니다. 종단면에서는 빔 축을 가로로 놓고 위아래를 입자의 y 부호로 나눕니다. 점선 사각형이 확대할 영역입니다. 단면이나 확대창을 누르면 그 위치를 중심으로 옮깁니다. −와 +로 두 확대창의 배율을 함께 조절하고 ‘자동’으로 현재 단계의 확대 위치로 돌아갑니다. 작은 영역의 표시는 실제보다 크게 그립니다.</p>
  <p><a href="https://arxiv.org/abs/2012.14304">픽셀</a> 배럴 반지름은 29, 68, 109, 160 mm이고, 양쪽 디스크의 |z|는 291, 396, 516 mm입니다. <a href="https://pos.sissa.it/309/013/pdf">스트립</a> 배럴은 4 + 6층입니다. <a href="https://arxiv.org/abs/0911.4044">ECAL</a>은 반지름 1.29 m에서 시작하고 <a href="https://pos.sissa.it/476/895/pdf">HCAL</a> 배럴은 1.77–2.95 m에 걸쳐 있습니다.</p>
  <p><a href="https://arxiv.org/abs/1212.1657">철 요크</a>는 12각형 휠 5개입니다. <a href="https://arxiv.org/abs/1804.04528">뮤온 스테이션</a>은 배럴과 양쪽 엔드캡에 각각 4곳입니다. 뮤온 매칭 실습은 그중 3곳을 씁니다. 챔버·코일·엔드캡 외곽선과 센서 간격은 근사했으며 모듈별 형상과 지지 구조는 생략했습니다.</p>
  <p>가상 입자를 솔레노이드 안에서 균일한 3.8 T 자기장으로 전파합니다. 곡률 반지름은 pₜ/(0.3|q|B) m입니다(pₜ 단위 GeV, 전하는 기본 전하 단위). 바깥에서는 직선으로 연장하며 귀환장과 다중 산란은 생략합니다. 유사신속도 η를 조절하면 같은 입자의 두 투영이 함께 바뀝니다. 검출기 응답 실습에서는 뮤온 방향이 기준입니다. 계산도의 입력값은 고정합니다.</p>
  <p>점은 히트, 색 막대는 상대적인 열량계 신호입니다. 점선은 중성 입자의 추정 경로나 매칭 가설입니다. 히트 크기, 샤워 폭, 후보 사이 간격과 재생 시간은 설명용입니다. 제트와 MET 화살표는 횡운동량으로, 위치나 실제 궤적이 아닙니다. 실제 사건이나 Geant4 시뮬레이션 결과가 아닙니다.</p>
</details>`;

// Author-facing ranges are inclusive and start at 1. Keep the original model's
// indices in the player, even for a one-stage slice of a longer animation.
function focusLab(page,source){
  const [range,title,fields,...extra]=source.split('|').map(s=>s.trim());
  const [,id,start,end=start]=range.match(/^([a-z0-9-]+) ([1-9]\d*)(?:-([1-9]\d*))?$/)??[];
  const model=models.get(id);
  const invalid=()=>{throw Error(page.file+': 개념별 실습 설정 오류: '+source);};
  if(!model||!page.scenes?.includes(id)||!title||extra.length||
     Number(start)>Number(end)||Number(end)>model.labels.length)invalid();
  const focus={first:Number(start)-1,end:Number(end)};
  if(fields!==undefined&&model.options){
    const match=fields.match(/^variant=(\d+)$/);
    if(!match||Number(match[1])>=model.options.length)invalid();
    focus.variant=Number(match[1]);
  }else if(fields!==undefined){
    if(!model.controls)invalid();
    focus.inputs={};
    for(const entry of fields==='-'?[]:fields.split(',')){
      const [,key,initial]=entry.trim().match(/^(\w+)(?:=(-?\d+(?:\.\d+)?))?$/)??[];
      const control=model.controls.find(c=>c.key===key);
      if(!control||Object.hasOwn(focus.inputs,key))invalid();
      const value=initial===undefined?control.value:Number(initial);
      if(control.options){
        if(!Number.isInteger(value)||value<0||value>=control.options.length)invalid();
      }else{
        const ticks=(value-control.min)/control.step;
        if(!Number.isFinite(ticks)||value<control.min||value>control.max||Math.abs(ticks-Math.round(ticks))>1e-6)invalid();
      }
      focus.inputs[key]=value;
    }
  }
  return lab(id,title,{focus});
}

function lab(ids, title, {beam=false,focus}={}) {
  const keys = ids.split(' ');
  const inline=labSets.find(set=>ids.startsWith(set.prefix+'-'));
  const detector=/^(response|tracks|vertex|reco|analysis)-cms(?:-|$)/.test(ids);
  const projections=detector||projected.has(ids);
  // Micrometre-scale vertex projections show a local fit, not the tracker itself.
  const local=['track-dca','track-prompt','track-kinfit'].includes(ids);
  const event=inline?.event&&(!projections||local);
  const views=[];
  const alongBeam=ids==='basics-trigmatch'||ids==='basics-genmatch';
  if(event)views.push(['event',alongBeam?'CMS 종단면 · R–z':'CMS 횡단면']);
  if(ids==='cmssw-refit')views.push(['sensor','트래커 센서 확대']);
  if(projections)views.push(['xy',local?'횡단면 확대':'횡단면'],['rz',local?'종단면 확대':'종단면']);
  if(views.length)views.push(['calc',ids==='cmssw-refit'?'곡률 계산':'계산도']);
  const panels=views.map(([key,name])=>
    `<div class="lab-panel" data-panel="${key}"><span>${name}</span>
      <canvas data-plane="${key}"${detector&&key!=='calc'?' class="cms-section"':''} width="440" height="288" role="img" aria-label="${name} · ${esc(title)}"></canvas>
    </div>`).join('');
  return `<figure class="experiment"${focus?' data-focus="'+esc(JSON.stringify(focus))+'"':''} data-scenes="${ids}" aria-label="${esc(title)}"${inline?' data-interactive':''}${panels?' data-views="'+views.length+'"':''}>
    ${!beam && !focus && keys.map(k=>`<div class="lab-anchor" id="${k}"></div>`).join('') || ''}
    <div class="lab-bar"><strong>${esc(title)}</strong><button type="button" data-play>재생</button></div>
    <input type="range" data-timeline min="0" max="1000" value="0" aria-label="재생 위치" hidden>
    ${ids==='scope-detector'?'<div class="scope-camera" role="group" aria-label="검출기 보기"><button type="button" data-camera="overview" aria-pressed="true">전체</button><button type="button" data-camera="follow" aria-pressed="false">입자 따라가기</button></div>':''}
    <div class="lab-mode"></div>
    ${panels?'<div class="lab-steps"></div>':''}
    ${detector?`<div class="cms-toolbar">
    <label class="range cms-angle" hidden>입사 방향 η<input type="range" min="-2" max="2" step="0.5" value="0.5" aria-label="입사 방향 η"><output>0.5</output></label>
    <div class="cms-lens" role="group" aria-label="확대창 배율">
      <button type="button" aria-label="확대창 축소" data-factor="2">−</button>
      <button type="button" aria-label="확대창 확대" data-factor="0.5">+</button>
      <button type="button" aria-label="단계별 자동 확대" aria-pressed="true" data-factor="0">자동</button>
    </div></div>`:''}
    ${panels?`<div class="lab-views">${panels}</div>`:
      `<canvas${beam?' id="ionView"':''} width="440" height="288" role="img" aria-label="${esc(title)}"></canvas>`}
    ${detector?`<div class="cms-key"><span>트래커</span><span>ECAL</span><span>HCAL</span><span>코일</span><span>철 요크</span><span>뮤온</span></div>`:''}
    <div class="lab-controls"></div>
    ${panels?'':'<div class="lab-steps"></div>'}
    <figcaption aria-live="polite"><strong></strong><span></span></figcaption>
    ${detector&&!focus?detectorNotes:''}
    <noscript>실습을 조작하려면 자바스크립트를 켜 주세요.</noscript>
  </figure>`;
}

export function embedLabs(page,html) {
  if(page.hardware)return hardwareGuide(html,models.get('scope-detector').parts);
  const found = [];
  const result = html.replace(/<!-- (focus|lab): ([^\n]+?) -->/g,(_,kind,ids,offset)=>{
    if(kind==='focus')return focusLab(page,ids);
    const keys = ids.split(' ');
    found.push(...keys);
    const title = keys.length>2 ? '입자 식별' : keys.map(key=>scenes.find(([id])=>id===key)?.[1]).join(' / ');
    const summary=html.includes('<!-- focus: '+ids+' ');
    if(!summary)return lab(ids,'실습 · '+title);
    const name='종합 실습 · '+title;
    const player=lab(ids,name);
    // Avoid stacking two full players when no prose separates them.
    if(/<!-- (?:focus|lab): [^\n]+ -->\s*$/.test(html.slice(0,offset))){
      return '<details class="lab-summary"><summary>'+esc(name)+'</summary>'+player+'</details>';
    }
    return player;
  });
  if (found.sort().join() !== [...page.scenes||[]].sort().join()) throw Error('본문 실습을 확인하세요: '+page.file);
  return result;
}

// Reuse the educational previews in the standalone export and its original credits.
function beamPhotos() {
  const page = readFileSync('pbpb/index.html', 'utf8');
  const credits = readFileSync('pbpb/detectors/SOURCES.md', 'utf8');
  const photos = new Map();
  for (const [, key, src] of page.matchAll(/<img hidden data-photo="([^"]+)"[^>]*src="([^"]+)"/g)) {
    photos.set(key, src.startsWith('detectors/') ? 'pbpb/' + src : src);
  }
  const captions = {
    source:'Linac3 · ECR 납 이온원', linac:'Linac3 · 선형 가속기와 이온원',
    leir:'LEIR · 저에너지 이온 링', ps:'PS · 양성자 싱크로트론',
    strip:'두 번째 박막 구간 · PS–SPS 이송선', sps:'SPS · 슈퍼 양성자 싱크로트론',
    ti2:'TI2 · 이송선 정렬 작업', ti8:'TI8 · LHC 주입 구간',
    lhc:'LHC · 터널과 초전도 자석', p3:'P3 · 콜리메이터 예시',
    p4:'P4 · 고주파 가속 모듈', p7:'P7 · 콜리메이터 예시', dump:'P6 · 빔 덤프 해체 검사'
  };
  const figures = [];
  for (const row of credits.split('\n')) {
    if (!row.startsWith('| ')) continue;
    const name = row.split('|')[1].trim();
    const key = name.split(' ')[0];
    if (!photos.has(key)) continue;
    const url = [...row.matchAll(/\]\((https:[^)]+)\)/g)].at(-1)[1];
    const caption = captions[key] ?? name;
    const credit = key === 'lhc' ? ' · Maximilien Brice' : key === 'p3' ? ' · Claudia Marcelloni' : '';
    figures.push(`<figure data-beam-photo="${key}"${key==='source'?'':' hidden'}>
      <a href="${esc(url)}"><img width="540" height="360" src="${photos.get(key)}" alt="${esc(caption)}"></a>
      <figcaption>${esc(caption)} <a href="${esc(url)}">© CERN${credit} ↗</a></figcaption>
    </figure>`);
  }
  const paper = 'https://arxiv.org/html/2508.19653v1';
  const charts = [
    ['foil strip', 'CERN_ion_injector_chain', '박막 두 곳과 납 이온의 전하 변화',
      '짙은 파란색 경로에서 Linac3 뒤의 29+ → 54+, PS와 SPS 사이의 54+ → 82+를 찾는다. 대안으로 표시한 위치는 이 실습 경로에 포함하지 않는다.'],
    ['ps sps', 'LIU_Pb_baseline_production_scheme', '가속기별 납 이온 번치 배열',
      'PS에서는 하나의 입자 묶음이 둘로 나뉜다. SPS에서는 이미 만든 두 열을 엇갈리게 넣어 시간 간격을 좁힌다.']
  ];
  for (const [index, [stages, file, title, cue]] of charts.entries()) {
    const image = `${paper}/images/${file}.png`;
    figures.push(`<figure data-beam-chart="${stages}" hidden>
      <a href="${image}" target="_blank" rel="noreferrer" aria-label="${title} · 원본 확대">
        <img loading="lazy" decoding="async" src="${image}" alt="${title}" referrerpolicy="no-referrer">
      </a>
      <figcaption>${cue}
        <a href="${paper}#S2.F${index + 1}">arXiv:2508.19653 · Fig. ${index + 1} ↗</a>
        ${index === 0 ? '<a href="https://cds.cern.ch/record/2713678">Linac3 탄소 박막 조사 · CERN-ACC-NOTE-2020-0016 ↗</a>' : ''}
      </figcaption>
    </figure>`);
  }
  return `<div class="beam-photos">${figures.join('')}</div>`;
}

export function explore() {
  const branch = `<aside class="branch"><strong>충돌 신호는 어디로 갈까?</strong>
    <p>검출기 신호로 저장할 사건을 고르고 입자를 재구성합니다. 충돌하지 않고 링에 남은 빔의 경로는 ‘10 빔 덤프’ 탭에서 볼 수 있습니다.</p>
    <a href="notes/cms-hardware.html">CMS 검출기 · 장치별 구조와 원리 ${icon('next')}</a>
    <a href="notes/cms-detector.html">입자별 검출기 반응 ${icon('next')}</a>
    <a href="notes/cms-trigger.html">검출기와 트리거 ${icon('next')}</a>
    <a href="notes/cms-trigger-muon.html">L1과 HLT의 뮤온 선택 ${icon('next')}</a>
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
      <div class="beam-overview">
        ${beamPhotos()}
      ${beam.map(([key],i)=>{
        const note=beamNotes[i];
        if(note.id!==key.split('-')[0]) throw Error('빔 경로 순서 오류: '+key);
        return `<section class="beam-copy" data-step="${key}" data-title="${number(i)} · ${nameAt(i)}" ${i?'hidden':''}>
          <h2>${esc(note.title)}</h2>
          ${beamPrinciple(note)}
        </section>`;
      }).join('')}
      </div>
      <div class="beam-pair">
        ${lab(keys,'01 · 이온원',{beam:true})}
        <figure class="beam-map">
          <div class="lab-bar"><strong id="location">CERN · LHC</strong>
            <button type="button" id="overview" aria-pressed="false">LHC 전체 지도</button>
            <button type="button" data-zoom="-1" aria-label="지도 축소">−</button>
            <button type="button" data-zoom="1" aria-label="지도 확대">+</button>
          </div>
          <div class="beam-map-frame">
            <canvas id="ionMap" width="490" height="456" role="img" aria-label="가속기 지도" aria-describedby="mapNote"></canvas>
            <div class="beam-map-preview" hidden></div>
          </div>
          <div class="beam-photo-picker" hidden>
            <label>지점별 사진 <select data-map-site><option value="">지점 선택</option></select></label>
            <div data-map-site-photo aria-live="polite"></div>
          </div>
          <figcaption id="mapNote"></figcaption>
        </figure>
      </div>
      ${beam.map(([key],i)=>{
        const note=beamNotes[i];
        return `<section class="beam-copy" data-beam-extra="${key}" ${i?'hidden':''}>
          <details class="learn-more">
            <summary>장치 구성과 운전 조건</summary>
            <div class="beam-data">${esc(note.beam)} · ${esc(note.number)}</div>
            <p>${esc(note.intro)}</p>
            ${note.notes.map(n=>`<p>${esc(n)}</p>`).join('')}
            ${note.key?`<p><strong>${esc(note.key)}</strong></p>`:''}
          </details>
          ${note.id==='ip'?branch:''}
        </section>`;
      }).join('')}
    </div>
    <div class="beam-end"><small>교육용 모형 · 장치의 크기와 진행 시간은 실제 비율과 다르다.</small>
      <a href="notes/cms-hardware.html">CMS 검출기 ${icon('next')}</a>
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
  let source = readFileSync('pbpb/index.html','utf8');
  for(const name of sharedMotion){
    source=source.replace('../web/'+name+'.js','motion/'+name.split('/').at(-1)+'.js');
  }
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
