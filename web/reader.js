// The diagrams read their palette on <html>; Material sets its scheme on <body>.
function syncPalette() {
  const dark = document.body.dataset.mdColorScheme === 'slate';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
syncPalette();
new MutationObserver(syncPalette).observe(document.body, {
  attributes:true, attributeFilter:['data-md-color-scheme']
});

document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
  const search = document.querySelector('[data-md-component="search-query"]');
  if (!search) return;
  event.preventDefault();
  document.querySelector('label[for="__search"]')?.click();
  search.focus();
  search.select();
});

// Old PF and heavy-ion bookmarks now point to labs in separate articles.
function followMovedLab() {
  const { hash } = location;
  if (!hash.startsWith('#reco-cms-') || document.getElementById(hash.slice(1))) return;
  const link = [...document.querySelectorAll('.prose a')].find(a=>a.hash===hash && a.origin===location.origin && a.pathname!==location.pathname);
  if (link) location.replace(link.href);
}
followMovedLab();
window.addEventListener('hashchange',followMovedLab);

for (const button of document.querySelectorAll('[data-pick]')) {
  button.onclick = () => {
    const trial = button.closest('.trial');
    for (const item of trial.querySelectorAll('[data-pick]')) item.setAttribute('aria-pressed', String(item===button));
    for (const el of trial.querySelectorAll('[data-case]')) el.hidden = el.dataset.case !== button.dataset.pick;
  };
}
