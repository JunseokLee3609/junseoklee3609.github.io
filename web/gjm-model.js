// Educational single-event models. Energies in GeV, angles in radians, geometry in m.
// Loading the catalogue does not require cmsGeometry; propagation happens only on input.
const gjmLabs = (() => {
  const {cos,sin,sinh,cosh,hypot,atan2,PI,sqrt}=Math;
  const range=(key,name,value,min,max,step,unit='')=>({key,name,value,min,max,step,unit});
  const choice=(key,name,options,value=0)=>({key,name,options,value});
  const f=(x,n=2)=>x.toFixed(n), wrap=x=>atan2(sin(x),cos(x));
  const sum=a=>a.reduce((s,x)=>s+x,0);
  const verdict=ok=>ok?'통과':'탈락';
  // Keep the live outcome in the accessible caption even when a slider affects a later stage.
  const report=(rows,note)=>rows.map(([title,text],i)=>[title,note[i]?`${text} ${note[i]}`:text]);
  const direction={
    projections:true,
    name:'전환점과 광자의 출발 방향',labels:['입사','전환','ECAL','PV 선택'],
    controls:[choice('convert','광자 경로',['비전환','쌍전환'],1),range('radius','전환 반경',30,5,105,5,'cm'),
      range('share','전자 몫',30,10,90,5,'%'),range('pv','선택 PV z',0,-30,30,2,'cm'),range('energy','광자 E',30,18,50,1,'GeV')],
    calculate({convert,radius,share,pv,energy}){
      const g=cmsGeometry, r=g.calo.EB[0][1],z=r/2,eta0=Math.asinh(z/r),phi=0;
      // Keep the measured cluster and the generated trajectory fixed when the assumed PV changes.
      const eta=Math.asinh((z-pv/100)/r),pt=energy/cosh(eta),ok=pt>=27;
      const ray=g.trace({pt:energy/cosh(eta0),eta:eta0,phi,q:0,stop:'ecal',radius:convert?radius/100:r});
      const v=ray.path.at(-1);
      const pair=convert?[-1,1].map((q,j)=>g.trace({origin:{...v,s:0},phi,q,eta:eta0,
        pt:ray.pt*(j?100-share:share)/100,stop:'ecal'})):[];
      const gap=convert?Math.abs(wrap(pair[0].ecal.phi-pair[1].ecal.phi))*r*100:0;
      const hits=sum(pair.map(p=>p.hits.length));
      const pointing=`선택한 PV에서 pₜ는 ${f(pt)} GeV입니다.`;
      return {r,z,eta0,pv:pv/100,ray,pair,v,eta,energy,pt,ok,gap,hits,captions:report([
        [`${energy} GeV · 중성 입사선`, `기준 충돌점에서 ECAL까지 직진하면 z = ${f(z*100,1)} cm입니다. ${convert?`반경 ${radius} cm에서 e⁻에 ${share}%를 줍니다.`:'트래커에 하전 입자 히트가 없습니다.'}`],
        convert?[`e⁻ ${f(energy*share/100,1)} · e⁺ ${f(energy*(100-share)/100,1)} GeV`,`${g.field} T에서 두 전하가 반대로 휩니다. 전환 뒤 검출층 교차는 총 ${hits}회입니다.`]:['비전환 광자','물질에서 쌍이 생기지 않아 반경과 분배 설정을 쓰지 않습니다.'],
        [`ECAL 입사점 간격 ${f(gap)} cm`,convert?'두 입사점의 원호 거리입니다. 한 슈퍼클러스터에 에너지를 모두 모았다고 가정합니다.':'하나의 입사점입니다. 광자가 ECAL 안에서 일으키는 샤워는 따로 그리지 않았습니다.'],
        [`η = ${f(eta,3)} · pₜ = ${f(pt)} GeV`, `PV z = ${pv} cm에서 고정된 샤워 중심을 봅니다. 예시 pₜ ≥ 27 GeV 조건 ${verdict(ok)}. 실제 전환점이 움직인 것은 아닙니다.`]
      ],[pointing,pointing,pointing,`입사점 간격은 ${f(gap)} cm입니다.`])};
    }
  };
  const shape={
    name:'결정 에너지에서 R9와 샤워 폭까지',labels:['결정','3×3','슈퍼클러스터','폭'],
    controls:[range('seed','중심',20,12,36,1,'GeV'),range('side','φ 이웃',2,0,10,.5,'GeV'),
      range('edge','η 바깥',1,0,10,.5,'GeV'),range('wing','별도 군집',1,0,10,.5,'GeV')],
    calculate({seed,side,edge,wing}){
      const cells=Array.from({length:25},(_,i)=>{
        const x=i%5-2,y=2-Math.floor(i/5);
        const e=x===0&&y===0?seed:x===1&&y===0?side:x===0&&y===2?edge:Math.abs(x)+Math.abs(y)===1?2:0;
        return {x,y,e,inner:Math.abs(x)<=1&&Math.abs(y)<=1};
      });
      const e5=sum(cells.map(d=>d.e)),e3=sum(cells.filter(d=>d.inner).map(d=>d.e)),raw=e5+wing,r9=e3/raw;
      for(const d of cells)d.w=d.e?Math.max(0,4.7+Math.log(d.e/e5)):0;
      const weights=sum(cells.map(d=>d.w)),mean=sum(cells.map(d=>d.w*d.y))/weights;
      const width=.0174*sqrt(sum(cells.map(d=>d.w*(d.y-mean)**2))/weights);
      const compact=`R9 ${f(r9,3)}로 예시 조건 ${verdict(r9>=.9)}.`;
      return {cells,seed,wing,e3,e5,raw,r9,mean,width,ok:r9>=.9,captions:report([
        [`5×5 합 ${f(e5,1)} GeV`, `가장 큰 결정은 ${seed} GeV입니다. 위쪽은 η, 오른쪽은 φ가 커지는 방향입니다.`],
        [`중심 3×3 합 ${f(e3,1)} GeV`,`바깥 테두리에 ${f(e5-e3,1)} GeV가 있어도 3×3 합에 들어가지 않습니다.`],
        [`R9 = ${f(e3,1)} / ${f(raw,1)} = ${f(r9,3)}`,`5×5 밖의 ${f(wing,1)} GeV까지 분모에 포함합니다. 예시 R9 ≥ 0.90 조건 ${verdict(r9>=.9)}.`],
        [`η 폭 ≈ ${f(width,4)}`,`로그 가중 중심은 씨앗에서 ${f(mean)}칸 위입니다. 별도 군집은 폭 계산에서 빠집니다. 폭과 R9만으로 π⁰를 확정할 수 없습니다.`]
      ],[compact,compact,`η 폭은 ${f(width,4)}입니다.`,compact])};
    }
  };
  const identification={
    name:'전자 배제와 광자 격리',labels:['후보','H/E','격리','전자 배제'],
    controls:[choice('match','트랙 가설',['트랙 없음','전환 쌍','직접 전자']),range('had','HCAL',1,0,4,.1,'GeV'),
      range('charged','하전 pₜ',1,0,6,.5,'GeV'),range('offset','하전 ΔR',.2,.05,.45,.01),range('rho','ρ',10,0,30,1,'GeV')],
    calculate({match,had,charged,offset,rho}){
      const he=had/30,inside=offset<.3,neutral=Math.max(0,2.5-rho*.1),iso=(inside?charged:0)+neutral;
      const tests=[he<.05,iso<3,match!==2];
      const failed=['H/E','격리','전자 배제'].filter((_,i)=>!tests[i]);
      const result=failed.length?failed.join('·')+' 탈락':'세 조건 통과';
      const status=`H/E ${f(he,3)}, 격리 ${f(iso,1)} GeV · ${result}.`;
      const track=['트랙 없음','전환 쌍','직접 전자'][match];
      return {match,had,charged,offset,rho,he,inside,neutral,iso,tests,result,captions:report([
        ['30 GeV 전자기 후보',`샤워 자체를 제외하고 주변을 살핍니다. ${['트랙이 없더라도 겹친 두 광자일 수 있습니다.','두 트랙은 전환점과 연결됩니다.','가장 안쪽 픽셀부터 이어진 트랙이 전환점과 연결되지 않습니다.'][match]}`],
        [`H/E = ${f(had,1)} / 30 = ${f(he,3)}`,`HCAL 비율 0.05 미만 조건 ${verdict(tests[0])}. 작은 값은 전자에서도 나옵니다.`],
        [`격리합 ${f(iso,1)} GeV`,`하전 후보는 원뿔 ${inside?'안':'밖'}입니다. 중성 성분은 2.5 − ${f(rho*.1,1)}를 0 이상으로 제한해 ${f(neutral,1)} GeV입니다.`],
        [result,`${match===1?'전환 쌍은 직접 전자로 세지 않습니다.':match===2?'직접 전자와 일치해 배제합니다.':'트랙 조건은 통과합니다.'} 통과해도 고립된 π⁰ 붕괴와 혼동할 수 있습니다.`]
      ],[status,`${track} · 격리 ${f(iso,1)} GeV · ${result}.`,`${track} · H/E ${f(he,3)} · ${result}.`,`ΔR ${f(offset)}, H/E ${f(he,3)}, 격리 ${f(iso,1)} GeV.`])};
    }
  };

  // E-scheme: calculate y from the *merged* four-vector, not from its direction.
  function particle(name,type,pt,eta,phi){
    return {name,type,pt,eta,y:eta,phi:wrap(phi),x:pt*cos(phi),v:pt*sin(phi),z:pt*sinh(eta),e:pt*cosh(eta),mass:0};
  }
  function merge(a,b){
    const x=a.x+b.x,v=a.v+b.v,z=a.z+b.z,e=a.e+b.e,pt=hypot(x,v);
    return {name:(a.name+b.name).split('').sort().join(''),pt,x,v,z,e,phi:atan2(v,x),
      y:.5*Math.log((e+z)/(e-z)),eta:Math.asinh(z/pt),mass:sqrt(Math.max(0,e*e-pt*pt-z*z))};
  }
  function cluster({radius,angle,offset=0,soft=15,boundary=0},four){
    const base=boundary?0:PI-.09;
    const inputs=[particle('A','하전 강입자',50,0,base),particle('B','광자',soft,offset,base+angle)];
    if(four)inputs.push(particle('C','중성 강입자',24,.55,base+1.25),particle('D','하전 강입자',6,.65,base+1.42));
    const active=inputs.slice(),jets=[],steps=[];
    while(active.length){
      const distances=[];
      for(const [i,a] of active.entries()){
        distances.push({a,d:1/a.pt**2});
        for(const b of active.slice(i+1)){
          const dr=hypot(a.y-b.y,wrap(a.phi-b.phi));
          distances.push({a,b,dr,d:(dr/radius)**2/Math.max(a.pt,b.pt)**2});
        }
      }
      // Rotation across ±π can shift equal distances by a few ulps.
      // Resolve a numerical tie in favour of the beam, then in input order.
      distances.sort((a,b)=>a.d-b.d);
      const limit=distances[0].d*(1+128*Number.EPSILON);
      const beam=distances.findIndex(d=>!d.b&&d.d<=limit);
      if(beam>0)distances.unshift(...distances.splice(beam,1));
      const {a,b}=distances[0],out=b?merge(a,b):a;
      steps.push({before:active.slice(),done:jets.slice(),distances,a,b,out});
      active.splice(active.indexOf(a),1);
      if(b){active.splice(active.indexOf(b),1);active.push(out);}else jets.push(a);
    }
    return {inputs,jets,steps,base,radius};
  }
  const jetRadius=range('radius','R',.4,.1,.8,.05);
  const jetAngle=range('angle','A–B Δφ',.18,.02,.9,.02,'rad');
  const antikt={
    name:'anti-kₜ 최소 거리 경주',labels:['1차','2차','3차','4차'],
    controls:[choice('boundary','방위각 원점',['±π 경계','가운데']),jetRadius,jetAngle,range('soft','B pₜ',15,5,40,1,'GeV')],
    calculate(x){
      const s=cluster(x,true);
      const ab=`φ 차이 ${f(x.angle)}, R ${x.radius}, B ${x.soft} GeV.`;
      return {...s,captions:s.steps.map(({a,b,distances,out},i)=>[
        (b?`${a.name} + ${b.name} 병합`:`${a.name} 제트 확정`)+` · ${f(out.pt,2)} GeV`,
        `${i===0?(x.boundary?'중앙에 놓은 사건입니다. ':'±π 경계를 넘어 짧은 호로 잽니다. '):''}${distances.length}개 거리 중 최솟값은 ${f(distances[0].d*1e6,2)} × 10⁻⁶ GeV⁻²입니다. `+
        (b?`ΔR = ${f(distances[0].dr,3)}. 합친 뒤 거리를 다시 구합니다.`:i===3?`최종 ${s.jets.length}개 제트입니다.`:'빔 거리가 가장 작아 목록에서 뺍니다.')+(i>0?' '+ab:'')
      ])};
    }
  };
  const mass={
    name:'PF 성분과 제트 질량',labels:['PF 후보','벡터합','질량','성분'],
    controls:[jetRadius,jetAngle,range('offset','B η',0,-.6,.6,.05),range('soft','B pₜ',15,5,40,1,'GeV')],
    calculate(x){
      const s=cluster({...x,boundary:1},false),jet=s.jets.find(j=>j.name.includes('A'));
      const same=jet.name.includes('B'),frac=s.inputs[0].e/jet.e,dr=hypot(x.angle,x.offset);
      const membership=`R ${x.radius}에서 ${jet.name} 제트입니다.`;
      return {...s,jet,frac,dr,same,captions:report([
        [`ΔR = ${f(dr,3)} · R = ${x.radius}`,same?'두 후보가 같은 제트에 들어갑니다.':'A와 B는 다른 제트입니다. A가 든 제트만 계산합니다.'],
        [`pₜ = ${f(jet.pt)} GeV`,`(pₓ, pᵧ, pz) = (${f(jet.x)}, ${f(jet.v)}, ${f(jet.z)}) GeV입니다. 각 성분을 먼저 더합니다.`],
        [`m = ${f(jet.mass,3)} GeV`,`E = ${f(jet.e)} GeV, |p| = ${f(hypot(jet.pt,jet.z))} GeV입니다. ${same?'두 입자가 다른 방향이라 질량이 생깁니다.':'질량을 0으로 둔 한 후보만 남았습니다.'}`],
        [`하전 강입자 ${f(frac*100,1)}% · 광자 ${f(100-frac*100,1)}%`,'에너지로 나눈 비율입니다. 횡운동량 비율이나 파톤의 종류를 뜻하지 않습니다.']
      ],[`질량은 ${f(jet.mass)} GeV입니다.`,membership,membership,membership])};
    }
  };
  const response={
    name:'겹친 충돌과 제트 응답',labels:['겹침','입자 선택','JEC','JER'],
    controls:[choice('scheme','입자 선택',['모두','CHS','가중 예'],1),range('extra','추가 하전',8,0,20,1,'GeV'),
      range('neutral','추가 중성',5,0,15,1,'GeV'),range('scale','평균 응답',.8,.7,1,.01),range('sf','폭 비율',1.2,1,1.5,.05)],
    calculate({scheme,extra,neutral,scale,sf}){
      // All components are collinear. Fixed illustrative offsets, not a second full pileup removal.
      const parts=[50,extra,neutral],selected=[50,scheme?0:extra,scheme===2?neutral*.2:neutral];
      const offset=[13,5,1][scheme],raw=sum(parts),kept=sum(selected),corrected=(kept-offset)/scale;
      const smeared=60+sf*(corrected-60);
      const after=`JEC ${f(corrected)} → MC ${f(smeared)} GeV.`;
      return {parts,selected,raw,kept,offset,scale,sf,corrected,smeared,captions:report([
        [`측정 합 ${f(raw,1)} GeV`,`주 충돌에서 50 GeV, 다른 충돌에서 하전 ${extra} GeV와 중성 ${neutral} GeV가 같은 방향에 겹쳤습니다.`],
        [`선택 후 ${f(kept,1)} GeV`,['모든 후보를 그대로 씁니다.','다른 꼭짓점의 하전 후보를 뺍니다. 중성 입자는 남습니다.','다른 꼭짓점의 하전 입자를 빼고 추가 중성 입자에만 0.2를 곱한 모형입니다.'][scheme]],
        [`JEC 후 ${f(corrected)} GeV`,`이 선택에 남는 평균 오프셋 ${offset} GeV를 뺀 뒤 응답 ${f(scale)}로 나눕니다. 예시 60 GeV 이상 조건 ${verdict(corrected>=60)}.`],
        [`모의실험에서 ${f(smeared)} GeV`,`대응하는 생성 제트 60 GeV와의 차이 ${f(corrected-60)} GeV를 ${f(sf)}배로 벌립니다. 데이터에 이 변환을 적용하지 않습니다.`]
      ],[after,after,`폭 보정 뒤에는 ${f(smeared)} GeV입니다.`,`선택 전 ${f(raw,1)} GeV, 오프셋 ${offset} GeV입니다.`])};
    }
  };
  const background={
    name:'PbPb 배경과 광자–제트 균형',labels:['밀도','면적','차감','균형'],
    controls:[range('rho','중앙 밀도',100,40,180,5,'GeV'),range('radius','R',.4,.2,.6,.05),
      range('raw','원시 pₜ',100,80,170,5,'GeV'),range('spread','밀도 오차',10,0,30,1,'GeV')],
    calculate({rho,radius,raw,spread}){
      const patches=[-14,5,0,95,-6].map(d=>rho+d),density=patches.slice().sort((a,b)=>a-b)[2];
      const area=PI*radius**2,sub=density*area,corr=raw-sub,err=spread*area,xj=corr/60;
      const result=corr<=0?'양의 제트 없음':corr<60?'광자보다 작음':'광자 이상';
      const residual=`차감 결과 ${f(corr)} ± ${f(err)} GeV.`;
      return {patches,density,radius,raw,area,sub,corr,err,xj,result,captions:report([
        [`중앙값 ρ = ${density} GeV`,`같은 면적의 다섯 영역에서 pₜ/A를 정렬합니다. 가장 큰 값 ${density+95} GeV 하나만으로 배경을 정하지 않습니다.`],
        [`면적 ≈ ${f(area,3)} · 배경 ${f(sub)} GeV`,`R = ${radius}인 원을 가정합니다. 밀도 오차 ±${spread} GeV는 차감량 ±${f(err)} GeV에 해당합니다.`],
        [`차감 후 ${f(corr)} GeV`,`원시 값 ${raw} GeV에서 ${f(sub)} GeV를 뺍니다. 음수라면 물리적인 음의 운동량이 아니라 과차감입니다.`],
        [corr>0?`xⱼγ = ${f(xj,3)} · ${result}`:result,'반대편 60 GeV 광자가 기준입니다. 배경 추정만 바꿔도 비가 변하므로 한 사건의 소광량을 읽을 수 없습니다.']
      ],[residual,residual,`밀도 오차 기여는 ±${f(err)} GeV입니다.`,residual])};
    }
  };

  // A single momentum-conserving family. Only the recoil changes with the truth hypothesis.
  const vec=(x,y)=>({x,y,mag:hypot(x,y)});
  const add=(a,b)=>vec(a.x+b.x,a.y+b.y),times=(a,k)=>vec(a.x*k,a.y*k);
  const xy=a=>`(${f(a.x,1)}, ${f(a.y,1)})`;
  const missed=choice('missed','뮤온 재구성',['뮤온 측정','뮤온 누락']);
  const truth=choice('truth','생성 불균형',['비가시 0','비가시 20'],1);
  const jetScale=value=>range('scale','제트 응답',value,.5,1.3,.05);
  function balance({missed=0,truth=1,scale=1,factor=1,shift=0}){
    const invisible=vec(-12*truth,-16*truth),trueJet=vec(50,0),mu=vec(-16,-8),u=vec(-2,4);
    const recoil=times([trueJet,mu,u,invisible].reduce(add),-1);
    const input=[times(trueJet,scale),recoil,times(mu,1-missed),u];
    const visible=input.reduce(add),missing=times(visible,-1),scalar=sum(input.map(p=>p.mag));
    const delta=times(input[0],factor-1),du=times(u,shift/100);
    const type1=add(missing,times(delta,-1)),varied=add(type1,times(du,-1));
    return {missed,scale,truth,invisible,mu,input,visible,missing,scalar,factor,delta,du,type1,varied};
  }
  const met={
    name:'보이는 벡터와 빠진 벡터',labels:['입자','벡터합','부호 반전','원인'],
    controls:[truth,missed,jetScale(1)],
    calculate(x){
      const s=balance(x);
      return {...s,captions:[
        [`ΣEₜ ≈ ${f(s.scalar,1)} GeV`,`질량을 무시하고 길이를 더합니다. 뮤온은 ${x.missed?'누락됐습니다.':'한 번만 셉니다.'} 제트 A의 측정값은 ${f(s.input[0].mag,1)} GeV입니다.`],
        [`보이는 합 ${xy(s.visible)} GeV`,'두 제트, 뮤온, 비군집 성분 U를 겹치지 않게 더합니다. 제트 안의 입자를 다시 더하지 않습니다.'],
        [`MET = ${f(s.missing.mag)} GeV`,`빠진 벡터는 ${xy(s.missing)} GeV입니다. 크기에는 부호가 없지만 두 성분에는 부호가 있습니다.`],
        [`생성 불균형 ${xy(s.invisible)} GeV`,`측정과 생성 벡터의 차이는 ${xy(add(s.missing,times(s.invisible,-1)))} GeV입니다. 예시 MET ≥ 30 GeV 조건 ${verdict(s.missing.mag>=30)}.`]
      ]};
    }
  };
  const correction={
    name:'제트 보정을 MET에 전파하기',labels:['보정 전','제트 변화','전파','U 변동'],
    controls:[missed,jetScale(.8),range('factor','제트 배율',1.25,.8,1.6,.05),range('shift','U 변동',0,-50,50,5,'%')],
    calculate(x){
      const s=balance(x);
      const after=`U 변동까지 반영하면 ${xy(s.varied)} GeV입니다.`;
      return {...s,captions:report([
        [`원시 MET ${f(s.missing.mag)} GeV`,`보이는 합 ${xy(s.visible)} GeV의 반대입니다. U = (−2, 4) GeV도 이미 포함됩니다.`],
        [`Δ제트 ${xy(s.delta)} GeV`,`A의 pₜ를 ${f(s.input[0].mag,1)}에서 ${f(s.input[0].mag*x.factor,1)} GeV로 바꿉니다. 나머지 제트는 고정합니다.`],
        [`전파 후 ${xy(s.type1)} GeV`,`빠진 벡터에서 제트 변화량을 뺍니다. 크기는 ${f(s.missing.mag)} → ${f(s.type1.mag)} GeV입니다.`],
        [`U 변동 후 ${f(s.varied.mag)} GeV`,`ΔU = ${xy(s.du)} GeV까지 빼면 ${xy(s.varied)} GeV입니다. 예시 MET ≥ 20 GeV 조건 ${verdict(s.varied.mag>=20)}.`]
      ],[after,after,after])};
    }
  };
  const significance={
    name:'방향에 따라 달라지는 MET 유의도',labels:['측정','분해능','표준화','비교'],
    controls:[missed,jetScale(1),range('jet','제트 σₓ',6,0,24,1,'GeV'),range('soft','U 각 축 σ',8,4,18,1,'GeV')],
    calculate(x){
      const s=balance(x),sx=hypot(x.jet,x.soft),sy=x.soft;
      const nx=s.missing.x/sx,ny=s.missing.y/sy,score=nx*nx+ny*ny,p=Math.exp(-score/2);
      const summary=`이 사건의 S는 ${f(score)}입니다.`;
      return {...s,sx,sy,nx,ny,score,p,captions:report([
        [`MET ${f(s.missing.mag)} GeV`,`벡터 ${xy(s.missing)} GeV를 실제 불균형이 0인 가설과 비교합니다.`],
        [`σₓ = ${f(sx)} · σᵧ = ${f(sy)} GeV`,`x축 제트 오차 ${x.jet} GeV와 등방적인 U 오차 ${x.soft} GeV를 독립으로 놓습니다. 타원은 S = 1과 4입니다.`],
        [`표준화 좌표 (${f(nx)}, ${f(ny)})`,`각 성분을 해당 축의 표준편차로 나눕니다. 기여는 각각 ${f(nx*nx)}, ${f(ny*ny)}입니다.`],
        [`S = ${f(score)} · ${score>=6?'S ≥ 6':'S < 6'}`,`가우스 모형의 두 자유도 꼬리 확률은 ${p<.0001?'< 0.01':f(p*100,2)}%입니다. 중성미자가 있을 확률이 아닙니다.`]
      ],[summary,summary])};
    }
  };
  return {'photon-direction':direction,'photon-shape':shape,'photon-id':identification,'jet-antikt':antikt,
    'jet-mass':mass,'jet-response':response,'jet-background':background,'met-balance':met,
    'met-correction':correction,'met-significance':significance};
})();
