import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=['cms-geometry','scope-model'].map(name=>readFileSync('web/'+name+'.js','utf8')).join('\n');
const {detector,lut,quality,hlt,detectorFlight}=runInNewContext(source+';({...scopeLabs,detectorFlight});');
const simulate=(lab,changes={})=>{
  const defaults=Object.fromEntries(lab.controls.map(c=>[c.key,c.value]));
  return lab.calculate({...defaults,...changes});
};

for(const [,code] of Object.values(detector.parts)){
  assert(existsSync('_site/figures/cms/CMS-PHO-'+code+'.jpg'),code);
}
// A single-layer lesson still shows the whole flight, even after switching species.
for(const species of [0,1,2,3]){
  for(let first=0;first<4;first++){
    const state=detector.calculate({species,eta:.4,pt:12},{first,end:first+1});
    const end=state.ends[state.stop];
    let last=0;
    for(let frame=0;frame<=100;frame++){
      const {distance}=detectorFlight(state,first,frame/100);
      assert(distance>=last-1e-8&&distance<=end+1e-8,'flight cannot reverse or overshoot');
      last=distance;
    }
    assert.equal(last,end);
    if(species<2)assert.equal(state.chambers.filter(hit=>hit.s<=last).length,4);
  }
}
const overlap=simulate(detector,{eta:1.2});
assert.equal(overlap.chambers.map(c=>c.station).join(' '),'MB ME ME ME ME');
assert.equal(simulate(detector,{species:2}).hits.length,0);
assert.equal(simulate(detector,{species:3}).stop,2);

// Mode 15: the two consecutive inputs share a bin. The next changes bit 7.
assert.equal(simulate(lut).address,0x255B6A45);
assert.equal(simulate(lut,{bc:22}).address,0x255B6A45);
assert.equal(simulate(lut,{bc:23}).address,0x255B6AC5);
assert.equal(simulate(lut,{ab:511,bc:255,cd:255}).address,0x255BFFFF);
const modes=quality.controls.find(c=>c.key==='modeIndex').options;
const mode7=modes.indexOf('M7');
const m3=simulate(quality,{modeIndex:modes.indexOf('M3')});
assert.equal(m3.view.stations.filter(st=>st.used).map(st=>st.hit.meIndex+1).join(','),'3,4');
assert.equal(m3.qual,4);
assert.equal(m3.ok,false);
// Near the beam hole the track skips ME2. Its next crossing is still ME3.
const sparse=simulate(quality,{theta:6}).view.stations;
assert.equal(sparse.map(st=>st.hit?st.hit.meIndex+1:'-').join(''),'1-3-');
assert.equal(simulate(quality,{modeIndex:mode7,promote:1,theta:50}).qual,12);
assert.equal(simulate(quality,{modeIndex:mode7,promote:1,theta:51}).qual,11);
assert.equal(simulate(quality,{modeIndex:mode7}).ok,false);
assert.equal(simulate(quality,{modeIndex:mode7,maskIndex:1}).ok,true);
assert.equal(simulate(quality,{theta:88,hw:45}).ok,true);
assert.equal(simulate(quality,{theta:89}).ok,false);
assert.equal(simulate(quality,{hw:44}).ok,false);

// The L1 fallback is not retried for a link whose L2 reference is missing.
assert.equal(simulate(hlt,{link:0,stations:1,pt:24,sum:3.3}).ok,true);
assert.equal(simulate(hlt,{link:1,stations:1}).iso,null);
assert.equal(simulate(hlt,{link:1,stations:2}).ok,true);
assert.equal(simulate(hlt,{link:2,stations:2}).iso,null);
assert.equal(simulate(hlt,{seed:1}).status[2],'미실행');
assert.equal(simulate(hlt,{pt:23.5}).status[3],'미실행');
assert.equal(simulate(hlt,{pt:25,sum:3.5}).ok,false);
console.log('CMS 검출기·트리거: 사진, 겹침 영역 교점, LUT 비트, quality, HLT 매칭·격리 경계 통과');
