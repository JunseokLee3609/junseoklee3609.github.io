// A single teaching database for the five chapters, not production conditions.
// All tags here use run numbers, a fixed snapshot and an empty data label.
const cmsswLabs = (()=>{
  const runControl={key:'run',name:'Run',min:100,max:299,step:1,value:200};
  const choice=(key,name,options,value=0)=>({key,name,options,value});
  const gtControl=choice('gt','Global Tag',['GT_A','GT_B'],1);
  const records=[
    {name:'TrackerAlignmentRcd',title:'트래커 정렬',unit:'μm'},
    {name:'EcalPedestalsRcd',title:'ECAL 기준선',unit:'ADC'}
  ];
  const mappings={GT_A:['Align_A','Ped_1'],GT_B:['Align_B','Ped_1']};
  const tags={
    Align_A:[{since:100,id:'A0'}],
    Align_B:[{since:100,id:'A0'},{since:200,id:'A1'}],
    Ped_1:[{since:100,id:'P0'},{since:160,id:'P1'},{since:240,id:'P2'}]
  };
  // A0 is shared by both alignment tags. Values represent one component each.
  const payloads={A0:0,A1:100,P0:200,P1:204,P2:201};
  function resolve(run,gt=1,override=false){
    const name=gtControl.options[gt];
    const data=records.map((record,index)=>{
      const mapped=mappings[name][index];
      const tag=override&&index===0?'Align_A':mapped;
      const rows=tags[tag];
      const active=rows.findLastIndex(row=>row.since<=run);
      if(active<0)throw RangeError('No IOV for run '+run);
      const {since,id}=rows[active];
      const next=rows[active+1]?.since;
      const value=payloads[id];
      return {...record,mapped,tag,rows,active,since,next,id,value,display:value+' '+record.unit};
    });
    return {run,name,data,alignment:data[0],pedestal:data[1]};
  }

  const setup={
    name:'사건 신호와 검출기 기준선',
    labels:['Event','EventSetup','기준선 빼기','결과'],
    controls:[choice('event','사건 번호',['사건 1','사건 2','사건 3']),runControl],
    firstStage:{run:1},
    calculate({event,run}){
      const {pedestal}=resolve(run);
      const samples=[252,263,248];
      const adc=samples[event],signal=adc-pedestal.value;
      const captions=[
        [`사건 ${event+1} · ${adc} ADC`,'같은 채널의 한 시각 표본을 고른다. 사건 번호를 바꾸면 읽은 신호가 달라진다.'],
        [`${pedestal.id} · ${pedestal.display}`,`Run ${run}에 유효한 기준선이다. 이 Run에서는 세 사건이 같은 값을 쓴다.`],
        [`${adc} − ${pedestal.value} = ${signal} ADC`,'신호가 없을 때도 남는 전자 회로의 기준값을 뺀다.'],
        [`기준선을 뺀 신호 · ${signal} ADC`,'사건과 조건을 함께 읽어 구한 값이다. 아직 에너지 단위로 보정한 결과는 아니다.']
      ];
      return {event,run,pedestal,samples,adc,signal,captions};
    }
  };

  const conditions={
    name:'Record에서 Payload까지',
    labels:['Record','Tag','유효 구간','Payload'],
    controls:[choice('record','레코드',['트래커 정렬','ECAL 기준선']),runControl],
    firstStage:{run:2},
    calculate({run,record}){
      const {data,name}=resolve(run);
      const entry=data[record];
      const captions=[
        [entry.name,'이 레코드에서 데이터 라벨이 빈 문자열인 항목을 요청한다.'],
        [`${name} → ${entry.tag}`,'Global Tag의 표에서 레코드와 라벨이 일치하는 행을 찾는다.'],
        [`Run ${run} → since ${entry.since}`,'선택한 Run을 넘지 않는 시작점 중 가장 늦은 행을 고른다.'],
        [`${entry.id} · ${entry.display}`,record?'이 채널의 기준선만 꺼냈다. 실제 객체에는 여러 채널과 이득 설정의 값이 들어 있다.':'이 센서의 위치 보정 성분만 꺼냈다. 실제 정렬 객체는 여러 센서의 위치와 회전 정보를 담는다.']
      ];
      return {run,record,name,entry,captions};
    }
  };

  const iov={
    name:'두 사건이 읽은 조건 비교',
    labels:['기준 사건','정렬 구간','기준선 구간','비교'],
    controls:[choice('base','비교 기준',['기준 159','기준 199','기준 239'],1),runControl],
    firstStage:{run:3,base:3},
    calculate({base,run}){
      const before=resolve([159,199,239][base]);
      const after=resolve(run);
      const changed=after.data.map((item,i)=>item.id!==before.data[i].id);
      const difference=after.data.filter((item,i)=>changed[i]).map(item=>item.title);
      const captions=[
        [`기준 Run ${before.run} · ${before.alignment.id}, ${before.pedestal.id}`,'두 줄의 가로축은 같다. 각 줄의 경계는 서로 독립적이다.'],
        ...after.data.map((item,i)=>[`${item.title} · ${before.data[i].display} → ${item.display}`,
          `Run ${run}에서는 ${item.since}부터 시작하는 ${item.id}을 사용한다.`]),
        [difference.length?difference.join(' · ')+' 변경':'두 조건 모두 동일',`두 사건에서 선택된 객체를 비교했다. ${difference.length===1?'한쪽 경계를 넘어도 다른 쪽의 값은 그대로다.':'Run 차이보다 각 Tag의 경계가 중요하다.'}`]
      ];
      return {run,before,after,changed,captions};
    }
  };

  const globaltag={
    name:'Global Tag와 개별 조건 교체',
    labels:['GT 선택','Tag 조회','개별 지정','최종 조건'],
    controls:[gtControl,choice('override','정렬 조건',['기본 매핑','Align_A 지정']),runControl],
    firstStage:{gt:1,override:2,run:3},
    calculate({gt,run,override}){
      const selected=resolve(run,gt,override);
      const {name,alignment,pedestal}=selected;
      const captions=[
        [name,'한 이름으로 여러 레코드에 사용할 Tag 조합을 고른다.'],
        [`${alignment.mapped} · ${pedestal.mapped}`,'두 Global Tag는 정렬 Tag만 다르고 ECAL 기준선은 같은 Tag를 가리킨다.'],
        [override?'정렬만 Align_A로 지정':'개별 지정 없음',override?'같은 레코드와 라벨에 대해 기본 매핑 대신 지정한 Tag를 사용한다. 기준선은 그대로다.':'선택한 Global Tag의 두 항목을 그대로 사용한다.'],
        [`${alignment.display} · ${pedestal.display}`,`Run ${run}에서 최종 Tag를 따라 ${alignment.id}과 ${pedestal.id}을 읽는다. 서로 다른 Tag가 같은 값을 줄 수도 있다.`]
      ];
      return {...selected,gt,override,captions};
    }
  };

  // Three transverse points on a circle. Use metres for both the chord and sagitta.
  // A positive alignment offset is subtracted from the middle measured coordinate.
  function fit(offsetUm){
    const chord=.60,field=3.8;
    const sagMm=1-offsetUm/1000;
    const sag=sagMm/1000;
    const radius=chord*chord/(8*sag)+sag/2;
    return {sagMm,radius,pt:.3*field*radius,chord,field};
  }
  const refit={
    name:'저장된 트랙과 새 적합',
    labels:['저장값 읽기','히트 위치','원 적합','비교'],
    controls:[gtControl,runControl],
    firstStage:{gt:3,run:3},
    calculate({gt,run}){
      // The stored branch was produced with GT_A, independently of this job's GT.
      const saved=fit(resolve(run,0).alignment.value);
      const {alignment,name}=resolve(run,gt);
      const fitted=fit(alignment.value);
      const delta=fitted.pt-saved.pt;
      const change=(delta>0?'+':'')+delta.toFixed(2)+' GeV';
      const captions=[
        [`저장된 pₜ · ${saved.pt.toFixed(2)} GeV`,'GT_A로 만든 트랙을 읽는다. 현재 작업의 Global Tag는 이 저장값을 바꾸지 않는다.'],
        [`${name} · 가운데 높이 ${fitted.sagMm.toFixed(2)} mm`,`별도로 준비한 세 히트 중 가운데 좌표에서 ${alignment.display}를 뺀다. 세로축은 확대했다.`],
        [`R = ${fitted.radius.toFixed(2)} m · pₜ = ${fitted.pt.toFixed(2)} GeV`,'새 위치에 원을 맞춘다. 같은 자기장에서 덜 휘는 궤적일수록 횡운동량이 크다.'],
        [`새 적합 − 저장값 · ${change}`,delta?'차이는 바뀐 정렬을 적용해 히트에서 다시 계산했기 때문에 생겼다.':'두 적합에 같은 위치 보정값이 들어갔다. Tag 이름만으로 결과의 차이를 판단할 수 없다.']
      ];
      return {run,name,alignment,saved,fitted,delta,change,captions};
    }
  };
  return {setup,conditions,iov,globaltag,refit};
})();
