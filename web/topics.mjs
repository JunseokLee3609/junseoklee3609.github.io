import { icon } from './art.mjs';
import { posts, topics } from './catalog.mjs';
import { groupTopics } from './library.mjs';
import { esc } from './render.mjs';
import { lessonFor } from './principles.mjs';

export const topicIndex = { href:'topics.html', title:'Topics', route:'topics' };

const subjects = new Map([
  ['CMS 검출기', ['hardware', 'CMS · Detector systems']],
  ['검출기와 트리거', ['trigger', 'CMS · Detector, Trigger & DAQ']],
  ['사건 재구성', ['reco', 'CMS · RECO']],
  ['CMS 분석 기초', ['analysis-basics', 'CMS Analysis Basics']],
  ['CMSSW 기초', ['cmssw', 'CMSSW Fundamentals']],
  ['CMS WorkBook', ['workbook', 'CMS WorkBook · Analysis exercises']],
  ['중이온 물리', ['heavy-ion', 'Heavy ions · PbPb']],
  ['가속기와 빔', ['accelerators', 'Accelerators & beams']],
  ['양자장론', ['qft', 'Quantum Field Theory']],
  ['QCD', ['qcd', 'Quantum Chromodynamics']],
  ['수학', ['math', 'Mathematics']],
  ['프로그래밍', ['programming', 'Programming']]
]);
function subject({title, href, items, sections}) {
  const [id, english] = subjects.get(title) ?? ['topic-'+href.split('/')[1].split('.')[0], ''];
  if (sections) return {id,title,english,href,links:sections};
  const links = id==='accelerators' ? [['Explore',[{title:'이온원에서 빔 덤프까지',english:'Lead-ion injector chain, collisions and beam dump',href:'explore.html'}]]] : [];
  const notes = items.filter(p=>!p.sample);
  const examples = items.filter(p=>p.sample);
  if (examples.length) links.unshift(['예시 글',examples]);
  if (notes.length) links.unshift(['노트',notes]);
  return {id,title,english,href,links};
}

const entries = topics.some(t=>t.title==='가속기와 빔') ? topics : [...topics,{title:'가속기와 빔',items:[]}];
const areas = groupTopics(entries).map(([name,symbol,items])=>({
  name,symbol,items:items.map(subject),single:items.length===1 && items[0].title===name
}));

export const topicEntries = areas.flatMap(area=>area.items.map(({id,title,english,links})=>({
  title,english,topic:'Topics',href:topicIndex.href+'#'+id,summary:area.name,
  body:links.map(([name])=>name).join(' ')
})));

export function topicShelf() {
  return `<aside class="shelf">
    <nav id="tree" class="topic-nav" aria-label="분야 바로가기">
    ${areas.map(({name,symbol,items,single})=>`<div>
      ${single ? '' : `<strong>${icon(symbol)}${esc(name)}</strong>`}
      ${items.map(({id,title})=>`<a href="#${id}">${single?icon(symbol):''}${esc(title)}</a>`).join('')}
    </div>`).join('')}</nav></aside>`;
}

function topicLink(page) {
  const term = lessonFor(page)?.title || page.english;
  const practice = page.scenes?.length ? '<span class="practice">실습 포함</span>' : '';
  const concept = term ? `<small lang="en">${esc(term)}</small>` : '';
  return `<a href="${esc(page.href)}">${esc(page.title)}${practice}${concept}</a>`;
}

function renderSubject({id,title,english,href,links}, symbol) {
  const heading = symbol ? 'h2' : 'h3';
  const name = href ? `<a href="${href}">${esc(title)}${icon('next')}</a>` : esc(title);
  return `<div class="subject" id="${id}">
    <${heading}>${symbol?icon(symbol):''}${name}${english?`<small lang="en">${esc(english)}</small>`:''}</${heading}>
    <dl>${links.map(([label,items])=>`<div><dt>${esc(label)}</dt>
      <dd>${items.map(topicLink).join('')}</dd></div>`).join('')}</dl>
  </div>`;
}

export function topicDirectory() {
  return `<div class="subjects">
    <header><h1>Topics</h1><span>주제 ${topicEntries.length}개 · 글 ${posts.length}편</span></header>
    ${areas.map(({name,symbol,items,single})=>`<section>
      ${single ? '' : `<h2>${icon(symbol)}${esc(name)}</h2>`}
      ${items.map(item=>renderSubject(item,single ? symbol : null)).join('')}
    </section>`).join('')}
  </div>`;
}
