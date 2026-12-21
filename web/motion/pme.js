// The shared player supplies the selected stage and its reveal fraction. All
// trajectories, associations, measurements and decisions come from pmeLabs.
function drawPme(canvas,id,s,stage,t,plane='calc'){
  const w=Math.max(248,canvas.getBoundingClientRect().width),h=284;
  const c=drawing(canvas,w,h)?.context;
  if(!c)return;
  const {cyan:C,amber:A,ion:I,measurement:G,white:W,muted:M,line:L,rail:R,surface:S,active:B}=ink;
  const mid=w/2, f=(n,d=2)=>n.toFixed(d), reveal=i=>stage<i?0:stage===i?t:1;
  const txt=(v,x,y,col=M,align='center',bold=false,size=12)=>label(c,String(v),x,y,{color:col,align,bold,size});
  const left=(v,x,y,col,b)=>txt(v,x,y,col,'left',b), right=(v,x,y,col,b)=>txt(v,x,y,col,'right',b);
  const line=(points,col=L,d=1,dash=[])=>{c.setLineDash(dash);traced(c,points,col,d);c.setLineDash([]);};
  const seg=(a,b,...style)=>line([a,b],...style);
  const dot=(p,col,d=3)=>disc(c,...p,d,col);
  const ring=([x,y],r,col,d=1)=>{c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=col;c.lineWidth=d;c.stroke();};
  const bar=(x,y,width,height,col)=>{c.fillStyle=col;c.fillRect(x,y,width,height);};
  const cross=([x,y],col,d=4)=>{seg([x-d,y-d],[x+d,y+d],col,2);seg([x+d,y-d],[x-d,y+d],col,2);};
  const part=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u));
  function vector(a,b,color,u,d=2){
    if(!u||Math.hypot(b[0]-a[0],b[1]-a[1])<.01)return;
    const tip=part(a,b,u);seg(a,tip,color,d);arrow(c,...tip,Math.atan2(b[1]-a[1],b[0]-a[0]),color,6);
  }
  function whisker(x,y,r,col){
    seg([x-r,y],[x+r,y],col,1.8);
    for(const dx of [-r,r])seg([x+dx,y-5],[x+dx,y+5],col,1.5);
  }
  function footer(a,b,u,v,col=G){
    seg([8,220],[w-8,220],R);
    left(a,10,238,C,true);right(b,w-10,238,A,true);
    left(u,10,264,W,true);right(v,w-10,264,col,true);
  }
  const good=b=>b?'통과':'실패';
  // Small detectors use a barrel sector, not a rescaled bending radius. The
  // companion chart magnifies residuals that would be subpixel at detector scale.
  const x0=10,x1=w-10,cx=mid,span=x1-x0;
  function detector(){
    const {barrel,disks,calo,coil,mb,steel}=cmsGeometry;
    const mu=id==='muon-match',brems=id==='electron-brem',rz=plane==='rz';
    const width=w,extent=mu?7.65:brems?1.59:2.32;
    const k=Math.min((width-20)/extent,159/extent),ox=width/2-k*extent/2,oy=195;
    const xy=(x,y)=>[ox+x*k,oy-y*k];
    const project=p=>xy(rz?p.z:p.x,rz?p.r:p.y);
    const layer=(r,z,col,d=1,flat=false)=>{
      if(r>extent)return;
      if(rz)seg(xy(0,r),xy(Math.min(z,extent),r),col,d);
      else if(flat)seg(xy(r,0),xy(r,r*Math.tan(Math.PI/12)),col,d);
      else {c.beginPath();c.arc(ox,oy,r*k,-Math.PI/2,0);c.lineWidth=d;c.strokeStyle=col;c.stroke();}
    };
    txt((rz?'R–z':'R–φ')+'  ·  3.8 T',width/2,14,W,'center',true);
    for(const [r,z] of barrel)layer(r,z,R);
    if(rz)for(const [z,a,b] of disks)if(z<=extent)seg(xy(z,a),xy(z,b),R);
    for(const [key,col] of [['EB',G],['HB',A]]){
      const [[,r],[z]]=calo[key];layer(r,z,col,1.6);
      if(!mu&&r<extent){
        const [x,y]=rz?xy(Math.min(z,extent)*.98,r):xy(.26*r,.965*r);
        txt(key,x,y-8,col,rz?'right':'center',true,11);
      }
    }
    if(mu){
      layer((coil[0]+coil[1])/2,coil[2],L,(coil[1]-coil[0])*k);
      for(const [a,b] of steel)layer((a+b)/2,6.6,R,(b-a)*k,true);
      for(const r of mb)layer(r,6.6,I,1.3,true);
      if(!rz)left('MB1–4',ox+4,52,I,true);
    }
    function sweep(path,col,u,d=2,dash=[]){
      if(!u||!path.length)return;
      const at=u*(path.length-1),last=Math.floor(at);
      const pts=path.slice(0,last+1).map(project);
      if(last+1<path.length)pts.push(part(pts.at(-1),project(path[last+1]),at-last));
      line(pts,col,d,dash);dot(pts.at(-1),col,3);
    }
    const {ray}=s;
    const path=mu?ray.path.filter(a=>a.s<=ray.chambers[0].s):ray.path;
    sweep(path,C,reveal(0));
    for(const p of ray.hits)if(p.s<=path.at(-1).s*reveal(0))dot(project(p),C,1.9);
    if(mu){
      const segs=s.segments.toReversed();
      for(const p of segs){
        const [x,y]=project(p),d=1+3*reveal(1);
        seg([x-d,y-d],[x+d,y+d],A,2);
      }
      if(segs.length>1)sweep(segs,A,reveal(1));
      if(s.global&&stage===3)sweep(ray.path.filter(a=>a.s<=segs[0].s),G,t,2.4,[4,3]);
    }else if(brems){
      ring(project(s.origin),4,I,1.5);
      sweep(s.electron.path,C,reveal(1));sweep(s.gamma.path,A,reveal(1),2,[3,3]);
    }else{
      for(const [p,col,val] of [[ray.ecal,G,s.ecal],[ray.hcal,A,s.hcal]]){
        const a=p===ray.ecal?s.e:s.h;
        const pos=a?{x:p.r*Math.cos(a.phi),y:p.r*Math.sin(a.phi),z:p.r*Math.sinh(a.eta),r:p.r}:p;
        ring(project(pos),val?Math.sqrt(val)*1.4:5,col,2);
      }
    }
    dot([ox,oy],W);left('0',ox-3,208);right(f(extent,2)+' m',ox+k*extent,208);
  }
  if(plane!=='calc'){
    detector();
    const ray=s.ray;
    const label=id==='muon-match'?'뮤온':id==='electron-brem'?'전자':'하전 강입자';
    footer(label,'η '+f(ray.eta),'pT '+f(ray.pt,1)+' GeV',s.electron?'복사 전':'히트 '+ray.hits.length);
    return;
  }
  function block(){
    const X=eta=>cx+(eta-.45)*span/.28,Y=phi=>93-(phi-.35)*343;
    txt('η–φ  ·  ○ 예측   ● 측정',cx,14,W,'center',true);
    for(const eta of [.35,.45,.55]){seg([X(eta),32],[X(eta),148],R);txt(f(eta),X(eta),159);}
    for(const phi of [.2,.35,.5])seg([x0+4,Y(phi)],[x1-4,Y(phi)],R);
    left('φ ↑',x0,30);right('η →',x1,181);
    const pts=[s.te,s.th,s.e,s.h].map(p=>[X(p.eta),Y(p.phi)]);
    const [te,th,e,h]=pts;
    for(const [j,a,b] of [[0,te,e],[1,th,h],[2,e,h]]){
      const l=s.links[j],u=clamp(reveal(1)*3-j,0,1);
      if(u)seg(a,part(a,b,u),l.on?G:L,l.on?2.5:1,l.on?[]:[3,3]);
    }
    ring(te,7,C,1.6);ring(th,7,C,1.6);dot(e,G,4);dot(h,A,4);
    // A second, topological view avoids implying that a short drawn line is a link.
    const nodes=[[cx-65,195],[cx,183],[cx+65,195]];
    if(stage>=1){
      for(const [j,l] of s.links.entries()){
        const a=nodes[l.a],b=nodes[l.b],u=clamp(3*reveal(1)-j,0,1);
        if(!u)continue;
        const col=l.on?G:L;
        seg(a,part(a,b,u),col,l.on?2:1,l.on?[]:[3,3]);
      }
      for(const [i,p] of nodes.entries()){
        const color=[C,G,A][stage===2?s.groups[i]:i];
        dot(p,S,11);ring(p,10,color,1.5);
        if(stage===2)dot(p,color,10*t);
        txt('TEH'[i],...p,stage===2&&t>.75?S:W,'center',true);
      }
    }
    const [teLink,thLink,eh]=s.links;
    footer(`T–E ${f(teLink.d,3)}`,`T–H ${f(thLink.d,3)}`,`E–H ${f(eh.d,3)}`,`블록 ${s.blocks}개`);
  }
  function balance(){
    const scale=(span-20)/Math.max(50,s.energy+s.sigma+1),x=v=>x0+9+v*scale;
    txt('같은 축에서 비교 · GeV',cx,14,W,'center',true);
    for(const n of [0,10,20,30,40,50]){seg([x(n),42],[x(n),187],R);txt(n,x(n),201);}
    const E=s.ecal+mix(s.raw,s.hcal,reveal(1));
    for(const [y,title,v,col] of [[65,'트랙',s.p,C],[115,'ECAL + HCAL',E,A],[165,'배정',s.charged,G]]){
      left(title,x0+6,y-17,col,true);
      const u=y===165?reveal(3):1;
      bar(x(0),y-4,scale*v*u,8,col);
      if(y===115)bar(x(0),y-4,scale*s.ecal,8,I);
      if(y===165&&s.split)bar(x(s.charged*u),y-4,scale*s.neutral*u,8,A);
      if(y!==165)whisker(x(v),y,scale*(y===65?1:s.sigma)*reveal(2),W);
    }
    seg([x(s.p),65],[x(s.p),177],C,1,[3,4]);
    footer(`p ${s.p} GeV`,`E ${f(s.energy,1)} GeV`,`S = ${f(s.pull)}`,s.verdict,s.low?A:G);
  }
  function candidate(){
    // Include the most negative endpoint even for antiparallel candidates.
    const k=Math.min((w-38)/25,142/8),x=mid-k*5.5,y=183;
    const a=[x,y],b=[x+k*s.p,y],sum=[x+k*s.px,y-k*s.py];
    left('pᵧ ↑',10,15);right('GeV',w-10,15);
    for(let i=-7;i<=18;i+=1){const xx=x+i*k;if(xx>=8&&xx<=w-8)seg([xx,32],[xx,191],R);}
    for(let i=0;i<=8;i++)seg([8,y-i*k],[w-8,y-i*k],R);
    seg([8,y],[w-8,y],L);seg([x,35],[x,191],L);
    for(const n of [0,5,10])txt(n,x+n*k,201);
    right('pₓ →',w-8,201);
    vector(a,b,C,reveal(0),3);vector(b,sum,A,reveal(1),3);
    if(stage===2){
      const dy=s.py<.01?-10:0;
      vector([x,y+dy],[sum[0],sum[1]+dy],G,t,2);ring([sum[0],sum[1]+dy],5,G,2);
    }
    dot(a,W);txt(`φ = ${s.angle}°`,mid,15,W,'center',true);
    footer(`h⁺ ${f(s.charged,3)}`,`h⁰ ${f(s.energy,1)} GeV`,`ΣE ${f(s.total,3)}`,`pT ${f(s.pt)} GeV`);
  }
  function match(){
    const k=(span-20)/72,x=d=>cx+d*k;
    txt('MB1 · 국소 위치 차이 (mm)',cx,15,W,'center',true);
    for(const n of [-30,-15,0,15,30]){seg([x(n),39],[x(n),159],R);txt(n,x(n),171);}
    const sig=k*s.error*reveal(2);
    bar(cx-3*sig,44,6*sig,98,B);
    left('inner →',x0+4,54,C,true);right('← 선분',x1-4,139,A,true);
    dot([cx,74],C,4);whisker(cx,74,sig,C);
    const u=reveal(1),end=x(s.dx);
    if(u){dot([end,116],A,4*u);seg([end,116],[end,116-42*u],A,1.3,[3,3]);}
    vector([cx,94],[end,94],W,reveal(2));
    if(stage===3)for(const [j,[name,on]] of [['tracker',s.tracker],['standalone',s.standalone],['global',s.global]].entries()){
      const xx=x0+span*(j+.5)/3;
      txt(name,xx,195,on?G:M,'center',on,11);bar(xx-27,206,54*t,2,on?G:L);
    }
    footer(`Δx ${s.dx} mm`,`σ ${f(s.error)} mm`,`pull ${f(s.pull)}`,`선분 ${s.segments.length}개`);
  }
  function momentum(){
    const x=n=>94+(w-113)*(n+30)/17;
    txt('q/pT   (TeV⁻¹)',mid,15,W,'center',true);
    for(const n of [-30,-25,-20,-15]){seg([x(n),34],[x(n),180],R);txt(n,x(n),201);}
    for(const [j,m] of s.fits.entries()){
      const y=57+49*j,col=[C,A,I][j];
      left(m.name,7,y,col,true);
      const u=clamp(3*reveal(0)-j,0,1);
      if(u)dot([x(m.k),y],col,4*u);
      whisker(x(m.k),y,x(m.k+m.dk*reveal(1))-x(m.k),col);
      if(stage===2&&j===s.selected)ring([x(m.k),y],13*t,G,2);
      txt(f(m.k),x(m.k),y+16,col);
    }
    footer('inner  2%',`global  ${s.fits[2].u}%`,`χ²/ndof ${f(s.chi,1)}`,`${s.best.name} ${s.best.p} GeV`);
  }
  function isolation(){
    const y=111,k=184;
    left('Δφ ↑',9,14);right('Δη →',w-9,205);
    seg([10,y],[w-10,y],R);seg([mid,26],[mid,199],R);
    ring([mid,y],.4*k*reveal(1),L,1.5);
    ring([mid,y],5+2*s.pull,s.id?C:A,2);dot([mid,y],C,4*reveal(0));
    txt('μ',mid-20,y,C,'center',true);
    txt('ΔR < 0.4',mid,16,W,'center',true);
    for(const n of s.neighbours){
      if(!n.p)continue;
      const col=!n.inside?M:n.type==='PV'?C:n.type==='PU'?I:A;
      const p=[mid+n.x*k,y-n.y*k];
      const size=1+2*Math.sqrt(n.p);
      if(n.type==='PU')ring(p,size,col,1.8);else dot(p,col,size);
      txt(n.type,p[0],p[1]+(n.y>0?-15:15),col,'center',false,11);
    }
    const a=mid-82,b=mid+82;
    bar(a,201,b-a,5,R);
    const num=s.charged+Math.max(0,s.neutral-s.sub*reveal(2));
    bar(a,201,(b-a)*num/24,5,s.isolated?G:A);
    const limit=a+(b-a)*s.cut*40/24;
    seg([limit,196],[limit,211],W,1+2*reveal(3));
    footer(`PV ${s.charged} GeV`,`중성 ${f(s.neutral,1)} GeV`,`ID ${good(s.id)}`,`격리 ${f(s.iso,3)} · ${good(s.isolated)}`,s.isolated?G:A);
  }
  function probe(){
    const x=m=>17+(m-80)*(w-34)/20;
    const levels=[0,0];
    txt('태그와 프로브 · mμμ (GeV)',mid,14,W,'center',true);
    for(const n of [80,85,90,95,100]){seg([x(n),34],[x(n),171],R);txt(n,x(n),186);}
    for(const [j,p] of s.rows.entries()){
      const u=clamp(reveal(0)*12-j,0,1);if(!u)continue;
      const base=[x(p.mass),153-9*j];
      const chosen=part(base,[x(p.mass),p.eligible?87+13*(j%3):164],reveal(1));
      const y=p.eligible?(p.ok?57:126):164;
      const col=!p.eligible&&stage>=1?L:stage<2?C:p.ok?G:A;
      const end=part(chosen,[x(p.mass),y+(p.mass===91&&j===6?13:0)],reveal(2));
      if(p.eligible)levels[Number(p.ok)]++;
      if(p.bg)cross(end,M,4*u);else dot(end,col,5*u);
    }
    if(stage>=2){left('통과 '+levels[1],10,37,G,true);left('실패 '+levels[0],10,107,A,true);}
    bar(18,203,w-36,5,R);bar(18,203,(w-36)*s.eff*reveal(3),5,G);
    footer(`분모 후보 ${s.count}쌍`,'× 배경',`신호 ${s.yes} / ${s.all}`,`효율 ${f(s.eff*100,1)}%`);
  }
  function tangentPlot(){
    const limit=Math.max(5,Math.ceil(s.bend.at(-1)[1]/5)*5);
    const length=Math.max(s.flight,s.bend.at(-1)[0]);
    const pos=([a,b])=>[x0+12+a*(span-24)/length,168-b*116/limit];
    txt('복사점의 접선에서 잰 거리',cx,14,W,'center',true);
    for(const value of [0,limit/2,limit]){
      const p=pos([0,value]);seg(p,pos([length,value]),R);
      left(f(value,1)+' mm',p[0],p[1]-10,M);
    }
    const u=reveal(1),pts=s.bend.slice(0,1+Math.floor((s.bend.length-1)*u)).map(pos);
    line(pts,C,2.2);dot(pts.at(-1),C,4);
    const photon=pos([u*s.flight,0]);seg(pos([0,0]),photon,A,2,[4,3]);dot(photon,A,3.5);
    if(stage===2){
      const [x,y]=pts.at(-1),y0=photon[1];
      vector([x,y0],[x,y],G,t,1.5);
      right(f(s.bend.at(-1)[1],1)+' mm',x-8,y-13,G,true);
    }
    left('복사점',x0+10,190);right('ECAL',x1-8,190);
    txt('가로: 접선 방향  '+f(length,0)+' mm',cx,208,W);
  }
  function brems(){
    if(stage<=2)tangentPlot();
    else{
      const k=(span-26)/124,x=n=>x0+12+(n+12)*k;
      txt('ECAL · 전자에서 잰 간격',cx,15,W,'center',true);
      const bound=stage===4?mix(10,s.window,t):10;
      bar(x(-10),41,x(bound)-x(-10),114,B);
      for(const n of [0,25,50,75,100]){seg([x(n),42],[x(n),157],R);txt(n,x(n),171);}
      for(const [gap,e,col] of [[0,s.core,C],[s.gap,s.photon,A]]){
        const u=reveal(3);
        const pts=Array.from({length:145},(_,j)=>{
          const v=-12+124*j/144;
          return [x(v),155-2.85*e*u*Math.exp(-.5*((v-gap)/3.6)**2)];
        });
        line(pts,col,2);
      }
      if(stage>=3){
        const u=reveal(3);
        seg([x(0),33],[x(s.gap*u),33],W,1.5);
        dot([x(0),33],C);dot([x(s.gap*u),33],A);
      }
      seg([x(bound),41],[x(bound),156],G,2,[4,3]);
      txt(`Δφ ${f(s.gap,1)} mrad`,cx,201,W,'center',true);
    }
    footer(`e⁻ ${s.core} GeV`,`γ ${s.photon} GeV`,`단일 ${s.single} GeV`,`SC ${s.sc} GeV`,s.recovered?G:A);
  }
  function gsf(){
    const x=p=>15+(p-10)*(w-30)/47;
    txt('손실 뒤 운동량 · GeV',mid,15,W,'center',true);
    for(const p of [10,20,30,40,50]){seg([x(p),36],[x(p),177],R);txt(p,x(p),195);}
    seg([x(10),175],[x(57),175],L);
    const total=Array(161).fill(0);
    for(const [j,m] of s.modes.entries()){
      const weight=mix(m.weight,m.post,reveal(2)),color=j?A:C;
      const pts=total.map((_,i)=>{
        const p=10+i*47/160;
        const v=weight*121*Math.exp(-.5*((p-m.p)/s.sigma)**2);
        total[i]+=v;return [x(p),175-v*reveal(0)];
      });
      line(pts,color,2);
    }
    line(total.map((v,i)=>[x(10+i*47/160),175-v*reveal(0)]),M,1,[3,3]);
    if(stage>=1){
      seg([x(s.outer),175],[x(s.outer),175-132*reveal(1)],W,1.5);
      whisker(x(s.outer),44,(x(s.outer+s.sigma)-x(s.outer))*reveal(1),W);
    }
    footer(`38 · ${f(100*(1-s.large),1)}%`,`28 · ${f(100*s.large,1)}%`,`측정 ${s.outer} GeV`,`평균 ${f(s.mean)} GeV`);
  }
  function electronId(){
    const k=(w-44)/100,x=n=>mid+n*k;
    txt('ECAL 국소 Δφ · mrad',mid,15,W,'center',true);
    bar(x(-20),40,k*40,89,B);
    for(const n of [-40,-20,0,20,40]){seg([x(n),39],[x(n),135],R);txt(n,x(n),146);}
    const xx=x(s.dphi);
    for(let j=-3;j<=3;j++){
      const size=s.energy*1.35*Math.exp(-.5*(j/1.3)**2);
      bar(xx+(j-.45)*2.5*k,128-size,k*2.2,size,A);
    }
    bar(xx-9,64-4*s.had*reveal(1),18,4*s.had*reveal(1),I);
    seg([mid,129],[mid,38],C,1.6,[3,3]);vector([mid,70],[xx,70],W,reveal(0));
    // The length is the corrected isolation numerator; the tick is 6 GeV.
    const length=w*.36;
    bar(12,161,length,5,R);bar(12,161,length*s.near/14*reveal(2),5,s.isolated?G:A);
    const mark=12+length*6/14;seg([mark,157],[mark,170],W,1.5);
    if(stage===3){
      const start=w*.55,end=w-14;
      seg([start,165],[mix(start,end,t),165],C,1.5);
      if(s.conversion===2)seg([start+length*.22,165],[mix(start+length*.22,end,t),152],A,1.5);
      for(let i=0;i<5;i++){
        const p=[mix(start,end,i/4),165];
        if(i===0&&s.conversion)cross(p,A,4);else dot(p,C,3);
      }
    }
    const names=['위치','에너지','격리','전환 배제'];
    for(const [j,ok] of [s.match,s.shape,s.isolated,s.veto].entries()){
      const center=(j+.5)*w/4,u=reveal(j),col=u?(ok?G:A):M;
      txt(names[j],center,184,col,'center',true);txt(good(ok),center,207,col);
      bar(center-22,195,44*u,2,col);
    }
    footer(`E/p ${f(s.ep,3)}`,`H/E ${f(s.hoe,3)}`,`격리 ${f(s.iso,3)}`,`전체 ${good(s.accepted)}`,s.accepted?G:A);
  }
  const draw={'pf-block':block,'pf-balance':balance,'pf-candidate':candidate,
    'muon-match':match,'muon-momentum':momentum,'muon-isolation':isolation,'muon-probe':probe,
    'electron-brem':brems,'electron-gsf':gsf,'electron-id':electronId};
  draw[id]();
}
