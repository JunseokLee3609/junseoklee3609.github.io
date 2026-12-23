// Metres, radians and GeV (c = 1). Phase-1 envelopes, not a CMSSW material map.
// Design references and the approximations are listed alongside the lab in explorer.mjs.
const cmsGeometry = (() => {
  const field = 3.8;
  // [radius, half-length], [|z|, inner radius, outer radius]
  const barrel = [
    ...[.029,.068,.109,.160].map(r=>[r,.267]),
    ...[.255,.339,.419,.498].map(r=>[r,.70]),
    ...[.608,.692,.780,.868,.965,1.080].map(r=>[r,1.18])
  ];
  const disks = [
    ...[.291,.396,.516].map(z=>[z,.045,.161]),
    ...[.80,.90,1.00].map(z=>[z,.20,.50]),
    ...[1.24,1.38,1.53,1.68,1.86,2.04,2.23,2.45,2.70].map((z,i)=>[z,i<3?.22:i<6?.33:.40,1.10])
  ];
  // Calorimeter outlines as (z,r) in one quadrant; the first edge is the front face.
  const calo = {
    EB:[[0,1.29],[2.70,1.29],[3.04,1.52],[0,1.52]],
    EE:[[3.15,.32],[3.15,1.63],[3.37,1.71],[3.37,.33]],
    HB:[[0,1.77],[3.10,1.77],[4.32,2.47],[4.32,2.95],[0,2.95]],
    HE:[[3.88,.40],[3.88,2.20],[4.32,2.46],[5.62,2.95],[5.62,.48]],
    HF:[[11.15,.13],[11.15,1.30],[12.8,1.30],[12.8,.13]]
  };
  const coil = [2.98,3.81,6.25]; // cryostat, including winding/support
  const steel = [[4.615,4.900],[5.350,5.970],[6.375,6.995]];
  const wheels = [0,2.691,5.352], halfWheel=1.268;
  const mb = [4.32,5.125,6.17,7.24];
  // Two RPC layers flank MB1 and MB2; MB3 and MB4 have one inner layer.
  const rpc = mb.map((r,i)=>i<2 ? [[r-.23,r-.16],[r+.16,r+.23]] : [[r-.23,r-.16]]);
  const gem = [5.66,5.74,1.45,2.30];
  const endIron = [[7.269,7.861],[8.524,9.116],[9.784,10.016],[10.68,10.91]];
  const me = [[6.96,1.2,6.95],[8.19,1.5,6.95],[9.45,1.7,6.95],[10.35,1.9,6.95]];
  const sector = Math.PI/6;
  const face = p=>p.r*Math.cos(p.phi-Math.round(p.phi/sector)*sector);
  const onWheel = z=>wheels.some(center=>Math.abs(Math.abs(z)-center)<=halfWheel);

  // Integrate an exact circular arc over each transverse step, tangent outside the
  // solenoid. Polar angle is fixed: dz/ds_xy = sinh(eta). All examples go outward.
  function advance(p, ds, k, slope){
    const turn=k*ds, angle=p.dir+turn/2;
    const chord=turn===0?ds:2*Math.sin(turn/2)/k;
    const x=p.x+chord*Math.cos(angle), y=p.y+chord*Math.sin(angle);
    return {x,y,r:Math.hypot(x,y),phi:Math.atan2(y,x),z:p.z+ds*slope,dir:p.dir+turn,s:p.s+ds};
  }
  function crossing(points, distance){
    // First outward intersection. Nominal surface positions, no hit smearing.
    if(distance(points[0])>0 || distance(points.at(-1))<0)return null;
    let lo=0, hi=points.length-1;
    while(hi-lo>1){
      const m=(lo+hi)>>1;
      if(distance(points[m])<0)lo=m;else hi=m;
    }
    const a=points[lo], b=points[hi], t=-distance(a)/(distance(b)-distance(a)||1);
    const x=a.x+(b.x-a.x)*t, y=a.y+(b.y-a.y)*t;
    return {x,y,r:Math.hypot(x,y),phi:Math.atan2(y,x),z:a.z+(b.z-a.z)*t,
      dir:a.dir+(b.dir-a.dir)*t,s:a.s+(b.s-a.s)*t};
  }
  function trace({pt,phi,eta=0,z=0,q,origin,stop='tracker',radius,stations=4}){
    const start=origin??{x:0,y:0,z,r:0,phi,dir:phi,s:0};
    const path=[start], hits=[], chambers=[];
    const slope=Math.sinh(eta), k=-.3*field*q/pt;
    const maxR=radius??({tracker:1.13,ecal:1.55,hcal:2.98,muon:7.84})[stop];
    const maxZ=({tracker:2.80,ecal:3.42,hcal:5.64,muon:10.95})[stop];
    let p=start;
    while(p.r<maxR && Math.abs(p.z)<maxZ && p.s<9){
      const ds=(p.r<1.6?.008:.035)/Math.cosh(eta);
      p=advance(p,ds,p.r<3 && Math.abs(p.z)<coil[2]?k:0,slope);
      path.push(p);
    }
    const atR=r=>crossing(path,a=>a.r-r);
    const atZ=z=>crossing(path,a=>Math.abs(a.z)-z);
    if(q){
      barrel.forEach(([r,half],i)=>{
        const h=atR(r);
        if(h&&h.s>start.s+1e-7&&Math.abs(h.z)<=half)hits.push({...h,pixel:i<4});
      });
      disks.forEach(([z,min,max],i)=>{
        const h=atZ(z);
        if(h&&h.s>start.s+1e-7&&h.r>=min&&h.r<=max)hits.push({...h,pixel:i<3});
      });
      hits.sort((a,b)=>a.s-b.s);
    }
    if(q&&stop==='muon'){
      for(const r of mb){
        const h=crossing(path,a=>face(a)-r);
        if(h&&onWheel(h.z))chambers.push({...h,station:'MB'});
      }
      for(const [meIndex,[z,min,max]] of me.entries()){
        const h=atZ(z);
        if(h&&h.r>=min&&h.r<=max)chambers.push({...h,station:'ME',meIndex});
      }
      chambers.sort((a,b)=>a.s-b.s);
      chambers.splice(stations);
    }
    function front(b,d){
      const [[,r],[half]]=calo[b], [[z,min],[,max]]=calo[d];
      const h=atR(r);
      if(h&&Math.abs(h.z)<=half)return {...h,region:b};
      const e=atZ(z);
      if(e&&e.r>=min&&e.r<=max)return {...e,region:d};
      // Sloping HB/HE interface, between the barrel face and the HE plane.
      if(b==='HB'){
        const edge=crossing(path,a=>a.r-r-(Math.abs(a.z)-half)*.70/1.22);
        if(edge&&Math.abs(edge.z)<=4.32&&Math.abs(edge.z)>=half)return {...edge,region:b};
      }
      return null;
    }
    const ecal=front('EB','EE'), hcal=front('HB','HE');
    const end=radius?atR(radius):stop==='ecal'?ecal:stop==='hcal'?hcal:null;
    if(end){
      path.splice(path.findIndex(a=>a.s>=end.s),Infinity,end);
      while(hits.length&&hits.at(-1).s>end.s+1e-7)hits.pop();
    }
    return {path,hits,chambers,ecal,hcal,q,pt,eta,k,stop};
  }
  return {field,barrel,disks,calo,coil,steel,mb,rpc,gem,me,wheels,halfWheel,endIron,sector,trace};
})();

