// Built once per canvas size. The same paths paint the detector and identify
// the hovered volume, including the hollow centres of the barrel layers.
const scopeViews=new WeakMap();
function mountParts(figure,parts,redraw){
  const panels=figure.querySelector('.lab-views');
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
      // WebKit truncates click coordinates. Test the centre of that pixel,
      // then widen the search gradually so thin RPC and GEM layers stay selectable.
      const offset=event.type==='click' && Number.isInteger(event.clientX) && Number.isInteger(event.clientY) ? .5 : 0;
      const x=(event.clientX+offset-rect.left)*canvas.width/rect.width;
      const y=(event.clientY+offset-rect.top)*canvas.height/rect.height;
      let hit=view.regions.find(r=>ctx.isPointInPath(r.path,x,y,'evenodd'));
      if(!hit){
        ctx.save();
        for(const width of [.5,1,2,3,5]){
          ctx.lineWidth=width;
          hit=view.regions.find(r=>ctx.isPointInStroke(r.path,x,y));
          if(hit)break;
        }
        ctx.restore();
      }
      canvas.style.cursor=hit?'pointer':'';
      if(!hit)return;
      select(hit.key);
      if(event.pointerType==='touch')box.scrollIntoView?.({block:'nearest'});
    }
    canvas.onpointermove=e=>{if(e.pointerType==='mouse')inspectPart(e);};
    canvas.onclick=inspectPart;
  }
  panels.querySelector('[data-panel=calc]').before(box);
  panels.before(figure.querySelector('.lab-controls'));
  select('ecal');
}

function scopeSection(plane,w){
  const xy=plane==='xy',g=cmsGeometry;
  const scale=xy?Math.min(15.2,(w-24)/16):Math.min(14.8,(w-20)/26.4);
  const point=(a,b)=>[w/2+scale*a,142-scale*b];
  const regions=[];
  function shape(key,path){
    regions.push({key,path});
  }
  function block(key,z1,z2,r1,r2){
    const path=new Path2D();
    for(const side of [-1,1])for(const sign of [-1,1]){
      path.rect(...point(z1*side,r1*sign),scale*side*(z2-z1),-scale*sign*(r2-r1));
    }
    shape(key,path);
  }
  function shell(key,inner,outer,faceted=false){
    const path=new Path2D();
    for(const r of [inner,outer]){
      if(faceted){
        for(let i=0;i<12;i++){
          const a=(i+.5)*g.sector,rho=r/Math.cos(g.sector/2);
          const p=point(rho*Math.cos(a),rho*Math.sin(a));
          if(i)path.lineTo(...p);else path.moveTo(...p);
        }
        path.closePath();
      }else{
        path.moveTo(...point(r,0));
        path.arc(...point(0,0),r*scale,0,tau);
      }
    }
    shape(key,path);
  }
  if(xy){
    shell('pixel',.02,.2);
    shell('strip',.25,1.1);
    for(const [key,outline] of [['ecal',g.calo.EB],['hcal',g.calo.HB]])shell(key,outline[0][1],outline.at(-1)[1]);
    shell('coil',g.coil[0],g.coil[1]);
    for(const [a,b] of g.steel)shell('iron',a,b,true);
    for(const [i,r] of g.mb.entries()){
      shell('dt',r-.13,r+.13,true);
      shell('rpc',r-.23,r-.16,true);
      if(i<2)shell('rpc',r+.16,r+.23,true);
    }
  }else{
    block('pixel',0,.52,.024,.17);
    block('strip',0,1.18,.25,1.1);
    block('strip',1.2,2.7,.34,1.1);
    for(const [name,outline] of Object.entries(g.calo)){
      const path=new Path2D();
      for(const a of [-1,1])for(const b of [-1,1]){
        outline.forEach(([z,r],i)=>{
          const p=point(a*z,b*r);
          if(i)path.lineTo(...p);else path.moveTo(...p);
        });
        path.closePath();
      }
      shape(name==='HF'?'hf':name.startsWith('E')?'ecal':'hcal',path);
    }
    block('coil',0,g.coil[2],g.coil[0],g.coil[1]);
    for(const z of g.wheels){
      const start=Math.max(0,z-g.halfWheel),end=z+g.halfWheel;
      for(const [a,b] of g.steel)block('iron',start,end,a,b);
      // A dodecagonal station spans the face-to-corner range in an R–z projection.
      for(const [i,r] of g.mb.entries()){
        const corner=r/Math.cos(g.sector/2);
        block('dt',start,end,r-.08,corner+.08);
        block('rpc',start,end,r-.18,r-.11);
        if(i<2)block('rpc',start,end,corner+.11,corner+.18);
      }
    }
    for(const [a,b] of g.endIron)block('iron',a,b,1.15,7);
    for(const [z,lo,hi] of g.me){
      block('csc',z-.1,z+.1,lo,hi);
      block('rpc',z+.14,z+.23,Math.max(2.25,z/Math.sinh(1.9)),hi);
    }
    block('gem',5.66,5.74,1.45,2.30);
  }
  return {w,point,regions,scale};
}

