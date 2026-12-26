const muonDesignURL='https://doi.org/10.1088/1748-0221/3/08/S08004';
const muonRun3=['CMS Run 3 · Muon system','https://arxiv.org/abs/2309.05466'];

// Keep the detector and its readout at the same text scale in either layout.
function muonPlate(c,w,h,t){
  const kit=motionKit(c),{seg,vector,dot,path}=kit;
  const side=w>=540,l=12,r=side?Math.round(.53*w):w-12;
  const a=side?r+28:l,b=w-12,size=clamp(Math.round((r-l)/25),12,15);
  const text=(s,x,y,col=ink.muted,align='left',bold=false)=>kit.text(s,x,y,col,align,bold,size);
  const y=f=>mix(32,side?h-16:184,f),z=f=>mix(side?16:205,h-15,f);
  const phase=i=>clamp(4*t-i,0,1);
  const ion=(x,y)=>{
    seg([x-2.6,y],[x+2.6,y],ink.white,1.4);
    seg([x,y-2.6],[x,y+2.6],ink.white,1.4);
  };
  if(side)seg([r+14,10],[r+14,h-10],ink.rail);
  else seg([l,195],[r,195],ink.rail);
  const key=f=>mix(l,r,f);
  vector([l,15],[l+16,15],ink.amber);text('μ',l+21,15,ink.amber);
  dot([key(.20),15],ink.cyan);text('e⁻',key(.20)+8,15,ink.cyan);
  ion(key(.39),15);text('ion',key(.39)+8,15,ink.white);
  const pulse=key(.66);
  path([[pulse,16],[pulse+4,16],[pulse+8,9],[pulse+12,19],[pulse+16,16]],ink.measurement,2);
  text('Signal',pulse+22,15,ink.measurement);
  return {...kit,text,phase,ion,side,l,r,a,b,y,z};
}

const muonDriftSpeed=.054; // mm/ns
function muonDT({c,w,h,t,value}){
  const {text,phase,ion,side,l,r,a,b,y,z,seg,vector,bar,dot,ring,cross}=muonPlate(c,w,h,t);
  const {white,muted,steel,amber,cyan,measurement:signal,rail}=ink;
  const d=value*muonDriftSpeed,tB=(21-d)/muonDriftSpeed;
  const elapsed=phase(1)*Math.max(value,tB),candidates=phase(2),fit=phase(3);
  const x=mm=>mix(l+20,r,(mm+42)/84),truth=x(d);
  const bottom=side?.79:.85,level=j=>y(bottom*(j+.5)/4);
  for(let j=0;j<4;j++){
    const rowA=j%2===1,cy=level(j),sy=y(bottom*j/4);
    text(rowA?'A':'B',l,cy,white,'left',true);
    for(let wire=rowA?-42:-21;wire<=42;wire+=42){
      const left=x(Math.max(-42,wire-21)),right=x(Math.min(42,wire+21));
      bar(left+1,sy+1,right-left-2,2*(cy-sy)-2,steel,.15);
      seg([left,sy],[left,2*cy-sy],steel,2);
      dot([x(wire),cy],white,2.6);
    }
    seg([r,sy],[r,2*cy-sy],steel,2);
    seg([x(-42),sy],[r,sy],steel,1.4);
  }
  seg([x(-42),y(bottom)],[r,y(bottom)],steel,1.4);
  for(const mm of [-21,0,21])text(mm>0?'+21':mm,x(mm),y(bottom)+14,muted,'center');
  text('mm',l,y(bottom)+14);
  if(side)text('●  Anode wire',l,y(1),white);
  if(phase(1)<1)vector([truth,y(0)-6],[truth,y(bottom)+4],amber,phase(0),1.7);
  for(let j=0;j<4;j++){
    const cy=level(j),wire=j%2?0:21,dist=d-wire,wx=x(wire);
    if(phase(0)<(j+.5)/4)continue;
    const remaining=Math.max(0,Math.abs(dist)-elapsed*muonDriftSpeed);
    if(remaining>1e-8){
      ion(truth,cy-7);
      const ex=x(wire+Math.sign(dist)*remaining);
      seg([wx,cy],[ex,cy],cyan,1,[3,3]);dot([ex,cy],cyan,3.4);
    }else{
      ring([wx,cy],5,signal,1.6);
      if(candidates===0)ring([wx,cy],6+3*phase(1),cyan,1,[2,3]);
    }
    if(!candidates)continue;
    for(const sign of [-1,1]){
      const cx=x(wire+sign*dist*candidates);
      seg([wx,cy],[cx,cy],signal,1.5,[3,2]);
      if(sign===-1&&fit>=(j+.5)/4)cross([cx,cy],muted);
      else ring([cx,cy],4,signal,2);
    }
  }
  if(fit)vector([truth,y(0)],[truth,y(bottom)],signal,fit,2.4);

  text('Drift time',a,z(0),white,'left',true);text('54 μm/ns',b,z(0),cyan,'right');
  for(const [i,dt] of [value,tB].entries()){
    const cy=z((i+1)*(side?.15:.31)),now=Math.min(dt,elapsed),length=b-a-100;
    text(i?'B':'A',a,cy,white,'left',true);
    bar(a+20,cy-4,length,8,rail);bar(a+20,cy-4,length*now*muonDriftSpeed/21,8,now<dt?cyan:signal);
    text(`${now.toFixed(1)} ns`,b,cy,now<dt?cyan:signal,'right');
  }
  if(side){
    text('Wire A · 0 mm',a,z(.46),white);
    text('Wire B · +21 mm',a,z(.73),white);
    if(candidates===1){
      text(`−${d.toFixed(2)}  |  +${d.toFixed(2)} mm`,a,z(.57),signal);
      text(`+${d.toFixed(2)}  |  +${(42-d).toFixed(2)} mm`,a,z(.84),signal);
    }
  }else text(candidates===1?`A: ±${d.toFixed(2)} mm`:'●  Anode wire',a,z(1),white);
  if(fit)text(`Fit: +${d.toFixed(2)} mm`,b,z(1),signal,'right',true);
}

