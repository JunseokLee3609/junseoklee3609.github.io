import { readFileSync } from 'node:fs';
import { esc, math } from './render.mjs';
import { componentInspector } from './hardware-details.mjs';
import { rocInspector } from './roc.mjs';
import { paragraphs } from './learning.mjs';
import guides from './guide-hardware.mjs';
import background from './background-hardware.mjs';
import principles from './principles-hardware.mjs';
import { silicon } from './motion/hardware-silicon.mjs';
import { calorimetry } from './motion/hardware-calorimetry.mjs';
import { magnet } from './motion/hardware-magnet.mjs';
import { muon } from './motion/hardware-muon.mjs';

const systems = { silicon, calorimetry, magnet, muon };
const detectors = { ...silicon, ...calorimetry, ...magnet, ...muon };
const labels = {
  pixel: 'Pixel', strip: 'Strip', ecal: 'ECAL', hcal: 'HCAL', hf: 'HF',
  coil: 'Solenoid', iron: 'Yoke', dt: 'DT', csc: 'CSC', rpc: 'RPC', gem: 'GE1/1'
};

// As in labBundle, share the source with the article renderer. Keep the four
// drawing modules private to this page, with access to the site's canvas tools.
export function hardwareBundle() {
  const groups = Object.keys(systems).map(group => {
    const source = readFileSync(`web/motion/hardware-${group}.mjs`, 'utf8');
    const declaration = new RegExp(`^export\\s+const\\s+${group}\\s*=`, 'm');
    if (!declaration.test(source)) throw Error(`Missing detector group: ${group}`);
    return `(() => {\n${source.replace(declaration, `const ${group} =`)}\nreturn ${group};\n})()`;
  });
  return `"use strict";
    function mountCMSHardware({drawing, motionKit, ink, mix, clamp, cmsGeometry, cmsSection}) {
      const hardwareModels = Object.assign({}, ${groups.join(',\n')});
      const hardwareLabels = ${JSON.stringify(labels)};
      ${readFileSync('web/motion/hardware-details.js', 'utf8')}
      ${readFileSync('web/motion/hardware-roc.js', 'utf8')}
      ${readFileSync('web/motion/hardware.js', 'utf8')}
    }`;
}

function overview(entries, parts) {
  const photos = entries.map(key => {
    const [name, code, author, subject] = parts[key];
    return `<div data-photo-key="${key}" hidden>
      <img data-src="../figures/cms/CMS-PHO-${code}.jpg" alt="${esc(subject)}">
      <strong>${esc(name)}</strong> · ${esc(subject)}
      <small>© CERN${author ? " · " + esc(author) : ""}</small>
    </div>`;
  });
  return `<div class="hardware-map" data-cms-map>
    <div class="lab-bar">
      <strong>CMS · Longitudinal section</strong>
      <label>Highlight <select data-focus-part aria-label="단면에서 강조할 검출기">
        <option value="">All systems</option>
        <option value="tracker">Tracker · Pixel + Strip</option>
        ${entries.map(key => `<option value="${key}">${labels[key]}</option>`).join('')}
      </select></label>
    </div>
    <p class="map-hint" id="map-help">장치 이름이나 검출층에 마우스를 올리면 실물 사진이 나타난다. 클릭하거나 탭하면 사진이 고정되고, 같은 곳을 다시 누르면 닫힌다.</p>
    <div class="map-stage">
      <canvas data-geometry aria-describedby="map-help" role="img" aria-label="CMS R–z section · IP 중심에서 바깥으로 silicon tracker, ECAL, HCAL, solenoid, steel yoke와 muon chambers, 빔 양쪽 전방의 HF"></canvas>
      <div class="map-photo" data-map-photo hidden>${photos.join('')}</div>
    </div>
    <div class="map-angle">
      <label>Direction η <input type="range" min="-5" max="5" step="0.1" value="1.2" data-eta></label>
      <output data-direction></output>
    </div>
    <p class="map-reading" data-map-reading></p>
    <nav class="hardware-links" aria-label="검출기별 원리로 이동">
      ${entries.map((key,i) => `<a href="#section-${i+1}" data-device-link="${key}" aria-label="${esc(detectors[key].name)}">${labels[key]}</a>`).join('')}
    </nav>
    <div class="map-footer">
      <a data-selected-part hidden></a>
      <a href="https://arxiv.org/html/2309.05466v2#Ch0.S1">CMS Run 3 · Detector layout ↗</a>
    </div>
  </div>`;
}

