"use strict";

// The plots deliberately share the left-hand phase, event and fit parameters.
// Independent object exercises have their own scales; no invented detector units.
const evidence=(()=>{
  const L=lang;
  const set=(id,value)=>{
    const el=byId(id);
    if(el.textContent!==value)el.textContent=value;
  };
  const fmt=(n,d=1)=>n.toFixed(d);
  const eventTrack=recoLab.track.run(false);
  function draw(id,state,flow,experiment){
    const plot=byId("evidencePlot"), plate=drawing(plot,420,224);
    if(!plate)return;
    const c=plate.context,{cyan:C,amber:A,white:W,muted:M,line:G,ion:I,field:F,muon:U,surface:S}=ink;
    const e=state.event, f=state.lesson, phase=state.phase??state.layer??0;
    const k=Math.floor(phase), u=phase-k;
    const unit=x=>clamp(x,0,1), ease=x=>unit(x)**2*(3-2*unit(x));
    const fill=i=>ease((phase-i)*1.45);
    const margin=Math.min(18,12/plate.cssScale);
    const txt=(s,x,y,col=W,size=15,align="center")=>label(c,String(s),x,y,{color:col,size:Math.max(size,margin),align});
    const seg=(x,y,a,b,col=G,w=1.3)=>traced(c,[[x,y],[a,b]],col,w);
    function box(x,y,w,h,col=G,alpha="18"){
      c.fillStyle=col+alpha;c.fillRect(x,y,w,h);
      c.strokeStyle=col;c.lineWidth=1;c.strokeRect(x,y,w,h);
    }
    function dash(x,y,X,Y,col=M){
      c.setLineDash([4,4]);seg(x,y,X,Y,col);c.setLineDash([]);
    }
    function vector(x,y,X,Y,col,p=1){
      const a=mix(x,X,p),b=mix(y,Y,p);
      if(Math.hypot(a-x,b-y)<4)return;
      seg(x,y,a,b,col,2.6);arrow(c,a,b,Math.atan2(Y-y,X-x),col,8);
    }
    function wire(points,col,p,width=2){
      traced(c,points,col+"4a",width);
      const q=unit(p)*(points.length-1),i=Math.min(points.length-2,Math.floor(q));
      const tip=points[i].map((x,j)=>mix(x,points[i+1][j],q-i));
      if(q>0)traced(c,[...points.slice(0,i+1),tip],col,width);
      if(q>0&&p<1)particle(c,...tip,4,col);
    }
    function reading(q,eq,result,why){
      set("evidenceQuestion",q);set("evidenceLaw",eq);
      set("evidenceResult",result);set("evidenceReason",why);
      const a=q+" "+result;
      if(plot.getAttribute("aria-label")!==a)plot.setAttribute("aria-label",a);
    }
    const names=flow?.labels||leadPF.layers.map(r=>r[0]);
    const peak=e?Math.max(...e.adc):0;
    set("evidenceTag",f?L("비교 실험 · ","Example · ")+flow.name:
      state.kalman?L("1차원 칼만 예시","1D Kalman example"):experiment+(experiment==="CMS"?" · #42":""));
    set("evidencePhase",(k+1)+" / "+names.length+"  "+names[k]);

    // A radial slice unrolled left-to-right: tracker, crystals, absorber, coil and chambers.
    function detector(){
      const sel=state.sample||leadPF.samples[[0,1,2,4][k]];
      const response=id==="response";
      const rows=leadPF.samples;
      const bands=[[58,93,"Si",C],[163,51,"ECAL",I],[225,66,"HCAL",A],[332,72,"μ",U]];
      for(const [j,[x,w,name,col]] of bands.entries()){
        const active=response?k===j:!!sel[["track","ecal","hcal","muon"][j]];
        txt(name,x+w/2,13,active?col:M);
        box(x,31,w,167,active?col:G,"0b");
        if(j===0||j===3){
          for(let i=0;i<(j?3:6);i++){
            const xx=x+8+i*(j?27:15);
            for(let y=34;y<190;y+=16)box(xx,y,j?6:2,13,col,"19");
          }
        }else{
          const nx=j===1?4:6;
          for(let a=0;a<nx;a++)for(let b=0;b<16;b++)
            box(x+2+a*(w-3)/nx,34+b*10,(w-3)/nx-2,8,G,"14");
        }
      }
      for(let i=0;i<18;i++)box(303,32+9*i,16,6,F,"4a");
      for(const [i,s] of rows.entries()){
        const y=50+32*i,focus=response?!!s[["track","ecal","hcal","muon"][k]]:s.tag===sel.tag;
        const tint=[C,I,A,F,U][i];
        const bend=s.track?(s.tag==="C"?-1:1):0;
        const Y=x=>y+bend*8*Math.sin(Math.PI*unit((x-36)/150));
        const end=s.muon?404:s.hcal?273:196;
        const reach=response?[153,214,291,404][k]:404;
        c.save();c.globalAlpha=focus?1:.43;
        txt(s.tag,16,y,tint,16);
        const xs=Array.from({length:39},(_,n)=>mix(34,end,n/38));
        const points=xs.map(x=>[x,Y(x)]);
        if(!s.track)c.setLineDash([4,4]);
        const edge=response?mix([34,153,214,291][k],reach,ease(u*1.6)):404;
        if(response||k>=1)wire(points,tint,(edge-34)/(end-34),focus?2.2:1.3);
        c.setLineDash([]);
        if(s.track)for(let j=0;j<6;j++){
          const x=67+j*15;
          if(x<=edge)particle(c,x,Y(x),3,tint);
        }
        for(const [hit,x,col] of [[s.ecal,180,I],[s.hcal,249,A]]){
          if(hit&&edge>x-10){
            for(let h=-1;h<=1;h++)for(let r=0;r<4;r++){
              const dy=6*h+Math.sin(r*5)*2;
              const xx=x+r*8;
              if(xx<edge)disc(c,xx,y+dy,Math.max(1.4,4.7-Math.abs(h)*1.6-.58*r),col);
            }
            if(!response&&k>=1)orbit(c,x+11,y,21,11,tint,1.6);
          }
        }
        if(s.muon)for(const x of [176,238,260,283,343,370,397]){
          if(x<=edge)particle(c,x,y,x<300?2:3.8,U);
        }
        c.restore();
      }
      txt(L("안쪽 → 바깥쪽","Inner → outer"),116,214,M,14);
      txt(L("코일","Coil"),311,214,F,14);
      if(response){
        const probes=["A · C · E","A · B  +  C","C · D","E"];
        reading(L("입자마다 어느 층에 신호를 남길까?","Which layers see each particle?"),
          L("가로 한 줄 = 입자 하나","One row per particle"),
          bands[k][2]+"   →   "+probes[k],
          [L("전하를 띤 A·C·E는 실리콘에 점을 남깁니다. B·D는 트래커 안에서 중성입니다.","Charged A, C and E leave silicon hits. B and D have no prompt track."),
           L("A와 B는 ECAL에서 샤워를 만듭니다. A에만 안쪽 트랙이 연결됩니다. C도 일부를 남깁니다.","A and B shower in ECAL. Only A has a matching track. C deposits a fraction too."),
           L("C와 D의 샤워는 HCAL까지 이어집니다. C에는 트랙이 있지만 D에는 없습니다.","C and D shower in HCAL, but only C is linked to a track."),
           L("E는 열량계에 적은 에너지만 남긴 뒤 바깥 챔버에서도 측정됩니다.","E leaves little calorimeter energy but continues to the outer chambers.")][k]);
      }else{
        const chain=[sel.track?"Si":"∅ Si",sel.ecal?"ECAL":"",sel.hcal?"HCAL":"",sel.muon?"μ":""].filter(Boolean).join(" → ");
        reading(L("어떤 신호가 같은 입자에서 왔을까?","Which deposits belong together?"),
          sel.tag+"   "+chain, k===3?sel.symbol+" · "+sel.name:names[k],
          [sel.signals,leadPF.layers[1][1],sel.link,sel.estimate][k]);
      }
    }

    function digitise(){
      const n=(k===0||k===3)?4:clamp(Math.floor(u*12),0,9), v=e.adc[n], x=j=>28+40*j;
      txt(L("시료 A · 25 ns 간격","A · every 25 ns"),14,14,W,15,"left");
      txt("ADC",402,14,C,15,"right");
      for(let i=0;i<10;i++){
        const col=n===i?A:C,h=e.adc[i]*.88;
        box(x(i)-12,126-h,24,h,col,n===i?"90":"36");
        txt(e.adc[i],x(i),113-h,col,14);
        txt(i,x(i),141,n===i?A:M,14);
      }
      dash(10,119,407,119,A);
      for(let bit=0;bit<8;bit++){
        const high=v & (1<<(7-bit));
        const xx=116+bit*36;
        box(xx,167,30,31,high?C:G,high?"40":"12");
        txt(high?1:0,xx+15,183,high?C:M,17);
      }
      txt(v+" →",57,182,A,20);
      txt("2⁷",130,213,M,13);txt("2⁰",383,213,M,13);
      reading(L("빛 신호가 어떤 숫자로 남을까?","How does light become a code?"),
        "ADC["+n+"] = "+v+"   ·   "+n*25+" ns",
        L("최댓값 − 기준선 = ","Peak − baseline = ")+peak+" − 8 = "+(peak-8),
        L("주황색 표본 한 개를 아래에서 이진수로 읽습니다. 높이를 바꾸면 사건 조립에 실릴 숫자도 달라집니다. 8칸은 이 예시의 표시 폭입니다.","The amber sample is shown in eight bits for illustration. Vary its amplitude to change the data sent to the builder."));
    }

    function buffer(){
      const active=e.accept?C:A;
      txt("BX",18,20,M,15,"left");
      for(let i=0;i<7;i++){
        const x=62+i*53,tint=i===3?active:G;
        txt("#"+(39+i),x+13,20,i===3?active:M,14);
        box(x-9,39,44,78,tint,i===3?"39":"0c");
        for(let j=0;j<10;j++){
          const value=i===3?e.adc[j]:10+Math.sin(i*1.7+j)*4;
          seg(x-4,45+j*7,x-4+value*.3,45+j*7,i===3?active:M,3);
        }
      }
      const x=234;
      if(id==="l1"){
        const p=unit(phase/3);
        seg(24,146,396,146,G,4);seg(24,146,24+372*p,146,active,4);
        txt(L("판정 대기","Pending"),24,172,M,15,"left");
        txt(e.accept?"L1A":"VETO",395,172,active,18,"right");
        particle(c,24+372*p,146,4,active);
        vector(x,120,x,182,active,fill(3));
        txt(e.accept?L("읽기 → DAQ","Read → DAQ"):L("덮어쓰기","Overwrite"),x,201,active,16);
        reading(L("어느 교차의 원본 신호를 읽을까?","Which crossing should be read out?"),
          "#42 · ECAL A · max ADC = "+peak,
          e.accept?L("L1 승인 → 42번 판독","L1 accepts → read #42"):L("L1 거절 → 판독 중단","L1 veto → no readout"),
          L("간추린 신호로 판단하는 동안 원본은 잠시 보관합니다. 승인 여부는 직접 바꾸는 입력이며 ADC 한 값으로 정하지 않습니다.","Full samples wait while L1 evaluates fast signals. Acceptance here is an input, not a cut on one ADC value."));
      }else{
        for(let j=0;j<4;j++){
          const y=142+21*j,col=[C,I,A,U][j];
          txt(["Si","ECAL","HCAL","μ"][j],12,y,col,14,"left");
          const start=77+70*j;
          wire([[start,y],[352,y]],col,fill(1+j*.2));
          particle(c,mix(start,352,fill(1+j*.2)),y,3,col);
          box(354,y-8,54,17,col,fill(2+j*.15)>.7?"4d":"10");
          txt("#42",381,y,col,13);
        }
        reading(L("어떤 조각을 한 사건으로 합칠까?","Which fragments belong together?"),
          "ECAL A · ["+e.adc.slice(2,7).join(", ")+"]",
          L("같은 번호 4개 → RAW #42","4 matching fragments → RAW #42"),
          L("위쪽에서 선택한 #42의 실리콘·열량계·뮤온 데이터를 모읍니다. 인접한 #41, #43 신호는 섞지 않습니다.","Only fragments tagged #42 join this event. Samples from #41 and #43 stay separate."));
      }
    }
    function gate(){
      if(experiment!=="CMS"){
        const n=names.length;
        for(const [i,name] of names.entries()){
          const x=210+(i-(n-1)/2)*96;
          if(i<n-1)wire([[x+15,103],[x+81,103]],C,fill(i));
          orbit(c,x,103,15,15,i<=k?C:G,2);txt(i+1,x,103,i<=k?W:M);
          txt(name,x,145,i===k?C:M,14);
        }
        txt(experiment,210,45,W,22);
        reading(L("어떤 순서로 신호를 처리할까?","How are signals processed?"),names.join(" → "),names[k],flow.notes[k]);return;
      }
      const status=state.match?C:A;
      txt(L("2023 PbPb · 경로 예시","2023 PbPb · example path"),210,14,M);
      ["HF−","HF+","ZDC ≥ 1"].forEach((label,i)=>{
        const y=58+i*54, ok=state.inputs[i], col=ok?C:A;
        txt(label,12,y,W,15,"left");
        // One binary flag per condition; no invented calorimeter threshold.
        box(104,y-16,44,32,col,"30");txt(ok?1:0,126,y,col,20);
        wire([[148,y],[184,y],[212,112]],col,fill(2.55+.2*i));
      });
      orbit(c,242,112,30,30,status,2);txt("AND",242,112,status,17);
      vector(272,112,323,112,status,fill(3));
      for(let i=0;i<4;i++)box(328+i*2,79-i*3,70,68,G);
      txt(state.match?"#42":"×",366,108,status,21);txt(state.match?L("저장","Store"):L("탈락","Reject"),366,167,status,16);
      txt(state.inputs.map(Number).join(" ∧ ")+"  =  "+Number(state.match),210,208,W,18);
      reading(L("L1을 통과하면 모두 저장될까?","Is every L1 accept stored?"),
        "HF− ∧ HF+ ∧ (ZDC ≥ 1)",
        state.match?L("세 조건 충족 → 저장","All true → store #42"):L("조건 불충족 → 이 경로에서 제외","Condition failed → skip this path"),
        L("아래 신호를 하나 끄면 연결이 끊깁니다. L1은 데이터를 읽을지, 여기서는 이 경로로 저장할지를 결정합니다.","Disable one input to see why the path fails. L1 authorises readout; this HLT path decides whether to store the event."));
    }
    function bars(items,max,threshold){
      const a=116,b=343;
      items.forEach(([name,value,col,caption],i)=>{
        const y=58+i*55;
        txt(name,12,y,col,15,"left");
        box(a,y-10,b-a,20,G);
        const end=a+(b-a)*unit(Math.abs(value)/max);
        seg(a,y,end,y,col,12);disc(c,end,y,3,W);
        txt(caption??fmt(value,2),413,y,col,15,"right");
      });
      if(threshold!=null){
        const x=a+(b-a)*threshold/max;
        dash(x,33,x,189,A);txt(threshold,x,205,A);
      }
    }
    function tracks(){
      const m=f||eventTrack;
      const late=k>=3;
      txt(late?L("L4 + L5 · 누적 χ²","L4 + L5 · total χ²"):L("L4 · 잔차로 후보 비교","L4 · residual test"),210,15);
      const score=b=>b.chi<9&&late?b.score:b.chi;
      bars(m.branches.map(b=>[b.id+"  "+(b.chi>=9?"×":late&&b===m.best?"✓":""),score(b),b.chi>=9?A:b===m.best?C:F]),14,late?null:9);
      if(late)txt(L("C: L4 탈락","C: out at L4"),405,206,A,14,"right");
      txt(L("작을수록 잘 맞음","Smaller fits better"),15,206,M,14,"left");
      if(f)return;
      const best=m.best;
      reading(L("같은 층에서 어느 히트를 이을까?","Which hit continues the track?"),
        late?"χ²(L4) + χ²(L5)":"χ² = r² / (P + R)   ·   χ² < 9",
        late?best.id+"  "+fmt(best.score,2)+" < "+fmt(m.branches[1].score,2):L("A·B 유지 / C 제외","Keep A and B; reject C"),
        L("한 층에서 세 점을 비교한 예입니다. C는 예측에서 너무 멀고, 다음 층까지 보면 A가 더 잘 맞습니다. 17의 트랙에서 다음 히트를 바꿔 보세요.","C is too far from the prediction. A fits better after adding L5. Change the next hit in the track exercise in 17."));
    }
    function vertex(){
      const X=z=>40+z*67;
      const w=e.measurements.map(([,s])=>1/(s*s)),sum=w.reduce((a,b)=>a+b);
      txt(L("빔 축 위치 z  [mm]","Beam coordinate z [mm]"),114,16);
      txt(L("가중치","Weight"),357,16);
      for(let i=0;i<=3;i++){seg(X(i),174,X(i),180,G);txt(i,X(i),193,M);}
      e.measurements.forEach(([z,s],i)=>{
        const y=58+45*i,col=[F,C,I][i];
        txt(["A","C","E"][i],12,y,col);
        seg(X(z-s),y,X(z+s),y,col,2);
        for(const x of [X(z-s),X(z+s)])seg(x,y-6,x,y+6,col,2);
        particle(c,X(z),y,4,col);
        txt(fmt(z)+" ± "+fmt(s,2),X(z+s)+8,y,col,14,"left");
        box(317,y-10,88,20,G);
        seg(317,y,317+w[i]*5*fill(1),y,col,9);
        txt(Math.round(100*w[i]/sum)+"%",360,y+21,col,13);
      });
      const x=X(e.z);
      if(k>=2)dash(x,35,x,35+140*fill(2),W);
      txt("z = "+fmt(e.z,2)+" mm",213,213,C);
      reading(L("세 궤적의 출발점이 왜 C에 가까울까?","Why is the vertex closest to C?"),
        "wᵢ = 1 / σᵢ²   ·   z = Σ wᵢ zᵢ / Σ wᵢ",
        "z = "+fmt(e.z,2)+" mm",
        L("막대가 짧을수록 위치 오차가 작습니다. C는 ±0.25 mm로 가장 정밀해 가중치의 61%를 차지합니다.","Short bars mean smaller uncertainty. C has the smallest error, ±0.25 mm, so it carries 61% of the weight."));
    }
    function jets(){
      const rho=f?f.rho:e.rho, raw=f?f.jets[0].pt:e.jet.pt,area=f?f.area:Math.PI*e.R*e.R;
      const sub=rho*area,corrected=raw-sub;
      const p=fill(f?4:2);
      txt("pT  [GeV]",210,14,W,16);
      bars([[L("원래 값","Raw"),raw,F],[L("배경","Bkg."),sub*p,A],[L("보정 후","Corrected"),raw-sub*p,C]],Math.max(80,raw+3,sub+3));
      txt(fmt(raw)+" − "+fmt(sub*p)+" ≈ "+fmt(raw-sub*p)+" GeV",210,208,C,17);
      if(!f)reading(L("주변 입자가 제트에 얼마나 섞일까?","How much comes from the background?"),
        "ρ × πR² = "+rho+" × "+fmt(area,3)+" GeV",
        L("보정 후 pT = ","Corrected pT = ")+fmt(corrected)+" GeV",
        L("아래에서 ρ를 올려 보세요. 원래 제트는 그대로이고 빼는 배경만 늘어납니다. 이 차이는 매질에 잃은 에너지가 아닙니다.","Increase ρ. The raw jet stays fixed while more background is subtracted. This is not energy lost to the medium."));
    }


    function matchedMuon(){
      const y=89, discrepancy=f.pull*19;
      txt(L("트래커에서 예측","From tracker"),103,17,C);
      txt(L("챔버 측정","Chambers"),334,17,U);
      for(let i=0;i<6;i++)box(19+i*20,39,5,145,F);
      for(let j=0;j<3;j++){
        const x=241+j*60;
        for(let i=0;i<4;i++){
          box(x+i*7,37,5,155,U);
          particle(c,x+i*7+2,y+discrepancy+(i%2?1:-1),3,U);
        }
        if(k>=1)seg(x-6,y+discrepancy,x+32,y+discrepancy,U,3);
      }
      box(144,y-57,79,114,G,"21");
      dash(134,y,406,y,C);
      wire(Array.from({length:41},(_,j)=>[13+j*5.3,y+62*(1-j/40)**2]),C,fill(2));
      for(let j=0;j<6;j++)disc(c,21+j*20,y+62*(1-(8+j*20)/212)**2,3,C);
      for(const sign of [-1,1])dash(135,y+57*sign,403,y+57*sign,M);
      vector(226,y,226,y+discrepancy,f.ok?C:A,fill(3));
      txt("±3σ",182,52,M,14);
      txt("Δx / σ = "+fmt(f.pull)+(f.ok?" < 3":" > 3"),213,209,f.ok?C:A,17);
    }

    function shower(photon){
      // Energy in neighbouring crystals. For electrons the separated deposits
      // represent an electron core and a bremsstrahlung photon.
      const cells=photon?(f.converted?[1,7,14,7,1]:[0,3,24,3,0]):[0,f.core,0,0,f.loss];
      const max=Math.max(...cells), col=photon?I:C;
      txt(photon?L("결정마다 쌓인 에너지","Energy per crystal"):L("전자와 복사 광자","Electron and radiated photon"),143,13);
      txt("ECAL · GeV",402,13,M,14,"right");
      for(let i=0;i<5;i++){
        const x=66+i*71, v=cells[i];
        box(x-28,40,56,128,G,"0a");
        for(let j=0;j<6;j++)seg(x-28,48+j*20,x+28,48+j*20);
        const height=115*v/max*fill(i===4&&!photon?1:0);
        const tint=!photon&&i===4?A:col;
        if(height>0){
          box(x-21,163-height,42,height,tint,"62");
          for(let n=1;n<=v;n++)disc(c,x+16*Math.sin(n*11),163-height*n/v,2,tint);
        }
        txt(v,x,184,v?tint:M,16);
      }
      const a=photon?38:108;
      traced(c,[[a,197],[a,201],[378,201],[378,197]],C,1.6);
      txt("Σ = "+cells.reduce((n,x)=>n+x,0)+" GeV",215,215,C,14);
    }
    function hadrons(){
      txt(L("같은 방향 · 에너지 비교","Energy along one direction"),210,16);
      const n=f.E-f.p;
      bars([["ECAL",f.ecal,I],["HCAL",f.raw*1.2,A],["p (Si)",f.p,C]],35);
      if(f.track){
        const x=110+234*f.p/35;
        dash(x,36,x,183,C);
      }
      txt(f.track?"ΔE = "+fmt(n)+" GeV  ·  "+fmt(n/3)+"σ":L("트랙 없음 → 중성","No track → neutral"),210,206,f.n?A:C,16);
    }
    function missing(){
      const X=x=>74+x*5.5,Y=y=>170-y*5.5;
      for(let i=0;i<6;i++)seg(X(i*10),18,X(i*10),204,G);
      for(let j=0;j<4;j++)seg(12,Y(j*10),379,Y(j*10),G);
      vector(13,Y(0),397,Y(0),M);vector(X(0),208,X(0),8,M);
      txt("px",397,190,M);txt("py",43,15,M);
      let x=0,y=0;
      const points=[[x,y]];
      for(const [j,[dx,dy]] of f.vectors.entries()){
        const col=[C,I,U][j];
        vector(X(x),Y(y),X(x+dx),Y(y+dy),col,ease((phase-j*.29)*2.4));
        x+=dx;y+=dy;points.push([x,y]);
        txt(["e⁻","h⁺","μ⁻"][j],X(x)+17,Y(y)-12,col);
      }
      if(k>=2)dash(X(0),Y(0),X(x),Y(y),W);
      if(k>=3)vector(X(x),Y(y),X(0),Y(0),A,fill(3));
      txt("Σ = ("+x+", "+y+") GeV",245,207,W,16);
    }
    function kalman(){
      const gain=9/13;
      txt(L("예측 중심에서의 거리","Offset from prediction"),210,18);
      const x=v=>210+10*v;
      const curve=(mu,s,col,p)=>wire(Array.from({length:121},(_,i)=>{
        const v=i*.30-18;
        return [x(v),165-105*Math.exp(-.5*((v-mu)/s)**2)];
      }),col,p,2.5);
      seg(15,165,404,165);
      for(const v of [-14,0,6,14]){dash(x(v),47,x(v),165);txt(v,x(v),183,M);}
      curve(0,3,F,1);curve(6,2,A,fill(1));curve(6*gain,Math.sqrt(9*(1-gain)),C,fill(3));
      txt(L("예측","Prior"),84,209,F);txt(L("측정","Hit"),202,209,A);txt(L("갱신","Updated"),321,209,C);
      reading(L("예측과 히트 사이 어디로 옮길까?","How far should the prediction move?"),
        "K = 9 / (9 + 4) = "+fmt(gain,2),"Δx = "+fmt(gain,2)+" × 6 ≈ "+fmt(6*gain,2),
        L("오차가 더 작은 측정 쪽으로 이동합니다. −14의 잔차는 χ² = 15.08로 예시 기준 9를 넘어 제외합니다.","The more precise hit gets greater weight. The hit at −14 scores 15.08, above the example cut of 9."));
    }
    function object(){
      const key=f.key;
      const q={
        track:L("갈라진 후보 중 어느 트랙이 남을까?","Which branch survives?"),
        muon:L("안쪽 트랙과 바깥 선분은 같은 뮤온일까?","Do the segments match the track?"),
        electron:L("전자가 잃은 에너지를 어디서 찾을까?","Where did the electron lose energy?"),
        photon:L("변환된 광자는 어떤 흔적을 남길까?","What changes when a photon converts?"),
        charged:L("트랙과 열량계 값을 더해도 될까?","Should we add track and shower energy?"),
        neutral:L("트랙이 설명하지 못한 에너지는?","How much energy is unmatched?"),
        jet:L("두 제트 중 배경을 빼면 무엇이 남을까?","Which jets survive subtraction?"),
        met:L("보이는 입자의 벡터 합을 어떻게 닫을까?","Which vector closes the balance?")
      }[key];
      if(key==="track")tracks();
      else if(key==="muon")matchedMuon();
      else if(key==="electron"||key==="photon")shower(key==="photon");
      else if(key==="jet")jets();
      else if(key==="met")missing();
      else hadrons();
      const why={
        track:L("C는 첫 검사에서 탈락합니다. 다음 층의 히트를 바꾸면 A와 B의 누적 오차가 달라집니다.","C fails the first cut. Change the next hit to change the A/B ranking."),
        muon:f.ok?L("측정이 예측 범위 안입니다. 안쪽과 바깥쪽 곡률을 함께 사용합니다.","The chamber signal lies inside the match window. Both curvature estimates can be used."):
          L("측정이 예측에서 3σ 넘게 벗어나 이 두 궤적을 하나로 합치지 않습니다.","The offset exceeds 3σ. These tracks are not combined."),
        electron:L("중심 결정만 읽으면 복사 광자의 에너지가 빠집니다. 두 덩어리를 묶으면 40 GeV가 됩니다.","The electron core alone misses the radiated photon. Both deposits sum to 40 GeV."),
        photon:L("변환되면 두 전하가 휘어 에너지가 더 넓게 퍼집니다. 여기서는 합은 30 GeV로 같습니다.","The converted pair bends apart. The shape changes but the total remains 30 GeV."),
        charged:f.n?L("차이가 2σ를 넘습니다. 트랙으로 설명되지 않는 부분만 중성 후보로 분리합니다.","The excess exceeds 2σ. Only the unmatched energy forms a neutral candidate."):
          L("두 값이 오차 안에서 맞습니다. 한 입자를 두 번 세지 않도록 더하지 않고 가중 평균합니다.","Both measurements agree. Average rather than sum to avoid counting one particle twice."),
        neutral:f.track?L("30.8 GeV 중 트랙이 설명하는 20 GeV를 빼면 중성 후보에 10.8 GeV가 남습니다.","Subtract the matched 20 GeV from 30.8 GeV to obtain 10.8 GeV of neutral energy."):
          L("연결되는 트랙이 없어 보정한 에너지를 모두 중성 강입자에 배정합니다.","No track is linked. Assign all the calibrated energy to the neutral candidate."),
        jet:L("가장 센 제트를 비교합니다. 같은 면적에서는 배경 밀도가 높을수록 빼는 양이 큽니다.","The leading jet is shown. At fixed area a denser event needs a larger subtraction."),
        met:L("주황 화살표는 벡터 합의 반대 방향입니다. 뮤온을 빼면 검출 누락만으로도 값이 커집니다.","The amber arrow closes the sum. Removing the muon raises the imbalance even without new invisible particles.")
      }[key];
      reading(q,f.math[k],f.results[k],why);
    }

    if(f)object();
    else if(state.kalman)kalman();
    else if(id==="response"||id==="reco")detector();
    else if(id==="digi")digitise();
    else if(id==="l1"||id==="daq")buffer();
    else if(id==="trigger")gate();
    else if(id==="tracks")tracks();
    else if(id==="vertex")vertex();
    else if(id==="analysis")jets();
  }
  return {draw};
})();