// Three normalized strip charges: the central share is fixed, not a fitted CSC response.
function muonStripOffset(right){return (2*right-40)/100;}
function muonCSC({c,w,h,t,value}){
  const k=muonPlate(c,w,h,t);
  const {text,phase,ion,side,l,r,a,b,y,z,seg,vector,bar,dot,ring,sweep}=k;
  const {white,steel,amber,cyan,measurement:signal,rail}=ink;
  const pitch=(r-l)/3,offset=muonStripOffset(value),hit=(r+l)/2+pitch*offset;
  const wire=y(.295),cathode=y(.575),drift=phase(1),read=phase(2),fit=phase(3);
  bar(l,y(0),r-l,cathode-y(0),steel,.08);
  bar(l,y(0),r-l,5,steel);text('Cathode',l+4,y(0)+15,white);
  seg([l,wire],[r,wire],white,2);text('Anode',l+4,wire-10,white);
  vector([hit,y(0)-5],[hit,cathode+5],amber,phase(0),1.7);
  const avalanche=clamp((drift-.68)/.32,0,1);
  for(const s of [-1,1]){
    if(phase(0)<(s===1?.70:.3))continue;
    const start=wire+s*(cathode-wire)*.6;
    ion(hit+7,start);
    if(!avalanche)dot([hit,mix(start,wire,drift/.68)],cyan,3);
    for(let j=0;j<Math.ceil(4*avalanche);j++){
      const angle=j*Math.PI/4+.35,dx=s*Math.cos(angle),dy=s*Math.sin(angle);
      if(read<1)dot([hit+dx*5,wire+dy*5],cyan,2);
      ion(hit+dx*(7+read*7),wire+dy*(7+read*7));
    }
  }
  if(avalanche)ring([hit,wire],5+avalanche*4,signal,2);
  if(read)seg([hit,wire],[mix(hit,r,read),wire],signal,2.8);
  for(const [i,q] of [40-value,60,value].entries()){
    const cx=l+pitch*(i+.5),amplitude=q/60;
    bar(cx-pitch/2+2,cathode,pitch-4,7,steel,.75);
    if(avalanche&&q){
      // Field coupling only: no electron crosses the cathode.
      seg([hit,wire+8],[cx,cathode],signal,1+amplitude,[2,4]);
      bar(cx-pitch/2+2,cathode,pitch-4,7,signal,amplitude*avalanche);
    }
    bar(cx-pitch*.33,cathode+10,pitch*.66,(y(.79)-cathode-10)*amplitude*read,signal,.85);
    if(read===1)text(`${q}%`,cx,y(.875),signal,'center',true);
  }
  if(fit)vector([hit,cathode+8],[hit,y(.81)],white,fit,1.8,5);
  text('Strip charge',l,y(1),white,'left',true);
  if(fit)text(`x = ${(6*offset).toFixed(2)} mm`,r,y(1),signal,'right',true);

  // Face view: the radial strip coordinate and a discrete wire group are independent.
  const m=side?b:(a+b)/2-9,center=(a+m)/2,top=z(0)+16,base=side?z(.44):z(1);
  text('Wire group',a,z(0),white,'left',true);
  for(let j=-2;j<=2;j++){
    seg([center+j*(m-a)*.115,top],[center+j*(m-a)*.20,base],steel,2);
  }
  for(let j=-4;j<=4;j++){
    const gy=mix(top,base,.5+j*.103);
    seg([a,gy],[m,gy],read&&Math.abs(j)<=1?signal:ink.line,Math.abs(j)<=1?2:1);
  }
  if(fit){
    const fx=center+offset*(m-a)*.1575;
    seg([center+offset*(m-a)*.115,top],[center+offset*(m-a)*.20,base],cyan,2);
    ring([fx,(top+base)/2],5,white,2);
  }
  const left=side?a:m+18,title=side?z(.58):z(0),low=z(1)-13;
  const pos=(u,v)=>[mix(left,b,u),mix(low,title+17,v)];
  text('Wire time',left,title,white,'left',true);
  seg(pos(0,0),pos(1,0),steel);seg(pos(0,.5),pos(1,.5),steel,1,[3,3]);
  text('Vth',b,pos(1,.5)[1]-9,ink.muted,'right');text('t',b,z(1),ink.muted,'right');
  const pulse=[[0,0],[.14,0],[.30,1],[.42,.82],[.58,.3],[.78,.05],[1,0]];
  sweep(pulse,p=>pos(...p),signal,read,2.3);
  if(read===1){
    seg(pos(.22,0),pos(.22,.5),white,1.4);dot(pos(.22,.5),white,3);
    text('tw',pos(.22,0)[0],z(1),white,'center');
  }
}

