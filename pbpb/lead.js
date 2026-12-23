"use strict";

const ports = [
  ["CMS",5,lang("HF로 사건 활동도를 분류하고 트래커와 열량계에서 제트의 에너지 손실을 살펴봅니다.","HF sorts events by activity. Tracking and calorimetry probe jet energy loss.")],
  ["ATLAS",1,lang("넓은 열량계에서 반대 방향 제트의 운동량 불균형을 측정해 매질 효과를 봅니다.","Wide calorimeter coverage reveals momentum imbalance between opposing jets.")],
  ["LHCb",8,lang("한쪽 전방의 트래커와 입자 식별 장치로 무거운 쿼크를 포함한 입자의 생성을 연구합니다.","Forward tracking and particle identification probe heavy-flavour production.")],
  ["ALICE",2,lang("고밀도 사건에서 낮은 운동량 입자의 궤적과 종류를 구분하고 집단 흐름을 측정합니다.","Particle identification and low-momentum tracking in dense events reveal collective flow.")]
];
// Map hover previews only. Keep the beamline visible without a gallery.
const sitePhotos=(()=>{
  const captions={
    source:lang("Linac3 · ECR 납 이온원","Linac3 · ECR lead ion source"),
    linac:lang("Linac3 · 선형 가속기","Linac3 · Linear accelerator"),
    leir:lang("LEIR · 저에너지 이온 링","LEIR · Low Energy Ion Ring"),
    ps:lang("PS · 양성자 싱크로트론","PS · Proton Synchrotron"),
    strip:lang("두 번째 박막 구간 · PS–SPS 이송선","Second foil region · PS–SPS line"),
    sps:lang("SPS · 슈퍼 양성자 싱크로트론","SPS · Super Proton Synchrotron"),
    ti2:lang("TI2 · 이송선 정렬 작업","TI2 · Transfer line alignment"),
    ti8:lang("TI8 · LHC 주입 구간","TI8 · LHC injection region"),
    lhc:lang("LHC · 터널과 초전도 자석","LHC · Tunnel and magnets"),
    p3:lang("P3 · LHC 콜리메이터 예시","P3 · Example LHC collimator"),
    p4:lang("P4 · 고주파 가속 모듈","P4 · RF cryomodule"),
    p7:lang("P7 · LHC 콜리메이터 예시","P7 · Example LHC collimator"),
    ...Object.fromEntries(ports.map(([name,ip])=>[name,name+" · IP"+ip+lang(" 검출기"," detector")])),
    dump:lang("P6 · 빔 덤프 해체 검사","P6 · Beam dump inspection")
  };
  const images=new Map(Array.from(document.querySelectorAll("#callout img[data-photo]"),img=>[img.dataset.photo,img]));
  for(const [key,img] of images)img.alt=captions[key];
  function key(i,p,point){
    if(point?.id)return "p"+point.id;
    if(point?.name==="TI2"||point?.name==="TI8")return point.name.toLowerCase();
    const id=journey[i].id;
    if(id==="foil")return "linac"; // Context photo, not a close-up of the foil.
    return i>=8&&id!=="dump"?ports[p][0]:id;
  }

  function preview(name){
    for(const [k,img] of images)img.hidden=k!==name||img.complete&&!img.naturalWidth;
    byId("photoCredit").hidden=images.get(name)?.hidden!==false;
    return captions[name];
  }
  return {key,preview};
})();

