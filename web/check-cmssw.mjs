// Guard the shared conditions lookup and the stored-vs-refitted track distinction.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const labs=runInNewContext(readFileSync('web/cmssw-model.js','utf8')+';cmsswLabs');
function calculate(key,params={}){
  const lab=labs[key];
  const defaults=Object.fromEntries(lab.controls.map(c=>[c.key,c.value]));
  const state=lab.calculate({...defaults,...params});
  assert.equal(state.captions.length,lab.labels.length,key);
  return state;
}

// The event number changes the measured sample but not the pedestal in a given run.
assert.equal(calculate('setup').signal,48);
assert.equal(calculate('setup',{event:1}).signal,59);
assert.equal(calculate('setup',{run:159}).signal,52);
for(const [base,run,record] of [[0,160,1],[1,200,0],[2,240,1]]){
  const comparison=calculate('iov',{base,run});
  assert.equal(comparison.before.run,run-1);
  assert.equal(comparison.changed[record],true);
  assert.equal(comparison.changed[1-record],false);
  assert.equal(comparison.after.data[record].since,run);
}

for(const run of [100,159,160,199,200,239,240,299]){
  const reference=calculate('globaltag',{run});
  const other=calculate('globaltag',{run,gt:0});
  const override=calculate('globaltag',{run,override:1});
  assert.equal(reference.alignment.value,run<200?0:100);
  assert.equal(reference.pedestal.value,run<160?200:run<240?204:201);
  assert.equal(reference.pedestal.id,calculate('setup',{run}).pedestal.id);
  assert.equal(reference.alignment.id,calculate('conditions',{run}).entry.id);
  assert.equal(reference.pedestal.id,calculate('conditions',{run,record:1}).entry.id);
  assert.equal(override.name,'GT_B');
  assert.equal(override.alignment.mapped,'Align_B');
  assert.equal(override.alignment.tag,other.alignment.tag);
  assert.equal(override.alignment.value,0);
  assert.equal(override.pedestal.id,reference.pedestal.id);

  for(const gt of [0,1]){
    const {saved,fitted,delta}=calculate('refit',{run,gt});
    const shifted=gt===1&&run>=200;
    assert.equal(saved.pt.toFixed(2),'51.30');
    assert.equal(fitted.pt.toFixed(2),shifted?'57.00':'51.30');
    assert.equal(delta.toFixed(2),shifted?'5.70':'0.00');
    // Check that the circle passes through the two outer points and the middle hit.
    const center=fitted.radius-fitted.sagMm/1000;
    assert(Math.abs(Math.hypot(center,fitted.chord/2)-fitted.radius)<1e-10);
  }
}
console.log('CMSSW Fundamentals: 레코드별 IOV 경계·조건 교체·저장 트랙과 재적합 검산 통과');
