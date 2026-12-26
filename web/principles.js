// Discrete examples are fully rendered HTML, so no client-side equation engine is needed.
for (const plate of document.querySelectorAll('.principle')) {
  const controls = plate.querySelector('.plate-controls');
  const buttons = [...controls.querySelectorAll('[data-choice]')];
  const frames = [...plate.querySelectorAll('.plate-state')];
  const parameters = [...plate.querySelectorAll('[data-parameters]')];
  const cycle = controls.querySelector('[data-cycle]');
  const output = plate.querySelector('[data-current] .plate-output');
  const pair = plate.querySelector('.plate-pair');
  const compare = controls.querySelector('[data-compare-states]');
  const reference = plate.querySelector('[data-baseline]');
  const referenceChoice = reference.querySelector('select');
  const currentLabel = plate.querySelector('.plate-current-label');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = frames.findIndex(frame => !frame.hidden);
  let timer;

  function stop() {
    clearInterval(timer);
    timer = undefined;
    cycle.textContent = '▷ 재생';
    cycle.setAttribute('aria-pressed','false');
    output.setAttribute('aria-live','polite');
  }

  function select(next) {
    if (next === index) return;
    const previous = frames[index];
    previous.hidden = true;
    parameters[index].hidden = true;
    buttons[index].setAttribute('aria-pressed','false');
    index = next;
    const frame = frames[index];
    frame.hidden = false;
    parameters[index].hidden = false;
    buttons[index].setAttribute('aria-pressed','true');
    currentLabel.textContent = '비교 · ' + buttons[index].textContent;
    if (!reducedMotion.matches) moveGeometry(previous,frame);
  }

  // Copy one fully calculated state. Animation only touches the live frames.
  function showReference() {
    const position = referenceChoice.selectedIndex;
    const snapshot = frames[position].cloneNode(true);
    const inputs = parameters[position].cloneNode(true);
    snapshot.hidden = false;
    inputs.hidden = false;
    inputs.removeAttribute('data-parameters');
    inputs.querySelector('strong').textContent = '기준 조건';
    reference.querySelector('.plate-output').replaceChildren(snapshot);
    reference.querySelector('.plate-parameters').replaceChildren(inputs);
  }

  compare.addEventListener('click', () => {
    stop();
    const opening = reference.hidden;
    compare.setAttribute('aria-expanded', String(opening));
    compare.textContent = opening ? '비교 종료' : '두 조건 비교';
    pair.classList.toggle('comparing', opening);
    reference.hidden = !opening;
    currentLabel.hidden = !opening;
    if (opening) {
      referenceChoice.selectedIndex = index;
      showReference();
      select(index === frames.length - 1 ? index - 1 : index + 1);
    }
  });
  referenceChoice.addEventListener('change', () => {
    stop();
    showReference();
  });

  buttons.forEach((button,i) => {
    button.addEventListener('click', () => {
      stop();
      select(i);
    });
    button.addEventListener('keydown', event => {
      const next = {ArrowLeft:(i+buttons.length-1)%buttons.length, ArrowRight:(i+1)%buttons.length,
        Home:0, End:buttons.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      stop();
      select(next);
      buttons[next].focus();
    });
  });
  cycle.addEventListener('click', () => {
    if (timer !== undefined) return stop();
    output.setAttribute('aria-live','off');
    cycle.textContent = 'Ⅱ 정지';
    cycle.setAttribute('aria-pressed','true');
    let remaining = frames.length;
    const advance = () => {
      select((index+1)%frames.length);
      if (--remaining === 0) stop();
    };
    timer = setInterval(advance,2500);
    advance();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide',stop);
  controls.hidden = false;
}

// Only interpolate corresponding marks on the same diagram. Different topologies
// (for example a hidden track or a split shower) are separate discrete states.
function moveGeometry(previous,frame) {
  const before = previous.querySelector('svg').children;
  const after = frame.querySelector('svg').children;
  if (before.length !== after.length ||
      [...after].some((mark,i) => mark.localName !== before[i].localName)) return;
  const geometry = {
    rect:['x','y','width','height'], circle:['cx','cy','r'], line:['x1','y1','x2','y2'],
    text:['x','y'], polyline:['points'], ellipse:['cx','cy','rx','ry']
  };
  for (let i = 0; i < after.length; i++) {
    const mark = after[i];
    for (const key of geometry[mark.localName] ?? []) {
      const from = before[i].getAttribute(key);
      const to = mark.getAttribute(key);
      if (!from || !to || from === to) continue;
      if (key === 'points' && from.trim().split(/\s+/).length !== to.trim().split(/\s+/).length) continue;
      const motion = document.createElementNS(mark.namespaceURI,'animate');
      if (!motion.beginElement) return;
      motion.setAttribute('attributeName',key);
      motion.setAttribute('from',from);
      motion.setAttribute('to',to);
      motion.setAttribute('dur','0.32s');
      motion.setAttribute('begin','indefinite');
      motion.addEventListener('endEvent',() => motion.remove(),{once:true});
      mark.append(motion);
      motion.beginElement();
    }
  }
}
