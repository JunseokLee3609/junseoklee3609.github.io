// Transverse height above the chord, in metres. Rationalize the difference
// of two square roots so tiny sagittas stay accurate near the endpoints.
function refitHeight(fit,distance){
  const half=fit.chord/2;
  const root=d=>Math.sqrt(fit.radius**2-d**2);
  return (half**2-distance**2)/(root(distance)+root(half));
}

// Keep the diagrams on the same 284-unit plate as the other inline labs.
// Every numeric label and routing decision comes from the selected event / conditions.
function drawCmssw(canvas,id,s,stage,t,plane){
  const {w,c}=labPlate(canvas);
  if(!c)return;
  if(plane==='sensor')return drawRefitSensor(c,w,s,stage,t);
  const {phase,text,seg,path,bar,dot,ring,vector,at,sweep}=motionKit(c,stage,t);
  const {cyan:blue,amber:orange,measurement:green,ion:purple,white:fg,muted,line,rail,surface}=ink;
  const mid=w/2,span=Math.min(w-22,540),left=mid-span/2,right=mid+span/2;
  const x=f=>left+span*f;
  const center=(value,px,y,color=fg,bold=false)=>text(value,px,y,color,'center',bold);
  const end=(value,y,color=muted)=>text(value,right,y,color,'right',true);
  const title=(value,y,color=fg)=>text(value,left,y,color,'left',true);
  const rule=y=>seg([left,y],[right,y],rail);
  const travel=(points,col,u,width=2)=>sweep(points,p=>p,col,ease(u),width);
  function route(points,col,u){
    path(points,rail,1.5);
    travel(points,col,u);
  }
  function marker(point,col,size=4){
    dot(point,surface,size+2);
    ring(point,size,col,1.6);
    dot(point,col,size*.42);
  }

  if(id==='setup'){
    // A selected pulse sample and a separately keyed baseline converge at subtraction.
    const input=x(.235),reference=x(.765),entryWidth=span*.42;
    const col=i=>x(.07+.165*i);
    const read=phase(0),look=phase(1),subtract=phase(2),out=phase(3);
    center('Event',input,14,blue,true);
    center('EventSetup',reference,14,orange,true);
    seg([mid,5],[mid,148],rail);
    for(const [index,value] of s.samples.entries()){
      const selected=index===s.event,px=col(index);
      const top=101-53*value/270*ease(read);
      const width=Math.min(28,span*.082);
      bar(px-width/2,top,width,101-top,selected?blue:line,selected ? .9 : .4);
      center(value,px,top-11,selected?blue:muted,selected);
      center(index+1,px,115,selected?blue:muted,selected);
    }
    seg([left,101],[x(.47),101],line);
    const cursor=mix(left,col(s.event),ease(read));
    seg([cursor-9,126],[cursor+9,126],blue,2);
    for(const [i,row] of s.pedestal.rows.entries()){
      const y=46+30*i;
      const active=s.pedestal.active===i;
      const color=active&&look>0?orange:muted;
      if(active)bar(reference-entryWidth/2,y-12,entryWidth*ease(look),24,orange,.12);
      text('≥ '+row.since,x(.58),y,color,'left',active);
      text(row.id,x(.946),y,color,'right',active);
    }
    center('Run '+s.run,reference,136,orange,true);
    const a=[input,159],b=[reference,159];
    center(s.adc+' ADC',a[0],a[1],blue,true);
    center(s.pedestal.display,b[0],b[1],orange,true);
    route([[input,173],[input,192],[mid-12,192]],blue,subtract);
    route([[reference,173],[reference,192],[mid+12,192]],orange,subtract);
    ring([mid,192],12,subtract?fg:line,1.5);
    seg([mid-5,192],[mid+5,192],fg,1.7);
    if(out>0)vector([mid,206],[mid,225],green,ease(out),1.6);
    const full=span*s.adc/280,base=span*s.pedestal.value/280;
    bar(left,231,span,8,rail);
    bar(left,231,full,8,blue);
    bar(left,231,base*ease(subtract),8,orange);
    if(out)bar(left+base,231,(full-base)*ease(out),8,green);
    title('기준선 '+s.pedestal.value,262,orange);
    end('신호 '+s.signal+' ADC',262,green);
    return;
  }

  if(id==='conditions'){
    const entry=s.entry,accent=s.record?orange:blue;
    const rowY=index=>149+26*index;
    title(s.name,13,muted);end('Run '+s.run,13);
    rule(28);
    center(entry.name+' · ""',mid,47,accent,true);
    seg([mid-76,59],[mid+76,59],rail);
    travel([[mid-76,59],[mid+76,59]],accent,phase(0));
    vector([mid,65],[mid,86],accent,phase(1),1.6);
    center(entry.tag,mid,99,fg,true);
    const sinceX=x(.29),idX=x(.71);
    center('since',sinceX,121,muted);
    center('Payload ID',idX,121,muted);
    for(const [i,row] of entry.rows.entries()){
      const y=rowY(i);
      const active=i===entry.active;
      const u=clamp(phase(2)*entry.rows.length-i,0,1);
      if(active)bar(x(.10),y-11,span*.8*ease(u),22,accent,.13);
      center(row.since,sinceX,y,active?accent:muted,active);
      seg([x(.41),y],[x(.59),y],rail,1.2);
      if(u)vector([x(.41),y],[x(.59),y],active?accent:line,u,1.5,4);
      center(row.id,idX,y,active?accent:muted,active);
    }
    const source=[x(.79),rowY(entry.active)];
    const wire=[source,[x(.94),source[1]],[x(.94),231],[mid,231],[mid,245]];
    route(wire,green,phase(3));
    marker(source,accent,3);
    center(entry.id+'  ·  '+entry.display,mid,263,green,true);
    return;
  }

  if(id==='iov'){
    const position=run=>x((run-100)/200);
    const first=position(s.before.run),last=position(s.run);
    title('기준 '+s.before.run,13,purple);end('선택 '+s.run,13,fg);
    seg([left,49],[right,49],line);
    for(const run of [100,160,200,240,300]){
      const px=position(run);
      seg([px,45],[px,53],line);
      text(run,px,34,muted,run===100?'left':run===300?'right':'center');
    }
    const runner=mix(first,last,ease(phase(0)));
    marker([runner,49],fg,4);
    for(const [i,item] of s.after.data.entries()){
      const y=87+i*76,accent=i?orange:blue;
      const u=phase(i+1),cursor=mix(first,last,ease(u));
      title(item.title,y-19,accent);
      end(s.before.data[i].id+' → '+item.id,y-19,accent);
      for(const [j,row] of item.rows.entries()){
        const a=position(row.since),b=position(item.rows[j+1]?.since??300);
        const active=a<=cursor&&cursor<b;
        bar(a+1,y,b-a-2,27,accent,active ? .19 : .055);
        seg([a+1,y+27],[b-1,y+27],active?accent:line,active?2:1);
        center(row.id,(a+b)/2,y+13,active?accent:muted,active);
      }
      // Put the two markers on opposite edges so adjacent runs stay distinguishable.
      path([[first-4,y-7],[first,y-2],[first+4,y-7]],purple,2);
      seg([first,y],[first,y+5],purple,1.6);
      if(u>0){
        seg([cursor,y+22],[cursor,y+28],accent,1.6);
        dot([cursor,y+31],accent,3.3);
      }
    }
    rule(210);
    for(const [i,item] of s.after.data.entries()){
      const y=231+i*29;
      const color=s.changed[i]?green:muted;
      const u=clamp(phase(3)*2-i,0,1);
      title(s.before.data[i].display,y,muted);
      end(item.display,y,item.value===s.before.data[i].value?muted:green);
      const start=[x(.32),y],finish=[x(.68),y];
      if(u<1)vector(start,finish,color,u,1.6);
      else center(s.changed[i]?'변경':'동일',mid,y,color,true);
    }
    return;
  }

  if(id==='globaltag'){
    const columns=[x(.245),x(.755)];
    const source=[columns[s.gt],41];
    for(const [i,px] of columns.entries()){
      const selected=i===s.gt;
      const col=selected?blue:muted;
      center(i?'GT_B':'GT_A',px,17,col,selected);
      marker([px,41],col,selected?6:3);
      if(selected&&phase(0)<1)ring([px,41],17-10*ease(phase(0)),blue,1.2);
    }
    for(const [i,item] of s.data.entries()){
      const px=columns[i],col=i?orange:blue;
      const replaced=!i&&s.override;
      const finalColor=replaced?purple:col;
      const u=clamp(phase(1)*1.5-i*.5,0,1);
      route([[source[0],48],[source[0],59],[px,59],[px,77]],col,u);
      center(item.title,px,91,col,true);
      center(item.mapped,px,113,fg,true);
      if(replaced){
        route([[px,126],[px,136],[px-41,136],[px-41,151],[px-31,151]],purple,phase(2));
        center(item.tag,px+4,151,purple,true);
      }else{
        vector([px,125],[px,161],line,ease(phase(2)),1.5);
      }
      center('since '+item.since,px,176,finalColor,true);
      const chosen=[px,207];
      route([[px,188],chosen],finalColor,phase(3));
      marker(chosen,finalColor,4);
      center(item.id+' · '+item.display,px,231,finalColor,true);
    }
    rule(247);
    title('Run '+s.run,266,muted);
    end(s.override?'정렬 개별 지정':'기본 매핑',266,s.override?purple:muted);
    return;
  }

  if(id==='refit'){
    // The ordinate alone is exaggerated on this plate.
    const baseline=184,scale=108,half=s.saved.chord/2;
    const point=(fit,fraction)=>{
      const distance=half*(2*fraction-1);
      const height=refitHeight(fit,distance);
      return [x(.06+.88*fraction),baseline-1000*scale*height];
    };
    const arc=fit=>Array.from({length:81},(_,i)=>point(fit,i/80));
    const old=arc(s.saved),fresh=arc(s.fitted);
    const stored=old[40],middle=fresh[40];
    title(s.name+' · Run '+s.run,13,fg);end('세로축 확대',13);
    rule(28);
    title('저장 '+s.saved.sagMm.toFixed(2)+' mm',45,blue);
    end('새 위치 '+s.fitted.sagMm.toFixed(2)+' mm',45,orange);
    seg([left,baseline],[right,baseline],line);
    for(const f of [0,.5,1]){
      const [px]=point(s.saved,f);
      seg([px,61],[px,baseline+6],rail,1,[3,4]);
      center((f*s.saved.chord).toFixed(2)+' m',px,201,muted);
    }
    path(old,rail,1,[4,3]);
    travel(old,blue,phase(0),2.1);
    if(phase(1)>0){
      const p=at(stored,middle,ease(phase(1)));
      seg(stored,p,orange,2);
      marker(p,orange,3.6);
    }
    if(phase(2)>0)sweep(fresh,p=>p,orange,ease(phase(2)),2.1,[7,4]);
    for(const i of [0,40,80])ring(old[i],5.5,blue,1.6);
    rule(216);
    const col1=x(.24),col2=x(.76);
    center('MiniAOD',col1,235,blue,true);center('히트 재적합',col2,235,orange,true);
    center(s.saved.pt.toFixed(2)+' GeV',col1,260,blue,true);
    center(phase(2)===1?s.fitted.pt.toFixed(2)+' GeV':'—',col2,260,orange,true);
    seg([mid,224],[mid,272],rail);
    const u=ease(phase(3));
    if(u>0){
      const width=span*.2*u;
      seg([col1-width,275],[col1+width,275],blue,2);
      seg([col2-width,275],[col2+width,275],orange,2);
    }
  }
}

