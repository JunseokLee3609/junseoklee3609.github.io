// CMS engineering sections. Coordinates are metres; only the camera knows about
// pixels. A layer owns its material, subdivision lines and pickable outline.
const cmsSection = (() => {
  const g = cmsGeometry;
  const cache = new Map();
  const colors = {
    pixel:'cyan', strip:'outer', ecal:'measurement', hcal:'amber', hf:'amber',
    coil:'field', iron:'steel', ho:'amber', dt:'muon', csc:'muon', rpc:'cyan', gem:'ion'
  };
  const polar = (r,a) => [r*Math.cos(a),r*Math.sin(a)];

  function build(plane,detail){
    const layers = new Map();
    function material(key,station){
      const id=station===undefined?key:key+station;
      if(!layers.has(id))layers.set(id,{
        key, station, path:new Path2D(), seams:new Path2D(), sensors:new Path2D(), volume:new Path2D()
      });
      return layers.get(id);
    }
    function polygon(path,points){
      path.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)path.lineTo(...points[i]);
      path.closePath();
    }
    function segment(path,a,b){
      path.moveTo(...a);path.lineTo(...b);
    }
    function circle(path,r){
      path.moveTo(r,0);path.arc(0,0,r,0,tau);path.closePath();
    }
    function shell(key,a,b,divisions=0,depths=1){
      const m=material(key);
      circle(m.path,a);circle(m.path,b);
      for(let i=0;i<divisions;i++){
        const phi=i*tau/divisions;
        segment(m.seams,polar(a,phi),polar(b,phi));
      }
      for(let i=1;i<depths;i++)circle(m.seams,mix(a,b,i/depths));
    }
    function transverse(){
      // Flat steel plates form a dodecagon. The chambers are rectangular,
      // not a continuous polygon. MB4 is split at the top and bottom.
      for(let sector=1;sector<=12;sector++){
        const angle=(sector-1)*g.sector, c=Math.cos(angle),s=Math.sin(angle);
        const at=(r,u)=>[r*c-u*s,r*s+u*c];
        const edge=r=>r*Math.tan(g.sector/2)-.025;
        function plate(key,a,b,left,right,channels=0){
          const m=material(key);
          polygon(m.path,[at(a,left),at(a,right),at(b,right),at(b,left)]);
          for(let i=1;i<channels;i++){
            const u=mix(left,right,i/channels);
            segment(m.seams,at(a,u),at(b,u));
          }
        }
        for(const [a,b] of g.steel){
          const m=material('iron');
          polygon(m.path,[at(a,-edge(a)),at(a,edge(a)),at(b,edge(b)),at(b,-edge(b))]);
          // Recessed ends of each plate separate the twelve mechanically
          // independent sectors even when the canvas is small.
          const inset=.068;
          for(const side of [-1,1]){
            segment(m.seams,at(a,side*(edge(a)-inset)),at(b,side*(edge(b)-inset)));
          }
        }
        g.mb.forEach((r,i)=>{
          const half=edge(r-.16)-.028;
          const split=i===3&&(sector===4||sector===10);
          for(const [left,right] of split?[[-half,-.052],[.052,half]]:[[-half,half]]){
            plate('dt',r-.15,r+.15,left,right,detail?12:4);
            if(detail)for(const offset of [-.072,.072]){
              segment(material('dt').seams,at(r+offset,left),at(r+offset,right));
            }
            for(const [a,b] of g.rpc[i])plate('rpc',a,b,left,right);
          }
        });
        plate('ho',3.82,3.89,-edge(3.82),edge(3.82),3);
      }
      const [inner,outer]=g.coil;
      shell('coil',inner,outer,0);
      for(const r of [3.06,3.19,3.26,3.33,3.40,3.53,3.72])circle(material('coil').seams,r);
      const {HB,EB}=g.calo;
      shell('hcal',HB[0][1],HB.at(-1)[1],detail?72:36,detail?17:6);
      shell('ecal',EB[0][1],EB.at(-1)[1],detail?360:72);
      for(const [i,[r]] of g.barrel.entries()){
        const m=material(i<4?'pixel':'strip');
        circle(m.sensors,r);
        if(!detail)continue;
        // Alternating short module marks make separate sensor layers legible
        // in tracker close-ups without changing the hit radius.
        const count=Math.max(8,Math.round(tau*r/(i<4?.017:.085)));
        for(let j=0;j<count;j++){
          const a=tau*j/count;
          segment(m.seams,polar(r-.005,a),polar(r+.005,a));
        }
      }
      circle(material('pixel').seams,.023);
      for(const [key,lo,hi] of [['pixel',.023,.182],['strip',.203,1.12]]){
        const m=material(key);circle(m.volume,lo);circle(m.volume,hi);
      }
    }
    function longitudinal(){
      // Build the two identical endcaps from one quadrant. Avoid doubled
      // outlines at z=0 by splitting the central wheel only at its centre.
      for(const side of [-1,1])for(const sign of [-1,1]){
        const at=(z,r)=>[side*z,sign*r];
        function box(path,z,Z,r,R){path.rect(...at(z,r),side*(Z-z),sign*(R-r));}
        function slab(key,z,Z,r,R){box(material(key).path,z,Z,r,R);}
        function seam(key,z,r,Z,R){segment(material(key).seams,at(z,r),at(Z,R));}
        for(const center of g.wheels){
          const z=Math.max(0,center-g.halfWheel),Z=center+g.halfWheel;
          for(const [r,R] of g.steel)slab('iron',z,Z,r,R);
          for(const [i,r] of g.mb.entries()){
            slab('dt',z,Z,r-.15,r+.15);
            for(const [a,b] of g.rpc[i])slab('rpc',z,Z,a,b);
            for(let j=1;j<(detail?8:4);j++){
              const u=mix(z,Z,j/(detail?8:4));seam('dt',u,r-.15,u,r+.15);
            }
          }
          slab('ho',z,Math.min(Z,6.25),3.82,3.89);
        }
        const [r,R,length]=g.coil;
        slab('coil',0,length,r,R);
        for(const radius of [3.06,3.19,3.26,3.33,3.40,3.53,3.72])seam('coil',0,radius,length,radius);
        for(const z of [1.25,3.75,6.1])seam('coil',z,r,z,R);
        for(const [name,outline] of Object.entries(g.calo)){
          const key=name==='HF'?'hf':name[0]==='E'?'ecal':'hcal';
          polygon(material(key).path,outline.map(p=>at(...p)));
          if(name==='HB'){
            for(let j=1;j<(detail?17:7);j++){
              const y=mix(outline[0][1],outline.at(-1)[1],j/(detail?17:7));
              seam(key,0,y,Math.min(4.32,3.10+(y-1.77)*1.22/.70),y);
            }
          }
          if(name==='HB'||name==='EB'){
            const inner=outline[0][1],outer=outline.at(-1)[1];
            for(let j=1;j<=(detail?16:8);j++){
              const u=Math.sinh(1.39*j/(detail?16:8));
              seam(key,inner*u,inner,outer*u,outer);
            }
          }else if(name==='HE'){
            for(let j=1;j<=9;j++){
              const z=mix(3.88,5.62,j/10);
              seam(key,z,.48,z,z<4.32?2.20+(z-3.88)*.26/.44:2.46+(z-4.32)*.49/1.30);
            }
          }else{
            for(let j=1;j<8;j++){
              const y=mix(outline[0][1],outline[1][1],j/8);
              seam(key,outline[0][0],y,outline[2][0],y);
            }
          }
        }
        for(const [z,Z] of g.endIron){
          slab('iron',z,Z,1.15,7);
          for(const r of [2.65,4.8])seam('iron',z,r,Z,r);
        }
        for(const [i,[z,lo,hi]] of g.me.entries()){
          // ME1 has three radial rings, ME2–4 two; offset adjacent rings.
          const chamber=material('csc',i);
          const bounds=i===0?[lo,2.4,4.1,hi]:[lo,4.45,hi];
          for(let j=1;j<bounds.length;j++){
            const center=z+(j%2===0?.035:-.035);
            box(chamber.path,center-.103,center+.103,bounds[j-1],bounds[j]);
            segment(chamber.seams,at(center,bounds[j-1]),at(center,bounds[j]));
          }
          slab('rpc',z+.14,z+.23,Math.max(2.25,z/Math.sinh(1.9)),hi);
        }
        slab('gem',...g.gem);
        for(const [i,[r,z]] of g.barrel.entries()){
          const m=material(i<4?'pixel':'strip');segment(m.sensors,at(0,r),at(z,r));
        }
        for(const [i,[z,r,R]] of g.disks.entries()){
          const m=material(i<3?'pixel':'strip');segment(m.sensors,at(z,r),at(z,R));
        }
        box(material('pixel').volume,0,.52,.024,.17);
        box(material('strip').volume,0,1.18,.20,1.11);
        box(material('strip').volume,1.19,2.73,.22,1.11);
        seam('pixel',0,.023,13,.023);
      }
    }
    if(plane==='xy')transverse();else longitudinal();
    return [...layers.values()];
  }

  function layers(plane,scale){
    const detail=scale>=44;
    const id=plane+detail;
    if(!cache.has(id))cache.set(id,build(plane,detail));
    return cache.get(id);
  }
  function paint(c,plane,{origin,scale,scaleY=scale,clip,parts,context=false,selected,stationColors}){
    const focus=Array.isArray(selected)?selected:[selected];
    const px=1/Math.max(scale,scaleY);
    c.save();
    if(clip){c.beginPath();c.rect(...clip);c.clip();}
    c.translate(...origin);c.scale(scale,-scaleY);
    c.lineJoin='round';c.lineCap='butt';c.setLineDash([]);
    const opacity=c.globalAlpha;
    for(const m of layers(plane,scale)){
      if(parts&&!parts.includes(m.key))continue;
      const stationColor=m.key==='csc'?stationColors?.[m.station]:null;
      const active=stationColor||focus.includes(m.key)||(m.key==='ho'&&focus.includes('hcal'));
      const sensor=m.key==='strip'||m.key==='pixel';
      const color=stationColor||ink[colors[m.key]];
      const alpha=opacity*(context&&!active ? .52 : 1);
      c.strokeStyle=color;c.fillStyle=color;
      const density=m.key==='iron' ? .66 : m.key==='coil' ? .29 : .47;
      c.globalAlpha=alpha*(active ? .88 : density);
      c.fill(m.path,'evenodd');
      c.globalAlpha=alpha*(active ? .24:.05);c.fill(m.volume,'evenodd');
      c.globalAlpha=alpha*(active ? .96:.88);
      c.lineWidth=(active?1.25:.72)*px;c.stroke(m.path);
      if(sensor){c.lineWidth=(active?1.6:scale>55?1.15:.8)*px;c.stroke(m.sensors);}
      c.globalAlpha=alpha*(active ? .83:.67);
      c.strokeStyle=active?ink.surface:color;
      c.lineWidth=(active ? .83:.56)*px;c.stroke(m.seams);
    }
    c.restore();
  }

  // Pick in the same metre coordinates, including a pixel-centred fallback
  // for taps on thin gas layers and the tracker envelope between sensors.
  function pick(c,plane,{origin,scale,scaleY=scale},x,y){
    const u=(x-origin[0])/scale,v=(origin[1]-y)/scaleY;
    const regions=layers(plane,scale);
    c.save();c.setTransform(1,0,0,1,0,0);
    let m=regions.find(m=>c.isPointInPath(m.path,u,v,'evenodd')||c.isPointInPath(m.volume,u,v,'evenodd'));
    for(const width of [.5,1,2,3,5]){
      if(m)break;
      c.lineWidth=width/scale;
      m=regions.find(m=>c.isPointInStroke(m.path,u,v)||c.isPointInStroke(m.sensors,u,v));
    }
    c.restore();
    return m?.key==='ho'?'hcal':m?.key;
  }
  // A measured shower is drawn in local cell coordinates on the surface it hit.
  // The lengths encode relative signals, not a particle's penetration depth.
  function shower(c,hit,project,rz,px,energy,cells,amount,neutralFraction){
    const [x,y]=project(hit), end=hit.region.endsWith('E'), em=hit.region.startsWith('E');
    const angle=rz?(end?(x<0?Math.PI:0):(y<0?-Math.PI/2:Math.PI/2)):hit.phi;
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
    disc(c,0,0,Math.max(.006,2.45*px),color);
    c.restore();
  }
  // Cache only the stationary detector. The event and markers stay live on top.
  const backgrounds=new WeakMap();
  function backdrop(c,key,paintLayers){
    const {width,height}=c.canvas;
    const signature=[width,height,ink.surface,...key].join('/');
    let cached=backgrounds.get(c);
    if(!cached){
      cached={base:document.createElement('canvas')};
      backgrounds.set(c,cached);
    }
    if(cached.signature!==signature){
      const base=cached.base;
      base.width=width;
      base.height=height;
      const bg=base.getContext('2d');
      bg.setTransform(c.getTransform());
      paintLayers(bg);
      cached.signature=signature;
    }
    c.save();
    c.resetTransform();
    c.drawImage(cached.base,0,0);
    c.restore();
  }
  return {paint,pick,shower,backdrop};
})();
