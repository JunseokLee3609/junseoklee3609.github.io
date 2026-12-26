import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { readPage } from './render.mjs';

export const site = parse(readFileSync('site.yml','utf8'));

// Labels can contain Korean, spaces and punctuation; permalinks must not depend
// on list position or on an English transliteration of the label.
export function groupHref(type, label) {
  const id = createHash('sha256').update(label).digest('hex').slice(0,16);
  return `${type}/${id}.html`;
}

function loadPost(file) {
  const p = readPage(file);
  if (file === 'notes/fourier.qmd') p.english ??= 'Fourier series of a square wave';
  if (file === 'notes/python-copy.qmd') p.english ??= 'Aliasing, shallow copies and deep copies in Python';
  if (p.draft || (p.sample && site.show_samples === false)) return;
  p.topic = String(p.topic || '기타').trim().normalize();
  p.series = String(p.series || '').trim().normalize();
  if (!p.topic) throw Error(`${file}: 주제를 확인하세요.`);
  if (p.series && !/^\d+$/.test(p.chapter)) {
    throw Error(`${file}: 시리즈 글에는 chapter 번호가 필요합니다.`);
  }
  if (p.date && (!/^\d{4}-\d\d-\d\d$/.test(p.date) || !Number.isFinite(Date.parse(p.date))
      || new Date(p.date).toISOString().slice(0,10) !== p.date)) throw Error(`${file}: 날짜는 YYYY-MM-DD입니다.`);
  p.summary ||= p.body.split(/\n\n/)[0].replace(/[#*$\x60]/g,'').slice(0,115);
  return p;
}

export const posts = readdirSync('notes')
  .filter(name => !name.startsWith('.') && name.endsWith('.qmd'))
  .map(name => loadPost('notes/'+name)).filter(Boolean)
  .sort((a,b) => Number(!!a.sample)-Number(!!b.sample)
    || (a.order ?? Infinity)-(b.order ?? Infinity)
    || (b.date || '').localeCompare(a.date || '')
    || Number(!!a.series)-Number(!!b.series) || a.file.localeCompare(b.file));

function collect(field, route) {
  return Array.from(Map.groupBy(posts.filter(p=>p[field]), p=>p[field]),
    ([title, items]) => ({title, items, href:groupHref(route,title), route}));
}
export const topics = collect('topic','topics');
for (const topic of topics) {
  if (!topic.items.some(p=>p.subtopic)) continue;
  topic.sections = [...Map.groupBy(topic.items, p=>p.subtopic || '기타')];
  topic.items = topic.sections.flatMap(([,items])=>items);
}
export const series = collect('series','series');
for (const group of series) {
  group.items.sort((a,b) => Number(a.chapter)-Number(b.chapter));
  if (new Set(group.items.map(p=>Number(p.chapter))).size !== group.items.length)
    throw Error(`${group.title}: 중복된 chapter 번호입니다.`);
}
