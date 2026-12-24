// References and scope of each reduction: cms-detector.qmd and cms-trigger-muon.qmd.
// A focus determines which part of the flight gets more screen time.
// Only the particle model determines the end of the trajectory.
function detectorFlight(state,stage,t){
  const {focus,stop,ends}=state;
  const firstScene=focus&&stage===focus.first;
  // If the particle showers before the selected layer, show that shower instead.
  if(firstScene)stage=Math.min(stage,stop);
  let current=Math.min(stage,stop);
  let progress=stage>stop?1:t;
  const leadIn=firstScene&&stage>0;
  const followThrough=focus&&stage===focus.end-1&&stage<stop;
  if(leadIn||followThrough){
    const enter=leadIn ? .22 : 0;
    const leave=followThrough ? .54 : 1;
    if(t<enter){
      const distance=ends[stage-1]*t/enter;
      current=ends.findIndex(end=>distance<=end);
      const start=ends[current-1]??0;
      progress=(distance-start)/(ends[current]-start);
    }else if(t>leave){
      const tail=(t-leave)/(1-leave);
      const next=stage+1;
      const exit=stop===3 ? 1 : .58;
      const distance=ends[stage]+(ends[stop]-ends[stage])*Math.min(1,tail/exit);
      current=next;
      while(current<stop&&distance>ends[current])current++;
      const start=ends[current-1];
      progress=(distance-start)/Math.max(1e-9,ends[current]-start);
      if(current===stop&&stop<3)progress=tail>=exit?tail:progress*.58;
    }else progress=(t-enter)/(leave-enter);
  }
  const absorbed=current===stop&&stop<3;
  const u=absorbed?Math.min(1,progress/.58):progress;
  const start=ends[current-1]??0;
  const distance=u>=1?ends[current]:start+(ends[current]-start)*u;
  return {current,progress,absorbed,u,distance};
}

