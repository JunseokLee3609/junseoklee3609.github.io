"use strict";

// Synthetic teaching data. No mapping b -> centrality or b -> trigger efficiency.
// Stable source indices keep the same soft hits when the overlap is varied.
const cmsLab=(()=>{
  const L=lang, run=["CMS · Run 3","https://arxiv.org/abs/2309.05466"];
  const tracking=["CMS · Tracking","https://arxiv.org/abs/1405.6569"];
  const pf=["CMS · Particle Flow","https://arxiv.org/abs/1706.04965"];
  const hi=["CMS · PbPb","https://arxiv.org/pdf/2604.27091"];
  function lesson(id,name,title,intro,number,key,parts,refs=[run]){
    const topics=parts.map(p=>p[0]), notes=parts.map(p=>p[1]);
    return {id,name,title,intro,number,key,caption:key,topics,notes,refs,beam:"IP5",
      flow:{period:parts.length*3,labels:topics,notes}};
  }
  const response=lesson("response",L("검출기 응답","Response"),
    L("입자가 통과한 층에 신호가 남습니다","Read the traces left in each layer"),
    L("IP5에서 나온 전자 A, 광자 B와 뮤온 E를 따라가세요. 검출기는 입자 이름 대신 이온화 전하와 빛 등을 측정합니다.","Follow electron A, photon B and muon E from IP5. The detector measures charge and light rather than particle names."),
    "3.8 T",L("빔을 향해 본 CMS 단면입니다. 곡률과 크기는 강조했고 배경 점의 수만 핵의 겹침에 따라 바뀝니다.","Transverse CMS sketch. Curvature and scale are exaggerated. Only the soft background density is driven by overlap."),
    [[L("실리콘","Silicon"),L("하전 입자가 실리콘에서 전자와 정공을 만듭니다. 전기장이 전하를 모읍니다. 솔레노이드 안에서는 전하 부호에 따라 반대로 휘며 높은 횡운동량일수록 덜 휩니다.","Ionisation creates electron–hole pairs. An electric field collects charge. Opposite charges bend in opposite directions in the solenoid; higher transverse momentum means less curvature.")],
    ["ECAL",L("전자 A와 광자 B는 납텅스텐산염 결정에서 전자기 샤워를 일으킵니다. 섬광의 크기가 에너지와 관련됩니다. B는 변환되지 않은 예입니다.","Electron A and photon B initiate electromagnetic showers in lead tungstate crystals. Scintillation light traces deposited energy. B is unconverted here.")],
    ["HCAL",L("강입자는 핵과 상호작용해 넓은 샤워를 만듭니다. 황동과 섬광체를 번갈아 놓은 배럴에서는 샤워 에너지의 일부를 표본화합니다.","Hadrons produce broad showers in nuclear interactions. Alternating brass and scintillator in the barrel sample part of the shower energy.")],
    [L("뮤온","Muon"),L("뮤온 E는 열량계에 비교적 적은 에너지를 남기고 코일 밖의 뮤온 검출기에 도달할 수 있습니다. 실제 철 요크의 귀환 자기장은 그림에서 생략했습니다.","Muon E loses relatively little energy in the calorimeters and can reach the muon stations outside the coil. The return field in the iron yoke is omitted.")]], [run,pf]);
  const digi=lesson("digi",L("디지털화","Digitisation"),
    L("펄스를 일정한 시각에 읽습니다","Sample a shaped pulse"),
    L("전자 A의 ECAL 채널 하나를 확대한 예입니다. 점선은 입자가 없어도 생기는 바닥값입니다. 펄스 크기를 바꿔 디지털 값의 변화를 보세요.","One ECAL channel for electron A. The dashed line is the pedestal. Vary the pulse height and compare the digitised samples."),
    "ADC",L("임의 단위의 단일 이득 모형입니다. 실제 CMS의 이득 전환, 잡음, 펄스 적합과 검출기별 전자회로는 재현하지 않습니다.","Single-gain example in arbitrary units. The real electronics depend on the detector and include noise, gain handling and pulse reconstruction."),
    [[L("펄스","Pulse"),L("광검출기가 섬광을 전기 신호로 바꾸고 전자회로가 증폭하고 모양을 다듬습니다. 이 예는 ECAL 배럴용이며 실리콘 픽셀 신호와는 다릅니다.","A photosensor converts scintillation light to a signal. Electronics amplify and shape it. This barrel ECAL illustration does not describe pixel electronics.")],
    [L("표본화","Sample"),L("기준 클록에 맞춰 전압을 읽습니다. 눈금은 25 ns 간격의 예로, 매 눈금에 이온 번치가 있다는 뜻은 아닙니다.","Read voltage at clock ticks. A 25 ns sample interval does not mean every crossing contains ion bunches.")],
    ["ADC",L("각 시각의 진폭을 정수 코드로 양자화합니다. 아래 칸은 바닥값 8을 포함한 가상 ADC 값이며 에너지 단위가 아닙니다.","Quantise each amplitude to an integer. The example codes include a pedestal of 8 and are not energies.")],
    [L("버퍼","Buffer"),L("빠른 트리거 정보와 병렬로 원시 표본을 잠시 보관합니다. L1이 승인한 교차의 데이터만 판독합니다. 오프라인에서는 RAW를 풀어 Digi를 얻습니다.","Samples wait in a pipeline in parallel with fast trigger processing. Only accepted crossings are read out. Offline, RAW unpacking recovers digis.")]], [run,["CMS · ECAL","https://arxiv.org/abs/2006.14359"]]);
  const l1=lesson("l1",L("L1 판정","L1 trigger"),
    L("버퍼가 비워지기 전에 판단합니다","Decide before the buffer is overwritten"),
    L("빠른 경로에서 요약한 정보로 하드웨어가 결정합니다. 승인 스위치로 두 결과를 비교하세요. 실제 메뉴를 판정하는 모의실험은 아닙니다.","Hardware decides from fast summaries. Toggle the supplied L1 decision to compare outcomes. This is not an emulation of the actual trigger menu."),
    "L1A",L("L1 결정은 외부 입력입니다. 뒤의 HF·ZDC 조건은 논문에 보고된 경로 조건이며 개별 펌웨어 비트와 대응시키지 않습니다.","L1 is an input. The later HF and ZDC condition describes a published path, not a mapping to individual firmware bits."),
    [["TP",L("열량계 트리거 타워의 에너지와 뮤온 검출기의 국소 선분 같은 빠른 정보가 트리거 프리미티브입니다. 병렬 경로는 같은 교차에 맞춰집니다.","Fast summaries include trigger-tower energy and local muon segments. The parallel paths are aligned to a bunch crossing.")],
    [L("후보","Objects"),L("전용 회로가 에너지와 방향 등으로 전자기 후보, 제트, 뮤온과 에너지 합을 구성합니다. 오프라인 입자 후보와는 해상도가 다릅니다.","Dedicated logic builds electromagnetic objects, jets, muons and energy sums at coarser resolution than offline candidates.")],
    ["μGT",L("Global Trigger는 물리 조건의 조합을 평가합니다. 프리스케일은 조건을 통과한 사건 중 일부만 받습니다. 판독이 바쁠 때는 승인 발행이 제한될 수 있습니다.","The Global Trigger evaluates combinations of conditions. Prescales sample passing events. Busy readout can inhibit accepts, producing deadtime.")],
    ["L1A",L("판정 지연 동안 순환 버퍼가 각 교차의 데이터를 유지합니다. 승인 신호가 해당 교차를 지정하면 판독하고, 없으면 결국 덮어씁니다.","A circular pipeline holds crossing data during the decision latency. An accept selects a crossing for readout. Otherwise the data are eventually overwritten.")]]);
  const daq=lesson("daq",L("사건 조립","Event building"),
    L("같은 사건의 조각만 모읍니다","Assemble fragments from one event"),
    L("L1 승인 뒤 판독한 검출기별 조각을 한곳으로 보냅니다. 도착하는 순서가 달라도 사건 번호가 같아야 합니다.","Detector fragments travel independently after L1 accept. They can arrive out of order but must share the event identifier."),
    "FED → HLT",L("예시 식별자 42는 사건 번호입니다. 반복되는 번치 교차 번호만으로 사건을 구별할 수 없습니다.","42 is an illustrative event identifier. A repeating bunch crossing ID alone is not unique."),
    [["FED",L("Front-End Driver가 전자회로의 데이터를 받아 형식화합니다. 헤더와 꼬리말에 식별 및 무결성 검사 정보가 들어갑니다.","Front-End Drivers format detector data. Headers and trailers carry identification and integrity information.")],
    [L("전송","Transfer"),L("판독 장치가 여러 조각을 묶어 조립 네트워크로 전송합니다. ECAL 행의 숫자는 앞서 표본화한 펄스의 최대 코드입니다.","Readout units group fragments for the builder network. The ECAL number denotes the peak code from the earlier pulse.")],
    [L("조립","Build"),L("Builder는 한 사건에 속한 조각을 모읍니다. 다른 번호의 조각은 섞지 않습니다. 화면에는 일부 검출기만 표시합니다.","The builder collects fragments belonging to the same event, never mixing IDs. Only a subset of subdetectors is drawn.")],
    ["RAW",L("조립된 원시 데이터는 HLT로 넘어갑니다. 이때는 아직 장기 저장이 결정되지 않았습니다. 사건 조립은 입자 재구성과 다른 작업입니다.","The assembled raw data go to the HLT. Persistent storage is not decided yet. Event building does not reconstruct particles.")]]);

  const tracks=lesson("tracks",L("궤적 재구성","Offline tracks"),
    L("히트에서 궤적 후보를 찾습니다","Build track candidates from hits"),
    L("저장된 RAW에서 실리콘 데이터를 풀고 이웃한 채널을 묶습니다. 하전 강입자 C의 후보가 바깥층으로 뻗어 나가는 과정을 보세요.","Unpack silicon data from stored RAW and cluster adjacent channels. Follow a candidate for charged hadron C through successive layers."),
    "CKF",L("원은 히트, 점선은 경쟁 후보입니다. 전체 적합 대신 한 좌표의 잔차로 가지를 비교합니다. 17단계에서 칼만 계산을 펼칠 수 있습니다.","Circles mark hits and dashed lines mark alternatives. One-coordinate residuals illustrate branching, not a full fit. Explore the Kalman calculation in step 17."),
    [["RecHit",L("RAW를 Digi로 풀고 보정한 픽셀이나 스트립 신호에서 클러스터를 만듭니다. 센서 형상과 정렬 상수를 사용해 위치와 불확실성을 추정합니다.","Unpack RAW into digis. Cluster calibrated pixel or strip signals and use sensor geometry and alignment to estimate positions and uncertainties.")],
    [L("시드","Seed"),L("초기 히트 조합으로 위치와 운동량을 추정합니다. 실제 반복 추적에서는 시드 조건을 바꿔 이전 반복이 놓친 궤적을 찾습니다.","Initial hit combinations give a seed position and momentum. Iterations with different seed requirements recover tracks missed on earlier passes.")],
    ["CKF",L("조합 칼만 필터는 자기장과 물질을 거쳐 상태와 공분산을 전파합니다. 허용 범위에 히트가 여러 개면 후보를 나눕니다. 이 예의 점수는 r²/(P+R)입니다.","The combinatorial Kalman filter propagates state and covariance through field and material. Several compatible hits can branch a candidate. This sketch scores r²/(P+R).")],
    [L("재적합","Refit"),L("히트 수와 적합도, 공유 히트 등을 고려해 중복을 줄이고 궤적을 다시 맞춥니다. 고밀도 PbPb에서는 서로 다른 입자의 히트가 섞이기 쉽습니다.","Use hit count, fit quality and shared hits to reduce duplicates and refit trajectories. Crowded PbPb events make false combinations more likely.")]], [tracking,pf]);
  const vertex=lesson("vertex",L("충돌 꼭짓점","Vertex"),
    L("여러 궤적에서 공통 기원을 찾습니다","Locate a common origin"),
    L("빔 축에 가까운 지점까지 궤적을 되짚습니다. C의 궤적과 다른 두 궤적이 가리키는 z 위치를 비교합니다.","Extrapolate tracks towards the beam axis. Compare the z measurements from C and two other tracks."),
    "z · mm",L("세 궤적의 z를 1/σ²로 가중한 1차원 예시입니다. 실제 CMS의 3차원 적응형 꼭짓점 적합과 다릅니다.","One-dimensional inverse-variance mean of three z estimates. This is not the CMS adaptive 3D vertex fit."),
    [[L("외삽","Project"),L("빔 스폿은 여러 충돌의 분포입니다. 이 사건의 꼭짓점과 같다고 가정하지 않고, 각 궤적이 빔 선에 접근하는 곳을 찾습니다.","The beam spot describes many collisions. It need not equal this event’s vertex. Find where each track approaches the beam line.")],
    [L("그룹","Group"),L("위치와 오차가 서로 양립하는 궤적을 모읍니다. 멀리 떨어진 점 하나는 이 예의 입력에서 제외했습니다. 그것만으로 다른 충돌임을 알 수 없습니다.","Group compatible tracks using positions and uncertainties. A distant point is excluded by construction; it alone does not imply a separate collision.")],
    [L("적합","Fit"),L("오차가 작은 값에 더 큰 가중치를 주어 z를 구합니다. 실제로는 어긋나는 궤적의 가중치를 적합 과정에서 줄일 수 있습니다.","More precise estimates carry higher weight. In a real adaptive fit, inconsistent tracks can be downweighted.")],
    [L("연결","Associate"),L("꼭짓점과의 거리와 오차를 이용해 궤적의 연관성을 검토합니다. 장수명 입자의 붕괴에서 나온 궤적은 주 꼭짓점에서 벗어날 수 있습니다.","Distances and uncertainties help associate tracks to vertices. A decay of a long-lived particle can produce displaced tracks.")]], [tracking,hi]);
  const analysis=lesson("analysis",L("중이온 분석","Heavy ions"),
    L("제트와 주변 배경을 구분합니다","Separate a jet from its background"),
    L("앞서 본 하전 강입자 C 근처의 입자를 묶습니다. 배경 밀도 ρ를 바꾸고 같은 제트의 보정 전후 횡운동량을 비교하세요.","Cluster particles near charged hadron C. Adjust the assumed background density ρ and compare the same jet before and after correction."),
    "R = 0.4",L("가상 입자의 y–φ 평면입니다. 면적은 πR²로 근사합니다. 실제 PbPb 배경의 요동·방향 의존성과 CMS 분석별 보정은 생략합니다.","Synthetic rapidity–azimuth plane. Area is approximated by πR². PbPb background fluctuations, anisotropy and analysis-specific corrections are omitted."),
    [[L("중심도","Activity"),L("CMS는 보정된 HF 횡에너지 합 분포에서 큰 쪽부터 단면적 백분위를 정합니다. 0–5%가 가장 중심인 구간입니다. 두 HF 트리거 비트나 b/R만으로 이 사건의 중심도를 알 수 없습니다.","CMS orders the calibrated HF transverse-energy distribution from high to low in cross-section percentiles. 0–5% is most central. Neither two trigger bits nor b/R determine this event’s centrality.")],
    ["anti-kₜ",L("두 입자의 거리 dij = min(1/pTi², 1/pTj²) ΔR²/R²와 빔 거리 diB = 1/pTi²를 비교합니다. 가장 작은 값에 따라 사중운동량을 더하거나 제트를 확정합니다.","Compare dij = min(1/pTi², 1/pTj²) ΔR²/R² with diB = 1/pTi². The smallest distance determines whether to add four-momenta or declare a jet.")],
    ["ρ × A",L("이 예는 직접 정한 단위 면적당 배경 횡운동량에 제트 면적을 곱해 뺍니다. 실제 분석에서는 사건별 배경 추정과 검출기 응답 보정이 필요합니다.","Here a supplied transverse-momentum density times area is subtracted. Real analyses estimate event backgrounds and correct detector response.")],
    [L("해석","Quenching"),L("제트 소광은 뜨거운 매질과 상호작용한 파톤의 에너지 재분배와 관련됩니다. 배경을 뺀 차이가 에너지 손실은 아닙니다. 중심도별 PbPb 분포를 pp 기준 등과 비교해야 합니다.","Jet quenching redistributes energy as partons interact with the medium. The background correction is not energy loss. Compare PbPb distributions by centrality with a reference such as pp.")]],
    [hi,["anti-kₜ","https://arxiv.org/abs/0802.1189"],["ρA","https://arxiv.org/abs/0707.1378"],["CMS · Dijet","https://arxiv.org/abs/2101.04720"]]);
  const lessons={response,digi,l1,daq,tracks,vertex,analysis};
  const path=[response,digi,l1,daq,{id:"trigger",name:"HLT"},tracks,vertex,{id:"reco",name:"Particle Flow"},analysis];
  const layout={A:[-1.10,-.0046],B:[.04,0],C:[1.22,.0042],D:[2.38,0],E:[3.62,-.0014]};
  // Inclusive anti-kt with E-scheme recombination for the small example patch.
  function cluster(points,R){
    const vector=(x,y,z,e,ids)=>({x,y,z,e,ids,pt:Math.hypot(x,y),phi:Math.atan2(y,x),rap:.5*Math.log((e+z)/(e-z))});
    const queue=points.map(({pt,phi,rap},i)=>vector(pt*Math.cos(phi),pt*Math.sin(phi),pt*Math.sinh(rap),pt*Math.cosh(rap),[i]));
    const jets=[];
    while(queue.length){
      let best=Infinity,first,other;
      queue.forEach((a,i)=>{
        if(1/a.pt**2<best){best=1/a.pt**2;first=i;other=-1;}
        for(let j=i+1;j<queue.length;j++){
          const b=queue[j],dphi=a.phi-b.phi;
          const r2=(a.rap-b.rap)**2+Math.atan2(Math.sin(dphi),Math.cos(dphi))**2;
          const distance=r2/(R*Math.max(a.pt,b.pt))**2;
          if(distance<best){best=distance;first=i;other=j;}
        }
      });
      const a=queue[first];
      if(other<0)jets.push(queue.splice(first,1)[0]);
      else{
        const [b]=queue.splice(other,1);
        queue[first]=vector(a.x+b.x,a.y+b.y,a.z+b.z,a.e+b.e,a.ids.concat(b.ids));
      }
    }
    return jets;
  }
  const pulse=x=>x<=0?0:(x/3)**3*Math.exp(3-x);
  function model({b,area},amplitude,rho,accept,inputs){
    const count=Math.round(area*.4);
    const adc=Array.from({length:10},(_,i)=>Math.round(8+amplitude*pulse(i-1)));
    const measurements=[[.6,.4],[1.1,.25],[1.6,.5]];
    const z=measurements.reduce((s,[x,u])=>s+x/u**2,0)/measurements.reduce((s,[,u])=>s+1/u**2,0);
    const phi=layout.C[0],R=.4;
    const points=[{rap:0,phi,pt:63},{rap:.13,phi:phi-.16,pt:19},{rap:-.25,phi:phi+.08,pt:11}];
    for(let i=0;i<count;i++){
      points.push({rap:.86*Math.sin(i*7.33+.7),phi:phi+.69*Math.cos(i*3.42),pt:.9+i%3});
    }
    const jet=cluster(points,R).find(j=>j.ids.includes(0));
    const match=inputs.every(Boolean);
    return {b,area,adc,count,z,measurements,points,jet,R,rho,phi,amplitude,accept,inputs,match,
      recorded:accept&&match, corrected:jet.pt-rho*Math.PI*R*R};
  }
  function stop(id,event){
    const index=path.findIndex(s=>s.id===id);
    if(index<0)return "";
    if(!event.area)return "ip";
    if(index>path.indexOf(l1)&&!event.accept)return "l1";
    if(index>path.findIndex(s=>s.id==="trigger")&&!event.recorded)return "trigger";
    return "";
  }
  return {lessons,path,layout,model,pulse,cluster,stop};
})();
