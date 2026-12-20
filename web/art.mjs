// Small monoline marks, drawn on one 24-unit grid.
const paths = {
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  wave: 'M2 12c4 0 3-8 6-8s5 16 8 16 3-8 6-8',
  math: 'M2 13h3l3.5 7L13 4h9m-8 7 6 6m0-6-6 6',
  atom: 'M12 12h.01M5 5C-2 12 12 26 19 19S12-2 5 5ZM5 19C-2 12 12-2 19 5S12 26 5 19Z',
  folder: 'M3 5h7l2 2h9v12H3Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  rows: 'M4 5h16M4 12h16M4 19h16',
  book: 'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
  papers: 'M4 4v16 M8 4v16 M13 6v14 M16 4l5 15 M3 7h5 M13 16h3',
  down: 'M6 9l6 6 6-6',
  next: 'M4 12h16 M14 6l6 6-6 6',
  back: 'M20 12H4 M10 6l-6 6 6 6',
  up: 'M12 20V4 M6 10l6-6 6 6',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  close: 'M5 5l14 14 M19 5 5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
  moon: 'M20 15A9 9 0 0 1 9 4 8.7 8.7 0 1 0 20 15Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l1.5 1.5 M18.5 18.5 20 20 M4 20l1.5-1.5 M18.5 5.5 20 4'
};
export const icon = name => `<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 24 24">
  <path d="${paths[name]}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Two quark lines exchange a virtual gluon. One loop per period.
export function diagram() {
  const helix = [];
  for (let i = 0; i <= 300; i++) {
    const t = i / 300, angle = t * 20 * Math.PI;
    const x = 148 + 9 * Math.cos(angle) * Math.min(1, t * 25, (1 - t) * 25);
    const y = 49 + 72 * t + 4.6 * Math.sin(angle);
    helix.push(`L${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `<svg class="diagram" role="img" aria-label="두 쿼크가 글루온 한 개를 교환하는 파인만 도표" viewBox="0 0 296 170">
    <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
      <path d="M49 17 L148 49 247 17 M49 153 L148 121 247 153"/>
      <path d="M148 49 ${helix.join(' ')}" stroke-width="1.6"/>
    </g>
    <g fill="currentColor">
      <path d="M-6 -4.5 6 0-6 4.5Z" transform="translate(99 33) rotate(18)"/>
      <path d="M-6 -4.5 6 0-6 4.5Z" transform="translate(197 33) rotate(-18)"/>
      <path d="M-6 -4.5 6 0-6 4.5Z" transform="translate(99 137) rotate(-18)"/>
      <path d="M-6 -4.5 6 0-6 4.5Z" transform="translate(197 137) rotate(18)"/>
      <circle cx="148" cy="49" r="3.6"/><circle cx="148" cy="121" r="3.6"/>
      <text x="28" y="19">q</text><text x="256" y="19">q</text>
      <text x="28" y="159">q′</text><text x="256" y="159">q′</text><text x="170" y="90">g</text>
    </g>
  </svg>`;
}