// Fixed reference channels. Conditions apply to reconstructed coordinates or
// the readout, never to the position of a layer in the geometry backdrop.
function drawCmsswEvent(c,w,id,s,stage,t){
  const {phase,text,seg,ring,sweep}=motionKit(c,stage,t);
  const {cyan:blue,amber:orange,measurement:green,white:fg,muted,surface}=ink;
  const single=id==='conditions',iov=id==='iov',setup=id==='setup',refit=id==='refit';
  const tracker=['pixel','strip'],calo=['ecal'];
  let selected=[...tracker,...calo];
  if(single)selected=s.record?calo:tracker;
  if(setup||iov&&stage===2)selected=calo;
  if(refit||iov&&stage===1)selected=tracker;
  const {ray,project,origin,mark}=cmsEventView(c,w,{radius:refit?7.6:1.82,selected});
  const mid=w/2;
  const title=(value,col=fg)=>text(value,mid,13,col,'center',true);
  const detail=(value,col=fg)=>text(value,mid,270,col,'center',true);
  const eb=cmsGeometry.calo.EB[0][1],sensor=cmsGeometry.barrel[8][0];
  const point=(r,a)=>project({x:r*Math.cos(a),y:r*Math.sin(a)});

  if(setup){
    const u=ease(phase(0));
    // One illustrative incident photon. ADC counts here are not energies.
    const {ecal}=ray({pt:1,q:0,phi:.8,stop:'ecal'},blue,u,{hits:false,dash:[4,3]});
    const hit=project(ecal);
    const channel=point(eb+.12,ecal.phi);
    ring(channel,10,green,1.8);
    if(u===1){
      seg(hit,channel,green,4);
      const color=[blue,orange,green,green][stage];
      mark(channel,color,4);
      if(stage>0)ring(channel,6+2*ease(t),color,1.4);
    }
    title('ECAL · 사건 '+(s.event+1)+' · Run '+s.run);
    detail([s.adc+' ADC',s.pedestal.id+' · 기준선 '+s.pedestal.display,
      s.adc+' − '+s.pedestal.value+' = '+s.signal+' ADC','채널 신호 · '+s.signal+' ADC'][stage]);
    return;
  }

  if(refit){
    // Zoom around the middle strip hit. At metre scale the two fits overlap;
    // only the dedicated-coordinate panel resolves their micrometre difference.
    const phi=.78,flight=ease(phase(0));
    const input={pt:s.saved.pt,q:1,phi};
    const track=ray(input,blue,flight,{hits:false});
    const hit=track.hits.find(h=>Math.abs(h.r-sensor)<1e-6);
    const p=project(hit),lens=[mid+62,79],radius=48;
    ring(origin,18,fg,1.3,[3,2]);
    seg([mid-12,129],[lens[0]-34,lens[1]-34],muted);
    seg([mid+13,155],[lens[0]+34,lens[1]+34],muted);
    const zoom=126;
    const center=[lens[0]-hit.x*zoom,lens[1]+hit.y*zoom];
    const local=h=>[center[0]+h.x*zoom,center[1]-h.y*zoom];
    c.save();
    c.beginPath();c.arc(...lens,radius,0,tau);c.clip();
    c.fillStyle=surface;c.fill();
    cmsSection.paint(c,'xy',{origin:center,scale:zoom,parts:tracker});
    sweep(track.path,local,blue,flight,2.5);
    if(phase(2)>0){
      // The new arc passes through the same two chord endpoints.
      const half=s.saved.chord/2;
      const fresh=Array.from({length:49},(_,i)=>{
        const d=(i/24-1)*half;
        const shift=refitHeight(s.fitted,d)-s.saved.sagMm/1000;
        return local({x:hit.x+d*Math.cos(hit.dir)-shift*Math.sin(hit.dir),
          y:hit.y+d*Math.sin(hit.dir)+shift*Math.cos(hit.dir)});
      });
      sweep(fresh,p=>p,orange,ease(phase(2)),2,[5,4]);
    }
    if(flight*track.path.at(-1).s>=hit.s)mark(lens,stage?orange:blue,4);
    c.restore();
    ring(lens,radius,fg,1.4);
    if(flight*track.path.at(-1).s>=hit.s)mark(p,stage?orange:blue,2.7);
    title('CMS · 트래커 가운데 히트');
    detail(['저장 · '+s.saved.pt.toFixed(2)+' GeV','정렬 보정 · '+s.alignment.display,
      '재적합 · '+s.fitted.pt.toFixed(2)+' GeV','재적합 − 저장 · '+s.change][stage],stage?orange:blue);
    return;
  }

  // The callouts point to a fixed module and a fixed crystal. A changed
  // payload is encoded by the second ring, not by displacing the marker.
  const spots=[point(sensor,1.13),point(eb+.12,-1.96)];
  for(const [i,p] of spots.entries()){
    if(single&&s.record!==i)continue;
    const color=i?orange:blue;
    const y=i?254:30;
    const active=single||!iov||stage===0||stage===3||stage===i+1;
    const changed=iov?s.changed[i]&&stage>=i+1:!single&&stage>=2&&!i&&s.override;
    const accent=active?color:muted;
    const lead=[p[0],y];
    seg(p,lead,surface,3);
    seg(p,lead,accent,1.2,[3,2]);
    sweep([lead,p],p=>p,accent,ease(t),1.6);
    mark(p,accent,4);
    ring(p,7,accent,1.6);
    if(changed)ring(p,9+3*ease(t),accent,1.4);
  }
  if(single){
    const entry=s.entry,col=s.record?orange:blue;
    title(entry.title+' · Run '+s.run,col);
    detail([s.record?'ECAL 결정 채널':'실리콘 센서',entry.tag,
      'since '+entry.since,entry.id+' · '+entry.display][stage],col);
    return;
  }
  function readout(i){
    const subsystem=i?'ECAL':'트래커';
    if(iov){
      const a=s.before.data[i],b=s.after.data[i];
      return subsystem+' · '+(stage<=i?a.display:a.value+' → '+b.display);
    }
    const item=s.data[i];
    const assignment=!i&&s.override?'개별 지정':'기본 매핑';
    const label=[s.name,item.mapped,assignment+' · '+item.tag,item.id+' · '+item.display][stage];
    return subsystem+' · '+label;
  }
  title(readout(0),iov&&stage===2?muted:blue);
  detail(readout(1),iov&&stage===1?muted:orange);
}

