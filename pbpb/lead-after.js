"use strict";

// Alternative views at the collision point, not successive accelerator stages.
// The only selection evaluated here is the published CMS example below.
const leadReadout={
  CMS:{
    id:"trigger", name:"CMS · DAQ", beam:"Run 3",
    title:lang("HLT에서 기록할 사건을 고릅니다","Select events for storage"),
    intro:lang("조립된 사건에서 HLT가 필요한 물리량을 빠르게 재구성하고 경로별 조건을 검사합니다. 아래 세 입력은 충돌 기하와 독립적으로 설정합니다.",
      "The HLT reconstructs the quantities a path needs and applies its filters. Set the three signals independently of the collision geometry."),
    number:"HF− ∧ HF+ ∧ ZDC",
    key:lang("2023년 PbPb 데이터로 톱 쿼크를 연구한 분석의 최소 편향 트리거 예시입니다. 양쪽 전방 열량계(HF)에 동시 신호가 있고, 어느 한쪽 영도 열량계(ZDC)에서 중성자가 하나 이상 검출돼야 합니다.",
      "A minimum-bias trigger in a top quark study using 2023 PbPb data requires coincident signals in both forward calorimeters (HF) and at least one neutron in either zero-degree calorimeter (ZDC). Events that fail this condition may pass a different trigger path."),
    caption:lang("L1 승인 후 소프트웨어 트리거(HLT)의 한 경로만 보여줍니다. 체크한 HF 신호는 동시에 들어온 것으로 봅니다. 이 조건을 놓쳐도 다른 경로로 기록될 수 있습니다.",
      "One high-level trigger (HLT) path after L1 acceptance. Checked HF signals are assumed coincident. Another path may still select the event if this condition fails."),
    topics:["L1",lang("사건 조립","Event building"),"HLT",lang("경로와 필터","Paths and filters")],
    notes:[
      lang("열량계는 입자가 남긴 에너지를, 뮤온 검출기는 통과한 입자의 흔적을 전기 신호로 바꿉니다. 전체 신호를 다 읽기 전에 일부 정보로 빠르게 선별합니다.",
        "Calorimeters register deposited energy; muon detectors register particle crossings. A fast decision uses a subset of the resulting signals before full readout."),
      lang("같은 교차에서 읽어낸 여러 조각을 묶습니다. 이렇게 조립한 한 사건에 실제 핵 충돌이 꼭 한 번만 들어 있는 것은 아닙니다.",
        "Fragments from the accepted crossing are combined. A single assembled event need not contain exactly one nuclear interaction."),
      lang("HLT는 조립된 데이터에서 물리량을 재구성합니다. 예시 논문의 다른 경로는 HLT에서 횡운동량이 7 GeV를 넘는 뮤온을 요구합니다. 저장 후 분석 조건은 별도입니다.",
        "The HLT reconstructs physics objects. A different path in this study requires a muon with transverse momentum above 7 GeV at the HLT. Offline analysis cuts are separate."),
      lang("경로는 모듈의 순서입니다. 필터가 실패하면 그 경로의 나머지 계산을 건너뛸 수 있습니다. 같은 모듈을 쓰는 다른 경로는 결과를 재사용할 수 있습니다. 여기서는 최소 편향 경로 하나만 기록에 사용합니다.",
        "A path orders modules. A failed filter can skip subsequent work on that path. Other paths may reuse shared results. Only the minimum-bias example drives storage here.")
    ],
    refs:[["CMS · PbPb §4","https://arxiv.org/pdf/2604.27091"],["CMS · Run 3 §§9–11","https://arxiv.org/pdf/2309.05466"]]
  },
  ATLAS:{
    id:"trigger", name:"ATLAS · TDAQ", beam:"L1 / HLT",
    title:lang("빠른 신호로 먼저 찾는 관심 영역","Locating regions of interest"),
    intro:lang("열량계와 뮤온 계통의 빠른 신호로 L1이 후보를 찾습니다. 승인된 교차의 데이터를 읽은 뒤, 소프트웨어 트리거(HLT)가 더 정밀한 정보로 판단합니다.",
      "L1 uses fast calorimeter and muon signals to find candidates. Data from accepted crossings are read out for a more precise software decision by the high-level trigger (HLT)."),
    number:"RoI · HLT",
    key:lang("예를 들어 뮤온 후보가 나온 방향을 관심 영역(RoI)으로 지정하면 HLT가 그 주변부터 자세히 살펴볼 수 있습니다.",
      "A muon candidate can define a region of interest (RoI), giving the HLT a place to start a more detailed search."),
    caption:lang("격자는 검출기 방향을 펼친 개념도입니다. 테두리는 후보 영역을, 아래는 저장까지 간 한 경로를 보여줍니다. PbPb 전용 선택 조건이 아닙니다.",
      "The grid represents detector directions. The outline marks a candidate region. This accepted path illustrates the general system, not a PbPb selection."),
    topics:["L1","RoI","HLT"],
    notes:[
      lang("L1은 전체 검출기의 정밀한 재구성을 기다리지 않고 제한된 정보로 승인 여부를 정합니다. 승인을 받은 교차의 데이터를 읽어 소프트웨어 단계로 보냅니다.",
        "L1 decides on a subset of the detector information without waiting for detailed reconstruction. An accept initiates readout for software processing."),
      lang("관심 영역은 후보의 위치 정보입니다. 이 영역 바깥의 신호를 모두 버린다는 뜻은 아닙니다.",
        "A region of interest tells later processing where to look first. It does not imply that data outside it are discarded."),
      lang("소프트웨어가 후보를 다시 검사하고, 트리거 조건을 통과한 사건을 기록합니다. 적용 조건은 관측 대상에 따라 다릅니다.",
        "Software checks candidates and events passing the trigger are recorded. Selections depend on the physics signature.")
    ],
    refs:[["ATLAS · Trigger & DAQ","https://atlas.cern/Discover/Detector/Trigger-DAQ"]]
  },
  LHCb:{
    id:"trigger", name:"LHCb · HLT", beam:"Run 3",
    title:lang("두 번의 재구성 사이에 데이터를 보관합니다","A buffer between reconstruction passes"),
    intro:lang("Run 3의 LHCb는 검출기 데이터를 읽어 소프트웨어로 선별합니다. 첫 단계인 HLT1이 GPU에서 궤적 등을 빠르게 재구성하고 선택한 데이터를 디스크에 임시 보관합니다.",
      "In Run 3, LHCb reads out detector data for software selection. HLT1 reconstructs tracks and other information on GPUs and buffers selected data on disk."),
    number:"HLT1 → HLT2",
    key:lang("버퍼에 데이터가 머무르는 동안 검출기 위치와 응답을 보정합니다. HLT2는 CPU에서 이 보정값으로 더 완전한 재구성과 선별을 수행합니다.",
      "The buffer allows time for detector alignment and calibration. HLT2 uses the updated constants on CPUs for full reconstruction and selection."),
    caption:lang("점은 검출기 층에 남은 신호, 선은 이를 이은 궤적 예시입니다. Run 3의 일반 구조이며 PbPb 전용 선별 조건은 표시하지 않습니다.",
      "Dots represent detector hits and lines illustrate fitted tracks. This is the general Run 3 architecture, not a PbPb-specific selection."),
    topics:["HLT1",lang("디스크 버퍼","Disk buffer"),"HLT2"],
    notes:[
      lang("전용 하드웨어 L1 대신 첫 소프트웨어 단계가 부분 재구성을 이용해 선별합니다. 선택된 사건은 보정값을 준비하는 동안 버퍼에 보관합니다.",
        "The first software stage selects on partial reconstruction instead of a hardware L1 decision. Selected events are buffered while calibrations are prepared."),
      lang("임시 버퍼는 최종 저장소가 아닙니다. 두 단계가 서로 다른 속도로 처리할 수 있게 해 줍니다.",
        "This temporary disk buffer is not the final recording. It allows the stages to run at different rates."),
      lang("두 번째 단계의 출력은 분석 경로에 따라 다릅니다. 모든 원시 신호를 항상 저장하는 것은 아닙니다.",
        "The recorded content depends on the selection stream. It need not contain all raw signals.")
    ],
    refs:[["LHCb · Run 3","https://arxiv.org/pdf/2307.03689"],["LHCb · HLT1 / HLT2","https://arxiv.org/pdf/2306.09873"]]
  },
  ALICE:{
    id:"trigger", name:"ALICE · O²", beam:"Run 3",
    title:lang("충돌마다 멈추지 않고 읽는 ALICE","Reading ALICE continuously"),
    intro:lang("Run 3 PbPb 운전에서 시간투영챔버(TPC)는 신호를 연속으로 읽습니다. 입자가 기체를 이온화하면 전자가 전기장을 따라 이동하고, 끝판에서 그 위치와 도달 시간을 측정합니다.",
      "In Run 3 PbPb operation the time projection chamber (TPC) is read continuously. Particles ionise gas, electrons drift in an electric field and the end plates measure positions and arrival times."),
    number:lang("시간 프레임","Time frames"),
    key:lang("여러 충돌의 신호가 한 시간 구간에 들어올 수 있습니다. O² 처리 시스템은 GPU로 궤적을 재구성하고 데이터를 압축해 디스크에 기록합니다.",
      "One time interval can contain signals from several collisions. The O² system uses GPUs to reconstruct tracks, compresses data and writes to disk."),
    caption:lang("세로선은 시간 프레임의 경계입니다. 두 줄은 신호가 시간 순서대로 들어오는 예시이며, 점 하나가 충돌 한 번을 뜻하지 않습니다. CMS처럼 교차별 L1 승인 여부를 그리지 않았습니다.",
      "Vertical lines mark time frames. The two rows illustrate incoming signals, not individual collisions. This TPC view has no CMS-style per-crossing L1 gate."),
    topics:["TPC","O²",lang("디스크","Disk")],
    notes:[
      lang("같은 시간에 읽은 전자라도 생성 위치에 따라 이동 시간이 다릅니다. 서로 다른 충돌의 신호가 섞일 수 있습니다.",
        "Drift times vary with the point of origin. Signals read at the same time can come from different interactions."),
      lang("온라인 처리에서 궤적을 찾고 신호를 압축합니다. 프레임 경계가 개별 충돌을 나누는 기준은 아닙니다.",
        "Synchronous processing finds tracks and compresses signals. A time-frame boundary does not separate individual collisions."),
      lang("압축된 데이터를 디스크에 보관합니다. 이후 더 정밀한 보정값으로 비동기 재구성을 수행합니다.",
        "Compressed data are written to disk. Asynchronous reconstruction uses the stored data with improved calibrations.")
    ],
    refs:[["CERN · ALICE PbPb","https://home.cern/alice-bags-about-twelve-billion-heavy-ion-collisions/"],["CERN · GPU / O²","https://home.cern/lhc-experiments-are-stepping-their-data-processing-game/"]]
  }
};


