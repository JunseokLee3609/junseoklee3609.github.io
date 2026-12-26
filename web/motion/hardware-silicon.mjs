// Ideal full collection: count one sign of charge, not both carriers in a pair.
const siliconPairs = 72000 / 3.6;
const siliconChargeFC = siliconPairs * 1.602176634e-4;
const siliconPDG = ['PDG 2024 · Particle Detectors at Accelerators, semiconductor detectors', 'https://pdg.lbl.gov/2024/reviews/rpp2024-rev-particle-detectors-accel.pdf'];
const siliconPhase = (t, i) => clamp((4 * t - i) / (i === 3 ? .65 : .9), 0, 1);

function siliconLegend({text, dot, ring}, w) {
  const {white, measurement, amber} = ink;
  text(`72 keV → ${siliconPairs / 1000}k pairs`, 10, 13, white, 'left', true);
  dot([w - 80, 13], measurement, 3.5);
  text('e⁻', w - 72, 13, measurement);
  ring([w - 36, 13], 3.5, amber, 1.8);
  text('h⁺', w - 28, 13, amber);
}

// The ten equal path segments coincide with the slider increments. The depth
// axis runs from the n+ contact to the p+ contact in either cutaway.
function siliconDrift({at, seg, ring, dot}, t, a, b, depth) {
  const {white, muted, measurement, amber, surface} = ink;
  const trace = siliconPhase(t, 0), drift = siliconPhase(t, 1);
  seg(a, b, muted, 1, [3, 4]);
  const head = at(a, b, trace);
  seg(a, head, white, 1.5);
  if (trace < 1) {
    dot(head, surface, 6);
    dot(head, white, 4);
  }
  const r = Math.min(3.5, Math.abs(b[1 - depth] - a[1 - depth]) / 24);
  for (let k = 0; k < 10; k++) {
    const s = (k + .5) / 10;
    if (s > trace) break;
    const e = at(a, b, s), hole = [...e];
    e[depth] = mix(a[depth], b[depth], Math.max(0, s - drift));
    hole[depth] = mix(a[depth], b[depth], Math.min(1, s + drift));
    dot(e, measurement, r * .8);
    ring(hole, r, amber, 1.5);
  }
}

// The projected track advances by one column and one row. It crosses the row
// boundary halfway along its path and the column boundary at s = 1 − x₀ / pₓ.
function siliconPixelFractions(x0) {
  const split = 1 - x0 / 100;
  return [Math.min(split, .5), Math.max(0, .5 - split),
          Math.max(0, split - .5), Math.min(1 - split, .5)];
}

function siliconPixelSection(kit, w, h, t, x0, fractions) {
  const {text, bar, seg, vector, dot} = kit;
  const {white, muted, measurement, steel, rail, amber, field} = ink;
  const tall = h > 200, left = 35, pitch = (w - 68) / 2, right = left + 2 * pitch;
  const top = tall ? 105 : 78, bottom = h - (tall ? 44 : 27);
  const chipY = tall ? 36 : 24, chipH = tall ? 27 : 17;
  const share = siliconPhase(t, 2);
  siliconLegend(kit, w);
  bar(left, top, 2 * pitch, bottom - top, steel, .17);
  seg([left + pitch, top], [left + pitch, bottom], muted, 1, [3, 4]);
  text('ROC', 5, chipY + chipH / 2);
  text('n⁺', 10, top - 2, measurement);
  text('p⁺', 10, bottom + 2, amber);
  text('E', right + 16, top + 6, field, 'center', true);
  vector([right + 16, top + 17], [right + 16, bottom - 4], field, 1, 1.6);
  for (let i = 0; i < 2; i++) {
    const x = left + pitch * i, mid = x + pitch / 2;
    const fraction = fractions[i] + fractions[i + 2];
    bar(x + 2, top - 5, pitch - 4, 6, measurement, .55);
    const bump = [mid, (top - 5 + chipY + chipH) / 2];
    seg([mid, top - 5], [mid, chipY + chipH], steel, 4);
    dot(bump, muted, 4);
    bar(x + 2, chipY, pitch - 4, chipH, rail, .6);
    bar(x + 2, chipY, (pitch - 4) * fraction * share, chipH, measurement, .4);
    const count = Math.round(siliconPairs * fraction / 1000);
    text(`C${i + 1}` + (share === 1 ? ` · ${count}k` : ''), mid, chipY + chipH / 2, white, 'center', true);
  }
  bar(left, bottom - 1, 2 * pitch, 6, amber, .55);
  const start = left + pitch * x0 / 100;
  siliconDrift(kit, t, [start, top], [start + pitch, bottom], 1);

  // Measure x₀ along the entry face, not along the inclined track.
  const ruler = top - 21;
  const caption = left + 1.5 * pitch;
  bar(caption - 7, ruler - 9, 14, 18, ink.surface);
  text(`입사점 x₀ = ${x0} µm`, caption, ruler, white, 'center', true, pitch < 105 ? 10 : 12);
  text('0', left - 6, ruler, muted, 'right', false, 11);
  seg([left, ruler - 5], [left, top], muted, 1);
  seg([left, ruler], [start, ruler], ink.surface, 4);
  seg([left, ruler], [start, ruler], amber, 2);
  seg([start, ruler - 5], [start, top], amber, 2);
  dot([start, top], ink.surface, 6);
  dot([start, top], amber, 4);
  for (let i = 0; i <= 2; i++) {
    const x = left + i * pitch;
    seg([x, bottom + 5], [x, bottom + 9], muted, 1);
    text(i === 2 ? '200 µm' : String(100 * i), x, bottom + 18, muted, 'center');
  }
}

