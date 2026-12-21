// Check the same physics and geometry code bundled into the articles, not a second model.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const src=['pbpb/lead-after','pbpb/lead-cms','web/cms-geometry','web/cms-display']
  .map(f=>readFileSync(f+'.js','utf8')).join('\n;\n');
const {leadPF,cmsLab,recoLab,cmsEvent,g,focusFor}=runInNewContext(
  src+
  ';({leadPF,cmsLab,recoLab,cmsEvent,g:cmsGeometry,focusFor:cmsDisplay.focusFor})',{lang:ko=>ko});
const event=cmsLab.model({b:.67,area:58},60,45,true,[true,true,true]);
const model=(key,alt=false)=>recoLab[key]&&{...recoLab[key],...recoLab[key].run(alt)};
const scene=(key,eta=0,alt=false,sample=leadPF.samples[0])=>
  cmsEvent(key,{event,sample,lesson:model(key,alt)},eta);
const near=(x,y,eps=1e-6)=>assert(Math.abs(x-y)<eps,`${x} ≠ ${y}`);

const ray=(q,eta=0,pt=10)=>g.trace({pt,phi:0,q,eta,stop:'muon'});
const pos=ray(1),neg=ray(-1),neutral=ray(0);
assert.deepEqual(Array.from(pos.hits.slice(0,4),p=>Math.round(p.r*1000)),[29,68,109,160]);
assert.equal(pos.hits.length,14);
near(pos.ecal.r,1.29);near(pos.hcal.r,1.77);
assert.equal(pos.chambers.length,4);
assert(pos.chambers.every(h=>h.station==='MB'));
assert(pos.ecal.y<0&&neg.ecal.y>0);
near(pos.ecal.y,-neg.ecal.y);
near(pos.ecal.y,-(1.29**2)*0.3*3.8/(2*10),2e-6);
near(ray(1,0,20).ecal.y,.5*pos.ecal.y,2e-6);
assert.equal(neutral.hits.length,0);
assert.equal(neutral.chambers.length,0);
assert(neutral.path.every(p=>p.y===0));
for(const sign of [-1,1]){
  const forward=ray(-1,sign*2);
  near(forward.ecal.z,sign*3.15);
  assert.equal(forward.hcal.region,'HE');
  assert.deepEqual(Array.from(forward.hits.filter(h=>h.pixel&&Math.abs(h.z)>.267),
    h=>Math.round(h.z*1000)),[291,396,516].map(mm=>sign*mm));
  assert.equal(forward.chambers.length,4);
  assert(forward.chambers.every(h=>h.station==='ME'));
}

for(const alt of [false,true]){
  const track=scene('track',0,alt).particles[0];
  assert.equal(track.pt.toFixed(1),alt?'36.0':'26.2');
  near(1/Math.abs(track.k),track.pt/(.3*3.8));
  const mu=scene('muon',0,alt).particles;
  assert.equal(mu[0].chambers.length,3);
  assert.equal(mu.find(p=>p.role==='global')?.pt.toFixed(1),alt?undefined:'49.1');
  const [parent,e,photon]=scene('electron',0,alt).particles;
  near(e.pt+photon.pt,40);
  near(photon.pt,alt?2:12);
  assert(Math.abs(e.k)>Math.abs(parent.k));
  near(e.path[0].s,parent.path.at(-1).s);
  const pair=scene('photon',0,alt).particles;
  assert.equal(pair[0].hits.length,0);
  assert.equal(pair.length,alt?3:1);
  if(alt)assert(pair[1].k*pair[2].k<0);
  assert.equal(scene('charged',0,alt).particles.length,alt?2:1);
  assert.equal(scene('neutral',0,alt).particles[0].q,alt?0:1);
  const jet=model('jet',alt);
  assert.equal(jet.jets[0].pt.toFixed(1),'64.8');
  assert.equal(jet.jets.filter(j=>j.pt>jet.sub).length,alt?1:2);
  assert.equal(model('met',alt).mag.toFixed(1),alt?'36.9':'20.0');
}

const keys=['response','tracks','vertex','reco','analysis',...Object.keys(recoLab)];
for(const key of keys){
  const flags=recoLab[key]?[false,true]:[false];
  for(const alt of flags)for(const sample of key==='reco'?leadPF.samples:[leadPF.samples[0]]){
    const f=model(key,alt),steps=f?.labels??cmsLab.lessons[key]?.topics??leadPF.layers;
    for(let n=-4;n<=4;n++){
      const view=scene(key,n/2,alt,sample);
      for(const p of view.particles){
        assert(p.path.every(h=>Number.isFinite(h.x+h.y+h.z)));
        assert(p.hits.every((h,j)=>h.s<=p.path.at(-1).s+1e-7&&(!j||h.s>p.hits[j-1].s)));
        if(!p.q)assert.equal(p.hits.length,0);
        if(p.stop==='ecal'&&p.role!=='parent')assert(p.ecal);
        if(p.stop==='hcal')assert(p.hcal);
      }
      steps.forEach((_,step)=>{
        const lens=focusFor({...view,event,f,step,rz:n!==0,project:p=>n?[p.z,p.r]:[p.x,p.y]});
        assert(lens.focus.every(Number.isFinite)&&lens.span>0);
        assert(!/undefined|NaN|스테이션 0/.test(lens.detail),key+': '+lens.detail);
        if(key==='response'&&step===3&&n===0)assert.equal(lens.detail,'스테이션 4곳');
      });
    }
  }
}
console.log('CMS 검증: 단면·곡률·교차점·단계별 확대 영역 · '+keys.length+'개 장면');
