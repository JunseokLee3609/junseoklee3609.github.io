// Independent of the registry, build directory and browser. Run from the repo root.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {readPage,render} from './render.mjs';

const src=file=>readFileSync(file,'utf8');
const source=['cms-geometry','pme-model','motion/pme'].map(f=>src(`web/${f}.js`)).join('\n;');
const labs=runInNewContext(source+';pmeLabs;');
const near=(x,y,tol=1e-9)=>assert(Math.abs(x-y)<tol,`${x} ≠ ${y}`);
const defaults=lab=>Object.fromEntries(lab.controls.map(c=>[c.key,c.value]));
const model=(id,v={})=>labs[id].calculate({...defaults(labs[id]),...v});
const ids=Object.keys(labs);
assert.equal(ids.length,10);
let cases=0;
for(const [id,lab] of Object.entries(labs)){
  const page=readPage(`notes/cms-${id}.qmd`);
  assert.equal(page.topic,'사건 재구성');
  assert(page.order>=4&&page.order<9);
  assert.deepEqual(page.scenes,['pme-'+id]);
  assert(render(page).html.includes(`<!-- lab: pme-${id} -->`));
  assert(lab.name&&lab.labels.length>=3);
  const inputs=lab.controls.reduce((rows,c)=>{
    const values=c.options?c.options.map((_,i)=>i):[...new Set([c.min,c.value,c.max])];
    return rows.flatMap(row=>values.map(n=>({...row,[c.key]:n})));
  },[{}]);
  for(const v of inputs){
    const s=lab.calculate(v);
    cases++;
    assert.equal(s.captions.length,lab.labels.length);
    for(const [title,note] of s.captions){
      assert(title&&note);assert.doesNotMatch(title+note,/NaN|undefined|Infinity/);
    }
    for(const n of Object.values(s))if(typeof n==='number')assert(Number.isFinite(n),id);
    if(id==='pf-block'){
      const n=s.links.filter(l=>l.on).length;
      assert.equal(s.blocks,Math.max(1,3-n));
      near(s.ray.ecal.r,1.29,1e-5);near(s.ray.hcal.r,1.77,1e-5);
    }else if(id==='pf-balance'){
      near((s.energy-6)*v.response,v.raw);
      if(s.split)near(s.charged+s.neutral,s.energy);
      else near(s.neutral,0);
      assert(s.neutral>=0&&s.charged>0);
      if(!s.low&&!s.split)near(s.charged-v.p,(s.energy-s.charged)/(v.sigma**2));
    }else if(id==='pf-candidate'){
      near(s.charged**2-v.p**2,s.m**2);
      near(s.pt**2,v.p**2+v.energy**2+2*v.p*v.energy*Math.cos(v.angle*Math.PI/180));
    }else if(id==='muon-match'){
      assert.equal(s.segments.length,v.stations);
      near(1000*(s.segments[0].y-s.ray.chambers[0].y),v.dx);
      assert(!s.global||s.standalone&&s.tracker);
    }else if(id==='muon-momentum'){
      near(s.best.p*s.best.k,-1000);near(s.best.dk/Math.abs(s.best.k),s.best.u/100);
    }else if(id==='muon-isolation'){
      near(s.iso*40,v.activity+Math.max(0,5-v.pu/2));
      assert.equal(s.neighbours.filter(n=>!n.inside).length,1);
    }else if(id==='muon-probe'){
      assert(s.all>0&&s.eff>=0&&s.eff<=1);
      assert.equal(s.yes+s.no,s.all);near(s.eff,s.yes/s.all);
      assert(s.raw>=s.yes&&s.count>=s.all);
    }else if(id==='electron-brem'){
      near(s.photon+s.core,40);near(s.origin.r,v.radius,1e-5);
      near(s.electron.k/s.ray.k,40/s.core);near(s.gamma.k,0);
      near(s.gamma.ecal.r,1.29,1e-5);near(s.electron.ecal.r,1.29,1e-5);
      assert(s.single<=s.sc&&s.sc<=40);
      near(s.gamma.path[0].dir,s.origin.dir);
    }else if(id==='electron-gsf'){
      near(s.modes.reduce((n,m)=>n+m.post,0),1);
      assert(s.mean>=28&&s.mean<=38);
    }else if(id==='electron-id'){
      near(s.ep*s.hoe,v.had/40);assert(!s.accepted||!v.conversion);
    }
  }
}

const block=model('pf-block');
assert.deepEqual(Array.from(block.links,l=>l.on),[true,false,true]);
assert(!model('pf-block',{shift:40}).links[1].on);
near(block.links[1].d,.05);near(block.links[2].d,.035,.001);
assert.equal(model('pf-block',{shift:100}).blocks,2);
const base=model('pf-balance');
near(base.energy,30);near(base.pull,Math.sqrt(10));near(base.neutral,10);
near(model('pf-balance',{sigma:6}).charged,20+10/37);
near(model('pf-balance',{response:1}).energy,25.2);
assert(model('pf-balance',{p:36,raw:4}).low);
near(model('pf-candidate').pt,Math.sqrt(34));near(model('pf-candidate',{angle:180}).pt,2);
near(model('pf-candidate',{mass:1}).charged,5.087,.0005);
const match=model('muon-match');
near(match.pull,2);assert(match.tracker&&match.standalone&&match.global);
const one=model('muon-match',{stations:1});assert(one.tracker&&!one.global&&!one.standalone);
assert(!model('muon-match',{scatter:0}).tracker);
near(model('muon-momentum').best.p,52);near(model('muon-momentum',{chi:4}).best.p,50);
near(model('muon-isolation').iso,.1);
const busy=model('muon-isolation',{activity:8});near(busy.iso,.25);assert(busy.id&&!busy.isolated);
const fail=model('muon-isolation',{pull:4});assert(!fail.id&&fail.isolated);
const id=model('muon-probe'),iso=model('muon-probe',{target:1});
assert.deepEqual([id.raw,id.count,id.yes,id.all,iso.yes,iso.all],[9,12,8,10,6,8]);
near(id.eff*iso.eff,.6);
const brem=model('electron-brem'),late=model('electron-brem',{radius:.85}),hard=model('electron-brem',{fraction:70});
near(brem.bend.at(-1)[1],24.29,.01);
near(brem.gap,18.83,.01);near(late.gap,3.37,.01);
assert.deepEqual([brem.single,brem.sc,late.single,hard.sc],[28,40,40,12]);
near(model('electron-brem',{fraction:70,window:50}).sc,40);
near(model('electron-gsf').large,1/(1+Math.exp(-1.6)));
near(model('electron-gsf',{outer:33,prior:30}).large,.3);
assert(model('electron-gsf',{outer:37}).large<.5);
assert(model('electron-id').accepted);
for(const change of [{dphi:24},{had:3},{near:8},{conversion:2},{energy:30}])assert(!model('electron-id',change).accepted);
console.log(`PF·뮤온·전자: ${ids.length}개 글과 모형, ${cases}개 입력 조합 및 본문 반례 검산 통과`);
