// Inputs carry display units. Geometry uses metres, radians and GeV (c = 1).
// The samples, uncertainties and classification rules are teaching examples, not CMS cuts.
const trackLabs = (() => {
  const fixed=(n,d=2)=>n.toFixed(d);
  const percent=n=>fixed(n*100,1)+'%';
  const rad=d=>d*Math.PI/180;
  const range=(key,name,value,min,max,step,unit='')=>({key,name,value,min,max,step,unit});
  const choice=(key,name,options,value=0)=>({key,name,options,value});
  const charge=choice('sign','전하',['q = +1','q = −1']);
  const momentum=range('pt','pₜ',1.4,.8,6,.1,'GeV');
  const direction=range('eta','η',.5,-2.4,2.4,.1);
  function helix({sign,pt,eta,angle=48,d=0,z=0}) {
    const phi=rad(angle), q=sign?-1:1, lambda=Math.atan(Math.sinh(eta));
    const x=-d*Math.sin(phi)/1000, y=d*Math.cos(phi)/1000;
    const origin={x,y,r:Math.hypot(x,y),phi:Math.atan2(y,x),dir:phi,z:z/1000,s:0};
    const ray=cmsGeometry.trace({pt,eta,q,phi,origin});
    return {...ray,phi,lambda,p:pt*Math.cosh(eta),px:pt*Math.cos(phi),py:pt*Math.sin(phi),
      pz:pt*Math.sinh(eta),radius:1/Math.abs(ray.k),d,z,dsz:z*Math.cos(lambda)};
  }
  // A controlled two-cut example also used to filter the small truth-matching sample.
  const workingPoints=['loose','tight','highPurity'];
  const cuts=[[6,5],[9,3],[12,1.5]];
  const grade=(n,chi)=>cuts.findLastIndex(([min,max])=>n>=min&&chi<=max);
  const sample=[ // truth index (-1 = unmatched), valid layers, chi2/ndof
    [0,14,.9],[1,13,1.3],[1,9,2.8],[2,10,2.3],[-1,6,4.7],[4,12,1.1],[5,8,3.9],[-1,10,2.6],[6,13,1.4]
  ].map(([truth,n,chi],i)=>({truth,n,chi,i,level:grade(n,chi)}));
  const masses=[.105658,.139570,.493677,.938272];
  const pairs=['μ⁺μ⁻','π⁺π⁻','K⁺K⁻','pπ⁻'];
  function pairMass(pt1,pt2,opening,hypothesis) {
    const m1=masses[hypothesis],m2=masses[hypothesis===3?1:hypothesis];
    const e1=Math.hypot(pt1,m1),e2=Math.hypot(pt2,m2),a=rad(opening)/2;
    const px=(pt1+pt2)*Math.cos(a),py=(pt1-pt2)*Math.sin(a),p=Math.hypot(px,py);
    return {e1,e2,px,py,p,a,m:Math.sqrt((e1+e2)**2-p*p)};
  }
  return {
    record:{
      projections:true,
      name:'히트에서 reco::Track까지', labels:['층 통과','곡률','기준점 상태'],
      controls:[charge,choice('gap','히트',['모두 측정','한 층 누락']),momentum,direction],
      calculate(v){
        const t=helix(v), missing=v.gap?Math.floor(t.hits.length/2):-1;
        const n=t.hits.length-v.gap, pixels=t.hits.filter((h,i)=>h.pixel&&i!==missing).length;
        return {...t,missing,n,pixels,captions:[
          [`유효 히트 ${n}개 · 픽셀 ${pixels} / 스트립 ${n-pixels}`,`안쪽부터 신호를 따라간다. ${v.gap?'×는 통과했지만 측정값이 없는 층이다.':'한 층을 지날 때 히트 하나를 가정했다.'}`],
          [`R = ${fixed(t.radius)} m · κ = ${fixed(t.k,3)} m⁻¹`,'자기장은 +z 방향이다. 전하를 반대로 바꾸면 휘는 방향만 바뀐다. 이상적인 원호라 한 점을 빼도 곡률은 같다.'],
          [`(pₓ, pᵧ, p_z) = (${[t.px,t.py,t.pz].map(x=>fixed(x)).join(', ')}) GeV`,`화살표는 기준점의 횡운동량 방향이다. |p| = ${fixed(t.p)} GeV이지만 입자 질량은 아직 정해지지 않았다.`]
        ]};
      }
    },
    parameters:{
      projections:true,
      name:'다섯 매개변수와 나선',labels:['횡단면','종단면','최근접점 확대'],
      controls:[charge,momentum,direction,range('angle','φ',48,-180,180,1,'°'),range('d','dₓᵧ',.6,-2,2,.1,'mm'),range('z','dz',2,-5,5,.1,'mm')],
      calculate(v){
        const t=helix(v);
        return {...t,captions:[
          [`q/p = ${fixed(t.q/t.p,3)} GeV⁻¹ · φ = ${fixed(t.phi,3)} rad`,`횡단면에서 R = ${fixed(t.radius)} m이다. pₜ를 고정하고 η를 바꾸면 q/p는 변하지만 R은 그대로다.`],
          [`λ = ${fixed(t.lambda,3)} rad · p_z = ${fixed(t.pz)} GeV`,`가로축은 z, 세로축은 반지름 r이다. η의 부호를 바꾸면 반대편으로 진행한다. 가로·세로 배율은 다르다.`],
          [`dₓᵧ = ${fixed(t.d,1)} mm · dsz = ${fixed(t.dsz)} mm`,`빔 축에 가장 가까운 횡단면 위치와 접선이다. 그곳의 dz = ${fixed(t.z,1)} mm에 cos λ를 곱하면 dsz가 된다.`]
        ]};
      }
    },
    dca:{
      projections:true,name:'어느 점이 가장 가까울까?',labels:['트랙을 따라가기','횡방향 최소','3차원 최소','거리 비교'],
      controls:[range('d','dxy',60,-120,120,5,'μm'),range('z','dz',100,-160,160,5,'μm'),range('eta','η',.7,-1.8,1.8,.1)],
      calculate({d,z,eta}){
        // Rotate the transverse tangent onto x. u is transverse path length.
        const slope=Math.sinh(eta),u=-z*slope/(1+slope*slope),z3=z+u*slope;
        const dca=Math.hypot(d,u,z3),at2=Math.hypot(d,z);
        return {d,z,slope,u,z3,dca,at2,captions:[
          ['PV에서 트랙까지의 거리','점이 국소 접선을 따라 움직인다. 가로축 u는 트랙 방향으로 잰 횡방향 거리다. 두 단면에서 같은 점을 보자.'],
          [`u = 0 · 횡방향 DCA ${fixed(Math.abs(d),1)} μm`,`주황색 점에서 dz = ${z} μm다. 이 점까지의 공간 거리는 ${fixed(at2,1)} μm지만 반드시 최솟값은 아니다.`],
          [`u = ${fixed(u,1)} μm · 3D DCA ${fixed(dca,1)} μm`,`초록색 점의 z는 ${fixed(z3,1)} μm다. PV에서 이 점으로 잇는 선은 3차원에서 접선에 수직이다.`],
          [`|dxy| ≤ DCA(3D) ≤ √(dxy² + dz²)`,`세 거리는 ${fixed(Math.abs(d),1)}, ${fixed(dca,1)}, ${fixed(at2,1)} μm다. η를 0으로 만들면 두 최근접점이 겹친다.`]
        ]};
      }
    },
    prompt:{
      projections:true,name:'생성 경로와 변위 분포',labels:['생성','약한 붕괴','딸 트랙','분포 비교'],
      controls:[choice('kind','후보',['J/ψ → μ⁺μ⁻','D⁰ → Kπ']),choice('source','생성 경로',['prompt','nonprompt'],1),range('flight','b 하드론 Lxy',500,0,900,25,'μm'),range('angle','방향 차이',10,0,10,1,'°'),range('sigma','분해능 σ',35,15,100,5,'μm')],
      calculate({kind,source,flight,angle,sigma}){
        const theta=rad(angle),c=Math.cos(theta),q=Math.sin(theta),parent=source*flight;
        // Candidate along x. Its own flight cancels in the transverse pointing residual.
        const own=kind?280:0,origin=[parent*c,parent*q,.25*parent],sv=[origin[0]+own,origin[1],origin[2]],pt=8;
        const dca=Math.abs(sv[1]),ell=sv[0]*3.0969/pt,value=kind?dca:ell;
        // Gaussian resolution convolved with an exponential via exponential quantiles.
        const scale=500*(kind?q:c*3.0969/pt),unit=kind?'DCA':'ℓ',limit=kind?400:900;
        const gauss=x=>Math.exp(-.5*(x/sigma)**2)/(Math.sqrt(2*Math.PI)*sigma);
        const samples=96,offsets=Array.from({length:samples},(_,j)=>-scale*Math.log((j+.5)/samples));
        const bins=Array.from({length:161},(_,i)=>{
          const x=kind?limit*i/160:-320+(320+limit)*i/160;
          const response=m=>gauss(x-m)+(kind?gauss(x+m):0);
          return {x,p:response(0),b:offsets.reduce((a,m)=>a+response(m),0)/samples};
        });
        return {kind,source,flight,angle,sigma,origin,sv,dca,ell,own,unit,value,bins,scale,captions:[
          [source?'nonprompt · 먼저 b 하드론이 생긴다':'prompt · PV 부근에서 생성',source?'점선은 b 하드론의 비행 구간이다. 같은 최종 상태라도 앞선 약한 붕괴가 하나 더 있다.':'이 경로에는 b 하드론의 비행 구간이 없다. 비행 거리를 조절해도 이 사건의 생성점은 움직이지 않는다.'],
          [`생성점 x = ${fixed(origin[0],1)} μm`,kind?'D⁰는 자체 수명 때문에 생성점에서 다시 280 μm 이동한다. prompt D⁰도 PV에서 떨어져 붕괴한다.':'J/ψ 자체의 비행은 이 배율에서 무시한다. 두 뮤온의 공통점으로 J/ψ가 생성된 곳을 추정한다.'],
          [`${unit} = ${fixed(value,1)} μm`,kind?'횡단면의 초록색은 PV에서 D⁰ 운동량 연장선까지의 수선이다. D⁰가 그 선을 따라 더 멀리 가도 DCA는 같다.':'횡단면의 초록색은 PV에서 붕괴점까지의 변위를 J/ψ 횡운동량에 투영한 길이다. 여기에 M/pT를 곱한다.'],
          [`σ = ${sigma} μm · ${unit} = ${fixed(value,1)} μm`,'각 곡선의 전체 면적을 1로 맞춘 비교다. 세로선은 선택한 사건의 참값이다. 비행 길이는 이 사건만, 분해능은 분포만 바꾼다.']
        ]};
      }
    },
    kinfit:{
      projections:true,name:'공통 꼭짓점과 운동학적 제약',labels:['측정','공통점','질량 제약','적합 결과'],
      controls:[choice('constraint','추가 제약',['꼭짓점만','J/ψ 질량 고정'],1),range('gap','z₁ − z₂',60,-120,120,5,'μm'),range('sigma','첫 트랙 σz',30,10,80,5,'μm'),range('mass','측정 질량',3.05,2.95,3.25,.005,'GeV'),range('rho','상관계수 ρ',.6,-.9,.9,.1)],
      calculate({constraint,gap,sigma,mass,rho}){
        // Reduced Gaussian state: y1, y2, z1, z2, m. Only cov(z1,m) is nonzero off diagonal.
        const target=3.0969,sm=.04,z1=gap/2,z2=-gap/2,s2=20,V=sigma**2+s2**2,C=rho*sigma*sm;
        const zFree=z1-sigma**2*gap/V,szFree=sigma*s2/Math.sqrt(V);
        const mFree=mass-C*gap/V,vm=sm**2-C**2/V,cov=C*s2**2/V;
        const delta=target-mFree,shift=constraint?delta:0,zFit=zFree+cov*shift/vm;
        const sz=Math.sqrt(szFree**2-(constraint?cov**2/vm:0)),mFit=mFree+shift;
        const chiFree=20**2/(2*20**2)+gap**2/V,penalty=shift**2/vm,chi=chiFree+penalty;
        // Symmetric dimuon directions ±30° about x, tilted equally in y and z.
        const momentum=m=>Math.sqrt((m/2)**2-masses[0]**2)/Math.sin(rad(30));
        return {constraint,gap,sigma,mass,rho,z1,z2,zFree,zFit,szFree,sz,mFree,mFit,target,sm,vm,chiFree,penalty,chi,p:momentum(mFit),p0:momentum(mass),pf:momentum(mFree),captions:[
          [`두 트랙의 Δz = ${gap} μm`,`x = 0에서 두 트랙을 비교한다. 첫 트랙의 σz는 ${sigma} μm, 둘째는 20 μm다. 점선은 측정한 방향의 연장이다.`],
          [`공통 z = ${fixed(zFree,1)} ± ${fixed(szFree,1)} μm`,`공통점만 요구하면 질량은 ${fixed(mFree,4)} GeV다. 첫 트랙의 z와 질량에 상관이 있으면 꼭짓점 조건만으로도 질량이 바뀐다.`],
          [constraint?`J/ψ 질량 고정 · Δχ² = ${fixed(penalty)}`:'질량 제약 없음',constraint?`추가 제약으로 z가 ${fixed(zFit-zFree,1)} μm 이동한다. ρ를 0으로 놓으면 이 이동은 사라진다.`:'두 트랙이 같은 점에서 나왔다는 조건만으로는 J/ψ라고 단정하지 않는다. 질량은 자유롭게 둔다.'],
          [`χ² / ndof = ${fixed(chi)} / ${2+constraint}`,`z = ${fixed(zFit,1)} ± ${fixed(sz,1)} μm, 각 뮤온의 운동량은 ${fixed(momentum(mFit),3)} GeV다. 질량을 고정했다면 그 값으로 신호를 확인할 수 없다.`]
        ]};
      }
    },
    impact:{
      name:'기준점과 충돌 매개변수',labels:['생성 위치','수선의 발','오차와 유의도'],
      controls:[choice('ref','기준점',['PV','빔 스폿','원점']),range('flight','비행 길이',120,0,300,5,'μm'),range('angle','딸입자 φ',40,-70,70,5,'°'),range('sigma','트랙 σ',18,5,50,1,'μm')],
      calculate({ref,flight,angle,sigma}){
        // Local straight line: all lengths in μm. Parent flies along +x.
        const pv=[70,45,240],v=[pv[0]+flight,pv[1],pv[2]];
        const b=[pv,[55,20,0],[0,0,0]][ref],sr=[10,25,0][ref];
        const phi=rad(angle),ux=Math.cos(phi),uy=Math.sin(phi),dx=v[0]-b[0],dy=v[1]-b[1];
        const along=dx*ux+dy*uy, d=-dx*uy+dy*ux, dz=v[2]-b[2]-along*Math.sinh(.6);
        const foot=[v[0]-along*ux,v[1]-along*uy],error=Math.hypot(sigma,sr),pull=d/error;
        return {pv,v,b,ref,flight,ux,uy,foot,d,dz,error,pull,captions:[
          [`부모의 횡비행 거리 ${flight} μm · 딸입자 η = 0.6`,'부모는 +x로 이동한다. 기준점을 바꿔도 실제 생성점과 딸입자의 방향은 그대로다.'],
          [`dₓᵧ = ${fixed(d,1)} μm · dz = ${fixed(dz,1)} μm`,'점선은 딸입자 접선의 연장이다. 기준점에서 이 선에 수직인 구간을 잰다. dz는 수선의 발에서 비교한다.'],
          [`σ = ${fixed(error,1)} μm · dₓᵧ / σ = ${fixed(pull)}`,`트랙과 기준점(σ = ${sr} μm)이 독립이라는 가정이다. 오차 막대는 ±1σ이며 부호는 접선 방향에 달려 있다.`]
        ]};
      }
    },
    covariance:{
      name:'오차 타원과 예측 띠',labels:['공분산','직선 전파','상관 생략 비교'],
      controls:[range('rho','상관 ρ',-.7,-.95,.95,.05),range('sd','σ(dₓᵧ)',20,5,40,1,'μm'),range('sp','σ(φ)',.4,.1,1,.05,'mrad'),range('L','거리 L',50,10,100,5,'mm')],
      calculate({rho,sd,sp,L}){
        const cov=rho*sd*sp, width=(l,r=rho)=>Math.sqrt(sd**2+(l*sp)**2+2*l*r*sd*sp);
        const sigma=width(L),independent=width(L,0);
        return {rho,sd,sp,L,cov,width,sigma,independent,captions:[
          [`Cov(dₓᵧ, φ) = ${fixed(cov)} μm·mrad`,'타원은 Δχ² = 1인 경계다. 두 축의 단위가 다르다. ρ의 부호를 바꾸면 기울기가 바뀐다.'],
          [`L = ${L} mm에서 σ(y) = ${fixed(sigma)} μm`,'중심선 주위의 띠는 각 위치에서 ±1σ다. 음의 상관이 있으면 처음에는 폭이 좁아질 수도 있다.'],
          [`상관 포함 ${fixed(sigma)} μm · 생략 ${fixed(independent)} μm`,`점선은 ρ = 0으로 놓은 예측이다. 분산의 교차항은 ${fixed(2*L*cov)} μm²이다.`]
        ]};
      }
    },
    quality:{
      name:'히트 패턴과 품질 선택',labels:['히트 패턴','적합 잔차','선택 결과'],
      controls:[range('lost','누락 층',2,0,9,1),range('chi','χ²/ndof',1.2,.1,6,.1),range('d','|dₓᵧ|',80,0,400,10,'μm')],
      calculate({lost,chi,d}){
        const n=14-lost,level=grade(n,chi),pass=level>=0?workingPoints[level]:'모두 탈락';
        const missing=[5,10,3,7,12,1,8,4,11].slice(0,lost);
        // One independent standardized residual per measured layer, one fitted offset.
        const ndof=n-1, raw=Array.from({length:n},(_,i)=>Math.sin(i*2.13+.6));
        const mean=raw.reduce((sum,x)=>sum+x,0)/n;
        const scale=Math.sqrt(chi*ndof/raw.reduce((sum,x)=>sum+(x-mean)**2,0));
        let j=0;
        const residuals=Array.from({length:14},(_,i)=>missing.includes(i)?null:(raw[j++]-mean)*scale);
        return {missing,n,level,chi,d,cuts,workingPoints,ndof,residuals,captions:[
          [`14개 층 중 ${n}개 측정 · ${lost}개 누락`,'숫자는 안쪽부터 센 층 번호다. ×는 지나갔지만 측정하지 못한 층이다. 비활성 모듈은 따로 모형화하지 않았다.'],
          [`χ²/ndof = ${fixed(chi,1)}`,'한 층에 한 측정, 공통 위치 하나를 적합하는 예다. 입력한 점수에 맞게 잔차를 만들었다. 표준화 잔차의 제곱합이 χ²이다.'],
          [`예시 최고 등급: ${pass} · |dₓᵧ|/σ = ${fixed(d/20,1)}`,'σ = 20 μm로 고정했다. 이 예시에서 출발점은 등급을 결정하지 않는다. 실제 CMS 분류기의 판정을 재현한 값이 아니다.']
        ]};
      }
    },
    efficiency:{
      name:'참입자와 트랙의 연결',labels:['매칭','효율','가짜와 중복'],
      controls:[choice('level','최소 등급',workingPoints)],
      calculate({level}){
        const truth=7, seen=new Set();
        const rows=sample.map(t=>{
          const selected=t.level>=level,duplicate=selected&&seen.has(t.truth);
          if(selected&&t.truth>=0)seen.add(t.truth);
          return {...t,selected,duplicate};
        });
        const count=rows.filter(t=>t.selected).length, matched=seen.size;
        const fake=rows.filter(t=>t.selected&&t.truth<0).length,dup=count-matched-fake;
        return {truth,rows,count,matched,seen,fake,dup,captions:[
          [`참입자 ${truth}개 · 선택한 트랙 ${count}개`,'왼쪽은 분모에 포함한 참입자, 오른쪽은 트랙이다. 공유 히트로 미리 정한 연결을 사용한다. 흐린 행은 선택에서 빠졌다.'],
          [`효율 ${matched}/${truth} = ${percent(matched/truth)}`,`연결된 참입자는 한 번만 센다. ${truth-matched}개는 선택된 트랙이 없다.`],
          [`가짜 ${fake}/${count} = ${percent(fake/count)} · 중복 ${dup}/${count} = ${percent(dup/count)}`,'분모는 선택한 트랙 수다. 점선은 같은 참입자의 추가 트랙, ×는 참입자와 연결되지 않은 트랙이다.']
        ]};
      }
    },
    secondary:{
      name:'두 딸입자와 이차 꼭짓점',labels:['두 궤적','공통점 검사','비행 방향'],
      controls:[range('length','횡거리',12,1,30,1,'mm'),range('angle','방향 차이',6,-45,45,1,'°'),range('dz','|Δz|',.1,0,2,.05,'mm'),range('sigma','σ(L)',.3,.1,1,.1,'mm')],
      calculate({length,angle,dz,sigma}){
        const alpha=rad(angle),cos=Math.cos(alpha),projection=length*cos,zPull=dz/Math.hypot(.1,.1);
        return {length,alpha,cos,dz,zPull,projection,sigma,captions:[
          [`PV에서 횡단면 교점까지 ${length} mm`,'두 딸입자의 접선을 뒤로 연장한다. 두 횡운동량의 크기는 같고 벌어진 각은 50°로 고정했다.'],
          [`|Δz| = ${fixed(dz)} mm · 차이의 유의도 ${fixed(zPull)}σ`,'교점에서 각 z의 오차를 0.10 mm로 두었다. 횡단면에서 만나더라도 z가 다르면 공통 붕괴점 가설을 의심해야 한다.'],
          [`Lₓᵧ = ${fixed(projection)} mm · cos α = ${fixed(cos,4)}`,`투영 길이의 유의도는 ${fixed(projection/sigma)}이다. 공통 꼭짓점과 부모의 운동량을 가정한 값이므로 z 검사도 함께 보자.`]
        ]};
      }
    },
    mass:{
      name:'같은 트랙, 다른 질량 가설',labels:['운동량 합','질량과 에너지','불변질량'],
      controls:[choice('hypothesis','질량 가설',pairs),range('pt1','pₜ⁺',2,.2,5,.1,'GeV'),range('pt2','pₜ⁻',2,.2,5,.1,'GeV'),range('opening','Δφ',101,0,180,1,'°')],
      calculate({pt1,pt2,opening,hypothesis}){
        const values=pairs.map((_,i)=>pairMass(pt1,pt2,opening,i)),v=values[hypothesis];
        return {...v,pt1,pt2,hypothesis,pairs,values,captions:[
          [`|p₁ + p₂| = ${fixed(v.p,3)} GeV`,'두 트랙 모두 η = 0이다. 점선으로 평행이동한 두 번째 운동량을 더한다. 질량 가설을 바꿔도 이 벡터는 같다.'],
          [`${pairs[hypothesis]} · E₁ + E₂ = ${fixed(v.e1+v.e2,3)} GeV`,'같은 운동량이라도 더 무거운 입자라고 가정하면 에너지가 커진다. 에너지는 스칼라로 더한다.'],
          [`${pairs[hypothesis]} · M = ${fixed(v.m,4)} GeV`,'각 행은 같은 두 트랙에 서로 다른 질량을 부여한 결과다. 한 쌍의 값만으로 공명이나 입자 종류를 확정할 수 없다.']
        ]};
      }
    }
  };
})();
