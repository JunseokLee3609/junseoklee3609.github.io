import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { Marked } from 'marked';
import katex from 'katex';

export const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const math = (tex, displayMode = false) =>
  katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'error' });

// Only the shared Markdown subset is parsed here; Quarto handles the full book.
export function readPage(file) {
  const source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trim();
  const match = source.match(/^(?:---\n([\s\S]*?)\n---\n+)?# (.+?)(?: \{\.unnumbered\})?\n+([\s\S]*)$/);
  if (!match) throw Error(`${file}: 첫 줄에 # 제목이 필요합니다.`);
  const [, front, title, body] = match;
  const meta = front ? parse(front) : {};
  return { ...meta, title, body, file, href: file.replace(/\.qmd$/, '.html') };
}

export function render(page) {
  const headers = [];
  const equations = new Map();
  const md = new Marked({
    renderer: {
      heading({depth, tokens, text}) {
        const id = `section-${headers.length + 1}`;
        headers.push({ id, depth, text });
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>`;
      },
      link(token) {
        token.href = token.href.replace(/\.qmd(?=#|$)/, '.html');
        return false;
      }
    },
    extensions: [
      {
        // A closing parenthesis before a Korean particle prevents Markdown
        // from recognizing the closing ** in terms such as **픽셀(Pixel)**은.
        name: 'koreanTerm', level: 'inline',
        tokenizer(src) {
          const term = src.match(/^\*\*([가-힣][가-힣 ]*\([A-Za-z0-9 -]+\))\*\*(?=[가-힣])/);
          if (term) return { type: 'koreanTerm', raw: term[0], text: term[1] };
        },
        renderer({ text }) { return `<strong>${esc(text)}</strong>`; }
      },
      {
        name: 'displayMath', level: 'block',
        start(src) { return src.indexOf('$$'); },
        tokenizer(src) {
          const m = src.match(/^\$\$([\s\S]+?)\$\$[ \t]*(?:\{#(eq-[\w-]+)\})?[ \t]*(?:\n+|$)/);
          if (!m) return;
          const [, tex, id] = m;
          if (id) {
            if (equations.has(id)) throw Error(`${page.file}: 중복 라벨 ${id}`);
            equations.set(id, equations.size + 1);
          }
          return { type: 'displayMath', raw: m[0], tex, id };
        },
        renderer({ tex, id }) {
          const number = id ? `<a href="#${id}" aria-label="수식 ${equations.get(id)}">(${equations.get(id)})</a>` : '';
          return `<div class="equation"${id ? ` id="${id}"` : ''}><div>${math(tex, true)}</div>${number}</div>`;
        }
      },
      {
        name: 'inlineMath', level: 'inline',
        start(src) { return src.indexOf('$'); },
        tokenizer(src) {
          const m = src.match(/^\$((?:\\.|[^$\\\n])+?)\$/);
          if (m) return { type: 'inlineMath', raw: m[0], tex: m[1] };
        },
        renderer({ tex }) { return math(tex); }
      },
      {
        name: 'eqref', level: 'inline',
        start(src) { return src.indexOf('@eq-'); },
        tokenizer(src) {
          const m = src.match(/^@(eq-[\w-]+)/);
          if (m) return { type: 'eqref', raw: m[0], id: m[1] };
        },
        renderer({id}) {
          if (!equations.has(id)) throw Error(`${page.file}: 알 수 없는 수식 ${id}`);
          return `<a href="#${id}">식 (${equations.get(id)})</a>`;
        }
      }
    ]
  });
  return { html: md.parse(page.body), headers: headers.filter(h => h.depth === 2 || h.depth === 3) };
}
