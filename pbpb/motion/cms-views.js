"use strict";

// Response and PF follow the same five central particles. Only the signals,
// playback and selection change; trace the event once, after script loading.
const cmsBarrel=(()=>{
  let rays;
  function prepare(){
    return cmsEvent("response",{sample:leadPF.samples[0]}).particles.map((ray,i)=>{
      const {path,hits,ecal,hcal,chambers}=ray;
      const sample=leadPF.samples[i];
      const between=(a,b)=>[a,...path.filter(h=>h.s>a.s&&h.s<b.s),b];
      let from=path[0];
      const legs=[hits.at(-1),ecal,hcal,sample.muon&&path.at(-1)].map(to=>{
        if(!to)return [];
        const leg=between(from,to);
        from=to;
        return leg;
      });
      const link=sample.track?between(hits.at(-1),chambers[0]??hcal??ecal):[];
      const signals=[...hits];
      if(sample.ecal||sample.muon)signals.push(ecal);
      if(sample.hcal||sample.muon)signals.push(hcal);
      signals.push(...chambers);
      return {sample,legs,link,signals,hits,ecal,hcal,chambers,phi:from.phi};
    });
  }
  return function(c,origin,scale,event,selected,parts){
    rays??=prepare();
    cmsSection.paint(c,"xy",{origin,scale,context:true,selected,parts});
    const [cx,cy]=origin;
    const project=({x,y})=>[cx+x*scale,cy-y*scale];
    const polar=(r,a)=>[cx+r*Math.cos(a),cy-r*Math.sin(a)];
    const strips=cmsGeometry.barrel.slice(-4);
    for(let i=0;i<event.count;i++)for(const [r] of strips){
      disc(c,...polar(r*scale,i*2.4+Math.sin(i)*r*.2),.65,ink.muted+"80");
    }
    function cells(p,hit,color,cluster=0){
      const em=hit.region==="EB",r=hit.r*scale;
      const depth=(cmsGeometry.calo[hit.region].at(-1)[1]-hit.r)*scale;
      // Use the containing cell of the compact section, not a second ring layout.
      const pitch=tau/(em?72:36),span=em?(p.hcal?0:2):1;
      const angle=(Math.floor(-hit.phi/pitch)+.5)*pitch;
      const power=p.tag==="A"?clamp(.3+event.amplitude/140,0,1):1;
      c.save();c.lineCap="butt";
      function arc(radius,a,width,thickness){
        c.beginPath();c.arc(cx,cy,radius,a-width,a+width);
        c.lineWidth=thickness;c.stroke();
      }
      c.strokeStyle=ink.surface;
      arc(r+depth/2,angle,pitch*(span+.5),depth);
      c.strokeStyle=color;
      for(let j=-span;j<=span;j++){
        const d=depth*power*(1-Math.abs(j)*.3);
        arc(r+d/2,angle+j*pitch,pitch*.43,d);
      }
      if(cluster>0)for(const edge of [r-1,r+depth+1]){
        arc(edge,angle,pitch*(span+.6)*cluster,1);
      }
      c.restore();
      return polar(r+depth/2,-angle);
    }
    return {rays,project,polar,cells};
  };
})();

