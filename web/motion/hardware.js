// The upper half of an R–z section; callouts use (z,R) in metres.
const hardwareLocations={
  pixel:[.12,cmsGeometry.barrel[3][0]],strip:[.7,cmsGeometry.barrel[10][0]],
  ecal:[1.5,1.42],hcal:[1.9,2.2],hf:[11.9,.72],
  coil:[1.4,3.35],iron:[2.5,5.6],dt:[1,cmsGeometry.mb[1]],
  csc:[cmsGeometry.me[1][0],3.2],rpc:[.65,4.14],gem:[5.7,1.9]
};
function drawHardwareSection(canvas,key){
  const {width:w,height:h}=canvas.getBoundingClientRect();
  const c=drawing(canvas,w,h)?.context;
  if(!c)return;
  const {seg,dot,text,ring}=motionKit(c);
  const {muted,measurement,white,rail}=ink;
  const scale=Math.min((w-14)/26.4,(h-46)/7.8);
  const x=w/2,y=h-23;
  const [z,r]=hardwareLocations[key];
  const target=[x+z*scale,y-r*scale];
  cmsSection.paint(c,'rz',{origin:[x,y],scale,clip:[0,0,w,y],selected:key,context:true});
  seg([5,y],[w-5,y],muted,1);
  seg([x,y],[x,21],rail,.8,[3,3]);
  dot([x,y],white,2.4);
  text('R ↑',6,11);text('z →',w-6,h-10,muted,'right');
  text('충돌점',x,h-10,muted,'center');
  const name=scopeLabs.detector.parts[key][0];
  const labelX=clamp(target[0]+28,55,w-43);
  text(name,labelX,11,measurement,'center',true);
  seg([labelX,21],target,measurement,1.3);
  ring(target,5,ink.surface,3.8);ring(target,5,measurement,1.9);
}

