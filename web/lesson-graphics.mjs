import { esc } from './render.mjs';

// Render a small, finite set of states at build time, including the initial state.
export function example(title, equation, variable, choices, source, calculate, initial = 0) {
  return { title, equation, variable, choices, source, calculate, initial };
}
export const paper = (label, id) => [label, 'https://arxiv.org/abs/' + id];
export const fixed = (value, digits = 2) => Number(value).toFixed(digits);
export const rad = degrees => degrees * Math.PI / 180;
export const ink = 'var(--color-ink)';
export const blue = 'var(--color-alt)';
export const quiet = 'var(--color-muted)';
export const orange = 'var(--color-accent)';

export function label(x, y, text, color = ink, anchor = 'middle') {
  return `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}">${esc(String(text))}</text>`;
}
export function line(x, y, u, v, color = quiet, dashed = false, width = 1.6) {
  return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${width}"${dashed ? ' stroke-dasharray="4 4"' : ''}/>`;
}
export function dot(x, y, color = blue, radius = 4) {
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"/>`;
}
export function box(x, y, width, height, color = blue, opacity = .14) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}" fill-opacity="${opacity}" stroke="${color}"/>`;
}
export function arrow(x, y, dx, dy, color = blue) {
  if (Math.hypot(dx, dy) < 2) return dot(x, y, color, 2);
  const length = Math.hypot(dx,dy);
  const ux = dx / length, uy = dy / length;
  const tipX = x+dx, tipY = y+dy;
  const size = Math.min(length,9);
  const baseX = tipX-size*ux, baseY = tipY-size*uy;
  const points = [[baseX-4*uy,baseY+4*ux],[tipX,tipY],[baseX+4*uy,baseY-4*ux]];
  return line(x,y,tipX,tipY,color,false,2.5) +
    `<polyline points="${points.map(pair => pair.join(',')).join(' ')}" fill="${color}"/>`;
}
export function curve(points, color = blue) {
  return `<polyline points="${points.map(([x,y]) => fixed(x,1)+','+fixed(y,1)).join(' ')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>`;
}
export function plot(fn, color = blue, resolution = 180) {
  return curve(Array.from({length:resolution + 1}, (_,i) => [32+356*i/resolution,fn(i/resolution)]),color);
}
export function bars(rows, maximum, digits = 1) {
  const step = 126/rows.length;
  return rows.map(([name,value,color = blue],i) => {
    const y = 14+step*(i+.5);
    const width = 205*Math.abs(value)/maximum;
    return label(108,y+5,name,ink,'end') + line(119,y,324,y,quiet,true) +
      box(119,y-8,width,16,color,.38) + label(338,y+5,fixed(value,digits),color,'start');
  }).join('');
}
export function histogram(values, maximum, highlight = [], caption = '') {
  const step = 336/values.length;
  return line(35,120,385,120) + values.map((value,i) => {
    const x = 42+step*i;
    const height = value/maximum*94;
    const color = highlight.includes(i) ? orange : blue;
    return box(x+2,120-height,step-4,height,color,.36) + label(x+step/2,112-height,Number(fixed(value,1)),color);
  }).join('') + label(210,143,caption);
}
export function chain(nodes, selected = -1) {
  const step = 410/nodes.length;
  return nodes.map(([name,value],i) => {
    const x = 5+i*step;
    const color = i === selected ? orange : blue;
    return box(x+7,40,step-14,72,color,i === selected ? .2 : .05) +
      label(x+step/2,68,name,color) + label(x+step/2,94,value) +
      (i ? arrow(x-8,76,16,0,quiet) : '');
  }).join('');
}
export function ruler(rows, lo, hi, unit) {
  const x = value => 115+272*(value-lo)/(hi-lo);
  return rows.map(([name,value,error = 0,color = blue],i) => {
    const y = 13+(i+.5)*103/rows.length;
    return label(103,y+4,name,ink,'end') + line(115,y,387,y,quiet,true) +
      (error ? line(x(value-error),y,x(value+error),y,color,false,3) : '') + dot(x(value),y,color,5);
  }).join('') + line(115,120,387,120) + label(115,141,lo) + label(251,141,unit) + label(387,141,hi);
}
export function transverse(vectors, scale = 1) {
  return line(14,78,225,78,quiet,true) + line(120,8,120,148,quiet,true) +
    label(226,69,'x',quiet) + label(109,16,'y',quiet) +
    vectors.map(([name,px,py,color = blue],i) => arrow(120,78,scale*px,-scale*py,color) +
      label(241,35+i*30,`${name} (${fixed(px,1)}, ${fixed(py,1)})`,color,'start')).join('') +
    label(241,139,'(pₓ, pᵧ)  GeV/c',quiet,'start');
}