const leadDump={
  id:"dump",name:lang("P6 · 빔 덤프","P6 · Beam dump"),beam:"LBDS",
  title:lang("순환하던 빔은 어디로 갈까?","Where do the circulating beams go?"),
  intro:lang("충돌에 참여하지 않은 이온은 계속 고리를 돕니다. 운전 중에는 빔 손실과 장치 상태를 감시합니다. 운전 종료나 보호 시스템의 요청으로 남은 두 빔을 꺼냅니다.",
    "Ions that did not interact keep circulating. Beam losses and equipment are monitored throughout operation. At the end of a fill or on a protection request, both remaining beams are extracted."),
  number:lang("3 µs · 빈 구간","3 µs abort gap"),
  key:lang("번치를 넣지 않은 구간이 추출 키커를 지나는 동안 자기장을 올립니다. 이어지는 번치들이 충분한 세기로 꺾여 별도의 추출선으로 들어갑니다.",
    "The extraction kicker field rises as a gap left free of bunches passes. The following bunches receive the full kick into a separate extraction line."),
  caption:lang("두 빔 중 하나를 따라갑니다. 추출 키커(MKD)와 셉텀(MSD)이 빔을 꺼내면 분산 키커(MKB)가 흑연 흡수체(TDE) 위에 에너지를 넓게 분산합니다. 나선은 열 분포가 아닌 입사 위치 예시입니다.",
    "One of two beams: kickers (MKD) and septa (MSD) extract it, then dilution kickers (MKB) spread impacts across a graphite absorber (TDE). The spiral illustrates impact positions, not heat density."),
  topics:[lang("빔 허가","Beam permit"),"MKD / MSD","MKB / TDE"],
  notes:[
    lang("빔 인터록 시스템은 장치들의 운전 허가 신호를 확인합니다. 허가가 사라지면 빔 덤프를 요청합니다.",
      "The beam interlock system checks permits from equipment systems. Withdrawal of the beam permit requests a dump."),
    lang("P6에서 추출 키커(MKD)가 빔을 수평으로 틉니다. 이어 셉텀 자석(MSD)이 수직으로 꺾어 고리와 분리합니다. 그림에서는 두 평면을 하나로 펼쳤습니다.",
      "At P6 the extraction kickers (MKD) deflect the beam horizontally. Septum magnets (MSD) bend it vertically away from the ring. The two planes are flattened here."),
    lang("분산 키커(MKB)가 번치마다 도달 위치를 바꿔 에너지를 넓게 분산합니다. 각 추출선 끝에는 길이 약 8 m의 흑연 흡수체(TDE)가 있습니다.",
      "Dilution kickers (MKB) spread the bunch impacts over the absorber face to distribute the energy. Each extraction line ends in a graphite absorber (TDE) about 8 m long.")
  ],
  refs:[["Schmidt · Fig. 15","https://arxiv.org/pdf/1601.05207"],["CERN · Interlocks","https://arxiv.org/pdf/1608.03113"],["LHC · TDE §1","https://arxiv.org/pdf/2110.08783"],["CERN · End of fill","https://home.cern/lhc-report-switch-was-flipped-and-beams-were-dumped/"]]
};

