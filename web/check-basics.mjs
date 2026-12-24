// Check the numerical examples in the five articles against the player models.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const labs=runInNewContext(readFileSync('web/basics-model.js','utf8')+';basicsLabs');
function calculate(key,overrides={}) {
  const lab=labs[key];
  const defaults=Object.fromEntries(lab.controls.map(control=>[control.key,control.value]));
  const result=lab.calculate({...defaults,...overrides});
  assert.equal(result.captions.length,lab.labels.length,key);
  return result;
}

// Adjacent strips share 100 ADC. Losing one can move a hit, losing both erases it.
const silicon=calculate('silicon');
assert.deepEqual(Array.from(silicon.digis,d=>d.adc),[60,40]);
assert.equal(silicon.recHits[0].x,40);
assert.equal(calculate('silicon',{threshold:41}).recHits[0].x,0);
assert.equal(calculate('silicon',{threshold:61}).recHits.length,0);
assert.equal(calculate('silicon',{threshold:5,noise:1}).clusters.length,2);

// A missing association is distinct from a missing row and from a valid index zero.
assert.equal(calculate('formats').jetPt,53);
const unlinked=calculate('formats',{index:1});
assert.equal(unlinked.row.jetIdx,-1);
assert.equal(unlinked.jetPt,null);
assert.equal(calculate('formats',{species:1}).jetPt,74);
assert.equal(calculate('formats',{species:1,index:1}).row,null);

// Process order is not parentage. Neither an empty instance nor a named process is a wildcard.
const reco=calculate('provenance',{process:1});
assert.equal(reco.result,'tracks:fit:RECO');
assert.equal(calculate('provenance').result,'tracks:fit:REFIT');
assert.deepEqual(Array.from(calculate('provenance').parents),['reco']);
assert.deepEqual(Array.from(calculate('provenance',{beam:1}).parents),['reco','spot']);
assert.equal(calculate('provenance',{instance:1}).result,null);
assert.equal(calculate('provenance',{process:2}).result,null);

// The nearest object crosses the phi seam. The exact edge is excluded by the strict cut.
const trigger=calculate('trigmatch');
assert.deepEqual(Array.from(trigger.muons,m=>m.dr),[.10,.17]);
assert.equal(calculate('trigmatch',{radius:.10}).selected.length,0);
assert.equal(calculate('trigmatch',{radius:.17}).selected.length,1);
assert.equal(calculate('trigmatch',{radius:.18}).selected.length,2);
assert.deepEqual(Array.from(calculate('trigmatch',{filter:1}).selected),['μ₂']);
assert.equal(calculate('trigmatch',{filter:2}).selected.length,2);
assert.equal(calculate('trigmatch',{hlt:0}).selected.length,0);

// Multiple links to A must contribute only one generated muon to the numerator.
const unique=calculate('genmatch');
const nearest=calculate('genmatch',{rule:1});
assert.equal(unique.efficiency,3/4);
assert.equal(nearest.efficiency,2/4);
assert.equal(nearest.pairs.length,4);
assert.equal(nearest.duplicates,2);
assert.equal(nearest.fakes,1);
assert.equal(calculate('genmatch',{radius:.12}).matched,2);
assert.equal(calculate('genmatch',{radius:.04}).matched,0);
assert.equal(calculate('genmatch',{minPt:30}).total,2);
