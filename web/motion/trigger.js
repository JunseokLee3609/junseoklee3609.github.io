// A quarter section keeps the interaction point and all four endcap stations
// in one projection. Use the same metre scale on both axes, even on a phone.
function triggerLayout(w,id){
  const scale=(w-38)/11.05;
  // Include the full 7.84 m muon envelope and the moving particle at its edge.
  const origin=[12,Math.round(45+7.9*scale)];
  const readout=origin[1]+36;
  const offset=readout-(id==='quality'?80:0);
  return {origin,scale,offset,height:offset+280};
}

function triggerSection(c,w,id,s,stage,t,{origin,scale}){
  const {path,seg,vector,text,dot,ring,phase}=motionKit(c,stage,t);
  const {cyan,amber,muted,white,rail,line,surface,ion,measurement}=ink;
  const {stations,hits,path:track}=s.view;
  const quality=id==='quality',lut=id==='lut';
  const matching=id==='hlt'&&stations[0].used!==null;
  const project=p=>[origin[0]+p.z*scale,origin[1]-p.r*scale];
  const center=(str,x,y,col,bold=false,size=12)=>text(str,x,y,col,'center',bold,size);
  const progress=phase(0);
  // Let the muon spend half of its flight in the station stack, not the barrel.
  const flight=progress<.5?progress*1.18:.59+(progress-.5)*.82;
  const distance=track.at(-1).s*flight;
  const head=pointOnTrack(track,distance);
  const reached=station=>station.hit&&station.hit.s<=distance;
  const stationColors=stations.map(station=>{
    if(station.used===null)return null;
    return station.used&&reached(station)?cyan:null;
  });
  const clip=[origin[0],39,11.08*scale,origin[1]-39];
  seg(origin,[w-12,origin[1]],line,1);
  cmsSection.paint(c,'rz',{origin,scale,clip,stationColors});
  text('CMS · r–z',10,12,white,'left',true,13);
  let title='L2 → L3';
  if(quality)title='mode '+s.mode+' · '+s.bits;
  else if(lut)title='mode 15 · 1111';
  else if(s.status[1]==='미실행')title='L1 seed';
  else if(matching)title='L1 매칭 예 · '+s.stations+'곳';
  else if(s.status[1]==='참조 누락')title='L2 참조 누락';
  text(title,10,31,cyan,'left',true,w<300?11:12);

  // Fan the labels out on narrow screens; leaders still end on the actual CSC.
  const labels=stations.map(station=>origin[0]+station.z*scale);
  for(let i=labels.length-2;i>=0;i--){
    labels[i]=Math.min(labels[i],labels[i+1]-31);
  }
  for(const [i,station] of stations.entries()){
    const [x,top]=project({z:station.z,r:station.hi});
    const labelX=labels[i];
    const active=stationColors[i],color=active||muted;
    center('ME'+(i+1),labelX,12,color,!!active,w<310?11:12);
    if(quality)center(s.bits[i],labelX,29,color,true,13);
    const from=quality?37:22;
    const leader=[[labelX,from],[x,top-5],[x,top-1]];
    path(leader,surface,3.5);
    path(leader,active||line,active?1.6:1,station.used===false?[2,3]:[]);
  }

  c.save();c.beginPath();c.rect(4,39,w-8,origin[1]-32);c.clip();
  const guide=track.map(project);
  path(guide,surface,3.3);
  path(guide,muted,1.25,[3,4]);
  const trail=track.filter(p=>p.s<distance).map(project);
  const tip=project(head);
  trail.push(tip);
  path(trail,surface,5);path(trail,amber,2.6);
  // Adjacent pairs refer to azimuth differences, not angles in this r–z view.
  if(lut)for(const [i,color] of [cyan,ion,measurement].entries()){
    const a=stations[i],b=stations[i+1];
    if(reached(a))seg(project(a.hit),reached(b)?project(b.hit):tip,color,3);
  }
  if(id==='hlt'&&s.status[1]!=='미실행'&&phase(2)>0){
    for(const hit of hits){
      if(hit.s>phase(2)*hits.at(-1).s)break;
      dot(project(hit),surface,2.75);dot(project(hit),measurement,1.75);
    }
  }
  if(progress>0&&progress<1)particle(c,...tip,4.8,amber);
  else if(progress===1)vector(project(track.at(-15)),tip,amber,1,2.5,6);
  for(const [i,station] of stations.entries()){
    if(!reached(station)||station.used===null)continue;
    const point=project(station.hit),r=w<330?4.1:5.3;
    if(station.used&&progress<1){
      const duration=Math.min(track.at(-1).s*.09,track.at(-1).s-station.hit.s);
      const pulse=(distance-station.hit.s)/duration;
      if(pulse<1)ring(point,r+6*pulse,cyan,1.6*(1-pulse));
    }
    dot(point,surface,r+2.2);
    if(station.used)dot(point,stationColors[i],r);
    else ring(point,r-.6,muted,1.8);
  }
  c.restore();
  dot(origin,surface,5);dot(origin,white,3.1);
  const y=origin[1]+16;
  text('IP',10,y,white,'left',true);
  text('+z',w-10,y,muted,'right');
  const muon=project(track.at(-1));
  text('μ',w-9,clamp(muon[1]-3,47,y-23),amber,'right',true,15);
  if(quality||matching){
    const noHit=stations.filter(st=>!st.hit).map(st=>stations.indexOf(st)+1);
    if(noHit.length){
      center('단면 교차 없음 · ME '+noHit.join(', '),w/2,y,muted,false,w<300?10:12);
    }else{
      const left=w/2-48;
      dot([left,y],cyan,4.4);text(matching?'매칭':'사용',left+10,y,white);
      ring([left+58,y],4,muted,1.6);text(matching?'미매칭':'미사용',left+68,y,muted);
    }
  }else if(lut){
    for(const [i,color] of [cyan,ion,measurement].entries()){
      const x=w/2+(i-1)*Math.min(125,(w-54)/3);
      const angle=(s.raw[i]/60).toFixed(2);
      center(['1–2','2–3','3–4'][i]+'  '+angle+'°',x,y,color,true,w<300?10:w<360?11:12);
    }
  }else{
    center('μ · 엔드캡 궤적 예',w/2,y,muted);
  }
  seg([10,y+9],[w-10,y+9],rail);
}