const controlHelp = {
  pixel: '입사점(entry point)은 입자가 실리콘 표면에 처음 닿는 점이다. 그림의 주황색 점이 입사점이고, x₀는 첫째 열(C1)의 왼쪽 끝에서 그 점까지 잰 가로 거리다. 왼쪽 끝은 0 µm, 둘째 열(C2)과의 경계는 100 µm다. 1 µm는 1 mm의 천분의 1이다.',
  strip: '입자가 두 스트립 사이를 지나면 양쪽 전극에 신호가 생긴다. f는 두 신호를 합한 전하량 중 스트립 1이 받은 비율이다. 두 전극의 중심을 기준으로 전하량이 큰 쪽에 더 큰 가중치를 주면 통과 위치를 추정할 수 있다.',
  ecal: 'E는 전자가 결정에 들어올 때의 에너지다. 1 GeV는 10억 전자볼트다. 에너지를 높이면 전자와 광자가 입자를 더 만들어 낼 수 있는 단계가 늘어나므로 입자 수가 최대가 되는 위치가 결정 안쪽으로 옮겨 간다.',
  hcal: 'x는 강입자가 흡수체에 들어온 뒤 원자핵과 처음 비탄성 충돌을 할 때까지 간 거리다. 이 충돌에서 새 입자들이 생긴다. 거리 단위 λI는 같은 물질에 들어온 많은 강입자에 대해 이 거리를 평균한 값이다.',
  hf: 'β는 입자의 속도 v를 진공에서의 빛의 속도 c로 나눈 값이다. 석영에서는 빛의 파면이 c보다 느린 c/n으로 진행한다. 입자가 이 파면을 앞지를 때 체렌코프광을 낸다. n은 석영의 굴절률이다.',
  coil: 'I는 코일 도선의 한 단면을 1초 동안 통과하는 전하량으로 나타낸 전류다. 1초에 1쿨롱이 지나면 1암페어(A)다. 도선을 여러 번 감으면 각 고리가 만든 자기장이 코일 안에서 같은 방향으로 더해진다.',
  iron: 'A는 자기장이 되돌아오는 방향에 수직으로 잘라 본 철의 단면적이다. 이 면을 통과하는 자기장의 총량을 자기선속이라고 한다. 같은 자기선속이 더 좁은 면을 통과하려면 그 안의 평균 자기장이 더 커야 한다.',
  dt: 'tA는 뮤온이 기체에서 떼어 낸 전자가 A층의 신호선까지 이동한 시간이다. 뮤온이 검출기를 지나는 시간과 전자회로의 지연 등을 보정한 값이다. 전자의 이동 속도를 알면 이 시간으로 신호선에서 궤적까지의 거리를 구할 수 있다.',
  csc: 'f₊는 나란한 세 스트립이 읽은 전체 전하 중 오른쪽 스트립의 몫이다. 이 예에서는 가운데 몫을 60%로 고정한다. 나머지 40%가 좌우에 어떻게 나뉘는지에 따라 신호의 중심이 달라진다.',
  rpc: 't는 입자의 비행 시간과 신호 전달 지연을 보정한 뒤 기준 시각부터 잰 도착 시간이다. 1 ns는 10억분의 1초다. 이 예에서 양성자 묶음이 25 ns마다 교차하므로 신호가 어느 시간 구간에 속하는지 구분해야 한다.',
  gem: 'η는 한 단계에서 증폭된 전자 중 다음 단계로 전달되는 비율이다. 예를 들어 20개 중 16개가 넘어가면 전달률은 80%다. 이 과정이 세 번 반복되므로 첫 단계의 손실은 그다음 두 단계에서 증폭될 전자 수도 줄인다.'
};

function measurementSteps(key) {
  const steps = principles[key].steps.map(([title, context, reasoning, equation, interpretation]) =>
    `<div class="hardware-lesson">
      <strong>${esc(title)}</strong>
      ${paragraphs([context, reasoning])}
      <div class="hardware-equation">${math(equation, true)}</div>
      ${paragraphs([interpretation])}
    </div>`
  );
  // The entry coordinate is needed before operating the pixel readout.
  const count = key === 'pixel' ? 2 : 1;
  const core = steps.slice(0, count).join('');
  const more = steps.slice(count).join('');
  return `<div class="hardware-principle">${core}</div>
    ${more ? `<details class="learn-more">
      <summary>${labels[key]} · 측정 원리와 단계별 수식</summary>
      <div class="hardware-principle">${more}</div>
    </details>` : ''}`;
}