const controls = {
  source:[lang("선별 전하","Selected q"),50],
  linac:[lang("RF 위상","RF phase"),50],
  foil:[lang("출구 전하","Exit q"),100],
  strip:[lang("출구 전하","Exit q"),100],
  sps:[lang("상대 지연","Relative delay"),100],
  leir:[lang("전자 냉각","Cooling"),80],
  lhc:[lang("등가 pₚ","Equiv. pₚ"),100],
  ip:["b / R",28]
};
const slider=byId("adjust").querySelector("input");
const freeze=byId("freeze");
const reduced=motion.reduced;
let scheduled=false;
let paused=reduced.matches, elapsed=0, previous, stage, port=0, detail=false, overview=false;
const jump=byId("jump");
// Reading order, not a causal sequence: the dump concerns the circulating beams.
const journey=[
  ...ions,
  ...cmsLab.path,
  {id:"dump",name:lang("빔 덤프","Beam dump")}
];
const stepNumber=i=>String(i+1).padStart(2,"0");
const positionOf=id=>journey.findIndex(s=>s.id===id);
const cmsOnly=id=>id==="reco"||!!cmsLab.lessons[id];
const signals=Array.from(byId("triggerInputs").querySelectorAll("input"));
const reason=byId("dumpReason");
let followDetails=false, sceneStart=0;
byId("ports").setAttribute("aria-label",lang("실험 선택","Experiment"));
byId("ionSteps").setAttribute("aria-label",lang("납 이온의 여정","Lead-ion journey"));
byId("exampleName").textContent=lang("CMS · 2023 PbPb 최소 편향 조건","CMS · 2023 PbPb minimum-bias example");
byId("reasonLabel").textContent=lang("덤프 요청","Dump request");
reason.options[0].textContent=lang("정상 운전 종료","End of fill");
reason.options[1].textContent=lang("보호 인터록","Protection interlock");
const pfSpecies=byId("pfSpecies");
const labSlider=byId("labRange").querySelector("input");
const parameters={digi:60,analysis:45};
function example(){
  return cmsLab.model(leadDiagrams.setting("ip",controls.ip[1]),parameters.digi,parameters.analysis,
    byId("accept").checked,signals.map(s=>s.checked));
}
motion.bindRange(labSlider);
labSlider.oninput=()=>{
  const {id}=journey[stage];
  parameters[id]=Number(labSlider.value);
  // Show the ρA result without scrolling the slider out from under the pointer.
  if(id==="analysis"&&focusedStep!==2){
    focusedStep=2;
    currentStep=-1;
    sceneStart=elapsed;
  }
  updateValue();
};
byId("accept").onchange=()=>{sceneStart=elapsed;updateValue();};
let kalman=false;
let pfLayer=leadPF.layers.length-1;
byId("pfLabel").textContent=lang("비교할 예시","Example");
for(const p of leadPF.samples)pfSpecies.add(new Option(p.tag+" · "+p.name,p.tag));
byId("pfLayers").setAttribute("aria-label",lang("재구성 단계","Reconstruction layer"));
const flowSteps=byId("flowSteps"), playAll=byId("playAll");
flowSteps.setAttribute("aria-label",lang("반복해서 볼 단계","Choose a step to replay"));
playAll.textContent=lang("전체 흐름","All steps");
playAll.onclick=()=>chooseStep(-1);
let flow, focusedStep=-1, currentStep=-1;
function showDiagram(){
  const scene=document.querySelector(".lead-scene");
  const plate=scene.offsetHeight<=innerHeight?scene:byId("ionView").closest(".drawing");
  const box=plate.getBoundingClientRect();
  // Keep object selection within reach when the right-hand map stacks below.
  if(lesson&&box.height+objBar.offsetHeight<=innerHeight){
    const top=objBar.getBoundingClientRect().top;
    if(top<0||box.bottom>innerHeight)objBar.scrollIntoView({block:"start"});
    return;
  }
  if(box.top<0||box.bottom>innerHeight)plate.scrollIntoView({block:box.height>innerHeight?"start":"nearest"});
}
const objBar=byId("objects"), labPanel=byId("labPanel"), labChoices=byId("labChoices");
let lesson=null;
const variations=new Set();
objBar.setAttribute("aria-label",lang("재구성할 대상","Reconstruction object"));
for(const [key,name] of [["pf",lang("PF 개요","PF overview")],...Object.values(recoLab).map(m=>[m.key,m.name])]){
  const button=document.createElement("button");
  button.type="button";
  button.dataset.object=key;
  button.textContent=name;
  button.setAttribute("aria-controls","ionView");
  button.onclick=()=>{
    if(lesson?.key===key){chooseStep(-1);return;}
    location.hash="reco-cms-"+key+(detail?"-details":"");
  };
  objBar.append(button);
}
function setLesson(active){
  objBar.hidden=!active;
  const key=location.hash.split("-")[2];
  const next=active&&Object.hasOwn(recoLab,key)?recoLab[key]:null;
  const changed=lesson!==next;
  lesson=next;
  labChoices.hidden=!lesson;
  flowSteps.toggleAttribute("data-object",!!lesson);
  for(const b of objBar.children)b.setAttribute("aria-pressed",String(b.dataset.object===(lesson?.key||"pf")));
  if(lesson){
    kalman=false;
    labChoices.setAttribute("aria-label",lang("측정 조건 비교","Compare inputs"));
    Array.from(labChoices.children).forEach((b,i)=>{
      b.textContent=lesson.options[i];
      b.setAttribute("aria-pressed",String(variations.has(lesson.key)===!!i));
      b.onclick=()=>{
        if(i)variations.add(lesson.key);
        else variations.delete(lesson.key);
        setLesson(true);
        const selected=currentStep;
        restartScene();
        renderLessonNotes();
        chooseStep(selected);
      };
    });
  }
  return changed;
}
function renderLessonNotes(){
  byId("notes").replaceChildren();
  flow.labels.forEach((name,i)=>{
    const article=document.createElement("article");
    const b=document.createElement("button"),p=document.createElement("p");
    b.textContent=(i+1)+" · "+name+" ↗";
    b.onclick=()=>chooseStep(i);
    p.textContent=flow.notes[i]+" "+flow.math[i]+" → "+flow.results[i];
    article.append(b,p);
    byId("notes").append(article);
  });
}
function describeSteps(){
  byId("legend").textContent=lang("교육용 가상 사건입니다. 수치·문턱값·공간 배치는 CMS 실측이나 실제 분석 설정이 아닙니다.","Synthetic examples. Numbers, cuts and geometry are not CMS data or production settings.");
  renderLessonNotes();
}
function describeLab(i){
  const title=lesson.name+" · "+(i+1)+"/6 "+flow.labels[i];
  inspect.describe(title,flow.notes[i]);
  byId("ionView").setAttribute("aria-label",title+". "+flow.notes[i]+" "+flow.results[i]);
  byId("metric").textContent=flow.math[i];
  byId("meaning").textContent=flow.results[i];
}
function restartScene(){
  sceneStart=elapsed;
  focusedStep=currentStep=-1;
  const {id}=journey[stage];
  const key=id==="trigger"?ports[port][0]:id==="reco"&&kalman?"kalman":id;
  flow=lesson?{...lesson,...lesson.run(variations.has(lesson.key))}:(cmsLab.lessons[id]?.flow||leadDiagrams.flows[key]);
  flowSteps.hidden=playAll.hidden=!flow;
  const kind=lesson?.key||key||id;
  byId("evidenceSeek").hidden=!flow;
  if(!flow||flowSteps.dataset.flow===kind)return;
  flowSteps.dataset.flow=kind;
  // Keep the shared motion marker attached when the experiment changes.
  for(const button of flowSteps.querySelectorAll("button"))button.remove();
  flow.labels.forEach((label,i)=>{
    const b=document.createElement("button");
    b.textContent=label;
    b.setAttribute("aria-controls","ionView");
    b.onclick=()=>chooseStep(i);
    flowSteps.append(b);
  });
}
function chooseStep(index){
  inspect.close();
  focusedStep=index;
  currentStep=-1;
  sceneStart=elapsed;
  updateValue();
  showDiagram();
  schedule();
}
// Seek both panels to the same substep without changing the accelerator clock.
const seek=byId("evidenceSeek").querySelector("input");
seek.setAttribute("aria-label",lang("과정 되짚기","Scrub this reconstruction"));
motion.bindRange(seek);
seek.oninput=()=>{
  if(!flow)return;
  if(!paused)freeze.click();
  inspect.close();
  focusedStep=currentStep=-1;
  sceneStart=elapsed-flow.period*clamp(seek.valueAsNumber/1000,.0001,.9999);
  schedule();
};
for(const [button,d] of [[byId("stepBack"),-1],[byId("stepForward"),1]]){
  button.setAttribute("aria-label",d<0?lang("이전 과정","Previous operation"):lang("다음 과정","Next operation"));
  button.onclick=()=>{if(flow)chooseStep(clamp(currentStep+d,0,flow.labels.length-1));};
}
function syncFlow(t){
  // Step replays have their own origin; never rewind the bunch clock.
  const phase=leadDiagrams.flowPhase(flow,t,focusedStep,paused);
  diagramState.phase=phase;
  diagramState.focused=focusedStep>=0;
  const index=Math.floor(phase);
  if(eventStage()){
    const v=Math.round(1000*phase/flow.labels.length);
    if(seek.valueAsNumber!==v)seek.value=v;
    byId("stepBack").disabled=index===0;
    byId("stepForward").disabled=index===flow.labels.length-1;
    if(index!==currentStep)seek.setAttribute("aria-valuetext",(index+1)+" / "+flow.labels.length+" "+flow.labels[index]);
  }
  if(index===currentStep)return;
  const snap=!flowSteps.querySelector("[aria-current]");
  currentStep=index;
  if(lesson)describeLab(index);
  playAll.setAttribute("aria-pressed",String(focusedStep<0));
  flowSteps.querySelectorAll("button").forEach((b,i)=>{
    b.setAttribute("aria-pressed",String(i===focusedStep));
    if(i===index)b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  markFlow(snap);
}
function markFlow(snap){
  if(!flow)return;
  const active=flowSteps.querySelector("[aria-current]");
  if(active)motion.mark(flowSteps,active,false,snap);
}
const pfButtons=leadPF.layers.map(([title],i)=>{
  const b=document.createElement("button");
  b.type="button";
  b.textContent=(i+1)+" "+title;
  b.onclick=()=>{kalman=false;pfLayer=i;selectPF();};
  byId("pfLayers").append(b);
  return b;
});
const filterButton=document.createElement("button");
filterButton.textContent=lang("칼만 필터","Kalman filter");
filterButton.onclick=()=>{kalman=true;selectPF();};
const nextFit=document.createElement("button");
nextFit.textContent=lang("다음 계산","Next step")+" →";
nextFit.hidden=true;
byId("recoInputs").append(nextFit);
nextFit.onclick=()=>chooseStep((currentStep+1)%flow.labels.length);
byId("pfLayers").children[1].after(filterButton);
function selectPF(){
  inspect.close();
  restartScene();
  updateValue();
  showDiagram();
}
pfSpecies.onchange=()=>{kalman=false;selectPF();};
for(const input of signals)input.onchange=updateValue;
reason.onchange=()=>{
  sceneStart=elapsed;
  updateValue();
};
jump.setAttribute("aria-label",lang("단계","Step"));
motion.bindRange(slider);
byId("previousIon").setAttribute("aria-label",lang("이전 단계","Previous step"));
byId("nextIon").setAttribute("aria-label",lang("다음 단계","Next step"));
function jumpTo(i){
  go(i,detail);
  steps[i].focus({preventScroll:true});
}
function adjacent(offset){
  const id=journey[stage].id;
  if(port!==0){
    if(id==="ip"&&offset===1)return positionOf("trigger");
    if(id==="trigger")return offset<0?8:positionOf("dump");
    if(id==="dump"&&offset<0)return positionOf("trigger");
  }
  return stage+offset;
}
byId("previousIon").onclick=()=>jumpTo(adjacent(-1));
byId("nextIon").onclick=()=>jumpTo(adjacent(1));
jump.onchange=()=>jumpTo(jump.selectedIndex);
// Use the same order in the rail, menu, prev/next and map captions.
const shortNames=journey.map((s,i)=>({
  0:lang("이온원","Source"),2:lang("첫 박막","Foil"),5:lang("완전 박리","Strip"),
  7:"LHC",8:lang("IP 충돌","Collision"),9:lang("검출기 응답","Signals"),
  10:lang("신호 수치화","Digitise"),11:lang("1차 선별","L1 decision"),12:lang("사건 조립","Build event"),
  13:lang("저장 판정","Selection"),14:lang("트랙 복원","Fit tracks"),15:lang("충돌점 찾기","Find vertex"),
  16:lang("입자 식별","Identify"),17:lang("제트 분석","Jet analysis"),18:lang("빔 덤프","Beam dump")
})[i]||s.name);
const steps=journey.map((item,i)=>{
  const b=document.createElement("button");
  b.type="button";
  b.innerHTML="<span>"+stepNumber(i)+"</span>"+shortNames[i];
  b.title=stepNumber(i)+" · "+item.name;
  b.setAttribute("aria-label",b.title);
  b.setAttribute("aria-controls",i>=9&&item.id!=="dump"?"ionView evidenceView":"ionView ionMap");
  b.onclick=()=>go(i,detail);
  byId("ionSteps").append(b);
  return b;
});
journey.forEach((item,i)=>jump.add(new Option(stepNumber(i)+"   "+item.name,item.id)));
const buttons=ports.map(([name,ip],i)=>{
  const b=document.createElement("button");
  b.innerHTML=name+" <small>IP"+ip+"</small>";
  b.onclick=()=>go(experimentStep(i),detail,i);
  byId("ports").append(b);
  return b;
});
// A repeated site selection zooms rather than advancing the lesson.
function experimentStep(p){
  return journey[stage].id==="trigger"||cmsOnly(journey[stage].id)&&p===0?stage:8;
}
function link(i,d,p=port){
  const {id}=journey[i];
  if(cmsOnly(id))p=0;
  const suffix=id==="reco"&&i===stage?"-"+(lesson?.key||"pf"):"";
  const route=i<8?id:id+"-"+ports[p][0].toLowerCase()+suffix;
  return "#"+route+(d?"-details":"");
}
let revealScene=false, mapPoint=null;
function go(i,d,p=port,point=null) {
  mapPoint=point;
  revealScene=true;
  const dest=link(i,d,p);
  if(location.hash===dest) select();
  else location.hash=dest;
}
function markSelection(snap){
  markFlow(snap);
  if(!byId("ports").hidden)motion.mark(byId("ports"),buttons[port],false,snap);
}
function eventStage(){
  return stage>=ions.length&&journey[stage].id!=="dump";
}
function focusMap(){
  const event=eventStage();
  const panel=byId("sidePanel");
  panel.classList.toggle("with-evidence",event);
  byId("evidenceView").hidden=!event;
  byId("ionMap").parentElement.hidden=panel.firstElementChild.hidden=event;
  byId("ports").hidden=event?journey[stage].id!=="trigger":journey[stage].id!=="ip";
  if(event){
    byId("mapNote").textContent=lang("연습용 수치입니다. 실제 사건을 측정한 결과가 아닙니다.","Illustrative values, not recorded collision data.");
    schedule();
    return;
  }
  const toggle=byId("overview");
  toggle.textContent=overview?lang("선택 확대","Focus"):lang("전체 지도","Full map");
  const {id}=journey[stage];
  const map=leadMap.focus(stage,id==="dump"?6:ports[port][1],overview,mapPoint);
  if(id==="ip"&&!overview)map.title=ports[port][0]+" · IP"+ports[port][1];
  if(id==="dump"){
    map.title=lang("P6 · 빔 추출","P6 · Extraction");
    map.note=lang("지도는 두 빔을 꺼내는 P6를 가리킵니다. 흡수체의 실제 위치나 추출선의 경로를 표시한 것은 아닙니다.",
      "The marker locates extraction at Point 6, not the routes of the two transfer lines or the positions of their absorbers.");
  }else if(id==="trigger"||cmsOnly(id)){
    map.title=ports[port][0]+" · IP"+ports[port][1];
    map.note=lang("지도는 신호가 생긴 실험 위치를 가리킵니다. 데이터 처리 장비의 위치는 아닙니다.",
      "The map locates the experiment producing the signals, not the computers processing them.");
  }
  byId("location").textContent=overview?lang("CERN · 전체 지도","CERN · full map"):map.title;
  byId("ionMap").setAttribute("aria-label",map.title+" · "+journey[stage].name);
  byId("mapNote").textContent=map.note;
  schedule();
}
function select(){
  inspect.close();
  const [route,which]=location.hash.slice(1).split("-");
  const oldStage=stage, oldPort=port;
  stage=Math.max(0,journey.findIndex(s=>s.id===route));
  const {id}=journey[stage];
  const after=stage>=ions.length;
  detail=location.hash.endsWith("-details");
  if(cmsOnly(id))port=0;
  else if(stage>=8)port=Math.max(0,ports.findIndex(p=>p[0].toLowerCase()===which));
  // A deep link must not replay an event that was rejected upstream.
  const blocked=port===0&&after&&id!=="dump"&&cmsLab.stop(id,example());
  if(blocked){
    history.replaceState(null,"",link(positionOf(blocked),detail,0));
    select();
    return;
  }
  const changed=setLesson(id==="reco");
  if(changed||revealScene||stage!==oldStage||port!==oldPort||route==="all"||!route){
    // The landing view is the full map. Explicit steps always focus,
    // even if the hash or the interaction point hasn't changed.
    overview=!revealScene&&(!route||route==="all"||oldStage===undefined&&id==="ip"&&!detail);
    if(!revealScene)mapPoint=null;
    leadMap.resetZoom();
    restartScene();
  }
  const [name,ip,info]=ports[port];
  const s=id==="trigger"?leadReadout[name]:id==="reco"?leadPF:id==="dump"?leadDump:cmsLab.lessons[id]||ions[stage];
  byId("hardware").hidden=id!=="l1";
  byId("labRange").hidden=!(id in parameters);
  if(id in parameters){
    labSlider.min=id==="digi"?12:0;
    labSlider.max=id==="digi"?96:120;
    labSlider.value=parameters[id];
    byId("labRange").querySelector("span").textContent=id==="digi"?lang("펄스 크기","Amplitude"):"ρ · GeV";
  }
  byId("triggerInputs").hidden=id!=="trigger"||name!=="CMS";
  byId("dumpInputs").hidden=id!=="dump";
  byId("recoInputs").hidden=id!=="reco";
  byId("pfLayers").hidden=id!=="reco"||!!lesson;
  document.querySelector(".lead-controls").hidden=after;
  if(filling){
    byId("fill").hidden=after;
    document.querySelector(".visualization-note").hidden=after;
    freeze.hidden=false; // Keep playback available beside the diagram as well as in the slot controls.
  }
  document.title="LHC Explorer · PbPb · "+stepNumber(stage)+" "+journey[stage].name;
  steps.forEach((b,i)=>{
    b.setAttribute("aria-pressed",String(stage===i));
    if(i===stage)b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  jump.selectedIndex=stage;
  byId("previousIon").disabled=stage===0;
  const last=stage===journey.length-1;
  byId("nextIon").disabled=last;
  buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(port===i)));
  byId("ports").hidden=stage<8||id==="dump";
  byId("details").hidden=!detail;
  byId("more").setAttribute("aria-expanded",String(detail));
  byId("simTab").href=link(stage,false);
  byId("detailTab").href=link(stage,true);
  byId(detail?"simTab":"detailTab").removeAttribute("aria-current");
  byId(detail?"detailTab":"simTab").setAttribute("aria-current","page");
  byId("more").href=link(stage,!detail);
  byId("more").textContent=(detail?tr("빔 시뮬레이션"):tr("단계 상세 보기"))+" →";
  byId("diagramTitle").textContent=id==="ip"?name+" · "+ions[8].name:id==="reco"?lang("CMS · 입자 재구성","CMS · Reconstruction"):id==="trigger"?name+" · "+lang("트리거·판독","Readout"):cmsOnly(id)?"CMS · "+s.name:s.name;
  byId("diagramTitle").textContent=stepNumber(stage)+" · "+(mapPoint?.id?mapPoint.name+" · "+mapPoint.title:byId("diagramTitle").textContent);
  byId("charge").textContent=mapPoint?.id?"Pb⁸²⁺":id==="reco"?lang("3.8 T · 예시","3.8 T · Demo"):s.beam;
  byId("headline").textContent=s.title;
  byId("summary").textContent=s.intro;
  if(id!=="reco"){
    byId("metric").textContent=s.number;
    byId("meaning").textContent=s.key;
  }
  byId("caption").textContent=s.caption+(id==="ip"?" "+info:"");
  byId("ionView").setAttribute("aria-label",s.caption);
  byId("legend").textContent=lang("개념도 · 시간, 크기, 입자 수는 축약했습니다. 2023년 주입 예와 2024년 충돌 조건을 함께 보여줍니다.","Schematic timing, sizes and populations. A 2023 injection example alongside 2024 collision conditions.");
  if(id==="reco"){
    byId("legend").textContent=lang("실제 CMS 측정 데이터가 아닙니다. 검출기 크기와 궤적의 곡률은 실제 비율이 아니며, 입자가 많은 PbPb 사건을 다섯 가지 예로 단순화했습니다.",
      "Not CMS data. Detector sizes and curvature are not to scale. Only five examples are shown in place of a dense PbPb event.");
  }else if(after){
    byId("legend").textContent=lang("원리 도해 · 검출기 데이터의 선별과 빔의 운전 종료는 별개입니다. 신호와 시간은 실측값이 아닙니다.",
      "Schematic. Event selection and beam extraction are independent. Signals and timing are illustrative.");
  }else if(filling){
    byId("legend").textContent=lang("LPC 2023 후보 · 50 ns · 시간과 점 크기는 시각화용","2023 LPC candidate · 50 ns · slowed time and enlarged dots");
  }
  const refs=s.refs||[[s.ref===1?"Waagaard et al. · Fig. 2":"CERN · "+s.name,sources[s.ref]]];
  const extraRefs=lesson&&lesson.ref!=="1706.04965"?[[lesson.name,"https://arxiv.org/abs/"+lesson.ref]]:
    id==="reco"?[["CMS · Track reconstruction","https://arxiv.org/abs/1405.6569"]]:
    id==="trigger"&&port===0?[["CMS · HLT","https://arxiv.org/abs/2410.17038"]]:[];
  const evidence=byId("evidence");
  evidence.replaceChildren();
  evidence.hidden=refs.length+extraRefs.length===1;
  refs.concat(extraRefs).forEach(([label,url],i)=>{
    const a=i?document.createElement("a"):byId("citation");
    a.href=url;
    a.textContent=label+" ↗";
    if(i)evidence.append(a);
  });
  byId("detailTitle").textContent=lesson?lesson.name:s.title;
  byId("notes").replaceChildren();
  const topics=[
    ["ECR","p / q","RFQ"],["ΔK","Drift tube","RF"],[lang("전하 분포","Charge states"),"Bρ",lang("산란","Scattering")],
    ["2.5 m",lang("에미턴스","Emittance"),"RF"],["RF bucket","h → 2h",lang("교차율","Crossing rate")],
    [lang("전자 손실","Electron loss"),"Bρ",lang("빔 손실","Beam loss")],
    ["Δf",lang("재포획","Recapture"),"50 ns"],["Z / A","β*","BFPP"],
    ["QGP",lang("CMS 중심도","CMS centrality"),"b / R"]
  ];
  if(!lesson)s.notes.forEach((n,i)=>byId("notes").insertAdjacentHTML("beforeend","<article><h3>"+(s.topics||topics[stage])[i]+"</h3><p>"+n+"</p></article>"));
  if(lesson)describeSteps();
  byId("nextStage").hidden=false;
  byId("nextStage").href=last?"#all":link(adjacent(1),detail);
  const next=journey[adjacent(1)];
  const nextLabel=last?lang("전체 지도","Full map"):stepNumber(adjacent(1))+" "+(cmsOnly(next.id)?"CMS · ":"")+next.name;
  byId("nextStage").textContent=nextLabel+" →";
  const control=mapPoint?.id?null:controls[s.id];
  byId("adjust").hidden=!control;
  if(control) {
    byId("adjust").querySelector("span").textContent=control[0];
    slider.min=0;
    slider.step=stage===0?50:stage===2?4:1;
    slider.value=control[1];
  }
  const hasStudy=detail&&(stage<ions.length||id==="dump");
  byId("study").hidden=byId("studyBody").hidden=!hasStudy;
  if(hasStudy)leadStudy.open(s,refs,id==="ip"?name+" · "+info:"");
  updateValue();
  focusMap();
  markSelection(false);
  if(revealScene)showDiagram();
  revealScene=false;
  if(followDetails){
    (detail?byId("details"):byId("ionSteps")).scrollIntoView();
    followDetails=false;
  }
  if(oldStage!==undefined&&(stage!==oldStage||port!==oldPort)){
    motion.enter(byId("ionView").parentElement);
    motion.enter(byId("headline"));
  }
}
let diagramState;
function updateValue(){
  const {id}=journey[stage];
  const event=stage>8&&id!=="dump"?example():null;
  if(cmsLab.lessons[id]){
    diagramState={event};
    if(id in parameters)byId("labRange").querySelector("output").textContent=parameters[id];
    if(id==="l1")byId("hardware").querySelector("output").textContent=event.accept?
      lang("판독 승인","Read out"):lang("판독 안 함","No readout");
  }else if(id==="reco"){
    const sample=leadPF.samples[pfSpecies.selectedIndex];
    const [title,description]=leadPF.layers[pfLayer];
    diagramState={sample,layer:pfLayer,kalman,event,lesson:lesson?flow:null};
    filterButton.setAttribute("aria-pressed",String(kalman));
    pfSpecies.parentElement.hidden=kalman||!!lesson;
    nextFit.hidden=!kalman&&!lesson;
    pfButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(!kalman&&i===pfLayer)));
    byId("metric").textContent=pfLayer===3?sample.symbol+" · "+sample.name:title;
    byId("meaning").textContent=pfLayer===3?sample.estimate:description;
    const observation=pfLayer<2?sample.signals:sample.link;
    byId("pfResult").textContent=sample.tag+" · "+observation;
    byId("ionView").setAttribute("aria-label",title+" · "+sample.name+". "+observation+" "+leadPF.caption);
  }else if(id==="trigger"){
    const {inputs,match}=event;
    diagramState={inputs,match,event};
    if(!byId("triggerInputs").hidden){
      const result=byId("exampleResult");
      result.dataset.match=String(match);
      result.textContent=match?lang("이 조건 통과","Matches this condition"):lang("이 조건 불충족","Does not match this condition");
    }
  }else if(id==="dump"){
    const protection=reason.value==="protect";
    diagramState={protection};
    byId("dumpResult").textContent=protection?
      lang("장치 이상 등으로 빔 허가가 해제되면 보호 시스템이 덤프를 요청합니다.","Loss of the beam permit requests a protective dump."):
      lang("운전팀이 이번 빔 운전을 마치기 위해 덤프를 요청합니다.","Operators request a dump to end this fill.");
  }else if(mapPoint?.id){
    diagramState={station:mapPoint};
    byId("result").hidden=true;
  }else{
    refreshSetting();
    slider.setAttribute("aria-valuetext",byId("adjust").querySelector("output").textContent);
  }
  updateBrief();
  if(!byId("study").hidden&&!mapPoint?.id)leadStudy.update(id,diagramState);
  refreshEvent(id, id==="ip"?example():event);
  if(mapPoint?.id){
    byId("headline").textContent=mapPoint.name+" · "+mapPoint.title;
    byId("brief").textContent=mapPoint.note;
    byId("liveValue").textContent="LHC · "+mapPoint.name;
    byId("ionView").setAttribute("aria-label",mapPoint.title+". "+mapPoint.note);
  }
  if(flow)syncFlow(elapsed-sceneStart);
  if(lesson&&currentStep>=0)describeLab(currentStep);
  if(!lesson&&flow&&focusedStep>=0){
    const note=flow.notes[focusedStep];
    byId("brief").textContent=note;
    byId("ionView").setAttribute("aria-label",flow.labels[focusedStep]+" · "+note);
  }
  if(paused)schedule();
}
function refreshEvent(id,event){
  const record=byId("eventRecord");
  record.hidden=port!==0||stage<8||id==="dump";
  if(record.hidden){
    for(const b of steps){b.removeAttribute("data-gated");b.title=b.getAttribute("aria-label");}
    return;
  }
  const next=adjacent(1);
  const stop=cmsLab.stop(journey[next].id,event);
  const blocked=!!stop;
  byId("nextIon").disabled=blocked;
  for(const [i,item] of journey.entries()){
    const gated=cmsLab.stop(item.id,event);
    steps[i].toggleAttribute("data-gated",!!gated);
    steps[i].title=steps[i].getAttribute("aria-label")+(gated?" → "+journey[positionOf(gated)].name:"");
  }
  // P6 always remains reachable: accelerator operation is independent of selection.
  byId("beamLink").href=link(positionOf("dump"),detail);
  byId("beamLink").textContent=lang("P6 빔 덤프 ↗","P6 beam dump ↗");
  const status=blocked?({
    ip:lang("겹침 없음 · b/R < 2로 조절","No overlap · set b/R < 2"),
    l1:lang("L1 거절 · 판독 중단","L1 veto · no readout"),
    trigger:lang("이 경로에서 저장 안 함","Not stored on this path")
  })[stop]:stage>=positionOf("tracks")?lang("저장됨","Stored"):
    stage>=positionOf("daq")?"L1A":lang("가상 사건","Example");
  record.toggleAttribute("data-stop",blocked);
  record.querySelector("span").textContent="#42  ·  b/R "+event.b.toFixed(2)+"  ·  "+status;
  byId("nextStage").hidden=blocked;
}
function updateBrief(){
  const {id}=journey[stage];
  const summary=[
    lang("전자와 충돌한 납 원자에서 전자를 떼고, 29가 이온을 고릅니다.","Remove electrons and select lead ions with charge +29e."),
    lang("고주파 전기장의 방향과 이온의 도착 시각을 맞춥니다.","Time each gap crossing to the accelerating RF field."),
    lang("전자를 25개 더 떼어 LEIR에 보낼 54가 이온을 고릅니다.","Strip 25 more electrons and select Pb⁵⁴⁺ for LEIR."),
    lang("일곱 펄스를 냉각한 뒤 두 번치로 모읍니다.","Cool seven pulses and capture them in two bunches."),
    lang("고주파 전압을 바꿔 두 번치를 네 개로 나눕니다.","Vary the RF voltages to split two bunches into four."),
    lang("남은 전자 28개를 모두 떼어 납 핵만 남깁니다.","Strip the last 28 electrons to leave bare lead nuclei."),
    lang("두 번치 열의 도착 시각을 어긋나게 해 간격을 좁힙니다.","Interleave two trains to reduce the spacing."),
    lang("자기장을 높여 운동량이 커져도 궤도를 유지합니다.","Increase the bending field to hold the orbit as momentum rises."),
    lang("충돌 매개변수 b가 작을수록 두 납 핵이 더 많이 겹칩니다.","A smaller impact parameter b gives more nuclear overlap."),
  ];
  const triggerBrief=[lang("L1 승인 뒤 한 HLT 경로에서 HF와 ZDC 신호를 비교합니다.","Test HF and ZDC signals on one HLT path after L1 accept."),
      lang("L1이 지정한 영역을 HLT가 더 자세히 검사합니다.","The HLT examines regions selected by L1."),
      lang("HLT1으로 선별하고 보정 뒤 HLT2에서 다시 재구성합니다.","HLT1 selects events for calibrated reconstruction in HLT2."),
      lang("연속 신호를 시간 단위로 묶어 처리합니다.","Group continuous signals in time frames.")][port];
  const beamBrief=lang("빔은 P6에서 추출됩니다. 사건 처리와는 별개입니다.","Extraction at P6 is independent of event processing.");
  const reco=id==="reco";
  byId("pfResult").hidden=!reco||kalman||!!lesson;
  if(stage>=9)byId("result").hidden=true;
  byId("brief").textContent=cmsLab.lessons[id]?.intro||(id==="trigger"?triggerBrief:id==="dump"?beamBrief:summary[stage]||"");
  let value=stage<9?ions[stage].number:id==="trigger"?leadReadout[ports[port][0]].number:id==="dump"?"P6 · TDE":cmsLab.lessons[id]?.number||"";
  if(!mapPoint?.id){
    const {q,initial,perNucleon,delay}=diagramState;
    if(stage===0)byId("charge").textContent="²⁰⁸Pb → "+leadDiagrams.chargeName(q);
    if(stage===2||stage===5){
      byId("charge").textContent=leadDiagrams.chargeName(initial)+" → "+leadDiagrams.chargeName(q);
      value=(82-initial)+" e⁻ → "+(82-q)+" e⁻";
    }
    if(stage===6&&delay!==50)value="Δt = "+delay.toFixed(1)+" ns";
    if(stage===7)value=lang("목표 ","Target ")+"p/A = "+perNucleon.toFixed(3)+" TeV/c";
  }
  byId("liveValue").textContent=value;
  if(id==="trigger")byId("ionView").setAttribute("aria-label",leadReadout[ports[port][0]].caption);
  if(!reco)return;
  if(lesson){
    byId("diagramTitle").textContent=stepNumber(stage)+" · CMS · "+lesson.name;
    byId("headline").textContent=lesson.name+" · "+lang("재구성","Reconstruction");
    byId("brief").textContent=lang("조건을 바꿔 같은 단계의 결과를 비교하세요. 단계 버튼은 한 과정만 반복합니다.","Switch inputs to compare results. Select a step to loop it.");
    byId("liveValue").textContent=lang("모의 예시","Simulation");
    byId("summary").textContent=byId("legend").textContent;
    byId("caption").textContent=lesson.name+" · "+flow.labels.join(" → ");
    return;
  }
  const {sample:p}=diagramState;
  const title=kalman?lang("칼만 필터로 궤적 찾기","Kalman track finding"):p.tag+" · "+p.name+"  /  "+leadPF.layers[pfLayer][0];
  const note=kalman?lang("예측 오차와 측정 오차를 비교해 다음 히트의 가중치를 정합니다.","Prediction and measurement uncertainties set the hit weight."):
    [p.signals,leadPF.layers[1][1],p.link,p.estimate][pfLayer];
  byId("headline").textContent=title;
  const pulse=!kalman&&p.tag==="A"?lang(" · 최대 ADC "," · peak ADC ")+Math.max(...diagramState.event.adc):"";
  byId("brief").textContent=note+pulse;
  byId("liveValue").textContent=kalman?lang("1차원 예시 · 실측 아님","1D example · simulated"):p.tag+" / "+p.symbol;
  byId("summary").textContent=kalman?lang("세 히트에서 시작한 후보를 다음 층으로 전파합니다. 여기서는 위치 한 성분만 갱신합니다. 실제 CMS는 자기장과 물질 효과를 반영하고 여러 후보를 비교한 뒤 전체 궤적을 다시 맞춥니다.","Propagate a seed to the next layer. Only one position component is updated here. CMS accounts for the field and material, compares candidates and refits the track."):leadPF.intro;
  if(kalman){
    byId("ionView").setAttribute("aria-label",title+". "+note);
    byId("metric").textContent="K = P / (P + R)";
    byId("meaning").textContent=lang("P는 예측 위치의 분산, R은 측정 분산입니다. 수치와 선택 기준은 설명용입니다.","P is prediction variance and R is measurement variance. Values and cuts are illustrative.");
  }
}
function refreshSetting(){
  const v=Number(slider.value);
  diagramState=leadDiagrams.setting(ions[stage].id,v);
  if(controls[ions[stage].id]) controls[ions[stage].id][1]=v;
  const result=byId("result");
  const output=byId("adjust").querySelector("output");
  result.hidden=stage===3||stage===4||stage===7;
  if(stage===0){
    const {q}=diagramState;
    output.textContent="+"+q+" e";
    result.textContent=(82-q)+lang("개 전자가 남습니다. "," electrons remain. ")+(q===29?lang("Linac3 입사에 쓰는 상태입니다.","Selected for Linac3."):lang("비교용 전하 상태입니다. 후속 단계는 Pb²⁹⁺ 기준입니다.","For comparison. Later stages assume Pb²⁹⁺."));
    return;
  }
  if(stage===1){
    const {phase,gain}=diagramState;
    output.textContent=phase.toFixed(0)+"°";
    result.textContent=lang("한 틈의 에너지 이득","Single-gap energy gain")+" ΔK / (qV) = "+gain.toFixed(2)+lang(" · 틈마다 같은 위상을 가정한 비교입니다. 4.2 MeV/u는 설계값입니다."," · Equal phase at each gap is illustrative. 4.2 MeV/u is nominal.");
    return;
  }
  if(stage===2||stage===5){
    const {initial,final,q}=diagramState;
    output.textContent="+"+q+" e";
    result.textContent=lang("같은 운동량에서의 자기 강성 비 ","At fixed momentum, rigidity ratio ")+"Bρ₂ / Bρ₁ = "+(initial/q).toFixed(3)+(q!==final?lang(" · 비교용 전하 상태"," · comparison state"):"");
    return;
  }
  if(stage===6){
    const {delay}=diagramState;
    output.textContent=delay.toFixed(1)+" ns";
    result.textContent=delay===0?
      lang("두 열이 같은 시각에 겹쳐 50 ns 간격으로 포획되지 않습니다.","The two trains coincide instead of forming a 50 ns pattern."):
      lang("정렬 후 이웃 간격 ","Final neighbour gaps ")+delay.toFixed(1)+" / "+(100-delay).toFixed(1)+" ns"+(delay<50?lang(" · 불완전 정렬 예시"," · imperfect interleaving"):"");
    return;
  }
  if(stage===8){
    const {area}=diagramState;
    result.textContent=lang("균일한 두 원의 겹침 면적 ","Overlap of two uniform discs ")+area.toFixed(1)+"%"+lang(" · 대비색 점은 겹친 영역의 핵자입니다. 중심도나 실제 참여 핵자 수가 아닙니다."," · Contrasting dots lie in the overlap. This is neither centrality nor a participant count.");
  }
  output.textContent=stage===7?diagramState.proton.toFixed(3)+" TeV/c":stage===8?diagramState.b.toFixed(2):v+"%";
}
slider.oninput=updateValue;
byId("overview").onclick=()=>{
  leadMap.resetZoom();
  inspect.close();
  overview=!overview;
  focusMap();
};
for(const target of ["more","detailTab"]){
  byId(target).onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(target==="detailTab"&&detail)byId("details").scrollIntoView();
    else followDetails=true;
  };
}
byId("nextStage").onclick=()=>{
  if(stage<journey.length-1)byId("ionSteps").scrollIntoView();
};
function playback(){
  motion.pause(paused);
  freeze.textContent=paused?lang("재생","Play"):tr("일시정지");
}
function setLeadPaused(value){
  paused=value;
  previous=undefined;
  playback();
  schedule();
}
freeze.onclick=()=>filling?byId("slotPlay").click():setLeadPaused(!paused);
reduced.addEventListener("change",()=>{if(reduced.matches) paused=true;playback();schedule();});
window.addEventListener("hashchange",select);

