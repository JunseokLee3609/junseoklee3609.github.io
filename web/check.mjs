import { strict as assert } from 'node:assert';
import './check-cms.mjs';
import './check-scope.mjs';
import './check-track.mjs';
import './check-pme.mjs';
import './check-gjm.mjs';
import './check-basics.mjs';
import './check-cmssw.mjs';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { posts, topics, series } from './catalog.mjs';

import { topicEntries } from './topics.mjs';
import { simulator, sceneEntries, routeMap, sharedMotion } from './explorer.mjs';

const read = file => readFileSync(file, 'utf8');
// A stale or missing simulator module must fail before an article is deployed.
const articleScripts=read('_site/labs.js'),simulatorHTML=read('_site/'+simulator);
let scriptIndex=-1;
for(const name of sharedMotion){
  const source=read('web/'+name+'.js'),script='motion/'+name.split('/').at(-1)+'.js';
  assert(articleScripts.includes(source),name);
  assert.equal(read('_site/pbpb/'+script),source,script);
  const next=simulatorHTML.indexOf('src="'+script+'"');
  assert(next>scriptIndex,'PbPb script order: '+script);
  scriptIndex=next;
}
const docs = ['references.html',...posts.map(p=>p.href)];
const archives = [simulator,'404.html','about.html','library.html','explore.html','index.html','topics.html','series.html',...[...topics,...series].map(g=>g.href)];
const files = readdirSync('_site',{recursive:true}).filter(f => f.endsWith('.html'));
assert.deepEqual(files.sort(), [...docs,...archives].sort());
const entries = JSON.parse(read('_site/search/search_index.json')).docs;
const routes = routeMap(posts);
const targets = sceneEntries.map(e=>(routes[e.english]?.href ?? 'explore.html')+'#'+e.english);
const indexed = new Set(entries.map(e=>e.location));
for (const href of [...docs,...targets,...topicEntries.map(e=>e.href)]) {
  assert(indexed.has(href), 'Material search: '+href);
}
// Count the links in the directory separately from the shared navigation.
const directory = read('_site/topics.html').split('<div class="subjects">')[1].split('</article>')[0];
const resources = [ ...directory.matchAll(/href="((?:notes|pbpb)\/[^"]+)"/g) ].map(m=>m[1]).sort();
assert.deepEqual(resources,posts.map(e=>e.href).sort(), 'Topics: every note exactly once');
for (const t of topicEntries) assert(directory.includes('id="'+t.href.split('#')[1]+'"'),t.href);
for (const t of topics) assert(directory.includes('href="'+t.href+'"'),t.href);
const reco = directory.split('class="subject" id="reco"')[1].split('class="subject"')[0];
assert(reco.includes('notes/cms-tracking.html') && !directory.includes(simulator+'#'));
const home = read('_site/index.html');
for(const p of posts) {
  assert(home.includes('href="'+p.href+'"'), p.href);
  const html = read('_site/'+p.href);
  assert.equal(html.includes('aria-label="시리즈 순서"'),Boolean(p.series),p.file);
}
for(const group of [...topics,...series]) {
  const body = read('_site/'+group.href);
  let pos=body.indexOf('class="archive"');
  for (const p of group.items) {
    const next = body.indexOf('href="../'+p.href+'"',pos+1);
    assert(next>pos,group.href+' '+p.href);
    pos=next;
  }
}
const book = read('_site/library.html');
const explore = read('_site/explore.html');
const tracking = read('_site/notes/cms-tracking.html');
for (const p of posts) assert(book.includes('href="'+p.href+'"'),p.href);
const embedded = html=>[...html.matchAll(/class="experiment" data-scenes="([^"]+)"/g)].flatMap(m=>m[1].split(' '));
const figures=posts.flatMap(p=>{
  const html=read('_site/'+p.href);
  assert(!/<!--\s*(focus|lab):|id="ionView"/.test(html),p.href);
  const groups=[...html.matchAll(/<figure class="experiment" (data-focus="[^"]+" )?data-scenes="([^"]+)"[^>]*>([\s\S]*?)<\/figure>/g)];
  const focusIds=[];
  const summaries=new Set();
  for(const [,focus,id,figure] of groups){
    if(focus){
      assert(!summaries.has(id)&&!figure.includes('class="lab-anchor"'),p.href+': '+id);
      focusIds.push(id);
    }else for(const key of id.split(' ')){
      assert.equal(html.split('id="'+key+'"').length,2,key);
      summaries.add(key);
    }
  }
  assert.deepEqual(focusIds,[...p.body.matchAll(/<!-- focus: ([\w-]+) /g)].map(m=>m[1]),p.href);
  return groups.map(([,focus,id,figure])=>({focus,id,figure}));
});
const detectorPages=figures.filter(({focus,figure})=>!focus&&figure.includes('class="cms-lens"'));
assert.equal(detectorPages.length,13,'Inline CMS detector views');
for(const {id,figure} of detectorPages){
  assert.match(id,/^(response|tracks|vertex|reco|analysis)-cms(?:-|$)/);
  for(const part of ['cms-angle','cms-lens','cms-key','cms-notes'])assert(figure.includes(part),id+': '+part);
}
const projectedPages=new Set([...detectorPages.map(({id})=>id),'pme-pf-block','pme-pf-balance',
  'pme-muon-match','pme-electron-brem','track-record','track-parameters','gjm-photon-direction','track-dca','track-prompt','track-kinfit','scope-detector']);
assert.equal(projectedPages.size,24);
for(const {id,figure} of figures){
  const triple=projectedPages.has(id);
  const event=/^(track|pme|gjm|basics|cmssw)-/.test(id)&&(!triple||['track-dca','track-prompt','track-kinfit'].includes(id));
  const planes=triple?['xy','rz','calc']:event?['calc']:[];
  if(id==='cmssw-refit')planes.unshift('sensor');
  if(event)planes.unshift('event');
  assert.deepEqual([...figure.matchAll(/data-plane="(\w+)"/g)].map(m=>m[1]),planes,id);
  assert.equal(figure.match(/<canvas/g)?.length,planes.length||1,id);
  for(const control of ['data-play','lab-steps','lab-controls','<figcaption']){
    assert.equal(figure.split(control).length,2,id+': '+control);
  }
}
const hardware=read('_site/notes/cms-hardware.html');
assert.equal(posts.find(p=>p.href==='notes/cms-detector.html').topic,'검출기와 트리거');
assert.equal(posts.find(p=>p.href==='notes/cms-hardware.html').topic,'CMS 검출기');
assert(explore.includes('href="notes/cms-hardware.html"')&&explore.includes('href="notes/cms-detector.html"'));
assert(home.includes('href="notes/cms-hardware.html">CMS부터 보기'));
const devices=[...hardware.matchAll(/data-hardware="(\w+)"/g)].map(m=>m[1]);
assert.deepEqual(devices,['pixel','strip','ecal','hcal','hf','coil','iron','dt','csc','rpc','gem']);
assert.equal(hardware.match(/data-mechanism/g).length,devices.length);
assert.equal(hardware.match(/<img src="..\/figures\/cms\/CMS-PHO-/g).length,devices.length);
const beamPath = ['source','linac','foil','leir','ps','strip','sps','lhc','ip-cms','dump-cms'];
const shelf = html => html.match(/class="md-nav md-nav--primary[^"]*"[\s\S]*?(?=<div class="md-content")/)?.[0] || '';
for (const p of posts) {
  for (const source of [home,explore,book]) {
    assert(shelf(source).includes('href="'+p.href+'"'), 'Material navigation: '+p.href);
  }
}
const reconstruction = topics.find(t=>t.title==='사건 재구성');
const archive = read('_site/'+reconstruction.href);
const categories = ['궤적 재구성','트랙 물리량','꼭짓점 재구성','추적 성능','트랙 분석','입자 흐름','뮤온','전자·광자','제트·MET'];
assert.deepEqual([...reco.matchAll(/<dt>([^<]+)<\/dt>/g)].map(m=>m[1]),categories);
for (const label of categories) {
  assert(shelf(book).includes(label),label);
  assert(archive.includes('<h2>'+label+'</h2>'),label);
}
const legacy = {pf:['charged','neutral','muon','electron','photon'],jets:['jet','met']};
for (const [source,objects] of Object.entries(legacy)) {
  const old = read('_site/notes/cms-'+source+'.html');
  assert.deepEqual(embedded(old),[source==='pf'?'reco-cms':'analysis-cms']);
  for (const key of objects) {
    const id = 'reco-cms-'+key;
    const page = 'cms-'+key+'.html';
    assert.equal(routes[id]?.href,'notes/'+page,id);
    assert.deepEqual(embedded(read('_site/notes/'+page)),[id]);
    assert(old.includes('href="'+page+'#'+id+'"'),'Previous bookmark: '+id);
    assert(reco.includes('href="notes/'+page+'"') && shelf(book).includes('href="notes/'+page+'"'),page);
  }
}
const beamMenu = explore.match(/<nav [^>]*\bbeam-nav\b[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
assert.deepEqual([...beamMenu.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),beamPath,'Explore: beam stages inside the article');
assert.deepEqual(embedded(explore),beamPath);
assert.equal((explore.match(/class="experiment"/g)||[]).length,1,'Explore: one active simulation');
assert.equal((explore.match(/id="ionMap"/g)||[]).length,1,'Explore: one accelerator map');
assert.equal((beamMenu.match(/role="tab"/g)||[]).length,beamPath.length);
assert.deepEqual([...explore.matchAll(/data-step="([^"]+)"/g)].map(m=>m[1]),beamPath);
assert.equal((explore.match(/<section class="beam-copy"[^>]*hidden/g)||[]).length,beamPath.length-1);
for (const p of posts) {
  const body = read('_site/'+p.href);
  assert.deepEqual(embedded(body).sort(),[...p.scenes||[]].sort());
  if (p.scenes) assert(body.includes('<canvas') && !body.includes(simulator+'#'), p.href);
}
assert.equal(new Set(sceneEntries.map(s=>s.href)).size,sceneEntries.length,'Duplicate scene ID');
assert.equal(sceneEntries.filter(s=>s.topic!=='본문 실습').length,27);
for(const [title,prefix,chapters] of [
  ['CMS Analysis Basics','basics',['silicon','formats','provenance','trigmatch','genmatch']],
  ['CMSSW Fundamentals','cmssw',['setup','conditions','iov','globaltag','refit']]
]){
  const group=series.find(item=>item.title===title);
  const list=read('_site/'+group.href);
  assert.deepEqual(group.items.map(p=>p.scenes[0]),chapters.map(key=>prefix+'-'+key));
  for(const page of group.items){
    const [scene]=page.scenes;
    assert.equal(routes[scene]?.href,page.href);
    assert(list.includes('href="../'+page.href+'#'+scene+'"'),scene);
  }
}
assert(read('_site/notes/cms-detector.html').includes('<strong>픽셀(Pixel)</strong>은'));
for(const key of ['detector','lut','quality','hlt']){
  const href=key==='detector'?'notes/cms-detector.html':'notes/cms-trigger-muon.html';
  assert.equal(routes['scope-'+key]?.href,href);
  assert(directory.includes('href="'+href+'"')&&shelf(book).includes('href="'+href+'"'));
}
for(const key of ['record','parameters','impact','dca','kinfit','prompt','covariance','quality','efficiency','secondary','mass']){
  const href='notes/cms-'+(key==='record'?'track':key)+'.html';
  assert.equal(routes['track-'+key]?.href,href);
  assert(read('_site/'+href).includes('data-interactive'));
  assert(reco.includes('href="'+href+'"')&&shelf(book).includes('href="'+href+'"'));
}
for (const score of ['0.44','5.05','4.85','2.25','26.2 GeV','36.0 GeV']) assert(tracking.includes(score),score);
for (const [hash,page] of Object.entries(routes)) {
  assert(read('_site/pbpb/library-links.js').includes(page.href),page.href);
  assert(read('_site/'+page.href).includes('id="'+hash+'"'),hash);
}
for (const href of targets) {
  const [target,id]=href.split('#');
  assert(read('_site/'+target).includes('id="'+id+'"'),href);
}
const player = read('_site/'+simulator);
assert(home.includes('href="notes/cms-trigger.html"'));
assert.equal((player.match(/data-photo="/g)||[]).length,17);
for (const id of ['readingLink','mobileReading','trackJump']) assert(player.includes('id="'+id+'"'));
const hashes = new Set(['all','details',...sceneEntries.map(e=>e.href.split('#')[1])]);
let checked = 0, equations = 0;
for (const file of files) {
  const path = join('_site',file);
  const text = read(path);
  if (file!==simulator) {
    assert(text.includes('data-md-component="header"'), file);
    if (file === '404.html') continue;
    const tabs = text.match(/<nav\b[^>]*class="md-tabs"[^>]*>([\s\S]*?)<\/nav>/)?.[1] || '';
    assert(tabs.includes('topics.html"') && tabs.includes('explore.html"'), file);
    assert.equal(tabs.match(/md-tabs__item--active/g)?.length,1,file);
  }
  assert.equal((text.match(/<h1(?:\s|>)/g)||[]).length,1,path);
  assert(!/katex-error|@eq-|\$\$/.test(text), `${file} 수식 오류`);
  equations += (text.match(/class="katex"/g)||[]).length;
  for(const [,ref] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:image\/)/.test(ref)) continue;
    const [url, hash] = ref.split('#');
    // Material links to the home page with "." or "..". Pages serves index.html there.
    const decoded = decodeURI(url);
    const directoryLink = /(?:^|\/)(?:\.{1,2})?$/.test(decoded);
    const target = url ? join(dirname(path), decoded, directoryLink ? 'index.html' : '') : path;
    if (file===simulator && !['../library.html','../explore.html'].includes(url)) assert(target.startsWith('_site/pbpb/'),ref);
    assert(target.startsWith('_site/') && existsSync(target),`${path} → ${ref}`);
    if (hash && target==='_site/'+simulator) assert(hashes.has(hash),ref);
    else if (hash) assert(read(target).includes(`id="${hash}"`), `${path} → ${ref}`);
    checked++;
  }
}
console.log(`개념별 실습 ${figures.filter(f=>f.focus).length}개 · 전체 실습 ${figures.filter(f=>!f.focus).length}개`);
console.log(`검사 통과: 페이지 ${files.length}개 · 내부 링크와 파일 참조 ${checked}개 · 수식 ${equations}개 · 검색 대상 ${entries.length}개`);