function figureLegend(key) {
  const items = principles[key].legend.map(([label, explanation]) =>
    `<div><dt>${esc(label)}</dt><dd>${paragraphs([explanation])}</dd></div>`
  );
  return `<dl class="hardware-legend" id="legend-${key}" aria-label="${esc(labels[key])} 그림 읽기">${items.join('')}</dl>`;
}

function detectorViews(key, parts) {
  const [,code,author,subject] = parts[key];
  return `<div class="hardware-views">
    <div class="hardware-photo">
      <div class="photo-frame" id="photo-${key}" tabindex="0" role="region" aria-label="${esc(subject)}">
        <img src="../figures/cms/CMS-PHO-${code}.jpg" loading="lazy" alt="${esc(subject)}">
      </div>
      <div class="photo-tools">
        <button type="button" data-photo-zoom aria-expanded="false" aria-controls="photo-${key}">사진 확대</button>
        <a href="https://cds.cern.ch/images/CMS-PHO-${code}">${esc(subject)} ↗ <span>© CERN${author ? " · " + esc(author) : ""}</span></a>
      </div>
    </div>
    <div><div class="lab-bar"><strong>${labels[key]} · CMS R–z</strong></div>
      <canvas data-section role="img" aria-label="CMS에서 ${labels[key]}의 위치"></canvas>
    </div>
  </div>`;
}

function mechanism(key, parts) {
  const principle = parts[key][4];
  const detector = detectors[key];
  const { name, stages, control, sources, readout, worked } = detector;
  const links = sources.map(([title,url]) => `<li><a href="${esc(url)}">${esc(title)} ↗</a></li>`);
  const guide = guides[key];
  const { label, unit, min, max, step, value } = control;
  const lesson = detector.lesson(value);
  const steps = stages.map((title, i) =>
    `<button type="button" data-stage="${i}" aria-pressed="${i === 0}">${i + 1}. ${esc(title)}</button>`);
  const captions = guide.scenes.map((copy, i) =>
    `<span data-scene aria-hidden="${i !== 0}">${esc(copy)}</span>`);
  const presets = guide.compare.map(n =>
    `<button type="button" data-compare="${n}" aria-pressed="${n === value}">${n.toLocaleString("en-US")} ${esc(unit)}</button>`);
  const meter = lesson.fraction === undefined ? '' : `<div class="signal-meter" aria-hidden="true">
    <div class="signal-track" data-meter style="--fraction:${100 * lesson.fraction}%"></div>
    <div class="signal-scale"><span data-start>${esc(lesson.start)}</span><span data-end>${esc(lesson.end)}</span></div>
  </div>`;
  return `<p class="hardware-idea">${esc(guide.idea)}</p>
    ${detectorViews(key, parts)}
    ${measurementSteps(key)}
    ${key === 'pixel' ? rocInspector(control, lesson.charges) : componentInspector(key, control)}
    <div class="hardware-sources"><strong>References</strong><ul>${links.join("")}</ul></div>
    <div class="lab-bar"><strong>${esc(guide.question)}</strong>
      <button type="button" data-play aria-label="${esc(name)} · 재생 또는 일시 정지">▶ 재생</button>
    </div>
    <div class="hardware-stages" role="group" aria-label="${esc(name)} · 단계 선택">${steps.join("")}</div>
    <canvas data-mechanism role="img" aria-label="${esc(principle)}" aria-describedby="legend-${key}"></canvas>
    <input type="range" min="0" max="1000" value="${1000 / stages.length}" data-timeline aria-label="${esc(name)} · 재생 위치">
    <div class="scene-caption" aria-live="polite">${captions.join("")}</div>
    ${figureLegend(key)}
    <div class="hardware-input">
      <p class="hardware-try">${esc(guide.try)}</p>
      <label>${esc(label)} <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-value aria-describedby="definition-${key}">
        <span data-setting>${value} ${esc(unit)}</span>
      </label>
      <p class="hardware-definition" id="definition-${key}">${esc(lesson.definition ?? controlHelp[key])}</p>
      <div class="hardware-presets" role="group" aria-label="${esc(label)} 비교">${presets.join("")}</div>
      ${lesson.path ? `<p class="hardware-path" data-path>${esc(lesson.path)}</p>` : ''}
      ${meter}
      <output data-meaning>${esc(lesson.text)}</output>
      <strong data-result>${esc(readout(control.value))}</strong>
      <p data-worked>${esc(worked(control.value))}</p>
      ${lesson.reconstruction ? `<p class="hardware-reconstruction" data-reconstruction>${esc(lesson.reconstruction)}</p>` : ''}
    </div>`;
}

