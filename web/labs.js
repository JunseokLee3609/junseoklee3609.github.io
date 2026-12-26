// Runs in the same private scope as the original PbPb models and drawings.
const ports = [['CMS',5,'두 빔이 만나는 CMS 충돌점']];
const port = 0, filling = null, paused = false;
const inspect = {begin(){},finish(){},circle(){},region(){},box(){}};
// These diagrams append two alpha digits to colors; theme tokens may use oklch().
function normalizeInk(){
  const pixel=document.createElement('canvas');
  pixel.width=pixel.height=1;
  const ctx=pixel.getContext('2d',{willReadFrequently:true});
  for(const [key,color] of Object.entries(ink)){
    if(/^#[0-9a-f]{6}$/i.test(color))continue;
    ctx.fillStyle=color; ctx.fillRect(0,0,1,1);
    const rgb=ctx.getImageData(0,0,1,1).data.slice(0,3);
    ink[key]='#'+Array.from(rgb,n=>n.toString(16).padStart(2,'0')).join('');
  }
}
normalizeInk();
window.addEventListener('inkchange',normalizeInk);

const settings = {
  source:['선별 전하',50,0,100,50],linac:['RF 위상',50],foil:['박리 후 전하',100,0,100,4],leir:['전자 냉각',80],
  strip:['박리 후 전하',28,0,28],sps:['상대 지연',100],lhc:['핵자당 에너지',100],ip:['충돌 매개변수 b / R',28],
  digi:['펄스 크기',60,12,96],analysis:['배경 밀도 ρ',45,0,100]
};
function readout(id,s,value){
  switch(id){
    case 'source':case 'foil':case 'strip':return '+'+s.q;
    case 'linac':return s.phase.toFixed(1)+'°';
    case 'leir':return value+'%';
    case 'sps':return s.delay.toFixed(1)+' ns';
    case 'lhc':return s.perNucleon.toFixed(2)+' TeV';
    case 'ip':return s.b.toFixed(2);
    default:return String(value);
  }
}
// Use the selected model state, not the nominal settings in the stage introduction.
function beamCalculation(id, s) {
  switch (id) {
    case 'source':
      return `결합 전자 수 = 82 − ${s.q} = ${82-s.q}개`;
    case 'linac':
      return `최대 이득의 ${(100*s.gain).toFixed(1)}% = cos(${s.phase.toFixed(1)}°) × 100%`;
    case 'foil':
      return `같은 자기장에서 반경 비 = ${s.initial}/${s.q} ≈ ${(100*s.initial/s.q).toFixed(1)}%`;
    case 'strip':
      return `양성자 대비 핵자당 에너지 이득 = ${s.q}/208 ≈ ${(100*s.q/208).toFixed(1)}%`;
    case 'sps':
      return `이동 후 이웃한 간격: ${s.delay.toFixed(1)} ns와 ${(100-s.delay).toFixed(1)} ns`;
    case 'lhc':
      return `납 이온 하나의 목표 에너지 ≈ 208 × 핵자당 에너지 ≈ ${(208*s.perNucleon).toFixed(1)} TeV`;
    case 'ip':
      return s.b >= 2 ? '두 원판이 겹치지 않는다.' : `중심 사이 거리 = ${s.b.toFixed(2)} R · 핵자 쌍 에너지 = 2 × 2.68 TeV`;
    default:
      return '';
  }
}
function beamResult(id,s) {
  switch(id){
    case 'source':return ['납 이온 · 전하 +'+s.q, s.q===29?'Linac3에 보낼 전하 상태다.':'전하를 바꾸면 같은 자석에서 휘는 정도가 달라진다. 기준은 +29다.'];
    case 'linac':return ['위상 '+s.phase.toFixed(1)+'°', '한 틈의 에너지 이득 ΔK / (qV) = '+s.gain.toFixed(2)+' · 위상이 0°일 때 최대다.'];
    case 'strip':case 'foil':return ['전하 +'+s.initial+' → +'+s.q, '전자 '+s.lost+'개를 잃고 '+(82-s.q)+'개가 남는다. 다음 장치의 기준 전하는 +'+s.final+'다.'];
    case 'leir':return ['냉각 강도 '+Math.round(s.cooling*100)+'%', '속도 분포가 좁아지면 다음 펄스를 넣을 공간이 생긴다.'];
    case 'ps':return ['번치 2개 → 4개', '한 번치가 두 갈래로 갈라진다. 이온의 총수는 늘지 않는다.'];
    case 'sps':return ['상대 지연 '+s.delay.toFixed(1)+' ns', '간격이 각각 100 ns인 두 열을 50 ns 어긋나게 배치하면 사이가 균일해진다.'];
    case 'lhc':return ['핵자당 '+s.perNucleon.toFixed(2)+' TeV', '같은 자기 강성에서 납 핵자당 운동량은 양성자 운동량의 82/208이다.'];
    case 'ip':return ['b / R = '+s.b.toFixed(2)+' · 겹친 면적 '+s.area.toFixed(1)+'%', '두 원판의 기하학적 겹침이다. 실험의 중심도 백분위는 아니다.'];
    case 'dump':return [s.protection?'보호 인터록 요청':'정상 운전 종료','빈 구간에 맞춰 빔을 꺼낸 뒤 흡수체에 에너지를 분산한다.'];
  }
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function mount(figure) {
  const select = s=>figure.querySelector(s);
  const canvas=select('canvas'), play=select('[data-play]'), controls=select('.lab-controls');
  const steps=select('.lab-steps'), modes=select('.lab-mode'), caption=select('figcaption');
  const keys=figure.dataset.scenes.split(' ');
  const focus=figure.dataset.focus?JSON.parse(figure.dataset.focus):null;
  const first=focus?.first??0;
  const pfLayers=focus&&keys[0]==='reco-cms';
  const timeline=select('[data-timeline]');
  const [prefix,...parts]=keys[0].split('-');
  const collection=inlineSets.get(prefix),experiment=collection?.labs[parts.join('-')];
  const beam=canvas.id==='ionView' ? beamController(keys,activate,draw) : null;
  const grid=select('.lab-views'),panes=grid?[...grid.querySelectorAll('canvas')]:[canvas];
  const lens=select('.cms-lens'), inclination=select('.cms-angle'), eta=inclination?.querySelector('input');
  const detector=lens&&cmsDisplay.create(panes[0],panes[1]);
  const planeNames=new Map(panes.map(pane=>[pane,pane.closest('.lab-panel')?.querySelector('span').textContent]));
  let id, lesson, flow, state, visible=false, playing=!reduced.matches, frame=0, previous=0;
  let time=0, value, slider, out, variant=0, layer=3, species=0, inputs, accept, step=-1;
  function buttons(host,labels,active,change) {
    const items=labels.map((name,i)=>{
      const b=document.createElement('button');
      b.type='button'; b.textContent=name;
      b.setAttribute('aria-pressed',String(i===active));
      b.onclick=()=>{mark(items,i);change(i);};
      host.append(b);
      return b;
    });
    return items;
  }
  function mark(items,index) {
    Array.from(items).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }
  function check(name,onChange){
    const label=document.createElement('label'), box=document.createElement('input');
    box.type='checkbox'; box.checked=true; label.append(box,name); controls.append(label);
    box.onchange=()=>{onChange(box.checked);update();};
  }
  function range(name,start,min=0,max=100,increment=1){
    const label=document.createElement('label');
    slider=document.createElement('input'); out=document.createElement('output');
    label.className='range'; slider.type='range'; slider.min=min; slider.max=max; slider.step=increment;
    slider.value=value=start; slider.setAttribute('aria-label',name);
    label.append(name,slider,out); controls.append(label);
    slider.oninput=()=>{
      value=slider.valueAsNumber;
      if(id==='digi'||id==='analysis')pauseAt(2);
      update();
    };
  }
  // Time is local to this player. Only the drawings and captions use the
  // absolute stage, so earlier steps can still supply their completed state.
  function count(){
    return focus?focus.end-first:flow.labels.length;
  }
  function secondsPerStep(){
    return flow.period/flow.labels.length;
  }
  function pauseAt(i){
    playing=false;
    const index=clamp(i-first,0,count()-1);
    time=(index+.92)*secondsPerStep();
    sync();
  }
  function stageButtons(){
    const labels=flow.labels.slice(first,first+count());
    buttons(steps,labels,0,i=>{pauseAt(first+i);draw();});
  }
  function update(){
    const event=cmsLab.model(leadDiagrams.setting('ip',28),id==='digi'?value:60,id==='analysis'?value:45,accept,inputs);
    flow=lesson?{...lesson,...lesson.run(!!variant)}:cmsLab.lessons[id]?.flow;
    if(id==='trigger')flow=leadDiagrams.flows.CMS;
    if(pfLayers)flow={labels:leadPF.layers.map(l=>l[0]),period:4*leadPF.layers.length};
    const percent=id==='strip'?value/28*100:value;
    state={...leadDiagrams.setting(id,percent),event,inputs,match:event.match,protection:!!variant,
      lesson:lesson?flow:null,sample:leadPF.samples[species],layer};
    if(slider){
      out.value=readout(id,state,value);
      slider.setAttribute('aria-valuetext',out.value);
    }
    step=-1;
    draw();
  }
  function describe(i){
    const e=state.event;
    let title,detail;
    if(experiment)[title,detail]=state.captions[i];
    else if(flow&&!pfLayers){
      detail=flow.notes[i]; title=flow.labels[i];
      if(lesson){
        title=flow.math[i]+' → '+flow.results[i];
        if(detector){
          if(lesson.key==='jet'&&!i)detail='세 PF 후보의 급속도는 모두 0입니다. 횡단면에서 A와 B는 방위각이 0.18 rad만큼 떨어져 있습니다.';
          if(lesson.key==='photon'&&i===2)detail='확대창의 다섯 셀에 남은 에너지(GeV)를 더합니다. 막대 길이는 상대적인 셀 에너지를 나타냅니다.';
          if((lesson.key==='charged'||lesson.key==='neutral')&&i>=4&&flow.n)detail+=' 보라색은 중성 강입자에 배분한 신호입니다.';
          if(['met','jet'].includes(lesson.key))detail+=' 방위각과 횡운동량 벡터는 횡단면에서 확인하세요.';
        }
      }
      if(id==='trigger')title=e.match?'HLT 예시 경로 통과':'HLT 예시 경로 탈락';
      if(id==='l1')title=accept?'L1 승인 · 판독 진행':'L1 거부 · 판독하지 않음';
      if(id==='daq')title='L1 승인 예시 · 검출기 조각을 한 사건으로 조립';
      if(id==='analysis')title='보정 후 pₜ = '+e.corrected.toFixed(1)+' GeV';
      if(id==='digi')title='ADC 최대값 '+Math.max(...e.adc)+' · 기준선 8';
      if(id==='vertex'){
        title='적합 위치 z = '+e.z.toFixed(2)+' mm';
        if(i>=1)detail+=' 종단면의 가로선은 각 궤적의 z 측정값에서 ±1σ 범위입니다.';
      }
    }else if(id==='reco'){
      const s=state.sample;
      title=s.name+' · '+(layer===3?s.estimate:leadPF.layers[layer][0]);
      detail=layer<2?s.signals:s.link;
    }else {
      [title,detail]=beamResult(id,state);
      if(beam){
        const calculation=beamCalculation(id,state);
        if(calculation)detail=calculation+'. '+detail;
      }
    }
    caption.firstElementChild.textContent=title;
    caption.lastElementChild.textContent=detail;
    for(const pane of panes){
      const name=planeNames.get(pane);
      const angle=detector&&!inclination.hidden&&pane.dataset.plane!=='calc'?' η '+eta.value:'';
      pane.setAttribute('aria-label',(name?name+angle+' · ':'')+title+'. '+detail);
    }
  }
  function draw(){
    // In Linac3, phase is the RF angle, not a lesson's animation clock.
    if(flow)state.phase=first+(time/secondsPerStep())%count();
    const index=flow?Math.floor(state.phase):0;
    if(pfLayers)state.layer=layer=index;
    if(timeline){
      if(timeline.hidden!==!flow)timeline.hidden=!flow;
      if(flow){
        const position=Math.round(1000*(state.phase-first)/count());
        timeline.value=position;
        timeline.style.setProperty('--elapsed',position/10+'%');
        const description=flow.labels[index]+' '+Math.round(stageProgress(state.phase)*100)+'%';
        if(timeline.getAttribute('aria-valuetext')!==description)timeline.setAttribute('aria-valuetext',description);
      }
    }
    if(index!==step){
      step=index;
      if(flow)mark(steps.children,index-first);
      describe(index);
    }
    if(experiment){
      const continuing=experiment.parts&&index<Math.min(state.stop,first+count()-1);
      const progress=continuing?frac(state.phase):stageProgress(state.phase);
      for(const pane of panes){
        if(pane.dataset.plane==='event'){
          const {w,c}=labPlate(pane);
          if(c)collection.event(c,w,id,state,index,progress);
        }else collection.draw(pane,id,state,index,progress,pane.dataset.plane);
      }
    }else{
      if(detector)detector.draw(id,state,time,inclination.hidden?0:eta.valueAsNumber);
      const localTime=pfLayers?time%secondsPerStep():time;
      leadDiagrams.draw(id,localTime,state,5,panes.at(-1));
    }
    beam?.draw(time,state,playing&&visible);
  }
  function tick(now){
    frame=0;
    if(!playing||!visible||document.hidden)return;
    if(previous)time+=Math.min(.1,(now-previous)/1000);
    previous=now; draw(); frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame); previous=0;
    play.textContent=playing?'일시정지':'재생';
    caption.setAttribute('aria-live',playing?'off':'polite');
    if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function activate(key){
    id=key.split('-')[0]; lesson=recoLab[key.split('-')[2]];
    inputs=[true,true,true]; accept=true; variant=focus?.variant??0;
    if(beam)beam.select(keys.indexOf(key));
    else mark(modes.children,keys.indexOf(key));
    controls.replaceChildren(); steps.replaceChildren();
    slider=out=null;
    if(settings[id])range(...settings[id]);
    if(id==='l1')check('L1 Accept',v=>accept=v);
    if(id==='trigger') ['HF−','HF+','ZDC ≥ 1 n'].forEach((label,i)=>check(label,v=>inputs[i]=v));
    if(id==='dump'||lesson)buttons(controls,lesson?.options??['운전 종료','보호 인터록'],variant,i=>{
      variant=i;
      if(lesson)pauseAt(step);
      update();
    });
    if(id==='reco'&&!lesson){
      buttons(controls,leadPF.samples.map(s=>s.name),species,i=>{species=i;update();});
      if(!pfLayers)buttons(steps,leadPF.layers.map(l=>l[0]),layer,i=>{layer=i;time=3.68;update();});
    }
    time=leadDiagrams.sceneTime(id,0,true)||1.6;
    update();
    if(flow){
      time=focus&&playing?0:secondsPerStep()*.8;
      stageButtons();
      step=-1; draw();
    }
    sync();
  }
  if(detector){
    inclination.hidden=['vertex-cms','reco-cms-jet','reco-cms-met','analysis-cms'].includes(keys[0]);
    const automatic=lens.querySelector('[data-factor="0"]');
    function zoom(factor,target,point){
      detector.zoom(factor,target,point);
      automatic.setAttribute('aria-pressed',String(!factor));
      draw();
    }
    for(const button of lens.querySelectorAll('button')){
      button.onclick=()=>zoom(Number(button.dataset.factor));
    }
    for(const pane of panes.slice(0,2)){
      pane.onclick=e=>zoom(1,pane,[e.offsetX,e.offsetY]);
    }
    eta.oninput=()=>{
      inclination.querySelector('output').value=eta.valueAsNumber.toFixed(1);
      step=-1;zoom(0);
    };
  }
  if(!beam&&keys.length>1){
    buttons(modes,keys.map(k=>recoLab[k.split('-')[2]]?.name??k.split('-')[0].toUpperCase()),0,i=>{
      history.replaceState(null,'','#'+keys[i]); activate(keys[i]);
    });
    window.addEventListener('hashchange',()=>{if(keys.includes(location.hash.slice(1)))activate(location.hash.slice(1));});
  }
  if(experiment){
    id=parts.join('-');
    const stepSeconds=experiment.parts&&focus?5.6:3.6;
    flow={labels:experiment.labels,period:stepSeconds*experiment.labels.length};
    const values=Object.fromEntries(experiment.controls.map(c=>[c.key,c.value]));
    const selected=focus?.inputs;
    if(selected)Object.assign(values,selected);
    function calculate(key,n){
      values[key]=n;
      // Show the first stage affected by the change without rewinding a later result.
      const firstStage=experiment.firstStage?.[key] ?? 0;
      pauseAt(Math.max(step,firstStage));
      state=experiment.calculate(values,focus);
      step=-1;
      draw();
    }
    for(const c of experiment.controls){
      if(selected&&!Object.hasOwn(selected,c.key))continue;
      if(c.options){
        const group=document.createElement('div');
        group.setAttribute('role','group');
        group.setAttribute('aria-label',c.name);
        buttons(group,c.options,values[c.key],i=>calculate(c.key,i));
        modes.append(group);
      }else{
        const row=document.createElement('label'),input=document.createElement('input'),output=document.createElement('output');
        row.className='range';
        Object.assign(input,{type:'range',min:c.min,max:c.max,step:c.step,value:values[c.key]});
        input.setAttribute('aria-label',c.name);
        const show=()=>{
          output.value=input.value+(c.unit?' '+c.unit:'');
          input.setAttribute('aria-valuetext',output.value);
        };
        show();
        input.oninput=()=>{show();calculate(c.key,input.valueAsNumber);};
        row.append(c.name,input,output);
        controls.append(row);
      }
    }
    stageButtons();
    state=experiment.calculate(values,focus);
    if(experiment.parts)mountParts(figure,experiment.parts,draw,!focus||focus.end===3&&first===0);
    time=playing?0:secondsPerStep()*.8;
    draw(); sync();
  }else activate(keys.find(k=>location.hash==='#'+k)??keys[0]);
  if(timeline)timeline.oninput=()=>{
    if(!flow)return;
    playing=false;
    time=secondsPerStep()*count()*Math.min(.999999,timeline.valueAsNumber/1000);
    sync();draw();
  };
  play.onclick=()=>{
    if((experiment||focus)&&!playing&&state.phase-step>=stageDuration)time=(step-first)*secondsPerStep();
    playing=!playing;sync();draw();
  };
  const surface=beam?figure.parentElement:(grid||canvas);
  new ResizeObserver(draw).observe(surface);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; sync();}).observe(surface);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('inkchange',draw);
  reduced.addEventListener('change',()=>{playing=!reduced.matches;sync();});
}
new MutationObserver(refreshInk).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function revealSummary(){
  const anchor=document.getElementById(location.hash.slice(1));
  const summary=anchor?.closest('details.lab-summary');
  if(summary&&!summary.open){
    summary.open=true;
    anchor.scrollIntoView();
  }
}
window.addEventListener('hashchange',revealSummary);
revealSummary();
document.querySelectorAll('.experiment').forEach(mount);
if (document.querySelector('[data-cms-map]')) {
  mountCMSHardware({ drawing, motionKit, ink, mix, clamp, cmsGeometry, cmsSection });
}
