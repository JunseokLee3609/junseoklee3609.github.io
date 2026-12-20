"use strict";

// All seven plates share the existing 440 x 288 coordinate system and clock.
// The last 60 drawing units are reserved for playback and its focus marker.
function drawCMS(c,id,{event:e,phase},text){
  const {cyan,amber,white,line,muted,surface}=ink;
  const step=Math.floor(phase),u=phase-step,lesson=cmsLab.lessons[id];
  const labelAt=(s,x,y,color=white,size=15,a="center")=>text(c,s,x,y,color,size,a);
  const segment=(x,y,X,Y,color=line,w=1.4)=>traced(c,[[x,y],[X,Y]],color,w);
  const ease=x=>{const v=clamp(x,0,1);return v*v*(3-2*v);};
  const progress=i=>ease((phase-i)*1.3);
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
    const cx=117,cy=110,at=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
    for(const r of [15,24,34,44,56,70,87,98]){
      orbit(c,cx,cy,r,r,line,r===56?9:r===70?12:1.3);
      if(r>=56)for(let i=0;i<30;i++){
        segment(...at(r-5,i*tau/30),...at(r+5,i*tau/30),surface,1.2);
      }
    }
    for(let i=0;i<e.count;i++){
      const a=i*2.4;
      for(const r of [15,24,34,44])disc(c,...at(r,a+Math.sin(i)*r*.004),1.2,muted);
    }
    const front=[0,49,63,79,103],reach=mix(front[step],front[step+1],progress(step));
    for(const p of leadPF.samples){
      const [az,k]=cmsLab.layout[p.tag],a=r=>az+Math.asin(k*Math.min(60,r))-Math.asin(k*87);
      const point=r=>at(r,a(r)),end=p.muon?98:p.hcal?70:56;
      const radius=Math.min(end,reach);
      if(radius>0){
        const path=Array.from({length:31},(_,j)=>point(radius*j/30));
        if(p.track)traced(c,path,cyan,1.7);
        else dashed(()=>traced(c,path,amber,1.3));
        particle(c,...point(radius),3,p.track?cyan:amber);
      }
      if(p.track)for(const r of [15,24,34,44,87,98])if(r<=radius)disc(c,...point(r),2.6,white);
      if(p.tag==="C"&&reach>=56)disc(c,...point(56),3,amber);
      if(!p.muon&&reach>=end-3){
        for(let j=-3;j<=3;j++){
          const h=(1-Math.abs(j)/5)*(p.hcal?13:p.tag==="A"?e.amplitude/9+3:10);
          const angle=a(end)+j*.061;
          segment(...at(end-4,angle),...at(end-4+h,angle),amber,3);
        }
      }
      labelAt(p.tag,...at(107,a(end)),white,13);
    }
    disc(c,cx,cy,3,white);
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
    const x=i=>38+i*40,y=v=>152-v*1.12;
    labelAt("ECAL   /   A",32,17,white,16,"left");
    labelAt("Δt = 25 ns",402,17,muted,15,"right");
    dashed(()=>segment(30,y(8),415,y(8),muted));
    const shape=Array.from({length:101},(_,i)=>[x(i/10),y(8+e.amplitude*cmsLab.pulse(i/10-1))]);
    traced(c,shape,line,2);
    traced(c,shape.slice(0,2+Math.floor(progress(0)*99)),cyan,2.5);
    for(let i=0;i<10;i++){
      const v=e.adc[i],on=progress(1)*10>i,code=progress(2)*10>i;
      if(on){
        segment(x(i),y(0),x(i),y(v),muted);
        disc(c,x(i),y(v),3.2,amber);
      }
      segment(x(i)-17,201,x(i)+17,201,code?cyan:line,2);
      labelAt(code?String(v):"·",x(i),180,code?white:muted);
    }
    if(step===3)move(21,211,415,211,progress(3));
  }
  function l1(){
    const labels=["ECAL","HCAL","μ"];
    labels.forEach((name,i)=>{
      const y=36+45*i;
      labelAt(name,16,y,white,15,"left");
      for(let k=0;k<6;k++){
        const h=4+Math.abs(Math.sin(i+k*2))*14;
        segment(84+k*6,y+9,84+k*6,y+9-h,k/6<progress(0)?amber:line,4);
      }
      move(129,y,196,y,progress(0));
      move(196,y,271,81,progress(1));
    });
    node(279,81,23,step>=2?cyan:line);
    labelAt("μGT",279,81);
    const color=e.accept?cyan:amber;
    move(302,81,351,81,progress(2),color);
    labelAt(e.accept?"L1A":"×",390,81,color,21);
    labelAt(L("버퍼","Buffer"),16,183,muted,15,"left");
    for(let i=0;i<11;i++){
      const x=92+i*28;
      c.strokeStyle=i===6?color:line;
      c.strokeRect(x-12,169,24,28);
      if(i===6)disc(c,x,183,5,color);
      else if(i<6)disc(c,x,183,3,muted);
    }
    dashed(()=>traced(c,[[390,97],[390,144],[260,144],[260,169]],step===3?color:line,1.5));
    if(step===3)labelAt(e.accept?L("읽기","Read"):L("덮어쓰기","Overwrite"),260,211,color);
  }
  function daq(){
    labelAt("FED",111,20,muted);labelAt("Builder",272,20,muted);labelAt("RAW",383,20,white);
    ["Si","ECAL","HCAL","μ"].forEach((name,i)=>{
      const y=58+i*42;
      labelAt(name,12,y,white,15,"left");
      c.fillStyle=line+"24";c.strokeStyle=line;c.lineWidth=1;
      c.fillRect(72,y-17,80,34);c.strokeRect(72,y-17,80,34);
      const entry=i===1?"42 / "+Math.max(...e.adc):"42";
      labelAt(entry,111,y,progress(0)>i*.2?cyan:muted);
      move(157,y,251,y,ease(progress(1)*1.6-i*.18));
      for(let j=0;j<5;j++){
        const x=174+j*14;
        const a=i===1?e.adc[j+1]/10:3+((i+2)*(j+1))%6;
        segment(x,y+4,x,y-a,progress(1)>j/6?cyan:line,3);
      }
      const h=88+i*25;
      move(251,y,345,h,progress(2),amber);
      for(let j=0;j<7;j++)segment(351+j*10,h-6,351+j*10,h+6,progress(2)>.98?[cyan,ink.ion,amber,ink.muon][i]:line,7);
    });
    if(step===3)labelAt("#42",383,58,cyan,20);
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
    labelAt("anti-kₜ  /  R = 0.4",242,24,white,16,"left");
    labelAt(L("보정 전","Raw")+"  ·  "+j.pt.toFixed(1)+" GeV",242,65,muted,15,"left");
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
  for(let i=0;i<4;i++){
    const x=55+110*i;
    if(i<3)segment(x+7,230,x+103,230);
    node(x,230,4,i<=step?cyan:muted);
    if(i===step)disc(c,x,230,2.5,cyan);
    inspect.box(c,x-54,218,108,25,lesson.topics[i],lesson.notes[i]);
  }
  if(step<3)particle(c,55+step*110+110*ease(u),230,2.8,cyan);
  inspect.box(c,9,4,422,211,lesson.topics[step],lesson.notes[step]);
}
