function calorimetryKit(c,t){
  const frame=4*clamp(t,0,1),stage=Math.min(3,Math.floor(frame));
  return motionKit(c,stage,frame-stage);
}

function calorimetryProfile(k,w,h,left,right,{limit,ticks,axis,title,note,curve,mark}){
  const top=h-94,base=h-30;
  const at=x=>[mix(left,right,x/limit),mix(base,top,curve(x))];
  k.text(title,10,top-19,ink.white,'left',true);
  k.text(note,w-10,top-19,ink.measurement,'right',true);
  for(const y of [top,(top+base)/2,base])k.seg([left,y],[right,y],ink.line,1);
  k.seg([left,base],[left,top],ink.muted);
  k.text('1',left-6,top,ink.muted,'right');
  k.text('0',left-6,base,ink.muted,'right');
  for(const tick of ticks){
    const x=mix(left,right,tick/limit);
    k.seg([x,base],[x,base+4],ink.muted);
    k.text(tick,x,base+15,ink.muted,'center');
  }
  k.text(axis,w-5,base+15,ink.white,'right');
  const point=at(mark);
  k.seg([point[0],base],point,ink.amber,1.5,[3,3]);
  k.path(Array.from({length:161},(_,i)=>at(limit*i/160)),ink.measurement,2.3);
  k.dot(point,ink.amber,4);k.ring(point,5,ink.surface,1.4);
}

function calorimetryEcalPeak(energy){
  return Math.log(1000*energy/9.64)-.5;
}

function calorimetryEcal({c,w,h,t,value}){
  const k=calorimetryKit(c,t),{measurement,white,amber,muted,line,steel}=ink;
  const peak=calorimetryEcalPeak(value),length=23/.8903;
  const left=24,right=w-44,pitch=(h-190)/3,mid=29+1.5*pitch;
  const x=depth=>mix(left,right,depth/length);
  const light=k.phase(2),charge=k.phase(3);
  k.text('PbWO₄ · 23 cm',9,14,white,'left',true);
  k.text(t<.25?'e⁻ → e⁻ + γ':t<.5?'γ → e⁻ + e⁺':t<.75?'Light':'Charge',w*.57,14,measurement,'center',true);
  k.text('APDs',w-8,14,white,'right',true);
  for(const row of [-1,0,1]){
    const y=mid+row*pitch,top=y-pitch/2+1,bottom=y+pitch/2-1;
    k.bar(left,top,right-left,bottom-top,measurement,row===0 ? .13 : .065);
    k.path([[left,top],[right,top],[right,bottom],[left,bottom],[left,top]],line,1.2);
    for(const sign of [-1,1]){
      const pin=y+sign*7;
      k.bar(right+1,pin-5,10,10,steel,.75);
      k.bar(right+1,pin-5,3,10,amber,light);
      k.bar(right+4,pin-5,7,10,white,charge);
      k.path([[right+11,pin],[right+16,pin],[right+19,y]],muted,1.4);
    }
    k.seg([right+19,y],[w-6,y],line,1.5);
    if(charge>0)k.vector([right+19,y],[w-6,y],white,charge,2.5,5);
  }

  // Illustrative branching only. The mean longitudinal profile below is not a count of these tracks.
  const entry=[left-16,mid],vertex=[x(.2*peak),mid],beam=k.phase(0);
  k.vector(entry,vertex,measurement,Math.min(1,beam*2.5),2.3,5);
  k.dot(k.at(entry,vertex,Math.min(1,beam*2.5)),measurement,3.2);
  const emitters=[[],[],[]];
  let parents=[{point:vertex,photon:false}];
  for(let g=0;g<4;g++){
    const u=clamp(g===0?(beam-.4)/.6:3*k.phase(1)-g+1,0,1);
    if(!u)break;
    const next=[];
    for(const [j,parent] of parents.entries()){
      if(parent.photon)k.ring(parent.point,3,white,1.4);
      else k.dot(parent.point,measurement,2);
      for(const side of [0,1]){
        const i=2*j+side,photon=!parent.photon&&side===j%2;
        const depth=[.5,.78,1.07,1.4][g]+(.02+.028*g)*Math.sin(5*i+g);
        const offset=((i+.5)/parents.length-1)*[.78,1.04,1.12,1.41][g];
        const point=[x(depth*peak),mid+offset*pitch],end=k.at(parent.point,point,u);
        k.seg(parent.point,end,photon?white:measurement,photon?1.45:1.9,photon?[3,3]:[]);
        if(u<1)k.dot(end,photon?white:measurement,2.4);
        if(!photon&&g>0)emitters[1+Math.round(offset)].push(point);
        next.push({point,photon});
      }
    }
    parents=next;
  }
  if(light>0)for(const [index,points] of emitters.entries()){
    const y=mid+(index-1)*pitch;
    for(const p of points){
      k.dot(p,amber,2.2);k.ring(p,2.3+3*Math.sin(Math.PI*light),amber,1);
    }
    // Optical paths stay in their own crystal, including those feeding the neighbouring APD pairs.
    for(const [i,sign] of [-1,1].entries()){
      const p=points[i],edge=sign*(pitch/2-3);
      const ray=[p,[mix(p[0],right,.29),y+edge],[mix(p[0],right,.71),y-edge],[right+1,y+sign*7]];
      k.sweep(ray,a=>a,amber,light,1.4);
    }
  }
  for(const [i,[name,color,dash]] of [['e⁻/e⁺',measurement],['γ',white,[3,3]],['Light',amber],['Charge',white]].entries()){
    const a=7+i*w/4,y=h-140;
    k.seg([a,y],[a+11,y],color,2,dash);k.text(name,a+16,y,color);
  }
  calorimetryProfile(k,w,h,left,right,{
    limit:length,ticks:[0,5,10,15,20,25],axis:'z/X₀',title:'Deposit / peak',note:`Peak: ${peak.toFixed(2)} X₀`,
    curve:d=>(d/peak)**(.5*peak)*Math.exp(.5*(peak-d)),mark:peak
  });
}

