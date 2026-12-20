import { icon } from './art.mjs';
import { posts, topics } from './catalog.mjs';
import { sceneEntries } from './explorer.mjs';
import { groupTopics } from './library.mjs';
import { esc } from './render.mjs';

export const topicIndex = { href:'topics.html', title:'Topics', route:'topics' };

// The directory groups scenes by subject, independently of the PbPb timeline.
const subjects = new Map([
  ['검출기와 트리거', ['trigger', 'CMS · Trigger & DAQ', [
    ['검출기', 'ip-cms','response-cms','digi-cms'],
    ['트리거', 'l1-cms','daq-cms','trigger-cms']
  ]]],
  ['사건 재구성', ['reco', 'CMS · RECO', [
    ['재구성', 'tracks-cms','vertex-cms','reco-cms'],
    ['궤적', 'reco-cms-track'],
    ['입자 식별', 'reco-cms-muon','reco-cms-electron','reco-cms-photon','reco-cms-charged','reco-cms-neutral']
  ]]],
  ['중이온 물리', ['heavy-ion', 'Heavy ions · PbPb', [
    ['분석', 'analysis-cms','reco-cms-jet','reco-cms-met']
  ]]],
  ['가속기와 빔', ['accelerators', 'Accelerators & beams', [
    ['빔 제어', 'source','foil','strip','dump-cms'],
    ['가속기', 'linac','leir','ps','sps','lhc']
  ]]],
  ['양자장론', ['qft', 'Quantum Field Theory']],
  ['QCD', ['qcd', 'Quantum Chromodynamics']],
  ['수학', ['math', 'Mathematics']],
  ['프로그래밍', ['programming', 'Programming']]
]);
const scenes = new Map(sceneEntries.map(s=>[s.english,s]));
const labels = new Map([
  ['ip-cms','충돌 지점'], ['digi-cms','신호 디지털화 (ADC)'],
  ['l1-cms','L1'], ['daq-cms','데이터 수집 (DAQ)'], ['trigger-cms','고수준 트리거 (HLT)'],
  ['reco-cms-track','히트 후보 A·B 비교'], ['reco-cms-met','누락 횡운동량 (MET)']
]);

function subject({title, href, items}) {
  const [id, english, rows=[]] = subjects.get(title) ?? ['topic-'+href.split('/')[1].split('.')[0], ''];
  const links = rows.map(([name,...ids])=>[name+' 실습',ids.map(key=>{
    const scene = scenes.get(key);
    if (!scene) throw Error('존재하지 않는 실습: '+key);
    return {href:scene.href, title:labels.get(key) ?? scene.title};
  })]);
  const notes = items.filter(p=>!p.sample);
  const examples = items.filter(p=>p.sample);
  if (examples.length) links.unshift(['예시 글',examples]);
  if (notes.length) links.unshift(['노트',notes]);
  return {id,title,english,href,links};
}

// A subject with interactive material need not have a written note yet.
const labOnly = [...subjects].filter(([title,[,,rows]])=>rows?.length && !topics.some(t=>t.title===title))
  .map(([title])=>({title,items:[]}));
const areas = groupTopics([...topics,...labOnly]).map(([name,symbol,items])=>({
  name,symbol,items:items.map(subject),single:items.length===1 && items[0].title===name
}));

export const topicEntries = areas.flatMap(area=>area.items.map(({id,title,english,links})=>({
  title,english,topic:'Topics',href:topicIndex.href+'#'+id,summary:area.name,
  body:links.map(([name])=>name).join(' ')
})));

export function topicShelf() {
  return `<aside class="shelf"><button class="tree-switch" aria-controls="tree" aria-expanded="false">${icon('rows')} 분야 바로가기 ${icon('down')}</button>
    <nav id="tree" class="topic-nav" aria-label="분야 바로가기">
    ${areas.map(({name,symbol,items,single})=>`<div>
      ${single ? '' : `<strong>${icon(symbol)}${esc(name)}</strong>`}
      ${items.map(({id,title})=>`<a href="#${id}">${single?icon(symbol):''}${esc(title)}</a>`).join('')}
    </div>`).join('')}</nav></aside>`;
}

function renderSubject({id,title,english,href,links}, symbol) {
  const heading = symbol ? 'h2' : 'h3';
  const name = href ? `<a href="${href}">${esc(title)}${icon('next')}</a>` : esc(title);
  return `<div class="subject" id="${id}">
    <${heading}>${symbol?icon(symbol):''}${name}${english?`<small lang="en">${esc(english)}</small>`:''}</${heading}>
    <dl>${links.map(([label,items])=>`<div><dt>${label}</dt>
      <dd>${items.map(p=>`<a href="${p.href}">${esc(p.title)}</a>`).join('')}</dd></div>`).join('')}</dl>
  </div>`;
}

export function topicDirectory() {
  return `<div class="subjects">
    <header><h1>Topics</h1><span>주제 ${topicEntries.length}개 · 글 ${posts.length}편 · 실습 ${sceneEntries.length}개</span></header>
    ${areas.map(({name,symbol,items,single})=>`<section>
      ${single ? '' : `<h2>${icon(symbol)}${esc(name)}</h2>`}
      ${items.map(item=>renderSubject(item,single ? symbol : null)).join('')}
    </section>`).join('')}
  </div>`;
}
