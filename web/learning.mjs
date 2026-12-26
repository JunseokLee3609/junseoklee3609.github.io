import { esc, math } from './render.mjs';

// Explanations are plain prose with inline TeX; they must not create new outline anchors.
export function paragraphs(items) {
  return items.map(sentence => {
    const pieces = sentence.split('$');
    const html = pieces.map((piece, i) => i % 2 ? math(piece) : esc(piece)).join('');
    return '<p>' + html + '</p>';
  }).join('');
}
