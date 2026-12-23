"use strict";

// Diagrams use the same simulation clock as the map, not independent timers.
// Only the geometry in these drawings is schematic. Readouts and drawings
// use the same setting, including when playback is stopped.
const leadDiagrams=(()=>{
  let cyan,amber,ion,line,muted,field,white,surface,rail;
  const chargeName=q=>"Pb"+Array.from(String(q),n=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[n]).join("")+"⁺";
  function setting(id,value){
    const v=value/100;
    switch(id){
      case "source": return {q:28+Math.round(v*2)};
      case "linac": {
        const phase=(v-.5)*180;
        const gain=Math.cos(phase*Math.PI/180);
        return {phase,gain,flight:transit(gain)};
      }
      case "foil":
      case "strip": {
        const first=id==="foil", initial=first?29:54, final=first?54:82;
        const lost=Math.round((final-initial)*v);
        return {first,initial,final,lost,q:initial+lost};
      }
      case "leir": return {cooling:v};
      case "sps": return {delay:50*v};
      case "lhc": {
        const proton=mix(injection,6.8,v);
        return {v,proton,perNucleon:proton*82/208};
      }
      case "ip": {
        const b=2.4*v, r=Math.min(1,b/2);
        return {b,area:200*(Math.acos(r)-r*Math.sqrt(1-r*r))/Math.PI};
      }
      default: return {};
    }
  }

  // Keep the labels legible when the entire schematic fits a phone width.
  let labelFloor=0;
  function text(c,s,x,y,color=white,size=16,align="center"){
    label(c,s,x,y,{color,size:Math.max(labelFloor,size),align});
  }
  function stroke(c,x1,y1,x2,y2,color=line,w=1.4){
    traced(c,[[x1,y1],[x2,y2]],color,w);
  }
  function measure(c,x1,x2,y,color){
    stroke(c,x1,y,x2,y,color);
    for(const x of [x1,x2])stroke(c,x,y-5,x,y+5,color);
  }
  function axis(c,x1,x2,y){
    stroke(c,x1,y,x2,y,line);
    arrow(c,x2,y,0,line,7);
  }
  function wave(c,x0,x1,y,height,phase,cycles,color){
    const points=Array.from({length:85},(_,i)=>[
      mix(x0,x1,i/84),y-height*Math.sin(tau*(cycles*i/84-phase))
    ]);
    traced(c,points,color,2);
  }

  // Cross sections are in drawing units. The clock deliberately stretches the
  // process being taught (capture, extraction, etc.), not the speed of light.
  const unit=x=>clamp(x,0,1);
  const ramp=(t,start,end)=>ease((t-start)/(end-start));
  const cycle=(t,period)=>frac(t/period)*period;
  const turnsPerSecond=1/8;
  const slots=[0,.16,.32,.48]; // fractions of one sector, four example bunches
  const sectorTime=1/(8*turnsPerSecond);
  function rect(c,x,y,w,h,color,fill="22"){
    c.fillStyle=color+fill;
    c.fillRect(x,y,w,h);
    c.strokeStyle=color;
    c.lineWidth=1;
    c.strokeRect(x,y,w,h);
  }
  function pipe(c,x1,x2,y,r){
    stroke(c,x1,y,x2,y,rail,2*r);
    for(const side of [-1,1])stroke(c,x1,y+r*side,x2,y+r*side,line,1);
  }
  function coil(c,x,y,w,h,color){
    for(const side of [-1,1]){
      const top=y+side*10-(side<0?h:0);
      rect(c,x,top,w,h,color,"42");
      for(let i=4;i<w-1;i+=5)stroke(c,x+i,top+1,x+i,top+h-1,color+"a0",1.2);
    }
  }
  function packet(c,x,y,color,r=1){
    c.save();
    c.translate(x,y);
    c.scale(r,r);
    c.fillStyle=color+"38";
    c.beginPath();
    c.ellipse(0,0,9,5,0,0,tau);
    c.fill();
    for(const [dx,dy] of [[-5,-1],[-2,2],[3,-2],[5,1]])disc(c,dx,dy,1.8,color);
    particle(c,0,0,2.8,color);
    c.restore();
  }
  function guide(c,x,y,x2,y2,color=muted){
    stroke(c,x,y,x2,y2,color,1.5);
    arrow(c,x2,y2,Math.atan2(y2-y,x2-x),color,6);
  }
  // Each chart reserves a margin for its numbered notes, including on mobile.
  function note(c,x,y,w,h,anchor,title,body){
    const p=new Path2D();
    p.rect(x,y,w,h);
    inspect.region(c,p,title,body,null,null,anchor);
  }
  function source(c,t,{q}){
    text(c,"Pb + O₂  /  ECR",101,22);
    text(c,lang("분석 자석","Analyser"),276,22);
    const y=117;
    // Microwave feed, magnetic confinement coils, chamber and extraction slit.
    rect(c,23,60,141,114,line);
    rect(c,32,70,123,94,field,"0f");
    for(const s of [-1,1]){
      for(const x of [31,48,124,141])rect(c,x,s<0?47:162,12,25,field,"52");
      for(const x of [170,189]){
        const dy=s<0?-45:10;
        rect(c,x,y+dy,5,35,x===170?ion:muted);
      }
    }
    stroke(c,12,95,60,95,line,17);
    wave(c,9,75,95,5,t*1.2,4,field);
    for(let k=0;k<4;k++)orbit(c,95,117,53,11+k*9,field+"50");
    for(let i=0;i<11;i++){
      const a=t*.8+i*4, x=97+Math.cos(a)*(18+i*3), py=y+Math.sin(a)*(13+i*2);
      disc(c,x,py,3.5,ion);
      const phase=frac(t*.85+i*.21), angle=5*i+phase*10;
      particle(c,x+(7+phase*8)*Math.cos(angle),py+7*Math.sin(angle),1.8,amber);
    }
    guide(c,171,95,200,95,cyan);
    rect(c,211,47,104,139,field,"15");
    for(let row=0;row<5;row++)for(let j=0;j<4;j++){
      const x=224+j*25,py=61+row*27;
      orbit(c,x,py,4,4,field+"85");
      disc(c,x,py,1,field);
    }
    for(const side of [-1,1])rect(c,340,y+(side<0?-70:11),8,59,muted,"56");
    // A change of analyser field brings a different q onto the exit axis.
    for(const charge of [28,29,30]){
      const pass=q===charge, color=pass?cyan:muted;
      const dy=(q-charge)*27;
      const at=u=>[118+u*(pass?290:220),y+dy*Math.pow(unit((118+u*(pass?290:220)-206)/132),2)];
      const points=Array.from({length:40},(_,k)=>at(k/39));
      traced(c,points,color+"9a",pass?2:1);
      for(let i=0;i<3;i++){
        const u=frac(t*.48+i/3+.107*charge);
        particle(c,...at(u),pass?3.5:2.3,color);
        if(!pass&&u>.94)orbit(c,340,y+dy,4,4,amber);
      }
    }
    text(c,"+"+q,386,93,cyan,18);
    guide(c,365,135,415,135,cyan);
    text(c,lang("마이크로파","Microwaves"),94,205,field);
    text(c,"Bρ = p / q",288,205,muted);
    stroke(c,15,225,425,225,line);
    text(c,"82 p⁺ + "+(82-q)+" e⁻  →  "+chargeName(q),207,253,cyan,18);
  }

  // RFQ: continuous emission converges to a sequence of bunches. In the
  // drift section only a gap gives a kick. At nominal phase each following
  // gap takes one equal beat to reach despite the increasing cell length.
  const cells=[146,170,201,239,284,336,395];
  function transit(gain){
    const time=[0], velocity=[24];
    for(let i=1;i<cells.length;i++){
      const speed=24+7*(i-1)*gain;
      velocity[i]=speed;
      time[i]=time[i-1]+(cells[i]-cells[i-1])/speed;
    }
    return {time,velocity};
  }
  function linac(c,t,{phase,gain,flight}){
    const y=102, beat=t*1.75;
    text(c,lang("RFQ · 집속","RFQ focus"),76,20);
    text(c,lang("가속 틈","RF gaps"),272,20);
    for(const side of [-1,1]){
      const edge=Array.from({length:100},(_,i)=>{
        const u=i/99;
        return [16+117*u,y+side*(41-27*u+3*Math.sin(u*34))];
      });
      traced(c,edge,line,6);
      traced(c,edge,muted,1);
    }
    for(let i=1;i<cells.length;i++){
      const a=cells[i-1]+3,b=cells[i]-3;
      for(const s of [-1,1]){
        const top=y+s*23-6;
        rect(c,a,top,b-a,12,field,"85");
        stroke(c,a+3,top+3,b-3,top+3,field,1.5);
        stroke(c,(a+b)/2,top+6+s*6,(a+b)/2,top+6+s*14,field,2);
      }
      if(i===2||i===6)measure(c,a-3,b+3,146,muted);
      if(i===cells.length-1)continue;
      const gap=cells[i], rf=Math.cos(tau*(beat-flight.time[i])+phase*Math.PI/180);
      c.save();
      c.globalAlpha=.15+.75*Math.abs(rf);
      stroke(c,gap,y-28,gap,y+28,amber,6);
      c.restore();
      if(Math.abs(rf)>.12)guide(c,gap-rf*9,54,gap+rf*9,54,amber);
    }
    for(let n=-6;n<=Math.ceil(flight.time.at(-1));n++){
      const age=n+frac(beat);
      if(age<0){
        for(let i=0;i<8;i++){
          const u=(age+5)/5;
          const x=16+130*u+(i-3.5)*mix(3.4,1.2,ease(u));
          if(x>13&&x<147)disc(c,x,y+Math.sin(2*i+n*4)*mix(27,3.4,ease(u)),2.3,cyan);
        }
      }else{
        const k=flight.time.findIndex(v=>v>age);
        if(k!==-1)packet(c,cells[k-1]+flight.velocity[k]*(age-flight.time[k-1]),y,cyan,1.05);
      }
    }
    text(c,lang("속도 증가 → 틈 간격 증가","Faster ions → longer cells"),213,167,muted,15);
    axis(c,18,226,253);
    const points=Array.from({length:81},(_,i)=>[35+i*2.1,253-54*Math.sin(Math.PI*i/80)]);
    traced(c,points,field,2);
    const x=119+phase*84/90;
    stroke(c,x,253,x,253-gain*54,amber,2);
    particle(c,x,253-gain*54,4,amber);
    for(const [a,b] of [[35,"−90°"],[119,"0°"],[203,"90°"]])text(c,b,a,272,muted,14);
    text(c,"φ = "+Math.round(phase)+"°",324,215,amber,19);
    text(c,"ΔK/qV = "+gain.toFixed(2),324,246,cyan,18);
  }

  function foil(c,t,{initial,q,lost,first}){
    const y=119;
    text(c,chargeName(initial),83,22,ion,18);
    text(c,first?lang("박막 1","Foil 1"):lang("박막 2","Foil 2"),220,22);
    text(c,chargeName(q),349,22,cyan,18);
    pipe(c,16,424,y,12);
    const sheet=[[227,42],[236,42],[213,194],[204,194]];
    traced(c,sheet,field,1.6,true);
    c.fillStyle=field+"55"; c.fill();
    for(let i=0;i<18;i++)stroke(c,227-i*1.3,44+i*8.3,235-i*1.3,48+i*8.3,field,1);
    // Magnified electron inventory. These rings are counters, not orbitals.
    for(const [x,charge,color] of [[86,initial,ion],[354,q,cyan]]){
      const count=82-charge;
      orbit(c,x,72,36,26,line);
      for(let k=0;k<count;k++){
        const radius=k<21?17:25, a=t*.5+tau*(k<21?k/21:(k-21)/32);
        disc(c,x+radius*1.35*Math.cos(a),72+radius*Math.sin(a),1.85,amber);
      }
      particle(c,x,72,7,color);
      stroke(c,x,98,x,106,muted);
      text(c,count+" e⁻",x,155,amber);
    }
    for(let j=0;j<4;j++){
      const u=frac(t*.32+j*.25), x=16+408*u;
      packet(c,x,y,x<220?ion:cyan);
      if(u<.5||u>.74||!lost)continue;
      const e=(u-.5)/.24;
      c.save(); c.globalAlpha=1-e*e;
      for(let k=0;k<lost;k++){
        const d=k%2?-1:1, a=k*2.4;
        const dx=48+Math.cos(a)*54,dy=d*(30+37*(1+Math.sin(a))*.5);
        stroke(c,220+dx*e*.78,y+dy*e*.78,220+dx*e,y+dy*e,amber+"88");
        disc(c,220+dx*e,y+dy*e,1.75,amber);
      }
      c.restore();
    }
    text(c,lang("제거 ","Lost ")+lost+" e⁻",220,212,amber,17);
    text(c,lang("자기 강성","Rigidity")+"   Bρ₂ / Bρ₁ = "+(initial/q).toFixed(3),214,257,white);
    stroke(c,42,235,398,235,line,3);
    stroke(c,42,235,42+356*initial/q,235,cyan,3);
  }

  // A race track with two straight sections of equal length. The cooler
  // follows exactly the same arc-length clock as the co-propagating ions.
  const straight=218, radius=50, perimeter=2*(straight+Math.PI*radius);
  function track(turn,dy=0){
    const a=frac(turn)*perimeter, r=radius+dy;
    if(a<straight)return [111+a,110-r];
    if(a<perimeter/2){
      const angle=(a-straight)/radius-Math.PI/2;
      return [329+r*Math.cos(angle),110+r*Math.sin(angle)];
    }
    if(a<perimeter/2+straight)return [329-(a-perimeter/2),110+r];
    const angle=(a-perimeter/2-straight)/radius+Math.PI/2;
    return [111+r*Math.cos(angle),110+r*Math.sin(angle)];
  }
  function leirState(t,cooling){
    const now=cycle(t,9);
    const capture=ramp(now,5.05,6.55);
    const energy=ramp(now,6.55,8.6);
    // Integral of smoothstep: continuous position and velocity through the ramp.
    const u=unit((now-6.55)/2.05);
    const extra=2.05*(u**3-.5*u**4)+Math.max(0,now-8.6);
    const turn=now*.31+extra*.29;
    const width=1-.89*cooling*ramp(now,.4,5);
    return {now,turn,width,capture,energy,pulses:Math.min(7,Math.floor(now/.7))};
  }
  // Use the same injection offset and nearest RF bucket on both canvases.
  function leirPosition(turn,capture,j,age,i){
    const start=-(j+1)*.7*.31+Math.min(age*.46,1)*(i/16-.5)*.8;
    const bucket=Math.round(start*2)*.5;
    return turn+mix(start,bucket+.009*Math.sin(i*5+j),capture);
  }
  function leir(c,t,{cooling}){
    const {now,turn,capture,energy,pulses,width}=leirState(t,cooling);
    text(c,"Linac3  "+pulses+"/7",85,20);
    text(c,now<5.05?lang("축적","Accumulation"):now<6.55?lang("RF 포획","RF capture"):lang("가속","Ramp"),308,20,white);
    const loop=Array.from({length:161},(_,i)=>track(i/160));
    traced(c,loop,rail,18);
    for(const d of [-10,10])traced(c,loop.map((_,i)=>track(i/160,d)),line,1.3);
    for(const side of [-1,1]){
      for(const i of [-1,0,1]){
        c.save();c.translate(side<0?111:329,110);
        c.rotate(i*.61);
        rect(c,side*50-8,-11,16,22,field,"44");
        c.restore();
      }
    }
    stroke(c,12,60,111,60,line,2);
    guide(c,73,47,108,47);
    // Count a pulse on arrival, not on launch.
    if(pulses<7)packet(c,mix(12,111,now/.7-pulses),60,cyan);
    coil(c,241,60,60,9,capture?amber:field);
    text(c,"RF",270,91,capture?amber:muted,14);
    for(const x of [128,171,214,257])coil(c,x,160,38,7,field);
    traced(c,[[327,187],[300,160],[135,160],[108,187]],amber+"90",1.5);
    // Electron beam enters and leaves via the angled solenoids.
    for(let i=0;i<17;i++){
      const a=frac(turn*perimeter/210+i/17);
      const x=322-210*a;
      const y=160+Math.max(0,Math.abs(x-217)-82);
      disc(c,x,y+4*Math.sin(i*7),2,amber);
    }
    guide(c,243,187,197,187,amber);
    text(c,"e⁻",167,188,amber,14);
    for(let j=0;j<pulses;j++){
      const age=now-.7*(j+1);
      const spread=13*(1-.89*cooling*ramp(age,0,2));
      for(let i=0;i<16;i++){
        const u=leirPosition(turn,capture,j,age,i);
        disc(c,...track(u,spread*Math.sin(i*9+j*17)),2.35,cyan);
      }
    }
    text(c,now<6.55?lang("전자 냉각","Cooling"):(4.2+67.8*energy).toFixed(1)+" MeV/u",203,115,cyan);
    // Transverse distribution before/after cooling.
    for(const [x,w] of [[84,1],[359,width]]){
      stroke(c,x-52,241,x+52,241,line);
      stroke(c,x,211,x,271,line);
      orbit(c,x,241,44*w,26*w,muted);
      for(let i=1;i<48;i++){
        const a=i*2.4+t*.36, r=w*Math.sqrt(i/48);
        disc(c,x+41*r*Math.cos(a),241+24*r*Math.sin(a),1.7,cyan);
      }
    }
    guide(c,157,228,278,228,cyan);
    text(c,lang("빔 폭","Spread")+" ×"+width.toFixed(2),218,253,muted,15);
  }

  function psState(t){
    const now=cycle(t,7);
    return {now,split:ramp(now,1.45,4.3),energy:ramp(now,.3,5.9)};
  }
  function ps(c,t){
    const {now,split,energy}=psState(t);
    text(c,lang("RF 전압","RF voltage"),82,19);
    text(c,(.072+5.828*energy).toFixed(2)+" GeV/u",286,19,cyan);
    // Two RF harmonics, with the second mode steadily replacing the first.
    const wells=[], profile=[];
    for(let x=32;x<=408;x++){
      const a=tau*(x-126)/188;
      const potential=(1-split)*Math.cos(a)-split*Math.cos(2*a);
      wells.push([x,123+32*potential]);
      let sum=0;
      for(const m of [126,314])for(const s of [-1,1]){
        const z=(x-m-s*47*split)/mix(21,13,split);
        sum+=Math.exp(-.5*z*z)*10.5/mix(21,13,split);
      }
      profile.push([x,246-36*sum]);
    }
    axis(c,22,55,59);
    stroke(c,32,59,408,59,line);
    traced(c,wells.map(([x,y],i)=>[x,59+(wells[Math.min(376,i+1)][1]-y)*9]),field,1.8);
    traced(c,wells,muted,2);
    for(const m of [126,314]){
      for(const s of [-1,1])for(let k=0;k<32;k++){
        const a=k*2.4+now*2.3,r=Math.sqrt((k+1)/32);
        const d=mix(42,19,split)*r*Math.cos(a);
        const x=m+s*47*split+d;
        const base=wells[Math.round(x)-32][1];
        disc(c,x,base-3-22*(1+r*Math.sin(a))*.58,2,s===1?cyan:ion);
      }
    }
    text(c,lang("번치 분할","Split")+"   2 → 4",216,185,white,16);
    axis(c,25,420,246);
    traced(c,profile,cyan,2);
    c.fillStyle=cyan+"24";c.fill();
    if(split>.96){
      measure(c,79,173,260,amber);
      text(c,"100 ns",126,275,amber,14);
    }
    text(c,lang("도착 시간","Arrival time"),333,267,muted,14);
  }

  function spsState(t,delay){
    const now=cycle(t,8);
    const slip=ramp(now,1.1,4.05), merge=ramp(now,4.1,5.35);
    return {now,slip,merge,shift:delay*slip,energy:ramp(now,5.35,7.6)};
  }
  function sps(c,t,{delay}){
    const {now,shift,merge,energy}=spsState(t,delay);
    const ready=delay===50, pitch=88, offset=shift*pitch/100;
    const moving=merge>0&&merge<1;
    const action=ready?lang("RF 재포획","RF recapture"):lang("간격 비교","Compare gaps");
    text(c,moving?action:lang("두 번치 열","Two trains"),92,20);
    text(c,"Δt = "+shift.toFixed(1)+" ns",294,20,amber);
    for(const [i,color] of [cyan,amber].entries()){
      const y=63+i*42;
      stroke(c,46,y,406,y,line);
      text(c,i?"B":"A",24,y,color);
      for(let j=0;j<4;j++){
        const x=64+j*pitch+i*offset;
        const gx=64+j*pitch+i*pitch/2;
        orbit(c,gx,199,10,15,line);
        c.setLineDash([3,4]);
        stroke(c,x,y,x,199,color+"69",1);
        c.setLineDash([]);
        // The top row retains the input positions, not a second set of ions.
        if(merge>0)orbit(c,x,y,9,5,color+"80");
        const split=(i?1:-1)*unit(1-offset/20)*6;
        packet(c,x,mix(y,199+split,merge),color);
      }
    }
    measure(c,64,152,43,muted);
    text(c,"100 ns",216,44,muted,14);
    const title=merge===0?lang("상대 위상 이동","Phase slip"):
      !ready?lang("미정렬 · 포획 전","Misaligned · no capture"):
      lang("가속","Ramp")+"  "+(5.9+170.6*energy).toFixed(1)+" GeV/u";
    if(!moving)text(c,title,216,151,white);
    axis(c,25,415,199);
    measure(c,64,64+offset,226,amber);
    measure(c,64+offset,152,226,cyan);
    text(c,shift.toFixed(1)+" / "+(100-shift).toFixed(1)+" ns",111,254,muted,15);
    text(c,merge===1&&ready?lang("8번치 · 50 ns","8 @ 50 ns"):lang("4 + 4 입력","4 + 4 in"),312,254,merge===1&&ready?cyan:muted,15);
  }

  function stationView(c,t,station){
    const rf=station.id===4;
    const f=frac(t/3), y=143;
    text(c,rf?lang("가속 공동","RF cavity"):lang("콜리메이터","Collimator"),220,26);
    stroke(c,22,y,414,y,line);
    arrow(c,414,y,0,cyan,8);
    if(rf){
      // The bunch crosses the gap near the positive field maximum.
      for(const side of [-1,1]){
        const h=side*52;
        traced(c,[[38,y+h],[153,y+h],[175,y+1.55*h],[265,y+1.55*h],[287,y+h],[402,y+h]],muted,3);
      }
      const e=Math.cos(tau*(f-.5)),dx=47*e;
      for(const row of [-1,1]){
        const a=y+row*44;
        stroke(c,220-dx,a,220+dx,a,amber,2);
        if(Math.abs(dx)>4)arrow(c,220+dx,a,e<0?Math.PI:0,amber,7);
      }
      for(let i=-2;i<=2;i++)particle(c,35+370*f+7*i,y,3,cyan);
      const energy=clamp((f-.36)/.28,0,1);
      text(c,lang("에너지","Energy"),99,250,white,16,"right");
      stroke(c,122,250,379,250,line,7);
      stroke(c,122,250,232+147*energy,250,cyan,7);
    }else{
      // One representative halo particle is intercepted by a jaw.
      for(const d of [-1,1]){
        stroke(c,188,y+d*47,253,y+d*47,muted,27);
        const v=Math.min(1,f*2.5);
        stroke(c,28,y+d*52,175,y+d*43,amber,1);
        if(v<1)particle(c,28+147*v,y+d*(52-9*v),3,amber);
        else if(f<.68)orbit(c,175,y+d*43,6+36*(f-.4),6+36*(f-.4),amber,2);
      }
      for(let i=0;i<22;i++)disc(c,26+375*frac(f+i/22),y+7*Math.sin(7*i),3.5,cyan);
      text(c,lang("빔 가장자리","Beam halo"),88,66,amber);
      text(c,lang("통과한 빔","Beam core"),343,181,cyan);
      text(c,lang("중심부는 틈을 통과합니다","The core passes through the gap"),220,250);
    }
    inspect.box(c,15,15,410,253,station.title,station.note);
  }


  // The slider supplies a ramp target. Field and momentum rise together;
  // the advance per turn does not scale with the (large) energy gain.
  const injection=0.450;
  function lhcState(t,target){
    const now=cycle(t,12);
    const u=ramp(now,4,10);
    const p=mix(injection,target,u);
    return {now,p,fieldFraction:p/6.8,perNucleon:p*82/208};
  }
  function injectionAge(now,i,j){
    return now-(1.22+i*1.55+j*.16);
  }
  function lhc(c,t,{proton,station}){
    if(station)return stationView(c,t,station);
    const {now,p,fieldFraction,perNucleon}=lhcState(t,proton);
    const x=115,y=137;
    text(c,now<4?lang("순차 주입","Injection"):now<10&&proton>injection?lang("가속","Ramp"):lang("궤도 유지","Coasting"),107,20);
    text(c,"Bρ = p / q",318,20);
    for(const [i,d] of [1,-1].entries()){
      const r=i?66:80, color=i?amber:cyan;
      const entry=y-d*r;
      pipe(c,15,x,entry,4);
      orbit(c,x,y,r,r,line,1.6);
      text(c,i?"TI8":"TI2",38,entry-16*d,color,14);
      arrow(c,88,entry,0,color,6);
      for(let j=0;j<8;j++){
        const a=(j+.5)*tau/8;
        c.save();c.translate(x,y);c.rotate(a);
        c.globalAlpha=.28+.72*fieldFraction;
        rect(c,r-4,-14,8,28,field,"88");
        c.restore();
      }
      for(let j=0;j<4;j++){
        const age=injectionAge(now,i,j);
        if(age< -1.1)continue;
        if(age<0)particle(c,mix(15,x,1+age/1.1),entry,3.3,color);
        else{
          const a=d*(tau*age*turnsPerSecond-Math.PI/2);
          particle(c,x+r*Math.cos(a),y+r*Math.sin(a),3.4,color);
        }
      }
      arrow(c,x+r,y,d*Math.PI/2,color,6);
    }
    for(const s of [-1,1])rect(c,x+73*s-13,y-8,26,16,amber,"48");
    text(c,"RF",x,y-16,amber);
    text(c,"ρ = const",x,y+12,muted,14);
    // The gap in a dipole grows brighter, not wider.
    pipe(c,228,412,92,13);
    coil(c,242,92,151,20,field);
    for(let j=0;j<7;j++){
      const bx=254+21*j;
      c.save();c.globalAlpha=.24+.76*fieldFraction;
      orbit(c,bx,92,7,7,field);
      disc(c,bx,92,1+2*fieldFraction,field);
      c.restore();
    }
    text(c,"B / Bₘₐₓ  "+Math.round(fieldFraction*100)+"%",319,143,field,15);
    for(const [i,color] of [field,cyan].entries()){
      const base=173+36*i;
      text(c,i?"pₚ":"B",235,base,color);
      stroke(c,256,base,399,base,line,4);
      stroke(c,256,base,256+143*fieldFraction,base,color,5);
    }
    text(c,"pₚ = "+p.toFixed(3)+" TeV/c",116,249,white,15);
    text(c,"p/A = "+perNucleon.toFixed(3),322,249,cyan,16);
    text(c,"× 82/208",276,273,muted,14);
    text(c,"TeV/c",376,273,cyan,14);
  }

  // Four sparse example trains around the ring. Each sector has the same
  // clock, but odd IP offsets see the other half of the pattern.
  function crossing(t,ip){
    if(filling)return filling.crossing(ip);
    const period=2*sectorTime;
    const u=frac((t/sectorTime-(ip-1))/2)*2;
    const nearby=[];
    let flash=0;
    for(const offset of slots){
      const dt=(frac((u-offset+1)/2)*2-1)*sectorTime;
      if(Math.abs(dt)<period*.34){
        for(const beam of injectionSites)nearby.push({bunch:{beam},local:beam.direction*dt/(period*.34)});
      }
      if(dt>=0)flash=Math.max(flash,1-dt/.22);
    }
    return {nearby,flash};
  }

  // Keep the shared cross sections intact; the PbPb palette can change in place.
  const sections=new Map(Object.values(collisionExperiments).map(e=>{
    const layers=e.layers.map(layer=>{
      const role=Object.keys(ink).find(key=>ink[key]===layer.color);
      return {...layer,get color(){return ink[role]??layer.color;}};
    });
    return [e.ip,{...e,layers}];
  }));
  function collision(c,t,{b,area},ip){
    const experiment=sections.get(ip);
    const {nearby,flash}=crossing(t,ip);
    const x0=22, w=396, axisY=90;
    const mid=x0+w*experiment.origin/640,scaleX=ip===5?.52:w/640;
    text(c,"IP"+ip+"  /  "+experiment.name,214,17,white,17);
    c.save();
    c.translate(mid,axisY);
    c.scale(scaleX,.52);
    c.translate(-experiment.origin,-125);
    drawLongitudinalLayers(c,experiment);
    c.restore();
    // At IP5 the beams share the narrow aperture all the way through HF.
    const hf=ip===5?cmsGeometry.calo.HF.at(-1)[0]*experiment.longitudinalScale*scaleX:0;
    const yAt=(x,d)=>{
      const dx=x-mid;
      const offset=ip===5?dx*.004+Math.sign(dx)*Math.max(0,Math.abs(dx)-hf)*.2:dx*.088;
      return axisY+d*clamp(offset,-14,14);
    };
    for(const beam of injectionSites){
      const d=beam.direction;
      for(const s of ip===5?[0]:[-1,1]){
        const path=Array.from({length:60},(_,i)=>{
          const x=x0+i*w/59;
          return [x,yAt(x,d)+s*3];
        });
        traced(c,path,beam.color+"80",.95);
      }
      const x=d>0?37:403;
      arrow(c,x,yAt(x,d),d>0?0:Math.PI,beam.color,7);
    }
    for(const {bunch,local} of nearby){
      const x=mid+local*w;
      if(x<x0||x>x0+w)continue;
      packet(c,x,yAt(x,bunch.beam.direction),bunch.beam.color,.8);
    }
    if(flash>0){
      c.save();c.globalAlpha=flash;
      orbit(c,mid,axisY,6+19*(1-flash),6+19*(1-flash),white,1.5);
      particle(c,mid,axisY,4,white);
      c.restore();
    }
    text(c,"B1 →",48,144,cyan,14);
    text(c,"← B2",383,144,amber,14);
    text(c,flash?lang("번치 교차","Crossing"):nearby.length?lang("번치 통과","In transit"):lang("빈 구간","Gap"),222,158,flash?white:muted,14);
    stroke(c,19,176,421,176,line);
    // Independent transverse geometry: an overlap is not a triggered event.
    const r=37, dx=b*r/2, center=119, y=233;
    for(const [sign,color] of [[-1,cyan],[1,amber]]){
      const x=center+sign*dx;
      orbit(c,x,y,r,r,color,1.5);
      c.fillStyle=color+"18"; c.fill();
      for(let i=0;i<208;i++){
        const a=i*2.4, dist=(r-1.3)*Math.sqrt(i/208);
        const px=x+dist*Math.cos(a), py=y+dist*Math.sin(a);
        const shared=Math.hypot(px-center+sign*dx,py-y)<r;
        disc(c,px,py,shared?1.57:1.28,shared?white:color+"bd");
      }
      stroke(c,x,191,x,y,muted,1);
      particle(c,x,y,2.6,color);
    }
    measure(c,center-dx,center+dx,190,white);
    text(c,"b / R = "+b.toFixed(2),303,214,white,16);
    text(c,lang("겹침 ","Overlap ")+area.toFixed(1)+"%",303,246,cyan,17);
  }

  // A single abort, slowed to show the empty gap BEFORE the first kick.
  const dumpCount=18;
  function dumpState(t){
    const now=cycle(t,8.8);
    const field=ramp(now,1.5,2.95);
    return {now,field,age:j=>now-3.12-j*.17};
  }
  function dump(c,t,{protection}){
    const {now,field:strength,age}=dumpState(t);
    text(c,protection?lang("허가 해제","Interlock"):lang("운전 종료","End of fill"),90,18);
    text(c,lang("키커 자기장","Kicker field"),310,18,amber);
    const x=u=>18+Math.min(4.55,u)*88;
    measure(c,x(1.5),x(3.12),36,cyan);
    text(c,"3 µs",192,54,cyan,14);
    for(let j=0;j<8;j++){
      for(const start of [.1,3.12])disc(c,x(start+.17*j),94,3.2,cyan);
    }
    axis(c,17,423,105);
    const linePoints=Array.from({length:90},(_,i)=>[x(i*.05),82-33*ramp(i*.05,1.5,2.95)]);
    traced(c,linePoints,amber,2);
    stroke(c,x(now),47,x(now),108,white);
    particle(c,x(now),82-33*strength,3.6,amber);
    text(c,now<1.5?lang("순환","Circulating"):now<3.12?lang("빈 구간 · 상승","Abort gap · rise"):age(dumpCount-1)<1.65?lang("P6 추출","P6 extraction"):lang("흡수 완료","Absorbed"),200,126,white,15);
    const path=[[14,225],[75,225],[155,207],[238,171],[304,171]];
    pipe(c,14,280,225,4);
    traced(c,path,line,9);
    traced(c,path,cyan,1.4);
    for(const [i,name] of ["MKD","MSD","MKB"].entries()){
      const [x,y]=path[i+1];
      coil(c,x-19,y,38,9,i?field:amber);
      text(c,name,x,y+(i===1?-33:35),white,15);
    }
    for(const r of [51,46,34,21,8])orbit(c,361,203,r,r,r>40?muted:line,r===46?3:1);
    text(c,"TDE",361,271);
    // Dilution pattern in the transverse plane, not a literal trajectory.
    const spot=j=>{
      const r=40-19*j/dumpCount,a=2.7+j*.6;
      return [361+r*Math.cos(a),203+r*Math.sin(a)];
    };
    const paint=[];
    for(let j=0;j<dumpCount;j++){
      const f=age(j);
      if(f<-.38)continue;
      if(f>=1.65){
        paint.push(spot(j));
        disc(c,...spot(j),7,amber+"60");
        particle(c,...spot(j),3,amber);
      }else{
        const u=(f+.38)/.38;
        if(f<0)particle(c,mix(14,75,u),225,3.5,cyan);
        else{
          const nodes=[...path.slice(1),spot(j)], seg=f/1.65*4;
          const k=Math.floor(seg);
          const p=nodes[k].map((v,i)=>mix(v,nodes[k+1][i],seg-k));
          particle(c,...p,3.4,cyan);
        }
      }
    }
    if(paint.length>1)traced(c,paint,amber,1.3);
    if(now<1.5)for(let j=0;j<4;j++)particle(c,14+261*frac(now*.75+j*.25),225,3,cyan);
  }

  // For CMS the gate models one published HLT condition after L1
  // acceptance. Failing it stops only this path, not other triggers.
  const read=lang("판독","Readout"), store=lang("저장","Store");
  const flows={
    CMS:{period:8,labels:["L1",read,lang("사건 조립","Builder"),"HLT",store],
      notes:[leadReadout.CMS.notes[0],
      lang("검출기는 L1 판단을 기다리는 동안 교차별 데이터를 잠시 보관합니다. 승인이 오면 해당 교차의 데이터를 읽어서 사건 조립 장치로 보냅니다.","Front-end buffers retain crossing data while L1 decides. After an accept, readout sends the matching fragments to the event builder."),
      leadReadout.CMS.notes[1],leadReadout.CMS.notes[2],
      lang("이 조건을 만족하면 예시 경로에서 기록할 사건으로 선택합니다. 실패해도 다른 경로로 저장될 수 있고, 저장된 사건도 분석에서 추가 선별을 거칩니다.","A match selects the event on this example path. Even if it fails, another path may accept it, and later analyses apply further cuts.")]},
    ATLAS:{period:5,labels:["L1",read,"HLT",store],notes:[
      leadReadout.ATLAS.notes[0],
      lang("L1 승인에 맞춰 같은 교차의 데이터를 읽습니다. 관심 영역은 HLT가 먼저 살펴볼 위치입니다.","On L1 accept, read out the matching crossing. The region of interest guides the HLT search."),
      leadReadout.ATLAS.notes[1],leadReadout.ATLAS.notes[2]]},
    LHCb:{period:5,labels:["HLT1",lang("버퍼","Buffer"),"HLT2",store],notes:[
      leadReadout.LHCb.notes[0],leadReadout.LHCb.notes[1],
      lang("보정된 검출기 정보를 사용해 HLT2가 궤적을 다시 맞춥니다.","HLT2 reconstructs tracks with updated detector calibrations."),
      leadReadout.LHCb.notes[2]]},
    ALICE:{period:6,labels:["TPC","GPU",lang("압축","Compress"),lang("디스크","Disk")],notes:[
      leadReadout.ALICE.notes[0],
      lang("GPU가 시간 프레임 안에서 같은 입자에서 온 신호를 찾아 궤적으로 묶습니다.","A GPU finds related signals in a time frame and groups them into tracks."),
      leadReadout.ALICE.notes[1],leadReadout.ALICE.notes[2]]},
    kalman:{period:12,labels:[lang("시드","Seed"),lang("예측","Predict"),lang("히트 선택","Match"),lang("갱신","Update"),lang("재적합","Refit")],
      notes:[
      lang("세 층의 히트가 같은 하전 입자에서 왔다고 가정합니다. 자기장 안에서 세 점의 휘어짐과 방향으로 초기 운동량을 추정해 시드를 만듭니다.","Start by assuming three hits belong to one charged particle. Their direction and curvature in the magnetic field give a seed momentum estimate."),
      lang("자기장에서 예상되는 경로를 따라 다음 층의 위치를 예측합니다. 물질에서 여러 번 산란하면 예측이 더 불확실해집니다. 파란 막대는 예측의 표준편차를 위아래로 표시합니다.","Propagate the track through the magnetic field to the next layer. Multiple scattering in material adds uncertainty. The blue bar shows one predicted standard deviation on either side."),
      lang("측정값에서 예측값을 빼면 잔차 r입니다. 여기서는 r²/(P+R)이 9보다 작은 히트를 남깁니다. 여러 개가 통과하면 각각을 붙인 후보를 비교할 수 있습니다.","The residual r is the measured minus the predicted position. This example keeps hits with r²/(P+R) below 9. Multiple compatible hits can generate competing track candidates."),
      lang("예측 분산 P와 측정 분산 R을 비교해 K=P/(P+R)를 구합니다. 예측 위치에 K와 잔차의 곱을 더합니다. 측정이 더 정밀할수록 새 위치는 히트에 가까워집니다.","Compare prediction variance P with measurement variance R to obtain K=P/(P+R). Add K times the residual to the prediction. A more precise measurement pulls the new estimate closer to the hit."),
      lang("다음 층에서도 예측과 갱신을 반복합니다. 히트 수와 적합도 등으로 겹치는 후보를 정리하고, 채택한 히트를 다시 맞춥니다. 바깥층 정보로 안쪽 추정도 개선할 수 있습니다.","Repeat prediction and update through successive layers. Resolve duplicate candidates using hit counts and fit quality, then refit the selected hits. Outer information can refine inner estimates in a backward pass.")
    ]}
  };

  function flowPhase(flow,t,step,paused){
    if(step<0){
      if(t===0&&paused&&flow.run)return .9;
      if(t===0&&paused)return flow===cmsLab.lessons.analysis.flow?2.95:flow.labels.length-.1;
      return frac(t/flow.period)*flow.labels.length;
    }
    // Hold the result when a step is opened while paused.
    return step+(paused&&t===0 ? .90 : frac(t/3));
  }

  function pipeline(c,{phase},flow){
    const step=Math.floor(phase);
    flow.labels.forEach((name,i)=>{
      const x=55+i*110;
      if(i<3){
        stroke(c,x+9,228,x+99,228,line,2);
        arrow(c,x+99,228,0,muted,6);
      }
      orbit(c,x,228,6,6,i<=step?cyan:line,2);
      if(i===step)disc(c,x,228,3,cyan);
      inspect.box(c,x-51,209,102,71,name,flow.notes[i],()=>chooseStep(i));
    });
    if(step<3)particle(c,55+110*phase,228,4,cyan);
    else orbit(c,385,228,7+6*frac(phase),7+6*frac(phase),cyan,1);
  }

  // One crossing (BX) is followed through each operation. Packet counts
  // and travel times are illustrative, not detector occupancies or latency.
  function readoutDetail(c,flow,step,f,match,top){
    const u=Math.min(1,f*1.22), color=match?cyan:amber;
    const row=(x,y,w,h,ink)=>{
      c.strokeStyle=ink;
      c.lineWidth=1.6;
      c.strokeRect(x-w/2,y-h/2,w,h);
    };
    c.save();
    c.translate(0,top);
    if(step===flow.labels.length-1){
      const frame=flow===flows.ALICE;
      text(c,frame?lang("압축 프레임","Compressed frame"):lang("사건","Event"),frame?102:80,27);
      text(c,frame?lang("디스크","Disk"):lang("저장소","Storage"),352,27);
      const end=match?352:216;
      stroke(c,80,85,end,85,color,2);
      if(!match)text(c,"×",232,85,amber,29);
      for(let i=0;i<3;i++)row(352,61+i*24,92,19,match&&u===1&&i===1?cyan:muted);
      for(let i=-1;i<=1;i++)disc(c,mix(80,end,u)+i*12,85,4,color);
      text(c,match?lang("기록","Write"):lang("이 경로에서는 기록하지 않음","No write on this path"),220,138,color);
    }else if(flow===flows.ALICE){
      text(c,lang("신호 묶음","Clusters"),94,25);
      text(c,lang("압축 데이터","Compressed data"),343,25);
      for(let i=0;i<4;i++)for(let j=0;j<5;j++){
        disc(c,mix(39+27*j,321+11*j,u),mix(53+22*i,69+11*i,u),3,i%2?amber:cyan);
      }
      arrow(c,226,85,0,muted,9);
    }else if(flow===flows.LHCb){
      text(c,lang("선별한 사건","Selected events"),98,24);
      text(c,lang("임시 버퍼","Temporary buffer"),326,24);
      for(let i=0;i<4;i++){
        const y=55+i*24;
        row(326,y,103,19,line);
        stroke(c,82,y,270,y,line);
        const x=mix(83,326,clamp(u*1.9-i*.30,0,1));
        stroke(c,x-22,y,x+22,y,cyan,9);
      }
    }else{
      text(c,lang("교차별 버퍼","Crossing buffer"),119,22);
      text(c,lang("판독","Readout"),360,22);
      for(let i=0;i<3;i++){
        const y=52+i*39;
        row(114,y,123,32,i===1?cyan:line);
        text(c,["BX − 1","BX","BX + 1"][i],114,y,i===1?cyan:muted);
      }
      stroke(c,177,91,358,91,cyan,2);
      for(const i of [-1,0,1])disc(c,mix(198,358,u)+i*11,91,4,cyan);
      row(358,91,78,48,muted);
    }
    c.restore();
  }

  // One longitudinal half-section keeps both HF faces on the same z scale.
  // ZDC is outside this camera; the single input does not specify which side fired.
  function cmsForward(c,inputs,phase,detail){
    const origin=[220,224],scale=10.3,step=Math.floor(phase),u=stageProgress(phase);
    const early=detail&&step<3;
    const title=detail?[
      lang("빠른 신호로 먼저 판단","Decide from fast signals"),lang("교차별 버퍼","Crossing buffer"),
      lang("같은 교차","Same crossing"),null,lang("저장소","Storage")
    ][step]:lang("HLT · 최소 편향 조건","HLT · Minimum bias")+" / 2023";
    text(c,"CMS r–z · "+title,220,134);
    const selected=early?(step===0?["ecal","hcal","dt"]:["pixel","strip","ecal","hcal"]):undefined;
    cmsSection.paint(c,"rz",{origin,scale,clip:[8,146,424,78],context:true,selected});
    const {calo,mb,barrel}=cmsGeometry;
    const [[z,r],[,R],[Z]]=calo.HF;
    const {seg,vector,cross,dot,ring}=motionKit(c);
    const at=(z,r)=>[origin[0]+z*scale,origin[1]-r*scale];
    seg(at(-Z,0),at(Z,0),muted,1);
    if(early){
      const hits=[
        [at(-calo.EB[1][0]/2,calo.EB[0][1]),ink.measurement],
        [at(calo.HB[1][0]/2,calo.HB[0][1]),amber],
        step===0?[at(0,mb[2]),ink.muon]:[at(0,barrel.at(-1)[0]),cyan]
      ];
      hits.forEach(([p,color],i)=>{
        dot(p,color,3.5);
        ring(p,4+4*frac(u+i/3),color,1.3);
      });
    }
    for(const [i,side] of [-1,1].entries()){
      const on=!early&&inputs[i],color=on?cyan:muted,x=220+side*161;
      const hit=at(side*(z+Z)/2,(r+R)/2);
      text(c,i?"HF+":"HF−",x,166,color,17);
      seg([x,179],at(side*(z+Z)/2,R),color,1.3);
      if(on){
        const front=at(side*z,(r+R)/2);
        seg(origin,front,cyan,1.8);
        const [a,b]=at(side*z,R);
        rect(c,a,b,side*(Z-z)*scale,(R-r)*scale,cyan,"86");
        particle(c,mix(origin[0],hit[0],u),mix(origin[1],hit[1],u),3.5,cyan);
      }else if(!early)cross(hit,amber,4.5);
      // Axis breaks and outward arrows, not additional calorimeters beside HF.
      for(const d of [7,12]){
        const a=origin[0]+side*(Z*scale+d);
        seg([a-2,228],[a+2,220],muted);
      }
      vector([220+side*149,224],[220+side*210,224],muted,1,1.3);
      text(c,"ZDC",x,203,!early&&inputs[2]?white:muted,15);
    }
    dot(origin,white,3);
  }

  // Replay a single operation below the section, clear of the step controls.
  function cmsReadoutDetail(c,step,u,match){
    const {seg,vector}=motionKit(c);
    if(step===0){
      for(const [i,label] of [lang("열량계","Calorimeter"),lang("뮤온","Muon")].entries()){
        const y=244+i*29,color=i?ink.muon:amber;
        text(c,label,138,y,color,16,"right");
        seg([151,y],[217,258],line);
        vector([151,y],[217,258],color,unit(u*1.8));
      }
      orbit(c,241,258,22,22,cyan,2);
      text(c,"L1",241,258);
      vector([263,258],[333,258],cyan,unit((u-.56)/.44));
      text(c,lang("승인","Accept"),383,258,u>.56?cyan:muted);
    }else if(step===1){
      ["BX − 1","BX","BX + 1"].forEach((label,i)=>{
        const x=51+85*i,color=i===1?cyan:muted;
        rect(c,x-40,235,80,28,color,"16");
        text(c,label,x,249,color);
      });
      const x=mix(136,367,u);
      stroke(c,136,273,367,273,line);
      for(const d of [-1,0,1])disc(c,x+d*10,273,3.5,cyan);
      text(c,read,367,249,white);
    }else if(step===2){
      rect(c,307,234,120,49,cyan,"14");
      text(c,lang("사건 1개","One event"),367,249);
      ["Si","ECAL","HCAL"].forEach((name,i)=>{
        const color=[cyan,ink.measurement,amber][i],start=44+i*91;
        text(c,name,start,249,color);
        const x=mix(start,331+i*36,unit(u*1.4-(2-i)*.2));
        stroke(c,x-12,272,x+12,272,color,9);
      });
    }else{
      const color=match?cyan:amber,end=match?380:221;
      text(c,"#42",38,252);
      stroke(c,66,252,end,252,color,2);
      for(let i=0;i<3;i++)rect(c,345,232+i*15,76,12,match&&u===1&&i===1?cyan:muted,"21");
      for(const d of [-1,0,1])disc(c,mix(79,end,u)+d*10,252,3.5,color);
      if(!match)text(c,"×",242,252,amber,24);
      text(c,match?lang("기록","Write"):lang("이 경로에서는 기록하지 않음","No write on this path"),192,276,color);
    }
  }

  function cmsReadout(c,{inputs,match,phase,focused}){
    const data=leadReadout.CMS;
    const {labels,notes}=flows.CMS;
    const step=Math.floor(phase);
    for(let i=0;i<5;i++){
      const x=44+i*88;
      const active=phase>=i&&(i<4||match);
      if(i<4)stroke(c,x,56,x+88,56,i===3&&!match?line:cyan,1.5);
      if(i===1){
        for(const d of [-1,1]){
          traced(c,[[x-40,56],[x,56+d*18],[x+40,56]],cyan,1.3);
          if(phase>.55&&phase<1.45){
            const dx=(phase-1)*88;
            disc(c,x+dx,56+d*18*(1-Math.abs(dx)/40),3,amber);
          }
        }
      }
      disc(c,x,56,8,surface);
      orbit(c,x,56,8,8,active?cyan:line,1.6);
      if(active)disc(c,x,56,4,cyan);
      inspect.box(c,x-40,30,80,79,labels[i],notes[i],()=>chooseStep(i));
    }
    const x=44+88*Math.min(phase,match?4:3.48);
    if(!match)text(c,"×",362,55,amber,24);
    if(phase<4&&(match||phase<3.4))particle(c,x,56,4,white);
    const descriptions=[lang("하드웨어 판단","Hardware decision"),lang("같은 교차의 데이터 읽기","Read matching fragments"),lang("한 사건으로 묶기","Build one event"),lang("소프트웨어 조건 검사","Software selection"),match?lang("기록 대상","Selected"):lang("이 경로에서 제외","Rejected on this path")];
    text(c,descriptions[Math.floor(phase)],220,15,white);
    stroke(c,16,121,424,121);
    const detail=focused&&step!==3;
    cmsForward(c,inputs,phase,detail);
    if(detail){
      cmsReadoutDetail(c,step,stageProgress(phase),match);
      inspect.box(c,16,126,408,156,labels[step],notes[step]);
      return;
    }
    const help=[
      lang("음의 빔 축 방향에 있는 전방 열량계가 에너지 침적을 측정합니다. 이 예시는 반대편 HF 신호와의 동시성을 요구합니다.","The forward calorimeter on the negative side samples energy deposits. This example requires a coincidence with the opposite HF."),
      lang("양의 빔 축 방향 전방 열량계의 신호입니다. 양쪽 HF가 같은 교차에서 반응해야 이 예시의 동시 조건을 만족합니다.","This is the forward calorimeter on the positive side. Both HF detectors must respond in the same crossing for this example coincidence."),
      lang("영도 열량계는 빔 방향으로 직진하는 중성자를 검출합니다. 이 예시에서는 어느 한쪽에서 중성자가 하나 이상 검출돼야 합니다.","Zero-degree calorimeters detect neutrons continuing along the beam direction. At least one neutron is required on either side here.")];
    ["HF−","HF+","ZDC ≥ 1 n"].forEach((name,i)=>{
      const x=[28,84,170][i],color=inputs[i]?cyan:amber;
      text(c,name,x,245,inputs[i]?white:muted,16);
      text(c,inputs[i]?"1":"0",x,271,color,19);
      if(i<2)text(c,"∧",i?114:56,271,muted);
      const zone=new Path2D();
      zone.rect(x-(i===2?55:26),233,i===2?110:52,53);
      if(i===2){
        for(const a of [5,357])zone.rect(a,187,78,43);
      }else{
        zone.rect(i?325:5,150,110,37);
        zone.rect(i?330:83,205,27,20);
      }
      inspect.region(c,zone,name,help[i],null,null,[[20,166],[420,166],[20,203]][i]);
    });
    const color=match?cyan:amber;
    guide(c,207,271,254,260,color);
    orbit(c,278,259,23,23,color,1.8);
    text(c,"AND",278,259,white,17);
    guide(c,302,259,316,259,color);
    if(match)particle(c,302+14*frac(phase),259,3,color);
    text(c,match?lang("통과","Pass"):lang("불충족","No match"),366,259,color,16);
    note(c,226,232,79,55,[239,240],"AND · PbPb 2023",data.key);
    note(c,306,232,130,55,[420,237],lang("경로 판정","Path decision"),notes[4]);
  }

  function trigger(c,t,state,ip){
    if(ip===5)return cmsReadout(c,state);
    const flow=flows[ports[port][0]];
    pipeline(c,state,flow);
    const step=Math.floor(state.phase), f=frac(state.phase);
    if(state.focused&&(step===3||step===(ip===2?2:1))){
      readoutDetail(c,flow,step,f,true,24);
      return;
    }
    if(ip===1){
      text(c,state.focused&&step===2?lang("HLT · 관심 영역 검사","HLT · Inspect region"):lang("L1 · 후보 방향","L1 · Candidate direction"),220,21);
      for(let i=0;i<=10;i++)stroke(c,34+22*i,49,34+22*i,181);
      for(let i=0;i<=6;i++)stroke(c,34,49+22*i,254,49+22*i);
      for(const [x,y] of [[2,4],[4,2],[7,4],[1,1],[9,3],[6,1],[7,1],[6,2]]){
        disc(c,45+22*x,60+22*y,x>=6&&y<=2?6:3,x>=6&&y<=2?amber:muted);
      }
      const box=[[166,71],[210,71],[210,115],[166,115],[166,71]];
      traced(c,box,cyan,2);
      traced(c,[[210,71],[328,64],[385,64]],line);
      traced(c,[[210,115],[328,159],[385,159]],line);
      text(c,"RoI",357,112,cyan,21);
      if(state.focused&&step===2){
        const x=166+44*f;
        stroke(c,x,71,x,115,amber,3);
        particle(c,x,71+44*f,3,white);
      }else{
        const u=(state.focused?f:frac(t/5))*4, i=Math.floor(u);
        particle(c,mix(box[i][0],box[i+1][0],u-i),mix(box[i][1],box[i+1][1],u-i),4,cyan);
      }
    }else if(ip===8){
      const refit=state.focused&&step===2;
      text(c,refit?lang("보정 후 궤적 재구성","Refit after calibration"):lang("신호로부터 궤적 재구성","From hits to tracks"),220,21);
      for(let i=0;i<7;i++)stroke(c,58+i*54,52,58+i*54,184);
      for(const d of [-1,1]){
        const hits=Array.from({length:7},(_,i)=>[58+i*54,108+d*(5+i*4+i*i*.85)]);
        const color=d===1?amber:cyan;
        if(refit){
          c.setLineDash([3,4]);
          traced(c,hits.map(([x,y],i)=>[x,y+d*(6+i)]),muted,1.5);
          c.setLineDash([]);
        }
        traced(c,hits,color,1.6);
        const f=frac(t/3)*6, i=Math.floor(f);
        for(const [x,y] of hits)disc(c,x,y,4,color);
        particle(c,58+54*f,mix(hits[i][1],hits[i+1][1],f-i),4,white);
      }
      text(c,"GPU",44,202,cyan);
      text(c,"CPU",279,202,cyan);
    }else{
      if(state.focused&&step===1){
        text(c,lang("GPU · 신호를 궤적으로","GPU · Signals to tracks"),220,21);
        for(const dir of [-1,1]){
          const points=Array.from({length:9},(_,i)=>[52+i*42,116+dir*(6+i*i*.9)]);
          const n=1+Math.floor(9*f), color=dir<0?amber:cyan;
          traced(c,points.slice(0,n),color,2);
          points.forEach(([x,y],i)=>disc(c,x,y,4,i<n?color:muted));
        }
        return;
      }
      text(c,lang("TPC · 연속 판독","TPC · Continuous readout"),220,21);
      // Two abstract readout channels. Time frames cut the stream,
      // not the individual pulse groups or nuclear interactions.
      const x=37+366*(state.focused?f:frac(t/6));
      for(const [row,color] of [[0,cyan],[1,amber]]){
        const y=82+41*row;
        stroke(c,37,y,403,y,line);
        for(let i=0;i<60;i++){
          const px=43+i*6;
          const group=(i+row*14)%23;
          if(group<5||group===12||group>18)continue;
          disc(c,px,y,3,px<=x?color:muted);
        }
      }
      for(let j=0;j<=3;j++){
        const left=37+j*122;
        stroke(c,left,50,left,178,muted);
        if(j<3)text(c,"T"+(j+1),left+61,165,muted);
      }
      stroke(c,x,48,x,147,white,2);
      axis(c,37,410,188);
      text(c,"t",420,188,muted);
    }
  }

  // One clock for continuous playback, single-step replay and pause.
  // The top 46 units belong to the keyboard-accessible HTML step bar.
  function objectView(c,f,phase){
    const i=Math.floor(phase),u=frac(phase),L=lang;
    const ease=x=>x*x*(3-2*x);
    const advance=(step,delay=0,end=.76)=>ease(clamp((i+u-step-delay)/(end-delay),0,1));
    const pulse=advance(i);
    const word=(s,x,y,color=white,size=15)=>text(c,s,x,y,color,size);
    const dot=(x,y,color=cyan,r=4)=>particle(c,x,y,r,color);
    const ring=(x,y,r,color=cyan,w=1.5)=>orbit(c,x,y,r,r,color,w);
    const seg=(x,y,a,b,color=line,w=1.4)=>stroke(c,x,y,a,b,color,w);
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    function dashed(fn){
      c.save();c.setLineDash([4,4]);fn();c.restore();
    }
    const hot=(x,y,w,h,j)=>inspect.box(c,x,y,w,h,f.labels[j],f.notes[j],()=>chooseStep(j));
    const cross=(x,y,r=6)=>{
      seg(x-r,y-r,x+r,y+r,amber,2.5);
      seg(x+r,y-r,x-r,y+r,amber,2.5);
    };
    function beam(points,amount,color=cyan,width=2.6,head=false){
      if(amount<=0)return;
      const k=Math.min(amount,1)*(points.length-1);
      const n=Math.min(Math.floor(k),points.length-2),[x,y]=points[n],[a,b]=points[n+1];
      const tip=[mix(x,a,k-n),mix(y,b,k-n)];
      traced(c,[...points.slice(0,n+1),tip],color,width);
      if(head)arrow(c,...tip,Math.atan2(b-y,a-x),color,8);
      else if(amount<1)dot(...tip,color,4.5);
    }
    function arc(x1,y1,x2,y2,bow=0){
      return Array.from({length:33},(_,j)=>{
        const a=j/32;
        return [mix(x1,x2,a),mix(y1,y2,a)-4*bow*a*(1-a)];
      });
    }
    function guides(xs){
      xs.forEach(x=>{rect(x-3,76,6,131,field+"44");seg(x,76,x,207);});
    }
    function track(){
      const xs=[36,104,172,274,389],seed=[[36,180],[104,147],[172,129]];
      guides(xs);
      const pos=b=>132-b.r*14, next=143-f.z*18;
      const steady=arc(36,180,172,129,7.5);
      word(L("시드","Seed"),101,60,muted);
      word("L4",274,60,muted);
      word("L5",389,60,muted);
      beam(steady,advance(0));
      seed.forEach(([x,y],j)=>dot(x,y,cyan,3+3*advance(0,.14*j)));
      if(i===0){
        dashed(()=>seg(36,180,172,129,muted));
        ring(104,147,10+pulse*3,amber);
        word("s₀",134,177,amber);
      }
      if(i>=1){
        const range=advance(1)*42;
        rect(266,132-range,16,range*2,cyan+"29");
        for(const y of [132-range,132+range])seg(260,y,288,y,cyan,2);
        dashed(()=>beam(arc(172,129,274,132,4),advance(1),muted));
      }
      if(i>=2){
        for(const b of f.branches){
          const y=pos(b),pass=b.chi<9,selected=b===f.best;
          const color=!pass?amber:i<3?cyan:selected?cyan:muted;
          if(pass)beam(arc(172,129,274,y,5),advance(2),color,selected?2.8:1.8);
          if(pass&&i>=3){
            const pred=143-b.x*18;
            dashed(()=>beam([[274,y],[389,pred]],advance(3,0,.45),color,1.5));
            seg(389,pred,389,mix(pred,next,advance(3,.35)),color,2);
            if(!selected&&advance(3)>.8)cross(372,pred,5);
          }
          if(pass)dot(274,y,color,5);else cross(274,y);
          word(b.id,300,y-(pass?9:2),color);
        }
      }
      if(i>=3)dot(389,next,cyan,6);
      if(i>=4){
        const back=[389,next],smooth=[274,132-14*f.smooth];
        beam([back,smooth,seed[2],seed[1],seed[0]],advance(4),ion,2.4,true);
        ring(...smooth,10,ion);
        if(i===5)beam([...steady,smooth,back],pulse,cyan,3.8);
      }
      hot(15,84,165,117,0);hot(250,69,66,130,2);hot(351,81,72,120,3);
    }

    function muon(){
      const xs=[232,311,390], ys=[120,108,103];
      const delta=f.pull*9;
      word("Si",76,61,muted);
      word("Fe",171,61,muted);
      word(L("뮤온 챔버","Muon system"),321,61,muted);
      guides([32,57,82,107,132]);
      rect(158,78,26,126,field+"77");
      xs.forEach((x,j)=>{
        const y=ys[j],a=4-j;
        for(let k=0;k<4;k++){
          const xx=x+8*(k-1.5);
          seg(xx,78,xx,204,line);
          dot(xx,y-a*(k-1.5)*.5,ink.muon,2.5+2*advance(0,(4*j+k)*.04));
        }
        beam([[x-19,y+1.2*a],[x+19,y-1.2*a]],advance(1,.10*j),ink.muon,4);
      });
      if(i<2){
        dot(315,155,muted,4);
        if(i===1&&pulse>.5)cross(315,155);
      }
      if(i>=2)beam(arc(232,120,390,103,3.5),advance(2),ink.muon,2.8);
      const end=120+delta;
      const inner=arc(22,193,132,137+delta,6);
      if(i>=3){
        beam(inner,advance(3,0,.4));
        for(const j of [3,10,17,24,31])dot(...inner[j],cyan);
        dashed(()=>beam([[132,137+delta],[232,end]],advance(3,.35),cyan));
        seg(232,120,232,end,amber,2);
        if(!f.ok&&pulse>.6)cross(232,end,7);
        if(f.ok)ring(232,123,12,cyan);
      }
      if(i>=4&&f.ok)beam([...inner,[232,120],[311,108],[390,103]],advance(4),cyan,3.5);
      if(i===4&&!f.ok)ring(232,end,10+12*pulse,amber);
      if(i===5){
        const x=316,y=173;
        if(f.ok)beam([[x-12,y],[x-4,y+8],[x+14,y-10]],pulse,cyan,3);
        else cross(x,y,10*pulse);
      }
      hot(15,78,128,126,3);hot(209,78,200,126,1);
    }

    function electron(){
      const out=128,cy=out-10-f.loss*3;
      guides([32,65,98,146,180,213]);
      word("Tracker",121,61,muted);word("ECAL",275,61,muted);
      const start=arc(16,174,113,146,4);
      const core=arc(113,146,261,cy,-(out-cy)/4),gamma=[[113,146],[261,out]];
      beam(start,advance(0));
      for(const j of [5,16,27])dot(...start[j],cyan);
      if(i>=1){
        beam(core,advance(1),cyan);
        dashed(()=>beam(gamma,advance(1),amber,2.5));
        dot(113,146,amber,5);
        word("γ",226,out+17,amber);word("e⁻",225,cy-5,cyan);
      }
      for(let k=0;k<13;k++)rect(263,76+k*10,21,8,line);
      if(i>=2){
        for(const [y,e,color] of [[cy,f.core,cyan],[out,f.loss,amber]]){
          rect(264,y-5,advance(2)*e*.77,10,color);
          dot(262,y,color);
        }
        c.strokeStyle=white;c.lineWidth=1.6;
        c.strokeRect(255,cy-10,44,(out-cy+22)*advance(2));
        if(i===2)word("SC",354,130,white,21);
      }
      if(i>=3){
        word("GSF",364,61,muted);
        for(const [y,w,label,col] of [[113,1-f.weight,"2 GeV",cyan],[176,f.weight,"12 GeV",amber]]){
          word(label,364,y-19,muted,14);
          rect(316,y,96,10,line);rect(316,y,96*mix(.5,w,advance(3)),10,col);
        }
        if(i>=4)ring(262,cy,8+5*advance(4),cyan,2);
        if(i===5)beam(core,pulse,ion,3.5);
      }
      hot(20,76,206,130,1);hot(249,76,49,135,2);hot(309,76,113,132,3);
    }

    function photon(){
      const ys=[99,121,143,165,187];
      word("γ",40,65,amber);word("ECAL",255,61,muted);
      guides([61,104,148,192]);
      const end=f.converted?108:233;
      beam([[18,143],[end,143]],advance(0),amber,2.8,true);
      if(i===1&&!f.converted)dot(18+215*pulse,143,amber,5);
      if(i>=1&&f.converted){
        ring(108,143,8,amber);
        for(const sign of [-1,1]){
          const pts=arc(108,143,233,143+sign*29,sign*7);
          beam(pts,advance(1),cyan);
          for(const j of [10,22])dot(...pts[j],cyan);
          word(sign===1?"e⁺":"e⁻",202,143+sign*47,cyan);
        }
      }
      ys.forEach((y,k)=>{
        const e=f.cells[k],w=e*4.5*advance(2);
        rect(242,y-10,28,20,line);
        if(e&&i>=2){
          rect(242,y-10,28,20,cyan+"55");
          rect(282,y-7,w,14,cyan);
          word(e,298+w,y,white,14);
        }
      });
      if(i>=3){
        const span=f.width*22*advance(3);
        for(const y of [143-span,143+span])dashed(()=>seg(232,y,420,y,amber,1.6));
        word("±σ",380,61,amber);
      }
      if(i===4)ring(f.converted?108:35,143,18*pulse,ion,2);
      if(i===5)beam([[228,86],[228,201]],pulse,amber,3);
      hot(13,83,202,122,1);hot(235,82,185,129,3);
    }

    function hadron(){
      word("Si",58,61,muted);word("ECAL",141,61,muted);word("HCAL",216,61,muted);
      guides([23,46,69,92]);
      for(let k=0;k<8;k++){
        const y=80+k*16;
        rect(129,y,23,14,line);rect(191,y,49,14,line);
      }
      if(f.track){
        const track=arc(12,180,103,136,6);
        beam(track,advance(0));
        for(const j of [4,12,20,28])dot(...track[j]);
        rect(129,127,23,14,cyan);
        dashed(()=>beam(arc(103,136,215,126,3),advance(2),cyan,2));
      }
      for(const y of [112,128,144])rect(191,y,49*advance(0),14,amber);
      rect(191,184,20,14,muted);
      if(i>=2)cross(224,191);
      const cal=mix(f.ecal+f.raw,f.E,advance(1));
      word(i<4?"GeV":"PF",344,61,muted);
      const bar=(label,y,value,color)=>{
        word(label,275,y,color);
        rect(297,y-6,122,12,line);
        rect(297,y-6,3.8*value,12,color);
      };
      bar("p",97,f.p*advance(0),cyan);
      bar("E",134,cal*advance(0),amber);
      if(i>=3){
        const x=297+3.8*f.p;
        dashed(()=>seg(x,83,x,145+advance(3)*50,white));
      }
      if(i>=4){
        bar("Σ",185,0,line);
        const k=advance(4),w=3.8*f.ch*k;
        rect(297,179,w,12,cyan);
        rect(297+w,179,3.8*f.n*k,12,amber);
        if(i===5)beam([[297,201],[297+3.8*(f.ch+f.n),201]],pulse,ion,2);
      }
      hot(10,76,150,134,2);hot(178,76,67,134,1);hot(252,77,172,136,4);
    }

    function jet(){
      const X=phi=>220+phi*170;
      const y=135;
      if(i>=4){
        for(let k=0;k<f.rho*2;k++){
          const x=14+(k*113)%412,b=72+(k*k*13+k*37)%132;
          dot(x,b,muted,1.65*advance(4));
        }
      }
      seg(14,y,425,y,line);
      word("φ",415,114,muted);
      const merge=advance(2);
      for(const [j,p]of f.inputs.entries()){
        const x=mix(X(p.phi),X(f.jets[0].phi),j===2?0:merge);
        if(j<2&&merge===1)continue;
        const r=Math.sqrt(p.pt)*2.2*advance(0,j*.16);
        dot(x,y,j===2?amber:cyan,r);
        if(i<2||j===2&&i<3)word(p.id,x,j===1?172:100,j===2?amber:cyan);
      }
      if(i===1){
        beam([[X(-.6),y],[X(-.42),y]],pulse,white,3);
        word("ΔR = 0.18",179,61,cyan);
      }
      if(i>=2){
        for(const [j,p]of f.jets.entries()){
          const x=X(p.phi),col=j===0?cyan:amber;
          if(j&&i<3)continue;
          const radius=68*advance(3,j*.17);
          ring(x,y,radius,col,1.6);
          const pt=p.pt-f.sub*advance(5);
          if(pt>0){
            dot(x,y,col,Math.sqrt(pt)*2.2*merge);
            word(p.id,x,y-34,col);
          }else cross(x,y,14);
        }
      }
      hot(30,64,177,141,2);hot(250,64,143,141,4);
    }

    function met(){
      const scale=2.55,origin=[169,137],colors=[cyan,amber,ink.muon];
      const point=(x,y)=>[origin[0]+x*scale,origin[1]-y*scale];
      seg(26,137,319,137);seg(169,53,169,209);
      word("x",324,152,muted);word("y",151,63,muted);
      let sx=0,sy=0;
      const join=advance(2), flip=advance(3);
      f.vectors.forEach(([x,y],j)=>{
        const ok=j<f.used.length,col=ok?colors[j]:muted;
        word(["e⁻","h⁺","μ⁻"][j],378,77+j*34,col);
        if(!ok){cross(405,77+j*34);return;}
        const from=point(sx*join,sy*join),to=point(sx*join+x,sy*join+y);
        if(i===1)dashed(()=>beam([from,[to[0],from[1]],to],pulse,col,1.4));
        beam([from,to],advance(0,.13*j),col,2.8,true);
        sx+=x;sy+=y;
      });
      const tip=point(sx,sy),opposite=point(-sx,-sy);
      if(i>=2)dashed(()=>beam([origin,tip],advance(2,.35),white,2,true));
      if(i>=3){
        beam([origin,opposite],flip,ion,3.4,true);
        word("MET",377,185,ion);
        if(i===4)dashed(()=>beam([opposite,[opposite[0],origin[1]],origin],pulse,ion,1.5));
        if(i===5)ring(...opposite,5+6*pulse,ion,2);
      }
      hot(347,56,74,102,0);hot(48,55,259,154,Math.max(1,i));
    }

    c.save();
    ({track,muon,electron,photon,charged:hadron,neutral:hadron,jet,met})[f.key]();
    seg(12,218,428,218);
    word(f.math[i],220,237,muted,16);
    word(f.results[i],220,266,cyan,20);
    hot(12,220,416,62,i);
    c.restore();
  }

  function reco(c,t,{sample,layer,kalman,phase:fitPhase,event,lesson}){
    if(lesson)return objectView(c,lesson,fitPhase);
    if(kalman)return kalmanView(c,fitPhase);
    const origin=[138,144],scale=15.6;
    layers(c,origin,scale);
    const {rays,project,polar,cells}=cmsBarrel(c,origin,scale,event);
    const phase=delay=>paused&&t===0?1:unit((t-delay)/.36);
    const {seg,dot,ring,sweep}=motionKit(c,layer,phase(0));
    for(const {sample:p,legs,link,signals,hits,ecal,hcal,chambers,phi} of rays){
      const selected=p===sample;
      const path=new Path2D();
      const anchors=[...signals,{r:140/scale,phi}].filter(h=>h.r*scale>5);
      for(const side of [-1,1])for(const h of side<0?anchors:anchors.reverse()){
        const r=h.r*scale;
        path.lineTo(...polar(r,h.phi+side*Math.min(.26,9/r)));
      }
      path.closePath();
      inspect.region(c,path,p.tag+" · "+p.name,p.signals+" "+p.link+" "+p.estimate,null,null,polar(85,phi));
      c.save();
      c.globalAlpha=selected ? .55+.45*phase(0) : .72;
      if(p.track){
        // Solid fit in silicon, dashed association up to the matching signal.
        if(layer>=1)sweep(legs[0],project,white,selected?phase(0):1,1.6);
        if(layer>=2)sweep(link,project,white,selected?phase(.22):1,1.7,[3,2]);
        for(const h of hits)dot(project(h),selected?cyan:white,h.pixel?.65:1.1);
        if(selected&&layer>=1){
          const head=pointOnTrack(legs[0],hits.at(-1).s*frac(t/3));
          particle(c,...project(head),2.6,amber);
        }
      }
      const cluster=layer<1?0:selected?phase(.10):1;
      for(const [hit,color] of [[p.ecal&&ecal,cyan],[p.hcal&&hcal,amber]])if(hit){
        const center=cells(p,hit,color,cluster);
        if(selected&&layer>=2)ring(center,7*phase(.24),white,1.3);
      }
      if(p.muon){
        // Small ionisation deposits, not a calorimeter shower.
        for(const h of [ecal,hcal])dot(project(h),ink.muon,1.9);
        for(const h of chambers){
          const [x,y]=project(h),dx=3*Math.cos(h.dir),dy=-3*Math.sin(h.dir);
          if(layer>=1)seg([x-dx,y-dy],[x+dx,y+dy],ink.muon,3);
          dot([x,y],white,1.8);
        }
      }
      c.restore();
      const [x,y]=polar(132,phi);
      text(c,p.tag,x,y,selected?white:muted,selected?19:16);
      if(selected){
        stroke(c,x-6,y+10,x+6,y+10,cyan,2);
        const scan=frac(t/3)*signals.length;
        if(!p.track||layer===0||layer===3)ring(project(signals[Math.floor(scan)]),4+5*frac(scan),white,1.5);
      }
    }
    dot(origin,white,2);
    stroke(c,282,26,282,262,line);
    const {tag,symbol,track,ecal,hcal,muon}=sample;
    const heading=[lang("히트","Hits"),lang("궤적·묶음","Fits"),lang("연결","Links"),symbol][layer];
    text(c,tag+" / "+heading,297,38,white,layer===3?21:17,"left");
    const hit=lang("히트","Hit"),cluster=lang("클러스터","Cluster");
    const rows=[
      [lang("트래커","Tracker"),track&&(layer?lang("궤적","Track"):hit),white],
      ["ECAL",ecal?(layer?cluster:lang("셀","Cell")):muon&&lang("소량","Small"),cyan],
      ["HCAL",hcal?(layer?cluster:lang("셀","Cell")):muon&&lang("소량","Small"),amber],
      [lang("뮤온실","Muon"),muon&&(layer?lang("짧은 궤적","Segments"):hit),ink.muon]
    ];
    rows.forEach(([name,status,color],i)=>{
      const y=76+52*i;
      stroke(c,297,y-17,432,y-17,line);
      text(c,name,297,y,muted,15,"left");
      text(c,status||"—",429,y+19,status?color:muted,16,"right");
    });
  }

  function layers(c,[cx,cy],scale){
    const {calo,coil,mb,sector}=cmsGeometry;
    const edges=[0,calo.EB[0][1],calo.HB[0][1],coil[0],coil[1],mb.at(-1)/Math.cos(sector/2)].map(r=>r*scale);
    const items=[
      [lang("실리콘 트래커","Silicon tracker"),lang("하전 입자가 실리콘 층을 지나며 전하를 남깁니다. 여러 층의 측정 위치인 히트를 연결해 자기장 속 곡률과 횡운동량을 추정합니다. 칼만 필터 보기에서 히트 선택 과정을 따라가세요.","Charged particles release charge in the silicon layers. Fits to their measured positions give curvature and transverse momentum. Open Kalman filter to follow hit selection.")],
      ["ECAL",lang("전자와 광자가 전자기 샤워를 만듭니다. 여러 결정에 나뉘어 남은 에너지를 묶고 안쪽 궤적과 비교해 입자를 구별합니다.","Electrons and photons generate electromagnetic showers. Energy deposits across crystals are clustered and compared with inner tracks to help separate the two.")],
      ["HCAL",lang("강입자는 흡수체의 원자핵과 반응해 샤워를 만듭니다. 에너지 침적과 연결되는 궤적이 있는지 확인해 중성 강입자 후보를 구별합니다.","Hadrons interact with nuclei in the absorber to form showers. Association with a charged track helps distinguish neutral hadron candidates.")],
      [lang("솔레노이드 · 3.8 T","Solenoid · 3.8 T"),lang("초전도 코일이 강한 축 방향 자기장을 만듭니다. 같은 전하량이라면 횡운동량이 작을수록 궤적이 더 많이 휩니다.","The superconducting coil creates a strong axial magnetic field. At fixed charge magnitude, tracks with less transverse momentum curve more strongly.")],
      [lang("뮤온 검출기","Muon chambers"),lang("뮤온은 열량계에 비교적 적은 에너지만 남기고 바깥까지 도달합니다. 뮤온 검출기의 짧은 궤적과 안쪽 트래커의 궤적을 비교합니다.","Muons can reach the outer chambers while depositing little calorimeter energy. Short outer segments are compared with inner tracks.")]
    ];
    items.forEach(([name,body],i)=>{
      const ring=new Path2D(),a=edges[i],b=edges[i+1];
      ring.arc(cx,cy,b,0,tau);
      if(a){ring.moveTo(cx+a,cy);ring.arc(cx,cy,a,0,tau);}
      inspect.region(c,ring,name,body,null,null,i===3?[cx,cy-(a+b)/2]:null);
      if(i!==3)inspect.box(c,289,61+52*(i===4?3:i),148,48,name,body);
    });
  }

  // Local scalar projection for teaching the update, not a CMS track fit.
  // P and R are variances in the same arbitrary transverse coordinate.
  function kalmanView(c,phase){
    const step=Math.floor(phase), f=phase-step;
    const {notes}=flows.kalman;
    const P=9,R=4,K=P/(P+R), residual=6, rejected=-14, corrected=K*residual;
    const chi2=r=>(r*r/(P+R)).toFixed(2);
    const predicted=114, y=predicted-4*residual, fit=predicted-4*corrected;
    const names=[
      lang("시드 · 초기 방향","Seed · initial direction"),
      lang("전파 · 예측 분산 P","Propagation · variance P"),
      lang("잔차와 히트 선택","Residual and hit selection"),
      lang("칼만 이득 K","Kalman gain K"),
      lang("궤적 재적합","Track refit")
    ];
    names.forEach((name,i)=>{
      inspect.box(c,2+88*i,3,84,45,name,notes[i],()=>chooseStep(i));
    });
    const xs=[36,100,164,235,315,399], hits=[188,155,131,y,91,102];
    const seed=xs.slice(0,3).map((x,i)=>[x,hits[i]]);
    const all=[...seed,[235,fit],[315,92],[399,101]];
    xs.forEach((x,i)=>{
      stroke(c,x,62,x,207,line);
      for(const v of [67+(i*47)%119,204-(i*27)%95]){
        if(Math.abs(v-hits[i])>21&&i!==3)orbit(c,x,v,2.7,2.7,line,1);
      }
      disc(c,x,hits[i],4,i<3?cyan:amber);
    });
    const other=predicted-4*rejected;
    orbit(c,235,other,4,4,amber,2);
    traced(c,seed,cyan,2.3);
    if(step===0)particle(c,36+128*f,mix(188,131,f)-19*f*(1-f),4,white);
    c.setLineDash([4,4]);
    traced(c,[[164,131],[235,predicted]],cyan,1.6);
    c.setLineDash([]);
    if(step===1)particle(c,164+71*f,mix(131,predicted,f),4,cyan);
    const weight=step<3?0:step===3?Math.min(1,f*1.5):1;
    const sigma=4*Math.sqrt(P*(1-K*weight));
    const center=mix(predicted,fit,weight);
    stroke(c,235,center-sigma,235,center+sigma,cyan,3);
    for(const sign of [-1,1])stroke(c,229,center+sign*sigma,241,center+sign*sigma,cyan,2);
    orbit(c,235,predicted,4,4,cyan,1.7);
    if(step>=2){
      const near=step===2?Math.min(1,2*f):1;
      const far=step===2?clamp(2*f-1,0,1):1;
      stroke(c,251,predicted,251,mix(predicted,y,near),amber,2);
      stroke(c,251,predicted,251,mix(predicted,other,far),muted,1.5);
      if(step===2)particle(c,251,f<.5?mix(predicted,y,near):mix(predicted,other,far),3,white);
      text(c,"r = +6",262,110,amber,15,"left");
      text(c,"−14",253,other,muted,15,"left");
      if(far>.7)for(const d of [-1,1])stroke(c,229,other+d*6,241,other-d*6,muted,2);
    }
    if(step>=3){
      traced(c,[[164,131],[235,center]],cyan,2.4);
      disc(c,235,center,4,white);
    }
    if(step===4){
      traced(c,all,cyan,2.4);
      const u=5*(1-f),i=Math.min(4,Math.floor(u));
      particle(c,mix(xs[i],xs[i+1],u-i),mix(all[i][1],all[i+1][1],u-i),4,white);
    }
    const lines=[
      [lang("세 히트로 시작","Seed from three hits"),lang("점 → 방향과 곡률","Hits → direction and curvature")],
      [lang("다음 층의 위치 예측","Predict the next crossing"),"P = 9   ·   R = 4"],
      ["χ² = r² / (P + R)",chi2(residual)+" < 9   /   "+chi2(rejected)+" > 9"],
      ["K = P / (P + R) = "+K.toFixed(2),"Δx = K × 6 = +"+corrected.toFixed(2)],
      [lang("바깥층에서 안쪽으로","From outer to inner layers"),lang("전체 히트로 궤적 보정","Refit with all selected hits")]
    ];
    text(c,lines[step][0],220,231,white,18);
    text(c,lines[step][1],220,263,cyan,17);
    inspect.box(c,16,57,167,152,names[0],notes[0]);
    inspect.box(c,184,57,38,152,names[1],notes[1]);
    inspect.box(c,223,57,55,152,names[2],notes[2]);
    inspect.box(c,224,88,22,42,names[3],notes[3]);
    inspect.box(c,282,57,137,152,names[4],notes[4]);
    inspect.box(c,28,215,384,64,names[step],notes[step]);
  }

  function register(c,id,state,ip){
    if(id==="trigger"&&ip!==5){
      const box=(x,y,w,h,title,body)=>inspect.box(c,x,y,w,h,title,body);
      const name=ports[port][0], data=leadReadout[name];
      if(state.focused){
        const i=Math.floor(state.phase);
        box(13,9,414,193,flows[name].labels[i],flows[name].notes[i]);
      }else{
        data.notes.slice(0,2).forEach((note,i)=>box(...[[15,9,260,187],[276,9,152,187]][i],data.topics[i],note));
      }
      return;
    }
    const s=ions.find(v=>v.id===id);
    function part(x,y,w,h,ax,ay,name,info){
      note(c,x,y,w,h,[ax,ay],name,typeof info==="number"?s.notes[info]:info);
    }
    switch(id){
      case "source":
        part(6,5,190,211,198,39,"ECR",0);
        part(200,5,235,211,416,39,"Bρ",1);
        part(8,219,424,65,416,248,"Pb²⁹⁺",2);
        break;
      case "linac":
        part(5,5,130,139,124,42,"RFQ",2);
        part(136,5,290,146,414,42,lang("드리프트 튜브","Drift tubes"),1);
        part(12,154,416,130,414,170,"ΔK / qV",0);
        break;
      case "foil":
      case "strip":
        part(8,5,126,178,145,43,"Pb +"+state.initial,0);
        part(141,10,145,208,269,42,lang("전자 이탈","Electron loss"),state.first?2:1);
        part(295,8,135,185,418,43,lang("출구 전하","Exit charge"),state.first?1:2);
        part(8,223,425,58,417,257,"Bρ",lang("박막을 통과할 때 운동량은 거의 그대로지만, 전자를 잃을수록 전하가 커져 같은 자기장에서도 더 많이 휩니다.","The momentum barely changes. Losing electrons raises the charge, so the same field bends the beam more."));
        break;
      case "leir":
        part(11,6,193,78,191,24,"Linac3",s.intro);
        part(221,4,204,86,406,28,lang("RF 포획","RF capture"),2);
        part(24,92,390,111,407,151,lang("전자 냉각","Cooling"),0);
        part(15,206,408,71,415,216,lang("에미턴스","Emittance"),1);
        break;
      case "ps":
        part(10,7,419,85,413,24,"h → 2h",1);
        part(10,94,419,102,408,180,lang("RF 버킷","RF bucket"),0);
        part(10,201,419,75,412,209,"100 ns",2);
        break;
      case "sps":
        part(9,10,421,110,415,23,"A / B",0);
        part(9,120,421,61,415,144,lang("상대 지연","Relative delay"),1);
        part(9,182,421,96,416,234,"50 ns",2);
        break;
      case "lhc":
        part(6,6,205,220,191,37,"TI2 / TI8",lang("주입 키커로 두 이송선의 빔을 서로 다른 링에 차례로 넣습니다. 주입이 끝난 뒤 가속을 시작합니다.","Kickers inject the beams into separate rings in succession. Acceleration follows injection."));
        part(213,6,217,219,414,35,"Bρ",lang("RF 전기장이 에너지를 공급합니다. 자석은 운동량에 맞춰 자기장을 올려 궤도 반경을 일정하게 유지합니다.","The RF field supplies energy. The dipoles increase their field with momentum to hold the bending radius fixed."));
        part(9,228,420,55,417,233,"82 / 208",0);
        break;
      case "ip":
        part(10,2,419,103,415,23,"IP"+ip,ports.find(p=>p[1]===ip)[2]);
        part(10,107,419,63,416,164,lang("번치 교차","Bunch crossing"),lang("위는 빔 축을 따라 자른 검출기입니다. 섬광은 두 번치가 만나는 순간입니다. 아래는 한 쌍의 핵을 빔 방향에서 본 별도 예시입니다.","Above: a detector cut along the beam, with a flash at each crossing. Below: a separate end-on example of one nuclear pair."));
        part(11,179,198,104,36,201,lang("핵의 겹침","Overlap"),0);
        part(215,181,210,98,414,204,"b / R",2);
        break;
      case "dump":
        part(12,8,416,110,413,26,lang("빔 허가","Beam permit"),leadDump.notes[0]);
        part(146,31,150,102,134,51,"3 µs",leadDump.key);
        for(const [j,name] of ["MKD","MSD","MKB"].entries()){
          part(39+j*81,145,76,125,32+j*79,162-6*j,name,leadDump.notes[j===2?2:1]);
        }
        part(298,143,136,140,416,154,"TDE",leadDump.notes[2]);
    }
  }
  function sceneTime(id,t,paused){
    if(t!==0||!paused)return t;
    return ({leir:7.9,ps:5.7,sps:7,lhc:10.5,ip:.04,dump:6.7})[id]||0;
  }
  const views={trigger,reco,dump,source,linac,foil,leir,ps,strip:foil,sps,lhc,ip:collision};
  function draw(id,t,state,ip){
    const plate=drawing(byId("ionView"),440,288);
    if(!plate)return;
    labelFloor=Math.min(18.5,13/plate.cssScale);
    ({cyan,amber,ion,line,muted,field,white,surface,rail}=ink);
    inspect.begin(plate.context);
    if(cmsLab.lessons[id])drawCMS(plate.context,id,state,text);
    else{
      views[id](plate.context,t,state,ip);
      if(!state.station&&!state.lesson)register(plate.context,id,state,ip);
    }
    inspect.finish(plate.context);
  }
  return {flows,flowPhase,setting,chargeName,draw,sceneTime,turnsPerSecond,sectorTime,slots,crossing,
    leirState,leirPosition,psState,spsState,lhcState,injectionAge,dumpState,dumpCount};
})();