function calorimetryHcal({c,w,h,t,value}){
  const k=calorimetryKit(c,t),{white,steel,measurement,amber,muted,line}=ink;
  const left=24,right=w-46,top=31,bottom=h-169,mid=(top+bottom)/2;
  const cells=10,limit=4,pitch=(right-left)/cells,brass=.7*pitch;
  const tile=i=>left+(i+.86)*pitch;
  // The slider counts brass path only. The tiles have visible width but add no depth to this model.
  const cell=value*cells/limit,first=Math.ceil(cell)-1;
  const vertex=[left+first*pitch+brass*(cell-first),mid];
  const incoming=k.phase(0),shower=k.phase(1),shift=k.phase(2),signal=k.phase(3);
  for(const [i,[label,color]] of [['Brass',steel],[w<400?'Plastic':'Plastic tile',measurement],['WLS fiber',amber]].entries()){
    const x=10+i*w/3;
    k.bar(x,9,9,10,color);k.text(label,x+14,14,white,'left',true);
  }
  for(let i=0;i<cells;i++){
    const x=left+i*pitch;
    k.bar(x,top,brass,bottom-top,steel,.46);
    k.bar(x,top,brass,3,steel,.9);
    k.bar(tile(i)-.09*pitch,top,.18*pitch,bottom-top,measurement,.35);
  }
  const readY=bottom+25,chip=w-45,guide=tile(first);
  k.path([[guide,top],[guide,readY-6],[guide+6,readY],[chip,readY]],amber,1.6);
  k.text('n',10,mid-15,white,'left',true);
  const head=k.at([8,mid],vertex,incoming);
  k.seg([8,mid],head,white,2,[4,4]);k.dot(head,white,3.4);
  if(incoming===1)k.ring(vertex,5,white,1.6);
  const hits=[];
  for(const [span,slope] of [[3.5,-.82],[5.6,-.35],[6.2,.25],[4.4,.82]]){
    const end=[Math.min(right,vertex[0]+pitch*span),mid+slope*(bottom-top)/2];
    const p=k.at(vertex,end,shower);
    if(shower>0)k.seg(vertex,p,white,1.7);
    for(let i=first;i<cells&&tile(i)<=p[0];i++){
      const hit=k.at(vertex,end,(tile(i)-vertex[0])/(end[0]-vertex[0]));
      k.dot(hit,measurement,3.3);k.ring(hit,4.6,measurement,1);
      if(i===first)hits.push(hit);
    }
  }
  if(shift>0){
    for(const hit of hits)k.dot(hit,amber,2.8);
    k.sweep([hits[0],[guide,readY-6],[guide+6,readY],[chip,readY]],a=>a,amber,shift,3);
  }
  k.text('SiPM',w-5,readY-24,white,'right',true);
  k.bar(chip,readY-13,26,26,steel,.45);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=chip+1.5+6*i,y=readY-11.5+6*j;
    k.bar(x,y,5,5,muted,.65);
    if(i===1&&j===2)k.bar(x,y,5,5,amber,signal);
  }
  if(signal>0)k.vector([chip+26,readY],[w-4,readY],white,signal,2.5,5);
  calorimetryProfile(k,w,h,left,right,{
    limit,ticks:[0,1,2,3,4],axis:'x/λI',title:'First interaction',note:`P(X ≤ x) ${(100*-Math.expm1(-value)).toFixed(1)}%`,
    curve:u=>-Math.expm1(-u),mark:value
  });
}

