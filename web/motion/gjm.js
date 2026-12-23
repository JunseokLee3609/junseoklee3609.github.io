// The common player owns time, visibility, theme changes, pause and reduced motion.
function drawGjm(canvas,id,s,stage,t,plane='calc'){
  const {w,c}=labPlate(canvas);
  const m=w/2;
  if(!c)return;
  const {cyan,amber,white,muted,line,ion,measurement:green}=ink;
  const {cos,sin,PI,min,max,hypot}=Math;
  const f=(x,n=2)=>x.toFixed(n),lerp=mix;
  const ramp=(u=t)=>clamp(u,0,1);
  const {text,seg,path,dot,ring:circle,ellipse,vector:drawVector,bar:rect,at:tween,phase,sweep}=motionKit(c,stage,t);
  const txt=(str,x,y,col=muted,align='left',size=12,bold=false)=>text(str,x,y,col,align,bold,size);
  const mid=(str,x,y,col,size,bold)=>txt(str,x,y,col,'center',size,bold);
  const end=(str,x,y,col,size,bold)=>txt(str,x,y,col,'right',size,bold);
  const vector=(a,b,col,u,d,dash)=>drawVector(a,b,col,u,d,6,dash);
  const header=(a,b)=>{txt(a,5,13,white,'left',12,true);end(b,w-5,13,cyan);};
  const footer=(a,b)=>{seg([5,250],[w-5,250]);txt(a,5,268,white);end(b,w-5,268,green,12,true);};
  const meter=(name,value,total,y,col,units='')=>{
    const left=w<340?62:84,right=w-62;
    txt(name,5,y,white);rect(left,y-4,right-left,8,line);rect(left,y-4,(right-left)*ramp(value/total),8,col);
    end(f(value,1)+units,w-5,y,col);
  };
  function direction(){
    if(plane==='calc'){
      // Scan only the assumed collision vertex. The measured shower is fixed.
      header('PV z → pT','E '+s.energy+' GeV');
      const pt=z=>s.energy/Math.cosh(Math.asinh((s.z-z)/s.r));
      const floor=pt(-.30)-1,ceil=pt(.30)+1;
      const x=z=>m+z*(w-74)/.6,y=p=>194-(p-floor)*139/(ceil-floor);
      for(const z of [-.3,0,.3]){
        seg([x(z),47],[x(z),194],line);mid(f(z*100,0),x(z),210,muted);
      }
      mid('PV z [cm]',m,231,white);
      for(const p of [Math.ceil(floor),Math.floor(ceil)]){
        seg([x(-.3),y(p)],[x(.3),y(p)],line);end(f(p,0),x(-.3)-6,y(p));
      }
      if(floor<27&&27<ceil)seg([x(-.3),y(27)],[x(.3),y(27)],amber,1.4,[4,3]);
      const curve=Array.from({length:61},(_,i)=>{const z=(i-30)/100;return [x(z),y(pt(z))]});
      path(curve,cyan,2);
      const a=[x(s.pv),y(s.pt)];
      seg([a[0],194],a,green,1.5,[3,3]);dot(a,green,4+t*1.5);
      mid(['샤워 z = '+f(s.z*100,1)+' cm',s.pair.length?'전환 뒤 '+s.hits+' 히트':'비전환 광자','ECAL 간격 '+f(s.gap)+' cm','pT = E / cosh η'][stage],m,35,white);
      footer('pT '+f(s.pt)+' GeV',s.ok?'≥ 27 통과':'< 27 탈락');
      return;
    }
    const rz=plane==='rz';
    // Keep the full ECAL depth and both charge branches inside the sector, even at 10% sharing.
    const k=rz?min((w-32)/2.3,105):108,origin=rz?[m-.22*k,210]:[m-.63*k,113];
    const at=(x,y)=>[origin[0]+x*k,origin[1]-y*k];
    const map=p=>rz?at(p.z,p.r):at(p.x,p.y);
    const clip=rz?[origin[0]-.9*k,48,2.22*k,162]:[origin[0]-.2*k,49,1.78*k,128];
    cmsSection.paint(c,plane,{origin,scale:k,clip,parts:['pixel','strip','ecal'],context:true});
    header(rz?'R–z · PV → ECAL':`R–φ · ${cmsGeometry.field} T`,`E ${s.energy} GeV`);
    const sc=at(s.z,s.r);
    if(rz){
      seg(at(-.9,0),at(1.32,0),muted);
      seg(origin,sc,muted,1,[3,3]);dot(origin,muted);
    }
    sweep(s.ray.path,map,white,phase(0));
    for(const [j,p] of s.pair.entries()){
      const col=j?amber:green,u=phase(1);
      sweep(p.path,map,col,u,rz?1.7:2,rz&&j?[4,3]:[]);
      if(!rz)for(const hit of p.hits)if(hit.s<=p.path.at(-1).s*u)dot(map(hit),col,2.3);
    }
    if(s.pair.length)circle(map(s.v),rz?4:5,white,1.5);
    if(rz){
      const pv=at(s.pv,0);
      if(stage===3)vector(pv,sc,amber,t);
      dot(pv,amber,4);dot(sc,cyan,5);
      mid(`PV ${f(s.pv*100,0)} cm`,pv[0],227,amber);end('z →',w-6,209);mid('ECAL',sc[0],sc[1]-16,cyan);
      txt(`η ${f(s.eta,3)}`,7,37,white);
    }else{
      txt(s.pair.length?`r = ${f(s.v.r*100,0)} cm`:'비전환',6,39,white);end(`${s.hits} 히트`,w-6,39);
      const y=213,scale=(m-14)*s.r/.65;
      seg([15,y],[w-15,y],line,6);txt('ECAL 확대',6,190);end(`Δℓ ${f(s.gap)} cm`,w-6,190,white);
      for(let j=-3;j<=3;j++){
        const x=m+scale*j*.20/s.r;seg([x,y-5],[x,y+5],muted);
      }
      if(!s.pair.length)dot([m,y],cyan,5);
      s.pair.forEach((p,j)=>{
        const x=m+scale*p.ecal.phi,col=j?amber:green;
        dot([x,y],col,2+phase(2)*Math.sqrt(p.pt));mid(j?'e⁺':'e⁻',j?min(x,m-10):max(x,m+10),234,col);
      });
    }
    footer(rz?'z = '+f(s.z*100,1)+' cm':'ECAL',rz?'r = '+f(s.r*100,0)+' cm':'간격 '+f(s.gap)+' cm');
  }
  function shape(){
    header('ECAL · GeV',`E₅ₓ₅ ${f(s.e5,1)}`);
    const a=min(34,(w-106)/5),x=m-(5*a+86)/2,y=124-2.5*a;
    for(const [i,d] of s.cells.entries()){
      const px=x+(d.x+2)*a,py=y+(2-d.y)*a;
      const u=stage===0?ramp(25*t-i):1,show=stage===3?d.w/5:d.e/s.seed;
      rect(px+1,py+1,a-2,a-2,line,.42);rect(px+1,py+1,a-2,a-2,stage===3?ion:d.inner?cyan:amber,u*sqrtScale(show)*.55);
      if(d.e&&u>0)mid(stage===3?f(d.w,1):d.e,px+a/2,py+a/2,white,11,true);
    }
    const corner=[x+a,y+a];
    const points=[corner,[x+4*a,y+a],[x+4*a,y+4*a],[x+a,y+4*a],corner];
    for(let i=0;i<4;i++)seg(points[i],tween(points[i],points[i+1],ramp(4*phase(1)-i)),cyan,2);
    const right=x+5*a+49;
    mid('별도 군집',right,y+10);rect(right-21,y+26,42,30,amber,.15+.4*s.wing/10);
    mid(s.wing,right,y+41,white);if(stage>=2)vector([right-22,y+52],[x+5*a,y+2.5*a],amber,phase(2));
    mid('3×3 합',right,y+86);mid(f(s.e3,1),right,y+106,cyan,14,true);
    mid('η ↑    φ →',x+2.5*a,33);
    if(stage===3){
      const py=y+2.5*a-a*s.mean;
      seg([x,py],[x+5*a*t,py],ion,2,[4,3]);mid('숫자 = 로그 가중치',m,228,ion);
    }else meter('SC 합',s.e5+s.wing*phase(2),max(s.raw,34),228,amber);
    footer(`R9 ${f(s.r9,3)}`,`η 폭 ${f(s.width,4)}`);
  }
  function sqrtScale(v){return Math.sqrt(ramp(v));}
  function identification(){
    header('η–φ 격리 원뿔',`ρ ${s.rho} GeV`);
    const x=m-45,y=119,k=min(186,(m-51)/.47),r=.3*k;
    seg([x-k*.46,y],[x+k*.46,y]);seg([x,y-r-13],[x,y+r+13]);
    circle([x,y],r,muted,1,[4,3]);dot([x,y],cyan,7);
    for(let j=0;j<2;j++)dot([x+k*(j?.08:-.16),y+k*(j?.17:-.09)],ion,2+s.neutral*phase(2));
    const q=[x+s.offset*k,y];dot(q,s.inside?green:muted,3+sqrtScale(s.charged/6)*4);
    if(stage===1){
      // H/E uses a smaller cone than PF isolation in this example.
      circle([x,y],r*.5*t,amber,2);dot([x-r*.25*t,y-r*.2*t],amber,1+sqrtScale(s.had/4)*6);
    }else if(stage===2){
      circle([x,y],r*t,green,1.5);
      for(const p of [q,[x+k*.08,y+k*.17],[x-k*.16,y-k*.09]]){
        if(hypot(p[0]-x,p[1]-y)<r*t)circle(p,9,green);
      }
    }else if(stage===3){
      const col=s.tests[2]?green:amber;
      circle([x,y],11+6*t,col,2);
      if(!s.tests[2])seg([x-12,y-12],[x+12,y+12],col,2);
    }
    if(s.match){
      const start=[x-r*.86,y+r*.92],v=[x-r*.46,y+r*.48];
      if(s.match===1){seg(start,v,muted,1,[3,3]);dot(v,white);}
      for(const j of s.match===1?[-1,1]:[1]){
        const from=s.match===1?v:start;
        const points=Array.from({length:21},(_,i)=>{const u=i/20*(stage===3?t:1);return [lerp(from[0],x,u)+j*9*sin(PI*u),lerp(from[1],y,u)];});
        path(points,j===1?amber:green,2);
      }
    }
    mid(stage===1?'H/E · ΔR 0.15':'격리 · ΔR 0.30',x,y-r-20);mid(['트랙 없음','전환 쌍','직접 전자'][s.match],x,y+r+22,white);
    const col=i=>s.tests[i]?green:amber;
    for(const [j,key] of ['H/E','격리 [GeV]','전자 배제'].entries()){
      end(key,w-7,58+j*53);end([f(s.he,3),f(s.iso,1),s.tests[2]?'통과':'탈락'][j],w-7,77+j*53,col(j),14,true);
    }
    meter('HCAL',s.had*(stage===1?t:1),4,225,amber,' GeV');
    mid(s.result,m,267,white,13,true);
  }
  function antikt(){
    const {before,done,distances,a,b,out}=s.steps[stage];
    const scale=min((w-18)/2.17,120),x=m-.71*scale,y=130;
    const at=p=>[x+scale*Math.atan2(sin(p.phi-s.base),cos(p.phi-s.base)),y-scale*p.y];
    const tag=d=>d.b?d.a.name+'·'+d.b.name:d.a.name+'↔빔';
    header('φ →   y ↑',`R ${s.radius} · ${distances.length}개 비교`);
    c.save();c.beginPath();c.rect(3,29,w-6,147);c.clip();
    for(let j=-1;j<=3;j++)seg([4,y-scale*j/2],[w-4,y-scale*j/2],line);
    for(let j=0;j<=3;j++)seg([x+j*scale/2,30],[x+j*scale/2,176],line);
    if(s.base){const seam=x+scale*.09;seg([seam,30],[seam,175],ion,1,[3,3]);txt('±π',seam+5,42,ion);}
    for(const p of done){circle(at(p),s.radius*scale,muted,1,[3,3]);dot(at(p),muted,4);}
    const center=at(out);circle(center,scale*s.radius*(b?1:.3+.7*t),b?cyan:green,1.5,[5,3]);
    for(const p of before){
      const start=at(p),chosen=p===a||p===b,point=chosen&&b?tween(start,center,t):start;
      if(chosen&&b){dot(start,muted,2);seg(start,center,muted,1,[3,2]);}
      dot(point,chosen?(b?cyan:green):amber,3+Math.sqrt(p.pt)*.62);
    }
    c.restore();
    for(const p of [...done,...before]){
      const [px,py]=at(p);mid(p.name,px,py+(p.name==='B'||p.name==='D'?18:-17),done.includes(p)?muted:white,11,true);
    }
    if(t>.85)dot(center,b?cyan:green,6);
    txt('최소 거리',5,191);end('×10⁻⁶ GeV⁻²',w-5,191);
    for(const [i,d] of distances.slice(0,2).entries()){
      const col=i?muted:white,py=212+22*i;
      txt(tag(d),5,py,col);rect(67,py-3,(w-158)*d.d/(distances[1]??d).d,6,i?line:cyan);end(f(d.d*1e6),w-5,py,col);
    }
    footer(`${out.name} ${b?'병합':'확정'}`,`제트 ${s.jets.length}개`);
  }
  function mass(){
    const [a,b]=s.inputs,j=s.jet;
    header(s.same?'제트 AB':'제트 A',`ΔR ${f(s.dr,3)} · R ${s.radius}`);
    const mag=hypot(j.pt,j.z);
    if(stage===0){
      // Isotropic eta-phi map: y = eta for these two massless inputs.
      const k=min(111,(m-15)/.97),x=m-.25*k,y=127;
      const A=[x,y],B=[x+b.phi*k,y-b.eta*k];
      seg([8,y],[w-8,y]);seg([x,33],[x,221]);
      circle(A,s.radius*k*t,cyan,1.5,[4,3]);seg(A,B,muted,1.5);
      dot(A,cyan,6);dot(B,amber,5);mid('A',x-13,y+15,cyan);mid('B',B[0]+12,B[1]-13,amber);
      txt('η ↑',7,41);end('φ →',w-7,y+16);mid(`A ${a.pt} GeV   B ${b.pt} GeV`,m,234,white);
    }else if(stage===1){
      const k=min((w-43)/92,4),at=(x,y)=>[m-45*k+x*k,186-y*k];
      const origin=at(0,0),tip=at(a.x,0),total=at(j.x,j.v);
      seg([8,186],[w-8,186]);seg(origin,[origin[0],45]);txt('pᵧ ↑',6,36);end('pₓ →',w-6,202);
      vector(origin,tip,cyan,1,3);
      const start=s.same?tween(origin,tip,t):origin;
      vector(start,[start[0]+b.x*k,start[1]-b.v*k],amber,1,2,s.same?[]:[3,3]);
      vector(origin,total,white,t,1.5);
      mid(`pₓ ${f(j.x)}   pᵧ ${f(j.v)}   GeV`,m,231,white);
    }else if(stage===2){
      // E^2 = |p|^2 + m^2: one scale for both legs, even if m is tiny.
      const k=min((w-81)/j.e,4.2),x=m-mag*k/2-8,y=180;
      const a=[x,y],b=[x+mag*k,y],p=[b[0],y-j.mass*k*t];
      seg(a,b,cyan,3);seg(b,p,amber,3);seg(a,p,white,1.7);dot(p,white);
      mid(`E ${f(j.e)} GeV`,m,42,white);mid(`|p| ${f(mag)} GeV`,m,200,cyan);
      mid('m',b[0]+14,(p[1]+y)/2,amber,14,true);
      mid(`E² − |p|² = ${f(j.mass*j.mass)} GeV²`,m,232,white);
    }else{
      const x=15,span=w-2*x;
      txt('하전 강입자',x,51,cyan);end('광자',w-x,51,amber);
      const split=x+span*s.frac;
      rect(x,75,span,26,line);rect(x,75,span*s.frac*ramp(2*t),26,cyan);
      rect(split,75,span*(1-s.frac)*ramp(2*t-1),26,amber);
      txt(`${f(a.e,1)} GeV`,x,121,cyan);end(`${f(j.e-a.e,1)} GeV`,w-x,121,amber);
      meter('E',j.e,100,169,cyan);meter('|p|',mag,100,195,ion);
      mid(`광자 분율 ${f(100*(1-s.frac),1)}%`,m,231,white);
    }
    footer(`m ${f(j.mass,3)} GeV`,`하전 ${f(s.frac*100,1)}%`);
  }
  function response(){
    header('pp · pₜ [GeV]',`응답 ${f(s.scale)}`);
    const left=60,k=(w-125)/102;
    const rows=[s.parts,s.selected,[s.corrected],[s.smeared]];
    const colors=[cyan,amber,ion];
    for(const [i,a] of rows.entries()){
      const y=63+43*i;txt(['전체','선택','보정','MC 폭'][i],6,y,i===stage?white:muted);
      let x=left;
      for(const [j,size] of a.entries()){
        const before=i===0?0:i===1?s.parts[j]:i===2?s.kept:s.corrected;
        const value=stage===i?lerp(before,size,t):size;
        rect(x,y-7,value*k,14,i<2?colors[j]:i===2?green:ion,i<=stage?1:.42);
        x+=value*k;
      }
      end(f(a.reduce((a,b)=>a+b),2),w-5,y,i===stage?white:muted);
    }
    const cut=left+k*60;seg([cut,45],[cut,211],muted,1.5,[3,3]);mid('60',cut,35);
    txt('주 충돌',6,229,cyan);mid('추가 하전',m,229,amber);end('추가 중성',w-5,229,ion);
    footer(`오프셋 ${s.offset} GeV`,`JEC ${f(s.corrected)}`);
  }
  function background(){
    header('PbPb · pₜ / A',`ρ ${s.density} GeV`);
    const dx=(w-16)/5;
    for(const [j,a] of s.patches.entries()){
      const x=8+j*dx,height=a*.22*phase(0);
      rect(x+3,100-height,dx-6,height,a===s.density?cyan:line);mid(a,x+dx/2,112,white);
    }
    const level=100-s.density*.22;seg([6,level],[w-6,level],cyan,1.5,[4,3]);
    const cx=min(w*.22,105),cy=184,r=72*s.radius*phase(1);
    for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)dot([cx+10*i,cy+10*j],hypot(i,j)*10<=r?amber:line,1.6);
    circle([cx,cy],r,amber,2);mid('R '+s.radius,cx,236,white);
    const x=cx+56,k=(w-8-x)/max(170,s.sub);
    txt('ρA '+f(s.sub,1),x,141,amber);rect(x,153,s.raw*k,8,line);rect(x,153,s.sub*k*phase(2),8,amber);
    txt('제트 '+f(s.corr,1),x,181,white);rect(x,192,max(0,s.corr)*k*phase(2),8,cyan);
    txt('광자 60 GeV',x,218,green);rect(x,230,60*k*phase(3),6,green);
    footer(`±${f(s.err)} GeV`,s.corr>0?`xⱼγ ${f(s.xj,3)}`:'과차감');
  }
  function met(){
    const corr=id==='met-correction',sig=id==='met-significance';
    const v=corr?(stage===3?s.varied:stage===2?s.type1:s.missing):s.missing;
    const colors=[cyan,ion,green,amber];
    const pair=p=>`(${f(p.x,1)}, ${f(p.y,1)})`;
    header(sig?'분해능 [GeV]':'MET [GeV]',pair(v));
    // Fit all relevant endpoints in a single isotropic transverse plane.
    const chain=[{x:0,y:0}];
    for(const p of s.input)chain.push({x:chain.at(-1).x+p.x,y:chain.at(-1).y+p.y});
    const points=sig?[s.missing,{x:2*s.sx,y:2*s.sy},{x:-2*s.sx,y:-2*s.sy}]:
      corr?[s.missing,s.type1,s.varied,s.delta,{x:0,y:0}]:[...chain,...s.input,s.missing,s.invisible];
    const extent=axis=>[min(-10,...points.map(p=>p[axis])),max(10,...points.map(p=>p[axis]))];
    const [left,right]=extent('x'),[bottom,top]=extent('y');
    const k=min((w-54)/(right-left),140/(top-bottom));
    const at=p=>[m+k*(p.x-(left+right)/2),113-k*(p.y-(bottom+top)/2)];
    const o=at({x:0,y:0});
    for(let i=-80;i<=80;i+=10){
      const [x,y]=at({x:i,y:i});if(x>11&&x<w-11)seg([x,36],[x,191],i?line:muted);
      if(y>35&&y<192)seg([9,y],[w-9,y],i?line:muted);
    }
    end('x',w-4,o[1]-10);txt('y',o[0]+6,35);dot(o,muted,2);
    const tail=at(v),cross=[tail[0],o[1]];
    if(sig){
      for(const n of [1,2])ellipse(o,n*s.sx*k*phase(1),n*s.sy*k*phase(1),n===1?ion:cyan,1.5,n===1?[]:[4,3]);
      vector(o,tail,white,phase(0),2.5);
      if(stage>=2){vector(o,cross,amber,phase(2));vector(cross,tail,green,phase(2));}
      if(stage===3)circle(tail,3+6*t,s.score>=6?amber:green,2);
      txt(`σₓ ${f(s.sx,1)}`,5,208,amber);end(`σᵧ ${f(s.sy,1)}`,w-5,208,green);
      mid(`S = ${f(s.nx**2)} + ${f(s.ny**2)} = ${f(s.score)}`,m,233,white);
    }else if(corr){
      vector(o,at(s.missing),cyan,phase(0));
      if(stage===1)vector(o,at(s.delta),amber,t);
      if(stage>=2){vector(at(s.missing),at(s.type1),amber,phase(2));vector(o,at(s.type1),white,phase(2));}
      if(stage===3){vector(at(s.type1),at(s.varied),green,t,3);dot(tween(at(s.type1),at(s.varied),t),green,3);}
      txt('원시 '+f(s.missing.mag),5,208,cyan);end('전파 '+f(s.type1.mag),w-5,208,white);
      txt(`ΔJₓ ${f(s.delta.x,1)}`,5,232,amber);end('ΔU '+pair(s.du),w-5,232,green);
    }else{
      for(const [i,p] of s.input.entries()){
        const start=tween(o,at(chain[i]),phase(1)),finish=tween(at(p),at(chain[i+1]),phase(1));
        vector(start,finish,colors[i],phase(0),2.2);
      }
      if(stage>=1)vector(o,at(s.visible),muted,phase(1),2,[4,3]);
      if(stage>=2){vector(o,tail,white,phase(2),2.5);path([o,cross,tail],white,1,[2,3]);}
      if(stage===3){vector(o,at(s.invisible),ion,t,2,[4,3]);circle(at(s.invisible),4,ion,1.5);}
      ['제트 A','반동 B',s.missed?'μ 누락':'뮤온','U'].forEach((name,j)=>mid(name,w*(j+.5)/4,209,colors[j]));
      mid(stage===3?'생성 '+pair(s.invisible):'보이는 합 '+pair(s.visible),m,233,white);
    }
    footer(sig?`S ${f(s.score)}`:corr?'최종 '+f(s.varied.mag):`ΣEₜ ${f(s.scalar,1)}`,`MET ${f(v.mag)} GeV`);
  }
  const render={'photon-direction':direction,'photon-shape':shape,'photon-id':identification,
    'jet-antikt':antikt,'jet-mass':mass,'jet-response':response,'jet-background':background,
    'met-balance':met,'met-correction':met,'met-significance':met};
  render[id]();
}