function siliconPixelFace(kit, left, top, w, h, t, x0, fractions) {
  const {text, bar, seg, dot, at} = kit;
  const {white, muted, measurement, steel, rail} = ink;
  const tall = h > 200, share = siliconPhase(t, 2), read = siliconPhase(t, 3);
  const dx = Math.min(w * .22, (h - (tall ? 96 : 55)) / 3), dy = 1.5 * dx;
  const x = left + 31, y = top + (h - 2 * dy) / 2 + (tall ? 7 : 17);
  const table = x + 2 * dx + 14, end = left + w - 10;
  text('100 × 150 µm', left + 10, top + 13, white, 'left', true);
  text('Charge / ke⁻', end, top + 13, measurement, 'right', true);
  for (let i = 0; i < 2; i++) {
    text(`C${i + 1}`, x + (i + .5) * dx, y - 12, muted, 'center');
    text(`R${i + 1}`, x - 6, y + (i + .5) * dy, muted, 'right');
  }
  for (let i = 0; i < 4; i++) {
    const row = Math.floor(i / 2), col = i % 2, f = fractions[i];
    const px = x + col * dx, py = y + row * dy;
    bar(px + 1, py + 1, dx - 2, dy - 2, steel, .2);
    bar(px + 1, py + 1, dx - 2, dy - 2, measurement, share * f * 1.3);
    const line = y + (i + .5) * dy / 2, length = end - table - 59;
    text(`R${row + 1}C${col + 1}`, table, line, f && share ? white : muted);
    bar(table + 36, line - 4, length, 8, rail, .7);
    bar(table + 36, line - 4, length * 2 * f * read, 8, measurement);
    if (read === 1) text(Math.round(siliconPairs * f / 1000), end, line, f ? white : muted, 'right', true);
  }
  const a = [x + dx * x0 / 100, y + dy / 2], b = [a[0] + dx, a[1] + dy];
  const trace = siliconPhase(t, 0);
  seg(a, b, muted, 1, [3, 4]);
  seg(a, at(a, b, trace), white, 1.5);
  for (let k = 0; k < 10; k++) {
    const s = (k + .5) / 10;
    if (s > trace) break;
    const p = at(a, b, s);
    const center = [x + (s + x0 / 100 < 1 ? .5 : 1.5) * dx, y + (s < .5 ? .5 : 1.5) * dy];
    dot(at(p, center, share), measurement, 2 + 2 * share);
  }
  dot(a, ink.surface, 5);
  dot(a, ink.amber, 3.5);
  if (tall) text('Δx = 100 · Δy = 150 µm', left + w / 2, top + h - 15, muted, 'center');
}

const siliconStereoAngle = .100, siliconStereoV = 40, siliconStripPitch = 80;
function siliconStripHit(percent) {
  const f = percent / 100, x = siliconStripPitch * f;
  const y = (siliconStereoV - x * Math.cos(siliconStereoAngle)) / Math.sin(siliconStereoAngle);
  return {f, x, y};
}