const flightTime = metres => metres / .299792458; // L/c in ns
const muonFlightTime = flightTime(6);
function muonBX(ns){return Math.floor(ns/25+.5);}
function muonRPC({c,w,h,t,value}){
  const {text,phase,ion,side,l,r,a,b,y,z,seg,vector,bar,dot,ring,path}=muonPlate(c,w,h,t);
  const {white,steel,amber,cyan,measurement:signal,rail}=ink;
  const mid=y(.55),pitch=(r-l)/7,hit=l+3.5*pitch,thick=(y(1)-y(0))*.06;
  const avalanche=phase(1),pickup=phase(2),correct=phase(3);
  text('Resistive plates',l,y(0),white);
  const near=thick+11,far=y(1)-mid-thick;
  for(const s of [-1,1]){
    const edge=mid+s*far,inner=mid+s*near;
    bar(l,Math.min(edge,inner),r-l,far-near,ink.field,.1);
    for(const cy of [inner-s*thick/2,edge+s*thick/2])bar(l,cy-thick/2,r-l,thick,steel,.75);
    text('2 mm gas',l+5,(edge+inner)/2,white);
    vector([r-14,edge-s*5],[r-14,inner+s*5],ink.field,1,1.5,5);
    text('E',r-23,(edge+inner)/2,ink.field,'right');
  }
  for(let j=0;j<7;j++)bar(l+j*pitch+2,mid-6,pitch-4,12,steel,.42);
  text('Pickup',l+5,mid,white,'left',true);
  vector([hit,y(0)-4],[hit,y(1)+5],amber,phase(0),1.6);
  for(const s of [-1,1]){
    if(phase(0)<(s<0?.31:.67))continue;
    const origin=mid+s*(near+4),end=mid+s*(far-3),front=mix(origin,end,avalanche);
    for(let j=0;j<=4*avalanche;j++){
      const f=j/5;
      ion(hit+6+f*9,mix(origin,end,f));
      const x=hit+(j%2?-1:1)*j*3;
      seg([mix(hit,x,.5),mix(origin,front,.52)],[x,front],cyan,1.3);
      if(avalanche<1)dot([x,front],cyan,2.6);
    }
    if(avalanche){
      for(const dx of [-1,1])seg([hit+dx*9,front],[hit+dx*.35*pitch,mid+s*6],signal,1.4,[2,3]);
    }
  }
  bar(hit-pitch/2+2,mid-6,pitch-4,12,signal,avalanche*avalanche);
  if(pickup){
    const x=mix(hit,r-10,pickup);
    path([[hit,mid],[x-6,mid],[x-3,mid-6],[x+1,mid+5],[x+5,mid]],signal,2.4);
  }

  const residual=value-muonFlightTime;
  text(`t = ${value} ns`,a,z(0),white,'left',true);text('L = 6 m',b,z(0),white,'right');
  if(side){
    text('IP',a,z(.15),amber);text('RPC',b,z(.15),amber,'right');
    vector([a+26,z(.15)],[b-38,z(.15)],amber,phase(0),1.8);
    text('Arrival / ns',a,z(.30),white);
  }
  const time=ns=>mix(a,b,(ns+37.5)/100),raw=time(value),now=time(value-correct*muonFlightTime);
  const top=z(side?.39:.22),base=z(side?.72:.61);
  for(let bx=-1;bx<=2;bx++){
    const x=time(25*bx);
    bar(time(25*bx-12.5)+1,top-4,(b-a)/4-2,base-top+8,correct===1&&bx===muonBX(residual)?signal:rail,.55);
    seg([x,top-4],[x,base+5],steel,1,[3,3]);
    text(25*bx,x,base+16,white,'center');
  }
  if(pickup)ring([raw,top],4,signal,2);
  if(correct)vector([raw,top],[time(residual),base],signal,correct,2.5,6);
  if(pickup===1)dot([now,mix(top,base,correct)],white,3);
  if(side&&correct===1)text(`Δt = ${residual.toFixed(2)} ns`,a,z(.88),signal);
  text('−20.01 ns',a,z(1),ink.muted);
  if(pickup===1)text(`BX ${muonBX(value)}${correct===1?' → '+muonBX(residual):''}`,b,z(1),signal,'right',true);
}