function drawScope(canvas,id,s,stage,t,plane='calc'){
  const w=Math.max(240,canvas.getBoundingClientRect().width);
  const c=drawing(canvas,w,284)?.context;
  if(!c)return;
  const {cyan,amber,ion,line,white,muted,rail,surface,measurement:green}=ink;
  const left=12,right=w-12,mid=w/2,span=right-left;
  const text=(str,x,y,color=muted,align='left',bold=false,size=12)=>label(c,String(str),x,y,{color,align,bold,size});
  const center=(str,x,y,color,bold)=>text(str,x,y,color,'center',bold);
  const end=(str,y,color,bold)=>text(str,right,y,color,'right',bold);
  const rule=(y,x=left,to=right,col=rail,thickness=1)=>traced(c,[[x,y],[to,y]],col,thickness);
  const cue=i=>stage===i?amber:muted;
  const reveal=i=>stage>i?1:stage===i?t:0;
  function progress(y,index){
    rule(y);
    if(reveal(index)>0)rule(y,left,left+span*reveal(index),cue(index),2);
  }
  if(id==='detector'){
    const current=Math.min(s.stop,stage);
    const start=s.ends[current-1]??0;
    const distance=mix(start,s.ends[current],stage>s.stop?1:t);
    const index=s.path.findIndex(p=>p.s>=distance);
    const k=index<0?s.path.length-1:index;
    const b=s.path[k],a=s.path[Math.max(0,k-1)];
    const tip={};
    for(const coord of ['x','y','r','z']){
      tip[coord]=mix(a[coord],b[coord],clamp((distance-a.s)/(b.s-a.s||1),0,1));
    }
    const hits=s.hits.filter(h=>h.s<=distance);
    const chambers=s.stop===3?s.chambers.filter(h=>h.s<=distance):[];
    if(plane==='calc'){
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
      return;
    }
    let view=scopeViews.get(canvas);
    if(!view||view.w!==w){
      view=scopeSection(plane,w);
      scopeViews.set(canvas,view);
    }
    const {regions,point,scale}=view;
    const selected=canvas.closest('figure').dataset.component;
    const xy=plane==='xy';
    const project=p=>xy?point(p.x,p.y):point(p.z,p.r);
    const colors={pixel:amber,strip:cyan,ecal:green,hcal:amber,coil:ink.field,
      iron:ink.steel,dt:ion,rpc:cyan,csc:ink.muon,gem:green,hf:amber};
    rule(142);
    traced(c,[[mid,24],[mid,260]],rail);
    for(const {key,path} of regions){
      const active=selected===key;
      c.fillStyle=colors[key]+(active?'bf':key==='iron'?'34':'40');
      c.strokeStyle=active?white:colors[key];
      c.lineWidth=active ? 1.55 : key==='iron' ? .4 : .75;
      c.fill(path,'evenodd');
      c.stroke(path);
    }
    c.strokeStyle=cyan+'a0';
    c.lineWidth=.55;
    for(const [r,z] of cmsGeometry.barrel){
      if(xy){
        c.beginPath();c.arc(mid,142,r*scale,0,tau);c.stroke();
      }else for(const sign of [-1,1])traced(c,[point(-z,sign*r),point(z,sign*r)],cyan,.5);
    }
    if(!xy)for(const [z,r1,r2] of cmsGeometry.disks){
      for(const side of [-1,1])for(const sign of [-1,1]){
        traced(c,[point(side*z,sign*r1),point(side*z,sign*r2)],cyan,.5);
      }
    }
    const path=s.path.slice(0,Math.max(1,k)).map(project);
    path.push(project(tip));
    if(!s.q)c.setLineDash([3,3]);
    traced(c,path,surface,4);traced(c,path,white,1.9);
    c.setLineDash([]);
    for(const h of [...hits,...chambers]){
      disc(c,...project(h),h.station?3.4:1.7,amber);
    }
    for(const [i,h] of [[1,s.ecal],[2,s.hcal]]){
      if(!h||s.stop<i||distance+1e-6<h.s)continue;
      const [x,y]=project(h);
      if(i===s.stop){
        const radius=clamp(Math.sqrt(s.pt)*2,5,13);
        disc(c,x,y,radius,amber+'50');
        for(let j=0;j<10;j++)disc(c,x+radius*.7*Math.cos(2.4*j),y+radius*.7*Math.sin(2.4*j),1.4,amber);
      }
      disc(c,x,y,2.6,amber);
    }
    disc(c,...project(tip),3.6,white);
    disc(c,...point(0,0),2.2,amber);
    text(xy?'y ↑':'R ↑',left,12,muted);
    end(xy?'x →':'z →',12);
    rule(268,left,left+scale*2,white,1.5);
    text('2 m',left+scale*2+6,268);
    const name=scopeLabs.detector.parts[selected]?.[0];
    end(regions.some(r=>r.key===selected)?name:'엔드캡 · 종단면 참조',268,cyan,true);
    return;
  }
  if(id==='lut'){
    const cols=[left,left+span*.33,left+span*.63,right];
    for(const [i,head] of ['각도차','원시값','구간','코드'].entries()){
      text(head,cols[i],18,cue(i>0?1:0),i===0?'left':i===3?'right':'center',true);
    }
    for(let i=0;i<3;i++){
      const y=51+33*i,range=s.ranges[i];
      rule(y-17);
      text(['Δφ₁₂','Δφ₂₃','Δφ₃₄'][i],left,y,white);
      center(s.raw[i],cols[1],y,cyan,true);
      center(range[0]+'–'+range[1],cols[2],y,reveal(1)>i/3?white:muted);
      end(s.bins[i],y,reveal(1)>i/3?amber:muted,true);
    }
    progress(138,0);
    const word=s.address.toString(2).padStart(30,'0');
    text('29',left,157);end('0',157);
    center('LUT 주소 · 30 bit',mid,157,cue(2),true);
    const pitch=span/30;
    for(let i=0;i<30;i++){
      const x=left+(i+.5)*pitch,bit=word[i];
      const color=i<14?muted:i<18?green:i<23?ion:cyan;
      c.fillStyle=color+(bit==='1'?'45':'12');
      c.fillRect(x-pitch/2,174,pitch-1,23);
      text(bit,x,185,i<30*reveal(2)?color:muted,'center',true,Math.min(13,pitch*1.35));
    }
    for(const [name,start,n,col] of [['고정 14',0,14,muted],['34',14,4,green],['23',18,5,ion],['12',23,7,cyan]]){
      rule(201,left+start*pitch,left+(start+n)*pitch-1,col,2);
      center(name,left+(start+n/2)*pitch,216,col);
    }
    progress(233,3);
    center(s.hex+'  →  LUT['+s.address+']',mid,257,white,true);
    return;
  }
  if(id==='quality'){
    text('ME 스테이션',left,16,cue(0),'left',true);
    end('mode '+s.mode+' · '+s.bits,16,white,true);
    for(let i=0;i<4;i++){
      const x=left+(i+.5)*span/4,active=s.bits[i]==='1';
      center('ME'+(i+1),x,41);
      disc(c,x,65,11,active?cyan:rail);
      center(s.bits[i],x,65,active?surface:white,true);
    }
    progress(88,0);
    text('θ 코드 '+s.theta,left,111,cue(1));
    end('quality  '+s.base+' → '+s.qual,111,white,true);
    progress(133,1);
    text('μGT · 0x'+s.mask.toString(16).toUpperCase(),left,155,cue(2),'left',true);
    end('bit '+s.qual+' = '+s.bit,155,white,true);
    const width=span/16;
    for(let q=0;q<16;q++){
      const x=right-(q+.5)*width,bit=(s.mask>>q)&1;
      const color=bit?green:muted;
      if(q===s.qual){
        c.fillStyle=bit?green:amber;c.fillRect(x-width/2,174,width,24);
      }
      center(bit,x,186,q===s.qual?surface:color,true);
      if(q===15||q===0||q===s.qual)text(q,x,210,muted,'center',false,10);
    }
    progress(229,2);
    text('pₜ '+s.pt+' GeV',left,253,white,'left',true);
    end(s.ok?'통과':'탈락',253,s.ok?green:amber,true);
    progress(273,3);
    return;
  }
  if(id==='hlt'){
    const match=s.fallback&&s.status[2]!=='미실행'?' · '+s.stations+'곳':'';
    const rows=['L1_SingleMu22','L2 · cms.ignore','L3 · '+s.pt+' GeV'+match,'트랙 격리'];
    for(const [i,name] of rows.entries()){
      const y=25+42*i,x=left+6,flag=s.status[i],skipped=flag==='미실행';
      const col=skipped?muted:flag==='탈락'||flag==='참조 누락'?amber:green;
      if(i<3){
        traced(c,[[x,y],[x,y+42]],rail,2);
        if(!skipped&&flag!=='탈락')traced(c,[[x,y],[x,y+42*reveal(i)]],col,2);
      }
      if(stage===i)disc(c,x,y,10,col+'35');
      disc(c,x,y,4.5,skipped?line:col);
      text(name,left+21,y,skipped?muted:white,'left',stage===i);
      end(flag,y,col,true);
    }
    rule(178);
    if(s.status[3]==='미실행'){
      center(s.stopped,mid,219,amber,true);
      center('격리도 미평가',mid,248);
      return;
    }
    const max=Math.max(.28,s.iso*1.15),cut=left+.14/max*span;
    text('I = '+s.iso.toFixed(4),left,202,white,'left',true);
    end('I < 0.14',202);
    rule(232,left,right,rail,8);
    rule(232,left,left+span*s.iso/max,s.ok?green:amber,8);
    traced(c,[[cut,218],[cut,247]],white,1.5);
    text('0',left,261);center('0.14',cut,261,white);end(max.toFixed(2),261);
  }
}
