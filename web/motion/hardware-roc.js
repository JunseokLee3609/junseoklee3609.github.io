// Geometric cutaway, not to scale. One row exposes two independent channels.
function drawRocSection(canvas, row, column, charges) {
  const {width:w, height:h} = canvas.getBoundingClientRect();
  const ctx = drawing(canvas, w, h)?.context;
  if (!ctx) return;
  const {text, bar, seg, vector, dot, ellipse} = motionKit(ctx);
  const {measurement, amber, muted, steel, white, rail, field, surface} = ink;
  const left = w < 300 ? 66 : 82;
  const pitch = (w - left - 7) / 2;
  const top = 94, bottom = h - 17;
  const size = w < 300 ? 11 : 12;
  const tag = (label, y, color = muted) => text(label, left - 9, y, color, 'right', true, size);
  tag('ROC', 22, white);
  tag('판독 칩', 39);
  tag('금속 범프', 72);
  tag('n⁺ 전극', top, measurement);
  tag('실리콘', 138);
  tag('센서', 154);
  tag('p⁺ 뒷면', bottom, amber);
  bar(left, 8, 2 * pitch, 43, steel, .16);
  bar(left, top, 2 * pitch, bottom - top, steel, .12);
  seg([left + pitch, top], [left + pitch, bottom], muted, 1, [3,4]);
  bar(left, bottom - 3, 2 * pitch, 6, amber, .75);
  for (let i = 0; i < 2; i++) {
    const x = left + i * pitch;
    const mid = x + pitch / 2;
    const charge = charges[2 * row + i];
    const selected = i === column;
    const color = selected ? measurement : muted;
    if (selected) {
      bar(x + 2, 8, pitch - 4, 43, measurement, .16);
      bar(x + 2, 8, pitch - 4, 3, measurement);
    }
    text(`R${row+1}C${i+1}`, mid, 23, color, 'center', true, size);
    text(`${charge} ke⁻`, mid, 40, white, 'center', selected, size);
    bar(x + 3, top - 4, pitch - 6, 8, measurement, selected ? 1 : .45);
    // A metal contact transmits the induced signal, not the depicted carriers.
    bar(mid - 4, 51, 8, top - 55, steel);
    dot([mid, 71], steel, 11);
    dot([mid - 3, 68], surface, 2.5);
    if (selected) ellipse([mid, 71], 12, 12, color, 1.7);
    if (!charge) continue;
    const half = (top + bottom) / 2;
    const px = mid - 9;
    dot([px, half - 6], measurement, 3.7);
    vector([px, half - 12], [px, top + 10], measurement, 1, 1.6);
    text('e⁻', px + 9, half - 21, measurement, 'left', true, size);
    ellipse([px, half + 6], 3.5, 3.5, amber, 1.8);
    vector([px, half + 12], [px, bottom - 9], amber, 1, 1.6);
    text('h⁺', px + 9, half + 22, amber, 'left', true, size);
  }
  const border = left + pitch;
  text('E', border, top + 20, field, 'center', true, size);
  vector([border, top + 31], [border, bottom - 15], field, 1, 1.6);
}

function drawRocPulse(canvas, peak, threshold) {
  const {width:w, height:h} = canvas.getBoundingClientRect();
  const ctx = drawing(canvas, w, h)?.context;
  if (!ctx) return;
  const {text, path, dot, seg} = motionKit(ctx);
  const {measurement, amber, rail, muted, surface} = ink;
  const left = 29, right = w - 8, bottom = h - 27;
  const y = q => bottom - (bottom - 36) * q / 12;
  text('입력 환산 전하 [ke⁻]', left, 13, muted, 'left', false, 12);
  text('시간 →', right, h - 9, muted, 'right');
  for (const tick of [0, 3, 6, 9, 12]) {
    seg([left, y(tick)], [right, y(tick)], rail, 1);
    text(tick, left - 6, y(tick), muted, 'right');
  }
  seg([left, y(12)], [left, bottom], muted, 1);
  // Illustrative shaped pulse, normalized at u=1. No calibrated time scale.
  const curve = Array.from({length:121}, (_, i) => {
    const u = i / 24;
    const amplitude = peak * (u * Math.exp(1 - u)) ** 2;
    return [left + (right - left) * i / 120, y(amplitude)];
  });
  path(curve, measurement, 2.6);
  dot(curve[24], measurement, 4);
  if (peak > threshold) {
    const i = curve.findIndex(point => point[1] < y(threshold));
    const [x1,y1] = curve[i-1], [x2,y2] = curve[i];
    const crossing = x1 + (x2 - x1) * (y(threshold) - y1) / (y2 - y1);
    seg([crossing, y(threshold)], [crossing, bottom], muted, 1, [3,3]);
    dot([crossing, y(threshold)], surface, 5);
    dot([crossing, y(threshold)], amber, 3.5);
  }
  seg([left, y(threshold)], [right, y(threshold)], amber, 1.6, [5,4]);
  text(`문턱 ${threshold}`, right, y(threshold) - 10, amber, 'right', true, 12);
  text(`최대 ${peak}`, curve[24][0] + 7, y(peak) - 10, measurement, 'left', true, 12);
}

function mountRocInspector(root, control) {
  const cells = [...root.querySelectorAll('[data-roc-cell]')];
  const position = root.querySelector('[data-roc-position]');
  const threshold = root.querySelector('[data-roc-threshold]');
  const section = root.querySelector('[data-roc-section]');
  const pulse = root.querySelector('[data-roc-pulse]');
  const decision = root.querySelector('[data-roc-decision]');
  let selected = cells.findIndex(cell => cell.getAttribute('aria-pressed') === 'true');
  let charges;
  function draw() {
    drawRocSection(section, Math.floor(selected / 2), selected % 2, charges);
    drawRocPulse(pulse, charges[selected], threshold.valueAsNumber);
  }
  function readChannel() {
    const address = cells[selected].dataset.rocCell;
    const peak = charges[selected];
    const cut = threshold.valueAsNumber;
    const pass = peak > cut;
    root.querySelector('[data-roc-row]').textContent = `센서 단면 · ${address.slice(0,2)} 행`;
    root.querySelector('[data-roc-channel]').textContent = `${address} 판독 신호 · ${pass ? '문턱 통과' : '문턱 미통과'}`;
    root.querySelector('[data-roc-cut]').textContent = `${cut} ke⁻`;
    decision.textContent = pass
      ? `${address} · ${peak} ke⁻ > ${cut} ke⁻. ROC가 픽셀 주소와 펄스 높이를 임시로 저장한다.`
      : `${address} · ${peak} ke⁻ ≤ ${cut} ke⁻. 문턱을 넘지 않아 이 칸은 기록되지 않는다.`;
    draw();
  }
  function update(value, values) {
    charges = values;
    position.value = value;
    root.querySelector('[data-roc-distance]').textContent = `${value} µm`;
    cells.forEach((cell, i) => {
      cell.querySelector('b').textContent = `${charges[i]} ke⁻`;
      cell.style.setProperty('--charge', `${charges[i] * 10}%`);
    });
    readChannel();
  }
  cells.forEach((cell, i) => cell.addEventListener('click', () => {
    cells[selected].setAttribute('aria-pressed', 'false');
    selected = i;
    cell.setAttribute('aria-pressed', 'true');
    readChannel();
  }));
  threshold.addEventListener('input', readChannel);
  position.addEventListener('input', () => {
    control.value = position.value;
    control.dispatchEvent(new Event('input', {bubbles:true}));
  });
  return {update, draw};
}
