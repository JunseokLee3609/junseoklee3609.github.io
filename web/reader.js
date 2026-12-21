const $ = selector => document.querySelector(selector);
// Old PF and heavy-ion bookmarks now point to labs in separate articles.
function followMovedLab() {
  const { hash } = location;
  if (!hash.startsWith('#reco-cms-') || document.getElementById(hash.slice(1))) return;
  const link = [...document.querySelectorAll('.prose a')].find(a=>a.hash===hash && a.origin===location.origin && a.pathname!==location.pathname);
  if (link) location.replace(link.href);
}
followMovedLab();
window.addEventListener('hashchange',followMovedLab);

const root = document.documentElement;
const theme = $('.theme');
function showTheme() {
  theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
}
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('physics-theme', root.dataset.theme); } catch {}
  showTheme();
};
showTheme();

const density = $('.density');
if (density) {
  function compact(enabled) {
    document.body.classList.toggle('compact', enabled);
    density.setAttribute('aria-pressed', enabled);
    density.title = enabled ? '요약 보기' : '간단히 보기';
  }
  try { compact(localStorage.getItem('compact') === 'true'); } catch {}
  density.onclick = () => {
    const enabled = !document.body.classList.contains('compact');
    compact(enabled);
    try { localStorage.setItem('compact', enabled); } catch {}
  };
}
window.addEventListener('pageshow', showTheme);

const search = $('dialog');
const input = $('dialog input');
const results = $('#results');
const normalize = s => s.normalize('NFC').toLowerCase().replace(/\s/g, '');
function updateResults() {
  const query = normalize(input.value);
  results.replaceChildren();
  const notes = window.notes || [];
  const matchesTitle = note => normalize([note.title, note.english].join(' ')).includes(query);
  const ordered = query ? [...notes.filter(matchesTitle), ...notes.filter(n => !matchesTitle(n))] : notes;
  for (const note of ordered) {
    const heading = [note.title, note.english, note.topic, note.series, note.summary].join(' ');
    if (!normalize(heading + note.body).includes(query)) continue;
    const link = document.createElement('a');
    link.href = root.dataset.root + note.href;
    const label = document.createElement('strong');
    label.textContent = note.title;
    const preview = document.createElement('span');
    preview.textContent = [note.topic, note.series || note.summary || note.body.slice(0,60)]
      .filter(Boolean).join(' · ');
    link.append(label, preview);
    results.append(link);
  }
  results.scrollTop = 0;
  const count = results.childElementCount;
  $('#status').textContent = !window.notes ? '검색 자료를 불러오지 못했습니다. 새로고침해 주세요.'
    : !count ? '검색 결과가 없습니다. 다른 표현으로 검색해 보세요.'
    : query ? `검색 결과 ${count}개` : '전체 문서 및 실습';
}
function openSearch() {
  input.value = '';
  updateResults();
  search.showModal();
  input.focus();
}
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('.find kbd').textContent = 'Ctrl K';
$('.find').onclick = openSearch;
$('.dismiss').onclick = () => search.close();
// In-page topic links do not load a new document to dismiss the dialog.
results.addEventListener('click', e => {
  if (e.target.closest('a')) search.close();
});
search.onclick = e => {
  const r = search.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) search.close();
};
input.oninput = updateResults;
document.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (search.open) search.close(); else openSearch();
  } else if (search.open && e.key === 'Escape') {
    e.preventDefault();
    search.close();
  } else if (search.open) {
    const focus = document.activeElement;
    if (focus === input && e.key === 'Enter') results.firstElementChild?.click();
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    if (!results.contains(focus)) {
      (e.key === 'ArrowDown' ? results.firstElementChild : results.lastElementChild)?.focus();
    } else {
      ((e.key === 'ArrowDown' ? focus.nextElementSibling : focus.previousElementSibling) || input).focus();
    }
  }
});

const anchors = Array.from(document.querySelectorAll('.toc a'));
if (anchors.length) {
  const sections = anchors.map(a => $(a.hash));
  const indicate = () => {
    const last = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    const active = last ? anchors.length - 1 : sections.findLastIndex(h => h.getBoundingClientRect().top <= 120);
    anchors.forEach((a,i) => {
      if (i === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', indicate, { passive:true });
  window.addEventListener('resize', indicate);
  indicate();
}

const treeSwitch = $('.tree-switch');
treeSwitch.onclick = () => {
  treeSwitch.setAttribute('aria-expanded', String(treeSwitch.getAttribute('aria-expanded')!=='true'));
};
const topicNav = $('.topic-nav');
if (topicNav) {
  const indicateTopic = () => {
    for (const link of topicNav.querySelectorAll('a')) {
      if (link.hash === location.hash) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  };
  topicNav.addEventListener('click', e => {
    if (e.target.closest('a')) treeSwitch.setAttribute('aria-expanded','false');
  });
  window.addEventListener('hashchange', indicateTopic);
  indicateTopic();
}
for (const button of document.querySelectorAll('[data-pick]')) {
  button.onclick = () => {
    const trial = button.closest('.trial');
    for (const item of trial.querySelectorAll('[data-pick]')) item.setAttribute('aria-pressed', String(item===button));
    for (const el of trial.querySelectorAll('[data-case]')) el.hidden = el.dataset.case !== button.dataset.pick;
  };
}