// Local reconstruction and fit plots share the article's event and cameras.
const projectionPanel=byId("cmsProjections");
const projections=cmsDisplay.create(byId("cmsXY"),byId("cmsRZ"));
function drawProjections(id,state,t){
  const show=id==="tracks"||id==="vertex"||id==="analysis"||
    (id==="reco"&&!!(state.lesson||state.kalman));
  if(projectionPanel.hidden===show)projectionPanel.hidden=!show;
  if(show){
    const transverse=["analysis","jet","met"].includes(state.lesson?.key??id);
    projections.draw(state.kalman?"kalman":id,state,t,transverse?0:.5);
  }
}

// Use one clock per octant. Both beams reach the same IP at the same instant.
function bunchPosition(u,dir){
  const sector=frac(u/8)*8;
  const i=Math.floor(sector);
  const a=siteProgress(i+1), b=i===7?1:siteProgress(i+2);
  const f=sector-i;
  return atLoop(lhcRoute,mix(a,b,f),dir*3*([0,1,4,7].includes(i)&&f<.1?f*10:[0,1,4,7].includes((i+1)%8)&&f>.9?(1-f)*10:1));
}
function drawRepresentativeIons(c,t,state){
  const model=leadDiagrams;
  if(stage===6){
    // The small differential motion within each pair is the slip, not a
    // change of machine scale. The two orbits merge only at full offset.
    const {shift,merge}=model.spsState(t,state.delay);
    for(let j=0;j<4;j++)for(const b of [0,1]){
      const dt=(j+b*shift/100)*.074;
      const d=(2*b-1)*6*(1-(state.delay===50?merge:0));
      particle(c,...atLoop(spsRoute,t/2.1-dt,d),2.5,b?ink.amber:ink.cyan);
    }
    return;
  }
  if(stage===7&&!state.station){
    const {now,fieldFraction}=model.lhcState(t,state.proton);
    for(const [i,beam] of injectionSites.entries()){
      for(let j=0;j<4;j++){
        const age=model.injectionAge(now,i,j);
        if(age< -1.1){
          particle(c,...atLoop(spsRoute,beam.spsExit+(age+1.1)/2.1),2.4,beam.color);
        }else if(age<0){
          particle(c,...transferRoutes[i].at(1+age/1.1),2.5,beam.color);
        }else{
          const u=beam.progress+beam.direction*age*model.turnsPerSecond;
          particle(c,...atLoop(lhcRoute,u,beam.direction*3),2.7,beam.color);
        }
      }
    }
    if(now>4){
      c.save();
      c.globalAlpha*=fieldFraction*.55;
      drawRoute(c,lhcRoute,ink.field,2.5);
      c.restore();
    }
    return;
  }
  if(journey[stage].id==="dump"){
    const {age}=model.dumpState(t);
    const p6=siteProgress(6);
    for(const beam of injectionSites){
      const d=beam.direction;
      // Schematic tangent from P6; not a surveyed position for the dump block.
      const [x,y]=atLoop(lhcRoute,p6,3*d);
      const [ax,ay]=atLoop(lhcRoute,p6+d*.008,3*d);
      const a=Math.atan2(ay-y,ax-x)+d*.33;
      const end=[x+66*Math.cos(a),y+66*Math.sin(a)];
      traced(c,[[x,y],end],beam.color+"85",1.8);
      orbit(c,...end,6,6,beam.color);
      for(let j=0;j<model.dumpCount;j++){
        const dt=age(j);
        if(dt<0)particle(c,...atLoop(lhcRoute,p6+d*dt*model.turnsPerSecond,d*3),2.4,beam.color);
        else if(dt<1.65)particle(c,mix(x,end[0],dt/1.65),mix(y,end[1],dt/1.65),2.5,beam.color);
        else disc(c,...end,4,ink.amber);
      }
    }
    return;
  }
  if(stage<7&&!overview)return;
  for(const beam of injectionSites){
    for(const off of model.slots)for(let j=0;j<8;j+=2){
      const sector=j+beam.direction*(t/model.sectorTime-off);
      disc(c,...bunchPosition(sector,beam.direction),2.7,beam.color);
    }
  }
  if(stage<8&&!overview)return;
  for(const [,id] of ports){
    const {flash}=model.crossing(t,id);
    if(flash>0)orbit(c,...project(lhcSites[id-1].position),3+(1-flash)*10,3+(1-flash)*10,ink.white);
  }
}