function drawRefitSensor(c,w,s,stage,t){
  const {phase,text,bar,seg,ring,dot,vector,at}=motionKit(c,stage,t);
  const {cyan:blue,amber:orange,white:fg,rail,line,muted,surface}=ink;
  const middle=w/2,span=Math.min(300,w-42),left=middle-span/2,right=middle+span/2;
  const center=(value,y,color=fg)=>text(value,middle,y,color,'center',true);
  center('센서 안의 측정 위치',13);
  // A local readout stays fixed while its coordinate in the chord frame changes.
  bar(left,35,span,42,rail,.45);
  for(let i=0;i<=12;i++){
    const x=left+span*i/12;
    seg([x,35],[x,77],line,1);
  }
  bar(middle-span/24,35,span/12,42,blue,.22);
  dot([middle,56],surface,6);dot([middle,56],blue,4);
  ring([middle,56],9,blue,1.4);
  seg([middle,77],[middle,91],muted);
  center('정렬 보정 · '+s.alignment.display,107,orange);
  seg([left,126],[right,126],rail);
  center('현에서 잰 거리 (mm)',146);
  const x=mm=>middle+(mm-.95)*span/.2;
  const start=[x(s.saved.sagMm),199],end=[x(s.fitted.sagMm),199];
  seg([left,199],[right,199],line);
  for(let i=0;i<=20;i++){
    const px=left+span*i/20,long=i%5===0;
    seg([px,199],[px,long?209:204],line);
    if(long)text((.85+i/100).toFixed(2),px,222,muted,'center');
  }
  const u=ease(phase(1));
  ring(start,6,blue,2);
  text('기존',start[0],177,blue,'center',true);
  if(u>0){
    if(s.delta)vector(start,end,orange,u,1.6,5);
    dot(at(start,end,u),orange,3.5);
    if(s.delta)text('새 좌표',end[0],177,orange,'center',true);
  }
  const old=s.saved.sagMm.toFixed(2),fresh=s.fitted.sagMm.toFixed(2);
  center(stage===0?'저장 · '+old+' mm':old+' → '+fresh+' mm',259,stage?orange:blue);
}