function calorimetryCherenkov(beta){
  const threshold=1/1.46,ratio=threshold/beta;
  const angle=beta>threshold?Math.acos(ratio):0;
  const yieldRatio=Math.max(0,1-ratio*ratio)/(1-threshold*threshold);
  return {threshold,angle,yieldRatio};
}

function calorimetryHf({c,w,h,t,value}){
  const k=calorimetryKit(c,t),{white,muted,line,measurement,amber,steel}=ink;
  const {threshold,angle,yieldRatio}=calorimetryCherenkov(value);
  const track=k.phase(0),cone=k.phase(1),transport=k.phase(2),signal=k.phase(3);
  const split=w*.51,cut=h-148,y=cut*.48,origin=[split*.39,y];
  k.text('Quartz · n=1.46',split/2,14,white,'center',true);
  k.seg([split,8],[split,cut-8],line);
  k.seg([8,y],[split-8,y],muted,1,[3,4]);
  const head=k.vector([8,y],[split-9,y],measurement,track,2.3);
  k.dot(head,measurement,3.1);
  if(angle&&cone>0){
    // A cone of photon directions about the forward track, not the trailing wavefront.
    const dx=cone*Math.min(split-origin[0]-19,(y-29)/Math.tan(angle));
    const dy=dx*Math.tan(angle),edge=origin[0]+dx;
    k.ellipse([edge,y],dy*.2,dy,amber,1.3);
    for(const sign of [-1,1])k.vector(origin,[edge,y+sign*dy],amber,1,1.9,5);
    const r=Math.min(25,dx*.7);
    k.path(Array.from({length:13},(_,i)=>[origin[0]+r*Math.cos(angle*i/12),y-r*Math.sin(angle*i/12)]),white,1.6);
  }
  k.text(angle?`θC = ${(angle*180/Math.PI).toFixed(1)}°`:'No emission',split/2,cut-15,angle?amber:muted,'center',true);
  const x0=split+21,x1=w-15,base=cut-36;
  const plot=beta=>[mix(x0,x1,2*beta-1),mix(base,34,calorimetryCherenkov(beta).yieldRatio)];
  k.text(`R(β) = ${(100*yieldRatio).toFixed(1)}%`,(split+w)/2,14,white,'center',true);
  k.path([[x0,34],[x0,base],[x1,base]],line,1.4);
  k.text('1',x0-6,34,muted,'right');k.text('0',x0-6,base,muted,'right');
  k.seg([plot(threshold)[0],34],plot(threshold),muted,1,[3,3]);
  for(const beta of [.5,threshold,1])k.text(beta.toFixed(beta===threshold?3:1),plot(beta)[0],cut-15,muted,'center');
  k.path(Array.from({length:101},(_,i)=>plot(.5+i/200)),measurement,2.3);
  k.dot(plot(value),white,4);

  const front=10,rear=w-63,short=mix(front,rear,25/165);
  k.text('Steel · Δz = 25 cm',front,cut+10,white,'left',true);
  k.text('PMTs',w-7,cut+10,white,'right',true);
  k.bar(front,cut+25,rear-front,115,steel,.24);
  k.whisker((front+short)/2,h-29,(short-front)/2,muted);
  for(const [start,cy,name,depth] of [[front,h-85,'Long · 165 cm',.07],[short,h-29,'Short · 140 cm',.49]]){
    k.text(name,start+5,cy-19,white);
    k.bar(start,cy-6,rear-start,12,measurement,.17);
    for(const sign of [-1,1])k.seg([start,cy+sign*6],[rear,cy+sign*6],measurement,1.3);
    // Two different shower tracks. Select one near-axial photon per track, not every cone ray.
    const hit=mix(front,rear,depth),slope=.1,tilt=angle+Math.atan(slope);
    const dx=12*Math.cos(tilt),dy=12*Math.sin(tilt);
    k.vector([hit-dx,cy-dy],[hit+dx,cy+dy],measurement,track,2,5);
    if(angle&&transport>0){
      const path=[[hit,cy]];
      let x=hit,offset=0,direction=1;
      while(x<rear){
        const next=Math.min(rear,x+(offset===0?5:10)/slope);
        offset+=direction*(next-x)*slope;
        path.push([next,cy+offset]);x=next;direction*=-1;
      }
      k.sweep(path,p=>p,amber,transport,2);
    }
    const tube=rear+4;
    k.bar(tube,cy-12,31,24,steel,.38);
    k.bar(tube,cy-12,4,24,angle&&transport===1?amber:muted);
    for(let i=0;i<4;i++){
      const x=tube+8+i*5,dy=i%2?5:-5;
      k.seg([x-1,cy+dy-2],[x+1,cy+dy+2],angle&&4*signal>i?white:muted,2);
    }
    k.seg([tube+31,cy],[w-6,cy],line,2);
    if(angle&&signal>.65)k.vector([tube+31,cy],[w-6,cy],white,(signal-.65)/.35,2.5,5);
  }
}