// Build only on input/view changes, never refit or propagate particles per frame.
function cmsEvent(id, state, eta=0){
  const {event:e,lesson:f,sample}=state;
  const key=f?.key??id, particles=[];
  const scale=Math.cosh(eta);
  function add(symbol,pt,phi,options={}){
    const [q,stop]={
      'e⁻':[-1,'ecal'],'e⁺':[1,'ecal'],'γ':[0,'ecal'],'h⁺':[1,'hcal'],
      'h⁰':[0,'hcal'],'μ⁻':[-1,'muon'],'−':[-1,'tracker'],'+':[1,'tracker']
    }[symbol];
    const ray={symbol,...options,...cmsGeometry.trace({q,stop,pt,phi,eta,...options})};
    particles.push(ray);
    return ray;
  }
  const phi=.64;
  switch(key){
    case 'kalman': case 'tracks': case 'track': {
      const fit=add(f?'−':'+',f?.pt??3.6,phi);
      if(f){
        const sag=mm=>.3*cmsGeometry.field*(125/mm+mm/2000);
        add('−',sag(5),phi,{role:'seed'});
        for(const b of f.branches)add('−',sag(5+b.x),phi,{role:'branch',branch:b});
      }else add('+',2.1,phi+.035,{role:'branch'});
      fit.role='fit';
      break;
    }
    case 'vertex':
      e.measurements.forEach(([z],i)=>add(i===1?'+':'−',4+i,[.36,2.34,-1.4][i],{
        z:z/1000,eta:[-1.2,.85,.35][i],tag:'ABC'[i]
      }));
      break;
    case 'muon':
      add('μ⁻',54,phi,{stations:3,role:'outer'});
      // Project the toy pull into a transverse angular displacement (σ ≈ 14 mrad).
      add('μ⁻',48,phi+f.pull*.014,{role:'inner',stations:0});
      if(f.ok)add('μ⁻',f.pt,phi+.008,{stations:3,role:'global'});
      break;
    case 'electron': case 'photon': {
      const electron=key==='electron';
      const parent=add(electron?'e⁻':'γ',(electron?40:30)/scale,phi,
        electron||f.converted?{radius:.255,role:'parent'}:{});
      const origin=parent.path.at(-1);
      if(electron){
        add('e⁻',f.core/scale,origin.dir,{origin,energy:f.core});
        add('γ',f.loss/scale,origin.dir,{origin,energy:f.loss});
      }else if(f.converted){
        add('e⁻',15/scale,phi,{origin});add('e⁺',15/scale,phi,{origin});
      }
      break;
    }
    case 'charged': case 'neutral': {
      const charged=f.track&&add('h⁺',f.p/scale,phi,{energy:f.raw});
      // One measured shower, even when PF assigns energy to two candidates.
      if(f.n)add('h⁰',f.n/scale,charged?charged.hcal?.phi??phi:phi,{shared:!!charged,energy:f.raw});
      break;
    }
    case 'jet': case 'analysis':
      (f?.inputs??e.points).forEach((p,i)=>add(i===0?'h⁺':i===1?'γ':'h⁰',p.pt,p.phi,{
        eta:p.rap??0,tag:p.id,soft:i>=3,energy:p.pt
      }));
      break;
    case 'met':
      f.vectors.forEach(([x,y],i)=>add(['e⁻','h⁺','μ⁻'][i],Math.hypot(x,y),Math.atan2(y,x),{missing:i>=f.used.length}));
      break;
    case 'response': case 'reco':
      leadPF.samples.forEach(({symbol,tag},i)=>add(symbol,[8,10,5,12,18][i],cmsLab.layout[tag][0],{
        tag,selected:sample.tag===tag,eta:key==='response'?[eta,-eta,eta*.48,-eta*.65,eta][i]:eta
      }));
      break;
    default: throw Error('Unknown CMS event: '+key);
  }
  // A single cluster on the original flight axis for equal-energy conversion daughters.
  const cluster=key==='photon'&&f.converted
    ? cmsGeometry.trace({pt:30/scale,phi,eta,q:0,stop:'ecal'}).ecal
    : null;
  return {key,particles,cluster};
}