const scopeLabs = (()=>{
  const slider=(key,name,min,max,value,step=1,unit='')=>({key,name,min,max,step,value,unit});
  const choice=(key,name,options,value=0)=>({key,name,options,value});
  const pass=ok=>ok?'통과':'탈락';
  // CDS identifier suffix, credit and literal photograph subject (not event data).
  const parts={
    pixel:['Pixel','TRACKER-2008-001-7','','픽셀 배럴 시제품','실리콘에서 모은 전하를 작은 화소별로 읽어 충돌점 근처의 두 좌표를 잰다.'],
    strip:['Strip','TRACKER-2008-003-1','M. Brice','스트립 모듈','긴 전극을 따라 모인 전하로 스트립에 수직인 좌표를 잰다.'],
    ecal:['ECAL','ECAL-2008-042-29','M. Brice','전자기 열량계 배럴','전자기 샤워가 텅스텐산납 결정에서 만든 섬광을 읽는다.'],
    hcal:['HCAL','HCAL-2008-001-1','M. Brice','강입자 열량계 배럴','흡수체 사이의 섬광판에서 강입자 샤워의 일부를 표본 추출한다.'],
    coil:['Solenoid','MAGNET-2008-003-1','Michael Hoch','열 차폐판 설치 전의 자석','코일 안의 3.8 T 자기장이 하전 입자를 휘게 한다. 코일은 히트를 읽지 않는다.'],
    iron:['Yoke','MAGNET-2008-001-1','M. Brice','자석과 철 요크','철을 따라 자기력선이 돌아온다. 철은 뮤온 검출층 사이의 흡수체이기도 하다.'],
    dt:['DT','MUON-2008-003-5','J. Puerta-Pelayo','배럴 드리프트 튜브 제작','기체 속 전자가 와이어까지 이동한 시간을 거리로 바꾼다.'],
    csc:['CSC','MUON-2015-001-5','Jesse Heilman','엔드캡 CSC 정비','와이어와 음극 스트립에 유도된 전하로 통과 위치를 잰다.'],
    rpc:['RPC','MUON-2008-002-3','J. Puerta-Pelayo','엔드캡 RPC 배치','저항판 사이의 얇은 기체층에서 빠른 신호를 얻어 빔 교차를 구분한다.'],
    gem:['GEM','MUON-2019-001-1','Marzena Lapka','GEM 지하 반입 준비','미세한 구멍의 강한 전기장에서 전자를 증폭한다. GE1/1은 첫 CSC 앞에 있다.'],
    hf:['HF','HCAL-2008-003-9','M. Brice','전방 열량계 반입','빔 축에 가까운 샤워가 석영 섬유에 남긴 체렌코프광을 잰다.']
  };
  const detector={
    name:'CMS 안에서 입자가 남긴 흔적',projections:true,parts,
    labels:['트래커','ECAL','HCAL','뮤온 계통'],
    controls:[choice('species','입자',['μ⁺','μ⁻','광자','π⁺']),slider('eta','방향 η',-2.4,2.4,.4,.1),slider('pt','pₜ',5,50,12,1,'GeV')],
    calculate({species,eta,pt},focus=null){
      const q=[1,-1,0,1][species],stop=[3,3,1,2][species],phi=.83;
      // In the overlap a ray can cross both barrel and endcap stations.
      const stations=cmsGeometry.mb.length+cmsGeometry.me.length;
      const track=cmsGeometry.trace({pt,q,eta,phi,stop:'muon',stations});
      const {path,ecal,hcal,hits,chambers}=track;
      const last=path.at(-1).s;
      // Use a monotone path coordinate even in the approximate barrel/endcap cracks.
      const ec=ecal?.s??Math.min(1.29,3.15/Math.abs(Math.sinh(eta)));
      const hc=hcal?.s??Math.min(1.77,3.88/Math.abs(Math.sinh(eta)));
      const ends=[Math.min(ec*.97,1.13,2.8/Math.abs(Math.sinh(eta))),ec,Math.max(ec,hc),last];
      const theta=2*Math.atan(Math.exp(-eta))*180/Math.PI;
      const radius=q?pt/(.3*cmsGeometry.field):null;
      const e=ecal?.region??'경계',h=hcal?.region??'경계';
      const captions=[
        [q?'트래커 교점 '+hits.length+'개 · ρ = '+radius.toFixed(2)+' m':'전환하지 않은 광자 · 히트 없음',
          q?'전하 부호를 바꾸면 휘는 방향이, pₜ를 바꾸면 곡률이 달라진다.':'점선은 추정한 비행 방향이다. 광자가 전자쌍으로 전환하는 경우는 제외했다.'],
        ['ECAL · '+e,stop===1?'전자기 샤워가 여기서 시작한다. 이후에는 원래 광자의 궤적을 그리지 않는다.':'이 예에서는 작은 에너지만 남기고 통과한다.'],
        [stop===1?'ECAL에서 종료':'HCAL · '+h,stop===1?'이 광자의 샤워는 ECAL 안에 갇힌다고 가정했다.':stop===2?'이 파이온은 HCAL에서 강한 상호작용으로 샤워를 만든다.':'뮤온은 대체로 이온화로 적은 에너지를 잃고 계속 나아간다.'],
        [stop===3?'뮤온 스테이션 교점 '+chambers.length+'개':'뮤온 계통까지 도달하지 않음',stop===3?'η를 바꾸면 배럴과 엔드캡 중 어느 쪽을 지나는지 바뀐다. 점은 이상적인 면과의 교점이다.':'실제 검출기에서는 샤워 누출이나 파이온의 비행 중 붕괴도 가능하다.']
      ];
      return {...track,stop,ends,theta,radius,captions,focus};
    }
  };
  // CMSSW_14_0_14, PtAssignmentEngineAux2017.cc: lower edges in 1/60 degree units.
  const edges=[
    [...Array.from({length:70},(_,i)=>i),71,72,73,74,75,76,77,79,80,81,83,84,86,87,89,91,92,94,
      96,98,100,102,105,107,110,112,115,118,121,124,127,131,135,138,143,147,152,157,162,168,
      174,181,188,196,204,214,224,235,247,261,276,294,313,336,361,391,427,470],
    [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,20,21,23,25,28,31,34,39,46,55,68,91,136],
    [0,1,2,3,4,6,8,10,12,16,20,25,31,46,68,136]
  ];
  // CMSSW_14_0_14, L1Trigger/L1TMuonEndCap/interface/TrackTools.h:
  // calc_theta_deg_from_int. The LUT and HLT use a representative direction.
  function endcap(bits,pt,thetaCode=45){
    const degrees=8.5+thetaCode*(45-8.5)/128;
    const eta=-Math.log(Math.tan(degrees*Math.PI/360));
    // The LUT input gives only |Δφ|, not a fitted momentum. Project a straight
    // reference ray there; never infer a curvature from an unsigned difference.
    const {path,hits,chambers}=cmsGeometry.trace({q:-1,pt,eta,phi:0,stop:'muon'});
    const stations=cmsGeometry.me.map(([z,lo,hi],i)=>({
      z,lo,hi,used:bits==null?null:bits[i]==='1',
      hit:chambers.find(h=>h.meIndex===i)
    }));
    return {degrees,path,hits,stations};
  }
  const lut={
    name:'EMTF · 30비트 주소 만들기',labels:['스테이션 차이','비선형 구간','주소 조립','표 조회'],
    controls:[slider('ab','|Δφ₁₂|',0,511,70),slider('bc','|Δφ₂₃|',0,255,21),slider('cd','|Δφ₃₄|',0,255,9)],
    calculate({ab,bc,cd}){
      const raw=[ab,bc,cd],bins=raw.map((n,i)=>edges[i].findLastIndex(v=>v<=n));
      const ranges=bins.map((b,i)=>[edges[i][b],(edges[i][b+1]??(i?256:512))-1]);
      // Other encoded fields fixed for the exercise; not an event or a conditions payload.
      const address=(1<<29)|(42<<21)|(1<<20)|(2<<18)|(1<<17)|(1<<16)|(bins[2]<<12)|(bins[1]<<7)|bins[0];
      const hex='0x'+address.toString(16).padStart(8,'0').toUpperCase();
      return {raw,bins,ranges,address,hex,view:endcap('1111',Infinity),captions:[
        ['네 스테이션 · mode 15','슬라이더 한 칸은 1/60°다. 세 쌍에 서로 다른 비트 수를 배정한다.'],
        ['압축 코드 '+bins.join(' / '),'구간의 양 끝을 포함한다. 같은 구간 안에서는 각도가 바뀌어도 주소는 같다.'],
        [hex+' · 30비트','하위 16비트를 세 코드로 채운다. 나머지 14비트는 이 실습에서 고정했다.'],
        ['조회할 행 '+address,'이 주소에서 저장된 회귀 출력을 읽는 과정이다. 실제 LUT 내용이 없으므로 pₜ 값은 추정하지 않는다.']
      ]};
    }
  };
  const modes=[15,14,13,12,11,10,9,7,6,5,3];
  const quality={
    name:'EMTF quality와 μGT 조건',labels:['스테이션','quality','마스크','후보 판정'],
    controls:[choice('modeIndex','스테이션 조합',modes.map(n=>'M'+n),4),
      choice('promote','mode 7 보정',['보정 끔','보정 켬']),choice('maskIndex','허용 quality',['0xF000','0xFF00']),
      slider('theta','θ 코드',1,100,45),slider('hw','hwPt',35,65,49)],
    calculate({modeIndex,promote,theta,maskIndex,hw}){
      const mode=modes[modeIndex],bits=mode.toString(2).padStart(4,'0');
      const base=({15:15,14:14,13:13,12:7,11:12,10:10,9:9,7:11,6:6,5:5,3:4})[mode];
      const boosted=promote&&mode===7&&theta<=50;
      const qual=boosted?12:theta>88?base>>2:base;
      const mask=[0xf000,0xff00][maskIndex],bit=(mask>>qual)&1,pt=(hw-1)*.5;
      const ok=!!bit&&pt>=22;
      return {mode,bits,theta,base,qual,mask,bit,pt,ok,view:endcap(bits,pt,theta),captions:[
        ['mode '+mode+' = '+bits,'왼쪽부터 스테이션 1, 2, 3, 4의 사용 여부다. 같은 개수의 스테이션도 조합에 따라 다르다.'],
        ['기본값 '+base+' → quality '+qual,boosted?'mode 7이고 θ 코드가 50 이하여서 12로 올렸다.':theta>88?'θ 코드가 88을 넘어 기본값을 4로 나눈 몫을 쓴다.':'version 2 대응표의 기본값을 쓴다. θ는 각도의 정수 코드다.'],
        ['마스크의 '+qual+'번 비트 = '+bit,'맨 오른쪽이 0번이다. 이 실습은 μGT로 전달된 quality가 그대로라고 가정한다.'],
        ['예시 조건 '+pass(ok),'pₜ = '+pt+' GeV. 22 GeV 이상과 허용 비트를 모두 요구한다. 실제 메뉴 전체의 L1 Accept는 아니다.']
      ]};
    }
  };
  const hlt={
    name:'HLT_IsoMu24_v24 · 후보 한 개 추적',
    labels:['L1 seed','L2 연결','L3 선택','트랙 격리'],
    controls:[
      choice('seed','L1_SingleMu22',['seed 통과','seed 실패']),
      choice('link','L3 후보의 연결',['L2 연결','L2 없음 · L1 매칭','L2 참조 누락']),
      slider('stations','L1 매칭 시 스테이션',0,4,2),
      slider('pt','L3 pₜ',18,36,25,.5,'GeV'),
      slider('sum','주변 Σpₜ',0,8,3.4,.1,'GeV')
    ],
    calculate({seed,link,stations,pt,sum}){
      // One L3 candidate. A link to an unselected L2 never retries L1 matching.
      const fallback=link===1;
      const matched=link===0||(fallback&&stations>=2);
      const l3=matched&&pt>=24;
      // Compare in tenths of GeV so the strict boundary survives decimal input.
      const iso=!seed&&l3?sum/pt:null;
      const ok=iso!==null&&Math.round(sum*10)*100<14*Math.round(pt*10);
      const status=[pass(!seed),'미실행','미실행','미실행'];
      if(!seed){
        status[1]=['참조 일치','L1 매칭','참조 누락'][link];
        status[2]=pass(l3);
        if(l3)status[3]=pass(ok);
      }
      const linkNote=[
        '연결된 트랙이 L2 필터 출력에도 있다. 이 갈래에는 L1 직접 매칭용 스테이션 조건을 적용하지 않는다.',
        'L2 연결이 없어 L1에 직접 매칭된 예다. L3 후보의 매칭 스테이션이 두 곳 이상이어야 한다.',
        'L2 연결은 있지만 해당 참조가 필터 출력에 없다. L1으로 다시 시도하지 않는다.'
      ][link];
      let reason='다른 조건을 만족하면 24 GeV와 같은 값도 통과한다.';
      if(!matched)reason=fallback?'L1 직접 매칭에 필요한 스테이션이 두 곳 미만이다.':linkNote;
      else if(pt<24)reason='후보 pₜ가 24 GeV보다 작아 탈락한다.';
      const stopped=seed?'L1 seed에서 중단':'L3에서 중단';
      // Only the L1 fallback tests a count. The first N layers illustrate one
      // possible match; neither their identities nor this count gate an L2 link.
      const example=!seed&&fallback?'1'.repeat(stations).padEnd(4,'0'):null;
      const view=endcap(example,pt);
      return {pt,sum,iso,status,ok,stopped,stations,fallback,view,captions:[
        ['L1_SingleMu22 · '+status[0],seed?'이 경로의 다음 필터는 실행하지 않는다. 다른 경로와의 공유 모듈은 별개다.':'이 경로의 prescale과 L1 객체 매칭은 통과한 예다.'],
        ['L2 연결 · '+status[1],seed?'seed에서 이미 멈췄다.':linkNote],
        ['L3 후보 · '+status[2],seed?'실행하지 않은 모듈을 탈락으로 세면 안 된다.':reason],
        ['예시 경로 '+pass(ok),iso===null?stopped+' · 격리도를 검사하지 않았다.':'I = '+sum+' / '+pt+' = '+iso.toFixed(4)+'. 0.14보다 작아야 하므로 같은 값은 탈락한다.']
      ]};
    }
  };
  return {detector,lut,quality,hlt};
})();