function siliconStripSection(kit, w, h, t, f) {
  const {text, bar, seg, vector, dot} = kit;
  const {white, measurement, muted, steel, amber, rail, field} = ink;
  const left = 11, right = w * .5, top = 30, bottom = h - 24;
  const pitch = (bottom - top) / 2, mid = top + pitch;
  const read = right + 18, end = w - 10;
  const collect = siliconPhase(t, 1), locate = siliconPhase(t, 2);
  siliconLegend(kit, w);
  bar(left, top, right - left, 2 * pitch, steel, .17);
  bar(left - 3, top, 5, 2 * pitch, measurement, .55);
  seg([left, mid], [right, mid], muted, 1, [3, 4]);
  text('n⁺', left, bottom + 13, measurement, 'center');
  text('p⁺', right, bottom + 13, amber, 'center');
  text('E', left + 23, bottom + 13, field, 'center', true);
  vector([left + 34, bottom + 13], [right - 17, bottom + 13], field, 1, 1.6);
  for (let i = 0; i < 2; i++) {
    const cy = mid + (.5 - i) * pitch, fraction = i ? f : 1 - f;
    bar(right - 2, cy - pitch / 2 + 2, 6, pitch - 4, amber, .6);
    seg([right + 4, cy], [read, cy], muted, 1.4);
    text(`${i * siliconStripPitch} µm`, read, cy - 13, white);
    if (collect === 1) text(`${(fraction * siliconChargeFC).toFixed(2)} fC`, end, cy - 13, amber, 'right');
    bar(read, cy - 3, end - read, 8, rail, .7);
    bar(read, cy - 3, (end - read) * fraction * collect, 8, amber);
  }
  const y = mid + (.5 - f) * pitch;
  siliconDrift(kit, t, [left, y + pitch / 2], [right, y - pitch / 2], 0);
  if (locate > 0) {
    const p = [(left + right) / 2, y];
    dot(p, measurement, 4);
    seg(p, [mix(p[0], right - 4, locate), y], measurement, 1.6, [4, 3]);
  }
}

function siliconStripFace(c, kit, w, top, h, t, hit) {
  const {text, bar, seg, ring, dot, vector} = kit;
  const {white, measurement, muted, steel, amber, surface} = ink;
  const {x, y, f} = hit;
  const locate = siliconPhase(t, 2), stereo = siliconPhase(t, 3);
  const left = 26, right = w - 10, start = top + 31, end = h - 23;
  const scale = (right - left) / 1000, cx = (left + right) / 2, cy = (start + end) / 2;
  // The long coordinate y runs to the right and the measured x points up.
  const screen = (u, v) => [cx + v * scale, cy - (u - siliconStripPitch / 2) * scale];
  text(locate ? `x = ${x} µm` : 'Axial strips', 10, top + 14, measurement, 'left', true);
  text(stereo ? 'α = 100 mrad' : 'y unresolved', right, top + 14, stereo ? amber : muted, 'right', true);
  text('x', 12, start + 6, muted, 'center');
  vector([12, end], [12, start + 17], muted, 1, 1.3);
  bar(left, start, right - left, end - start, steel, .1);
  c.save();
  c.beginPath(); c.rect(left, start, right - left, end - start); c.clip();
  const pitch = siliconStripPitch * scale;
  const extent = Math.ceil((end - start) / (2 * pitch)) + 2;
  const stereoPoint = (v, along) => screen((v - along * Math.sin(siliconStereoAngle)) / Math.cos(siliconStereoAngle), along);
  for (let i = -extent; i <= extent; i++) {
    const u = i * siliconStripPitch, py = screen(u, 0)[1];
    bar(left, py - pitch * .15, right - left, pitch * .3, steel, .27);
    if (i === 0 || i === 1) {
      const strength = (i ? f : 1 - f) * siliconPhase(t, 1);
      bar(left, py - pitch * .15, right - left, pitch * .3, measurement, strength * .65);
    }
    if (stereo) {
      c.globalAlpha = .22 * stereo;
      seg(stereoPoint(u, -500), stereoPoint(u, 500), amber, pitch * .2);
      c.globalAlpha = 1;
    }
  }
  if (locate) seg(screen(x, -500), screen(x, -500 + 1000 * locate), measurement, 2.4);
  if (stereo) seg(stereoPoint(siliconStereoV, -500), stereoPoint(siliconStereoV, -500 + 1000 * stereo), amber, 2.4);
  c.restore();
  if (stereo === 1) {
    const hitPoint = screen(x, y);
    seg(hitPoint, [hitPoint[0], end], white, 1, [3, 3]);
    dot(hitPoint, surface, 6);
    ring(hitPoint, 6, white, 1.8);
    dot(hitPoint, white, 2.5);
  }
  text('−500', left, h - 10, muted, 'center');
  text(stereo === 1 ? `y = ${y.toFixed(1)} µm` : 'y / µm', cx, h - 10, stereo === 1 ? white : muted, 'center');
  text('+500', right, h - 10, muted, 'right');
}

