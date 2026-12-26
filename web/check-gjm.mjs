// Standalone: uses the actual models, never builds or reads _site.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {readPage,render} from './render.mjs';

const source=['cms-geometry','gjm-model'].map(k=>readFileSync(`web/${k}.js`,'utf8')).join('\n');
const labs=runInNewContext(source+';gjmLabs;');
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<=tol,`${a} ≠ ${b}`);
const values=lab=>Object.fromEntries(lab.controls.map(c=>[c.key,c.value]));
const model=(key,v={})=>labs[key].calculate({...values(labs[key]),...v});
const {hypot,cos,cosh,sqrt,PI}=Math;
const orders=new Set();
let cases=0,rounds=0;
function checkClustering(s){
  assert.equal(s.steps.length,s.inputs.length);
  for(const [i,step] of s.steps.entries()){
    const {before,distances,a,b,out}=step;
    assert.equal(before.length,s.inputs.length-i);
    assert.equal(distances.length,before.length*(before.length+1)/2);
    const expected=[];
    // Independent distance calculation using the short arc in [0, pi].
    for(const p of before){
      expected.push(1/(p.pt*p.pt));
      for(const q of before.slice(before.indexOf(p)+1)){
        const d=Math.abs(p.phi-q.phi),arc=Math.min(d,2*PI-d);
        expected.push(((p.y-q.y)**2+arc**2)/(s.radius*Math.max(p.pt,q.pt))**2);
      }
    }
    expected.sort((x,y)=>x-y).forEach((d,k)=>near(distances[k].d,d,1e-12));
    assert.equal(distances[0].a,a);assert.equal(distances[0].b,b);
    if(b){
      for(const key of ['x','v','z','e'])near(out[key],a[key]+b[key]);
      near(out.y,Math.atanh(out.z/out.e));
      near(out.mass**2,out.e**2-out.x**2-out.v**2-out.z**2);
    }else assert(s.jets.includes(a));
    rounds++;
  }
  assert.equal(s.jets.map(j=>j.name).join('').split('').sort().join(''),s.inputs.map(p=>p.name).join(''));
  for(const key of ['x','v','z','e'])near(s.inputs.reduce((n,p)=>n+p[key],0),s.jets.reduce((n,j)=>n+j[key],0));
}
assert.equal(Object.keys(labs).length,10);
for(const [key,lab] of Object.entries(labs)){
  const p=readPage(`notes/cms-${key}.qmd`);
  assert.equal(p.topic,'사건 재구성');assert(p.subtopic);
  assert.equal(Math.floor(p.order),{photon:9,jet:10,met:11}[key.split('-')[0]]);
  assert(!orders.has(p.order)&&p.order%1!==0);orders.add(p.order);
  assert.deepEqual(p.scenes,['gjm-'+key]);
  const {html}=render(p);
  assert(html.includes(`<!-- lab: gjm-${key} -->`));assert(!html.includes('katex-error'));
  for(const [,file,anchor] of html.matchAll(/href="(cms-[\w-]+)\.html(?:#([\w-]+))?"/g)){
    const name=`notes/${file}.qmd`;assert(existsSync(name),name);
    if (!anchor) continue;
    const target = readPage(name);
    if (/^section-\d+$/.test(anchor)) {
      assert(render(target).headers.some(h => h.id === anchor), `${name}#${anchor}`);
    } else {
      assert(target.scenes?.includes(anchor), `${name}#${anchor}`);
    }
  }
  const inputs=lab.controls.reduce((rows,c)=>rows.flatMap(row=>{
    const vals=c.options?c.options.map((_,j)=>j):[...new Set([c.min,c.value,c.max])];
    return vals.map(n=>({...row,[c.key]:n}));
  }),[{}]);
  for(const v of inputs){
    const s=lab.calculate(v);cases++;
    assert.equal(s.captions.length,lab.labels.length);
    for(const [a,b] of s.captions){assert(a&&b);assert.doesNotMatch(a+b,/NaN|undefined|Infinity/);}
    for(const n of Object.values(s))if(typeof n==='number')assert(Number.isFinite(n),key);
    if(key==='photon-direction'){
      near(s.pt,v.energy*s.r/hypot(s.r,s.z-v.pv/100));
      assert.equal(s.pair.length,2*v.convert);
      if(v.convert){
        near(s.v.r,v.radius/100,1e-5);near(s.pair[0].pt+s.pair[1].pt,s.ray.pt);
        assert(s.pair[0].ecal.phi>0&&s.pair[1].ecal.phi<0);
        for(const p of s.pair){near(p.ecal.r,1.29,1e-5);assert(p.hits.every(hit=>hit.r>s.v.r));}
      }else near(s.gap,0);
    }
    if(key==='photon-shape'){
      near(s.e3,v.seed+v.side+6);near(s.e5,s.e3+v.edge);near(s.raw,s.e5+v.wing);
      near(s.r9,s.e3/s.raw);assert(s.cells.length===25&&s.r9<=1);
      const w=x=>Math.max(0,4.7+Math.log(x/s.e5));
      const norm=w(v.seed)+w(v.side)+3*w(2)+w(v.edge);
      near(s.width,.0174*sqrt((2*w(2)+4*w(v.edge))/norm-(2*w(v.edge)/norm)**2));
    }
    if(key==='photon-id'){
      near(s.iso,(v.offset<.3?v.charged:0)+Math.max(0,2.5-v.rho/10));
      assert.equal(s.tests.every(Boolean),v.match!==2&&v.had<1.5&&s.iso<3);
    }
    if(s.steps)checkClustering(s);
    if(key==='jet-mass'){
      near(s.jet.mass**2,s.same?100*v.soft*(cosh(v.offset)-cos(v.angle)):0);
      assert(s.frac>0&&s.frac<=1);
    }
    if(key==='jet-response'){
      near(s.corrected*v.scale+s.offset,s.kept);near(s.smeared-60,v.sf*(s.corrected-60));
    }
    if(key==='jet-background'){
      near(s.corr+s.sub,v.raw);near(s.sub,PI*v.radius**2*v.rho);near(s.err,v.spread*s.area);
    }
    if(key.startsWith('met-')){
      near(s.missing.x,-12*s.truth+50*(1-v.scale)-16*v.missed);near(s.missing.y,-16*s.truth-8*v.missed);
      near(s.visible.mag,s.missing.mag);assert(s.scalar>=s.missing.mag);
      near(s.type1.x,s.missing.x-50*v.scale*(s.factor-1));near(s.type1.y,s.missing.y);
      near(s.varied.x,s.type1.x-s.du.x);near(s.varied.y,s.type1.y-s.du.y);
      if(key==='met-significance'){
        near(s.score,s.missing.x**2/(v.jet**2+v.soft**2)+s.missing.y**2/v.soft**2);
        assert(s.p>0&&s.p<=1);
      }
    }
  }
}
const gamma=model('photon-direction'),later=model('photon-direction',{radius:90}),pv=model('photon-direction',{pv:10});
assert(gamma.gap>later.gap&&gamma.hits>later.hits);near(gamma.gap,pv.gap);
assert(!gamma.ok&&pv.ok);near(gamma.pt,30/sqrt(1.25));
near(model('photon-shape').r9,28/30);near(model('photon-shape',{seed:16,wing:5}).r9,.8);
near(model('photon-shape',{wing:9}).width,model('photon-shape').width);
assert(model('photon-id',{match:1}).tests.every(Boolean));assert(!model('photon-id',{match:2}).tests.every(Boolean));
assert(!model('photon-id',{offset:.30}).inside);
const jets=model('jet-antikt');near(jets.steps[0].distances[0].d,81e-6);
assert(jets.inputs[0].phi>3&&jets.inputs[1].phi< -3);
assert.equal(jets.steps.map(d=>d.out.name+(d.b?'+':'!')).join(' '),'AB+ AB! CD+ CD!');
assert.equal(model('jet-antikt',{angle:.5}).jets.length,3);
// At Δφ=R the two candidates have equal pair and leading beam distances.
// Sample both sides as well, so near-boundary inputs are not treated as ties.
for(let i=10;i<=80;i+=10)for(let soft=5;soft<=40;soft++){
  const radius=i/100;
  for(const delta of [-1e-8,0,1e-8]){
    const opts={radius,angle:radius+delta,soft};
    const [seam,rotated]=[0,1].map(boundary=>model('jet-antikt',{...opts,boundary}));
    const signature=s=>s.steps.map(step=>step.out.name+(step.b?' +':' !')).join(' ');
    assert.equal(signature(seam),signature(rotated),JSON.stringify(opts));
    if(radius===.4)assert.equal(seam.jets.length,delta<0?2:3);
  }
}
for(const angle of [.02,.18,.3,.5,.9]){
  const seam=model('jet-antikt',{angle}),rotated=model('jet-antikt',{angle,boundary:1});
  assert.equal(seam.jets.map(j=>j.name).join(),rotated.jets.map(j=>j.name).join());
  seam.steps.forEach((step,j)=>near(step.distances[0].d,rotated.steps[j].distances[0].d,1e-12));
}
near(model('jet-mass').jet.pt,sqrt(2725+1500*cos(.18)));near(model('jet-mass',{radius:.2,offset:.3}).jet.mass,0);
near(model('jet-response').corrected,62.5);near(model('jet-response',{neutral:1}).smeared,57);
assert(model('jet-background').xj<1&&model('jet-background',{rho:70}).xj>1);
near(model('met-balance',{missed:1}).missing.mag,hypot(28,24));near(model('met-balance',{truth:0,scale:.6}).missing.mag,20);
near(model('met-correction').type1.mag,20);near(model('met-correction',{shift:-50}).varied.mag,sqrt(365));
near(model('met-significance').score,5.44);near(model('met-significance',{soft:6}).score,2+256/36);
console.log(`GJM: ${orders.size} articles and labs, ${cases} parameter combinations, ${rounds} clustering rounds OK`);