function deeperReading(key, introduction, extra) {
  const { model, formula, symbols } = detectors[key];
  const guide = guides[key];
  const [basics, ...details] = background[key].map(([heading, ...body]) =>
    `<div class="hardware-lesson"><strong>${esc(heading)}</strong>${paragraphs(body)}</div>`
  );
  return `<div class="hardware-physics physics-basics">${basics}</div>
    <details class="learn-more">
      <summary>${esc(guide.deeper)}</summary>
      <div class="hardware-physics">${details.join('')}</div>
    </details>
    <details class="learn-more">
      <summary>전체 수식과 모형의 가정</summary>
      <div class="hardware-equation">${math(formula, true)}</div>
      <div class="hardware-symbols">
        ${model ? `<strong>${esc(model)}</strong>` : ""}
        <div>${esc(symbols)}</div>
      </div>
    </details>
    <details class="learn-more">
      <summary>${esc(guide.extra)}</summary>
      ${extra}
    </details>
    <details class="learn-more">
      <summary>장치 구성과 배치</summary>
      ${introduction}
    </details>`;
}

export function hardwareGuide(html, parts) {
  // Keep the original headings and anchor IDs outside closed disclosures.
  const sections = html.split(/(?=<h2\b)/);
  const intro = sections.shift().replace('<!-- hardware-index -->', '');
  const entries = [];
  const body = sections.map(section => {
    const match = /^(<h2\b[^>]*>.*?<\/h2>)(.*?)<!-- hardware: (\w+) -->(.*)$/s.exec(section);
    if (!match) return section;
    const [,heading,introduction,key,extra] = match;
    entries.push(key);
    return `${heading}<figure class="hardware" data-hardware="${key}" aria-label="${esc(detectors[key].name)}">
      ${mechanism(key, parts)}
      ${deeperReading(key, introduction, extra)}
    </figure>`;
  }).join('');
  return `<p class="cms-intro">CMS(Compact Muon Solenoid)는 CERN의 대형 강입자가속기(LHC)에서 입자 충돌을 관측하는 검출기다. 충돌점 주위를 서로 다른 검출기로 둘러싸고, 각 층이 기록한 위치와 에너지를 맞춰 어떤 입자가 어느 방향으로 날아갔는지 알아낸다.</p>
    <figure class="cms-overview-photo">
      <a href="https://cds.cern.ch/images/CERN-PHOTO-202108-102-7">
        <img src="../pbpb/detectors/cms.webp" width="540" height="360" fetchpriority="high" alt="CMS 지하 실험동에서 엔드캡을 배럴에서 떼어 놓아 원형 검출층이 드러난 모습">
      </a>
      <figcaption>CMS를 열어 놓은 모습. 양쪽 원형 구조물의 중심을 잇는 선이 빔 축이다. <a href="https://cds.cern.ch/images/CERN-PHOTO-202108-102-7">© CERN ↗</a></figcaption>
    </figure>
    <p>아래 그림은 사진 속 원통을 빔 축을 따라 길게 잘라 위쪽 절반을 펼쳐 본 단면이다. 가로축 <i>z</i>는 빔을 따라 잰 위치, 세로축 <i>R</i>은 빔 축에서 잰 거리다. 원통의 옆면이 배럴(Barrel), 양 끝을 덮는 부분이 엔드캡(Endcap)이다.</p>
    <p class="map-primer">충돌점(IP)에서 나온 입자가 어느 층을 지나는지 선을 따라가 보자. 가운데에서 바깥쪽으로는 궤적을 재는 실리콘 센서, 에너지를 재는 열량계, 자석과 뮤온 검출기가 차례로 나타난다. 빔을 따라 얕은 각도로 나가면 양쪽 끝의 검출기를 지난다.</p>
    ${overview(entries, parts)}
    <details class="learn-more map-coordinates">
      <summary>단면도 읽기 · 빔 방향 z, 반경 R과 입자의 방향 η</summary>
      ${intro}
    </details>
    ${body}`;
}