export const silicon = {
  pixel: {
    name: 'CMS Phase-1 Silicon Pixel Detector',
    stages: ['Create pairs', 'Drift to contacts', 'Share across pixels', 'Read 2D cluster'],
    model: 'Ideal Si · uniform ionization · normal drift · full collection · y₀ = 75 µm · Δx = 100 µm · Δy = 150 µm',
    control: {label: 'Entry position x₀', unit: 'µm', min: 10, max: 90, step: 10, value: 30},
    formula: String.raw`\begin{aligned}
      \bar N &= E_{\rm dep}/W \\
      |Q| &= e\,\eta\,\bar N \\
      |Q_{ij}| &= |Q|\,\ell_{ij}/\ell \\
      |Q_{\rm C2}| &= |Q|\,x_0/p_x
    \end{aligned}`,
    symbols: 'Edep 침적 에너지/deposit 72 keV · W 쌍당 평균 에너지/mean energy per pair ≈ 3.6 eV · N̄ 평균 쌍 수/mean pairs · e 기본 전하/elementary charge [C] · η 수집률/efficiency 1 · Q, Qij, QC2 수집 전하/total, pixel, column 2 [fC] · ℓ, ℓij 경로 길이/total, pixel path [µm] · x₀ 입사 위치/entry [µm] · pₓ 열 간격/column pitch 100 µm',
    sources: [
      ['CMS Phase-1 · pixel sensors and readout chips', 'https://arxiv.org/abs/2012.14304'],
      ['CMS Run 3 · inner tracking system', 'https://arxiv.org/html/2309.05466v2'],
      siliconPDG
    ],
    lesson(value) {
      const fractions = siliconPixelFractions(value);
      const right = Math.round(siliconPairs * (fractions[1] + fractions[3]));
      const left = siliconPairs - right;
      const leftCount = left.toLocaleString('en-US');
      const rightCount = right.toLocaleString('en-US');
      const hits = fractions.map((fraction, index) => {
        const row = Math.floor(index / 2) + 1;
        const column = index % 2 + 1;
        const electrons = Math.round(siliconPairs * fraction / 1000);
        return electrons ? `R${row}C${column}에 ${electrons} ke⁻` : '';
      }).filter(Boolean);
      const crossing = value === 50
        ? '입자가 행과 열의 경계를 동시에 지나므로 대각선의 두 픽셀에만 신호가 남는다.'
        : `입자가 ${value < 50 ? '행' : '열'} 경계를 먼저 지나므로 세 픽셀에 신호가 남는다.`;
      return {
        charges: fractions.map(fraction => Math.round(fraction * siliconPairs) / 1000),
        reconstruction: `윗면에서 보면 입자는 첫 행의 중간에서 출발해 아래로 한 행(150 µm)만큼 이동한다. ${crossing} ${hits.join(', ')}가 기록된다. 두 번째 열의 신호를 이용해 출발 위치를 복원하면 x₀ = 100 µm × ${rightCount} / ${siliconPairs.toLocaleString('en-US')} = ${value} µm다.`,
        path: `입자가 실리콘을 통과하는 동안 오른쪽으로 한 열 너비(100 µm)만큼 이동한다. 가로 좌표는 ${value} µm에서 시작해 ${value + 100} µm에서 끝난다. 100 µm 경계를 기준으로 C1에서는 100 − ${value} = ${100 - value} µm, C2에서는 ${value + 100} − 100 = ${value} µm만큼 이동한다. 궤적이 직선이므로 두 열 안에서 실제로 지나간 거리의 비도 ${100 - value}:${value}이다. 이 예에서는 같은 거리마다 같은 수의 전자가 생기고 전자가 표면에 수직으로 이동해 바로 위 전극에 모이므로, 두 열의 전하도 이 비율로 나뉜다.`,
        fraction: left / siliconPairs,
        start: `C1 · ${100 - value} µm · ${leftCount}개`,
        end: `C2 · ${value} µm · ${rightCount}개`,
        text: `전자 20,000개가 두 열에 ${100 - value} : ${value}로 나뉜다. 같은 에너지를 남긴 입자의 위치만 바꿨으므로 합은 계속 ${siliconChargeFC.toFixed(2)} fC다.`
      };
    },
    worked(value) {
      const fractions = siliconPixelFractions(value);
      const right = Math.round(siliconPairs * (fractions[1] + fractions[3]));
      const left = siliconPairs - right;
      const hits = fractions.filter(fraction => fraction > 1e-8).length;
      return `입사점 x₀ = ${value} µm에서 시작한 궤적은 가로로 C1에서 ${100-value} µm, C2에서 ${value} µm를 지난다. 따라서 전자 20,000개 중 C2의 몫은 20,000 × ${value}/100 = ${right.toLocaleString('en-US')}개이고, C1에는 ${left.toLocaleString('en-US')}개가 모인다. ${hits}개 픽셀에 나뉘어도 합은 ${siliconChargeFC.toFixed(2)} fC로 같다.`;
    },
    readout(value) {
      const c2 = Math.round(siliconPairs * value / 100 / 1000);
      return `|Q| = ${siliconChargeFC.toFixed(2)} fC · C1/C2 = ${siliconPairs / 1000 - c2}/${c2} ke⁻`;
    },
    draw({c, w, h, t, value}) {
      const kit = motionKit(c), fractions = siliconPixelFractions(value);
      const wide = w >= 540, sectionW = wide ? w * .47 : w, sectionH = wide ? h : h / 2;
      const x = wide ? sectionW : 0, y = wide ? 0 : sectionH;
      kit.seg([x, y], wide ? [x, h] : [w, y], ink.rail, 1);
      siliconPixelSection(kit, sectionW, sectionH, t, value, fractions);
      siliconPixelFace(kit, x, y, w - x, h - y, t, value, fractions);
    }
  },
  strip: {
    name: 'CMS Silicon Strip Tracker',
    stages: ['Create pairs', 'Collect holes', 'Locate across strips', 'Match stereo hit'],
    model: 'Ideal TIB pair · uniform ionization over one pitch · full collection · common reference plane',
    control: {label: 'Strip 1 charge fraction f', unit: '%', min: 0, max: 100, step: 10, value: 40},
    formula: String.raw`\begin{aligned}
      Q_0+Q_1 &= e E_{\rm dep}/W \\
      f &= Q_1/(Q_0+Q_1) \\
      \hat x &= \frac{\sum_i x_i Q_i}{\sum_i Q_i}=p f \\
      v &= \hat x\cos\alpha+y\sin\alpha \\
      y &= \frac{v-\hat x\cos\alpha}{\sin\alpha}
    \end{aligned}`,
    symbols: 'Edep 침적 에너지/deposit 72 keV · W 쌍당 평균 에너지/mean energy per pair ≈ 3.6 eV · e 기본 전하/elementary charge [C] · Qi 채널 수집 전하/strip charge [fC] · f 전하 비율/fraction [0–1] · xi 띠 중심/centres 0, p · p 간격/pitch 80 µm · x̂, y 가로·길이/across, along [µm] · α 회전각/stereo angle 100 mrad · v 두 번째 측정값/second coordinate 40 µm',
    sources: [
      ['CMS TRK-20-002 · module geometry and hit reconstruction', 'https://arxiv.org/html/2506.17195'],
      ['CMS Run 3 · inner tracking system', 'https://arxiv.org/html/2309.05466v2'],
      siliconPDG
    ],
    lesson(value) {
      const { x } = siliconStripHit(value);
      return {
        pitch: siliconStripPitch, position: x,
        fraction: 1 - value / 100,
        start: `Strip 0 · ${100 - value}%`,
        end: `Strip 1 · ${value}%`,
        text: `첫째 띠의 중심에서 둘째 띠 쪽으로 ${x.toFixed(0)} µm 떨어진 곳이 두 신호의 무게중심이다.`
      };
    },
    worked(value) {
      const {f, x, y} = siliconStripHit(value);
      const projected = x * Math.cos(siliconStereoAngle);
      return `둘째 띠의 신호 비율은 ${value}%이므로 첫 번째 측정 위치는 80 × ${f.toFixed(2)} = ${x} µm이다. 이 위치를 회전한 측정축에 투영하면 ${projected.toFixed(2)} µm이다. 두 번째 측정값 40 µm와의 차이를 sin(0.1)로 나누면 y = ${y.toFixed(1)} µm를 얻는다.`;
    },
    readout(value) {
      const {x, y} = siliconStripHit(value);
      return `x = ${x} µm · stereo y = ${y.toFixed(1)} µm`;
    },
    draw({c, w, h, t, value}) {
      const kit = motionKit(c), hit = siliconStripHit(value), split = h / 2;
      kit.seg([0, split], [w, split], ink.rail, 1);
      siliconStripSection(kit, w, split, t, hit.f);
      siliconStripFace(c, kit, w, split, h, t, hit);
    }
  }
};
