// A schematic transverse detector section, not a display of a measured event.
export function detectorPlate() {
  const round = n => Number(n.toFixed(2));
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i,360*i/count)).join('');
  const ring = (r,opacity,width=1) => `<circle r="${r}" opacity="${opacity}" stroke-width="${width}"/>`;
  const modules = (n,r,w,h) => repeat(n,(i,angle)=>`<rect transform="rotate(${round(angle)})" x="${-w/2}" y="${r}" width="${w}" height="${h}"/>`);
  const shower = [[-115,20,14],[-26,8,36],[12,32,6],[105,8,23],[151,8,30]];
  const tracks = repeat(132,(i,angle)=>{
    const highlighted=i%9===0 || i%19===0;
    const r= 28+((i*59)%161), bend= r*(i%2?1:-1)*(.035+(i*13%29)/58);
    return `<path transform="rotate(${round(angle+4*Math.sin(i))})" d="M0 0Q${round(r*.65)} 0 ${r} ${round(bend)}"${highlighted?' class="trace"':''}/>`;
  });
  return `<svg class="plate" viewBox="0 0 490 324" aria-hidden="true">
    <defs><pattern id="grain" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 0h1v1H0z" fill="currentColor"/></pattern></defs>
    <rect width="100%" height="100%" fill="url(#grain)" opacity=".22"/>
    <g transform="translate(265 164) rotate(-8)" fill="none" stroke="currentColor">
      <path d="M-255 0H255M0 -255V255" stroke-dasharray="7 4" opacity=".33"/>
      <g stroke-width=".85" opacity=".46">${modules(12,202,102,8)}${modules(12,216,108,13)}${modules(12,236,120,6)}</g>
      ${ring(188,.55,2)}${ring(193,.55)}${ring(178,.3)}${ring(168,.3,5)}
      <g opacity=".55" stroke-width=".9">${modules(72,141,10,19)}${modules(96,123,6,11)}</g>
      ${shower.map(([a,n,h])=>`<g transform="rotate(${a})" class="burst">${repeat(n,i=>`<rect transform="rotate(${round(2*i-n)})" x="-1.6" y="135" width="3.2" height="${round(3+h*Math.pow(Math.sin((i+1)/(n+1)*Math.PI),4)*(.8+.28*Math.cos(i*43)))}"/>`)}</g>`).join('')}
      ${[18,23,32,46,51,63,69,79,86,92,104,113,118].map(r=>ring(r,.28)).join('')}
      <g opacity=".68" stroke-width=".86">${tracks}</g>
      <g class="trace" stroke-width="2"><path d="M0 0Q119 -42 250 -83 M0 0Q-57 53 -203 120 M0 0Q-45 -44 -9 -78T45 -73T10 -51"/><circle r="5" fill="currentColor"/></g>
    </g></svg>`;
}