// Enlarged biconical holes; foil thickness and the gap lengths use different scales.
function muonFoil(c,k,cy,half){
  const {l,r,bar,path}=k,pitch=(r-l)/5;
  bar(l,cy-half,r-l,2*half,ink.steel,.55);
  for(const side of [-1,1])bar(l,cy+side*half-1.5,r-l,3,ink.field);
  for(let i=0;i<5;i++){
    const cx=l+pitch*(i+.5);
    const wall=s=>[[cx+s*pitch*.24,cy-half-2],[cx+s*pitch*.115,cy],[cx+s*pitch*.24,cy+half+2]];
    const left=wall(-1),right=wall(1);
    c.beginPath();
    for(const [x,y] of [...left,...right.slice().reverse()])c.lineTo(x,y);
    c.closePath();c.fillStyle=ink.surface;c.fill();
    path(left,ink.steel,1.2);path(right,ink.steel,1.2);
  }
}

function muonGEM({c,w,h,t,value}){
  const k=muonPlate(c,w,h,t);
  const {text,phase,ion,side,l,r,a,b,y,z,seg,vector,bar,dot}=k;
  const {white,steel,amber,cyan,measurement:signal,rail}=ink;
  const centers=[y(.25),y(.49),y(.76)],half=(y(1)-y(0))*.052;
  const mid=(l+r)/2,pitch=(r-l)/5,strip=y(.97),induction=phase(3);
  const eta=value/100,gain=20*eta,means=[gain,gain**2,gain**3];
  bar(l,y(0)-2,r-l,4,steel);
  for(const [i,cy] of centers.entries()){
    muonFoil(c,k,cy,half);
    if(phase(i)>.5)ion(mid+pitch*.17,cy-half-4);
  }
  for(const [f,name] of [[.095,'Drift 3 mm'],[.37,'T1  1 mm'],[.625,'T2  2 mm'],[.87,'Ind. 1 mm']])text(name,l+3,y(f),white);
  for(let j=0;j<5;j++)bar(l+j*pitch+2,strip-4,pitch-4,8,steel,.65);
  bar(mid-pitch/2+2,strip-4,pitch-4,8,signal,induction);
  const track=clamp(4*phase(0),0,1);
  vector([mid-9,y(0)-5],[mid+6,strip+6],amber,track,1.6);
  if(track>.14)ion(mid-13,y(.095));

  text('Mean e⁻ · log',a,z(0),white,'left',true);text(`η ${value}%`,b,z(0),cyan,'right');
  const x0=a+26,length=b-x0-48;
  let cloudY=y(.095),population=1;
  for(let i=0;i<3;i++){
    const u=i===0?clamp((phase(0)-.25)/.75,0,1):phase(i);
    const enter=clamp(u/.40,0,1),multiply=clamp((u-.40)/.38,0,1),extract=clamp((u-.78)/.22,0,1);
    const cy=centers[i],current=gain**i*20**multiply*mix(1,eta,extract);
    if(u>0){
      const start=i?centers[i-1]+half+3:y(.095);
      cloudY=mix(start,cy-half,enter)+2*half*multiply+3*extract;
      population=current;
    }
    const row=z((i+1)*(side?.17:.245));
    text(`G${i+1}`,a,row,white);bar(x0,row-4,length,8,rail);
    if(u>0){
      bar(x0,row-4,length*Math.log10(current)/4,8,u===1?signal:cyan);
      text(Math.round(current),b,row,u===1?signal:cyan,'right',true);
    }
    for(let j=1;j<4;j++)seg([x0+length*j/4,row-6],[x0+length*j/4,row+6],steel,1);
  }
  if(track>.14){
    cloudY=mix(cloudY,strip-5,induction);
    const symbols=1+Math.floor(3*Math.log10(population));
    const throat=Math.min(...centers.map(cy=>Math.abs(cy-cloudY)));
    const spread=pitch*mix(.06,.27,clamp(throat/(half+4),0,1));
    for(let i=0;i<symbols;i++){
      const x=mid+Math.sin(i*2.4)*spread;
      dot([x,cloudY-(i%3)*2],cyan,2.3);
      if(induction&&i%4===0)seg([x,cloudY],[x,strip],signal,1,[2,2]);
    }
  }
  if(side){
    for(const [i,tick] of ['1','10','100','1k','10k'].entries())text(tick,x0+length*i/4,z(.59),ink.muted,'center');
    const cy=z(.77);
    bar(a,cy-11,46,22,steel,.55);
    for(const s of [-1,1])bar(a,cy+11*s-2,46,4,ink.field);
    text('Cu / polyimide / Cu',a+56,cy,white);
  }
  text('Strips',a,z(1),white,'left',true);
  if(induction===1)text(`|Q| = ${(means[2]*.0001602176634).toFixed(3)} fC`,b,z(1),signal,'right',true);
}