function drawGjmEvent(c,w,id,s,stage,t){
  const {cyan,amber,white,muted,ion,surface,measurement:green}=ink;
  const {cos,sin,atan2,PI,cosh,sqrt,hypot,max,min}=Math;
  const {text,phase,seg,path,ring,ellipse,vector,at}=motionKit(c,stage,t);
  const shape=id==='photon-shape',met=id.startsWith('met-');
  const {origin,scale,project,ray,mark}=cmsEventView(c,w,{
    radius:shape?1.8:met?7.6:3.2,
    selected:shape?['ecal']:met?['dt','hcal']:id==='photon-id'&&stage===3?['pixel','strip']:['ecal','hcal']
  });
  const f=(x,n=1)=>x.toFixed(n);
  const polar=(r,phi)=>[origin[0]+r*cos(phi),origin[1]-r*sin(phi)];
  const examplePhi=.64;
  function labels(title,tag,left,right,color=green,leftColor=white){
    text(title+' 예시',5,13,white,'left',true);text(tag,w-5,13,cyan,'right');
    text(left,5,270,leftColor);text(right,w-5,270,color,'right',true);
  }
  function face(region,phi){
    const r=cmsGeometry.calo[region][0][1];
    return {region,phi,x:r*cos(phi),y:r*sin(phi)};
  }
  const flight=u=>min(1,u/.7),light=u=>clamp((u-.7)/.3,0,1);
  function shower(hit,energy,u,cells=null,neutral=0){
    if(!hit||!energy||u<=0)return;
    c.save();c.translate(...origin);c.scale(scale,-scale);
    cmsSection.shower(c,hit,p=>[p.x,p.y],false,1/scale,energy,cells,u,neutral);
    c.restore();
  }
  function highlight(hit,energy,color){
    if(!hit||!energy)return;
    const point=project(hit),r=3+.55*sqrt(energy);
    ring(point,r,surface,3.6);ring(point,r,color,1.8);
  }
  function signal({pt,phi,eta=0,q,stop='hcal'},color,u){
    const hit=ray({pt,phi,eta,q,stop},color,flight(u),{dash:q?[]:[3,3],hits:!!q})[stop];
    const energy=pt*cosh(eta),amount=light(u);
    shower(hit,energy,amount);highlight(hit,energy*amount,color);
    return hit;
  }
  // An outer arc shows only the azimuthal span, never a cut in the full y–φ plane.
  function span(phi,half,color){
    const arc=Array.from({length:33},(_,i)=>polar(106,phi+half*(i/16-1)));
    path(arc,surface,5);path(arc,color,2.4);
    for(const a of [phi-half,phi+half])seg(polar(102,a),polar(110,a),color,2);
  }
  // Momentum overlays have arrowheads, no hits and an independent GeV scale.
  function momentum(start,end,color){
    if(hypot(end[0]-start[0],end[1]-start[1])<1)return;
    seg(start,end,surface,5,[6,3]);vector(start,end,color,1,2.5,6,[6,3]);
  }
  if(shape){
    const phi=examplePhi,wing=phi+.18,u=phase(0);
    const hit=ray({pt:s.raw,phi,q:0,stop:'ecal'},white,flight(u),{dash:[3,3],hits:false}).ecal;
    // Collapse η rows onto φ. A common scale keeps the largest column inside EB.
    const columns=[0,0,0,0,0],gain=24/50;
    for(const d of s.cells)columns[d.x+2]+=d.e*gain;
    shower(hit,s.e5,light(u),columns);
    if(!stage)highlight(hit,s.seed*light(u),white);
    shower(face('EB',wing),s.wing,phase(2),[s.wing*gain]);
    const cell=.0174,half=cell*(stage===1?1.5:2.5);
    const r=hit.r*scale-3,R=cmsGeometry.calo.EB.at(-1)[1]*scale+3;
    function outline(a,b,col){
      path([polar(r,a),polar(R,a),polar(R,b),polar(r,b),polar(r,a)],col,1.6);
    }
    if(stage)outline(phi-half,mix(phi-half,phi+half,t),stage===3?ion:cyan);
    if(stage===2&&s.wing){
      seg(polar(R,phi+half),at(polar(R,phi+half),polar(R,wing),t),amber,2);
      outline(wing-cell/2,wing+cell/2,amber);
    }
    labels('ECAL · φ 투영',['결정','3×3','슈퍼클러스터','5×5'][stage],
      [`중심 ${s.seed} GeV`,`합 ${f(s.e3)} GeV`,`합 ${f(s.raw)} GeV`,'η 로그 가중치'][stage],
      [`5×5 ${f(s.e5)} GeV`,`테두리 ${f(s.e5-s.e3)} GeV`,`R9 ${f(s.r9,3)}`,`η 폭 ${f(s.width,4)}`][stage]);
    return;
  }
  if(id==='photon-id'){
    const phi=examplePhi,u=phase(0),v=flight(u),pair=s.match===1,electron=s.match===2;
    const parent=ray({pt:30,phi,q:electron?-1:0,stop:'ecal',radius:pair?.255:undefined},
      white,pair?min(1,v*5):v,{dash:electron?[]:[3,3]});
    const vertex=parent.path.at(-1);
    if(pair&&v>=.2){
      for(const q of [-1,1])ray({origin:{...vertex,s:0},pt:q<0?5:25,q,phi,stop:'ecal'},
        q<0?cyan:amber,(v-.2)/.8);
      mark(project(vertex),white,2.5);
    }
    const hit=pair?face('EB',phi):parent.ecal,hcal=face('HB',hit.phi);
    shower(hit,30,light(u));highlight(hit,30*light(u),cyan);
    shower(hcal,s.had,phase(1));
    if(stage===1)span(hit.phi,.15*t,amber);
    if(s.had&&stage>=1)ring(project(hcal),3+3*sqrt(s.had*phase(1)),white,1.6);
    if(stage>=2){
      const a=phi+s.offset,j=phase(2),col=s.inside?green:muted;
      span(phi,.30*j,green);
      if(s.charged){
        // The softest candidate turns back before the outer tracker layer.
        const reach=2*s.charged/(.3*cmsGeometry.field);
        ray({pt:s.charged,q:-1,phi:a,radius:min(1.13,.98*reach)},col,j);
        mark(polar(106,a),col,2+sqrt(s.charged)*j);
      }
      if(s.neutral)mark(polar(106,phi-.16),ion,2+sqrt(s.neutral)*j);
    }
    if(stage===3)ring(pair?project(vertex):electron?origin:project(hit),5+5*t,s.tests[2]?green:amber,2);
    labels('광자 ID',['트랙 없음','전환 쌍','직접 전자'][s.match],
      ['전자기 후보',`HCAL ${f(s.had)} GeV`,`하전 ΔR ${f(s.offset,2)}`,'전자 배제'][stage],
      ['30 GeV',`H/E ${f(s.he,3)}`,`격리 ${f(s.iso)} GeV`,s.tests[2]?'통과':'탈락'][stage],
      stage&&!s.tests[stage-1]?amber:green);
    return;
  }
  if(id==='jet-antikt'||id==='jet-mass'){
    const mass=id==='jet-mass',step=mass?null:s.steps[stage];
    const jet=mass?s.jet:step.out,col=step?.b?cyan:green;
    for(const p of s.inputs){
      const q=p.name==='A'?1:p.name==='D'?-1:0,stop=p.name==='B'?'ecal':'hcal';
      const member=jet.name.includes(p.name),color=member?(q?cyan:amber):muted;
      const hit=signal({...p,q,stop},color,phase(0));
      if(mass&&stage===3&&member)ring(project(hit),8+6*sqrt(t*p.e/jet.e),color,2);
    }
    const u=stage===0?light(t):t;
    if(u)span(jet.phi,s.radius*u,col);
    if(step){
      const {a,b,out,done}=step;
      for(const p of done)mark(polar(106,p.phi),muted,3,false);
      if(u)for(const p of b?[a,b]:[a]){
        const d=p.phi-out.phi;
        mark(polar(106,out.phi+(1-u)*atan2(sin(d),cos(d))),col,4);
      }
      labels('anti-kₜ · φ 투영',`R ${f(s.radius,2)}`,b?`${a.name} + ${b.name} 병합`:`${a.name} 확정`,
        `${out.name} ${f(out.pt,2)} GeV`,col);
    }else{
      if(u)mark(polar(106,jet.phi),green,4);
      if(stage===1)momentum(origin,polar(jet.pt*t,jet.phi),white);
      labels('PF · φ 투영',`제트 ${jet.name}`,`B η ${f(s.inputs[1].eta,2)}`,
        [`ΔR ${f(s.dr,3)}`,`pₜ ${f(jet.pt,2)} GeV`,`m ${f(jet.mass,3)} GeV`,`하전 ${f(100*s.frac)}%`][stage]);
    }
    return;
  }
  if(id==='jet-response'){
    const phi=examplePhi,u=phase(0),[main,charged,neutral]=s.parts;
    const hit=ray({pt:main,q:1,phi,stop:'hcal'},cyan,flight(u)).hcal;
    if(charged)ray({pt:charged,q:-1,phi},amber,flight(u),{alpha:mix(1,s.selected[1]/charged,phase(1))});
    if(neutral)ray({pt:neutral,q:0,phi,stop:'hcal'},ion,flight(u),
      {dash:[3,3],hits:false,alpha:mix(1,s.selected[2]/neutral,phase(1))});
    // Selection and calibrations move the pT arrow, not the measured shower.
    shower(hit,s.raw,light(u),null,neutral/s.raw);highlight(hit,s.raw*light(u),white);
    const pt=[0,s.raw,s.kept,s.corrected,s.smeared],length=.8*mix(pt[stage],pt[stage+1],t);
    const start=polar(14,phi+PI/2);
    momentum(start,[start[0]+length*cos(phi),start[1]-length*sin(phi)],white);
    labels('pp · 겹침','화살표 pₜ',['측정 합','입자 선택','JEC','MC · JER'][stage],`${f(pt[stage+1],2)} GeV`);
    return;
  }
  if(id==='jet-background'){
    const phi=examplePhi,opposite=phi+PI,u=phase(0);
    for(const [i,density] of s.patches.entries()){
      const a=phi+2*PI*(i+.25)/s.patches.length,hit=face('HB',a);
      shower(hit,density,u,[.45,1,.65].map(x=>24*x*density/275));
      if(!stage&&u)mark(project(hit),density===s.density?cyan:muted,2+4*density*u/275);
    }
    signal({pt:s.raw,phi,q:1},cyan,u);
    signal({pt:60,phi:opposite,q:0,stop:'ecal'},green,u);
    if(stage)span(phi,s.radius*phase(1),amber);
    if(stage>=2){
      const pt=max(0,s.raw-s.sub*phase(2)),err=s.err*phase(2),k=.6;
      if(pt>0){
        if(err)seg(polar(k*max(0,pt-err),phi),polar(k*(pt+err),phi),ion,6);
        momentum(origin,polar(k*pt,phi),white);
      }
      momentum(origin,polar(k*60*phase(3),opposite),white);
    }
    labels('PbPb · γ–제트',`R ${f(s.radius,2)}`,
      [`ρ ${s.density} GeV`,`면적 ${f(s.area,3)}`,`±${f(s.err)} GeV`,'광자 60 GeV'][stage],
      [`원시 ${s.raw} GeV`,`ρA ${f(s.sub)} GeV`,`차감 ${f(s.corr)} GeV`,s.corr>0?`xⱼγ ${f(s.xj,3)}`:'과차감'][stage]);
    return;
  }
  if(met){
    const corr=id==='met-correction',sig=id==='met-significance';
    const [jet,recoil,mu,soft]=s.input,angle=p=>atan2(p.y,p.x),u=phase(0);
    signal({pt:jet.mag,phi:angle(jet),q:1},cyan,u);
    signal({pt:recoil.mag,phi:angle(recoil),q:0},ion,u);
    signal({pt:soft.mag,phi:angle(soft),q:0,stop:'ecal'},amber,u);
    if(mu.mag)ray({pt:mu.mag,phi:angle(mu),q:-1,stop:'muon'},green,u);
    // Only visible inputs propagate. MET, truth and uncertainties are overlays.
    const k=corr?1.2:sig?1.7:2;
    const tip=p=>[origin[0]+k*p.x,origin[1]-k*p.y];
    const draw=(p,col,v)=>momentum(origin,at(origin,tip(p),v),col);
    let left,right,leftColor=white;
    if(corr){
      const values=[s.missing,s.missing,s.type1,s.varied],p=values[stage];
      const start=stage<2?origin:tip(values[stage-1]),end=at(start,tip(p),stage===1?1:t);
      momentum(origin,end,white);
      if(stage===1){draw(s.delta,amber,t);leftColor=amber;}
      if(stage>=2&&hypot(end[0]-start[0],end[1]-start[1])>0)seg(start,end,amber,2,[2,3]);
      left=['원시',`Δ제트 ${f(s.delta.x)} GeV`,'Type-1','U 변동'][stage];right=`MET ${f(p.mag)} GeV`;
    }else if(sig){
      if(stage)for(const n of [1,2])ellipse(origin,n*k*s.sx*phase(1),n*k*s.sy*phase(1),n===1?ion:cyan,1.6,[3,3]);
      const end=tip(s.missing),corner=[end[0],origin[1]];
      if(stage>=2){
        seg(origin,at(origin,corner,phase(2)),amber,2,[3,3]);
        seg(corner,at(corner,end,phase(2)),green,2,[3,3]);
      }
      draw(s.missing,white,u);
      if(stage===3)ring(end,4+5*t,s.score>=6?amber:green,2);
      left=`MET ${f(s.missing.mag)} GeV`;
      right=[`S ${f(s.score,2)}`,`σ ${f(s.sx)} · ${f(s.sy)}`,`(${f(s.nx)}, ${f(s.ny)})`,`S ${f(s.score,2)}`][stage];
    }else{
      if(stage===1){draw(s.visible,cyan,t);leftColor=cyan;}
      if(stage>=2)draw(s.missing,white,phase(2));
      if(stage===3){
        if(s.invisible.mag)vector(origin,tip(s.invisible),ion,t,1.4,5,[3,6]);
        leftColor=ion;
      }
      left=[`ΣEₜ ${f(s.scalar)} GeV`,'보이는 합','부호 반전',`생성 ${f(s.invisible.mag)} GeV`][stage];
      right=stage===1?`${f(s.visible.mag)} GeV`:`MET ${f(s.missing.mag)} GeV`;
    }
    labels('MET · 점선 화살표',s.missed?'μ 누락':'μ 측정',left,right,white,leftColor);
  }
}
