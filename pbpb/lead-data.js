"use strict";

const en = preferences.language === "en";
const lang = (ko, english) => en ? english : ko;
const sources = [
  "https://home.cern/accelerator-report-getting-lead-ions-ready-physics/",
  "https://arxiv.org/pdf/2508.19653#page=3",
  "https://home.cern/science/accelerators/low-energy-ion-ring/",
  "https://cds.cern.ch/record/2897082/files/CERNAnnualReport_2023_EN_online.pdf#page=27",
  "https://cds.cern.ch/record/2941416/files/English.pdf#page=7",
  "https://home.cern/heavy-ion-run-lhc-begins/",
  "https://home.cern/accelerator-report-ending-2023-run-quench/",
  "https://cms.cern/node/1390",
  "https://cms-results.web.cern.ch/cms-results/public-results/publications/HIN-23-003/"
];
const ions = [
  {
    id:"source", name:lang("이온원","Ion source"), beam:"²⁰⁸Pb → Pb²⁹⁺", number:"82 p + 126 n", ref:1,
    title:lang("납 증기에서 이온을 고르기","Selecting ions from lead vapour"),
    intro:lang("가열한 납에서 나온 증기와 산소를 이온원에 넣습니다. 마이크로파로 가열된 전자가 납 원자에 여러 번 충돌하며 전자를 하나씩 떼어 냅니다.","Lead vapour and oxygen enter the ion source. Electrons heated by microwaves strike lead atoms repeatedly, removing electrons in successive collisions."),
    key:lang("질량수 208은 그대로입니다. Pb²⁹⁺에는 전자가 53개 남습니다.","The mass number stays 208. Pb²⁹⁺ retains 53 electrons."),
    caption:lang("자기장 속 전자의 회전과 마이크로파가 공명합니다. 점은 전하 상태가 서로 다른 이온을 나타냅니다.","Microwaves resonate with electron gyration in a magnetic field. Dots represent different charge states."),
    notes:[
      lang("전자 사이클로트론 공명(ECR) 조건에서는 전자가 고주파 전기장으로부터 반복해서 에너지를 얻습니다. 자기장은 전자를 가두어 원자와 충돌할 기회를 늘립니다.","At electron cyclotron resonance, electrons repeatedly gain energy from the RF electric field. Magnetic confinement gives them more opportunities to ionise atoms."),
      lang("플라스마에는 여러 전하 상태가 공존합니다. 같은 추출 전압 V에서 운동에너지는 qV이고, 분석 자석에서 궤도 반경은 p/(qB)입니다. 원하는 질량 대 전하비의 궤도를 통과시킵니다.","Many charge states coexist. At extraction voltage V the kinetic energy is qV. In the analysing magnet the bend radius is p/(qB), allowing selection by mass-to-charge ratio."),
      lang("뒤의 가속관은 정해진 전하 대 질량비와 속도에 맞춰져 있습니다. 여기서 잘못 고른 이온은 다음 가속 틈에 제때 도착하지 못합니다.","The linac is tuned to a particular charge-to-mass ratio and speed. An unwanted species slips out of phase at successive gaps.")
    ]
  },
  {
    id:"linac", name:"Linac3", beam:"Pb²⁹⁺", number:"4.2 MeV/u", ref:1,
    title:lang("연속 빔을 RF에 맞추기","Matching the beam to RF"),
    intro:lang("RFQ의 네 전극이 빔을 가로 방향으로 모읍니다. 전극 표면의 굴곡이 만든 축 방향 전기장이 이온의 속도를 조금씩 바꿔 짧은 묶음을 만듭니다.","Four RFQ electrodes confine the beam transversely. Modulations along the electrodes produce a longitudinal field that adjusts ion velocities and forms short bunches."),
    key:lang("Linac3 출구의 핵자당 운동에너지입니다. 이온 하나로는 약 874 MeV입니다.","Exit kinetic energy per nucleon, about 874 MeV per ion."),
    caption:lang("왼쪽에서 오른쪽으로 갈수록 가속 틈 사이가 길어집니다. 입자가 빨라져도 같은 RF 위상에 도착하도록 합니다.","Gaps get farther apart so faster ions still arrive at the accelerating phase."),
    notes:[
      lang("한 틈에서 얻는 에너지는 전하와 유효 전압의 곱입니다. 전압 최대점을 위상 0으로 잡으면 ΔK ≈ qV cos φ입니다.","Energy gain per gap scales with charge and effective voltage. With phase zero at the crest, ΔK ≈ qV cos φ."),
      lang("드리프트 튜브 안에서는 전기장이 차폐됩니다. 다음 틈을 지날 때 다시 가속 방향이 되도록 관의 길이를 정합니다.","Drift tubes shield the ions from the reversing field. Tube lengths bring the ions to the next gap when its field accelerates them again."),
      lang("이곳의 RF 미세 번치는 LHC의 50 ns 번치와 다릅니다. LEIR에서 여러 펄스를 축적한 뒤 RF로 새롭게 포획합니다.","These RF microbunches are distinct from the LHC’s 50 ns pattern. LEIR accumulates multiple pulses and captures the beam anew.")
    ]
  },
  {
    id:"foil", name:lang("첫 박막","First foil"), beam:"Pb²⁹⁺ → Pb⁵⁴⁺", number:"53 e⁻ → 28 e⁻", ref:1,
    title:lang("박막에서 전자 25개 더 제거","Removing 25 more electrons"),
    intro:lang("빠른 납 이온이 얇은 물질을 지날 때 표적 원자의 전기장과 충돌로 결합 전자가 떨어져 나갑니다. 출구에서 Pb⁵⁴⁺ 성분을 선별해 LEIR로 보냅니다.","Passing through thin material, fast lead ions lose bound electrons through electromagnetic interactions with target atoms. The Pb⁵⁴⁺ component is selected for LEIR."),
    key:lang("54는 누적해서 잃은 전자 수입니다. 28은 남은 전자 수입니다.","54 counts all the electrons lost so far. 28 remain bound."),
    caption:lang("점선은 박막입니다. 전자 방출은 대표 사례만 그렸으며 출구 전하 분포는 단일 값이 아닙니다.","The dashed foil emits sample electrons. Several charge states emerge."),
    notes:[
      lang("물질 안에서 전자 손실과 포획이 경쟁합니다. 속도와 박막 두께에 따라 출구 전하 분포가 달라집니다.","Electron loss competes with capture in matter. Speed and foil thickness shape the charge-state distribution."),
      lang("같은 운동량이라면 자기 강성 Bρ = p/q는 이전의 29/54로 낮아집니다. 같은 자석에서 더 작은 반경으로 휩니다.","At unchanged momentum, magnetic rigidity Bρ = p/q drops to 29/54 of its previous value. The same field bends the ion more tightly."),
      lang("두꺼운 박막은 에너지 손실과 다중 산란도 늘립니다. 필요한 전하 상태의 수율과 후단 가속기가 받아들일 빔 크기를 함께 고려합니다.","Extra thickness also increases energy loss and multiple scattering. Yield must be balanced against downstream acceptance.")
    ]
  },
  {
    id:"leir", name:"LEIR", beam:"Pb⁵⁴⁺", number:"4.2 → 72 MeV/u", ref:0,
    title:lang("일곱 펄스를 두 번치로","Seven pulses into two bunches"),
    intro:lang("LEIR은 Linac3에서 펄스를 받아 전자 냉각으로 빔을 좁힙니다. 빈 공간에 다음 펄스를 넣는 과정을 반복한 뒤 RF로 두 번치를 만들어 PS로 보냅니다.","LEIR cools each incoming Linac3 pulse, making space for the next. RF captures the accumulated beam into two bunches for the PS."),
    key:lang("2023년 CERN 운전 예시입니다. 펄스 수는 필요한 세기에 따라 달라집니다.","A 2023 CERN example. Pulse count depends on the required intensity."),
    caption:lang("냉각 세기를 바꿔 같은 방향으로 달리는 이온들의 퍼짐을 비교하세요.","Adjust cooling to compare the spread of co-moving ions."),
    notes:[
      lang("약 2.5 m 구간에서 납 이온과 평균 속도가 같은 차가운 전자 빔을 겹칩니다. 전자의 무작위 속도 분포가 좁다는 뜻입니다.","Over about 2.5 m, electrons with the same mean velocity as the ions overlap the beam. Cold means a narrow random velocity distribution."),
      lang("쿨롱 상호작용이 이온의 무작위 운동 에너지를 전자로 전달합니다. 전자는 계속 교체되며 빔의 에미턴스가 작아집니다.","Coulomb interactions transfer random kinetic energy from ions to electrons. The electrons are continuously replaced, reducing the ion beam emittance."),
      lang("축적 단계의 냉각과 이후의 가속은 다른 조작입니다. 전자 냉각은 중심 운동량을 크게 줄이거나 전하를 중화하는 과정이 아닙니다.","Cooling during accumulation and subsequent acceleration are separate operations. Cooling reduces spread while preserving mean momentum and the selected charge state.")
    ]
  },
  {
    id:"ps", name:"PS", beam:"Pb⁵⁴⁺", number:"≈ 5.9 GeV/u", ref:1,
    title:lang("RF로 두 번치를 네 개로","Splitting two bunches into four"),
    intro:lang("PS에서 RF 전압의 조합을 바꾸면 이온이 머무를 수 있는 안정한 위상 영역이 두 갈래로 갈라집니다. 두 번치가 네 개로 나뉘어 100 ns 간격으로 추출됩니다.","Changing the mix of RF voltages splits each stable region in phase into two. The two bunches become four, extracted at 100 ns spacing."),
    key:lang("핵자당 추출 운동에너지입니다. 분할 자체로 이온 수가 늘어나지는 않습니다.","Extraction kinetic energy per nucleon. Splitting conserves the ion population apart from losses."),
    caption:lang("가로축은 도착 시간입니다. 봉우리 면적은 각 번치의 상대적인 이온 수입니다.","Horizontal position represents arrival time. Peak area represents relative bunch population."),
    notes:[
      lang("한 안정 위상 주변에 입자를 가두는 영역을 RF 버킷이라 부릅니다. 버킷 안에서는 도착 시각과 에너지 오차가 함께 진동합니다.","An RF bucket traps particles around a stable phase. Arrival-time and energy deviations oscillate together inside it."),
      lang("기본파의 전압을 낮추면서 두 배 주파수 성분을 키우면 한 버킷 안의 분포가 둘로 나뉩니다. 위상 정렬이 어긋나면 자식 번치의 세기가 달라집니다.","Reducing the fundamental while raising the second harmonic divides the distribution. A phase error can leave unequal daughter populations."),
      lang("검출기에서 본 교차율은 번치 수만으로 결정되지 않습니다. 어느 슬롯이 채워지고 상대 빔의 어느 슬롯과 짝을 이루는지도 필요합니다.","The bunch count alone does not determine a detector’s crossing rate. The filled slots must meet occupied slots in the other beam at that detector.")
    ]
  },
  {
    id:"strip", name:lang("완전 박리","Stripping"), beam:"Pb⁵⁴⁺ → Pb⁸²⁺", number:"28 e⁻ → 0", ref:0,
    title:lang("PS와 SPS 사이에서 완전 박리","Bare nuclei between PS and SPS"),
    intro:lang("PS 출구의 빠른 이온이 이송선의 두 번째 박막을 지나며 남은 전자를 모두 잃습니다. SPS가 받는 빔은 양성자 82개와 중성자 126개가 결합한 납 원자핵입니다.","In the transfer line, a second stripper removes the remaining electrons. The SPS receives bare lead nuclei containing 82 protons and 126 neutrons."),
    key:lang("전하는 +82e입니다. 네 번치의 시간 구조는 박막을 지나도 유지됩니다.","Charge is +82e. The foil preserves the four-bunch timing pattern."),
    caption:lang("전하 상태가 바뀌는 위치와 전자가 떨어져 나가는 방향을 개략적으로 그렸습니다.","The foil marks the change of charge state. Emission angles are illustrative."),
    notes:[
      lang("속도가 높을수록 물질에서 높은 전하 상태가 유리해집니다. PS에서 가속한 뒤에야 깊게 결합한 안쪽 전자까지 효율적으로 떼어 냅니다.","Higher speeds favour high charge states in matter. Acceleration in the PS makes removal of tightly bound inner electrons efficient."),
      lang("운동량 변화가 작다면 박막 직후 자기 강성은 직전의 54/82입니다. 이송선은 새 강성에 맞춰 빔을 SPS 입사 궤도로 안내합니다.","For small momentum loss, rigidity falls to 54/82 of its previous value. Transfer magnets match the new rigidity to SPS injection."),
      lang("같은 운동량의 Pb⁸¹⁺가 남으면 Pb⁸²⁺보다 덜 휘어 기준 궤도에서 벗어납니다. 이런 빔 손실은 하류의 손실 모니터에서 관측할 수 있습니다.","Residual Pb⁸¹⁺ at the same momentum bends less, drifting off the reference orbit. Downstream loss monitors can detect the resulting losses.")
    ]
  },
  {
    id:"sps", name:"SPS", beam:"Pb⁸²⁺", number:"100 → 50 ns", ref:3,
    title:lang("두 번치 열을 엇갈려 끼우기","Interleaving two trains"),
    intro:lang("SPS는 PS에서 네 번치씩 최대 14회 받아 56개를 모읍니다. 두 묶음의 회전 주파수를 조금 다르게 해 한쪽 번치들이 다른 쪽의 빈틈에 들어가게 합니다.","The SPS takes up to 14 batches of four bunches, 56 in total. A small revolution-frequency difference lets one train slip into the gaps of the other."),
    key:lang("슬립 스태킹 후 열 내부 간격입니다. 추출 운동에너지는 약 177 GeV/u입니다.","In-train spacing after slip stacking. Extraction kinetic energy is about 177 GeV per nucleon."),
    caption:lang("두 열에서 네 번치씩 표시합니다. 상대 지연이 50 ns일 때 8개가 균일하게 정렬됩니다.","A 50 ns offset evenly interleaves four bunches from each train."),
    notes:[
      lang("두 RF 시스템이 각 열을 다른 운동량에 포획합니다. 궤도 길이와 회전 주기가 조금 달라 매 회전마다 상대 위상이 변합니다.","Two RF systems hold the trains at slightly different momenta. Different orbit lengths and revolution periods accumulate a timing shift each turn."),
      lang("반 간격만큼 엇갈린 시점에 운동량을 맞추고 공통 RF로 다시 포획합니다. 겹치는 것은 열의 시간 범위이며 번치끼리 합쳐지지 않습니다.","At the half-spacing offset the momenta are matched and the train is recaptured. The trains overlap in time while the bunches remain distinct."),
      lang("8개가 놓인 구간에서 첫 중심부터 마지막 중심까지는 7 × 50 = 350 ns입니다. 키커를 위한 빈 구간은 따로 남겨 둡니다.","Eight bunch centres span seven intervals, 350 ns. Separate gaps are reserved for the kicker rise time.")
    ]
  },
  {
    id:"lhc", name:lang("LHC 주입·램프","LHC ramp"), beam:"Pb⁸²⁺ · TI2 / TI8", number:"2.68 TeV / N", ref:4,
    title:lang("같은 자석에서 달라지는 에너지","Different energy in the same magnets"),
    intro:lang("SPS에서 추출한 번치 열을 TI2와 TI8로 나눠 두 링에 차례로 채웁니다. 주입이 끝나면 RF가 운동량을 높이고 쌍극자 자기장을 함께 올려 궤도를 유지합니다.","Successive SPS extractions fill the two rings via TI2 and TI8. After filling, RF increases momentum while the dipole field rises to hold the orbit."),
    key:lang("충돌 직전 빔 하나의 핵자당 총에너지입니다. 2024년 운전 예에서는 빔당 1,240번치를 채웠습니다.","Total energy per nucleon in one beam at collision. A 2024 fill pattern used 1,240 bunches per beam."),
    caption:lang("같은 자기 강성의 양성자 운동량을 바꾸며 납의 핵자당 운동량을 비교하세요. 계산은 초상대론적 근사입니다.","Change the equivalent proton momentum to compare momentum per nucleon at equal rigidity. The calculation uses the ultrarelativistic limit."),
    notes:[
      lang("같은 Bρ에서 pPb = 82 pₚ입니다. 208개 핵자로 나누면 핵자당 운동량은 양성자의 82/208배입니다. 6.8 TeV/c × 82/208 ≈ 2.68 TeV/c입니다.","At equal Bρ, pPb = 82 pₚ. Sharing this among 208 nucleons gives 6.8 TeV/c × 82/208 ≈ 2.68 TeV/c per nucleon."),
      lang("최종 집속 사중극자가 충돌점의 β*를 낮춰 빔을 가늘게 만듭니다. 궤도를 맞춘 뒤 빔의 상대 위치 등을 조절해 실험이 받을 순간 광도를 관리합니다.","Final-focus quadrupoles reduce β* and the beam spot size. After alignment, adjustments such as transverse separation control instantaneous luminosity."),
      lang("두 핵의 전자기장에서 생성된 전자·양전자 쌍 중 전자가 한 핵에 붙으면 Pb⁸¹⁺가 됩니다. 이차 빔이 한곳에 에너지를 쌓으면 초전도 자석이 정상전도 상태로 전이할 수 있습니다(BFPP).","In bound-free pair production an electron from a produced pair binds to an ion, forming Pb⁸¹⁺. Local deposition from this secondary beam can quench a superconducting magnet.")
    ]
  },
  {
    id:"ip", name:lang("IP 충돌","IP collisions"), beam:"²⁰⁸Pb + ²⁰⁸Pb", number:"√sₙₙ = 5.36 TeV", ref:5,
    title:lang("한 교차에서 무엇을 보나","What happens in a crossing?"),
    intro:lang("반대편 핵자 두 개의 에너지를 합친 값이 √sₙₙ입니다. 핵 한 쌍 전체의 에너지는 약 1.11 PeV이지만 핵자 전부가 매번 상호작용하지는 않습니다.","√sₙₙ combines one nucleon from each beam. The full ion pair carries about 1.11 PeV, but only part of each nucleus may participate."),
    key:lang("번치 교차와 개별 핵 충돌은 다른 단위입니다. 한 교차에 비탄성 충돌이 없거나 여러 번 있을 수 있습니다.","Crossings and nuclear interactions are distinct. A crossing can contain zero or multiple inelastic interactions."),
    caption:lang("위는 빔 축을 따라 이동하는 번치입니다. 아래는 핵 한 쌍을 빔 축 방향에서 본 예시입니다. b는 두 핵 중심의 횡방향 거리입니다.","Above, bunches travel along the beam axis. Below, a sample ion pair is viewed down that axis. b is the transverse distance between nuclear centres."),
    notes:[
      lang("핵이 크게 겹치면 많은 핵자가 참여해 높은 에너지 밀도의 쿼크·글루온 플라스마가 형성될 수 있습니다. 팽창하고 식은 뒤 나온 입자로 초기 상태를 추론합니다.","Large overlap can involve many nucleons and form a dense quark–gluon plasma. Final particles carry information about its expansion and cooling."),
      lang("CMS는 전방 열량계 HF의 횡에너지 합 등으로 사건 활동도를 재고 비탄성 단면적의 백분위로 중심도를 분류합니다. 0–5%가 가장 중심인 집단입니다. 글라우버 모형으로 평균 참여 핵자 수를 추정합니다.","CMS uses observables such as summed transverse energy in HF to rank events by percentiles of the hadronic cross section. The 0–5% class is most central. A Glauber model estimates mean participant counts."),
      lang("슬라이더는 핵 하나의 반경 R에 대한 b의 비율입니다. 사건별 요동 때문에 이를 중심도 백분위로 바로 바꿀 수 없습니다. b가 약 2R보다 커도 광자에 의한 초주변 충돌은 가능합니다.","The control sets b relative to a nuclear radius R. Fluctuations prevent a direct event-by-event conversion to a centrality percentile. Photon-induced ultraperipheral interactions remain possible beyond about 2R.")
    ]
  }
];
