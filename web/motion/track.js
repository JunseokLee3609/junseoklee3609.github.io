// The shared player supplies the stage and its reveal fraction. All geometry below
// is in CSS pixels; the model owns the physical units and the reported values.
function drawTrack(canvas,id,s,stage,t,plane='calc'){
  const {w,c}=labPlate(canvas);
  if(!c)return;
  const {cyan,amber,white,muted,line,ion,measurement:green,surface}=ink;
  const mid=w/2,cy=136,lo=16,hi=w-lo;
  const f=(v,d=2)=>v.toFixed(d);
  const center=(str,x,y,color,bold)=>txt(str,x,y,color,'center',bold);
  const right=(str,x,y,color,bold)=>txt(str,x,y,color,'right',bold);
  const {text:txt,seg,path,dot,ring,vector,cross,at,phase:rise,sweep,whisker}=motionKit(c,stage,t);
  function header(a,b){txt(a,lo,15,white,'left',true);right(b,hi,15);}
  function footer(...rows){
    seg([lo,249],[hi,249]);
    rows.forEach(([str,col],i)=>center(str,(i+.5)*w/rows.length,267,col,true));
  }
  function band(x,y,r,col){
    whisker(x,y,r,col);
    dot([x,y],col,3);
  }
  function trackValues(params){
    if(!params&&stage===0){
      header('히트 패턴','안쪽 → 바깥쪽');
      const gap=(w-58)/Math.max(1,s.hits.length-1);
      seg([29,104],[w-29,104]);
      s.hits.forEach((hit,i)=>{
        const x=29+gap*i;
        seg([x,75],[x,133],line);
        if(hit.s>s.path.at(-1).s*t)return;
        if(i===s.missing)cross([x,104],amber);
        else dot([x,104],hit.pixel?ion:green,4);
      });
      center('유효 히트 = 통과한 층 − 누락',mid,175,white);
      center(s.hits.length+' − '+(s.missing<0?0:1)+' = '+s.n,mid,205,cyan,true);
      footer(['픽셀 '+s.pixels,ion],['스트립 '+(s.n-s.pixels),green]);
      return;
    }
    const bend=params?stage===0:stage===1;
    const rows=bend?[
      ['pT',f(s.pt)+' GeV'],['R = pT / (0.3 B)',f(s.radius)+' m'],['κ = −q / R',f(s.k,3)+' m⁻¹']
    ]:params?[
      ['η',f(s.eta)],['λ = atan(sinh η)',f(s.lambda,3)+' rad'],['p_z = pT sinh η',f(s.pz)+' GeV']
    ]:[
      ['pₓ = pT cos φ',f(s.px)+' GeV'],['pᵧ = pT sin φ',f(s.py)+' GeV'],['p_z = pT sinh η',f(s.pz)+' GeV']
    ];
    header(bend?'곡률과 반경':params?'종방향 기울기':'운동량 분해',bend?'B = 3.8 T':params?'r–z':'단위 · GeV');
    rows.forEach(([key,value],i)=>{
      const y=69+56*i;
      txt(key,lo,y,white);right(value,hi,y,cyan,true);
      seg([lo,y+16],[hi,y+16],line);
      seg([lo,y+16],[lo+(hi-lo)*clamp(3*t-i,0,1),y+16],cyan,1.8);
    });
    footer(['q = '+(s.q>0?'+1':'−1'),amber],['|p| '+f(s.p)+' GeV',white]);
  }
  function tracker(){
    const params=id==='parameters',rz=plane==='rz',zoom=plane==='calc'&&params&&stage===2;
    if(plane==='calc'&&!zoom)return trackValues(params);
    const origin=[mid,rz?226:cy];
    if(zoom){
      header('빔 축 근처 · x–y','눈금 1 mm');
      const unit=34, u=Math.cos(s.phi),v=Math.sin(s.phi);
      for(let i=-3;i<=3;i++){
        seg([mid+unit*i,34],[mid+unit*i,238],i?line:muted);
        seg([mid-102,cy+i*unit],[mid+102,cy+i*unit],i?line:muted);
      }
      const foot=[mid-unit*s.d*v,cy-unit*s.d*u],tangent=k=>[foot[0]+u*k,foot[1]-v*k];
      seg(tangent(-66),tangent(66),cyan,1.6,[4,4]);
      vector(foot,tangent(63),cyan,t);
      seg(origin,at(origin,foot,t),amber,3);
      ring(origin,4,white,1.5);dot(foot,amber,3.5);
      right('x',mid+114,cy,white);center('y',mid-9,38,white);
      footer(['dₓᵧ '+f(s.d,1)+' mm',amber],['φ '+f(s.phi)+' rad',cyan]);
      return;
    }
    const scale=rz?(mid-18)/2.85:89,scaleY=rz?157:scale;
    const project=p=>[origin[0]+(rz?p.z:p.x)*scale,origin[1]-(rz?p.r:p.y)*scaleY];
    cmsSection.paint(c,plane,{origin,scale,scaleY,parts:['pixel','strip'],context:true,
      clip:rz?[lo,42,hi-lo,184]:[lo,32,hi-lo,208]});
    if(rz){
      header('종단면 · r–z','r, z  [m]');
      seg([lo,226],[hi,226],muted);seg([mid,42],[mid,226],muted);
      center('r',mid,33);right('z',hi,236);
      for(const n of [-2,-1,0,1,2])center(n,mid+n*scale,237);
    }else{
      header('횡단면 · x–y','B = 3.8 T ⊙');
      seg([mid-104,cy],[mid+104,cy]);seg([mid,32],[mid,240]);
      center('x',mid+111,cy);center('y',mid-10,34);
    }
    const progress=rise(0),distance=progress*s.path.at(-1).s;
    if(!params&&stage===0)path(s.path.map(project),muted,1,[3,5]);
    sweep(s.path,project,cyan,progress,2.4);
    s.hits.forEach((hit,i)=>{
      if(hit.s>distance)return;
      const p=project(hit);
      if(i===s.missing)cross(p,amber);
      else{dot(p,surface,3.5);dot(p,hit.pixel?ion:green,2.55);}
    });
    if(!rz&&((params&&!stage)||stage===2)){
      vector(project(s.path[0]),[mid+67*Math.cos(s.phi),cy-67*Math.sin(s.phi)],amber,t,2.4);
    }
    if(params&&rz)footer(['λ '+f(s.lambda,3),cyan],['dz '+f(s.z,1)+' mm',amber]);
    else if(params)footer(['q/p '+f(s.q/s.p,3),cyan],['φ '+f(s.phi)+' rad',amber]);
    else if(!stage)footer(['픽셀 '+s.pixels,ion],['스트립 '+(s.n-s.pixels),green],['누락 '+(s.missing>=0?1:0),amber]);
    else footer(['R '+f(s.radius)+' m',cyan],['|p| '+f(s.p)+' GeV',white]);
  }
  function impact(){
    header('횡단면 · μm',['기준: PV','기준: 빔 스폿','기준: 원점'][s.ref]);
    const u=s.ux,v=s.uy, tangent=l=>[s.v[0]+u*l,s.v[1]+v*l];
    const a=tangent(104),b=tangent(-Math.hypot(s.v[0]-s.foot[0],s.v[1]-s.foot[1])-60);
    const points=[a,b,s.pv,s.b,s.v,s.foot];
    const bounds=i=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))];
    const [x0,x1]=bounds(0),[y0,y1]=bounds(1), k=Math.min((w-54)/(x1-x0),132/(y1-y0),1.35);
    const map=([x,y])=>[mid+(x-(x0+x1)/2)*k,111-(y-(y0+y1)/2)*k];
    const pv=map(s.pv),vertex=map(s.v),ref=map(s.b),foot=map(s.foot);
    seg(map(b),vertex,muted,1.3,[4,4]);
    vector(pv,vertex,ion,stage?1:Math.min(1,2*t));
    vector(vertex,map(a),cyan,stage?1:Math.max(0,2*t-1));
    if(stage){
      seg(ref,at(ref,foot,stage===1?t:1),amber,2.5);
      if(Math.abs(s.d*k)>14){
        const l=7*Math.sign(s.d),corner=[foot[0]-u*7,foot[1]+v*7];
        path([corner,[corner[0]+v*l,corner[1]+u*l],[foot[0]+v*l,foot[1]+u*l]],amber,1.5);
      }
      dot(foot,amber);
    }
    dot(pv,ion,4);dot(vertex,cyan,4);ring(ref,6,white,1.7);
    center('PV',pv[0],pv[1]+17,ion,true);
    center('생성',vertex[0],vertex[1]-16,cyan,true);
    const extent=Math.max(100,Math.ceil((Math.abs(s.d)+s.error)/50)*50),unit=(mid-31)/extent;
    seg([lo,220],[hi,220]);seg([mid,212],[mid,227],muted);
    txt('−'+extent,lo,235);center(0,mid,235);right('+'+extent,hi,235);
    if(stage)band(mid+s.d*unit*(stage===1?t:1),220,stage===2?s.error*unit*t:0,amber);
    footer(['dₓᵧ '+f(s.d,1)+' μm',amber],['σ '+f(s.error,1)+' μm',white]);
  }
  function covariance(){
    if(!stage){
      header('오차 타원','Δχ² = 1');
      const x=Math.min(mid-36,160)/45,y=80/1.1;
      seg([lo,cy],[hi,cy],muted);seg([mid,38],[mid,230],muted);
      right('δdₓᵧ (μm)',hi,cy+18);txt('δφ (mrad)',mid+7,37);
      txt('+1',mid+4,cy-y);txt('−1',mid+4,cy+y);
      for(const i of [-40,40])center(i,mid+i*x,cy-12);
      const pts=Array.from({length:121},(_,i)=>{
        const a=tau*i/120, dx=Math.cos(a),dy=s.rho*dx+Math.sqrt(1-s.rho**2)*Math.sin(a);
        return [mid+x*s.sd*dx,cy-y*s.sp*dy];
      });
      path(pts,line,1.5);const n=Math.round(120*t);
      path(pts.slice(0,n+1),cyan,2.4);dot(pts[n],cyan,3.8);
      seg([mid-s.sd*x,cy+s.rho*s.sp*y],[mid+s.sd*x,cy-s.rho*s.sp*y],amber,1.4,[4,3]);
    }else{
      header('예측 범위 · ±1σ','δy (μm)');
      const x=l=>38+(w-61)*l/100;
      const limit=10*Math.ceil(Math.max(s.width(100),s.width(100,0))/10), y=78/limit;
      for(const n of [-limit,0,limit]){
        seg([38,cy+n*y],[hi,cy+n*y],n?line:muted);right(-n,32,cy+n*y);
      }
      const edge=(sign,r,u)=>Array.from({length:101},(_,i)=>[x(i*u),cy+sign*y*s.width(i*u,r)]);
      const u=stage===1?t:1,top=edge(-1,s.rho,u),bottom=edge(1,s.rho,u);
      c.save();c.globalAlpha=.13;path([...top,...bottom.toReversed()],cyan);c.fillStyle=cyan;c.fill();c.restore();
      path(top,cyan,2);path(bottom,cyan,2);
      if(stage===2)for(const side of [-1,1])path(edge(side,0,t),amber,1.7,[4,4]);
      seg([x(s.L),39],[x(s.L),222],white,1,[2,4]);
      for(const sign of [-1,1])dot([x(s.L),cy+sign*y*s.sigma],cyan);
      txt('0',38,232);center('50',x(50),232);right('100 mm',hi,232);
    }
    footer(['ρ '+f(s.rho),white],['σ '+f(s.sigma,1),cyan],['ρ=0: '+f(s.independent,1),amber]);
  }
  function quality(){
    header('층별 측정','안쪽 → 바깥쪽');
    const dx=(w-44)/13;
    seg([22,49],[w-22,49]);
    for(let i=0;i<14;i++){
      const x=22+i*dx;
      if(stage||i<=13*t){
        if(s.missing.includes(i))cross([x,49],amber);
        else dot([x,49],i<4?ion:green,4);
      }else ring([x,49],3,line);
      center(i+1,x,69);
    }
    if(stage===1){
      txt('표준화 잔차 예시',lo,99,white);right('r / σ',hi,99);
      for(const z of [-3,0,3]){
        const y=175-z*14;
        seg([lo+24,y],[hi,y],z?line:muted,1,z?[3,3]:[]);txt(z,lo,y);
      }
      s.residuals.forEach((z,i)=>{
        if(z===null)return;
        const x=lo+24+i*(w-62)/13, y=175-14*z*t;
        seg([x,175],[x,y],cyan,1.8);dot([x,y],Math.abs(z)>3?amber:cyan);
      });
      return footer(['자유도 '+s.ndof,white],['χ² '+f(s.chi*s.ndof,1),cyan],['χ²/ndof '+f(s.chi,1),white]);
    }
    const x0=Math.max(101,w*.28),x1=hi-30,unit=(x1-x0)/6;
    txt('최소 층 수',lo,99);center('χ²/ndof 상한',mix(x0,x1,.5),99);
    for(const i of [0,3,6])center(i,x0+i*unit,119);
    s.cuts.forEach(([n,max],i)=>{
      const y=143+i*39,pass=s.level>=i;
      txt(s.workingPoints[i],lo,y,white);right(n,x0-7,y+13,s.n>=n?green:amber);
      seg([x0,y],[x1,y],line,3);
      seg([x0,y],[x0+max*unit,y],cyan,4);
      center(max,x0+max*unit,y+15,cyan);
      if(stage)dot([x0+unit*s.chi,y],white,4);
      if(stage===2&&i<=t*3)right(pass?'통과':'탈락',hi,y,pass?green:amber,true);
    });
    footer(['측정 '+s.n,green],['χ²/ndof '+f(s.chi,1),white],['IP '+f(s.d/20,1)+'σ',amber]);
  }
  function efficiency(){
    header('참입자 7개','선택 '+s.count+' / 9');
    const truth=i=>[64,49+i*29],rec=i=>[w-68,45+i*23];
    for(const row of s.rows){
      const {i,truth:j,duplicate,selected}=row,b=rec(i),col=selected?j<0?amber:duplicate?ion:cyan:line;
      const u=stage?1:clamp(t*9-i,0,1);
      if(j>=0&&selected){
        const a=truth(j);
        seg(a,at(a,b,u),col,duplicate?2:1.6,duplicate?[4,4]:[]);
      }
      dot(b,col,3.8);txt('T'+(i+1),b[0]+10,b[1],selected?white:muted);
      if(stage===2&&selected&&i<=t*9){
        if(j<0)cross([hi-8,b[1]],amber);
        if(duplicate)right('중복',hi,b[1],ion,true);
        if(j>=0&&!duplicate)ring(b,7,green,1.5);
      }
    }
    for(let i=0;i<s.truth;i++){
      const a=truth(i),ok=s.seen.has(i);
      txt('P'+(i+1),lo,a[1],white);
      dot(a,ok?cyan:muted,4);
      if(stage&&i<=(stage===1?t:1)*7){
        if(ok)ring(a,7,green,1.6);else cross([a[0]-15,a[1]],amber);
      }
    }
    footer(['연결 '+s.matched+'/7',green],['가짜 '+s.fake,amber],['중복 '+s.dup,ion]);
  }
  function secondary(){
    header('횡단면 · mm','딸입자 π⁺, π⁻');
    const unit=Math.min((w-66)/47,6),pv=[29,117],sv=[29+s.length*unit,117];
    const along=(a,d)=>[sv[0]+d*Math.cos(a),sv[1]-d*Math.sin(a)];
    const len=unit*14;
    seg(pv,sv,muted,1.2,[3,3]);
    for(const sign of [-1,1]){
      const a=s.alpha+sign*25*Math.PI/180, end=along(a,len),color=sign===1?cyan:ion;
      seg(end,at(end,sv,stage?1:t),color,2.4);
      center(sign===1?'π⁺':'π⁻',end[0]+9,end[1],color,true);
    }
    dot(pv,white,4);center('PV',pv[0],138,white,true);
    if(stage||t>.96){dot(sv,amber,4);center('SV',sv[0],97,amber,true);}
    if(stage===2){
      const foot=along(s.alpha,-s.projection*unit);
      seg(sv,at(sv,foot,t),green,1.7,[5,3]);seg(pv,foot,amber,1.3,[3,3]);
      vector(sv,along(s.alpha,len*1.12),green,t,2.5);
    }
    const zscale=(mid-44)/1.1;
    seg([lo,218],[hi,218]);seg([mid,201],[mid,235],muted,1,[3,3]);
    if(stage){
      const dx=zscale*s.dz/2*(stage===1?t:1);
      band(mid-dx,210,zscale*.1,cyan);band(mid+dx,227,zscale*.1,ion);
    }
    txt('z',lo,203);right('mm',hi,235);
    footer(['|Δz| '+f(s.dz),white],['Lₓᵧ '+f(s.projection),green],['cos α '+f(s.cos,3),amber]);
  }
  function mass(){
    if(!stage){
      header('운동량 · GeV','η₁ = η₂ = 0');
      const x=Math.cos(s.a),y=Math.sin(s.a),k=Math.min((w-52)/Math.max(s.px,.01),90/(Math.max(s.pt1,s.pt2)*Math.max(y,.01)),47);
      const o=[mid-s.px*k/2,cy],a=[o[0]+x*k*s.pt1,cy-y*k*s.pt1],b=[o[0]+x*k*s.pt2,cy+y*k*s.pt2];
      const sum=[o[0]+s.px*k,cy-s.py*k];
      seg([lo,cy],[hi,cy]);seg([o[0],39],[o[0],234]);
      vector(o,a,cyan,1);vector(o,b,ion,1);
      seg(a,at(a,sum,t),ion,1.7,[4,3]);
      vector(o,sum,amber,t,2.6);dot(o,white,3.5);
      footer(['p⁺ '+f(s.pt1,1),cyan],['p⁻ '+f(s.pt2,1),ion],['합 '+f(s.p),amber]);
    }else{
      header(stage===1?'에너지 합 · GeV':'쌍의 질량 · GeV',s.pairs[s.hypothesis]);
      const x0=lo+39,x1=hi-58,k=(x1-x0)/Math.max(...s.values.map(v=>stage===1?v.e1+v.e2:v.m));
      s.values.forEach((v,i)=>{
        const y=60+i*52,on=i===s.hypothesis,l=on?8:4;
        txt(s.pairs[i],lo,y,on?white:muted,'left',on);
        seg([x0,y],[x1,y],line,1);
        if(stage===1){
          const split=x0+v.e1*k*t;
          seg([x0,y],[split,y],cyan,l);seg([split,y],[split+v.e2*k*t,y],ion,l);
        }else seg([x0,y],[x0+v.m*k*t,y],on?amber:muted,l);
        right(f(stage===1?v.e1+v.e2:v.m,3),hi,y,on?white:muted,on);
      });
      if(stage===1)footer(['E⁺ '+f(s.e1,3),cyan],['E⁻ '+f(s.e2,3),ion]);
      else footer(['ΣE '+f(s.e1+s.e2,3),white],['|Σp| '+f(s.p,3),cyan],['M '+f(s.m,3),amber]);
    }
  }
  // Local Cartesian projections in micrometres. x follows the transverse momentum.
  function dca(){
    const u=stage===0?mix(-130,130,t):stage===1?130*(1-t):s.u*rise(2);
    if(plane==='calc'){
      header('PV까지의 거리','μm');
      const x=a=>mid+a*(w-46)/280,dist=a=>Math.hypot(a,s.d,s.z+a*s.slope);
      const k=155/Math.max(dist(-140),dist(140)),y=d=>210-k*d;
      seg([lo,210],[hi,210],muted);seg([mid,40],[mid,210],line);
      for(const a of [-120,0,120])center(a,x(a),225);
      path(Array.from({length:81},(_,i)=>{const a=-140+3.5*i;return [x(a),y(dist(a))]}),cyan,2);
      if(stage>=1)ring([mid,y(s.at2)],5,amber,2);
      if(stage===3)seg([lo,y(s.dca)],[mix(lo,hi,t),y(s.dca)],green,1,[4,3]);
      seg([x(u),210],[x(u),y(dist(u))],green);dot([x(u),y(dist(u))],green,4);
      footer(['u '+f(u,1),white],['D '+f(dist(u),1)+' μm',green]);return;
    }
    const rz=plane==='rz',k=Math.min((w-48)/300,92/Math.max(130,Math.abs(s.z)+Math.abs(s.slope)*140));
    const atU=a=>[mid+a*k,cy-(rz?s.z+a*s.slope:s.d)*k],pv=[mid,cy];
    header(rz?'x–z · 국소 접선':'x–y · 국소 접선','μm');
    seg([lo,cy],[hi,cy]);seg([mid,35],[mid,231]);right('x',hi,cy+10);center(rz?'z':'y',mid+10,39);
    path([atU(-140),atU(140)],cyan,2);dot(pv,white,4);txt('PV',mid+7,cy+17,white);
    if(stage>=1){seg(pv,atU(0),amber,1.8,[3,3]);ring(atU(0),6,amber,1.8)}
    const q=atU(u);seg(pv,q,stage<2?amber:green,2);dot(q,stage<2?amber:green,4);
    footer([rz?'dz '+s.z:'dxy '+s.d,amber],['u '+f(u,1)+' μm',green]);
  }
  function prompt(){
    if(plane==='calc'){
      header(['측정 분해능','b 비행 효과','사건의 위치','두 분포 비교'][stage],s.unit+' [μm]');
      const left=lo+4,rightEdge=hi-4,x0=s.bins[0].x,x1=s.bins.at(-1).x;
      const peak=Math.max(...s.bins.map(b=>b.p));
      const x=n=>left+(n-x0)*(rightEdge-left)/(x1-x0),y=n=>204-134*n/peak;
      seg([left,204],[rightEdge,204],muted);
      for(const v of s.kind?[0,100,200,300,400]:[-300,0,300,600,900])center(v,x(v),222);
      for(const [key,col] of [['p',cyan],['b',amber]]){
        if(key==='b'&&stage===0)continue;
        const points=s.bins.map(b=>[x(b.x),y(b[key])]);
        const u=stage===3?t:rise(key==='p'?0:1);
        path(points,col,1,[2,4]);path(points.slice(0,1+Math.round(160*u)),col,key==='p'?2:2.4,key==='p'?[]:[6,3]);
      }
      txt('prompt',lo,43,cyan,'left',true);if(stage)right('nonprompt',hi,43,amber,true);
      if(stage>=2){const a=x(s.value);seg([a,204],[a,204-144*rise(2)],green,1.8);dot([a,204],green,4)}
      footer(['σ '+s.sigma+' μm',white],[s.unit+' '+f(s.value,1),green]);return;
    }
    const rz=plane==='rz',k=(w-56)/1690,project=p=>[lo+9+p[0]*k,162-p[rz?2:1]*k];
    const pv=project([0,0,0]),a=project(s.origin),v=project(s.sv);
    header(s.source?'nonprompt':'prompt',rz?'x–z · μm':'x–y · μm');
    seg(pv,[hi,pv[1]],line);ring(pv,5,white,1.8);txt('PV',lo,184,white);
    if(s.source){seg(pv,at(pv,a,rise(0)),ion,2.5,[5,3]);dot(at(pv,a,rise(0)),ion,4);txt('b 하드론',lo,51,ion)}
    if(stage>=1){
      vector(a,v,amber,rise(1),2.5);dot(at(a,v,rise(1)),amber,4.5);
      txt(s.kind?'D⁰':'J/ψ',v[0]+3,v[1]-18,amber,'left',true);
    }
    if(stage>=2){
      for(const j of [-1,1])vector(v,[v[0]+390*k,v[1]+j*(rz?125:195)*k],cyan,rise(2));
      if(!rz){
        const foot=[pv[0],v[1]];seg(foot,v,muted,1,[4,3]);
        if(s.kind)seg(pv,foot,green,3);else seg(pv,[v[0],pv[1]],green,3);
      }
    }
    seg([lo,221],[lo+250*k,221],muted,2);txt('250 μm',lo+250*k+5,221);
    footer(['x '+f(s.sv[0],0),white],[(rz?'z ':'y ')+f(s.sv[rz?2:1],0)+' μm',amber]);
  }
  function kinfit(){
    const a=rise(1),b=rise(2),z=mix(s.zFree,s.zFit,b),m=mix(mix(s.mass,s.mFree,a),s.mFit,b);
    const p=Math.sqrt(m*m-4*.105658**2);
    if(plane==='calc'){
      header('두 뮤온 질량','GeV');
      const x=n=>mid+(n-3.1)*(w-64)/.72;
      const tx=x(s.target);seg([tx,35],[tx,219],ion,1.5,[4,4]);
      for(const [i,name,value,col] of [[0,'측정',s.mass,muted],[1,'공통점',s.mFree,cyan],[2,s.constraint?'질량 고정':'추가 제약 없음',s.mFit,green]]){
        if(stage<i)continue;
        const y=75+60*i,v=mix([s.mass,s.mass,s.mFree][i],value,rise(i));
        txt(name,lo,y-20,col);right(f(v,4),hi,y-20,col,true);seg([lo,y],[hi,y]);
        const error=i===0?s.sm:i===1||!s.constraint?Math.sqrt(s.vm):0;
        band(x(v),y,Math.abs(x(v+error)-x(v)),col);
      }
      if(stage===3)seg([lo,228],[mix(lo,hi,t),228],green,2);
      footer(['M '+f(m,4),green],['p '+f(p,3)+' GeV',white]);return;
    }
    const rz=plane==='rz',k=Math.min((w-60)/234,94/Math.max(120,Math.abs(z)+55,Math.abs(s.z1)+s.sigma)),u=rz?z:0;
    const pos=(x,v)=>[mid+x*k,cy-v*k];
    header(rz?'x–z · 공통점':'x–y · 공통점','μm');
    seg([lo,cy],[hi,cy]);seg([mid,37],[mid,231],muted,1,[3,3]);
    const slope=Math.tan(Math.PI/6)/Math.SQRT2;
    for(const j of [1,-1]){
      const v=rz?(j>0?s.z1:s.z2):j*10,err=rz&&j>0?s.sigma:20,col=j>0?cyan:amber;
      const offset=mix(v,u,a),start=pos(0,offset),len=90*p/3.1;
      seg(pos(-70,v-70*j*slope),pos(99,v+99*j*slope),muted,1,[3,4]);
      const x=-j*24;seg(pos(x,v-err),pos(x,v+err),col,2);
      seg(pos(x,v),pos(0,v),col,1,[3,3]);ring(pos(0,v),4,col,1.4);
      vector(start,pos(len,offset+j*len*slope),col,rise(0),2.4);
    }
    if(stage>=1){
      const size=rz?mix(s.szFree,s.sz,b):Math.sqrt(200);
      ring(pos(0,u),5,green,2);seg(pos(0,u-size),pos(0,u+size),green,3);
      if(stage===3)vector(pos(0,u),pos(108,u),green,t);
    }
    footer([rz?'Δz '+s.gap:'Δy 20',white],[stage?(rz?'z '+f(u,1):'y 0')+' μm':'적합 전',green]);
  }
  const draw={dca,prompt,kinfit,record:tracker,parameters:tracker,impact,covariance,quality,efficiency,secondary,mass};
  draw[id]();
}

