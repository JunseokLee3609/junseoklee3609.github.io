// Keep text in the two drawings at the same scale when the panels stack.
function componentPanel(canvas) {
  const {width, height} = canvas.getBoundingClientRect();
  const context = drawing(canvas, width, height)?.context;
  if (!context || !width || !height) return null;
  const scale = Math.min(width / 308, height / 218);
  context.save();
  context.translate((width - 308 * scale) / 2, (height - 218 * scale) / 2);
  context.scale(scale, scale);
  const kit = motionKit(context);
  const {text, bar, seg, dot, path} = kit;
  const {white, muted, surface, rail, measurement, amber} = ink;
  function label(value, x, y, color = white, align = 'center', size = 12) {
    text(value, x, y, color, align, true, size);
  }
  function box(x, y, w, h, color, opacity = .14) {
    bar(x, y, w, h, color, opacity);
    path([[x,y], [x+w,y], [x+w,y+h], [x,y+h], [x,y]], color, 1.1);
  }
  function shape(points, color, alpha = .16) {
    context.save();
    context.beginPath();
    points.forEach(([x,y], i) => i ? context.lineTo(x,y) : context.moveTo(x,y));
    context.closePath();
    context.fillStyle = color;
    context.globalAlpha = alpha;
    context.fill();
    context.restore();
    path([...points,points[0]], color, 1.3);
  }
  // A band gives a common scale for same-unit quantities. The printed value
  // is never inferred from a rounded bar length.
  function band(y, name, value, fraction, color = measurement) {
    label(name, 13, y, muted, 'left');
    label(value, 295, y, color, 'right');
    bar(13, y+13, 282, 12, rail);
    bar(13, y+13, 282 * clamp(fraction,0,1), 12, color);
  }
  function ruler(y, ticks, project) {
    seg([project(ticks[0]),y], [project(ticks.at(-1)),y], muted, 1.1);
    for (const n of ticks) {
      const x = project(n);
      seg([x,y-4],[x,y+4],muted,1.1);
      label(n,x,y+15,muted);
    }
  }
  function marker(x, y, color = measurement) {
    dot([x,y], surface, 6);
    dot([x,y], color, 4);
  }
  function grain(x, y, count, color = amber) {
    for (let i = 0; i < count; i++) {
      const radius = 2.9 * Math.sqrt(i);
      dot([x + Math.cos(i*2.4)*radius, y + Math.sin(i*2.4)*radius], color, 1.75);
    }
  }
  return {...kit, label, box, shape, band, ruler, marker, grain, close:() => context.restore()};
}

