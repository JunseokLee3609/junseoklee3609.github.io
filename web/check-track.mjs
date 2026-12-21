import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=['cms-geometry','track-model'].map(file=>readFileSync(`web/${file}.js`,'utf8')).join('\n');
const labs=runInNewContext(source+';trackLabs;');
const near=(x,y)=>assert(Math.abs(x-y)<1e-9,`${x} ≠ ${y}`);
function model(id,overrides={}){
  const lab=labs[id];
  const values=Object.fromEntries(lab.controls.map(c=>[c.key,c.value]));
  return lab.calculate({...values,...overrides});
}
let cases=0;
for(const [id,lab] of Object.entries(labs)){
  const inputs=lab.controls.reduce((rows,c)=>rows.flatMap(row=>{
    const values=c.options?c.options.map((_,i)=>i):[c.min,c.value,c.max];
    return values.map(n=>({...row,[c.key]:n}));
  }),[{}]);
  for(const v of inputs){
    const s=model(id,v);
    assert.equal(s.captions.length,lab.labels.length);
    for(const [title,note] of s.captions){
      assert(title&&note); assert.doesNotMatch(title+note,/NaN|Infinity|undefined/);
    }
    for(const n of Object.values(s))if(typeof n==='number')assert(Number.isFinite(n),id);
    if(s.hits){
      assert(s.hits.length>0);
      near(s.radius,v.pt/(.3*3.8));
      near(Math.hypot(s.px,s.py,s.pz),s.p);
      near(s.pt/s.p,Math.cos(s.lambda));
      const p=s.path[0];
      near(1000*(p.y*Math.cos(s.phi)-p.x*Math.sin(s.phi)),s.d);
      near(s.dsz,s.z/Math.cosh(v.eta));
    }
    if(id==='impact'){
      const dx=s.foot[0]-s.b[0],dy=s.foot[1]-s.b[1];
      near(dx*s.ux+dy*s.uy,0); near(dy*s.ux-dx*s.uy,s.d);
    }
    if(id==='dca'){
      near(s.u+s.z3*s.slope,0);
      near(s.dca,Math.hypot(v.d,v.z/Math.cosh(v.eta)));
      assert(s.dca>=Math.abs(v.d)-1e-8&&s.dca<=s.at2+1e-8);
    }
    if(id==='prompt'){
      near(s.dca,v.source*v.flight*Math.sin(Math.PI*v.angle/180));
      if(!v.source)near(s.value,0);
      for(const row of s.bins){
        assert(Number.isFinite(row.p+row.b)&&Math.min(row.b,row.p)>=0);
        if(!s.scale)near(row.p,row.b);
      }
    }
    if(id==='kinfit'){
      const variance=s.sigma**2,shift=s.z1+s.rho*s.sigma*(s.target-s.mass)/s.sm;
      const weight=variance*(1-s.rho**2);
      near(s.zFree,(400*s.z1+variance*s.z2)/(400+variance));
      near(s.zFit,v.constraint?(400*shift+weight*s.z2)/(400+weight):s.zFree);
      near(s.p*s.p+4*.105658**2,s.mFit**2);
      assert(s.sz<=s.szFree+1e-10&&s.chi>=s.chiFree);
      if(!v.rho)near(s.zFree,s.zFit);
      if(v.constraint)near(s.mFit,s.target);
    }
    if(id==='quality'){
      const residuals=s.residuals.filter(z=>z!==null);
      assert.equal(residuals.length,s.n);
      near(residuals.reduce((sum,z)=>sum+z*z,0),v.chi*s.ndof);
      assert(Math.max(...residuals.map(Math.abs))<4.5);
    }
    if(id==='mass'){
      const m=[.105658,.139570,.493677,.938272];
      const m1=m[v.hypothesis],m2=v.hypothesis===3?m[1]:m1;
      near(s.m**2,m1**2+m2**2+2*(s.e1*s.e2-s.pt1*s.pt2*Math.cos(v.opening*Math.PI/180)));
      assert(s.m>=m1+m2-1e-9);
    }
    cases++;
  }
}
assert.equal(model('dca').dca.toFixed(1),'99.7');
assert.equal(model('prompt').ell.toFixed(1),'190.6');
assert.equal(model('prompt',{kind:1}).dca.toFixed(1),'86.8');
assert.equal(model('kinfit').penalty.toFixed(2),'5.35');
const {n,pixels,k}=model('record');
assert.equal(n,14); assert.equal(pixels,4); assert.equal(model('record',{gap:1}).n,n-1);
near(k,-model('record',{sign:1}).k);
near(model('impact',{angle:0}).d,0);
near(model('impact',{flight:0}).dz,0);
near(model('impact').pull,-120*Math.sin(40*Math.PI/180)/Math.hypot(18,10));
near(model('covariance').sigma,Math.sqrt(240));
near(model('covariance',{rho:0}).sigma,Math.sqrt(800));
near(model('covariance',{rho:.7}).sigma,Math.sqrt(1360));
near(model('secondary',{angle:-45}).projection,12/Math.sqrt(2));
near(model('secondary',{dz:1}).zPull,Math.sqrt(50));
assert.equal(model('quality',{d:400,chi:1.5}).level,2);
assert.equal(model('quality',{lost:3}).level,1);
assert.equal(model('quality',{lost:9}).level,-1);
for(const [level,totals] of [[9,6,2,1],[7,5,1,1],[4,4,0,0]].entries()){
  const {count,matched,dup,fake}=model('efficiency',{level});
  assert.deepEqual([count,matched,fake,dup],totals);
  assert.equal(count,matched+fake+dup);
}
near(model('mass',{opening:0}).m,2*.105658);
near(model('mass',{opening:180}).p,0);
assert.equal(model('mass').m.toFixed(4),'3.0937');
console.log(`트랙 실습 ${Object.keys(labs).length}개 · 입력 ${cases}조합 및 물리량 검산 통과`);