function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render);}}
function render(now){
  if(!ink.cyan)refreshInk();
  scheduled=false;
  const dt=previous===undefined?0:Math.min((now-previous)/1000,.1);
  previous=now;
  if(!paused)elapsed+=dt;
  else previous=undefined;
  if(filling&&stage<ions.length){
    filling.advance(dt);
    filling.display(ports[port][1]);
  }
  const t=leadDiagrams.sceneTime(journey[stage].id,elapsed-sceneStart,paused);
  if(flow)syncFlow(t);
  if(eventStage())evidence.draw(journey[stage].id,diagramState,flow,ports[port][0]);
  else leadMap.draw(t,now);
  leadDiagrams.draw(journey[stage].id,t,diagramState,ports[port][1]);
  drawProjections(journey[stage].id,diagramState,t);
  if(!paused)schedule();
}
window.addEventListener("resize",()=>{markSelection(true);schedule();});
// Keep hit geometry in drawing units. Each frame supplies its own transform,
// including camera motion, high-DPI scale and letterboxing.
const inspect=(()=>{
  const card=byId("callout"), parts=byId("parts"), sources=byId("sources");
  const menu=byId("mainMenu"), explore=byId("explore"), info=byId("info");
  const canvases=[byId("ionView"),byId("ionMap")];
  const frames=new Map();
  let target, pinned=false, current;
  function begin(c){
    current={canvas:c.canvas,list:[],numbers:c.canvas===canvases[0]?new Map():null};
    frames.set(c.canvas,current);
  }
  function region(c,path,title,body,action,detector,anchor){
    const {numbers}=current;
    let number;
    if(numbers){
      if(!numbers.has(title))numbers.set(title,numbers.size+1);
      number=numbers.get(title);
      title=number+" · "+title;
    }
    current.list.push({path,title,body,action,detector,anchor,number,index:current.list.length,transform:c.getTransform(),canvas:c.canvas});
  }
  function box(c,x,y,w,h,...data){
    const path=new Path2D();
    path.rect(x,y,w,h);
    if(c.canvas===canvases[0]){
      // Clear the layer labels on top of the reconstruction diagrams.
      const edge=lesson&&h>100?h-12:y<15&&h>70?38:Math.min(13,h/2);
      data[4]=[x+w-10,y+edge];
    }
    region(c,path,...data);
  }
  function circle(c,x,y,r,...data){
    const path=new Path2D();
    path.arc(x,y,r,0,tau);
    if(c.canvas===canvases[0])data[4]=[x+Math.sign(x-220)*r*.76,y-r*.46];
    region(c,path,...data);
  }
  // Keep diagram explanations below the plate, independently of map photos.
  const markers=byId("partMarkers"), unpin=byId("unpin");
  const heading=byId("labStep"), note=byId("labNote");
  let selected=null,locked=false,defaultTitle="",defaultText="",layout="";
  function describe(title,body){
    defaultTitle=title;
    defaultText=body;
    if(!selected)writeNote(title,body);
  }
  function writeNote(title,body){
    if(heading.textContent!==title)heading.textContent=title;
    if(note.textContent!==body){note.textContent=body;note.scrollTop=0;}
  }
  function explain(item,hold=false){
    selected=item;
    locked=hold;
    unpin.hidden=!hold;
    for(const b of markers.children){
      b.setAttribute("aria-pressed",String(hold&&item?.title===b.getAttribute("aria-label")));
      b.toggleAttribute("data-active",item?.title===b.getAttribute("aria-label"));
    }
    writeNote(item?.title??defaultTitle,item?.body??defaultText);
  }
  function clearNote(){if(selected)explain(null);}
  function pin(item){
    if(locked&&item?.title===selected?.title)clearNote();
    else explain(item,true);
  }
  unpin.setAttribute("aria-label",lang("설명 고정 해제","Unpin explanation"));
  unpin.onclick=clearNote;
  function markParts(){
    const {canvas,list}=current;
    if(!lesson){
      const first=list[0];
      const step=flow&&currentStep>=0;
      describe(step?flow.labels[currentStep]:first?.title||"",step?flow.notes[currentStep]:first?.body||"");
    }
    // The cache key excludes motion: moving hits must not chase the cursor.
    const key=[canvas.width,canvas.height,stage,port,flowSteps.dataset.flow,...list.map(p=>p.title)].join("|");
    if(key===layout)return;
    layout=key;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const p=canvas.getBoundingClientRect(), bar=flowSteps.getBoundingClientRect();
    const seen=new Set(),taken=[];
    let count=0;
    for(const item of list){
      if(!item.anchor||seen.has(item.title))continue;
      seen.add(item.title);
      const xy=new DOMPoint(...item.anchor).matrixTransform(item.transform);
      const x=clamp(xy.x*width/canvas.width,13,width-13);
      const y=clamp(xy.y*height/canvas.height,13,height-13);
      // Prefer a nearby clear edge over covering substep controls.
      let point;
      for(const offset of [0,24,-24,48,-48,72,-72]){
        const yy=y+offset;
        if(yy<12||yy>height-12)continue;
        if(!flowSteps.hidden&&p.top+yy>bar.top-13&&p.top+yy<bar.bottom+13)continue;
        if(taken.every(([a,b])=>Math.hypot(x-a,yy-b)>=24)){point=[x,yy];break;}
      }
      if(!point)continue;
      taken.push(point);
      let b=markers.children[count++];
      if(!b){
        b=document.createElement("button");
        b.type="button";
        b.setAttribute("aria-controls","labNote");
        markers.append(b);
      }
      b.textContent=String(item.number);
      b.style.left=point[0]+"px";b.style.top=point[1]+"px";
      b.setAttribute("aria-label",item.title);
      b.setAttribute("aria-pressed",String(locked&&selected?.title===item.title));
      b.toggleAttribute("data-active",selected?.title===item.title);
      b.onpointerenter=e=>{if(!locked&&e.pointerType!=="touch")explain(item);};
      b.onfocus=()=>{if(!locked&&b.matches(":focus-visible"))explain(item);};
      b.onblur=b.onpointerleave=()=>{if(!locked)clearNote();};
      b.onclick=()=>pin(item);
    }
    while(markers.children.length>count)markers.lastElementChild.remove();
  }
  function finish(c){
    if(c.canvas===canvases[0]){markParts();return;}
    const item=target&&target.canvas===c.canvas&&current.list[target.index];
    if(!item)return;
    c.save();
    c.setTransform(item.transform);
    c.lineWidth=2*c.canvas.width/c.canvas.clientWidth/Math.hypot(item.transform.a,item.transform.b);
    c.strokeStyle=ink.cyan;
    c.stroke(item.path);
    c.restore();
  }
  function find(e){
    const el=e.currentTarget, r=el.getBoundingClientRect(), c=el.getContext("2d");
    const x=(e.clientX-r.left)*el.width/r.width, y=(e.clientY-r.top)*el.height/r.height;
    c.save();
    const hit=frames.get(el)?.list.findLast(part=>{
      c.setTransform(part.transform);
      return c.isPointInPath(part.path,x,y,"evenodd");
    });
    c.restore();
    return hit;
  }
  function place(el,x,y){
    const w=el.offsetWidth,h=el.offsetHeight;
    const map=el===card&&target?.detector?canvases[1].getBoundingClientRect():null;
    // Keep detector photographs on the map side of the split view.
    const maxX=innerWidth-w-12,maxY=innerHeight-h-12;
    const minX=map?clamp(map.left+4,12,maxX):12;
    const minY=map?clamp(map.top+4,12,maxY):12;
    const endX=map?clamp(map.right-w-4,minX,maxX):maxX;
    const endY=map?clamp(map.bottom-h-4,minY,maxY):maxY;
    const right=x+22<=endX,left=x-w-22>=minX;
    const gap=map?28:16;
    const below=y+gap<=endY;
    const side=(right||left)&&!(target?.detector==="CMS"&&below);
    const px=side?(right?x+22:x-w-22):x-w/2;
    const py=side?y-40:below?y+gap:y-h-gap;
    el.style.left=clamp(px,minX,endX)+"px";
    el.style.top=clamp(py,minY,endY)+"px";
    motion.enter(el);
  }
  function dismiss(){
    target=null;
    pinned=false;
    card.hidden=true;
    schedule();
  }
  function close(){
    clearNote();
    dismiss();
    parts.hidden=sources.hidden=true;
    menu.classList.remove("open");
    for(const el of [explore,info,byId("menu")])el.setAttribute("aria-expanded","false");
  }
  function show(item,x,y,lock){
    if(item?.canvas===canvases[0]){explain(item,lock);return;}
    if(!item){dismiss();return;}
    if(target?.canvas===item.canvas&&target?.index===item.index&&pinned===lock)return;
    // A label and its concentric marker share a single preview.
    const samePhoto=item.detector&&item.detector===target?.detector;
    target=item;
    if(samePhoto){schedule();return;}
    const caption=sitePhotos.preview(item.detector);
    pinned=lock;
    card.hidden=false;
    card.toggleAttribute("data-pin",lock);
    card.querySelector("strong").textContent=item.title;
    card.querySelector("p").textContent=caption||item.body;
    card.querySelector("small").textContent=lock?lang("고정됨 · 바깥을 누르거나 Esc로 닫기","Pinned · Click outside or Esc to close"):
      item.action?item.canvas===canvases[0]?lang("눌러서 이 단계 반복","Click to replay this step"):lang("누르면 위치 확대 · 원리 보기","Zoom in and show the animation"):lang("클릭해 고정 · Esc로 닫기","Click to pin · Esc to dismiss");
    place(card,x,y);
    schedule();
  }
  for(const el of canvases){
    el.onpointermove=e=>{
      if(e.pointerType==="touch"||pinned||!parts.hidden||!sources.hidden||menu.classList.contains("open"))return;
      const hit=find(e);
      el.style.cursor=hit?"pointer":"default";
      if(el===canvases[0]){
        if(!locked&&hit?.title!==selected?.title)explain(hit);
        return;
      }
      if(hit)show(hit,e.clientX,e.clientY,false);
      else if(target)dismiss();
    };
    el.onpointerleave=()=>{
      if(el===canvases[0]){if(!locked)clearNote();}
      else if(!pinned&&target)dismiss();
    };
    el.onclick=e=>{
      const hit=find(e);
      if(el===canvases[0]&&hit&&!hit.action){pin(hit);return;}
      close();
      if(hit?.action){
        hit.action(e);
        if(el===canvases[0])explain(hit,true);
      }
      else if(hit)show(hit,e.clientX,e.clientY,true);
    };
  }
  // Reuse the same hit data for keyboard navigation below the map.
  buttons.forEach((button,p)=>{
    const preview=()=>{
      if(eventStage()||pinned||!parts.hidden||!sources.hidden||menu.classList.contains("open"))return;
      const hit=frames.get(canvases[1])?.list.find(item=>item.detector===ports[p][0]);
      if(!hit)return;
      const r=button.getBoundingClientRect();
      show(hit,r.left+r.width/2,r.top,false);
    };
    const leave=()=>{if(target?.detector===ports[p][0])dismiss();};
    button.onpointerenter=e=>{if(e.pointerType!=="touch")preview();};
    button.onfocus=()=>{if(button.matches(":focus-visible"))preview();};
    button.onpointerleave=button.onblur=leave;
  });
  const closeText=lang("닫기","Close");
  for(const b of [byId("closeInfo"),card.querySelector("button")]){
    b.setAttribute("aria-label",closeText);
    b.onclick=close;
  }

  explore.textContent=lang("요소별 해설","Components");
  explore.onclick=()=>{
    const open=parts.hidden;
    close();
    if(!open)return;
    parts.replaceChildren();
    const seen=new Set();
    for(const item of frames.get(canvases[0])?.list||[]){
      if(seen.has(item.title))continue;
      seen.add(item.title);
      const b=document.createElement("button");
      b.textContent=item.title;
      b.onclick=()=>{
        const box=canvases[0].getBoundingClientRect();
        close();
        explore.focus({preventScroll:true});
        show(item,box.right-10,box.top+box.height/2,true);
      };
      parts.append(b);
    }
    parts.hidden=false;
    explore.setAttribute("aria-expanded","true");
    parts.firstChild?.focus({preventScroll:true});
  };
  canvases[0].onkeydown=e=>{if(e.key==="Enter")explore.click();};
  info.title=lang("도해의 가정과 참고문헌","Diagram assumptions and references");
  info.setAttribute("aria-label",info.title);
  info.onclick=()=>{
    const open=sources.hidden;
    close();
    if(!open)return;
    const r=info.getBoundingClientRect();
    sources.hidden=false;
    sources.scrollTop=0;
    info.setAttribute("aria-expanded","true");
    place(sources,r.left,r.top);
    byId("closeInfo").focus({preventScroll:true});
  };
  byId("menu").onclick=()=>{
    const open=!menu.classList.contains("open");
    close();
    menu.classList.toggle("open",open);
    byId("menu").setAttribute("aria-expanded",String(open));
  };
  document.addEventListener("click",e=>{
    if(!e.target.closest("#partMarkers,#labPanel,#info,#sources,#callout,#explore,#parts,#menu,#ionView,#ionMap"))close();
  },true);
  document.addEventListener("keydown",e=>{
    if(e.key!=="Escape")return;
    if(!sources.hidden)info.focus({preventScroll:true});
    if(!parts.hidden)explore.focus({preventScroll:true});
    close();
  });
  window.addEventListener("resize",close);
  window.addEventListener("scroll",()=>{if(target&&!pinned)dismiss();});
  return {begin,box,circle,region,finish,close,describe};
})();

for(const [id,d] of [["zoomIn",1],["zoomOut",-1]]){
  const b=byId(id);
  b.setAttribute("aria-label",d>0?lang("지도 확대","Zoom in"):lang("지도 축소","Zoom out"));
  b.onclick=()=>{leadMap.zoomBy(d);schedule();};
}
for(const event of ["palettechange","load"])window.addEventListener(event,()=>{markSelection(true);schedule();});
document.fonts.ready.then(schedule);
select();
playback();
schedule();