const componentViews = {
  strip(a, b, value, cut, model) {
    const {measurement, muted, white, amber, steel, field} = ink;
    const fractions = [100-value, value];
    const kept = fractions.map(q => q >= cut ? q : 0);
    const x = model.pitch * kept[1] / (kept[0] + kept[1]);
    a.box(28,8,252,42,steel);
    a.label('APV25',154,20);
    a.bar(23,116,262,70,steel,.14);
    a.label('실리콘',154,166,muted);
    a.label('n⁺ 뒷면',154,205,field);
    a.bar(23,185,262,5,field,.8);
    for (const [i, q] of fractions.entries()) {
      const mid = 88 + 132*i;
      a.label(`S${i} · ${q}%`,mid,37,measurement);
      a.path([[mid-12,93],[mid-25,70],[mid-17,55],[mid,50]],steel,2);
      a.bar(mid-43,90,86,6,steel);
      a.bar(mid-43,99,86,6,amber,.28);
      a.bar(mid-43,108,86,9,measurement,.7);
      if (q > 0) {
        a.vector([mid,170],[mid,123],measurement,1,1.7);
        a.label('h⁺',mid+16,146,measurement);
      }
    }
    a.label('접합선',154,68,muted);
    a.label('절연막',154,101,amber,'center',11);
    a.label('p⁺',154,121,measurement);
    b.label('제외 기준 아래의 신호는 회색',154,13,muted);
    const project = u => 24+260*u/model.pitch;
    fractions.forEach((q,i) => {
      const left = 48 + i*137, height = 82*q/100;
      b.bar(left,119-height,72,height,kept[i] ? measurement : steel,.72);
      b.label(`S${i} ${q}%`,left+36,108-height,kept[i] ? white : muted);
    });
    b.seg([18,119-.82*cut],[290,119-.82*cut],amber,1.7,[5,3]);
    b.ruler(155,[0,20,40,60,80],project);
    b.ring([project(model.position),145],5,muted,2);
    b.marker(project(x),155);
    b.label(`원래 ${model.position.toFixed(0)} → 선택 후 ${x.toFixed(0)} µm`,154,199,measurement);
    return `S0와 S1에 각각 ${fractions[0]}%, ${fractions[1]}%가 모였다. 신호를 선택하면 추정 위치는 ${model.position.toFixed(0)} µm에서 ${x.toFixed(0)} µm로 ${x===model.position?'변하지 않는다.':'이동한다.'}`;
  },

  ecal(a, b, energy, transmission, model) {
    const {steel, amber, measurement, field, muted} = ink;
    const peak = 28 + 206*model.fraction;
    const relative = energy / 20, response = relative*transmission/100;
    a.shape([[28,68],[234,41],[234,168],[28,141]],field,.1);
    a.label('PbWO₄ · 23 cm',128,19);
    a.label('APD × 2',268,22,measurement);
    a.vector([2,104],[35,104],amber);
    a.label('e⁻',14,86,amber);
    a.seg([peak,47],[peak,170],muted,1.2,[4,3]);
    for (let i = -2; i <= 2; i++) {
      const y = 104+11*i;
      a.path([[32,104],[peak-19,104+4*i],[peak,y],[peak+19,y+4*i]],amber,1.4);
      a.dot([peak,y],amber,2.6);
      if (transmission > 0) {
        const target = i < 0 ? 74 : 134;
        a.path([[peak+19,y+4*i],[203,105+19*i],[241,target]],measurement, .45+1.55*transmission/100);
      }
    }
    for (const y of [74,134]) {
      a.box(239,y-17,19,34,measurement,.1+.6*transmission/100);
      a.seg([258,y],[294,y],steel,2);
    }
    a.label(`평균 최대 깊이 ${(model.fraction*23).toFixed(2)} cm`,154,195);
    b.label('같은 에너지에서 광신호 비교',154,18);
    b.band(52,'빛 손실 없음',`${relative.toFixed(2)} Qᵣ`,1,steel);
    b.band(110,'APD 합',`${response.toFixed(2)} Qᵣ`,transmission/100);
    b.label('Qᵣ : 손실 없는 20 GeV의 신호',154,170,muted);
    b.label(`광신호 감소 ${100-transmission}%`,154,197,amber);
    return `샤워 최대점은 입구에서 ${(model.fraction*23).toFixed(2)} cm다. ${energy} GeV에서 빛이 ${transmission}% 전달되면 두 APD의 합은 20 GeV 기준 신호의 ${response.toFixed(3)}배다.`;
  },

  hcal(a, b, x, width) {
    const {amber, field, measurement, steel, muted} = ink;
    const probability = Math.exp(-x)*(1-Math.exp(-width));
    const position = u => 17+274*u/4.2;
    const intensity = u => 147-108*Math.exp(-u);
    a.label('황동 흡수판',82,15,amber);
    a.label('플라스틱 섬광 타일',210,38,field);
    a.shape([[12,29],[133,29],[154,44],[33,44]],amber,.46);
    a.shape([[12,141],[133,141],[154,156],[33,156]],amber,.46);
    a.shape([[12,59],[142,59],[175,122],[45,122]],field,.14);
    a.path([[216,89],[147,89],[136,69],[44,69],[64,112],[139,112],[131,98],[84,98],[79,85],[115,85]],measurement,3);
    a.vector([165,89],[205,89],measurement);
    a.vector([65,20],[98,78],amber,1,1.8);
    a.grain(98,78,13,amber);
    a.label('WLS',183,70,measurement);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      a.box(221+i*15,60+j*15,12,12,steel, i===j || i+j===3 ? .65 : .12);
    }
    a.label('SiPM',249,138);
    a.label('섬광 → 파장 변환 → 광센서 셀',154,191,muted);
    b.label('첫 반응의 확률 밀도',154,15);
    const curve = Array.from({length:85},(_,i) => [position(i/20),intensity(i/20)]);
    const region = Array.from({length:25},(_,i) => {
      const u = x+width*i/24;
      return [position(u),intensity(u)];
    });
    b.shape([[position(x),147],...region,[position(x+width),147]],measurement,.45);
    b.path(curve,field,2);
    b.seg([position(x),36],[position(x),147],measurement,1.2,[3,3]);
    b.seg([position(x+width),36],[position(x+width),147],measurement,1.2,[3,3]);
    b.ruler(147,[0,1,2,3,4],position);
    b.label('깊이 [λᵢ]',154,183,muted);
    b.label(`선택한 면적 ${(100*probability).toFixed(1)}%`,154,204,measurement);
    return `입자 1,000개 중 약 ${Math.round(1000*Math.exp(-x))}개가 ${x.toFixed(1)} λᵢ까지 반응 없이 도달하고, 약 ${Math.round(probability*1000)}개가 그 뒤 ${width.toFixed(1)} λᵢ 구간에서 처음 반응한다.`;
  },

  hf(a, b, beta, depth, model) {
    const {field, measurement, muted, steel, amber} = ink;
    const point = cm => 19+209*cm/165;
    const yieldL = model.yieldRatio, yieldS = depth >= 22 ? yieldL : 0;
    a.box(13,39,220,120,steel,.15);
    a.label('강철',119,18,muted);
    a.label('PMT',273,18);
    for (const [y,start,light,label] of [[72,0,yieldL,'L'],[128,22,yieldS,'S']]) {
      a.bar(point(start),y-5,point(165)-point(start),10,field,.35);
      a.label(label,214,y-18,field);
      if (light) a.vector([point(depth),y],[250,y],measurement,1,1+2*light);
      a.shape([[249,y-16],[268,y-16],[278,y-8],[293,y-8],[293,y+8],[278,y+8],[268,y+16],[249,y+16]],measurement,.08+.5*light);
    }
    a.seg([point(depth),35],[point(depth),165],amber,2,[4,3]);
    a.ruler(169,[0,22,80,165],point);
    a.label('섬유 시작 깊이 [cm]',154,204,muted);
    b.label(`β = ${beta.toFixed(2)} · 문턱 ${model.threshold.toFixed(3)}`,154,14);
    b.band(51,'긴 섬유 L',`${(yieldL*100).toFixed(1)}%`,yieldL);
    b.band(106,'짧은 섬유 S',`${(yieldS*100).toFixed(1)}%`,yieldS,field);
    b.label(yieldL ? `방출각 ${(model.angle*180/Math.PI).toFixed(1)}°` : '체렌코프광 없음',154,170,amber);
    b.label('같은 경로 길이 · β = 1 기준',154,196,muted);
    return !yieldL ? '속력이 방출 문턱 이하다. 석영이 있어도 체렌코프광은 생기지 않는다.' : `${depth} cm 깊이에서는 ${depth<22?'긴 섬유만 있다.':'긴 섬유와 짧은 섬유가 모두 있다.'} 같은 길이의 석영에서 나오는 빛은 기준의 ${(100*yieldL).toFixed(1)}%다.`;
  },

  coil(a, b, current, z, model) {
    const {field, measurement, amber, steel, muted, white} = ink;
    const project = u => 23+26*u;
    const y = v => 151-29*v;
    a.box(12,10,148,57,steel,.18);
    a.box(30,21,112,35,amber,.25);
    for (let i = 0; i < 8; i++) {
      a.ring([40+13*i,32],4.5,field,1.8);
      a.ring([43+13*i,45],4.5,field,1.8);
    }
    a.label('알루미늄',226,18,muted);
    a.label('NbTi 케이블',226,49,field);
    a.seg([154,19],[187,19],steel,1);
    a.seg([142,48],[179,48],field,1);
    a.path([[33,67],[33,81],[56,95]],muted,1,[3,3]);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 13; i++) {
      const x = 47+17*i;
      const top = 96+10*j, bottom = 204-10*j;
      for (const cy of [top,bottom]) a.ring([x,cy],4,steel,1);
      if (current > 0) {
        a.dot([x,top],field,1.8);
        a.cross([x,bottom],field,2,1.2);
      }
    }
    if (current) a.vector([49,150],[252,150],measurement,1,1+current/7200);
    a.label('z',272,150,white);
    b.label('축 방향 자기장 [T]',154,13);
    for (const tick of [0,2,4]) {
      b.label(tick,10,y(tick),muted);
      b.seg([23,y(tick)],[283,y(tick)],steel,.6);
    }
    b.seg([project(6.25),32],[project(6.25),151],amber,1.4,[4,3]);
    b.label('코일 끝',project(6.25)+8,39,amber,'left');
    b.path(Array.from({length:81},(_,i) => [project(i/8),y(model.axial(i/8))]),field,2.4);
    b.ruler(151,[0,2,4,6,8,10],project);
    b.marker(project(z),y(model.axial(z)));
    b.label(`z = ${z} m · ${model.axial(z).toFixed(2)} T`,154,198,measurement);
    return `코일 중심 ${model.axial(0).toFixed(2)} T, 측정점 ${z} m에서 ${model.axial(z).toFixed(2)} T. ${current ? `중심장 크기의 ${(100*model.axial(z)/model.axial(0)).toFixed(1)}%다.` : '전류가 없어 코일의 자기장도 없다.'}`;
  },

  iron(a, b, area, leakage) {
    const {field, measurement, amber, steel, muted} = ink;
    const flux = 1-leakage/100, fieldSize = flux/area;
    const project = u => 27+(u-.4)*272;
    const y = v => 151-42*v;
    const thick = 9+area*22;
    a.label('배럴 철판 사이의 뮤온 검출층',154,14);
    for (let i = 0; i < 3; i++) {
      a.bar(49,51+i*(thick/3+3),210,thick/3,steel,.55);
      if (i < 2) a.bar(49,51+thick/3+i*(thick/3+3),210,2,amber);
    }
    for (const x of [18,264]) a.bar(x,51,26,115,steel,.48);
    a.path([[31,150],[277,150],[277,61],[31,61],[31,150]],field,2.2);
    a.vector([192,61],[101,61],field,1,2+flux);
    a.vector([96,150],[200,150],field,1,2.2);
    a.label('중심부 1 Wb',154,130,field);
    if (leakage) {
      a.path([[277,148],[300,148],[300,34],[8,34],[8,148],[31,148]],measurement,1+leakage/30,[5,4]);
      a.vector([168,34],[141,34],measurement);
    }
    a.label(`철 ${flux.toFixed(2)} Wb · 외부 ${(1-flux).toFixed(2)} Wb`,154,192,muted);
    b.label('귀환 자기장 크기 [T]',154,14);
    for (const tick of [1,2]) {
      b.label(tick,12,y(tick),muted);
      b.seg([27,y(tick)],[272,y(tick)],steel,.6);
    }
    b.path(Array.from({length:91},(_,i) => {
      const u = .4+i/100;
      return [project(u),y(flux/u)];
    }),field,2.3);
    b.ruler(151,[.4,.7,1,1.3],project);
    b.marker(project(area),y(fieldSize));
    b.label(`철 단면적 ${area.toFixed(2)} m²`,154,197,measurement);
    return `철을 통과하는 ${flux.toFixed(2)} Wb를 ${area.toFixed(2)} m²로 나누면 ${fieldSize.toFixed(2)} T다. 중심부와 반대 방향이므로 축 성분은 −${fieldSize.toFixed(2)} T다.`;
  },

  dt(a, b, time, delay, model) {
    const {field, measurement, amber, steel, muted} = ink;
    const exact = time*model.speed, observed = (time+delay)*model.speed;
    const x = mm => 105+4.2*mm;
    a.box(15,41,278,130,steel,.12);
    a.label('기체 셀',154,18);
    for (const edge of [19,282]) a.bar(edge,51,7,110,field,.6);
    a.dot([154,106],steel,6);
    a.label('양극선',154,136);
    const track = 154+6*exact;
    a.vector([track,27],[track,183],amber);
    for (const cy of [72,102,140]) {
      a.dot([track,cy],field,3);
      a.vector([track-3,cy],[161,106],measurement,1,1.3,5);
    }
    a.grain(159,106,9,measurement);
    a.label(`전자 이동 거리 ${exact.toFixed(2)} mm`,154,201,measurement);
    b.label('가로 좌표 후보 [mm]',154,16);
    b.seg([x(exact),36],[x(exact),148],amber,1.4,[4,4]);
    for (const [row, wire, d, name] of [[63,0,observed,'A'],[119,21,21-exact,'B']]) {
      b.label(name,10,row,muted);
      b.seg([x(wire-d),row],[x(wire+d),row],steel,1.6);
      b.dot([x(wire),row],steel,4);
      b.ring([x(wire-d),row],5,field,1.8);
      b.ring([x(wire+d),row],5,field,1.8);
    }
    b.marker(x(observed),63);
    b.marker(x(exact),119);
    b.ruler(152,[-20,0,21,42],x);
    b.label('빈 원: 다른 후보 · 점선: 통과점',154,197,muted);
    return `A층의 오른쪽 후보 ${observed.toFixed(2)} mm와 B층의 왼쪽 후보 ${exact.toFixed(2)} mm의 차이는 ${Math.abs(delay*model.speed).toFixed(2)} mm다.`;
  },

  csc(a, b, right, response) {
    const {measurement, amber, steel, muted, field} = ink;
    const signals = [40-right,.6*response,right];
    const sum = signals.reduce((total,n) => total+n,0);
    const position = 6*(signals[2]-signals[0])/sum;
    const project = mm => 154+15*mm;
    a.label('양극 와이어 주변의 전자 증폭',154,15);
    a.box(12,40,284,111,steel,.08);
    for (let x = 34; x < 296; x += 30) a.dot([x,76],steel,3);
    const center = project(model.position);
    a.grain(center,76,22,amber);
    a.vector([center-12,36],[center,63],field);
    for (const [i, q] of signals.entries()) {
      const x = 64+90*i;
      a.seg([center,88],[x,143],muted,1,[3,3]);
      a.box(x-42,150,84,16,measurement,.1+q/85);
      a.label(['L','C','R'][i],x,183);
      b.band(15+42*i,['왼쪽 L','가운데 C','오른쪽 R'][i],q.toFixed(1),q/60,i===1 ? field : measurement);
    }
    a.label('음극 띠에 유도된 신호',154,206,muted);
    b.ruler(154,[-6,-3,0,3,6],project);
    b.ring([project(model.position),144],5,muted,2);
    b.marker(project(position),154);
    b.label(`원래 ${model.position.toFixed(2)} → ${position.toFixed(2)} mm`,154,199,measurement);
    return `가운데 신호가 60에서 ${signals[1].toFixed(1)}로 바뀌면 세 신호의 합은 ${sum.toFixed(1)}이다. 추정 위치는 ${position.toFixed(2)} mm로, 원래 값과 ${Math.abs(position-model.position).toFixed(2)} mm 차이 난다.`;
  },

  rpc(a, b, arrival, distance, model) {
    const {steel, field, measurement, amber, muted} = ink;
    const flight = model.flightTime(distance), corrected = arrival-flight;
    const bx = model.crossing(corrected);
    const x = t => 14+280*(t+37.5)/100;
    for (const y of [31,84,122,175]) a.bar(15,y,277,11,steel,.68);
    a.bar(15,103,277,11,measurement,.45);
    a.label('저항판',59,14,muted);
    a.label('기체 1',58,62,field);
    a.label('기체 2',58,151,field);
    a.label('공통 판독 띠',225,109);
    a.vector([110,8],[164,207],amber,1,2);
    for (const [cx,cy] of [[128,66],[148,151]]) {
      a.grain(cx,cy,18,field);
      a.vector([cx+14,cy],[cx+14,cy<100?99:118],measurement,1,1.6,5,[3,3]);
    }
    a.label('뮤온',193,205,amber);
    b.label('도착 → 충돌 시각 [ns]',154,13);
    b.label(`비행시간 ${flight.toFixed(2)} ns`,154,46,muted);
    b.vector([x(arrival),72],[x(corrected),72],field,1,2.2);
    b.dot([x(arrival),72],amber,4);
    for (let i = -1; i <= 2; i++) {
      b.box(x(i*25-12.5),101,70,40,i===bx ? measurement : steel,i===bx ? .25 : .05);
      b.label(`BX ${i}`,x(i*25),121,i===bx ? measurement : muted);
    }
    b.seg([x(corrected),72],[x(corrected),102],measurement,1.6,[4,2]);
    b.marker(x(corrected),72);
    b.ruler(153,[-25,0,25,50],x);
    b.label(`${corrected.toFixed(2)} ns → BX ${bx}`,154,198,measurement);
    return `${arrival} ns에서 ${distance} m를 날아온 시간 ${flight.toFixed(2)} ns를 빼면 ${corrected.toFixed(2)} ns다. 가장 가까운 빔 교차는 BX ${bx}다.`;
  },

  gem(a, b, efficiency, gain) {
    const {measurement, field, muted, amber, steel} = ink;
    const factor = efficiency*gain/100;
    const counts = [1,factor,factor**2,factor**3];
    const format = n => n.toLocaleString('ko-KR',{maximumFractionDigits:2});
    a.label('입력 전자 1개',154,13);
    a.vector([154,30],[154,60],field);
    a.dot([154,28],field,3);
    for (const side of [-1,1]) {
      const edge = 154+139*side;
      const rim = 154+38*side;
      a.shape([[edge,65],[rim,65],[154+21*side,104],[rim,143],[edge,143]],steel,.24);
      for (const y of [58,143]) a.bar(Math.min(rim,edge),y,101,7,amber,.72);
    }
    a.label('구리',61,42,amber);
    a.label('절연막',65,103);
    a.label('기체',213,104,muted);
    for (let i = 0; i < 4; i++) {
      const width = 1+i*2;
      for (let j = 0; j < width; j++) a.dot([154+(j-i)*7,73+18*i],measurement,2.2);
    }
    a.grain(154,153,Math.round(gain),field);
    a.vector([154,166],[154,188],measurement);
    a.label(`다음 단계로 평균 ${format(factor)}개`,154,205,measurement);
    b.label('평균 전자 수 · 로그 눈금',154,16);
    for (const [i,n] of counts.entries()) {
      const height = Math.log10(n)*25;
      const center = 41+75*i;
      b.bar(center-22,161-height,44,Math.max(1.8,height),measurement,.72);
      b.label(format(n),center,147-height,measurement,'center',11);
      b.label(i ? `${i}단` : '입력',center,179,muted);
    }
    b.seg([8,162],[300,162],steel,1);
    b.label('높이 한 단위마다 10배',154,202,muted);
    return `한 막을 지날 때마다 평균 ${format(factor)}배가 된다. 전자 한 개에서 출발하면 세 번째 막을 지난 뒤 평균 ${format(counts[3])}개가 남는다.`;
  }
};