const leadPF={
  id:"reco", name:"CMS · Particle Flow", beam:lang("3.8 T · 가상 사건","3.8 T · Illustrative event"),
  title:lang("검출기 신호에서 입자 후보까지","From detector signals to particles"),
  intro:lang("전자와 광자는 둘 다 전자기 열량계에 에너지를 남깁니다. A와 B를 번갈아 보세요. 같은 방향으로 이어지는 궤적이 있나요?",
    "Electrons and photons both leave energy in the electromagnetic calorimeter. Compare A and B. Does a charged track point to each deposit?"),
  caption:lang("빔을 정면에서 본 단면입니다. 점은 측정 위치, 색 칸은 에너지가 남은 셀, 실선은 궤적입니다. 원은 살펴볼 에너지 신호, 점선은 궤적과의 연결을 나타냅니다.",
    "View along the beam. Dots mark measured positions, coloured cells show energy deposits, solid lines mark tracks. Circles pick out energy deposits and dashes indicate track associations."),
  topics:[lang("궤적과 에너지","Tracks and energy"),lang("신호가 겹치면","Overlapping signals"),lang("온라인과 오프라인","Online and offline")],
  notes:[
    lang("실리콘 트래커의 여러 층에 남은 측정점(히트)으로 궤적을 맞춥니다. 자기장에서 휘는 방향과 정도로 전하 부호와 횡운동량을 추정합니다. 열량계에서는 이웃한 셀의 에너지로 클러스터를 만듭니다.",
      "A track fits measured points (hits) in the silicon tracker. The direction and amount of bending in the magnetic field give the charge sign and transverse momentum. Calorimeter clusters group energy in nearby cells."),
    lang("Particle Flow는 여러 검출기에서 같은 입자에 해당할 수 있는 신호를 연결해 에너지를 중복으로 세지 않도록 합니다. PbPb에서는 여러 입자의 샤워가 겹칩니다. 궤적을 놓치거나 광자가 전자·양전자 쌍으로 변환될 수도 있어 궤적 유무만으로 입자를 확정할 수 없습니다.",
      "Particle Flow links signals that may come from one particle to avoid counting its energy twice. Showers can overlap in PbPb. Tracks can be missed and photons can convert into electron–positron pairs. A track alone does not settle the identity."),
    lang("고수준 트리거(HLT)는 사건을 저장할지 판단할 때도 속도에 맞춰 최적화한 재구성을 사용합니다. 저장한 사건은 오프라인에서 다시 재구성할 수 있습니다. 이 네 화면은 원리를 나눠 보여 주며, 특정 트리거의 실행 순서는 아닙니다.",
      "The high-level trigger (HLT) already uses reconstruction optimised for speed when deciding what to store. Stored events can be reconstructed again offline. The four views explain the principle, not the sequence of a specific trigger path.")
  ],
  refs:[["CMS · PbPb §2","https://arxiv.org/pdf/2604.27091"],["CMS · Particle Flow §4","https://arxiv.org/pdf/1706.04965"]],
  layers:[
    [lang("히트","Hits"),lang("트래커의 점과 열량계 셀, 바깥 뮤온 검출기의 신호를 봅니다.","Inspect silicon hits, calorimeter cells and the outer muon detectors.")],
    [lang("궤적·클러스터","Tracks & clusters"),lang("점을 따라 궤적을 맞추고 에너지가 모인 셀을 묶습니다.","Fit tracks to hits and group nearby calorimeter cells into clusters.")],
    [lang("연결","Links"),lang("궤적을 검출기 바깥쪽으로 연장해 일치하는 신호가 있는지 봅니다.","Extrapolate tracks outwards to look for matching signals.")],
    [lang("후보","Candidates"),lang("연결한 신호를 함께 해석해 입자의 종류와 에너지 또는 운동량을 추정합니다.","Combine the linked signals to estimate particle type and energy or momentum.")]
  ],
  samples:[
    {
      tag:"A", symbol:"e⁻", name:lang("전자","Electron"), track:true, ecal:true,
      signals:lang("실리콘 히트와 ECAL에 모인 에너지가 보입니다.","Silicon hits and a concentration of energy in ECAL."),
      link:lang("트래커의 궤적이 전자기 열량계(ECAL)의 클러스터와 만납니다.","The track matches a cluster in the electromagnetic calorimeter (ECAL)."),
      estimate:lang("충돌점에서의 궤적 운동량과 ECAL 에너지를 함께 씁니다. 제동복사로 방출한 광자의 에너지도 고려합니다.",
        "Combine track momentum at the vertex with ECAL energy, accounting for photons radiated by bremsstrahlung.")
    },{
      tag:"B", symbol:"γ", name:lang("광자","Photon"), ecal:true,
      signals:lang("ECAL에 에너지가 모여 있고 그 안쪽에 트래커 히트가 보이지 않습니다.","Energy is concentrated in ECAL with no visible tracker hits inside it."),
      link:lang("이 ECAL 클러스터에는 대응하는 하전 입자 궤적이 없습니다.","No reconstructed charged track matches this ECAL cluster."),
      estimate:lang("전자·양전자 쌍으로 변환되지 않은 광자 예시입니다. 에너지는 ECAL에서 측정합니다.",
        "This example shows an unconverted photon. Its energy comes from ECAL.")
    },{
      tag:"C", symbol:"h⁺", name:lang("하전 강입자","Charged hadron"), track:true, ecal:true, hcal:true,
      signals:lang("실리콘 히트와 ECAL·HCAL 두 곳의 에너지 신호가 보입니다.","Silicon hits and deposits in both ECAL and HCAL."),
      link:lang("궤적이 ECAL의 작은 신호와 강입자 열량계(HCAL)의 클러스터로 이어집니다.","The track points to a small ECAL deposit and a hadron calorimeter (HCAL) cluster."),
      estimate:lang("궤적 운동량과 보정한 ECAL·HCAL 에너지를 함께 씁니다. 이 정보만으로 양성자와 양전하 파이온을 구별하지는 않습니다.",
        "Combine the track momentum with calibrated ECAL and HCAL energies. This does not distinguish a proton from a positive pion.")
    },{
      tag:"D", symbol:"h⁰", name:lang("중성 강입자","Neutral hadron"), hcal:true,
      signals:lang("HCAL에 에너지가 모여 있고 그 안쪽에 트래커 히트가 보이지 않습니다.","Energy is concentrated in HCAL with no visible tracker hits inside it."),
      link:lang("이 예에서는 HCAL의 클러스터로 이어지는 하전 입자 궤적이 없습니다.","No reconstructed charged track points to this HCAL cluster."),
      estimate:lang("강입자 샤워에 대한 열량계 응답을 보정해 에너지를 추정합니다. 여기서는 HCAL에만 에너지가 남은 경우입니다.",
        "Use calorimeter energy corrected for the response to hadronic showers. This example has a deposit in HCAL only.")
    },{
      tag:"E", symbol:"μ⁻", name:lang("뮤온","Muon"), track:true, muon:true,
      signals:lang("안쪽 트래커와 바깥 뮤온 검출기에 히트가 보입니다.","Hits in both the inner tracker and the outer muon chambers."),
      link:lang("트래커 궤적과 자석 바깥의 뮤온 검출기에서 찾은 짧은 궤적들이 일치합니다.","The inner track matches track segments in muon chambers outside the solenoid."),
      estimate:lang("열량계를 통과하며 적은 에너지만 남깁니다. 운동량은 주로 자기장 속 궤적의 곡률로 구합니다.",
        "A muon typically leaves little energy in the calorimeters. Its momentum comes from track curvature in the magnetic field.")
    }
  ]
};