export const calorimetry = {
  ecal:{
    name:'Electromagnetic Calorimeter',
    stages:['Bremsstrahlung','Pair creation','Scintillation','APD charge'],
    model:'EB · electron · mean longitudinal profile · schematic cascade',
    control:{label:'Electron energy E',unit:'GeV',min:5,max:500,step:5,value:20},
    formula:String.raw`\begin{aligned}
      t&=z/X_0,\quad E_c=9.64\,\mathrm{MeV}\\
      t_{\max}&\simeq\ln(E/E_c)-0.5\\
      \frac{d\langle E_{\rm dep}\rangle}{dt}&\propto t^{b t_{\max}}e^{-bt},\quad b=0.5
    \end{aligned}`,
    symbols:'E: energy/입사 에너지 (GeV → MeV) · E_c: critical energy/임계 에너지 (MeV) · z: depth/깊이 (cm) · X₀: radiation length/방사길이 (0.8903 cm) · t, t_max: scaled depth, peak/환산 깊이, 최댓점 (1) · E_dep: deposit/침적 에너지 (GeV) · b: profile rate/분포 계수 (1)',
    sources:[
      ['PDG 2024 · PbWO₄, X₀ and electron critical energy','https://pdg.lbl.gov/2024/AtomicNuclearProperties/HTML/lead_tungstate.html'],
      ['PDG 2024 §34.5 · electromagnetic cascades, Eqs. (34.35–36)','https://pdg.lbl.gov/2024/reviews/rpp2024-rev-passage-particles-matter.pdf#page=27'],
      ['CMS JINST 3 S08004 · ch. 4, crystals and APDs','https://doi.org/10.1088/1748-0221/3/08/S08004']
    ],
    lesson(value) {
      const depth = .8903 * calorimetryEcalPeak(value);
      return {
        fraction: depth / 23,
        start: '입구 · 0 cm',
        end: '결정 끝 · 23 cm',
        text: `입구에서 ${depth.toFixed(2)} cm 깊이에 에너지가 가장 많이 쌓인다. 눈금 한 칸은 이 결정의 방사 길이(0.89 cm)다. 23 cm를 그 단위로 재면 약 26칸이다.`
      };
    },
    worked(value) {
      const peak = calorimetryEcalPeak(value);
      return `전자의 입사 에너지 ${value} GeV를 MeV로 환산하면 임계 에너지 9.64 MeV의 약 ${Math.round(1000*value/9.64).toLocaleString('en-US')}배다. 이 비의 자연로그에서 0.5를 빼면 최대 깊이는 ${peak.toFixed(2)} X₀이다. 결정 입구에서 ${(.8903*peak).toFixed(2)} cm 떨어진 곳에서 평균 에너지 침적률이 가장 높다.`;
    },
    readout(value){
      const peak=calorimetryEcalPeak(value);
      return `Peak depth ≈ ${peak.toFixed(2)} X₀ = ${(.8903*peak).toFixed(2)} cm · EB crystal: 23 cm = ${(23/.8903).toFixed(1)} X₀`;
    },
    draw:calorimetryEcal
  },
  hcal:{
    name:'Hadron Calorimeter',
    stages:['First interaction','Tile sampling','Wavelength shift','SiPM signal'],
    model:'HB · neutron · constant interaction length · illustrative stack, brass depth only',
    control:{label:'First interaction depth x',unit:'λI',min:.1,max:3.1,step:.1,value:1},
    formula:String.raw`\begin{aligned}
      u&=x/\lambda_I\\
      P(X>x)&=e^{-u}\\
      P(X\le x)&=1-e^{-u}
    \end{aligned}`,
    symbols:'X: first inelastic depth/첫 비탄성 반응 깊이 (cm) · x: selected depth/선택 깊이 (cm) · λI: nuclear interaction length/핵 상호작용 길이 (cm) · u: scaled depth/환산 깊이 (1) · P: probability/확률 (%)',
    sources:[
      ['CMS JINST 3 S08004 · ch. 5, barrel absorber and scintillator','https://doi.org/10.1088/1748-0221/3/08/S08004'],
      ['CMS Run 3 §5.2 · HB SiPM readout','https://arxiv.org/html/2309.05466v2#Ch0.S5.SS2'],
      ['CALICE JINST 10 P04014 · shower start distribution in steel','https://doi.org/10.1088/1748-0221/10/04/P04014']
    ],
    lesson(value) {
      const remaining = Math.round(1000 * Math.exp(-value));
      return {
        fraction: 1 - remaining / 1000,
        start: `첫 반응 발생 · ${1000 - remaining}개`,
        end: `미반응 · ${remaining}개`,
        text: `입사한 중성자 1,000개 중 평균 약 ${remaining}개가 이 깊이까지 첫 핵반응 없이 도달한다. 더 깊이 가면 남아 있는 중성자 중 일부가 다시 반응한다.`
      };
    },
    worked(value) {
      const survivors = Math.round(1000*Math.exp(-value));
      return `같은 중성자 1,000개가 입사하면 깊이 ${value.toFixed(1)} λᵢ까지 첫 반응 없이 도달하는 수의 기댓값은 1,000 × exp(−${value.toFixed(1)}) ≈ ${survivors}개다. 나머지 약 ${1000-survivors}개는 그 깊이까지 이미 첫 핵반응을 일으킨다.`;
    },
    readout(value){
      return `P(X ≤ x) = ${(-100*Math.expm1(-value)).toFixed(1)}% · P(X > x) = ${(100*Math.exp(-value)).toFixed(1)}%`;
    },
    draw:calorimetryHcal
  },
  hf:{
    name:'Forward Hadron Calorimeter',
    stages:['Charged track','Cherenkov cone','Guided rays','PMT signals'],
    model:'HF · fused silica, n ≈ 1.46 · fixed charge and wavelength band · selected guided rays',
    control:{label:'Particle speed v = βc',unit:'c',min:.5,max:1,step:.01,value:.98},
    formula:String.raw`\begin{aligned}
      \beta&=v/c,\quad \beta_0=1/n\\
      \cos\theta_C&=\beta_0/\beta\quad(\beta>\beta_0)\\
      R&=\frac{\max(0,1-\beta_0^2/\beta^2)}{1-\beta_0^2}
    \end{aligned}`,
    symbols:'v, c: particle, vacuum light speed/입자, 진공 광속 (m/s) · β, β₀: speed ratio, threshold/속력비, 문턱 (1) · n: refractive index/굴절률 (1) · θC: emission angle/방출각 (°) · R: photon yield per length vs β=1/단위 길이당 상대 광자 수 (%)',
    sources:[
      ['CMS Run 3 §5.1 · HF long and short fibers','https://arxiv.org/html/2309.05466v2#Ch0.S5.SS1'],
      ['CMS Run 3 §5.2 · HF PMT readout','https://arxiv.org/html/2309.05466v2#Ch0.S5.SS2'],
      ['PDG 2024 · Passage of particles through matter, Cherenkov radiation','https://pdg.lbl.gov/2024/reviews/rpp2024-rev-passage-particles-matter.pdf'],
      ['Malitson JOSA 55, 1205 · fused silica dispersion','https://doi.org/10.1364/JOSA.55.001205']
    ],
    lesson(value) {
      const { threshold, angle, yieldRatio } = calorimetryCherenkov(value);
      const text = value <= threshold
        ? '입자가 석영 안의 빛을 앞지르지 못한다. 이 조건에서는 체렌코프 빛이 나오지 않는다.'
        : `입자가 석영 안의 빛보다 빨라 진행 방향과 약 ${(angle * 180 / Math.PI).toFixed(1)}°를 이루는 방향으로 빛을 낸다.`;
      return { text, threshold, angle, yieldRatio };
    },
    worked(value) {
      const {threshold, angle, yieldRatio} = calorimetryCherenkov(value);
      const product = value/threshold;
      if (product <= 1) return `nβ = 1.46 × ${value.toFixed(2)} = ${product.toFixed(3)}이다. 입자가 석영 속 빛의 위상 속력을 넘지 못해 체렌코프 광자가 방출되지 않는다.`;
      return `nβ = ${product.toFixed(3)}이므로 방출각의 코사인은 ${(1/product).toFixed(3)}이고, 빛은 진행 방향과 ${(angle*180/Math.PI).toFixed(1)}°를 이룬다. 이때 단위 경로당 방출 광자 수는 β = 1인 입자의 ${(100*yieldRatio).toFixed(1)}%이다.`;
    },
    readout(value){
      const {threshold,angle,yieldRatio}=calorimetryCherenkov(value);
      const cone=angle?`θC = ${(angle*180/Math.PI).toFixed(1)}°`:'No emission';
      return `β₀ ≈ ${threshold.toFixed(3)} · ${cone} · R = ${(100*yieldRatio).toFixed(1)}%`;
    },
    draw:calorimetryHf
  }
};
