// Representative points in the shared Run 3 geometry, in metres (z, R).
const hardwareLocations = {
  pixel: [.12, cmsGeometry.barrel[3][0]], strip: [.7, cmsGeometry.barrel[10][0]],
  ecal: [1.5, 1.42], hcal: [1.9, 2.2], hf: [11.9, .72],
  coil: [1.4, 3.35], iron: [2.5, 5.6], dt: [1, cmsGeometry.mb[1]],
  csc: [cmsGeometry.me[1][0], 3.2], rpc: [.65, 4.14], gem: [5.7, 1.9]
};

function drawSection(canvas, key, eta) {
  const {width:w, height:h} = canvas.getBoundingClientRect();
  const c = drawing(canvas, w, h)?.context;
  if (!c) return;
  const {seg, dot, text, ring, path, vector} = motionKit(c);
  const {muted, measurement, white, surface, rail} = ink;
  const overview = eta !== undefined;
  const scale = overview ? Math.min((w-40)/26.2, (h-142)/7.7) : Math.min((w-14)/26.4, (h-46)/7.8);
  const x = w/2 + (overview ? 10 : 0), y = h - (overview ? 70 : 23);
  const at = (z, r) => [x+z*scale, y-r*scale];
  const selected = key === 'tracker' ? ['pixel','strip'] : key;
  const targets = [];
  const view = {origin:[x,y], scale, clip:[0,0,w,y], selected, context:Boolean(key)};
  cmsSection.paint(c, 'rz', view);
  seg([x,y], [x,overview ? 62 : 21], rail, 1, [3,3]);
  if (overview) {
    const left = x-13*scale;
    const size = w < 470 ? 11 : 13;
    const label = (s,u,v,col=white) => text(s,u,v,col,'center',true,size);
    const tag = (id,name,u,v,col) => {
      label(name,u,v,col);
      targets.push({key:id, x:u, y:v, half:Math.max(16, name.length*size*.32+5)});
    };
    const leader = (points,col) => {
      path(points,surface,3.4);
      path(points,col,1.15);
      dot(points[0],col,2.2);
    };
    for (const [a,b,title] of [[-10.9,-6.5,'Endcap'],[-6.25,6.25,'Barrel'],[6.5,10.9,'Endcap']]) {
      const u = at(a,0)[0], v = at(b,0)[0];
      label(title,(u+v)/2,13);
      path([[u,31],[u,26],[v,26],[v,31]],muted,1);
    }
    // Identify the chambers separately from the steel between stations.
    for (const [name,z,r,f,col] of [
      ['CSC',-cmsGeometry.me[1][0],5.4,.14,ink.muon],
      ['DT',-5.35,cmsGeometry.mb[2],.32,ink.muon],
      ['Yoke',-.75,6.7,.49,white],
      ['RPC',2.69,cmsGeometry.mb[1]-.195,.66,ink.cyan],
      ['GEM',...hardwareLocations.gem,.84,ink.ion]
    ]) {
      const u = w*f;
      leader([at(z,r),[u,65],[u,56]],col);
      tag(name === 'Yoke' ? 'iron' : name.toLowerCase(), name,u,45,col);
    }
    seg([left,y],at(13,0),muted,1);
    seg([left,y],[left,y-7.6*scale],muted,1);
    text('R [m]',left,14,muted,'center',false,11);
    for (const r of [2,4,6]) {
      const v = y-r*scale;
      seg([left-3,v],[left,v],muted,1);
      text(r,left-6,v,muted,'right',false,11);
    }
    for (const z of [-10,-5,0,5,10]) {
      const u = at(z,0)[0];
      seg([u,y],[u,y+4],muted,1);
      text(z===0?'IP':z,u,y+14,z===0?white:muted,'center',z===0,11);
    }
    text('z [m]',w-1,y+14,muted,'right',false,11);
    for (const sign of [-1,1]) {
      const [u,v] = at(sign*11.98,1.3);
      tag('hf','HF',u,v-10,ink.amber);
    }
    // Place each label outside the material, in the same order as the endpoints.
    for (const [name,z,r,via,f,col] of [
      ['HCAL',-4.7,1.5,-7.5,.15,ink.amber], ['ECAL',-1.6,1.42,-2.5,.38,measurement],
      ['Tracker',.8,.74,2.5,.61,ink.outer], ['Solenoid',4.8,3.35,7.5,.86,ink.field]
    ]) {
      const u = w*f;
      const lane = at(via,0)[0];
      leader([at(z,r), [lane,y], [lane,y+21], [u,y+37], [u,y+42]],col);
      tag(name === 'Solenoid' ? 'coil' : name.toLowerCase(), name,u,y+55,col);
    }
    // Straight direction from the IP, not a charged-particle propagation.
    const slope = Math.sinh(eta);
    const r = Math.min(7.7, 12.9/Math.abs(slope));
    const end = at(r*slope,r);
    seg([x,y],end,surface,4);
    vector([x,y],end,white,1,2,7);
  } else {
    seg([5,y],[w-5,y],muted,1);
    text('R ↑',6,11);
    text('z →',w-6,h-10,muted,'right');
    text('IP',x,h-10,muted,'center');
  }
  dot([x,y],surface,4);
  dot([x,y],white,2.5);
  if (key && key !== 'tracker') {
    const target = at(...hardwareLocations[key]);
    if (!overview) {
      const u = clamp(target[0]+28,55,w-43);
      text(hardwareLabels[key],u,11,measurement,'center',true);
      seg([u,21],target,measurement,1.3);
    }
    ring(target,6,surface,4);
    ring(target,6,measurement,2);
  }
  return {c,view,targets};
}

