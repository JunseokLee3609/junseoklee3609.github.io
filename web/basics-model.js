// Independent teaching events. Their thresholds, bit masks and object rows
// are illustrative inputs, not release-dependent CMSSW defaults.
const basicsLabs = (()=>{
  const slider=(key,name,min,max,value,step=1,unit='')=>({key,name,min,max,value,step,unit});
  const choice=(key,name,options,value=0)=>({key,name,options,value});

  const silicon={
    name:'실리콘 스트립 한 층',
    labels:['SimHit','Digi','클러스터','RecHit'],
    firstStage:{threshold:1,noise:1},
    controls:[
      slider('x','통과 위치',-100,100,40,5,'μm'),
      slider('threshold','문턱',5,105,40,1,'ADC'),
      choice('noise','잡음',['잡음 끔','고정 잡음'])
    ],
    calculate({x,threshold,noise},focus){
      // The charge-sharing exercise stops before zero suppression.
      const sharing=focus?.first===1&&focus.end===2&&focus.inputs&&!('threshold' in focus.inputs);
      const passage=focus?.first===0&&focus.end===1;
      const simHit={x,energyKeV:36},pitch=100;
      const pairs=simHit.energyKeV*1000/3.6;
      const channels=[5,-2,-3,3,-1].map((offset,strip)=>{
        const center=(strip-2)*pitch;
        const share=Math.max(0,1-Math.abs(center-x)/pitch);
        const signal=Math.round(pairs*share)/100;
        const adc=Math.max(0,Math.round(signal+(noise?offset:0)));
        return {strip,center,share,signal,adc};
      });
      const digis=channels.filter(ch=>ch.adc>=threshold).map(({strip,adc})=>({strip,adc}));
      const clusters=[];
      for(const digi of digis){
        const last=clusters.at(-1);
        if(last&&last.at(-1).strip+1===digi.strip)last.push(digi);
        else clusters.push([digi]);
      }
      const recHits=clusters.map(cluster=>{
        const sum=cluster.reduce((a,d)=>a+d.adc,0);
        const moment=cluster.reduce((a,d)=>a+channels[d.strip].center*d.adc,0);
        return {x:moment/sum};
      });
      const totalADC=digis.reduce((sum,d)=>sum+d.adc,0);
      const positions=recHits.map(hit=>Number(hit.x.toFixed(1))).join(', ');
      const captions=[
        [`SimHit · x = ${x} μm`,`${simHit.energyKeV} keV의 에너지 손실로 생긴 전하를 통과 위치에 따라 나눈다.`],
        [`Digi ${digis.length}개`,`${noise?'고정 잡음을 더한 뒤 ':''}각 채널에서 ${threshold} ADC 이상인 값만 저장한다. ×는 버린 채널이다.`],
        [`클러스터 ${clusters.length}개`,clusters.length>1?'비어 있는 스트립을 사이에 두고 신호가 두 묶음으로 갈라졌다.':clusters.length?'연속한 스트립의 Digi를 묶는다. 하나만 남아도 클러스터가 된다.':'남은 Digi가 없어 클러스터를 만들 수 없다.'],
        [recHits.length?`RecHit · ${positions} μm`:'RecHit 없음',recHits.length?'클러스터마다 남은 ADC 값으로 스트립 중심의 가중평균을 구한다.':'SimHit는 있지만 위치를 추정할 신호가 남지 않았다.']
      ];
      const split=channels.filter(ch=>ch.share).map(ch=>ch.signal).join(' + ')+' ADC';
      if(passage)captions[0]=['SimHit · '+x+' μm',simHit.energyKeV+' keV ÷ 3.6 eV = '+pairs.toLocaleString('en-US')+'쌍'];
      if(sharing)captions[1]=[split,'Σ = '+pairs/100+' ADC'];
      return {simHit,pitch,pairs,threshold,channels,digis,totalADC,clusters,recHits,positions,captions,passage,sharing,split};
    }
  };

  const formats={
    name:'한 사건의 세 저장 형식',
    labels:['AOD','MiniAOD','NanoAOD','제트 연결'],
    firstStage:{cut:2},
    controls:[
      choice('species','입자',['뮤온','전자']),
      choice('index','후보 번호',['0번','1번']),
      slider('cut','pₜ 하한',0,50,25,1,'GeV')
    ],
    calculate({species,index,cut}){
      // A single teaching event. Only this example fixes the rows across tiers.
      const collections=[
        {name:'뮤온',prefix:'Muon',aod:'muons',mini:'slimmedMuons',type:'reco::Muon',
          track:'innerTrack()',tracks:'generalTracks',rows:[
            {pt:42,charge:-1,jetIdx:1,phi:.62},
            {pt:16,charge:1,jetIdx:-1,phi:2.65}
          ]},
        {name:'전자',prefix:'Electron',aod:'gedGsfElectrons',mini:'slimmedElectrons',type:'reco::GsfElectron',
          track:'gsfTrack()',tracks:'electronGsfTracks',rows:[
            {pt:28,charge:-1,jetIdx:0,phi:-.95}
          ]}
      ];
      const jets=[74,53],source=collections[species];
      const {name,prefix,rows}=source;
      const row=rows[index]??null,pass=row?row.pt>=cut:null;
      const j=row?.jetIdx??null;
      const jetPt=j!==null&&j>=0&&j<jets.length?jets[j]:null;
      const absent=`${name} 후보가 ${rows.length}개라 ${index}번은 없다. 0번부터 센다.`;
      const captions=[
        [source.aod+' · '+source.type,row?`이 후보의 ${source.track} 참조를 따라 ${source.tracks}에서 트랙을 찾는다.`:absent],
        [source.mini+' · pat::'+prefix,row?`이 예에서는 pₜ ${row.pt} GeV와 관련 트랙을 보존한다. 원래 트랙 모음 전체를 복사하지는 않는다.`:absent],
        row?[`${prefix}_pt[${index}] = ${row.pt} GeV`,`pₜ가 ${cut} GeV 이상인 후보를 고르면 ${pass?'통과한다':'탈락한다'}. 이 열에서 트랙 객체를 꺼낼 수는 없다.`]
          :[`n${prefix} = ${rows.length}`,absent],
        row?[`${prefix}_jetIdx[${index}] = ${j}`,jetPt===null?'연결된 제트가 없다. −1을 배열의 마지막 위치로 쓰면 안 된다.':`같은 사건의 Jet_pt[${j}]를 읽으면 ${jetPt} GeV다.`]
          :['후보 없음',`${index}번 후보가 없으므로 제트 인덱스도 읽지 않는다.`]
      ];
      return {collections,source,index,row,cut,pass,jets,jetPt,captions};
    }
  };

  const provenance={
    name:'InputTag로 트랙의 출처 찾기',
    labels:['처리 이력','산출물 생성','태그 조회','부모 추적'],
    firstStage:{instance:2,process:2,beam:1},
    controls:[
      choice('instance','인스턴스',['fit','빈 이름']),
      choice('process','프로세스',['자동','RECO','BEAM','REFIT']),
      choice('beam','REFIT 입력',['트랙만','트랙 + 빔 위치'])
    ],
    calculate({instance,process,beam}){
      const history=['RECO','BEAM','REFIT'];
      const products={
        hits:{tag:'hits::RECO',parents:[]},
        reco:{tag:'tracks:fit:RECO',parents:['hits']},
        spot:{tag:'spot::BEAM',parents:[]},
        refit:{tag:'tracks:fit:REFIT',parents:beam?['reco','spot']:['reco']}
      };
      const label=instance?'':'fit',source=history[process-1]??'';
      const tag=source?`tracks:${label}:${source}`:label?'tracks:fit':'tracks';
      // Only these two branches have the requested reco::TrackCollection type.
      const checked=[];
      let selected=null;
      for(const name of source?[source]:[...history].reverse()){
        checked.push(name);
        selected=['reco','refit'].find(key=>products[key].tag===`tracks:${label}:${name}`)??null;
        if(selected)break;
      }
      const result=selected?products[selected].tag:null;
      const parents=selected?products[selected].parents:[];
      const indirect=parents.flatMap(key=>products[key].parents);
      const lookup=source?`${source}에서만 자료형과 두 라벨을 대조한다.`:'프로세스를 생략해 일치하는 두 모음 중 더 나중에 만든 것을 고른다.';
      const missing=instance?'빈 이름은 fit과 다르다. 모든 인스턴스를 뜻하지 않는다.':'BEAM에는 트랙이 없다. 명시한 프로세스 밖에서 다시 찾지 않는다.';
      const lineage=indirect.length?`직접 입력은 ${parents.map(key=>products[key].tag).join(', ')}이다. hits는 RECO 트랙을 거친 간접 입력이다.`
        :'hits::RECO가 직접 부모다. 나중에 만든 REFIT 트랙은 이 트랙의 입력이 아니다.';
      const captions=[
        [history.join(' → '),'위쪽 선은 처리 순서다. 이 순서만으로는 어느 입력을 읽었는지 알 수 없다.'],
        ['REFIT의 입력 '+products.refit.parents.length+'개',beam?'RECO 트랙과 BEAM의 빔 위치를 함께 읽는다.':'RECO 트랙만 읽는다. 바로 앞의 BEAM이 만든 빔 위치는 쓰지 않는다.'],
        [result??'일치하는 산출물 없음',result?lookup:missing],
        selected?[`직접 부모 ${parents.length}개`,lineage]:['부모 조회 불가','선택한 산출물이 없으므로 부모 수를 0으로 기록하지 않는다.']
      ];
      return {history,products,tag,checked,selected,result,parents,indirect,captions};
    }
  };

  const wrapPhi=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
  // Both examples use a 0.01 grid. Compare squared distances in hundredths
  // so floating-point roundoff never admits a candidate exactly on the circle.
  const distance2=(deta,dphi)=>Math.round(100*deta)**2+Math.round(100*dphi)**2;

  const trigmatch = {
    name:'오프라인 뮤온과 트리거 객체',
    labels:['경로 비트','ID와 필터','ΔR 원','매칭'],
    firstStage:{filter:1,radius:2},
    controls:[
      choice('hlt','경로 비트',['HLT 0','HLT 1'],1),
      choice('filter','필터 조건',['필터 A','필터 B','ID만']),
      slider('radius','ΔR 상한',.04,.20,.12,.01)
    ],
    calculate({hlt,filter,radius}){
      const mask=[1,2,0][filter];
      const binary=n=>n.toString(2).padStart(3,'0');
      const phi=Math.PI-.04; // Both offline muons have the same azimuth.
      const objects=[
        {name:'a',id:13,bits:5,eta:.06,phi:-Math.PI+.04},
        {name:'b',id:13,bits:2,eta:.24,phi:Math.PI-.08},
        {name:'c',id:11,bits:1,eta:.27,phi:-Math.PI+.04}
      ].map(o=>{
        const d=o.phi-phi;
        return {...o,code:binary(o.bits),dphi:wrapPhi(d),
          eligible:o.id===13&&(o.bits&mask)===mask};
      });
      const candidates=objects.filter(o=>o.eligible);
      const cut2=Math.round(100*radius)**2;
      const muons=[0,.21].map((eta,i)=>{
        const pairs=candidates.map(object=>{
          return {object,d2:distance2(object.eta-eta,object.dphi)};
        });
        const {object,d2}=pairs.sort((a,b)=>a.d2-b.d2)[0];
        return {name:['μ₁','μ₂'][i],eta,phi,object,dr:Math.sqrt(d2)/100,matched:d2<cut2};
      });
      const matches=muons.filter(m=>m.matched).map(m=>m.name);
      const selected=hlt?matches:[];
      const shared=matches.length===2&&muons[0].object===muons[1].object;
      const requirement=mask?'ID 13·'+binary(mask):'ID 13만';
      return {hlt,mask,requirement,radius,objects,muons,matches,selected,captions:[
        ['HLT = '+hlt,hlt?'경로가 사건을 받아들였다. 이 비트에는 뮤온 번호가 없다.':'다른 경로로 기록된 사건을 가정한다. 객체를 비교할 수 있어도 이 경로의 표본에서는 제외한다.'],
        [requirement+' → '+candidates.map(o=>o.name).join(', '),[
          'b는 μ₂에 가깝지만 A 비트가 없다. c는 비트가 맞아도 전자다.',
          'B 비트가 켜진 뮤온 객체는 b뿐이다. 필터를 바꿔도 경로 비트는 그대로다.',
          '필터를 무시하면 뮤온 객체 a와 b가 모두 남는다. 전자 c는 여전히 제외한다.'
        ][filter]],
        ['ΔR < '+radius.toFixed(2),'±π 경계를 가로질러 짧은 쪽으로 잰다. 원 둘레에 정확히 놓인 객체는 제외한다.'],
        [hlt?'선택: '+(selected.join(', ')||'없음'):'HLT 0 · 사건 제외',
          !hlt?'두 뮤온의 거리 조건과 사건의 경로 통과 여부는 별개다.':
          shared?'두 원 안에 같은 객체 a가 있다. 매칭만으로 어느 뮤온이 경로를 통과시켰는지 정할 수 없다.':
          matches.length?'원 안에 해당 객체가 있다는 뜻이다. 그 뮤온이 없었다면 사건이 탈락했을지는 알 수 없다.':
          '경로는 통과했지만 이 필터와 반경으로 연결되는 뮤온은 없다.']
      ]};
    }
  };

  const genmatch = {
    name:'생성 뮤온과 재구성 후보',
    labels:['방향과 반경','후보 쌍','짝 선택','효율'],
    firstStage:{rule:2},
    controls:[
      choice('rule','매칭 규칙',['일대일','최근접']),
      slider('radius','ΔR 상한',.04,.16,.13,.01),
      slider('minPt','생성 pₜ 하한',10,30,10,10,'GeV')
    ],
    calculate({rule,radius,minPt}){
      const phi=Math.PI-.03;
      const gen=[40,30,20,10].map((pt,i)=>({
        name:'ABCD'[i],eta:i/5,phi,pt,selected:pt>=minPt,matched:false
      }));
      const reco=[[-.03,-Math.PI+.01],[.06,-Math.PI+.05],[.08,phi],[.40,-Math.PI+.03],[.60,-Math.PI+.12]]
        .map(([eta,angle],j)=>{
          const d=angle-phi;
          return {name:'abcde'[j],eta,phi:angle,dphi:wrapPhi(d),
            kind:'가짜',match:null};
        });

      const edges=[],cut2=Math.round(100*radius)**2;
      for(const [i,g] of gen.entries()){
        if(!g.selected)continue;
        for(const [j,r] of reco.entries()){
          const d2=distance2(r.eta-g.eta,r.dphi);
          if(d2>=cut2)continue;
          edges.push({i,j,dr:Math.sqrt(d2)/100});
          r.kind='중복';
        }
      }
      edges.sort((a,b)=>a.dr-b.dr);
      const pairs=[];
      for(const edge of edges){
        const g=gen[edge.i],r=reco[edge.j];
        edge.chosen=r.match===null&&(rule===1||!g.matched);
        if(!edge.chosen)continue;
        if(!g.matched)r.kind='대표';
        g.matched=true;
        r.match=g.name;
        pairs.push(r.name+'–'+g.name);
      }
      const selected=gen.filter(g=>g.selected);
      const missed=selected.filter(g=>!g.matched).map(g=>g.name);
      const total=selected.length,matched=total-missed.length,efficiency=matched/total;
      const duplicates=reco.filter(r=>r.kind==='중복').length;
      const fakes=reco.filter(r=>r.kind==='가짜').length;
      const captions=[
        ['ΔR < '+radius.toFixed(2),'±π 경계를 넘어 짧은 쪽으로 재면 A와 a의 거리는 0.05다. 원 둘레는 제외한다.'],
        ['후보 '+edges.length+'쌍',radius>.12?'c에서 A까지는 0.08, B까지는 0.12다. 두 원이 겹쳐 c에서 선이 두 개 뻗는다.':
          edges.length?'선택한 생성 뮤온 중 각 재구성 후보의 반경 조건을 만족하는 상대는 많아야 하나다.':'반경 안에 들어온 쌍이 없다. 생성 뮤온은 여전히 효율의 분모에 들어간다.'],
        [(rule?'최근접':'일대일')+' · '+pairs.length+'쌍',(rule?'후보마다 가장 가까운 생성 뮤온을 고른다.':'짧은 쌍부터 양쪽 모두 비어 있을 때만 잇는다.')+(pairs.length?' 선택: '+pairs.join(', ')+'.':'')],
        [`효율 ${matched}/${total} = ${Math.round(100*efficiency)}%`,(missed.length?'짝이 없는 생성 뮤온: '+missed.join(', ')+'.':'선택한 생성 뮤온에 모두 짝이 있다.')+` 재구성 후보 ${reco.length}개 중 중복 후보는 ${duplicates}개, 이 예의 가짜는 ${fakes}개다.`]
      ];
      return {rule,radius,minPt,gen,reco,edges,pairs,total,matched,efficiency,duplicates,fakes,captions};
    }
  };

  return {silicon,formats,provenance,trigmatch,genmatch};
})();