// All seven plates share the existing 440 x 288 coordinate system and clock.
// The last 60 drawing units are reserved for playback and its focus marker.
function drawCMS(c,id,{event:e,phase},text){
  const {cyan,amber,white,line,muted,surface}=ink;
  const step=Math.floor(phase),u=phase-step,lesson=cmsLab.lessons[id];
  const labelAt=(s,x,y,color=white,size=15,a="center")=>text(c,s,x,y,color,size,a);
  const segment=(x,y,X,Y,color=line,w=1.4)=>traced(c,[[x,y],[X,Y]],color,w);
  const {dot,sweep,phase:reveal}=motionKit(c,step,stageProgress(phase));
  const progress=i=>ease(reveal(i));
  const fade=(alpha,draw)=>{c.save();c.globalAlpha*=alpha;draw();c.restore();};
  const dashed=draw=>{c.save();c.setLineDash([4,4]);draw();c.restore();};
  const move=(x,y,X,Y,f,color=cyan)=>{
    segment(x,y,X,Y);
    segment(x,y,mix(x,X,f),mix(y,Y,f),color,2);
    particle(c,mix(x,X,f),mix(y,Y,f),3.5,color);
  };
  const node=(x,y,r,color)=>{disc(c,x,y,r,surface);orbit(c,x,y,r,r,color,1.8);};
  const L=lang;
  function response(){
    const origin=[117,110],focus=[["pixel","strip"],"ecal","hcal",["dt","rpc"]][step];
    const {rays,project,polar,cells}=cmsBarrel(c,origin,12.3,e,focus);
    for(const {sample:p,legs,hits,chambers,ecal,hcal,phi} of rays){
      for(const [i,leg] of legs.entries()){
        sweep(leg,project,p.track?cyan:amber,reveal(i),p.track?1.6:1.3,p.track?[]:[3,2]);
      }
      for(const h of hits)if(h.s<=reveal(0)*hits.at(-1).s)dot(project(h),white,h.pixel?.65:1);
      if(p.ecal&&reveal(1)===1)cells(p,ecal,amber);
      if(p.hcal&&reveal(2)===1)cells(p,hcal,amber);
      if(p.muon){
        if(reveal(1)===1)dot(project(ecal),ink.measurement,1.4);
        if(reveal(2)===1)dot(project(hcal),ink.measurement,1.4);
        const reach=mix(hcal.s,legs[3].at(-1).s,reveal(3));
        for(const h of chambers)if(h.s<=reach)dot(project(h),white,2.3);
      }
      labelAt(p.tag,...polar(107,phi),white,13);
    }
    dot(origin,white,2);
    labelAt("CMS",244,24,muted,15,"left");
    ["Si","E","H","μ"].forEach((v,i)=>labelAt(v,324+29*i,24,i===step?cyan:muted,14));
    ["A   e⁻","B   γ","C   h⁺","D   h⁰","E   μ⁻"].forEach((name,i)=>{
      const p=leadPF.samples[i],y=57+i*31;
      labelAt(name,244,y,white,16,"left");
      const hit=[p.track,p.ecal,p.hcal,p.muon];
      for(let j=0;j<4;j++){
        const x=324+j*29;
        if(!hit[j])segment(x-4,y,x+4,y);
        else if(j>step)node(x,y,4,muted);
        else disc(c,x,y,4.6,j===0||j===3?cyan:amber);
      }
    });
    segment(324+step*29,39,324+step*29,198,cyan,1);
  }
  function digi(){
    const origin=[76,98],scale=42.5;
    const {rays,project,polar,cells}=cmsBarrel(c,origin,scale,e,"ecal",["pixel","strip","ecal"]);
    const {sample,legs,hits,ecal}=rays[0];
    const x=i=>159+i*29,y=v=>151-v*1.03;
    const pulse=t=>8+e.amplitude*cmsLab.pulse(t-1);
    const tick=step===3?4:Math.min(9,Math.floor(u*12));
    const time=9*progress(0),v=step===0?pulse(time):e.adc[tick];
    labelAt("CMS · A e⁻",76,17);
    labelAt("ADC "+L("최대 ","max ")+Math.max(...e.adc),152,17,white,16,"left");
    labelAt("Δt = 25 ns",430,17,muted,15,"right");
    for(const leg of legs.slice(0,2))sweep(leg,project,white,1,1.6);
    for(const h of hits)dot(project(h),cyan,h.pixel?1:1.6);
    const cell=cells(sample,ecal,amber,1);
    const [cx,cy]=cell;
    segment(cx,cy,x(0),y(8),amber,1.8);
    orbit(c,cx,cy,6+v/12,6+v/12,amber,2);
    dot(cell,white,2.3);
    segment(27,161,...polar(cmsGeometry.barrel.at(-1)[0]*scale,-3*Math.PI/4),cyan);
    labelAt("Si",26,178,cyan);
    segment(83,165,...polar(cmsGeometry.calo.EB[0][1]*scale,-1.45),ink.measurement,2);
    labelAt("ECAL",83,178,ink.measurement);
    dashed(()=>segment(x(0),y(8),430,y(8),muted));
    const shape=Array.from({length:91},(_,i)=>[x(i/10),y(pulse(i/10))]);
    traced(c,shape,line,2);
    traced(c,shape.slice(0,1+Math.floor(time*10)),cyan,2.5);
    if(step===0)particle(c,x(time),y(v),3.5,amber);
    e.adc.forEach((value,i)=>{
      const sampled=step>1||step===1&&i<=tick,code=step>2||step===2&&i<=tick;
      if(sampled){
        segment(x(i),y(0),x(i),y(value),muted);
        disc(c,x(i),y(value),i===tick?4.5:3,amber);
      }
      segment(x(i)-11,195,x(i)+11,195,code?cyan:line,2);
      labelAt(code?String(value):"·",x(i),178,code?(i===tick?amber:white):muted);
    });
    if(step===3)move(x(0)-11,195,x(9)+11,195,progress(3));
  }
  // Fan out in hit-height order. Silicon is read after L1, never an L1 input.
  function barrelReadout(row){
    const full=id==="daq",origin=full?[96,102]:[88,85];
    const layers=["hcal",...(full?[["pixel","strip"]]:[]),"ecal",["dt","rpc"]];
    const scan=progress(0)*layers.length;
    const {rays,project,cells}=cmsBarrel(c,origin,full?12:10.6,e,layers[Math.floor(scan)]);
    const [electron,,hadron,,muon]=rays;
    const channels=[["HCAL",amber,cells(hadron.sample,hadron.hcal,amber)]];
    if(full){
      for(const h of hadron.hits)dot(project(h),cyan,h.pixel?.8:1.2);
      channels.push(["Si",cyan,project(hadron.hits.at(-1))]);
    }
    channels.push(["ECAL",ink.measurement,cells(electron.sample,electron.ecal,ink.measurement)]);
    for(const h of muon.chambers)dot(project(h),ink.muon,3);
    channels.push(["μ",ink.muon,project(muon.chambers.at(-1))]);
    dot(origin,white,2);
    channels.forEach(([name,color,hit],i)=>{
      const y=full?45+i*43:41+i*45,x=full?191:180;
      const wire=[hit,[x-18,y],[x,y]],f=ease(scan-i);
      traced(c,wire,surface,4);
      traced(c,wire,line,1.6);
      sweep(wire,p=>p,color,f,2);
      orbit(c,...hit,5,5,white,1.4);
      dot(hit,color,3);
      labelAt(name,x+6,y,color,15,"left");
      row(name,color,i,y,f);
    });
  }
  function l1(){
    labelAt("TP",257,15,muted);
    barrelReadout((name,color,i,y,f)=>{
      if(name==="μ"){
        segment(242,y+6,270,y-6,f?color:line,2);
        for(let j=0;j<4;j++)disc(c,244+j*8,y+5-j*3.4,2.6,j<4*f?color:line);
      }else{
        const span=name==="ECAL"?2:1;
        for(let k=-span;k<=span;k++){
          const h=(span===2?5+e.amplitude*.16:18)*(1-Math.abs(k)*.3);
          segment(257+6*k,y+9,257+6*k,y+9-h,f?color:line,4);
        }
      }
      move(278,y,306,86,progress(1),color);
    });
    node(328,86,23,step>=2?cyan:line);
    labelAt("μGT",328,86);
    const color=e.accept?cyan:amber;
    move(351,86,379,86,progress(2),color);
    labelAt(e.accept?"L1A":"×",407,86,color,21);
    labelAt(L("버퍼","Buffer"),9,182,muted,15,"left");
    for(let i=0;i<11;i++){
      const x=92+i*20+(i===6?10:i>6?20:0);
      c.strokeStyle=i===6?color:line;c.lineWidth=1.4;
      c.strokeRect(x-(i===6?18:8),169,i===6?36:16,26);
      if(i===6)labelAt(step===3&&!e.accept&&progress(3)>.5?"×":"42",x,182,color);
      else if(i<6)disc(c,x,182,3,muted);
    }
    const feedback=[[407,102],[407,153],[222,153],[222,169]];
    dashed(()=>traced(c,feedback,step===3?color:line,1.5));
    if(e.accept)sweep(feedback,p=>p,color,progress(3),2);
    if(step===3)labelAt(e.accept?L("읽기","Read"):L("덮어쓰기","Overwrite"),430,182,color,15,"right");
  }
  function daq(){
    labelAt("FED",287,16,muted);labelAt("Builder",384,16,muted);
    labelAt("RAW",402,46,white);
    barrelReadout((name,color,i,y,f)=>{
      const ecal=name==="ECAL",half=ecal?19:16;
      c.fillStyle=line+"24";c.strokeStyle=f===1?color:line;c.lineWidth=1;
      c.fillRect(246,y-half,82,2*half);c.strokeRect(246,y-half,82,2*half);
      labelAt("42",287,ecal?y-9:y,f===1?white:muted);
      if(ecal)labelAt("ADC "+Math.max(...e.adc),287,y+9,f===1?color:muted,14);
      const transfer=ease(progress(1)*1.6-i*.18),build=progress(2);
      const dest=74+i*25;
      segment(329,y,360,y);segment(360,y,375,dest);
      // The ECAL payload carries the same ten codes as the pulse view.
      const x=mix(344+16*transfer,402,build),h=mix(y,dest,build);
      if(ecal)e.adc.forEach((v,j)=>{
        segment(x-13.5+3*j,h+6,x-13.5+3*j,h+6-v*.15,f===1?color:line,2);
      });
      else segment(x-12,h,x+12,h,f===1?color:line,9);
      c.strokeStyle=build===1?color:line;
      c.strokeRect(377,dest-10,50,20);
    });
    if(step===3)labelAt("#42",402,184,cyan,20);
  }
  function tracks(){
    // Unroll the silicon layers. A/B/C are alternatives at L4, not particle tags.
    const X=i=>32+i*62,Y=i=>161-i*30+i*i*3.3;
    const candidates=[["A",0,cyan],["B",21,ink.field],["C",-36,amber]];
    for(let i=0;i<7;i++){
      const x=X(i);
      for(let j=0;j<8;j++){
        c.strokeStyle=line;c.lineWidth=1;
        c.strokeRect(x-4,42+j*19,8,16);
      }
      for(let j=0;j<Math.ceil(e.count/6);j++){
        const y=44+((i*107+j*41)%145);
        if(Math.abs(y-Y(i))>10)disc(c,x,y,2.3,muted);
      }
      labelAt("L"+(i+1),x,207,step===2&&i===3?cyan:muted,13);
      if(i!==3)node(x,Y(i),4.6,progress(0)*7>=i?white:muted);
    }
    const x=X(3),y=Y(3);
    if(step>=1){
      c.fillStyle=cyan+"1c";c.fillRect(x-16,y-25,32,60);
      for(const off of [-25,35])segment(x-16,y+off,x+16,y+off,cyan,1.5);
    }
    for(const [name,d,color] of candidates){
      node(x,y+d,4.5,color);
      labelAt(name,x+16,y+d-7,color,14,"left");
      if(step>=2&&d){
        const eliminated=d<0||step===3;
        if(!eliminated)dashed(()=>traced(c,[[X(2),Y(2)],[x,y+d],[X(4),Y(4)+d*1.45]],color,1.8));
        else for(const sign of [-1,1])segment(x-6,y+d-sign*6,x+6,y+d+sign*6,amber,2);
      }
    }
    const reach=step<1?0:step===1?progress(1)*2:step===2?2+progress(2)*2:4+progress(3)*2;
    if(step===1)dashed(()=>segment(X(2),Y(2),x,y+5,muted));
    if(reach>0){
      traced(c,Array.from({length:61},(_,j)=>[X(reach*j/60),Y(reach*j/60)]),cyan,2.7);
      particle(c,X(reach),Y(reach),4,cyan);
    }
    labelAt([L("층별 위치 측정","Measure hits"),L("세 점으로 방향 예측","Seed from three hits"),L("L4 · A와 B로 분기","L4 · branch to A and B"),L("L5에서 A 선택 → 재적합","L5: keep A and refit")][step],220,17,white,17);
  }
  function vertex(){
    const x=z=>130+65*z;
    segment(24,172,420,172,muted);
    for(let i=-1;i<=4;i++){
      segment(x(i),167,x(i),178,muted);
      labelAt(String(i),x(i),194,muted);
    }
    labelAt("z (mm)",400,211);
    e.measurements.forEach(([v,s],i)=>{
      const a=47+i*153;
      labelAt(["A","C","E"][i],a,43,white);
      move(a,58,x(v),172,progress(0));
      if(step>0)segment(x(v-s),157-12*i,x(v+s),157-12*i,amber,3);
    });
    node(x(3.7),172,5,muted);
    if(step>=2){
      const fit=x(e.z);
      dashed(()=>segment(fit,61,fit,172,white));
      node(fit,172,3+progress(2)*4,cyan);
      labelAt("z = "+e.z.toFixed(2)+" mm",220,17,cyan,17);
    }else labelAt(L("빔 축으로 외삽","Project onto beam line"),220,17);
    if(step===3)e.measurements.forEach((m,i)=>move(47+i*153,58,x(e.z),172,progress(3),white));
  }
  function analysis(){
    if(step===0){
      labelAt(L("HF 횡에너지 순위 · 가상 표본","HF energy rank · toy sample"),220,20,white,16);
      // Twenty equally weighted illustrative events, not measured cross sections.
      const f=progress(0);
      for(let i=0;i<20;i++){
        const x=38+i*19,h=6+Math.pow(1-i/20,1.6)*100;
        segment(x,150,x,150-h,i===0?cyan:line,13);
        if(i===0)move(x,150,x,150-h,f);
      }
      labelAt("0–5%",30,171,cyan,16,"left");
      labelAt("95–100%",412,171,muted,16,"right");
      labelAt(L("20개 예시 · #42의 순위는 미정","20 examples · #42 not ranked"),220,204,white);
      return;
    }
    if(step===3){
      labelAt(L("같은 반경 R · 개념도","Same radius R · sketch"),220,19,white,16);
      for(const side of [0,1]){
        const cx=116+207*side,cy=106;
        orbit(c,cx,cy,56,56,muted,1.5);
        for(let i=0;i<21;i++){
          const a=i*2.4,spread=side&&i>10?progress(3)*45:0;
          const r=6+i*1.35+spread;
          disc(c,cx+Math.cos(a)*r,cy+Math.sin(a)*r,i<3?4:2.4,r>56?amber:cyan);
        }
        labelAt(side?L("매질 속 예시","In medium"):L("기준 예시","Reference"),cx,195,white);
      }
      labelAt("ρA  ≠  ΔE",220,210,amber,14);
      return;
    }
    const x=r=>116+107*r,y=p=>103-107*(p-e.phi);
    segment(15,17,15,190,muted);
    segment(15,190,220,190,muted);
    labelAt("φ",31,21,muted);labelAt("y",219,207,muted);
    const j=e.jet,cx=x(j.rap),cy=y(j.phi);
    for(const [i,p] of e.points.entries()){
      const member=j.ids.includes(i);
      const r=1.7+Math.sqrt(p.pt)*.58;
      disc(c,x(p.rap),y(p.phi),r,step&&member?cyan:muted);
      if(member&&step>0)fade(.5,()=>segment(x(p.rap),y(p.phi),cx,cy,cyan));
    }
    labelAt("C",x(0)-13,y(e.phi)-10,white);
    if(step>0)orbit(c,cx,cy,43*progress(1)+.25,43*progress(1)+.25,cyan,1.7);
    labelAt("anti-kₜ / R = 0.4",323,24,white,16);
    labelAt(L("보정 전","Raw")+" · "+j.pt.toFixed(1)+" GeV",323,65,muted,15);
    const w=160,end=243+w*e.corrected/j.pt;
    segment(243,90,243+w,90,line,11);
    if(step===2){
      segment(end,90,mix(end,243+w,progress(2)),90,amber,11);
      labelAt("ρA ≈ "+(j.pt-e.corrected).toFixed(1)+" GeV",242,121,amber,15,"left");
      labelAt("pₜ ≈ "+e.corrected.toFixed(1)+" GeV",242,157,cyan,18,"left");
      labelAt("pₜ − ρA",242,195,white,16,"left");
    }
    segment(243,90,step===2?end:243+w,90,cyan,11);
  }
  ({response,digi,l1,daq,tracks,vertex,analysis})[id]();
  // Leave the readout markers clear of the standalone player's overlaid buttons.
  const railY=id==="digi"||id==="l1"||id==="daq"?216:230;
  for(let i=0;i<4;i++){
    const x=55+110*i;
    if(i<3)segment(x+7,railY,x+103,railY);
    node(x,railY,4,i<=step?cyan:muted);
    if(i===step)disc(c,x,railY,2.5,cyan);
    inspect.box(c,x-54,railY-12,108,25,lesson.topics[i],lesson.notes[i]);
  }
  if(step<3)particle(c,55+step*110+110*ease(u),railY,2.8,cyan);
  inspect.box(c,9,4,422,railY-19,lesson.topics[step],lesson.notes[step]);
}