function drawTrigger(c,w,id,s,stage,t,layout){
  triggerSection(c,w,id,s,stage,t,layout);
  c.save();
  c.translate(0,layout.offset);
  drawTriggerReadout(c,w,id,s,stage,t);
  c.restore();
}

function drawTriggerReadout(c,w,id,s,stage,t){
  const {text,seg,path,dot,ring,vector,cross,bar,at,phase,sweep}=motionKit(c,stage,t);
  const {cyan,amber,ion,measurement:green,white,muted,surface,line,rail}=ink;
  const left=10,right=w-10,span=right-left,mid=w/2;
  const center=(str,x,y,color,bold,size)=>text(str,x,y,color,'center',bold,size);
  const end=(str,y,color,bold)=>text(str,right,y,color,'right',bold);
  const part=(u,a,b)=>clamp((u-a)/(b-a),0,1);
  const signal=(points,col,u,d=2,dash=[])=>{if(u>0)sweep(points,p=>p,col,u,d,dash);};
  const result=ok=>ok?green:amber;
  function pin(p,on,col,r=3){
    dot(p,on?col:surface,r);
    if(!on)ring(p,r,col,1.4);
  }
  // The marker is the input, not a changing measurement. Only the readout travels.
  function compare(a,b,y,value,min,max,cut,mark,u,ok){
    const x=n=>mix(a,b,(n-min)/(max-min)),tip=x(value),gate=x(cut),col=result(ok);
    seg([a,y],[b,y],rail,7);
    if(u>0){
      const head=mix(a,tip,u);
      seg([a,y],[head,y],u<1?cyan:col,3);
      dot([head,y],u<1?cyan:col,3.5);
      if(u<1&&Math.abs(tip-gate)>6)vector([gate,y-9],[tip,y-9],muted,u,1.2,4);
    }
    ring([tip,y],5.5,u===1?col:muted,1.5);
    seg([gate,y-11],[gate,y+11],white,1.5);
    text(min,a,y+23);center(mark,gate,y+23,white,true);
    text(max<1?max.toFixed(2):max,b,y+23,muted,'right');
  }
  if(id==='lut'){
    const word=s.address.toString(2).padStart(30,'0'),pitch=span/30;
    const fields=[['12',23,7,cyan],['23',18,5,ion],['34',14,4,green]];
    const start=left+47,step=(right-8-start)/3;
    text('각도차',left,15);text('원시값',left,48);text('구간',left,94);text('코드',left,117);
    text('29',left,153);end('0',153);
    for(const [i,[name,first,n,col]] of [...fields,['고정 14',0,14,muted]].entries()){
      const x=start+(i+.5)*step,base=left+first*pitch;
      const read=part(phase(0),.54+i*.14,.70+i*.14),encode=part(phase(1),i*.15,i*.15+.7);
      if(i<3){
        center(['Δφ₁₂','Δφ₂₃','Δφ₃₄'][i],x,15,col,true);
        const lead=[[x,25],[x,36]];
        path(lead,rail,1.5);signal(lead,col,read);
        center(s.raw[i],x,48,read===1?col:white,true);
        // Each lane magnifies its own inclusive interval, with a slot per raw code.
        const [lo,hi]=s.ranges[i],count=hi-lo+1,width=step*.85,a=x-width/2;
        const hit=[a+width*(s.raw[i]-lo+.5)/count,76];
        const open=part(encode,.4,.8);
        bar(a,71,width,10,rail);
        bar(mix(hit[0],a,open),71,width*open,10,col+'55');
        if(width/count>=4)for(let j=1;j<count;j++){
          const tick=a+j*width/count;
          seg([tick,71],[tick,81],surface);
        }
        signal([[x,57],hit],col,part(encode,0,.45));
        dot(hit,encode?col:muted,3);
        center(lo+'–'+hi,x,94,open?white:muted,false,w<275?11:12);
        center(s.bins[i],x,117,open===1?col:muted,true,14);
      }
      // Launch whole fields in sequence so their wires never cross in flight.
      const u=i===3?1:part(phase(2),i/3,(i+1)/3);
      for(let j=0;j<n;j++){
        const k=first+j,px=base+(j+.5)*pitch,one=word[k]==='1';
        if(i<3){
          const origin=[x+(j-(n-1)/2)*Math.min(10,step/8),134];
          pin(origin,one,encode===1?col:line,2.4);
          if(u>0&&u<1)pin(at(origin,[px,162],u),one,col,2.7);
        }
        bar(px-pitch/2,163,pitch-1,23,u===1?col+(one?'42':'12'):rail);
        center(word[k],px,175,u===1?col:muted,true,Math.min(13,pitch*1.32));
      }
      seg([base,190],[base+n*pitch-1,190],col,2);
      center(name,base+n*pitch/2,203,col);
    }
    text('LUT 주소 · 30 bit',left,225,white,'left',true);end(s.hex,225,cyan,true);
    const lookup=phase(3);
    if(lookup>0&&lookup<.64){
      // The most significant hex digit holds just bits 29 and 28.
      const scan=lookup/.08,nibble=Math.floor(scan),a=Math.max(0,4*nibble-2),b=4*nibble+2;
      const digit=c.measureText(s.hex).width/s.hex.length;
      signal([[left+a*pitch,160],[left+b*pitch,160]],amber,scan-nibble);
      seg([right-(8-nibble)*digit,234],[right-(7-nibble)*digit,234],amber,2);
    }
    const row=part(lookup,.64,1);
    signal([[right-36,237],[right-36,244],[mid,244],[mid,251]],cyan,row);
    bar(left,254,span,24,row===1?ink.active:rail);
    center('LUT['+s.address+']',mid,266,row===1?cyan:white,true);
    return;
  }
  if(id==='quality'){
    const angle=w>=320?' · '+s.view.degrees.toFixed(1)+'°':'';
    text('θ 코드 '+s.theta+angle,left,92,white);end('quality '+s.base+' → '+s.qual,92,white,true);
    const pitch=span/16,x=q=>right-(q+.5)*pitch;
    const base=[x(s.base),112],selected=[x(s.qual),128];
    const decode=[[right-53,102],[right-53,108],base,selected];
    path(decode,rail,2);signal(decode,ion,phase(1));
    ring(base,3.5,phase(1)?ion:line);pin(selected,phase(1)===1,ion,4);
    const mask=phase(2),bitColor=result(s.bit),gate=right-44;
    if(mask)vector(selected,[selected[0],137],bitColor,part(mask,0,.3),2,4);
    for(let q=0;q<16;q++){
      const bit=(s.mask>>q)&1,chosen=q===s.qual,fill=chosen?part(mask,.25,.5):0;
      bar(x(q)-pitch/2+1,140,pitch-2,20,bit?green+'35':rail);
      if(fill)bar(x(q)-pitch/2+1,140,pitch-2,20*fill,bitColor);
      center(bit,x(q),150,fill>.5?surface:bit?green:muted,true);
      center(q,x(q),170,chosen?bitColor:muted,chosen,Math.min(11,pitch*.73));
    }
    signal([[x(s.qual),178],[x(s.qual),182],[gate,182]],bitColor,part(mask,.5,1));
    text('μGT · 0x'+s.mask.toString(16).toUpperCase(),left,195,white,'left',true);
    end('bit '+s.qual+' = '+s.bit,195,mask===1?bitColor:muted,true);
    // Quality and pT are independent inputs to the same candidate decision.
    const ptEnd=gate-33,ptOK=s.pt>=22,u=phase(3),y=239;
    text('pₜ '+s.pt+' GeV',left,215,white,'left',true);text('≥ 22',ptEnd,215,muted,'right');
    compare(left,ptEnd,y,s.pt,17,32,22,'22',part(u,0,.66),ptOK);
    for(const [a,b,ok,start] of [[[gate,205],[gate,y-11],s.bit,0],[[ptEnd+8,y],[gate-11,y],ptOK,.66]]){
      seg(a,b,rail,2);signal([a,b],result(ok),part(u,start,.84));
      if(u>=.84&&!ok)cross(b,amber,3);
    }
    ring([gate,y],10,u>=.84?result(s.ok):line,1.6);center('∧',gate,y,white,true);
    if(u>.84)vector([gate+11,y],[right-28,y],result(s.ok),part(u,.84,1),2,3);
    end(s.ok?'통과':'탈락',y,u===1?result(s.ok):muted,true);
    return;
  }
  if(id==='hlt'){
    const [seed,link,l3,iso]=s.status,run=link!=='미실행',fallback=run&&s.fallback;
    const l1=[left+.23*span,54],l2=[left+.75*span,54],join=[mid,87];
    const missing=link==='참조 누락',linkColor=missing?amber:fallback?ion:cyan;
    const statusColor=i=>s.status[i]==='미실행'||phase(i)<1?muted:result(s.status[i]==='통과');
    center('L1_SingleMu22',l1[0],13,white,true);center('L2 · cms.ignore',l2[0],13,run?white:muted,true);
    center(seed,l1[0],34,statusColor(0),true);center(link,l2[0],34,run&&phase(1)?linkColor:muted,true);
    const input=[left,54];
    seg(input,l2,rail,2);signal([input,l1],cyan,part(phase(0),0,.4));
    if(run)signal([l1,l2],green,part(phase(0),.4,1));
    // cms.ignore still runs L2. Only a candidate without an L2 link takes the L1 branch.
    for(const from of [l1,l2]){
      const lane=[from,[from[0],76],[mix(from[0],mid,.25),87],join];
      path(lane,rail,1.5,[4,4]);
      if(run&&from===(fallback?l1:l2))signal(lane,linkColor,phase(1),2,missing?[3,4]:[]);
    }
    pin(l1,run&&phase(0)>=.4,run?green:line,6);pin(l2,run&&phase(0)===1,run?cyan:line,6);
    pin(join,run&&phase(1)===1,run?linkColor:line,5);
    text('L3 · '+s.pt+' GeV'+(fallback?' · '+s.stations+'곳':''),left,109,run?white:muted,'left',true);
    end(l3,109,statusColor(2),true);
    const check=run?phase(2):0;
    if(fallback){
      center(s.stations+' / 4',left+27,133,check?ion:muted,true);
      center('≥ 2곳',left+27,156,check>=.4?result(s.stations>=2):muted,true);
    }
    compare(fallback?left+78:left,right,133,s.pt,18,36,24,'≥ 24',part(check,fallback ? .4 : 0,.85),s.pt>=24);
    text('트랙 격리',left,181,s.iso===null?muted:white,'left',true);end(iso,181,statusColor(3),true);
    if(s.iso===null){
      const point=run?join:l1;
      if(run?check>=.85:phase(0)>=.4){
        dot(point,surface,8);cross(point,amber,5);
        ring(point,9+4*Math.sin(Math.PI*t),amber,1.5);
      }
      center(s.stopped,mid,221,amber,true);center('격리도 미평가',mid,249);
      return;
    }
    if(check>.85)vector([mid,170],[mid,192],green,part(check,.85,1));
    text('I = '+s.sum+'/'+s.pt+' = '+s.iso.toFixed(4),left,207,white,'left',true);end('I < 0.14',207);
    compare(left,right,238,s.iso,0,Math.max(.28,s.iso*1.15),.14,'0.14',phase(3),s.ok);
  }
}
