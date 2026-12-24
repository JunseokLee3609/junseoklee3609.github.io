const scopeViews=new WeakMap();
function mountParts(figure,parts,redraw,showPhotos=true){
  const panels=figure.querySelector('.lab-views');
  const camera=figure.querySelector('.scope-camera');
  if(camera)for(const button of camera.querySelectorAll('button')){
    button.onclick=()=>{
      figure.dataset.camera=button.dataset.camera;
      for(const b of camera.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
      redraw();
    };
  }
  panels.before(figure.querySelector('.lab-controls'));
  if(!showPhotos)return;
  const box=document.createElement('div');
  box.className='scope-inspector';
  box.innerHTML=`<div role="group" aria-label="검출기 사진과 원리"></div>
    <div class="scope-photo"><div class="scope-images"></div>
    <div aria-live="polite" aria-atomic="true"><strong></strong><p></p><a></a></div></div>`;
  const buttons=box.firstElementChild, photos=box.querySelector('.scope-images');
  const credit=box.querySelector('a'), detail=box.querySelector('p'), heading=box.querySelector('strong');
  const items=new Map();
  function select(key){
    if(!key||figure.dataset.component===key)return;
    figure.dataset.component=key;
    const [label,code,author,description,principle]=parts[key];
    for(const [id,{image,button}] of items){
      image.hidden=id!==key;
      button.setAttribute('aria-pressed',String(id===key));
    }
    heading.textContent=label+' · '+description;
    detail.textContent=principle;
    credit.href='https://cds.cern.ch/images/CMS-PHO-'+code;
    credit.textContent='사진 원본 ↗  © CERN'+(author?' · '+author:'');
    redraw();
  }
  for(const [key,[name,code,,description]] of Object.entries(parts)){
    const button=document.createElement('button'),image=new Image();
    button.type='button';
    button.textContent=name;
    button.dataset.part=key;
    button.setAttribute('aria-label',name+' · '+description);
    image.alt='CMS '+description;
    image.hidden=true;
    image.loading='lazy';
    image.decoding='async';
    image.src='../figures/cms/CMS-PHO-'+code+'.jpg';
    button.onpointerenter=event=>{if(event.pointerType==='mouse')select(key);};
    button.onfocus=button.onclick=()=>select(key);
    buttons.append(button);
    photos.append(image);
    items.set(key,{image,button});
  }
  for(const canvas of panels.querySelectorAll('canvas:not([data-plane=calc])')){
    function inspectPart(event){
      const view=scopeViews.get(canvas);
      if(!view)return;
      const rect=canvas.getBoundingClientRect(),ctx=canvas.getContext('2d');
      // WebKit rounds touch coordinates to whole CSS pixels.
      const delta=event.type==='click'&&Number.isInteger(event.clientX)&&Number.isInteger(event.clientY) ? .5 : 0;
      const hit=cmsSection.pick(ctx,canvas.dataset.plane,view,
        event.clientX+delta-rect.left,event.clientY+delta-rect.top);
      canvas.style.cursor=hit?'pointer':'';
      if(!hit)return;
      select(hit);
      if(event.pointerType==='touch')box.scrollIntoView?.({block:'nearest'});
    }
    canvas.onpointermove=e=>{if(e.pointerType==='mouse')inspectPart(e);};
    canvas.onclick=inspectPart;
  }
  panels.querySelector('[data-panel=calc]').before(box);
  select('ecal');
}

function scopeReadout(c,w,s,tip,hits,chambers){
  const {cyan,amber,white,rail}=ink;
  const left=12,right=w-12,span=right-left,distance=tip.s;
  const {text}=motionKit(c);
  const end=(str,y,color,bold)=>text(str,right,y,color,'right',bold);
  const rule=(y,x=left,to=right,col=rail,d=1)=>strokePath(c,[[x,y],[to,y]],col,d);
  const arc=distance*Math.cosh(s.eta);
  text('θ = '+s.theta.toFixed(1)+'°',left,14,white,'left',true);
  end('η = '+s.eta.toFixed(1),14,white,true);
  const rows=[
    ['궤적 길이',arc.toFixed(2)+' m'],['횡방향 거리 R',tip.r.toFixed(2)+' m'],
    ['빔 방향 z',tip.z.toFixed(2)+' m'],['코일 안 ρ',s.radius?s.radius.toFixed(2)+' m':'직선'],
    ['픽셀 / 스트립',hits.filter(h=>h.pixel).length+' / '+hits.filter(h=>!h.pixel).length],
    ['배럴 / 엔드캡 뮤온',chambers.filter(h=>h.station==='MB').length+' / '+chambers.filter(h=>h.station==='ME').length]
  ];
  rows.forEach(([name,value],i)=>{
    const y=48+34*i;
    rule(y-18);
    text(name,left,y);end(value,y,i<3?cyan:white,true);
  });
  rule(252,left,right,rail,4);
  rule(252,left,left+span*distance/s.ends.at(-1),amber,4);
  text('IP',left,271);end('뮤온 계통 외곽',271);
}

function drawScope(canvas,id,s,stage,t,plane='calc'){
  if(id!=='detector'){
    const w=canvas.getBoundingClientRect().width;
    if(!w)return;
    const layout=triggerLayout(w,id);
    if(canvas.style.height!==layout.height+'px')canvas.style.height=layout.height+'px';
    const c=drawing(canvas,w,layout.height)?.context;
    if(c)drawTrigger(c,w,id,s,stage,t,layout);
    return;
  }
  const w=canvas.getBoundingClientRect().width;
  if(!w)return;
  const xy=plane==='xy';
  const aspect=xy?1.04:.78;
  const h=plane==='calc'?284:clamp(Math.round(w*aspect),218,488);
  if(canvas.style.height!==h+'px')canvas.style.height=h+'px';
  const c=drawing(canvas,w,h)?.context;
  if(!c)return;

  const {current,progress,absorbed,u,distance}=detectorFlight(s,stage,t);
  const tip=pointOnTrack(s.path,distance);
  const hits=s.hits.filter(p=>p.s<=distance);
  const chambers=s.stop===3?s.chambers.filter(p=>p.s<=distance):[];
  if(plane==='calc')return scopeReadout(c,w,s,tip,hits,chambers);

  const {component,camera}=canvas.closest('figure').dataset;
  const tracker=tip.r<.2&&Math.abs(tip.z)<.53?'pixel':'strip';
  const chamber=chambers.at(-1)??s.chambers[0];
  const muon=chamber?.station==='ME'?'csc':'dt';
  const selected=component??[tracker,'ecal','hcal',muon][current];
  const follow=camera==='follow';
  const {white,amber,cyan,muted,surface,rail,measurement}=ink;
  const full=xy?Math.min((w-18)/15.5,(h-40)/15.5):Math.min((w-12)/26.4,(h-41)/15.1);
  const span=Math.min(3.4,.48+.86*tip.r);
  // Pull back as the muon exits the coil, keeping its earlier hits in view.
  const exit=current===3?ease((progress-.12)/.8):0;
  const zoom=follow?mix(Math.min(w-18,h-40)/span,full,exit):full;
  const scale=follow?Math.min(zoom,(w-18)/Math.max(.01,2*exit*Math.abs(xy?tip.x:tip.z)),
    (h-48)/Math.max(.01,2*exit*Math.abs(xy?tip.y:tip.r))):full;
  const origin=[w/2,h/2];
  if(follow){
    const trackingScale=scale*(1-exit);
    origin[0]-=(xy?tip.x:tip.z)*trackingScale;
    origin[1]+=(xy?tip.y:tip.r)*trackingScale;
  }
  const point=(x,y)=>[origin[0]+x*scale,origin[1]-y*scale];
  const project=xy?p=>point(p.x,p.y):p=>point(p.z,p.r);
  const {text,seg,path,dot,ring}=motionKit(c,stage,t);
  const stamp=[canvas.width,canvas.height,scale,...origin,surface,selected].join('/');
  let view=scopeViews.get(canvas);
  if(view?.stamp!==stamp){
    // Redraw the static material only on resize, theme or selection change.
    const base=view?.base??document.createElement('canvas');
    if(base.width!==canvas.width)base.width=canvas.width;
    if(base.height!==canvas.height)base.height=canvas.height;
    const bg=base.getContext('2d');
    bg.resetTransform();bg.clearRect(0,0,base.width,base.height);bg.setTransform(c.getTransform());
    view={origin,scale,selected,stamp,base,context:!!s.focus};
    const axes=motionKit(bg);
    axes.seg([7,origin[1]],[w-7,origin[1]],rail,.85);
    axes.seg([origin[0],18],[origin[0],h-18],rail,.85);
    cmsSection.paint(bg,plane,view);
    scopeViews.set(canvas,view);
  }
  c.save();c.beginPath();c.rect(0,21,w,h-42);c.clip();
  c.save();c.resetTransform();c.drawImage(view.base,0,0);c.restore();

  const pathColor=s.q?white:amber;
  const points=s.path.filter(p=>p.s<distance).map(project);
  const head=project(tip);
  points.push(head);
  path(points,surface,4.2);
  path(points,pathColor,2.15,s.q?[]:[4,3]);
  function hitMark(p,r,color){
    const pos=project(p);
    const age=(distance-p.s)*scale;
    if(age<18&&u<1){
      c.save();c.globalAlpha=.76*(1-age/18);
      ring(pos,r+2+age*.45,color,1.5);c.restore();
    }
    dot(pos,surface,r+1);dot(pos,color,r);
  }
  for(const hit of hits)hitMark(hit,hit.pixel?1.8:1.55,cyan);
  for(const hit of chambers)hitMark(hit,3.45,amber);
  for(const [index,hit] of [[1,s.ecal],[2,s.hcal]]){
    if(!hit||s.stop<index||distance+1e-7<hit.s)continue;
    if(s.stop===index){
      const amount=clamp((progress-.58)/.42,0,1);
      c.save();c.translate(...origin);c.scale(scale,-scale);
      cmsSection.shower(c,hit,xy?p=>[p.x,p.y]:p=>[p.z,p.r],!xy,1/scale,
        s.pt*Math.cosh(s.eta),null,amount,0);
      c.restore();
      const radius=(index===1?6:10)*Math.sqrt(amount);
      ring(project(hit),radius,amber,1.4);
    }else hitMark(hit,2.6,measurement);
  }
  dot(origin,surface,3);dot(origin,amber,1.9);
  if(!absorbed||progress<.58){
    dot(head,surface,5);dot(head,pathColor,3.65);dot(head,surface,1.4);
  }
  c.restore();
  text(xy?'y ↑':'R ↑',8,11);
  text(xy?'x →':'z →',w-8,11,muted,'right');
  const base=h-11;
  const metres=follow?([1,.5,.2,.1,.05,.02].find(unit=>unit*scale<=Math.min(65,w*.2))??.01):2;
  const barEnd=9+scale*metres;
  seg([9,base],[barEnd,base],white,1.4);
  for(const x of [9,barEnd])seg([x,base-3],[x,base+3],white);
  text(metres<1?Math.round(metres*100)+' cm':metres+' m',barEnd+7,base);
  const name=scopeLabs.detector.parts[selected]?.[0];
  text(xy&&['csc','gem','hf'].includes(selected)?'엔드캡 · '+name:name,w-8,base,cyan,'right',true);
}