function mountMap(root) {
  const canvas = root.querySelector('[data-geometry]');
  const select = root.querySelector('[data-focus-part]');
  const direction = root.querySelector('[data-direction]');
  const slider = root.querySelector('[data-eta]');
  const jump = root.querySelector('[data-selected-part]');
  const reading = root.querySelector('[data-map-reading]');
  const links = [...root.querySelectorAll('[data-device-link]')];
  const photo = root.querySelector('[data-map-photo]');
  const cards = [...photo.querySelectorAll('[data-photo-key]')];
  let scene, hover = '';
  function includesDevice(key, device) {
    return key === device || (key === 'tracker' && (device === 'pixel' || device === 'strip'));
  }
  function showPhoto(key) {
    photo.hidden = !key;
    photo.classList.toggle('tracker-pair', key === 'tracker');
    for (const card of cards) {
      card.hidden = !includesDevice(key, card.dataset.photoKey);
      if (card.hidden) continue;
      const image = card.querySelector('img');
      if (!image.hasAttribute('src')) image.src = image.dataset.src;
    }
  }
  function render() {
    const key = select.value || hover;
    const eta = slider.valueAsNumber;
    const theta = 2*Math.atan(Math.exp(-eta))*180/Math.PI;
    direction.textContent = `η = ${eta.toFixed(1)} · θ = ${theta.toFixed(1)}°`;
    const angle = Math.min(theta, 180 - theta);
    reading.textContent = eta === 0
      ? 'η = 0이면 입자는 빔과 직각으로 나가 배럴을 가로지른다.'
      : `빔 축의 ${eta > 0 ? '+z' : '−z'} 쪽과 이루는 각은 ${angle.toFixed(1)}°다. |η|가 커질수록 입자는 빔 파이프에 더 가까운 방향으로 나간다.`;
    scene = drawSection(canvas,key,eta);
    showPhoto(key);
    jump.hidden = !select.value || select.value === 'tracker';
    for (const link of links) {
      link.classList.toggle('selected', includesDevice(key, link.dataset.deviceLink));
      if (link.dataset.deviceLink === select.value) {
        jump.href = link.getAttribute('href');
        jump.textContent = `${hardwareModels[key].name} →`;
      }
    }
  }
  function deviceAt({offsetX:x, offsetY:y}) {
    if (!scene) return '';
    const {c,view,targets} = scene;
    const label = targets.find(target => Math.abs(x-target.x) <= target.half && Math.abs(y-target.y) <= 13);
    if (label) return label.key;
    if (y > view.origin[1]) return '';
    const key = cmsSection.pick(c,'rz',view,x,y);
    return hardwareModels[key] ? key : '';
  }
  function preview(key, x) {
    if (select.value || hover === key) return;
    hover = key;
    photo.dataset.side = x > canvas.clientWidth / 2 ? 'left' : 'right';
    render();
  }
  function pin(key, x) {
    select.value = key;
    hover = '';
    photo.dataset.side = x > canvas.clientWidth / 2 ? 'left' : 'right';
    render();
  }
  canvas.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' && !select.value) preview(deviceAt(event), event.offsetX);
  });
  canvas.addEventListener('pointerleave', () => preview(''));
  canvas.addEventListener('click', event => {
    const key = deviceAt(event);
    pin(key === select.value ? '' : key, event.offsetX);
  });
  for (const link of links) {
    const show = () => preview(link.dataset.deviceLink, link.getBoundingClientRect().left - canvas.getBoundingClientRect().left);
    link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(); });
    link.addEventListener('pointerleave', () => preview(''));
    link.addEventListener('focus', show);
    link.addEventListener('blur', () => preview(''));
  }
  select.addEventListener('change', () => pin(select.value, canvas.clientWidth));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !photo.hidden) pin('');
  });
  slider.addEventListener('input',render);
  window.addEventListener('inkchange',render);
  new ResizeObserver(render).observe(canvas);
  render();
}

