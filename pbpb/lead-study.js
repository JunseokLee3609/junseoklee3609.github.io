"use strict";

// The detail view shares its inputs and diagram with the simulation. Keep
// reference operating points separate from the values edited in the model.
const leadStudy=(()=>{
  const L=lang;
  const lessons={
    source:{
      title:L("왜 29가 이온을 고를까?","Why select charge state 29?"),
      law:"Nₑ = Z − q/e",
      value:({q})=>"82 − "+q+" = "+(82-q)+" e⁻",
      explain:L("납의 양성자 수 Z는 82입니다. 전자만 잃으므로 질량수는 208로 유지됩니다. q는 이온의 전하, e는 기본 전하입니다.",
        "Lead has 82 protons. Removing electrons leaves the mass number at 208. Here q is the ion charge and e is the elementary charge."),
      test:L("28+, 29+, 30+를 비교하세요. 운동량이 같다면 전하가 큰 이온일수록 분석 자석에서 더 많이 휩니다. 실제 추출에서는 운동량도 전하에 따라 달라집니다.",
        "Compare 28+, 29+ and 30+. At equal momentum, more charge means more bending in the analysing magnet. In extraction, momentum also depends on charge."),
      limit:L("전자 수를 세는 계산입니다. 이온원에서 각 전하 상태가 생길 확률은 계산하지 않습니다.",
        "This counts electrons, not the probability of each charge state in the plasma.")
    },
    linac:{
      title:L("도착 시각과 에너지 이득","Arrival phase and energy gain"),
      law:"ΔK ≈ qV cos φ",
      value:({phase,gain})=>"cos("+phase.toFixed(1)+"°) = "+gain.toFixed(3),
      explain:L("이 그림에서는 틈 전압 V가 최대일 때를 0°로 잡습니다. 같은 이온도 도착 위상 φ에 따라 전기장이 하는 일이 달라집니다.",
        "Zero degrees marks the crest of the gap voltage V. The work done on an ion depends on its arrival phase φ."),
      test:L("0°에서 60° 근처로 움직이면 한 틈의 에너지 이득이 약 절반이 됩니다. 출구의 기준값은 핵자당 4.2 MeV, 납 이온 하나당 약 874 MeV입니다.",
        "Move from 0° to near 60° to halve the single-gap gain. The nominal exit energy is 4.2 MeV per nucleon, about 874 MeV per ion."),
      limit:L("통과 시간과 동기 위상을 생략한 한 틈 계산입니다. 위상 조절로 Linac3 전체 출구 에너지를 예측할 수는 없습니다.",
        "This single gap neglects transit time and synchronous phase. It cannot predict the full linac output.")
    },
    foil:{
      title:L("박막을 지난 이온을 어떻게 고를까?","Selecting ions after the foil"),
      law:"Bρ = p/q   ·   Bρ₂/Bρ₁ ≈ q₁/q₂",
      value:({initial,q})=>initial+" / "+q+" = "+(initial/q).toFixed(3),
      explain:L("자기 강성 Bρ는 같은 운동량 p의 이온이 자석에서 얼마나 휘기 어려운지 나타냅니다. 29가에서 54가가 되면 필요한 자기 강성은 원래의 약 54%입니다.",
        "Magnetic rigidity Bρ sets the field needed for a given orbit. At equal momentum, going from 29+ to 54+ reduces rigidity to about 54% of its initial value."),
      test:L("출구 전하를 낮춰 보세요. 같은 자석에서 더 큰 반지름으로 휘어 선택한 궤도에서 벗어납니다. 54가에는 전자가 28개 남습니다.",
        "Lower the exit charge. At the same field the bending radius grows and the ion misses the selected orbit. A 54+ ion still carries 28 electrons."),
      limit:L("입사 전후 운동량이 같은 근사입니다. 실제 박막에서는 에너지 손실, 산란과 전하 분포가 생깁니다.",
        "The ratio neglects momentum loss, scattering and the charge distribution produced in the foil.")
    },
    leir:{
      title:L("전자 냉각으로 무엇이 줄어들까?","What does electron cooling reduce?"),
      law:"vₑ ≈ vᵢ   ·   γₑ ≈ γᵢ",
      value:()=>"Kₑ ≈ 511 keV × 4.2 / 931.5 ≈ 2.30 keV",
      explain:L("속도가 같으면 상대론적 인자 γ도 같습니다. K = (γ − 1)mc²에 전자와 핵자의 질량을 넣으면 입사 이온과 나란히 달릴 전자의 운동에너지를 추정할 수 있습니다.",
        "Matching speeds means matching Lorentz factors. Using K = (γ − 1)mc² for an electron and a nucleon estimates the electron energy for a co-moving beam."),
      test:L("냉각을 줄였다가 올리고 아래 두 빔의 폭을 비교하세요. 전자와의 상호작용은 이온의 평균 운동을 따라가면서 그 주변의 무작위 운동을 줄입니다.",
        "Vary the cooling and compare the two widths. Electrons follow the mean ion motion while reducing the spread about that mean."),
      limit:L("2.30 keV는 질량당 에너지로 추정한 속도 일치 조건입니다. 슬라이더는 그림의 퍼짐만 조절하며 전자총 전압이나 실측 냉각률이 아닙니다.",
        "2.30 keV is a velocity-matching estimate. The control scales the illustrated spread, not gun voltage or a measured cooling rate.")
    },
    ps:{
      title:L("번치를 나누면 입자 수도 늘어날까?","Does splitting create more ions?"),
      law:"N = nᵦ × Nᵢ",
      value:()=> "2 × Nᵢ = 4 × (Nᵢ / 2)",
      explain:L("전체 이온 수 N은 번치 수 nᵦ와 번치당 평균 이온 수 Nᵢ의 곱입니다. 손실 없이 균일하게 나누면 번치 수가 두 배가 될 때 한 번치당 입자 수는 반이 됩니다.",
        "Total population N is bunch count times mean ions per bunch. An equal, lossless split doubles the bunch count but halves each bunch population."),
      test:L("분할 전후의 두 봉우리와 네 봉우리를 비교하세요. RF 전압을 서서히 바꿔 기존 포획 영역 안에 두 개의 안정 영역을 만듭니다.",
        "Compare two peaks before and four after the split. Slowly changing RF voltages produces two stable regions inside each original bucket."),
      limit:L("모든 입자가 재포획되는 이상적인 분할입니다. 입자 손실이나 실제 종방향 분포는 포함하지 않습니다.",
        "The example assumes complete recapture. Losses and the actual longitudinal distribution are omitted.")
    },
    strip:{
      title:L("완전 박리가 필요한 이유","Why remove every remaining electron?"),
      law:"ρ / ρ₈₂ ≈ 82 / (q/e)",
      value:({q})=>"82 / "+q+" = "+(82/q).toFixed(4),
      explain:L("PS에서 SPS로 넘어갈 때 이온의 남은 전자를 제거합니다. 자기장과 운동량이 같으면 전자가 남은 이온은 기준 궤도보다 큰 반지름으로 휩니다.",
        "The PS–SPS transfer removes the remaining electrons. At fixed momentum and field an ion retaining electrons bends on a larger radius than the reference ion."),
      test:L("81가와 82가를 비교하세요. 전자가 하나만 남아도 같은 균일 자장에서 굽힘 반지름이 약 1.23% 커집니다.",
        "Compare 81+ and 82+. Even a single remaining electron increases the bending radius by about 1.23% in a uniform field."),
      limit:L("비율은 같은 운동량에서 계산한 국소 반지름입니다. 실제 이송선에서의 궤도 편차나 손실 위치를 뜻하지 않습니다.",
        "This local radius ratio at equal momentum is not an orbit offset or a prediction of loss locations.")
    },
    sps:{
      title:L("두 번치 열의 도착 간격","Timing the two bunch trains"),
      law:"Δt₁ = δ   ·   Δt₂ = 100 ns − δ",
      value:({delay})=>delay.toFixed(1)+" ns  /  "+(100-delay).toFixed(1)+" ns",
      explain:L("한 열에서 번치가 100 ns마다 올 때, 둘째 열을 δ만큼 늦추면 두 종류의 간격이 교대로 나타납니다. 둘이 같아지는 지점이 50 ns입니다.",
        "With a 100 ns input spacing, delaying the second train by δ gives two alternating gaps. They become equal at 50 ns."),
      test:L("25 ns에서는 25 ns와 75 ns가 번갈아 나옵니다. 50 ns로 맞추면 인접한 번치 사이의 간격이 균일해집니다.",
        "At a 25 ns delay the gaps alternate between 25 and 75 ns. At 50 ns the neighbouring gaps are uniform."),
      limit:L("한 열 내부의 간격만 계산합니다. SPS 전체의 빈 구간이나 추출 키커용 간격은 이 식에 포함되지 않습니다.",
        "This describes the train interior only, excluding inter-train gaps and extraction kicker gaps.")
    },
    lhc:{
      title:L("양성자 운동량에서 납 빔 에너지로","From proton momentum to lead-beam energy"),
      law:"pᵢ / A = pₚ × Z / A",
      value:({proton,perNucleon})=>proton.toFixed(3)+" × 82 / 208 ≈ "+perNucleon.toFixed(3)+" TeV/c",
      explain:L("같은 궤도와 자석 세기에서는 운동량과 전하의 비가 같습니다. 완전히 박리한 납은 양성자보다 전하가 82배이고 핵자 수는 208입니다.",
        "The same field and orbit require equal momentum per charge. A bare lead nucleus has 82 proton charges shared across 208 nucleons."),
      test:L("6.8 TeV/c에 맞추세요. 각 빔은 핵자당 약 2.68 TeV입니다. 반대 방향에서 같은 에너지로 충돌하므로 핵자 쌍의 질량중심 에너지는 약 5.36 TeV입니다.",
        "Set 6.8 TeV/c. Each beam has about 2.68 TeV per nucleon. Two equal counter-rotating beams give about 5.36 TeV in the nucleon-pair centre of mass."),
      limit:L("p는 운동량입니다. 에너지는 초상대론적 영역에서 E ≈ pc로 환산합니다. 실제 램프 시간이나 자석 전류를 제어하는 값은 아닙니다.",
        "Momentum p converts to energy via E ≈ pc at high energy. The control is not a ramp timer or magnet-current setting.")
    },
    ip:{
      title:L("핵의 겹침과 실험에서 측정하는 양","Overlap and measured observables"),
      law:"x = b / (2R)     ·     0 ≤ x ≤ 1",
      value:({b,area})=>"b/R = "+b.toFixed(2)+"    A / πR² = "+area.toFixed(1)+"%",
      explain:L("반지름 R이 같은 두 원의 교집합 면적을 한 원의 면적으로 나눕니다. b가 2R보다 작으면 비율은 (2/π)[acos x − x√(1−x²)]이고, 그 이상에서는 0입니다.",
        "Divide the intersection of two equal disks by the area of one. For b below 2R the fraction is (2/π)[acos x − x√(1−x²)]; otherwise it is zero."),
      test:L("b/R을 0부터 2까지 바꿔 보세요. 겹침은 100%에서 0%로 줄지만 측정된 입자 수나 중심도 백분위는 아닙니다.",
        "Sweep b/R from 0 to 2. Overlap falls from 100% to zero, but the result is neither a measured multiplicity nor a centrality percentile."),
      limit:L("핵 표면의 퍼짐과 핵자 위치 요동을 무시한 원판 모형입니다. 실험의 중심도 보정이나 글라우버 계산은 수행하지 않습니다.",
        "Sharp disks omit the nuclear skin and nucleon fluctuations. No Glauber calculation or experimental centrality calibration is performed.")
    },
    dump:{
      title:L("왜 비어 있는 구간이 필요할까?","Why leave a gap in the beam?"),
      law:L("키커 상승 시간 ≤ 빔 공백 3 µs","Kicker rise time ≤ 3 µs gap"),
      value:({protection})=>(protection?L("빔 허가 해제","Permit lost"):L("운전 종료","End of fill"))+" → MKD → MSD → MKB → TDE",
      explain:L("추출 키커의 자기장이 올라가는 동안 번치가 지나가면 충분히 꺾이지 않을 수 있습니다. 정상적인 동기 추출은 빔이 비어 있는 구간에 맞춰 자기장을 올립니다.",
        "A bunch passing while the extraction field rises could receive an incomplete kick. Normal synchronous extraction times the field rise to a gap in the beam."),
      test:L("덤프 요청을 바꿔 보세요. 정상 종료와 빔 허가 해제는 출발 신호가 다릅니다. 두 경우 모두 추출한 빔을 흡수체의 넓은 면적에 분산해야 합니다.",
        "Switch the request. End-of-fill and permit loss start differently, but both require spreading the extracted beam over the absorber."),
      limit:L("정상 동기 추출을 설명합니다. 비동기 오작동이나 보호 장치의 동작 지연을 모사하지 않으며 검출기 트리거와 독립적입니다.",
        "This depicts synchronous extraction, not asynchronous failures or protection delays. It is independent of detector triggers.")
    }
  };

  function open(step,refs,experiment){
    const lesson=lessons[step.id];
    byId("detailTitle").textContent=lesson.title;
    byId("studyIntro").textContent=step.intro+(experiment?" "+experiment:"");
    byId("law").textContent=lesson.law;
    byId("interpretation").textContent=lesson.explain;
    byId("studyTitle").textContent=L("운전 조건과 모형의 범위","Operating conditions and model limits");
    const rows=[[step.number,step.key],[L("도해에서 확인하기","Try it"),lesson.test],[L("근사와 한계","Limitations"),lesson.limit]];
    byId("study").querySelector("dl").replaceChildren(...rows.map(([name,body])=>{
      const entry=document.createElement("div");
      const term=document.createElement("dt"), description=document.createElement("dd");
      term.textContent=name;
      description.textContent=body;
      entry.append(term,description);
      return entry;
    }));
    byId("studyRefs").replaceChildren(...refs.map(([label,url])=>{
      const a=document.createElement("a");
      a.href=url;
      a.textContent=label+" ↗";
      return a;
    }));
  }

  function update(id,state){
    byId("worked").textContent=lessons[id].value(state);
  }
  return {open,update};
})();