function drawTrackEvent(c,w,id,s,stage,t){
  const {cyan,amber,white,muted,ion,measurement:green}=ink;
  const {text,phase,ring,cross,seg,vector}=motionKit(c,stage,t);
  const pixel=id==='covariance';
  const {origin,scale,project,ray,mark}=cmsEventView(c,w,{
    radius:pixel?.18:1.2,selected:pixel?['pixel']:['pixel','strip']
  });
  function labels(title,value,color=cyan){
    text(title,w/2,13,white,'center',true);
    text(value,w/2,270,color,'center',true);
  }
  // The local views use μm (secondary: mm). Keep even subpixel offsets in metres here.
  function start([x,y,z=0],dir=0,unit=1e-6){
    x*=unit;y*=unit;z*=unit;
    return {x,y,z,r:Math.hypot(x,y),phi:Math.atan2(y,x),dir,s:0};
  }
  if(id==='impact'||id==='dca'){
    const impact=id==='impact',phi=impact?Math.atan2(s.uy,s.ux):0;
    const point=start(impact?s.v:[0,s.d,s.z],phi);
    const track={pt:2,q:1,phi,eta:impact?.6:Math.asinh(s.slope),origin:point};
    ray(track,cyan,phase(0));
    if(stage===1)ray(track,amber,1-t,{hits:false});
    if(impact){
      mark(project(start(s.b)),white,5,false);
      mark(project(stage?start(s.foot):point),stage?amber:ion,2);
      const ref=['PV','빔 스폿','원점'][s.ref];
      labels(`딸입자 궤적 예시 · 기준 ${ref}`,[`횡비행 거리 ${s.flight} μm`,
        `dₓᵧ ${s.d.toFixed(1)} μm`,`dₓᵧ / σ ${s.pull.toFixed(2)}`][stage],amber);
    }else{
      if(stage)mark(project(point),amber,5,false);
      if(stage>=2)mark(project(start([s.u,s.d,s.z3])),green,2);
      labels(`최근접점 예시 · η ${track.eta.toFixed(1)}`,[`dₓᵧ ${s.d} · dz ${s.z} μm`,
        `횡방향 DCA ${Math.abs(s.d)} μm`,`3D DCA ${s.dca.toFixed(1)} μm`,
        `${Math.abs(s.d)} ≤ ${s.dca.toFixed(1)} ≤ ${s.at2.toFixed(1)} μm`][stage],stage<2?amber:green);
    }
  }else if(id==='covariance'){
    const end=project({x:s.L/1000,y:0});
    seg(origin,project({x:s.L*phase(0)/1000,y:0}),muted,1.6,[4,3]);
    if(stage)vector(origin,end,cyan,phase(1));
    if(stage===2)mark(end,amber,4*t,false);
    labels(`픽셀 · 직선 전파 예시 · L ${s.L} mm`,[
      `ρ ${s.rho.toFixed(2)} · σ(φ) ${s.sp.toFixed(2)} mrad`,
      `σ(y) ${s.sigma.toFixed(1)} μm`,
      `σ ${s.sigma.toFixed(1)} · ρ=0일 때 ${s.independent.toFixed(1)} μm`][stage]);
  }else if(id==='quality'){
    const n=s.residuals.length;
    // Use the same layer clock as the residual panel, even across wide gaps.
    const input={q:1,pt:2,phi:.72};
    const tr=ray(input,white,0);
    const layer=phase(0)*(n-1),j=Math.floor(layer);
    const distance=mix(tr.hits[j].s,tr.hits[Math.min(j+1,n-1)].s,layer-j);
    ray(input,white,distance/tr.path.at(-1).s,{hits:false});
    s.residuals.forEach((z,i)=>{
      if(i>layer)return;
      const hit=tr.hits[i];
      const missing=z===null,outlier=i<phase(1)*n&&Math.abs(z)>3;
      const color=missing||outlier?amber:i<4?ion:green;
      ring(origin,hit.r*scale,color,1.5,missing?[3,3]:[]);
      if(missing)cross(project(hit),amber,3);
      else mark(project(hit),color,1.7);
    });
    labels('층별 측정 예시 · 점선은 누락',[`유효 ${s.n}층 · 누락 ${s.missing.length}층`,
      `χ²/ndof ${s.chi.toFixed(1)} · 주황 실선 |r| > 3σ`,
      `${s.workingPoints[s.level]??'모두 탈락'} · |dₓᵧ| ${s.d} μm`][stage]);
  }else if(id==='efficiency'){
    // Angles are illustrative. Membership and duplicate flags come from the sample.
    const track=i=>({pt:2,q:i%2?-1:1,phi:tau*i/s.truth});
    for(let i=0;i<s.truth;i++){
      const ref=ray(track(i),muted,1,{dash:[3,4],hits:false,width:1.4});
      const seen=s.seen.has(i)&&i<phase(1)*s.truth;
      mark(project(ref.path.at(-1)),seen?green:muted,3.5,seen);
    }
    for(const row of s.rows){
      if(!row.selected)continue;
      const fake=row.truth<0,tagged=row.i<phase(2)*s.rows.length;
      const input=track(fake?row.i+.5:row.truth);
      if(row.duplicate)input.phi+=.07;
      const color=tagged&&fake?amber:tagged&&row.duplicate?ion:cyan;
      const progress=clamp(phase(0)*s.rows.length-row.i,0,1);
      const tr=ray(input,color,progress,{hits:false,dash:row.duplicate?[4,3]:[]});
      if(tagged&&fake)cross(project(tr.path.at(-1)),amber,4);
    }
    labels(`매칭 예시 · 참입자 ${s.truth}개 중 연결 ${s.matched}개`,
      `선택 ${s.count}개 · 가짜 ${s.fake}개 · 중복 ${s.dup}개`);
  }else if(id==='secondary'){
    for(const q of [1,-1]){
      const phi=s.alpha+q*25*Math.PI/180;
      const vertex=start([s.length,0,-q*s.dz/2],phi,.001);
      ray({pt:2,q,phi,origin:vertex},q>0?cyan:ion,phase(0));
    }
    const sv=project({x:s.length/1000,y:0});
    if(stage===2)vector(sv,[sv[0]+72*s.cos,sv[1]-72*Math.sin(s.alpha)],green,t);
    mark(sv,amber,3);
    labels('이차 꼭짓점 예시 · π⁺π⁻',[`횡거리 ${s.length} mm`,
      `|Δz| ${s.dz.toFixed(2)} mm · ${s.zPull.toFixed(1)}σ`,
      `Lₓᵧ ${s.projection.toFixed(2)} mm · cos α ${s.cos.toFixed(3)}`][stage]);
  }else if(id==='mass'){
    for(const q of [1,-1]){
      const track={pt:q>0?s.pt1:s.pt2,q,phi:q*s.a},color=q>0?cyan:ion;
      // A soft track may turn back before the tracker edge. Show only its outward arc.
      const {path,k}=ray(track,color,0);
      const outward=Math.min(1,Math.PI/(Math.abs(k)*path.at(-1).s));
      ray(track,color,phase(0)*outward,{hits:outward===1});
    }
    labels(`${s.pairs[s.hypothesis]} 예시 · Δφ ${Math.round(s.a*360/Math.PI)}°`,[
      `|Σp| ${s.p.toFixed(3)}`,`ΣE ${(s.e1+s.e2).toFixed(3)}`,`M ${s.m.toFixed(4)}`][stage]+' GeV');
  }else if(id==='prompt'){
    // Example transverse decays: split 8 GeV along x with opposite y components.
    const py=s.kind?.859:1.545;
    for(const q of [1,-1]){
      const phi=q*Math.atan2(py,4),color=q>0?cyan:ion;
      const track={pt:Math.hypot(4,py),q,phi,origin:start(s.sv,phi)};
      if(phase(2)<1)ray(track,color,phase(0),{hits:false,dash:[3,4],alpha:.5});
      if(stage>=2)ray(track,color,phase(2));
    }
    mark(project(start(stage?s.sv:s.origin)),stage?amber:ion,3);
    labels(`${s.source?'nonprompt':'prompt'} · ${s.kind?'D⁰ → Kπ':'J/ψ → μ⁺μ⁻'} 예시`,[
      s.source?`b 하드론 횡비행 ${s.flight} μm`:'PV에서 생성',`붕괴점 x ${s.sv[0].toFixed(1)} μm`,
      `${s.unit} ${s.value.toFixed(1)} μm`,`${s.unit} ${s.value.toFixed(1)} μm · σ ${s.sigma} μm`][stage]);
  }else if(id==='kinfit'){
    const a=phase(1),b=phase(2),p=mix(mix(s.p0,s.pf,a),s.p,b),z=mix(s.zFree,s.zFit,b);
    // ±30° in space, with the deflection shared equally between y and z.
    const slope=Math.tan(Math.PI/6)/Math.SQRT2,angle=Math.atan(slope);
    const eta=Math.asinh(slope*Math.cos(angle)),pt=p/Math.cosh(eta);
    for(const q of [1,-1]){
      const phi=q*angle,point=start([0,q*10*(1-a),mix(q>0?s.z1:s.z2,z,a)],phi);
      ray({pt,q,phi,eta:q*eta,origin:point},q>0?cyan:amber,phase(0),{hits:false});
    }
    if(stage)mark(origin,green,3);
    labels('두 뮤온 궤적 예시 · '+['측정','공통점',s.constraint?'질량 고정':'추가 제약 없음','적합 결과'][stage],
      [`Δz ${s.gap} μm`,`공통 z ${z.toFixed(1)} μm`,`M ${s.mFit.toFixed(4)} GeV`,
        `각 뮤온 |p| ${p.toFixed(3)} GeV`][stage]);
  }
}