export const muon = {
  dt:{
    name:'Drift Tube Chamber',
    stages:['Gas ionization','Electron drift','Left or right','Staggered fit'],
    model:'Barrel · normal incidence · constant drift speed',
    control:{label:'Corrected drift time tA',unit:'ns',min:60,max:330,step:5,value:180},
    formula:String.raw`\begin{aligned}
      t_A &= t_{\rm hit}-t_{\rm ref}-\delta t \\
      d_A &\simeq v_d t_A,\quad d_B=p/2-d_A \\
      x_A &= \pm d_A \\
      x_B &= p/2\pm d_B
    \end{aligned}`,
    symbols:'t_hit, t_ref, δt hit, passage, delays / 도착·통과·지연 [ns] · tA drift / 드리프트 [ns] · vd speed / 속력 54 μm/ns · p pitch / 셀 폭 42 mm · dA,B distance / 거리 [mm] · xA,B candidates / 후보 [mm]',
    sources:[['CMS S08004 · Muon system / Drift tubes',muonDesignURL],muonRun3],
    lesson(value) {
      const distance = value * muonDriftSpeed;
      return { speed: muonDriftSpeed, text: `A층만 보면 선의 왼쪽과 오른쪽 ${distance.toFixed(2)} mm가 모두 가능하다. B층에도 맞는 점은 오른쪽 ${distance.toFixed(2)} mm다.` };
    },
    worked(value) {
      const distance = value * muonDriftSpeed;
      return `A층에서 ${value} ns 동안 전자가 이동한 거리는 0.054 × ${value} = ${distance.toFixed(2)} mm이다. B층의 선은 x = 21 mm에 있고, 이 선에서 좌우로 ${(21-distance).toFixed(2)} mm 떨어진 두 점 중 x = +${distance.toFixed(2)} mm만 A층의 후보와 일치한다.`;
    },
    readout(value){
      const d=value*muonDriftSpeed;
      return `A: ±${d.toFixed(2)} mm · B: ${d.toFixed(2)}, ${(42-d).toFixed(2)} mm`;
    },
    draw:muonDT
  },
  csc:{
    name:'Cathode Strip Chamber',
    stages:['Ionization','Wire avalanche','Induced signals','Strip centroid'],
    model:'Endcap · 1 of 6 layers · leading edge · three-strip centroid',
    control:{label:'Right-strip share f+',unit:'%',min:0,max:40,step:1,value:30},
    formula:String.raw`\begin{aligned}
      t_w &= \min\{t: |V_w(t)|\ge V_{\rm th}\} \\
      f_i &= Q_i/\textstyle\sum_j Q_j \\
      f_0 &= 0.60,\quad f_- = 0.40-f_+ \\
      \hat x &= p(f_+-f_-) \\
      p &\simeq R\,\Delta\phi
    \end{aligned}`,
    symbols:'tw wire time / 와이어 시각 [ns] · Vw, Vth pulse, threshold / 신호·문턱 [V] · Qi strip charge / 띠 전하량 [C] · fi share / 전하 비율 [1] · R radius / 반지름 2 m · Δφ angular pitch / 각 간격 3 mrad · p pitch / 간격 6 mm · x̂ offset / 중심 변위 [mm]',
    sources:[['CMS S08004 · Muon system / Cathode strip chambers',muonDesignURL],muonRun3],
    lesson(value) {
      const offset = 6 * muonStripOffset(value);
      return { position: offset, text: offset === 0
        ? '양옆의 신호가 각각 20%로 같아 전하 중심은 가운데 띠의 정중앙이다.'
        : `양옆 신호 중 ${offset > 0 ? '오른쪽' : '왼쪽'}이 더 커서 전하 중심이 그쪽으로 ${Math.abs(offset).toFixed(2)} mm 치우친다.` };
    },
    worked(value) {
      const position = 6*muonStripOffset(value);
      const side = position === 0 ? '중앙' : position > 0 ? '중앙 오른쪽' : '중앙 왼쪽';
      return `왼쪽과 오른쪽 띠의 전하 비율은 각각 ${40-value}%와 ${value}%이다. 띠 간격은 6 mm이므로 전하 중심은 6 × (${value} − ${40-value})/100 = ${position.toFixed(2)} mm로, ${side}에 있다.`;
    },
    readout(value){return `${40-value} : 60 : ${value} · x = ${(6*muonStripOffset(value)).toFixed(2)} mm`;},
    draw:muonCSC
  },
  rpc:{
    name:'Resistive Plate Chamber',
    stages:['Double gap','Avalanches','Induced pickup','Flight correction'],
    model:'Double gap · β ≈ 1 · nearest bunch crossing',
    control:{label:'Delay-corrected arrival t',unit:'ns',min:0,max:50,step:1,value:23},
    formula:String.raw`\begin{aligned}
      t_{\rm flight} &\simeq L/c \\
      \Delta t &= t-t_{\rm flight} \\
      n_{\rm BX} &= \left\lfloor \Delta t/T+\tfrac12 \right\rfloor
    \end{aligned}`,
    symbols:'t arrival after electronics delays / 회로 지연 보정 시각 [ns] · L path / 경로 6 m · c light speed / 광속 0.299792458 m/ns · tflight flight / 비행 [ns] · Δt residual / 잔차 [ns] · T spacing / 교차 간격 25 ns · nBX crossing offset / 교차 번호 차 [1]',
    sources:[['CMS S08004 · Muon system / Resistive plate chambers',muonDesignURL],muonRun3],
    lesson(value) {
      const time = value - muonFlightTime;
      const definition = `입력 t = ${value} ns는 신호 전달 지연만 보정한 도착 시각이다. 1 ns는 10억분의 1초다. 비행 거리 6 m를 고정하면 충돌 시각은 Δt = ${value} ns − ${muonFlightTime.toFixed(2)} ns = ${time.toFixed(2)} ns다.`;
      return { flightTime, crossing: muonBX, definition, text: `도착 시각에서 비행시간 ${muonFlightTime.toFixed(2)} ns를 빼면 ${time.toFixed(2)} ns다. 가장 가까운 교차는 BX ${muonBX(time)}이다.` };
    },
    worked(value) {
      const dt = value-muonFlightTime;
      return `도착 시각 ${value} ns에서 6 m를 날아오는 데 걸린 ${muonFlightTime.toFixed(2)} ns를 빼면 충돌 시각은 ${dt.toFixed(2)} ns로 추정된다. 이 시각을 25 ns로 나누면 ${(dt/25).toFixed(2)}이므로 가장 가까운 교차는 BX ${muonBX(dt)}이다.`;
    },
    readout(value){
      const dt=value-muonFlightTime;
      return `Δt = ${dt.toFixed(2)} ns · BX ${muonBX(value)} → ${muonBX(dt)}`;
    },
    draw:muonRPC
  },
  gem:{
    name:'Gas Electron Multiplier',
    stages:['Drift & GEM 1','Transfer & GEM 2','Transfer & GEM 3','Strip induction'],
    model:'Run 3 GE1/1 geometry · one seed · equal mean gains · no saturation',
    control:{label:'Transmission per stage η',unit:'%',min:20,max:100,step:5,value:80},
    formula:String.raw`\begin{aligned}
      \bar N_0 &= 1,\quad g=20 \\
      \bar N_i &= g\eta\,\bar N_{i-1} \\
      G_{\rm eff} &= \bar N_3/\bar N_0=(g\eta)^3 \\
      |Q_{\rm col}| &= e\bar N_3
    \end{aligned}`,
    symbols:'i stage / 단 1–3 · N̄ mean electrons / 평균 전자 수 [1] · g gain / 증폭률 [1] · η transmission / 전달률 [1] · Geff net gain / 유효 증폭률 [1] · e elementary charge / 기본 전하 [C] · Qcol collected charge / 수집 전하 [fC]',
    sources:[muonRun3,['CMS GEM TDR · CERN-LHCC-2015-012 / GE1/1 design','https://cds.cern.ch/record/2021453'],['Sauli · GEM principle, pp. 531–534','https://doi.org/10.1016/S0168-9002(96)01172-2']],
    lesson(value) {
      const factor = 20 * value / 100;
      const counts = [1, factor, factor ** 2, factor ** 3];
      return { text: `전자 수: ${counts.map(n => n.toLocaleString('en-US')).join(' → ')}개. 한 막을 지날 때마다 다음 단계로 넘어가는 전자는 평균 ${factor}배가 된다.` };
    },
    worked(value) {
      const factor = 20*value/100;
      return `각 막에서 평균 20배로 증폭된 전자 중 ${value}%가 전달되므로 한 단의 유효 증폭률은 ${factor}배다. 초기 전자 한 개에서 출발한 평균 전자 수는 각 단을 지난 뒤 ${factor}개, ${factor**2}개, ${factor**3}개가 된다. 최종 전하량은 ${factor**3} × e ≈ ${(factor**3*.0001602176634).toFixed(3)} fC이다.`;
    },
    readout(value){
      const gain=(20*value/100)**3;
      return `G = ${gain.toFixed(0)} · |Q| = ${(gain*.0001602176634).toFixed(3)} fC`;
    },
    draw:muonGEM
  }
};