function mountComponentInspector(root, key, control) {
  const [first, second] = root.querySelectorAll('[data-part-slider]');
  const [valueLabel, optionLabel] = root.querySelectorAll('[data-part-value]');
  const [cutaway, chart] = root.querySelectorAll('[data-part-view]');
  const reading = root.querySelector('[data-part-reading]');
  let lesson;
  function draw() {
    const a = componentPanel(cutaway);
    const b = componentPanel(chart);
    try {
      if (!a || !b) return;
      const sentence = componentViews[key](a,b,first.valueAsNumber,second.valueAsNumber,lesson);
      if (reading.textContent !== sentence) reading.textContent = sentence;
    } finally {
      a?.close();
      b?.close();
    }
  }
  function update(value, currentLesson) {
    lesson = currentLesson;
    first.value = value;
    valueLabel.textContent = first.value;
    optionLabel.textContent = second.value;
  }
  function sync() {
    control.value = first.value;
    control.dispatchEvent(new Event('input', {bubbles:true}));
  }
  first.addEventListener('input', sync);
  second.addEventListener('input', () => {
    optionLabel.textContent = second.value;
    draw();
  });
  root.querySelector('[data-part-reset]').addEventListener('click', () => {
    first.value = first.defaultValue;
    second.value = second.defaultValue;
    sync();
  });
  return {update, draw};
}
