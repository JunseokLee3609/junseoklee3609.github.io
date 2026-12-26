import { esc, math } from './render.mjs';
import { paragraphs } from './learning.mjs';
import { lessonReference } from './lesson-references.mjs';
import { lessonFlow } from './lesson-flow.mjs';
import guides from './guide-lessons.mjs';
import theoryBackground from './background-theory.mjs';
import tracksBackground from './background-tracks.mjs';
import objectsBackground from './background-objects.mjs';
import analysisBackground from './background-analysis.mjs';
import theory from './lesson-theory.mjs';
import tracks from './lesson-tracks.mjs';
import objects from './lesson-objects.mjs';
import analysis from './lesson-analysis.mjs';
import theoryNotes from './reasoning-theory.mjs';
import tracksNotes from './reasoning-tracks.mjs';
import objectsNotes from './reasoning-objects.mjs';
import analysisNotes from './reasoning-analysis.mjs';
import theoryFocus from './focus-theory.mjs';
import tracksFocus from './focus-tracks.mjs';
import objectsFocus from './focus-objects.mjs';
import analysisFocus from './focus-analysis.mjs';

const notes = {...theoryNotes, ...tracksNotes, ...objectsNotes, ...analysisNotes};
const background = {...theoryBackground, ...tracksBackground, ...objectsBackground, ...analysisBackground};
const focus = {...theoryFocus, ...tracksFocus, ...objectsFocus, ...analysisFocus};
const lessons = new Map(Object.entries({...theory, ...tracks, ...objects, ...analysis})
  .map(([key, model]) => [key, {
    ...model, ...notes[key], key, guide:guides[key], background:background[key], focus:focus[key]
  }]));

export function lessonFor(page) {
  const key = /^notes\/(?:cms-)?(.+)\.qmd$/.exec(page.file ?? '')?.[1];
  return lessons.get(key);
}

export function lessonKeywords(page) {
  const model = lessonFor(page);
  return model ? [model.title, model.variable, model.equation.code, model.source[0]].filter(Boolean).join(' ') : '';
}

export function lessonPlate(page, parts) {
  const model = lessonFor(page);
  if (!model) return '';
  const {key, title, equation, variable, choices, source, calculate, initial, focus} = model;
  const formula = typeof equation === 'string'
    ? math(equation, true)
    : `<code>${esc(equation.code)}</code>`;
  const buttons = choices.map((choice, i) =>
    `<button type="button" data-choice="${i}" aria-pressed="${i === initial}">${esc(choice)}</button>`).join('');
  const options = choices.map((choice, i) => `<option value="${i}">${esc(choice)}</option>`).join('');
  const parameters = [];
  const frames = choices.map((choice, i) => {
    const [drawing, answer, inputs] = calculate(choice, i);
    parameters.push(`<p data-parameters${i === initial ? '' : ' hidden'}>
      <strong>선택한 조건</strong> · ${esc(variable)} ${esc(choice)} · ${esc(inputs)}
    </p>`);
    return `<div class="plate-state"${i === initial ? '' : ' hidden'}>
      <svg viewBox="0 0 420 154" role="img" aria-label="${esc(title)} · ${esc(variable)} ${esc(choice)}">
        ${drawing}
      </svg>
      <div class="plate-values">
        <strong>${esc(answer)}</strong>
      </div>
    </div>`;
  }).join('');
  const lab = page.scenes?.[0];
  return `<section class="principle" id="principle-${esc(key)}" aria-label="${esc(title)}">
    <div class="plate-heading"><strong lang="en">${esc(title)}</strong>${lab ? `<a href="#${esc(lab)}">본문 실습 ↓</a>` : ''}</div>
    <div class="plate-background">${paragraphs([focus.origin])}</div>
    ${lessonReference(key, parts)}
    <div class="plate-background">${paragraphs([model.reasoning])}</div>
    <div class="plate-formula">${formula}</div>
    ${lessonFlow(key)}
    <div class="plate-source">참고 문헌 <a href="${esc(source[1])}">${esc(focus.reference)}</a></div>
    <details class="learn-more">
      <summary>${equation.code ? '입력과 처리 과정' : '배경 지식과 식의 유도'}</summary>
      <div class="plate-background">${paragraphs([model.background[0], focus.derivation])}</div>
    </details>
    <p class="plate-guide">${esc(model.guide)}</p>
    <div class="plate-controls" hidden>
      <div class="plate-input" role="group" aria-label="${esc(variable)}">
        <span>${esc(variable)}</span>${buttons}
      </div>
      <div class="plate-actions">
        <button type="button" data-compare-states aria-expanded="false" aria-controls="baseline-${esc(key)}">두 조건 비교</button>
        <button type="button" data-cycle aria-pressed="false" aria-label="조건별 결과 순서대로 재생">▷ 재생</button>
      </div>
    </div>
    <div class="plate-pair">
      <div id="baseline-${esc(key)}" data-baseline hidden>
        <label>기준 · ${esc(variable)} <select data-reference-choice>${options}</select></label>
        <div class="plate-output" aria-live="polite" aria-atomic="true"></div>
        <div class="plate-parameters"></div>
      </div>
      <div data-current>
        <div class="plate-current-label" hidden></div>
        <div class="plate-output" aria-live="polite" aria-atomic="true">${frames}</div>
        <div class="plate-parameters">${parameters.join('')}</div>
      </div>
    </div>
    <div class="plate-background plate-legend">${paragraphs([model.legend])}</div>
    <div class="plate-background plate-example"><strong>비교 예제</strong>${paragraphs([focus.comparison])}</div>
    <details class="learn-more">
      <summary>${equation.code ? '출력 예제 해설' : '예제 풀이와 해석'}</summary>
      <div class="plate-background">${paragraphs(model.background.slice(1))}</div>
    </details>
  </section>`;
}
