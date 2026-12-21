// Model values in GeV, m, rad unless a control says otherwise. The cuts, response
// functions and probe ensemble are teaching examples, not CMS working points.
const pmeLabs = (() => {
  const range=(key,name,value,min,max,step,unit='')=>({key,name,value,min,max,step,unit});
  const choice=(key,name,...options)=>({key,name,value:0,options});
  const f=(x,n=2)=>x.toFixed(n), pct=x=>f(100*x,1)+'%', pass=b=>b?'통과':'실패';
  const trace=(p,eta,q,stop,phi=.42,extra={})=>cmsGeometry.trace({pt:p/Math.cosh(eta),eta,q,stop,phi,...extra});
  const hadron=p=>trace(p,.45,1,'hcal');
  const phiDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const angle=(a,b)=>Math.hypot(a.eta-b.eta,phiDiff(a.phi,b.phi));
  const point=h=>({eta:Math.asinh(h.z/h.r),phi:h.phi});
  const pControl=range('p','트랙 p',20,6,36,1,'GeV');
  const pullControl=range('pull','매칭 |pull|',1,0,5,.25);
  const coneCut=range('cut','격리 상한',.15,.05,.4,.05);
  const lossControl=range('fraction','복사 비율',30,5,80,5,'%');
  const energyControl=range('energy','SC 에너지',40,20,54,1,'GeV');
  // Columns: dimuon mass, absolute segment pull, relative isolation. Two
  // labelled side contributions let the reader distinguish raw pairs from signal.
  const probes=[[91,1,.06],[86,.6,.2],[93,2,.08],[88,1.3,.11],[89,3.2,.08],
    [94,.5,.09],[91,1.8,.28],[92,2.5,.12],[90,1.1,.07],[96,4,.18],
    [83,.8,.27,true],[97,3.6,.06,true]];
  return {
    'pf-block':{
      name:'트랙과 클러스터의 연결',labels:['외삽','직접 연결','PF 블록'],
      projections:true,
      controls:[pControl,range('shift','HCAL Δφ',50,-120,120,5,'mrad'),range('offset','HCAL Δη',0,-.1,.1,.01)],
      calculate({p,shift,offset}){
        const ray=hadron(p),ref=hadron(20),te=point(ray.ecal),th=point(ray.hcal);
        // Keep both measured clusters fixed when scanning the track momentum.
        const e=point(ref.ecal),h0=point(ref.hcal),h={eta:h0.eta+offset,phi:h0.phi+shift/1000};
        const links=[[0,1,angle(te,e),.018],[0,2,angle(th,h),.04],[1,2,angle(e,h),.06]]
          .map(([a,b,d,limit])=>({a,b,d,limit,on:d<limit-1e-12}));
        const groups=[0,1,2];
        for(const {a,b,on} of links)if(on){
          const old=groups[b];
          groups.forEach((g,i)=>{if(g===old)groups[i]=groups[a];});
        }
        const blocks=new Set(groups).size, names=['T–E','T–H','E–H'];
        const pairs=links.flatMap((l,i)=>l.on?[names[i]]:[]).join(', ')||'없음';
        return {p,ray,te,th,e,h,links,groups,blocks,captions:[
          [`${p} GeV 트랙의 두 도착점`,`ECAL과 HCAL 앞면에서 예측한 φ는 ${f(te.phi,3)}, ${f(th.phi,3)} rad이다. 측정 군집과의 거리는 각각 ${f(links[0].d,3)}, ${f(links[1].d,3)}이다.`],
          [`직접 연결: ${pairs}`,`각 표면의 예측점과 측정점을 비교한다. T–H 거리는 ${f(links[1].d,3)}, 모형의 범위는 0.040 미만이다.`],
          [`블록 ${blocks}개`,groups[0]===groups[2]&&!links[1].on?'트랙과 HCAL은 직접 맞지 않아도 ECAL을 거쳐 같은 블록이 된다.':'연결된 신호끼리 묶었다. 블록 수는 최종 입자 수가 아니다.']
        ]};
      }
    },
    'pf-balance':{
      name:'샤워에서 하전 몫 빼기',labels:['측정','응답 보정','오차 비교','후보 배정'],
      projections:true,
      controls:[pControl,range('raw','HCAL 신호',19.2,4,32,.4,'GeV'),range('response','응답 R',.8,.6,1,.05),range('sigma','열량계 σ',3,1,10,.5,'GeV')],
      calculate({p,raw,response,sigma}){
        const ray=hadron(p),ecal=6,hcal=raw/response,energy=ecal+hcal;
        const delta=energy-p,error=Math.hypot(1,sigma),pull=delta/error;
        const split=pull>2,low=pull< -2,neutral=split?delta:0;
        const charged=split||low?p:(p*sigma**2+energy)/(sigma**2+1);
        const verdict=split?'하전 + 중성':low?'에너지 부족 · 재검토':'하전 하나';
        return {p,raw,response,sigma,ecal,hcal,energy,delta,error,pull,split,low,charged,neutral,verdict,ray,captions:[
          [`트랙 ${p} GeV · 같은 샤워`,`ECAL은 6 GeV, HCAL은 보정 전 ${f(raw,1)} GeV다. 보정 뒤 차이는 ${f(pull)}σ로, ${verdict}에 해당한다.`],
          [`보정 합 ${f(energy)} GeV`,`HCAL 신호를 응답 ${f(response)}로 나누면 ${f(hcal)} GeV다. 트랙 ${p} GeV와의 차이는 ${f(pull)}σ다.`],
          [`차이 ${f(delta)} ± ${f(error)} GeV`,`트랙 오차 1 GeV와 열량계 오차 ${sigma} GeV를 독립으로 보아 S = ${f(pull)}를 얻는다.`],
          [verdict,low?'트랙을 일단 남긴다. 누출이나 잘못 연결된 트랙을 확인한다. 음의 중성 입자를 만들지 않는다.':`하전 ${f(charged)} GeV, 중성 ${f(neutral)} GeV. ${split?'초과분만 중성으로 돌린다.':'하나의 입자에 대한 두 추정치를 오차로 가중한다.'}`]
        ]};
      }
    },
    'pf-candidate':{
      name:'후보의 사중운동량',labels:['하전 가설','중성 방향','벡터 합'],
      controls:[choice('mass','하전 질량 가정','π 질량','양성자 질량'),range('p','하전 p',5,1,10,.5,'GeV'),range('energy','중성 E',3,1,8,.5,'GeV'),range('angle','열림각',90,0,180,5,'°')],
      calculate({mass,p,energy,angle}){
        const m=mass ? .938 : .140,phi=angle*Math.PI/180;
        const charged=Math.hypot(p,m),nx=energy*Math.cos(phi),ny=energy*Math.sin(phi);
        const px=p+nx,py=ny,pt=Math.hypot(px,py),total=charged+energy;
        return {p,energy,angle,m,charged,nx,ny,px,py,pt,total,captions:[
          [`h⁺ · E = ${f(charged,3)} GeV`,`운동량은 (${p}, 0, 0) GeV다. 질량 ${f(m,3)} GeV를 가정해 에너지를 계산했다. 중성 ${energy} GeV와의 열림각은 ${angle}°다.`],
          [`h⁰ · φ = ${angle}°`,`질량을 무시하면 중성 후보의 (pₓ, pᵧ)는 (${f(nx)}, ${f(ny)}) GeV다. 하전 후보와의 에너지 합은 ${f(total,3)} GeV다.`],
          [`ΣE = ${f(total,3)} GeV`,`합성 pT는 ${f(pt)} GeV다. 크기를 각각 더한 ${f(p+energy)} GeV와 ${angle?'다르다.':'같은 것은 방향이 같기 때문이다.'}`]
        ]};
      }
    },
    'muon-match':{
      name:'뮤온 스테이션과 트랙 매칭',labels:['안에서 밖으로','밖에서 안으로','잔차','연결 결과'],
      projections:true,
      controls:[range('stations','선분 수',3,1,4,1),range('dx','국소 잔차',10,-32,32,1,'mm'),range('scatter','산란 폭',4,0,10,.5,'mm')],
      calculate({stations,dx,scatter}){
        // Normal to MB1 is +x. Shift the measured local bending coordinate y.
        const ray=cmsGeometry.trace({pt:40,eta:.12,q:-1,phi:0,stop:'muon',stations});
        const segments=ray.chambers.map(h=>({...h,y:h.y+dx/1000,r:Math.hypot(h.x,h.y+dx/1000)}));
        const error=Math.hypot(3,scatter),pull=dx/error,tracker=Math.abs(pull)<3;
        const standalone=segments.length>=2,global=standalone&&Math.abs(pull)<2.5;
        return {ray,segments,dx,scatter,error,pull,tracker,standalone,global,captions:[
          ['안쪽 트랙 · 40 GeV',`열량계와 코일을 지나 첫 스테이션으로 연장한다. 산란 폭 ${scatter} mm를 포함하면 선분 ${segments.length}개 중 첫 잔차 ${dx} mm는 ${f(pull)}σ다.`],
          [`바깥 선분 ${segments.length}개`,standalone?'바깥 선분들로 궤적을 만든 뒤 첫 스테이션으로 거슬러 온다.':'선분 하나로 안쪽 트랙을 시험할 수 있지만 이 모형에서는 독립 궤적을 만들지 않는다.'],
          [`잔차 ${dx} mm · pull ${f(pull)}`,`측정과 외삽 오차를 합한 폭은 ${f(error)} mm다. 넓은 창은 우연한 일치도 늘린다.`],
          [`tracker ${tracker?'○':'×'} · global ${global?'○':'×'}`,global?'두 표지가 한 뮤온에 함께 붙는다. 전역 적합은 실제로 양쪽 히트를 다시 쓴다.':tracker?'선분 매칭은 남지만 전역 결합 조건은 만족하지 않는다.':'같은 뮤온으로 연결하지 않는다. 바깥 신호가 사라진 것은 아니다.']
        ]};
      }
    },
    'muon-momentum':{
      name:'어느 뮤온 운동량을 쓸까?',labels:['곡률 측정','오차와 적합도','운동량 선택'],
      controls:[range('pt','결합 pT',52,36,64,1,'GeV'),range('unc','결합 상대오차',1,1,6,.5,'%'),range('chi','결합 χ²/ndof',1,.5,6,.5)],
      calculate({pt,unc,chi}){
        const fits=[['inner',50,2],['standalone',58,9],['global',pt,unc]].map(([name,p,u])=>({name,p,u,k:-1000/p,dk:10*u/p}));
        const selected=unc<2&&chi<3?2:0,best=fits[selected];
        return {fits,chi,best,selected,captions:[
          ['세 적합 · 전하 −1',`안쪽 50, 바깥 58, 결합 ${pt} GeV다. 같은 히트를 공유하므로 세 값을 평균하지 않고 ${best.name}을 선택했다.`],
          [`결합 상대오차 ${unc}%`,`χ²/ndof = ${f(chi,1)}. ${chi>=3?'작은 오차를 보고해도 적합도가 나쁘면 쓰지 않는다.':'적합도를 통과해도 안쪽보다 정밀해야 선택한다.'}`],
          [`${best.name} · ${best.p} GeV`,`선택한 q/pT는 ${f(best.k)} ± ${f(best.dk)} TeV⁻¹이다. 다른 트랙 참조까지 없어지는 것은 아니다.`]
        ]};
      }
    },
    'muon-isolation':{
      name:'뮤온 ID와 주변 활동',labels:['뮤온 ID','격리 원뿔','겹침 보정','두 판정'],
      controls:[pullControl,range('activity','주변 하전 합',2,0,18,1,'GeV'),range('pu','겹침 하전 합',6,0,18,1,'GeV'),coneCut],
      calculate({pull,activity,pu,cut}){
        // Δη, wrapped Δφ, pT, species. Only neighbours within the cone contribute.
        const neighbours=[[-.19,.1,activity*.6,'PV'],[.22,-.17,activity*.4,'PV'],[.1,.23,3,'γ'],[-.08,-.28,2,'h⁰'],
          [-.29,-.12,pu/2,'PU'],[.29,.15,pu/2,'PU'],[.4,-.33,12,'PV']]
          .map(([x,y,p,type])=>({x,y,p,type,inside:Math.hypot(x,y)<.4}));
        const sum=kind=>neighbours.reduce((a,n)=>a+(n.inside&&n.type===kind?n.p:0),0);
        const charged=sum('PV'),neutral=sum('γ')+sum('h⁰'),sub=.5*sum('PU');
        const iso=(charged+Math.max(0,neutral-sub))/40,id=pull<3,isolated=iso<cut;
        return {pull,neighbours,charged,neutral,sub,iso,id,isolated,cut,captions:[
          [`ID ${pass(id)}`,`고정한 다른 품질 조건 아래 선분 |pull| = ${f(pull)}만 검사한다. 같은 40 GeV 뮤온의 격리도는 ${f(iso,3)}로 별도 격리 조건은 ${pass(isolated)}다.`],
          ['ΔR < 0.4',`주 꼭짓점의 하전 합 ${charged} GeV, 광자와 중성 강입자 합 ${neutral} GeV다. 뮤온 자신과 원 밖 입자는 뺀다.`],
          [`보정 뒤 중성 ${f(Math.max(0,neutral-sub),1)} GeV`,`다른 꼭짓점의 하전 합 ${pu} GeV의 절반을 중성 항에서만 빼고 0에서 멈춘다.`],
          [`ID ${pass(id)} · 격리 ${pass(isolated)}`,`상대 격리도 ${f(iso,3)}, 상한 ${f(cut)} 미만. ${id&&!isolated?'좋은 뮤온도 제트 속에 있으면 고립되지 않을 수 있다.':'뮤온다운 신호와 주변 활동량은 서로 다른 질문이다.'}`]
        ]};
      }
    },
    'muon-probe':{
      name:'태그와 프로브의 분모',labels:['태그 쌍','분모 선택','통과와 실패','효율'],
      controls:[choice('target','측정 단계','ID 효율','ID 뒤 격리 효율'),range('limit','|pull| 상한',3,1,5,.5),coneCut],
      calculate({target,limit,cut}){
        const rows=probes.map(([mass,pull,iso,bg=false])=>{
          const id=pull<limit,eligible=!target||id,ok=eligible&&(target?iso<cut:id);
          return {mass,pull,iso,bg,eligible,ok};
        });
        const eligible=rows.filter(r=>r.eligible),signal=eligible.filter(r=>!r.bg);
        const all=signal.length,yes=signal.filter(r=>r.ok).length,no=all-yes,eff=yes/all;
        const raw=eligible.filter(r=>r.ok).length;
        return {rows,all,yes,no,eff,raw,count:eligible.length,captions:[
          ['태그를 고정한 12쌍',`반대 전하 프로브를 하나씩 골랐다. × 두 개는 배경이다. ${target?'격리':'ID'} 조건으로 나누면 ${eligible.length}쌍 중 ${raw}쌍이 통과한다.`],
          [`분모 후보 ${eligible.length}쌍`,target?`|pull| < ${limit}인 ID 통과 쌍만 남긴 뒤 격리를 시험한다.`:'ID를 요구하기 전 트랙이 분모다. 격리 상한은 이 측정에 쓰지 않는다.'],
          [`통과 ${raw} · 실패 ${eligible.length-raw}쌍`,`배경을 제외하면 신호는 통과 ${yes}, 실패 ${no}쌍이다. 실제 자료에서는 양쪽 질량 분포에서 신호량을 추정한다.`],
          [`효율 ${yes}/${all} = ${pct(eff)}`,target?`ID를 통과했다는 조건에서 격리도 ${f(cut)} 미만일 확률이다.`:`이 트랙 표본에서 |pull| < ${limit}일 확률이다. 생성 뮤온 전체의 효율이 아니다.`]
        ]};
      }
    },
    'electron-brem':{
      name:'제동복사와 ECAL 회수 범위',labels:['복사점','두 경로','휨 확대','ECAL 군집','에너지 회수'],
      projections:true,
      controls:[range('radius','복사 반경',.25,.1,1.05,.05,'m'),lossControl,range('window','SC 범위',40,10,100,5,'mrad')],
      calculate({radius,fraction,window}){
        const photon=40*fraction/100,core=40-photon,eta=.45;
        const ray=trace(40,eta,-1,'ecal',.42,{radius}),origin=ray.path.at(-1);
        const electron=trace(core,eta,-1,'ecal',origin.dir,{origin});
        const gamma=trace(photon,eta,0,'ecal',origin.dir,{origin});
        const gap=Math.abs(phiDiff(electron.ecal.phi,gamma.ecal.phi))*1000;
        // Rotate into the photon's tangent frame; use transverse lengths in mm.
        const tangent=p=>{
          const x=p.x-origin.x,y=p.y-origin.y,a=origin.dir;
          return [1000*(x*Math.cos(a)+y*Math.sin(a)),1000*(y*Math.cos(a)-x*Math.sin(a))];
        };
        const bend=electron.path.map(tangent),flight=tangent(gamma.ecal)[0];
        const merged=gap<10,recovered=gap<window,single=merged?40:core,sc=recovered?40:core;
        return {ray,origin,electron,gamma,photon,core,bend,flight,window,gap,merged,recovered,single,sc,captions:[
          [`반경 ${f(radius)} m · ${fraction}% 복사`,`40 GeV에서 전자 ${core} GeV와 광자 ${photon} GeV로 갈라진다. 간격 ${f(gap,1)} mrad에서 SC가 ${sc} GeV를 회수한다.`],
          [`곡률 ${f(40/core)}배`,`전자 횡단 반경이 ${f(1/Math.abs(ray.k),1)} m에서 ${f(1/Math.abs(electron.k),1)} m로 줄어든다. 종단면에서는 두 경로가 거의 겹친다.`],
          [`접선에서 ${f(bend.at(-1)[1],1)} mm 이탈`,`광자의 진행 방향을 가로로 놓고 수직 거리를 확대했다. 광자는 직진하고 전자는 ECAL에 이를 때까지 휜다.`],
          [`ECAL 간격 ${f(gap,1)} mrad`,merged?'간격이 10 mrad 미만이라 같은 군집으로 읽는다.':`전자 쪽 군집에는 ${single} GeV만 남았다. 확대도는 ECAL의 방위각 차이를 보여 준다.`],
          [`단일 ${single} · SC ${sc} GeV`,recovered?`범위 ${window} mrad 안에서 복사 에너지를 한 번만 센다.`:`범위 ${window} mrad 밖의 ${photon} GeV는 전자 에너지에서 빠진다.`]
        ]};
      }
    },
    'electron-gsf':{
      name:'전자 트랙의 두 손실 가설',labels:['손실 가설','바깥 측정','가중치 갱신'],
      controls:[range('outer','바깥 p',29,20,45,1,'GeV'),range('sigma','측정 σ',5,2,9,.5,'GeV'),range('prior','큰 손실 사전값',50,10,90,5,'%')],
      calculate({outer,sigma,prior}){
        const modes=[38,28].map((p,i)=>{
          const weight=i?prior/100:1-prior/100,log=Math.log(weight)-.5*((outer-p)/sigma)**2;
          return {p,weight,log};
        });
        const large=1/(1+Math.exp(modes[0].log-modes[1].log));
        modes.forEach((m,i)=>{m.post=i?large:1-large;});
        const mean=38-10*large;
        return {outer,sigma,modes,mean,large,captions:[
          ['두 가설의 출발점은 40 GeV',`2 GeV 손실에 ${100-prior}%, 12 GeV 손실에 ${prior}%를 준다. 바깥 측정 ${outer} ± ${sigma} GeV까지 반영하면 큰 손실 비중은 ${pct(large)}다.`],
          [`측정 ${outer} ± ${sigma} GeV`,`38 GeV와의 차이는 ${f((outer-38)/sigma)}σ, 28 GeV와의 차이는 ${f((outer-28)/sigma)}σ다.`],
          [`큰 손실 가중치 ${pct(large)}`,`두 가설의 예측값을 갱신한 비율로 평균하면 ${f(mean)} GeV다. 평균이 어느 한 가설의 값일 필요는 없다.`]
        ]};
      }
    },
    'electron-id':{
      name:'전자 매칭과 선택 조건',labels:['트랙–SC','샤워 판정','격리','전환 배제'],
      controls:[choice('conversion','전환 단서','단서 없음','안쪽 히트 누락','전환 쌍 일치'),energyControl,range('dphi','Δφ',6,-40,40,2,'mrad'),range('had','HCAL H',1,0,5,.5,'GeV'),range('near','주변 합',4,0,14,1,'GeV')],
      calculate({conversion,energy,dphi,had,near}){
        const ep=energy/40,hoe=had/energy,iso=near/40;
        const match=Math.abs(dphi)<20,shape=ep>.8&&ep<1.2&&hoe<.05;
        const isolated=iso<.15,veto=conversion===0,accepted=match&&shape&&isolated&&veto;
        return {energy,dphi,had,near,ep,hoe,iso,conversion,match,shape,isolated,veto,accepted,captions:[
          [`위치 ${pass(match)} · Δφ ${dphi} mrad`,`트랙을 ECAL로 옮긴 점과 SC 중심을 비교한다. E/p는 ${f(ep,3)}이고 네 조건을 합친 결과는 ${pass(accepted)}다.`],
          [`E/p ${f(ep,3)} · H/E ${f(hoe,3)}`,`안쪽 운동량 40 GeV, SC ${energy} GeV, 뒤쪽 HCAL ${had} GeV다. 두 에너지 조건은 ${pass(shape)}다.`],
          [`격리 ${pass(isolated)} · ${f(iso,3)}`,`전자 자신의 신호를 빼고 보정한 주변 합 ${near} GeV를 40 GeV로 나눈다.`],
          [`전환 배제 ${pass(veto)} · 전체 ${pass(accepted)}`,['전환 단서가 없어도 위치·에너지·격리를 모두 통과해야 한다.','누락 히트만으로 전환을 확정할 수 없다. 이 예의 엄격한 요구에서만 제외한다.','전환 쌍과 일치해 제외한다. 좋은 E/p만으로는 구분되지 않는다.'][conversion]]
        ]};
      }
    }
  };
})();