// Each drawing is a cutaway of one device, not a propagated event.
function drawHardwareMechanism(canvas,key,fraction){
  const {width:w,height:h}=canvas.getBoundingClientRect();
  const c=drawing(canvas,w,h)?.context;
  if(!c)return;
  const {text,seg,dot,ring,bar,vector,sweep}=motionKit(c);
  const {muted,measurement:blue,amber,white,steel,field,rail,surface}=ink;
  const left=13,right=w-13,mid=w/2;
  const x=f=>mix(left,right,f);
  const t=clamp(fraction/.87,0,1);
  const phase=(a,b)=>clamp((t-a)/(b-a),0,1);
  const heading=(a,b)=>{text(a,left,13,white,'left',true);text(b,right,13,blue,'right',true);};
  const foot=value=>text(value,mid,h-14,muted,'center');
  const pulse=(a,b,u,color=blue)=>{
    seg(a,b,color,1,[3,4]);dot([mix(a[0],b[0],u),mix(a[1],b[1],u)],color,3.7);
  };
  if(key==='pixel'||key==='strip'){
    const pixel=key==='pixel',cols=9,rows=pixel?5:1;
    const dx=(right-left)/cols,dy=100/rows;
    heading(pixel?'픽셀 센서':'스트립 센서',pixel?'행 + 열':'열');
    const col=3,row=2;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const active=i===col&&(!pixel||j===row);
      bar(left+i*dx+1,34+j*dy+1,dx-2,dy-2,active?blue:steel,active ? .22+.62*phase(.3,.6) : .22);
    }
    const u=phase(.55,1);
    const point=[left+(col+.5)*dx,84];
    ring(point,5,surface,3);ring(point,5,white,1.7);
    vector([point[0],79],[point[0],27],blue,u);
    if(pixel)vector([point[0]-6,84],[5,84],blue,u);
    foot(pixel?'3행 4열 · 두 좌표':'4번 스트립 · 길이 방향은 미정');
  }else if(key==='ecal'){
    heading('텅스텐산납 결정','광검출기');
    for(let i=0;i<3;i++){
      const y=32+i*36;
      bar(left,y,x(.86)-left,32,blue,i===1?.23:.08);bar(x(.87),y+3,12,26,steel,.8);
    }
    const source=[x(.22),84];
    for(let j=-3;j<=3;j++){
      const side=j%2?1:-1;
      const ray=[source,[x(.4),84+side*15],[x(.6),84-side*15],[x(.87),84+j*3]];
      sweep(ray,p=>p,amber,phase(Math.abs(j)*.06,.8+Math.abs(j)*.05),1.4);
    }
    dot(source,amber,5);bar(x(.87),71,12,26,blue,phase(.75,1));
    foot('결정 안의 섬광 → 전기 신호');
  }else if(key==='hcal'){
    heading('흡수판','섬광판');
    const pitch=(right-left)/7;
    for(let i=0;i<7;i++){
      const a=left+i*pitch;
      bar(a,36,pitch*.72,96,steel,.53);
      bar(a+pitch*.76,36,pitch*.16,96,amber,.24+.72*phase(i/8,(i+1)/8));
    }
    for(const slope of [-1,-.55,.35,.9]){
      const points=[[left,86],[x(.22),86],[x(.47),86+20*slope],[x(.94),86+42*slope]];
      sweep(points,p=>p,blue,t,1.6);
    }
    foot('섬광판에서만 빛을 수집');
  }else if(key==='hf'){
    heading('흡수체 앞면','광센서');
    bar(left,30,x(.88)-left,108,steel,.22);
    for(const [start,y,label] of [[0,61,'긴 섬유'],[.27,113,'짧은 섬유']]){
      text(label,x(start)+3,y-16,white);
      bar(x(start),y-3,x(.88)-x(start),6,blue,.42);bar(x(.88),y-10,10,20,blue);
      pulse([x(start),y],[x(.88),y],phase(start,1),amber);
    }
    foot('두 깊이에서 모은 체렌코프광');
  }else if(key==='coil'||key==='iron'){
    const coil=key==='coil';
    heading(coil?'코일 단면':'철 요크',coil?'중심 자기장 3.8 T':'자기장의 귀환 경로');
    for(const sign of [-1,1]){
      const y=84+sign*28;
      bar(x(.2),84+sign*47-8,x(.8)-x(.2),16,steel,coil ? .18 : .61);
      for(let i=0;i<10;i++){
        const a=x(.23+.06*i);
        ring([a,y],5,field,1.5);
        if(sign<0)dot([a,y],field,1.8);
        else {seg([a-2,y-2],[a+2,y+2],field,1.2);seg([a-2,y+2],[a+2,y-2],field,1.2);}
      }
      const line=[[x(.13),84+sign*5],[x(.86),84+sign*5],[x(.93),84+sign*20],
        [x(.86),84+sign*47],[x(.14),84+sign*47],[x(.07),84+sign*20],[x(.13),84+sign*5]];
      sweep(line,p=>p,coil?field:blue,t,1.9);
      vector([x(.43),84+sign*5],[x(.58),84+sign*5],field,1,1.8);
      if(!coil)vector([x(.58),84+sign*47],[x(.43),84+sign*47],blue,1,2);
    }
    foot(coil?'⊙ 앞쪽 전류 · ⊗ 뒤쪽 전류':'코일 안쪽과 반대 방향의 자기장');
  }else if(key==='dt'){
    heading('드리프트 셀','양극 와이어');
    const width=(right-left)/3;
    for(let row=0;row<4;row++){
      const y=43+row*27,offset=row%2===0?.5:0;
      for(let i=0;i<3-offset;i++){
        const start=left+(i+offset)*width;
        if(start+width>right+1)continue;
        bar(start+1,y-12,width-2,24,steel,.23);
        const wire=start+width/2;
        dot([wire,y],white,3);
        const hit=x(.39+row*.03);
        if(hit>=start&&hit<start+width){
          const travel=Math.abs(hit-wire)/width*2;
          pulse([hit,y],[wire,y],phase(0,Math.max(.1,travel)));
        }
      }
    }
    seg([x(.375),29],[x(.495),138],amber,1.7);
    foot('같은 속도라면 가까운 전자가 먼저 도착');
  }else if(key==='csc'){
    heading('양극 와이어 그룹','음극 스트립');
    const center=x(.59);
    for(let i=0;i<9;i++){
      const a=x(.1+i*.1);
      seg([mix(mid,a,.62),31],[a,134],blue,i===5?4:1.2);
    }
    for(let j=0;j<6;j++)seg([x(.06),42+j*16],[x(.94),42+j*16],j===3?amber:steel,j===3?3:1);
    pulse([x(.06),90],[center,90],phase(.1,.78),amber);
    pulse([x(.6),134],[center,90],phase(.35,.78));
    ring([center,90],phase(.78,1)*8,white,2);
    foot('와이어 그룹과 스트립이 만나는 위치');
  }else if(key==='rpc'){
    heading('저항판','중앙 판독 띠');
    for(const y of [31,68,91,128])bar(left,y,right-left,9,steel,.77);
    for(let i=0;i<11;i++)bar(x(i/11)+1,80,(right-left)/11-2,8,i===5?blue:rail);
    for(let i=-3;i<=3;i++){
      pulse([mid,42],[mid+i*3,65],t,amber);
      pulse([mid,126],[mid+i*3,102],t,amber);
    }
    ring([mid,84],5*phase(.6,1),white,1.4);
    foot('두 기체 틈 · 한 층의 판독 띠');
  }else if(key==='gem'){
    heading('GEM 포일 3장','전자 증폭');
    for(const y of [45,77,109]){
      for(let i=0;i<10;i++)bar(x(i/10)+5,y-4,(right-left)/10-10,8,amber,.9);
    }
    bar(left,136,right-left,5,blue);
    const y=mix(27,133,t);
    const n=y<45?1:y<77?3:y<109?7:15;
    for(let i=0;i<n;i++){
      const along=(i-(n-1)/2);
      const spread=Math.min(1,Math.abs(y-45)/12,Math.abs(y-77)/12,Math.abs(y-109)/12);
      dot([mid+along*(.45+spread*3),y-(i%3)*2],blue,2.2);
    }
    foot('구멍 안에서 증폭된 전자 → 판독 띠');
  }
}

function mountHardware(figure){
  const key=figure.dataset.hardware;
  const section=figure.querySelector('[data-section]');
  const detail=figure.querySelector('[data-mechanism]');
  const timeline=figure.querySelector('[data-timeline]');
  const button=figure.querySelector('[data-play]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!reduced.matches,visible=false,frame=0,last=0;
  let position=playing?0:1;
  function draw(){
    timeline.value=Math.round(1000*position);
    drawHardwareMechanism(detail,key,position);
  }
  function tick(now){
    if(last)position=(position+Math.min(now-last,100)/4200)%1;
    last=now;draw();frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    button.textContent=playing?'일시정지':'재생';
    button.setAttribute('aria-label',scopeLabs.detector.parts[key][0]+' 작동 원리 '+button.textContent);
    if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  button.onclick=()=>{playing=!playing;if(playing&&position===1)position=0;sync();draw();};
  timeline.oninput=()=>{playing=false;position=timeline.valueAsNumber/1000;sync();draw();};
  new ResizeObserver(redraw).observe(figure);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(detail);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{playing=!reduced.matches;sync();});
  window.addEventListener('inkchange',redraw);
  function redraw(){drawHardwareSection(section,key);draw();}
  redraw();sync();
}
