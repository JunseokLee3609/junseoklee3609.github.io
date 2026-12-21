// The lab canvas has two isotropic cameras. Both use metres; pixel sizes are only
// used for annotations and to make thin sensors / point measurements legible.
const cmsDisplay = (()=>{
  const g=cmsGeometry, {cos,sin,abs,PI}=Math;
  const polar=(r,a)=>[r*cos(a),r*sin(a)];
  function line(c,points,color,width,dash=[]){
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  function shape(c,points,fill,outline,width){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=fill;c.fill();
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke();}
  }
  function dot(c,[x,y],radius,color){
    c.beginPath();c.arc(x,y,radius,0,tau);c.fillStyle=color;c.fill();
  }
  function ring(c,r,color,width){
    c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function transverse(c,px){
    const {steel,outer,muon,cyan,amber,measurement,field,line:edge}=ink;
    function annulus(r,R,color,alpha,divisions=0){
      ring(c,(r+R)/2,color+alpha,R-r);
      for(const a of [r,R])ring(c,a,color+'ad',.8*px);
      for(let i=0;i<divisions;i++){
        const a=i*tau/divisions;
        line(c,[polar(r,a),polar(R,a)],color+(i%4?'68':'aa'),.52*px);
      }
    }
    // A wheel consists of twelve flat sectors, not concentric circular shells.
    function blocks(r,R,color,alpha,gap,offset=0){
      const span=Math.tan(g.sector/2);
      for(let i=0;i<12;i++){
        c.save();c.rotate(i*g.sector+offset);
        const a=r*span-gap,b=R*span-gap;
        shape(c,[[r,-a],[R,-b],[R,b],[r,a]],color+alpha,color+'bd',.72*px);
        c.restore();
      }
    }
    for(const [r,R] of g.steel)blocks(r,R,steel,'70',.018);
    blocks(3.868,4.048,steel,'76',.025,PI/36);
    for(const [i,r] of g.mb.entries()){
      blocks(r-.12,r+.12,muon,'62',.108);
      blocks(r+.13,r+.158,muon,'75',.108);
      if(i<2)blocks(r-.158,r-.13,muon,'75',.108);
      if(px<.02)blocks(r-.024,r+.024,muon,'35',.115);
    }
    annulus(g.coil[0],g.coil[1],field,'26');
    for(const r of [3.19,3.26,3.33,3.40])ring(c,r,field+'98',Math.max(.028,.7*px));
    annulus(1.77,2.95,amber,'32',72);
    for(let i=1;i<17;i++)ring(c,1.77+1.18*i/17,amber+'52',.5*px);
    annulus(1.29,1.52,measurement,'59',px<.013?360:36);
    for(const [i,[r]] of g.barrel.entries()){
      const color=i<4?cyan:outer;
      // The sensors and hit intersections share one nominal cylinder per layer.
      ring(c,r,color+'b4',px>.012?.8*px:1.14*px);
    }
    ring(c,.023,edge,px);
  }
  function longitudinal(c,px){
    const {steel,outer,muon,cyan,amber,measurement,field}=ink;
    function box(z,Z,r,R,color,alpha='64'){
      shape(c,[[z,r],[Z,r],[Z,R],[z,R]],color+alpha,color+'b4',.72*px);
    }
    for(const sign of [-1,1])for(const side of [-1,1]){
      c.save();c.scale(sign,side);
      for(const z of g.wheels){
        const a=Math.max(0,z-g.halfWheel),b=z+g.halfWheel;
        for(const [r,R] of g.steel)box(a,b,r,R,steel);
        if(!z)box(a,b,3.868,4.048,steel);
        for(const r of g.mb){
          box(a+.025,b-.025,r-.12,r+.12,muon);
          box(a+.025,b-.025,r+.14,r+.17,muon);
        }
      }
      for(const [a,b] of g.endIron)box(a,b,.70,6.955,steel);
      box(6.33,6.78,.52,2.63,steel);
      for(const [z,r,R] of g.me){
        for(const k of [-.07,.07])box(z+k-.045,z+k+.045,r,R,muon);
      }
      box(0,g.coil[2],g.coil[0],g.coil[1],field,'29');
      for(const r of [3.19,3.26,3.33,3.40])line(c,[[0,r],[6.2,r]],field+'aa',.7*px);
      for(const [id,points] of Object.entries(g.calo)){
        const color=id.startsWith('E')?measurement:amber;
        shape(c,points,color+'48',color+'c0',.84*px);
        if(id==='HB'||id==='EB'){
          const [[,a],[z],[Z],[,b]]=points;
          for(let i=1;i<17;i++)line(c,[[z*i/17,a],[Z*i/17,b]],color+'74',.65*px);
        }else{
          const [[a,r],[,R],[b]]=points;
          for(let i=1;i<9;i++)line(c,[[a,r+(R-r)*i/9],[b,r+(R-r)*i/9]],color+'75',.63*px);
        }
      }
      g.barrel.forEach(([r,z],i)=>line(c,[[0,r],[z,r]],i<4?cyan:outer,px*.9));
      g.disks.forEach(([z,r,R],i)=>line(c,[[z,r],[z,R]],i<3?cyan:outer,px*1.05));
      line(c,[[0,.023],[13,.023]],outer+'90',px*.7);
      c.restore();
    }
  }

  function camera(c,box,draw){
    const {x,y,w,h,focus,span}=box,scale=w/span;
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    c.translate(x+w/2,y+h/2);c.scale(scale,-scale);c.translate(-focus[0],-focus[1]);
    draw(c,1/scale);c.restore();
  }

  // A measured shower is drawn in local cell coordinates on the surface it hit.
  // The lengths encode relative signals, not a particle's penetration depth.
  function shower(c,hit,project,rz,px,energy,cells,amount,neutralFraction){
    const [x,y]=project(hit), end=hit.region.endsWith('E'), em=hit.region.startsWith('E');
    const angle=rz?(end?(x<0?PI:0):(y<0?-PI/2:PI/2)):hit.phi;
    const pitch=em?.022:.128, depth=em?.215:1.03;
    const weights=cells??(em?[.08,.28,1,.38,.09]:[.14,.33,.55,1,.82,.48,.21]);
    const color=em?ink.measurement:ink.amber;
    c.save();c.translate(x,y);c.rotate(angle);
    for(const [i,weight] of weights.entries()){
      if(!weight)continue;
      const signal=weight*(cells?1/24:Math.min(1,energy/(em?40:32)));
      const w=depth*signal*amount, y=(i-weights.length/2)*pitch;
      c.fillStyle=color;c.fillRect(0,y,w,pitch*.92);
      if(neutralFraction){
        c.fillStyle=ink.ion;c.fillRect(w*(1-neutralFraction),y,w*neutralFraction,pitch*.92);
      }
      if(px<pitch/2){c.strokeStyle=ink.white+'a0';c.lineWidth=.7*px;c.strokeRect(0,y,w,pitch*.92);}
    }
    dot(c,[0,0],Math.max(.006,2.45*px),color);
    c.restore();
  }
  function drawRay(c,px,p,view){
    const {key,step:i,progress:t,project,rz,f,layer}=view;
    const {path,hits,role,stop,q,chambers}=p;
    const pf=key==='reco', mu=key==='muon', response=key==='response';
    const begin=path[0].s, last=path.at(-1).s;
    let start=begin,end=last,showHits=true,showPath=true,showEnergy=true,showChambers=true;
    let color=q?ink.cyan:ink.amber, dashed=!q,opacity=p.soft ? .24 : 1;
    const advance=(a,b)=>a+(b-a)*t;
    if(response){
      const limits=[0,hits.at(-1)?.s??p.ecal?.s,p.ecal?.s,p.hcal?.s,last].map(s=>s??last);
      end=advance(limits[i],limits[i+1]);
      showEnergy=i>=1;showChambers=i===3;
      if(!q&&i===0)return;
    }else if(pf){
      if(!p.selected){if(rz)return;opacity=.22;}
      showPath=layer>=2||(layer===1&&q);
      // The hits remain visible while the track-to-cluster link is drawn.
      if(layer===1&&q)end=hits.at(-1)?.s??last;
    }else if(key==='track'){
      if(role==='branch'){
        if(i!==2&&i!==3||i===3&&p.branch.chi>=9)return;
        start=hits[2].s;end=advance(start,hits[i+1].s);
        color=p.branch.chi>=9?ink.muted:p.branch.id==='A'?ink.amber:ink.ion;
        dashed=i===2||p.branch.id!==f.best.id;
        if(i===3&&dashed)opacity=.36;
      }else if(role==='seed'){
        if(i>2)return;
        end=i===0?hits[2].s*t:i===1?advance(hits[2].s,hits[3].s):hits[2].s;
        dashed=i>0;
      }else if(i<4)return;
      if(i===4)start=last*(1-t);
    }else if(key==='tracks'){
      if(role==='branch'){
        if(i!==2)return;
        color=ink.amber;dashed=true;
      }
      showPath=i!==0;
      if(i===1)end=hits[2].s*t;
      if(i===2)end=advance(hits[2].s,last);
      if(i===3)start=last*(1-t);
    }else if(key==='vertex'){
      if(!i)start=last*(1-t);
      color=({A:ink.cyan,B:ink.amber,C:ink.measurement})[p.tag];
    }else if(mu){
      const outer=chambers[0]?.s??last;
      if(role==='global'){
        if(i<4)return;
        color=ink.measurement;end=i===4?last*t:last;showHits=showChambers=showEnergy=false;
      }else if(role==='outer'){
        start=outer;showHits=false;showPath=i>=2;showEnergy=false;color=ink.ion;
        end=i===2?advance(outer,last):last;
      }else{
        showPath=i>=3;dashed=i<4||!f.ok;
        const target=view.particles[0].chambers[0];
        if(target&&showPath)end=advance(hits.at(-1).s,target.s);
        if(!f.ok&&i>=3)color=ink.amber;
      }
    }else if(key==='electron'||key==='photon'){
      if(begin&&i===0)return;
      if(!i)end=last*t;
      if(i===1&&begin)end=advance(begin,last);
      showEnergy=i>=2;
      if(key==='electron'&&i===3)color=q?ink.measurement:ink.amber;
    }else if(key==='charged'||key==='neutral'){
      if(p.shared&&i<4)return;
      if(i===0||i===2||p.shared&&i===4)end=last*t;
      if(i>=2&&q)color=ink.measurement;
    }else if(!i)end=last*t;
    if(p.missing)return;
    c.save();c.globalAlpha=opacity;
    const pathColor=p.soft?ink.muted:color;
    const width=(p.soft?1:role==='global'?2.8:1.9)*px;
    if(showPath){
      const points=path.filter(a=>a.s>=start&&a.s<=end).map(project);
      // At high magnification an 8 mm sampling interval would miss the sensor.
      // Terminate the curve at the interpolated hit, not at the preceding sample.
      const endpoint=hits.find(h=>abs(h.s-end)<1e-7);
      if(endpoint)points.push(project(endpoint));
      if(points.length){
        line(c,points,ink.surface+'da',width+1.8*px);
        line(c,points,pathColor,width,dashed?[4*px,3*px]:[]);
        if(end<last)dot(c,points.at(-1),2.55*px,pathColor);
      }
    }
    if(showHits)for(const h of hits){
      if(!pf&&(h.s>end+1e-7||h.s<start-1e-7))continue;
      const pt=project(h),r=(h.pixel?2.45:1.96)*px;
      dot(c,pt,r+.7*px,ink.surface);dot(c,pt,r,pathColor);
    }
    if(showEnergy&&!p.shared){
      for(const h of [p.ecal,p.hcal]){
        if(!h||!pf&&(h.s>end+.00001||h.s<start))continue;
        if(response&&h===p.hcal&&i<2)continue;
        if(stop==='muon'||h===p.ecal&&stop==='hcal'){
          if(q)dot(c,project(h),2.1*px,ink.measurement);
        }else if(key!=='photon'||p===view.particles.at(-1)){
          let energy=p.energy??p.pt*Math.cosh(p.eta);
          let share=0;
          if(f?.raw){
            energy=f.raw*(i===0?1:i===1?1+.2*t:1.2);
            if(i>=4)share=(i===4?t:1)*f.n/(1.2*f.raw);
          }
          const amount=i===2&&(key==='photon'||key==='electron')?t:1;
          shower(c,view.cluster??h,project,rz,px,energy,f?.cells,amount,share);
        }
      }
    }
    if(showChambers)for(const h of chambers){
      if(!pf&&h.s>end)continue;
      const [x,y]=project(h),a=rz?Math.atan2(Math.sign(y),Math.sinh(p.eta)):h.dir;
      c.save();c.translate(x,y);c.rotate(a);
      if(!mu||i>=1)line(c,[[-.15,0],[.15,0]],ink.ion,2.6*px);
      for(let j=0;j<4;j++)dot(c,[(j-1.5)*.057,0],2.4*px,ink.ion);
      c.restore();
    }
    if(pf&&p.selected&&layer>=2){
      const a=path[Math.floor(t*(path.length-1))];
      dot(c,project(a),3.2*px,ink.ion);
    }
    c.restore();
  }

  function overlay(c,px,v){
    const {key,particles,step:i,progress:t,rz,project,f,event}=v;
    if(key==='analysis'&&i===0&&rz){
      for(const side of [-1,1])for(const sign of [-1,1]){
        shape(c,g.calo.HF.map(([z,r])=>[sign*z,side*r]),ink.amber+'36',ink.amber,1.6*px);
      }
    }
    if(key==='vertex'&&rz){
      const z=event.z/1000;
      if(px<.0001){
        line(c,[[-.006,0],[.006,0]],ink.outer,px);
        event.measurements.forEach(([mm,sigma],j)=>{
          const a=mm/1000,r=(j+1)*.00055,color=[ink.cyan,ink.amber,ink.measurement][j];
          if(i>=1){
            const w=sigma/1000*(i===1?t:1);
            line(c,[[a-w,r],[a+w,r]],color,1.6*px);
            line(c,[[a,r],[a,0]],color,px,[2*px,2*px]);
            if(i===3)line(c,[[a,r],[a+t*(z-a),r*(1-t)]],color,1.7*px);
          }
          dot(c,[a,i?r:0],2.7*px,color);
        });
      }
      if(i>=2){
        const span=.006*(i===2?t:1);
        line(c,[[z,-span],[z,span]],ink.ion,1.7*px,[3*px,3*px]);
        dot(c,[z,0],3.5*px,ink.ion);
      }
    }
    if((key==='electron'||key==='photon')&&i>=2){
      const points=particles.filter(p=>p.ecal).map(p=>project(p.ecal));
      if(points.length){
        const center=v.cluster?project(v.cluster):points[0];
        c.save();c.translate(...center);
        const w=Math.max(...points.map(([x,y])=>Math.hypot(x-center[0],y-center[1])));
        if(key==='photon'&&i===3){
          const band=f.width*.022*t;
          if(!rz)c.rotate((v.cluster??particles[0].ecal).phi);
          else if(particles.at(-1).ecal.region==='EB')c.rotate(PI/2);
          for(const y of [-band,band])line(c,[[-.04,y],[.22,y]],ink.ion,1.5*px,[3*px,2*px]);
        }else ring(c,(w+.055)*(i===2?t:1),ink.ion+'ce',1.48*px);
        c.restore();
      }
    }
    if(rz)return; // Momentum-space annotations only make sense in the transverse view.
    function vector(phi,r,color,dashed=false){
      if(r<.03)return;
      const tip=polar(r,phi);
      line(c,[[0,0],tip],ink.surface+'da',4*px);
      line(c,[[0,0],tip],color,2.2*px,dashed?[6*px,3*px]:[]);
      const head=Math.min(8*px,r*.3);
      shape(c,[tip,...[-.45,.45].map(a=>[tip[0]-head*cos(phi+a),tip[1]-head*sin(phi+a)])],color);
    }
    if(key==='met'){
      if(i===1||i===2){
        c.save();
        f.used.forEach(([x,y],j)=>{
          vector(Math.atan2(y,x),Math.hypot(x,y)*.12*(i===1?t:1),[ink.cyan,ink.measurement,ink.ion][j]);
          if(i===2)c.translate(x*.12*t,y*.12*t);
        });
        c.restore();
      }
      if(i>=2)vector(f.phi+PI,(i===2?t:1)*.12*f.mag,ink.cyan);
      if(i>=3)vector(f.phi,(i===3?t:1)*.12*f.mag,ink.amber,true);
    }
    if((key==='jet'||key==='analysis')&&i>=1){
      const jets=f?.jets??[event.jet],corrected=f?i===5:i>=2;
      jets.forEach((jet,j)=>{
        if(j&&i<3)return;
        const pt=corrected?jet.pt-(f?.sub??jet.pt-event.corrected):jet.pt;
        if(pt<=0)return;
        const extent=(f?3.4:2.9),color=j?ink.ion:ink.amber;
        const arc=Array.from({length:33},(_,k)=>polar(extent,jet.phi+.4*(k/16-1)));
        shape(c,[[0,0],...arc],color+'1c',color+'bd',1.1*px);
        if(i>=2||!f)vector(jet.phi,pt*(f ? .098 : .056),color,corrected);
      });
    }
  }
  function focusFor(v){
    const {particles:ps,key,rz,project,step:i,f,event}=v;
    const p=ps.find(p=>p.selected)??ps[0];
    const lens=(title,span,h,detail)=>({title,span,focus:h?project(h):[0,0],detail});
    const tracker=()=>lens('실리콘 트래커',rz?5.8:2.4,null,p.hits.length+' hits');
    const pixel=()=>lens('픽셀',rz?1.21:.39,null,'r₁ = 29 mm');
    const cal=(h,info)=>h?lens(h.region.startsWith('E')?'ECAL · '+h.region:'HCAL · '+h.region,
      h.region.startsWith('E')?.55:2.58,h,info):tracker();
    const chamber=ray=>{
      const h=ray.chambers[0];
      return h?lens(h.station==='MB'?'배럴 · DT':'엔드캡 · CSC',.93,h,
      f&&i>=3?'pull = '+f.pull:'스테이션 '+ray.chambers.length+'곳'):tracker();
    };
    switch(key){
      case 'track':case 'tracks':
        if(key==='tracks'?i===1:i===0)return pixel();
        if(key==='track'&&(i===2||i===3)&&!rz)return lens('L'+(i+2)+' · 곡률 가설',
          i===2?.0012:.002,ps[1].hits[i+1],i===3?f.best.id+' 선택':'A · B · C');
        return tracker();
      case 'vertex':
        if(!rz)return tracker();
        return {title:'빔 축 부근',focus:[.001,0],span:.005,detail:i>=2?'z = '+event.z.toFixed(2)+' mm':i===1?'z ± 1σ':'A · B · C'};
      case 'response':return [pixel(),cal(ps[0].ecal,'A · e⁻'),cal(ps[2].hcal,'C · h⁺'),chamber(ps[4])][i];
      case 'muon':return chamber(p);
      case 'electron':case 'photon':{
        if(!i)return key==='electron'?pixel():tracker();
        if(i<2&&p.role==='parent')return lens(key==='electron'?'제동복사':'쌍변환',rz?1.8:.68,p.path.at(-1),key==='electron'?'e⁻ → e⁻ γ':'γ → e⁻ e⁺');
        const target=v.cluster??ps.at(-1).ecal;
        if(key==='photon'){
          if(i===4)return lens('충돌점 부근',.38,null,'초기 트랙 없음');
          const detail=i===3?'σ = '+f.width.toFixed(3):i===2?f.cells.join(' '):'γ · 30 GeV';
          return cal(target,detail);
        }
        const energy=f.core+' + '+f.loss+' GeV';
        if(i===3)return lens('GSF · 12 GeV',rz?5.8:2.4,null,'가중치 '+f.weight.toFixed(2));
        if(i===4)return lens('트랙과 군집',rz?7:3.4,null,'E = 40 GeV');
        return target&&!rz?lens('ECAL · EB',.23,target,energy):cal(target,energy);
      }
      case 'charged':case 'neutral':{
        if(i===2&&f.track)return tracker();
        const value=i===0?'HCAL '+f.raw:i===3?'ΔE = '+(f.E-f.p).toFixed(1):
          i>=4&&f.n?'h⁰ '+f.n.toFixed(1):i===5?'h⁺ '+f.ch.toFixed(1):'Σ '+f.E.toFixed(1);
        return cal(p.hcal,value+' GeV');
      }
      case 'analysis':
        if(!i&&rz)return {title:'전방 열량계',span:3.2,focus:[12,0],detail:'HF · +z'};
        return lens(i>=2?'보정한 제트':'제트 구성 입자',rz?5:3.5,p.hcal,
          i>=2?event.corrected.toFixed(1)+' GeV':'R = 0.4');
      case 'jet':return lens('제트 구성 입자',rz?6.3:3.5,p.hcal,'R = 0.4');
      case 'met':return i<2||rz?tracker():lens(i===2?'횡운동량 합':'빠진 횡운동량',10,null,f.mag.toFixed(1)+' GeV');
      case 'reco':return p.chambers.length?chamber(p):cal(p.hcal??p.ecal,p.tag+' · '+p.symbol);
    }
  }
  function layout(width,v){
    const wide=width>=492&&!v.rz;
    const w=wide?Math.round(width*.62):width,h=v.rz?Math.round(w*.60):w;
    const size=wide?width-w-22:Math.min(Math.round(width*.46),178);
    const main={x:0,y:0,w,h,focus:[0,0],span:v.rz?26.5:16.2};
    const lens={x:wide?w+16:3,y:wide?Math.round((h-size)/2)-15:h+8,w:size,h:size,...focusFor(v)};
    return {main,lens,height:wide?h:h+size+14,wide};
  }
  function annotations(c,v,{main:m,lens:l,wide}){
    const {rz,key,step:i,f,layer}=v;
    const {muted,white,cyan,amber}=ink;
    const scale=m.w/m.span;
    function bar(x,y,length,text){
      line(c,[[x,y-3],[x,y],[x+length,y],[x+length,y-3]],muted,1.25);
      label(c,text,x,y-12,{size:11});
    }
    bar(5,m.h-6,(rz?3:2)*scale,rz?'3 m':'2 m');
    label(c,rz?'r ↑   z →':'y ↑   x →',m.w-3,m.h-11,{size:11,align:'right'});
    label(c,rz?'R–z':'R–φ',4,11,{bold:true,color:white});
    label(c,'3.8 T',m.w-3,11,{align:'right',size:11});
    const side=Math.max(8,l.span*scale);
    c.save();c.beginPath();c.rect(0,0,m.w,m.h);c.clip();
    c.strokeStyle=cyan;c.lineWidth=1.15;c.setLineDash([3,2]);
    c.strokeRect(m.w/2+l.focus[0]*scale-side/2,m.h/2-l.focus[1]*scale-side/2,side,side);c.restore();
    c.strokeStyle=ink.line;c.lineWidth=.8;c.strokeRect(l.x,l.y,l.w,l.h);
    const x=wide?l.x:l.x+l.w+12,y=wide?l.y+l.h+19:l.y+l.h/2-27;
    label(c,l.title,x,y,{bold:true,color:white,size:14});
    label(c,l.detail,x,y+21,{color:cyan,size:13});
    const value=[.00005,.0001,.00025,.0005,.001,.005,.01,.05,.10,.25,.5,1,2].filter(s=>s<=l.span*.36).at(-1);
    const unit=value<.001?(value*1e6)+' μm':value<.1?(value*1000)+' mm':value<1?(value*100)+' cm':value+' m';
    bar(x,y+56,l.w*value/l.span,unit);
    if(key==='met'&&i>=2&&!rz){
      label(c,i===2?'Σ pₜ':'pₜ miss',m.w*.5+cos(f.phi+(i===2?PI:0))*.12*f.mag*scale,
        m.h*.5-sin(f.phi+(i===2?PI:0))*.12*f.mag*scale+17,{align:'center',bold:true,color:i===2?cyan:amber});
    }
    if(!rz&&['response','reco','jet'].includes(key)){
      for(const p of v.particles){
        if(key==='reco'&&(!p.selected||layer<3))continue;
        const a=p.path.at(-1).phi, r=key==='jet'?3.78:p.chambers.length?6.55:p.hcal?3.35:2.14;
        const x=m.w/2+r*scale*cos(a),y=m.h/2-r*scale*sin(a);
        const text=p.tag+(key==='reco'?' '+p.symbol:'');
        c.fillStyle=ink.surface+'eb';c.fillRect(x-text.length*4.3-2,y-7,text.length*8.6+4,14);
        label(c,text,x,y,{align:'center',bold:true,color:white});
      }
    }
  }

  function projection(canvas,rz){
    // Redraw the several hundred static sectors only on theme/size/lens changes.
    const base=document.createElement('canvas');
    let cached='',boxes,manual;
    function zoom(factor,point){
      if(!factor){manual=null;return;}
      if(!boxes)return;
      const {main,lens}=boxes;
      let focus=lens.focus;
      if(point){
        const [x,y]=point;
        const hit=[main,lens].find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
        if(hit)focus=[hit.focus[0]+(x-hit.x-hit.w/2)*hit.span/hit.w,
                      hit.focus[1]-(y-hit.y-hit.h/2)*hit.span/hit.w];
      }
      const span=clamp(lens.span*factor,.0005,main.span*.60);
      const unit=span<.1?(span*1000).toFixed(1)+' mm':span.toFixed(2)+' m';
      manual={focus,span,title:'선택 영역',detail:'폭 '+unit};
    }
    function draw(scene,state,time){
      const width=Math.round(canvas.getBoundingClientRect().width);
      if(!width)return;
      const phase=state.phase??state.layer+(time%4)/4;
      const step=Math.floor(phase),t=clamp((phase-step)/.72,0,1);
      const project=rz?p=>[p.z,p.y<0?-p.r:p.r]:p=>[p.x,p.y];
      const v={...scene,rz,project,step,progress:t,f:state.lesson,layer:state.layer,event:state.event};
      boxes=layout(width,v);
      const {height,main,lens}=boxes;
      if(manual)Object.assign(lens,manual);
      if(canvas.style.height!==height+'px')canvas.style.height=height+'px';
      const plate=drawing(canvas,width,height);
      if(!plate)return;
      const c=plate.context,signature=[canvas.width,canvas.height,rz,ink.surface,lens.span,...lens.focus].join('/');
      if(cached!==signature){
        cached=signature;
        base.width=canvas.width;base.height=canvas.height;
        const bg=base.getContext('2d');bg.setTransform(c.getTransform());
        for(const box of [main,lens])camera(bg,box,rz?longitudinal:transverse);
      }
      c.save();c.resetTransform();c.drawImage(base,0,0);c.restore();
      for(const box of [main,lens])camera(c,box,(ctx,px)=>{
        for(const p of v.particles)drawRay(ctx,px,p,v);
        overlay(ctx,px,v);
      });
      annotations(c,v,boxes);
    }
    return {canvas,draw,zoom};
  }
  function create(xy,rz){
    const planes=[projection(xy,false),projection(rz,true)];
    let source,angle,scene;
    return {
      draw(id,state,time,eta){
        if(state!==source||eta!==angle){
          source=state;angle=eta;scene=cmsEvent(id,state,eta);
        }
        for(const plane of planes)plane.draw(scene,state,time);
      },
      zoom(factor,target,point){
        for(const plane of planes)if(!target||target===plane.canvas)plane.zoom(factor,point);
      }
    };
  }
  return {create,focusFor};
})();