// Object lessons use independent, synthetic events. Each scene reads the
// same numerical result as its caption. No offline CMS cuts are implied.
const recoLab=(()=>{
  const L=lang, fmt=(x,n=2)=>x.toFixed(n);
  const mean=(a,sa,b,sb)=>(a/sa**2+b/sb**2)/(1/sa**2+1/sb**2);
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const modules={};
  function add(key,name,labels,options,ref,run){
    modules[key]={key,name,labels:labels.split("|"),options:options.split("|"),ref,run};
  }
  function scene(data,rows){
    return {...data,period:rows.length*5,notes:rows.map(r=>r[0]),math:rows.map(r=>r[1]),results:rows.map(r=>r[2])};
  }

  add("track",L("트랙","Track"),L("시드|예측|분기|선택|스무딩|운동량","Seed|Predict|Split|Select|Smooth|Fit"),
    L("A 근처 히트|B 근처 히트","Hit near A|Hit near B"),"1405.6569",alt=>{
    // Linearised scalar curvature correction. All hits are expressed as
    // equivalent sagitta residuals in mm. Two independent updates, F=1.
    const z=alt?-1.45:.68, P=.64,R=.36, Q=.09, K=P/(P+R);
    const post=P*(1-K), predicted=post+Q, gain=predicted/(predicted+R);
    const branches=[.5,-1.3,3.6].map((r,i)=>{
      const x=K*r, d=z-x, chi=r*r/(P+R);
      return {id:"ABC"[i],r,chi,x,score:chi+d*d/(predicted+R),fit:x+gain*d};
    });
    const [best,other]=branches.filter(b=>b.chi<9).sort((a,b)=>a.score-b.score);
    const smooth=best.x+post/predicted*(best.fit-best.x);
    const sag=(5+smooth)/1000, radius=1/(8*sag)+sag/2, pt=.3*3.8*radius;
    return scene({branches,best,z,smooth,pt},[
      [L("세 히트로 초기 원호를 정합니다. 길이 1 m인 현의 중앙에서 궤적이 5 mm 휘었습니다.","Three silicon hits seed a circle. Its sagitta is 5 mm over a 1 m chord."),"L = 1 m     B = 3.8 T","s₀ = 5 mm"],
      [L("다음 층의 위치를 예측합니다. 위치 차이를 휨의 오차로 환산해 예측 분산 P와 측정 분산 R을 더합니다.","Project to the next layer. In sagitta units, add prediction and measurement variances."),"σ² = P + R = 0.64 + 0.36","σ = 1 mm"],
      [L("조합 칼만 필터(CKF)는 가까운 A·B 두 히트로 후보를 나눕니다. C는 3σ 밖이어서 제외합니다.","The combinatorial Kalman filter branches to A and B. C lies beyond the example 3σ gate."),"χ² = r² / σ²    < 9","A 0.25   B 1.69   C 12.96"],
      [L("다음 히트까지 전파해 누적 χ²가 작은 가지를 남깁니다. 각 가지의 초기 갱신량은 잔차의 64%입니다.","Update each branch by 64% of its residual. With equal hit counts, keep the lower total χ² after the next hit."),"z₅ = "+z+" mm    K₄ = 0.64",best.id+" "+fmt(best.score)+"  <  "+other.id+" "+fmt(other.score)],
      [L("뒤쪽 히트의 정보로 앞 층의 추정량을 다시 보정합니다. 여기서는 한 성분만 역방향으로 갱신합니다.","Smooth backwards: use the last hit to refine the previous layer. This example updates one component."),"x₄ + P₄/(P₄+Q) · (x₅−x₄)",fmt(best.x)+" → "+fmt(smooth)+" mm"],
      [L("보정된 휨으로 원의 반지름을 구합니다. 자기장에서 반지름이 클수록 횡운동량이 큽니다.","Infer the radius from the smoothed sagitta. At fixed field a larger radius means more transverse momentum."),"pT ≈ 0.3 B R   R = "+fmt(radius,1)+" m","pT = "+fmt(pt,1)+" GeV"]
    ]);
  });

  add("muon",L("뮤온","Muon"),L("히트|선분|독립|매칭|결합|판별","Hits|Local|SA|Match|Global|ID"),
    L("일치하는 트랙|어긋난 트랙","Matched track|Offset track"),"1804.04528",alt=>{
    const pull=alt?4.2:.8, ok=pull<3, q=mean(-1/48,.001,-1/54,.002);
    return scene({ok,pull,pt:-1/q},[
      [L("뮤온은 열량계에 작은 신호만 남기고 바깥 챔버까지 갑니다. 각 층에서 지나간 위치를 읽습니다.","A muon leaves little energy in the calorimeters and reaches the outer chambers. Read the hit positions."),"3 × 4 "+L("측정점","hits"),L("뮤온 챔버 3곳","3 muon stations")],
      [L("챔버별로 가까운 히트를 직선에 맞춥니다. 기울기가 맞지 않는 잡음 히트는 제외합니다.","Fit a local segment in each chamber. A stray hit away from the line is excluded."),"y = a + b x",L("선분 3개","3 local segments")],
      [L("독립 뮤온은 외부 선분만으로 맞춥니다. 안쪽 트래커의 측정은 아직 쓰지 않습니다.","A standalone muon uses the outer stations alone, without the inner tracker."),"Standalone muon","pT = 54 GeV"],
      [L("트래커 뮤온은 안쪽 트랙을 바깥으로 연장해 선분을 찾습니다. 여기서는 위치 차이만 3σ와 비교합니다.","Tracker muons start from an inner track and seek matching segments. This toy match uses a 3σ position cut."),"Δx / σ = "+pull,ok?"48 GeV ↔ 54 GeV":L("매칭 실패","No match")],
      [L("글로벌 뮤온은 두 검출기의 히트를 함께 맞춥니다. 여기서는 두 q/pT 측정의 역분산 가중 평균으로 대신합니다.","A global fit uses hits from both systems. Here a weighted mean of two q/pT measurements stands in for that fit."),ok?"w = 1 / σ²    4 : 1":"Δx > 3σ",ok?"pT = "+fmt(-1/q,1)+" GeV":L("결합하지 않음","No global fit")],
      [L("실제 ID는 트랙 품질, 선분 수, 충돌점과의 거리 등도 봅니다. 여기서는 세 선분과 매칭을 요구합니다.","Real ID also tests fit quality and impact parameters. This illustration requires three segments and a match."),L("선분 3개 + 매칭","3 segments + match"),ok?"μ⁻   "+fmt(-1/q,1)+" GeV":L("글로벌 후보 제외","Reject global candidate")]
    ]);
  });

  add("electron",L("전자","Electron"),L("시드|복사|군집|GSF|매칭|결합","Seed|Brem|SC|GSF|Match|Energy"),
    L("큰 복사 손실|작은 복사 손실","Hard radiation|Soft radiation"),"2012.06888",alt=>{
    const loss=alt?2:12, core=40-loss, post=core+1;
    // A two-component Gaussian-sum illustration with equal priors.
    const model=[38,28].map(mu=>Math.exp(-.5*((post-mu)/4)**2));
    const weight=model[1]/sum(model), vertex=post+2+10*weight;
    const energy=mean(40,1,vertex,2);
    return scene({loss,core,post,weight,vertex},[
      [L("안쪽 히트를 ECAL 신호와 연결할 전자 트랙의 출발점으로 삼습니다.","Use inner tracker hits to seed a possible electron track toward the electromagnetic calorimeter."),"ECAL + pixel seed","e⁻   →   ECAL"],
      [L("물질을 통과한 전자가 제동복사 광자를 냅니다. 광자는 직진하고 운동량을 잃은 전자는 더 많이 휩니다.","A bremsstrahlung photon flies straight while the electron loses momentum and bends more strongly."),"e⁻ → e⁻ + γ","Eγ = "+loss+" GeV"],
      [L("ECAL에서 굽힘 방향으로 퍼진 전자와 광자 에너지를 슈퍼클러스터(SC) 하나로 묶습니다.","Combine the core and the separated radiated energy along the bending direction into one supercluster."),"E(SC) = "+core+" + "+loss,"40 GeV"],
      [L("GSF는 손실량이 다른 여러 가우시안 성분을 유지합니다. 여기서는 바깥쪽 측정에 가까운 가설의 가중치가 커집니다.","The Gaussian sum filter keeps several energy-loss hypotheses. Here the nearer of two predictions gets more weight."),"p(out) = "+post+"   σ = 4 GeV","2 : 12 GeV → "+fmt(100*(1-weight),0)+" : "+fmt(100*weight,0)+" %"],
      [L("트랙과 SC 방향을 맞춘 뒤 복사 전 운동량과 에너지를 비교합니다. 같은 광자를 별도로 또 세지 않습니다.","Match track and SC directions. Compare energy with vertex momentum and avoid counting the same photon twice."),"p(in) ≈ "+fmt(vertex,1)+" GeV","E / p = "+fmt(40/vertex)],
      [L("SC 에너지와 트랙 운동량을 정밀도에 따라 결합합니다. 예시는 초상대론적 전자와 독립 오차를 가정합니다.","Combine SC energy and track momentum by resolution, assuming an ultrarelativistic electron and independent errors."),"σE = 1   σp = 2 GeV","e⁻   "+fmt(energy,1)+" GeV"]
    ]);
  });

  add("photon",L("광자","Photon"),L("전파|변환|셀|모양|판별|에너지","Flight|Pair|Cells|Shape|ID|Energy"),
    L("미변환|쌍변환","Unconverted|Converted"),"2012.06888",converted=>{
    const cells=converted?[1,7,14,7,1]:[0,3,24,3,0],energy=sum(cells);
    const width=Math.sqrt(sum(cells.map((e,i)=>e*(i-2)**2))/energy);
    return scene({converted,cells,width},[
      [L("전하가 없는 광자는 자기장에서 휘지 않습니다. 충돌점에서 시작하는 하전 입자 트랙이 없습니다.","A neutral photon does not bend in the field. No prompt charged track points to it."),"q = 0","γ"],
      [converted?L("물질에서 전자·양전자 쌍이 생깁니다. 반대로 휘는 두 트랙의 공통 시작점은 충돌점에서 떨어져 있습니다.","A conversion in material produces two oppositely bending tracks at a displaced vertex."):L("이 광자는 변환 없이 이동합니다. 위의 비교 조건을 바꾸면 중간에서 생기는 두 트랙이 보입니다.","This photon reaches ECAL intact. Switch the example to see two displaced conversion tracks."),"γ → e⁺ + e⁻ ?",converted?L("변환점 발견","Conversion found"):L("트랙 없음","No tracks")],
      [L("전자기 샤워의 셀 에너지를 읽습니다. 여기서는 한 방향의 다섯 셀만 펼쳤습니다.","Read out five ECAL cells across a one-dimensional shower profile."),"Eᵢ [GeV]",cells.join("  ·  ")],
      [L("샤워 모양을 에너지 가중 폭으로 비교합니다. 실제 CMS의 결정별 가중치와 판별 기준을 단순화했습니다.","Compute the energy-weighted spread in cell units. This simplifies the CMS shower shape and crystal weights."),"σ² = Σ Eᵢ Δi² / Σ Eᵢ","σ = "+fmt(width)],
      [L("전자와 달리 충돌점에서 나온 대응 트랙이 없습니다. 변환점에서 생긴 쌍은 따로 연결해 전자로 오인하지 않습니다.","Veto a matching prompt electron track, allowing a pair from a conversion vertex. Shape alone does not identify a photon."),"Prompt e⁻ veto",converted?"γ  +  e⁺e⁻ pair":"γ"],
      [L("같은 샤워에 속한 셀 에너지를 한 번만 더합니다. 변환 쌍의 운동량은 다시 더하지 않습니다.","Sum the calibrated cells once. Do not add the momentum of the conversion tracks again."),"Eγ = Σ Eᵢ","γ    "+energy+" GeV"]
    ]);
  });

  for(const neutral of [false,true]){
    add(neutral?"neutral":"charged",neutral?L("중성 강입자","Neutral h"):L("하전 강입자","Charged h"),
      L("신호|보정|연결|비교|배분|후보","Signals|Calib|Link|Test|Share|PF"),
      neutral?L("겹친 샤워|독립 샤워","Shared shower|Isolated shower"):L("에너지 일치|초과 신호","Compatible|Excess energy"),
      "1706.04965",alt=>{
      const track=!(neutral&&alt),p=track?20:0,ecal=track?2:0;
      const raw=neutral?(track?24:12):(alt?24:16), E=ecal+raw*1.2;
      const extra=E-p,significance=extra/3,split=!track||significance>2;
      const ch=split?p:mean(p,1,E,Math.sqrt(8)),n=split?extra:0;
      return scene({track,p,raw,ecal,E,n,ch,neutral},[
        [L("트래커와 열량계는 서로 다른 양을 잽니다. 같은 입자가 남긴 신호를 그대로 합치면 중복입니다.","Tracker momentum and calorimeter energy can describe the same particle. Adding both would double count it."),"ECAL + HCAL   [GeV]",ecal+" + "+raw],
        [L("강입자 샤워에서 보이지 않는 에너지를 고려해 HCAL 응답을 보정합니다. 1.2는 설명용 계수입니다.","Correct the HCAL response for invisible shower energy. The factor 1.2 is illustrative."),"E = "+ecal+" + 1.2 × "+raw,fmt(E,1)+" GeV"],
        [track?L("트랙을 열량계 표면까지 연장합니다. 같은 방향의 클러스터와 연결하고 멀리 떨어진 신호는 제외합니다.","Extrapolate the track to the calorimeters. Link compatible clusters, rejecting distant deposits."):L("클러스터에 연결할 하전 트랙이 없습니다. 이 예에서는 잃어버린 트랙이나 광자가 없다고 가정합니다.","There is no linked track. This example assumes no lost track or unassigned photon."),"PF link",track?"p = 20 GeV":L("트랙 없음","No track")],
        [L("보정 에너지에서 연결된 트랙의 운동량을 뺍니다. 하전 강입자는 E ≈ p로 놓고 합성 오차 3 GeV와 비교합니다.","Subtract the linked track momentum, assuming E ≈ p. Compare any excess with the combined 3 GeV resolution."),"ΔE = "+fmt(E,1)+" − "+p,fmt(extra,1)+" GeV"+(track?"   "+fmt(significance,1)+"σ":"")],
        [split?L("트랙이 없거나 잔여량이 예시 기준 2σ보다 큽니다. 남은 에너지가 HCAL에서 왔으므로 중성 강입자에 배분합니다.","No track or an excess above the toy 2σ cut: assign the HCAL remainder to a neutral hadron."):L("오차 안에서 일치합니다. 트랙과 열량계 값을 역분산으로 가중해 하전 후보 하나만 남깁니다.","Measurements agree within resolution. Use an inverse-variance average for one charged candidate."),split?"E₀ = E − Σp":"σp² : σE² = 1 : 8",split?"h⁰   "+fmt(n,1)+" GeV":"h⁺   "+fmt(ch,1)+" GeV"],
        [L("서로 공유한 신호는 한 번만 셉니다. 이 정보만으로 중성자와 긴 수명 중성 K 중간자를 구별할 수는 없습니다.","Shared signals count only once. A neutral hadron here is not identified as a specific neutron or neutral kaon."),"PF   [GeV]",[ch&&"h⁺ "+fmt(ch,1),n&&"h⁰ "+fmt(n,1)].filter(Boolean).join(" + ")+" GeV"]
      ]);
    });
  }
  add("jet",L("제트","Jet"),L("입자|거리|병합|확정|배경|보정","Inputs|Metric|Join|Jets|Bkg|Clean"),
    L("배경 작음|배경 큼","Lower ρ|Higher ρ"),"0802.1189",alt=>{
    // All rapidities zero; E-scheme recombination in the transverse plane.
    const inputs=[[50,-.60],[15,-.42],[24,.62]].map(([pt,phi],i)=>({pt,phi,id:"ABC"[i]}));
    const active=inputs.slice(),jets=[],history=[],R=.4;
    while(active.length){
      const options=[];
      active.forEach((a,i)=>{
        options.push({a,d:1/a.pt**2});
        for(const b of active.slice(i+1)){
          const angle=Math.acos(Math.cos(a.phi-b.phi));
          options.push({a,b,d:Math.min(1/a.pt**2,1/b.pt**2)*(angle/R)**2});
        }
      });
      const {a,b,d}=options.sort((x,y)=>x.d-y.d)[0];
      history.push({a,b,d});
      active.splice(active.indexOf(a),1);
      if(!b){jets.push(a);continue;}
      active.splice(active.indexOf(b),1);
      const x=a.pt*Math.cos(a.phi)+b.pt*Math.cos(b.phi);
      const y=a.pt*Math.sin(a.phi)+b.pt*Math.sin(b.phi);
      active.push({id:a.id+b.id,pt:Math.hypot(x,y),phi:Math.atan2(y,x)});
    }
    const rho=alt?74:28,area=Math.PI*R*R,sub=rho*area;
    return scene({inputs,jets,rho,area,sub},[
      [L("반지름 R = 0.4로 세 PF 후보를 묶습니다. 모두 y = 0이며 위치는 방위각, 원 크기는 횡운동량을 나타냅니다.","Cluster three PF candidates at rapidity zero with R = 0.4. Position encodes azimuth; disk area encodes pT."),"anti-kT    R = 0.4","A 50   B 15   C 24 GeV"],
      [L("입자 쌍의 거리와 빔 거리를 모두 비교합니다. A와 B가 가장 가까워 먼저 합칩니다.","Compare pair distances with beam distances dᵢB = 1/pTᵢ². The A–B pair has the smallest value."),"dᵢⱼ = min(pT⁻²) · ΔR²/R²","dAB × 10⁶ = "+fmt(history[0].d*1e6,0)],
      [L("A와 B의 운동량 벡터를 합해 새 방향을 구합니다. 스칼라 합인 65 GeV와 약간 다릅니다.","Recombine A and B as vectors. The magnitude differs slightly from the scalar sum of 65 GeV."),"p⃗T = p⃗A + p⃗B","AB   "+fmt(jets[0].pt,1)+" GeV"],
      [L("거리를 다시 계산합니다. 빔 거리가 가장 작은 AB를 제트로 확정하고 남은 C도 따로 확정합니다.","Recompute distances. The AB beam distance wins, so record AB as a jet. C becomes a separate jet."),"ΔR(AB,C) > R",L("제트 2개","2 jets")],
      [L("PbPb의 부드러운 배경을 단위 면적당 운동량 ρ로 근사합니다. 제트 면적은 πR²로 놓습니다.","Approximate the diffuse PbPb background by momentum density ρ. Use πR² as the illustrative area."),"ρ = "+rho+" GeV   A ≈ "+fmt(area),"ρA = "+fmt(sub,1)+" GeV"],
      [L("면적법으로 배경을 뺍니다. 음수가 되면 여기서는 제외합니다. 실제 분석의 구성입자별 보정이나 보정 상수는 생략했습니다.","Subtract the estimated background by area and omit nonpositive jets. Constituent subtraction and calibrations are not simulated."),"pT,corr = pT,raw − ρA",jets.map(j=>j.pt>sub?fmt(j.pt-sub,1):"×").join("   /   ")+" GeV"]
    ]);
  });

  add("met","MET",L("선택|분해|합산|반전|크기|검증","Inputs|x · y|Sum|Flip|Norm|Check"),
    L("전부 측정|뮤온 누락","All visible|Muon omitted"),"1903.06078",alt=>{
    const vectors=[[48,0],[-20,24],[-16,-8]];
    const used=vectors.slice(0,alt?2:3);
    const x=sum(used.map(v=>v[0])),y=sum(used.map(v=>v[1]));
    const mag=Math.hypot(x,y),phi=Math.atan2(-y,-x);
    return scene({vectors,used,x,y,mag,phi},[
      [L("같은 사건의 PF 후보만 한 번씩 셉니다. 이 후보로 만든 제트는 다시 더하지 않습니다. 제트 예시와 다른 사건입니다.","Use each visible PF candidate once. Do not also add jets built from them. This is a separate event."),"e⁻    h⁺    μ⁻",alt?L("뮤온 제외","Muon omitted"):L("후보 3개","3 PF candidates")],
      [L("각 입자의 횡운동량을 방위각에 따라 x와 y 성분으로 나눕니다. 화살표는 운동량이지 입자 궤적이 아닙니다.","Project each momentum onto the x and y axes. These arrows are vectors, not trajectories."),"px = pT cos φ   py = pT sin φ","h⁺   (−20, +24) GeV"],
      [L("화살표의 머리와 꼬리를 이어 가시 입자의 운동량을 벡터로 더합니다.","Move each arrow to the tip of the previous one to sum all visible transverse momenta."),"Σ (px, py)","("+x+", "+y+") GeV"],
      [L("가시 운동량의 합을 반대로 뒤집으면 빠진 횡운동량 벡터가 됩니다.","Reverse the visible vector sum to obtain the missing transverse momentum vector."),"pT(miss) = −Σ pT","("+(-x)+", "+(-y)+") GeV"],
      [L("벡터의 길이가 MET입니다. 방향은 두 성분을 함께 써서 구합니다.","MET is the magnitude of this vector. Its direction depends on both components."),"φ = "+fmt(phi)+" rad","MET = "+fmt(mag,1)+" GeV"],
      [L("뮤온을 놓치면 같은 사건에서도 MET가 바뀝니다. 검출기 오차와 PbPb 배경도 영향을 주므로 중성미자의 증거로 단정할 수 없습니다.","Omitting the muon changes MET in the same event. Mismeasurement and the PbPb background can also produce imbalance."),"ΔMET = "+fmt(mag-20,1)+" GeV",alt?"20.0 → "+fmt(mag,1)+" GeV":"MET = 20.0 GeV"]
    ]);
  });
  return modules;
})();