function mountHardware(root) {
  const key = root.dataset.hardware;
  const lab = hardwareModels[key];
  const section = root.querySelector('[data-section]');
  const canvas = root.querySelector('[data-mechanism]');
  const timeline = root.querySelector('[data-timeline]');
  const control = root.querySelector('[data-value]');
  const setting = root.querySelector('[data-setting]');
  const result = root.querySelector('[data-result]');
  const worked = root.querySelector('[data-worked]');
  const play = root.querySelector('[data-play]');
  const stages = [...root.querySelectorAll('[data-stage]')];
  const captions = [...root.querySelectorAll('[data-scene]')];
  const presets = [...root.querySelectorAll('[data-compare]')];
  const meter = root.querySelector('[data-meter]');
  const meaning = root.querySelector('[data-meaning]');
  const inspector = key === 'pixel'
    ? mountRocInspector(root.querySelector('[data-roc-inspector]'), control)
    : mountComponentInspector(root.querySelector('[data-part-inspector]'), key, control);
  const zoom = root.querySelector('[data-photo-zoom]');
  zoom.addEventListener('click', () => {
    const expanded = zoom.closest('.hardware-views').classList.toggle('photo-expanded');
    zoom.setAttribute('aria-expanded', String(expanded));
    zoom.textContent = expanded ? '사진 축소' : '사진 확대';
    refresh();
  });
  const duration = 6500 * stages.length;
  let shown = false;
  let frame = 0;
  let previousTime;
  let activeStage = -1;
  // Show the first physical process, not the fully populated readout, on entry.
  let t = 1 / stages.length;
  let atStart = true;

  function draw() {
    const stage = Math.max(0,Math.ceil(t*stages.length)-1);
    if (stage !== activeStage) {
      activeStage = stage;
      captions.forEach((caption, i) => caption.setAttribute('aria-hidden', String(i !== stage)));
      stages.forEach((button,i) => button.setAttribute('aria-pressed',String(i===stage)));
    }
    timeline.value = Math.round(t*1000);
    timeline.setAttribute('aria-valuetext',`${lab.stages[stage]} · ${Math.round(t*100)}%`);
    const {width:w,height:h} = canvas.getBoundingClientRect();
    const c = drawing(canvas,w,h)?.context;
    if (!c) return;
    c.save();
    lab.draw({c,w,h,t,value:control.valueAsNumber});
    c.restore();
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = t===1 ? '↻ 다시 재생' : '▶ 재생';
  }
  function advance(now) {
    const dt = Math.min(80,now-previousTime);
    previousTime = now;
    t = Math.min(1,t + Math.max(0,dt)/duration);
    draw();
    if (t===1) pause();
    else frame = requestAnimationFrame(advance);
  }
  play.addEventListener('click',() => {
    if (frame) return pause();
    if (t === 1 || atStart) t = 0;
    atStart = false;
    play.textContent = 'Ⅱ 일시 정지';
    previousTime = performance.now();
    frame = requestAnimationFrame(advance);
  });
  stages.forEach((button,i) => button.addEventListener('click',() => {
    // Hold the completed phase without advancing to the next stage label.
    atStart = false;
    t = (i+1)/stages.length;
    pause();
    draw();
  }));
  timeline.addEventListener('input',() => {
    atStart = false;
    t = timeline.valueAsNumber/1000;
    pause();
    draw();
  });
  function setValue() {
    const value = control.valueAsNumber;
    setting.textContent = `${value} ${lab.control.unit}`;
    result.textContent = lab.readout(value);
    worked.textContent = lab.worked(value);
    const lesson = lab.lesson(value);
    inspector.update(value, key === 'pixel' ? lesson.charges : lesson);
    meaning.textContent = lesson.text;
    if (lesson.definition) root.querySelector('.hardware-definition').textContent = lesson.definition;
    if (lesson.path) root.querySelector('[data-path]').textContent = lesson.path;
    if (lesson.reconstruction) root.querySelector('[data-reconstruction]').textContent = lesson.reconstruction;
    if (meter) {
      meter.style.setProperty('--fraction', 100 * lesson.fraction + '%');
      root.querySelector('[data-start]').textContent = lesson.start;
      root.querySelector('[data-end]').textContent = lesson.end;
    }
    for (const preset of presets) {
      preset.setAttribute('aria-pressed', String(Number(preset.dataset.compare) === value));
    }
    if (shown) {
      inspector.draw();
      draw();
    }
  }
  function refresh() {
    if (!shown) return;
    drawSection(section,key);
    inspector.draw();
    draw();
  }
  function compare() {
    if (!frame && atStart) {
      atStart = false;
      t = 1;
      pause();
    }
    setValue();
  }
  for (const preset of presets) {
    preset.addEventListener('click', () => {
      control.value = preset.dataset.compare;
      compare();
    });
  }
  control.addEventListener('input', compare);
  setValue();
  new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    if (shown) refresh();
    else if (frame) pause();
  },{rootMargin:'160px'}).observe(root);
  new ResizeObserver(refresh).observe(root);
  window.addEventListener('inkchange',refresh);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden && frame) pause();
  });
}

mountMap(document.querySelector('[data-cms-map]'));
document.querySelectorAll('[data-hardware]').forEach(mountHardware);
