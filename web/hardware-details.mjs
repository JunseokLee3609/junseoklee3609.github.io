import { referenceImages } from './hardware-references.mjs';
import { esc, math } from './render.mjs';

const run3 = (figure, subject) => [`CMS Run 3 · 그림 ${figure} ${subject}`, `https://arxiv.org/html/2309.05466v2#Ch0.F${figure}`];
const magnet = (page, subject) => [subject, `https://arxiv.org/pdf/2201.10478#page=${page}`];
const strip = (page, subject) => [subject, `https://arxiv.org/pdf/2506.17195#page=${page}`];

// The first control shares the main experiment. The second changes only this close-up.
const parts = {
  strip: {
    title: 'Strip · 긴 전극의 신호가 한 줄의 위치로 바뀌는 과정',
    intro: '실리콘을 지난 입자는 전자와 정공을 만든다. 이 센서에서는 정공이 가느다란 p형 전극으로 모인다. 전극 위의 절연막을 사이에 두고 전기적으로 연결된 금속 띠가 순간적인 신호를 읽는다. 가는 접합선이 각 띠를 APV25라는 128채널 판독 칩의 서로 다른 입력에 연결한다.',
    panels: ['스트립 두 개와 APV25 입력', '신호 선택 전후의 전하 중심'],
    key: 'S0와 S1은 중심 간격이 80 µm인 이웃한 띠다. 두 띠의 신호 합을 100%로 놓는다.',
    input: 'S1의 전하 비율', secondary: ['신호 제외 기준', '%', 0, 45, 5, 15],
    guide: 'S1의 비율을 20%로 두고 제외 기준을 25%로 올려 보자. 약한 쪽 신호를 빼면 실제 통과점이 그대로여도 계산한 위치는 강한 띠 쪽으로 움직인다.',
    why: '두 띠의 중심 좌표를 0과 p, 신호 크기를 Q₀와 Q₁이라 하면 위치는 전하로 가중한 평균이다. 기준 미만인 항은 분자와 분모에서 함께 뺀다. 한 띠를 따라 어디에서 신호가 생겼는지는 이 평균에 나타나지 않는다. 그래서 각도를 달리한 두 번째 센서가 필요하다.',
    equation: String.raw`\hat x=\frac{pQ_1}{Q_0+Q_1}`,
    limit: '여기서 바꾸는 기준은 신호 손실을 보여 주는 교육용 선택 조건이다. 실제 APV25는 각 채널의 아날로그 신호를 표본화하고, 이후 판독 계통에서 잡음에 따라 작은 신호를 제외한다.',
    refs: [strip(7,'그림 4 · 스트립 모듈 종류'), strip(8,'그림 5 · APV25 한 채널의 회로')]
  },
  ecal: {
    title: 'ECAL · 결정 뒷면의 광센서는 무엇을 측정할까?',
    intro: '배럴의 텅스텐산납(PbWO₄) 결정에서 전자와 광자가 연이어 만들어지며 에너지를 남긴다. 이때 결정이 내는 빛이 섬광이다. 결정 뒤의 애벌랜치 광다이오드(APD) 두 개는 빛을 전하로 바꾼다. 강한 전기장에서 전자가 다른 전자를 더 만들어 작은 신호가 커진다.',
    panels: ['결정 한 개의 옆면과 APD 두 개', '빛 손실 전후의 신호 비교'],
    key: '점선은 평균 에너지 침적률이 가장 큰 깊이다. 광센서는 이 깊이를 직접 재지 않고 결정에서 전달된 빛을 모은다.',
    input: '입사 전자 에너지', secondary: ['빛 전달률 T', '%', 0, 100, 5, 80],
    guide: '입사 에너지를 고정하고 빛 전달률만 낮춰 보자. 샤워가 가장 발달한 지점은 그대로인데 광센서의 신호만 줄어든다. 결정의 투명도 변화를 추적해야 하는 이유다.',
    why: '에너지 E가 모두 결정에 남고 빛의 양이 E에 비례한다고 하자. 손실 없이 20 GeV가 남을 때의 두 APD 합을 기준 신호 Qᵣ로 잡았다. T는 기준에 비해 전달되는 빛의 비율이며 식에서는 0부터 1 사이의 값이다.',
    equation: String.raw`Q/Q_{\rm r}=T\,E/(20\,\mathrm{GeV})`,
    limit: '빛 전달률은 전체 결정에 같은 값을 적용했다. 실제 레이저 모니터링에 쓰는 보정식이나 전자기 샤워의 누출까지 포함한 모형은 아니다.',
    refs: [['CMS 그림 4.2 · 광센서를 부착한 결정 사진','https://jinst.sissa.it/LHC/CMS/ch04.pdf#page=2'], run3(14,'결정의 레이저 응답')]
  },
  hcal: {
    title: 'HCAL · 황동에서 시작한 샤워를 타일이 읽는 방법',
    intro: '배럴의 황동판에서 강입자가 원자핵과 반응하면 여러 입자가 나온다. 이 중 하전 입자가 플라스틱 섬광판을 지날 때 빛이 난다. 파장 변환 섬유(WLS)는 이 빛을 흡수해 더 긴 파장의 빛으로 다시 내보낸다. 섬유 끝의 실리콘 광증배기(SiPM)는 작은 광센서 셀들의 방전 신호를 더한다.',
    panels: ['황동판 사이의 타일과 광섬유', '첫 핵반응이 일어나는 깊이'],
    key: 'λᵢ는 강입자가 첫 비탄성 핵반응을 일으키기 전까지 가는 평균 거리다. x는 관심 구간의 시작, Δ는 그 구간의 두께다.',
    input: '시작 깊이 x', secondary: ['구간 두께 Δ', 'λI', .1, 1, .1, .5],
    guide: '같은 두께의 구간을 뒤쪽으로 옮기면 그 안에서 처음 반응하는 입자가 줄어든다. 앞쪽에서 이미 반응한 입자는 더 이상 첫 반응을 기다리는 집단에 속하지 않기 때문이다.',
    why: 'x와 Δ를 핵 상호작용 길이 단위로 쓴다. 첫 반응 없이 x까지 도달할 확률에서 구간 끝까지 살아남을 확률을 빼면 두 깊이 사이에서 처음 반응할 확률이 된다.',
    equation: String.raw`P(x\leq X<x+\Delta)=e^{-x}(1-e^{-\Delta})`,
    limit: '오른쪽은 같은 조건의 입자 1,000개에 대한 기댓값이다. 타일 하나가 읽는 에너지 비율이나 SiPM의 검출 효율과는 다르다. 사진 속 구조와 업그레이드된 Run 3 판독부를 구분했다.',
    refs: [run3(20,'황동과 섬광 타일'), run3(26,'SiPM 배열 실물'), run3(28,'판독 계통')]
  },
  hf: {
    title: 'HF · 서로 다른 깊이에서 시작하는 석영 섬유',
    intro: '전방 열량계의 강철 흡수체 안에는 두 종류의 석영 섬유가 있다. 긴 섬유(L)는 입구부터, 짧은 섬유(S)는 입구에서 22 cm 뒤부터 시작한다. 석영에서 빛의 위상 속력보다 빠른 하전 입자가 내는 체렌코프광이 섬유를 따라 광전자증배관(PMT)에 도달하면 전기 신호로 바뀐다.',
    panels: ['강철 속 두 섬유와 광전자증배관', '같은 깊이에서 비교한 상대 광량'],
    key: 'β는 입자 속력을 진공에서의 빛의 속력으로 나눈 값이다. 깊이 표시는 샤워의 아주 얇은 한 구간을 뜻한다.',
    input: '속력 비 β', unit: '', secondary: ['발광 구간 깊이', 'cm', 0, 164, 1, 12],
    guide: '속력 비를 0.98로 두고 깊이를 22 cm 너머로 옮겨 보자. 그 뒤의 구간에는 두 종류의 섬유가 모두 있다. 속력이 문턱 아래로 내려가면 어느 쪽에도 체렌코프광이 생기지 않는다.',
    why: '굴절률 n을 1.46으로 고정했다. 같은 길이의 석영을 지나는 입자를 비교할 때 단위 길이당 방출 광자 수는 아래 식에 비례한다. 그래프는 β가 1일 때를 100%로 잡았다.',
    equation: String.raw`\frac{dN}{dx}\propto\max\!\left(0,1-\frac{1}{n^2\beta^2}\right)`,
    limit: '두 섬유는 서로 다른 위치에 있다. 여기서는 같은 깊이의 이웃한 두 경로를 비교한다. 실제 신호는 샤워 전체의 기여와 빛의 포집·전달 효율을 포함한다.',
    refs: [run3(22,'HF 내부 구조'), run3(23,'광신호 판독'), run3(32,'PMT 창에서 나는 빛')]
  },
  coil: {
    title: 'Solenoid · 초전도 케이블 한 가닥에서 코일 중심까지',
    intro: '초전도 상태의 니오븀–타이타늄(NbTi) 가닥을 묶은 케이블 주위에 알루미늄을 둔다. 일부가 초전도 상태를 잃을 때 전류가 우회하고 열이 퍼질 길이다. 이렇게 만든 도체를 원통 둘레에 네 층으로 감으면 각 고리의 자기장이 축 방향으로 더해진다.',
    panels: ['도체 단면과 네 겹의 권선', '중심에서 끝으로 이동한 측정점'],
    key: '단면의 점과 가위표는 각각 화면 밖으로 나오는 전류와 안으로 들어가는 전류다. z는 코일 중심에서 빔 축을 따라 잰 거리다.',
    input: '코일 전류 I', secondary: ['측정점 z', 'm', 0, 10, .25, 6.25],
    guide: '전류를 고정하고 측정점을 코일 끝으로 옮기면 한쪽에서 기여하는 고리 수가 줄어든다. 같은 전류라도 중심과 끝에서 자기장 세기가 달라진다.',
    why: '반지름 R, 길이 L인 원통에 N회 고르게 감은 얇은 코일을 가정했다. 중심에서는 양쪽 끝까지 거리가 같아 각 고리의 자기장을 합한 식이 아래와 같이 줄어든다. μ₀는 진공의 투자율이다.',
    equation: String.raw`B_z(0)=\frac{\mu_0 NI}{\sqrt{L^2+4R^2}}`,
    limit: 'N = 2,179, L = 12.5 m, R = 3.2 m를 쓴 진공 계산이다. 실제 CMS 중심장 3.8 T에는 주변 철의 영향도 있다. 코일은 입자를 직접 읽지 않고 궤적을 휘게 하는 역할을 한다.',
    refs: [run3(2,'자석 저온 용기 사진'), magnet(8,'그림 3 · 권선과 휠 단면')]
  },
  iron: {
    title: 'Yoke · 철판의 면적이 되돌아오는 자기장에 미치는 영향',
    intro: '솔레노이드 안에서 한쪽으로 향한 자기력선은 끝에서 휘어 바깥을 통해 돌아온다. 자화되기 쉬운 강철이 이 경로를 제공한다. 배럴에서는 여러 겹의 철판이 큰 바퀴 모양을 이루며, 그 사이의 뮤온 검출기가 통과 위치를 읽는다.',
    panels: ['엔드캡에서 배럴 철판으로 돌아오는 경로', '철 단면적과 평균 자기장 크기'],
    key: '자기 선속은 한 면을 통과하는 자기장의 수직 성분을 면적에 걸쳐 더한 양이다. 단위는 웨버(Wb)다. 여기서는 중심부의 선속을 1 Wb로 둔다.',
    input: '철 단면적 A', secondary: ['철 밖으로 돌아가는 비율', '%', 0, 50, 5, 0],
    guide: '면적을 줄이면 같은 선속이 좁은 철에 모여 평균 자기장이 커진다. 일부가 다른 경로로 돌아가면 철을 통과하는 선속과 철 안의 평균장이 함께 줄어든다.',
    why: '철 이외의 경로로 되돌아가는 선속의 비율을 f라 하자. 중심부를 지나는 선속 Φ에서 이 몫을 빼고 철 단면적 A로 나눈다. 중심부 자기장을 양의 방향으로 잡았으므로 귀환 성분에는 음의 부호가 붙는다.',
    equation: String.raw`\overline B_{z,\rm Fe}=-(1-f)\Phi/A`,
    limit: '이 계산은 선속을 어떻게 나눌지 지정하는 예다. 실제 철은 강하게 자화되면 포화에 가까워져 더 많은 선속이 주변으로 퍼진다. 실제 자화 곡선을 적용한 계산은 아래 원문과 비교할 수 있다.',
    refs: [magnet(8,'그림 2·3 · 철 요크와 배럴 휠'), magnet(10,'그림 4 · 강철 자화 곡선')]
  },
  dt: {
    title: 'DT · 한 가닥의 와이어로 잰 시간에서 거리를 얻기',
    intro: '뮤온이 기체를 지나면 원자에서 전자가 떨어져 나온다. 전자는 전기장을 따라 양극 와이어 쪽으로 이동하고, 선 근처의 강한 전기장에서 다른 원자를 이온화한다. 이렇게 커진 펄스의 도착 시각을 기록한다. 원래 뮤온이 지난 시각과 전자회로 지연을 빼야 전자의 이동 시간만 남는다.',
    panels: ['기체 셀 안의 전자 이동', '어긋난 두 층에서 찾은 위치'],
    key: 'A층 와이어의 가로 좌표는 0 mm, B층 와이어는 21 mm다. 두 층을 수직으로 통과하는 뮤온 한 개를 생각한다.',
    input: 'A층 이동 시간', secondary: ['A층에 남은 시간 오차', 'ns', -40, 40, 5, 0],
    guide: '한 층에서는 선의 좌우가 같은 거리라 두 위치가 가능하다. B층과 맞는 쪽을 찾은 뒤 A층에만 시간 오차를 주면 두 층이 가리키는 위치가 얼마나 벌어지는지 볼 수 있다.',
    why: '전자 이동 속력 v를 0.054 mm/ns로 근사한다. 기준 시각 보정 뒤에 δt만큼 오차가 남으면 이동 거리에 아래와 같은 차이가 생긴다. 10 ns를 더 길게 측정하면 거리도 0.54 mm 더 길어진다.',
    equation: String.raw`d_A=v(t_A+\delta t),\qquad \Delta d_A=v\delta t`,
    limit: 'B층에는 오차가 없다고 두었다. 실제로는 셀 내부 위치, 기체 상태, 자기장에 따라 전자의 이동 속력과 경로가 달라진다.',
    refs: [run3(40,'셀 단면과 전자 이동선'), run3(43,'판독 보드 사진'), run3(46,'이동 속력 측정')]
  },
  csc: {
    title: 'CSC · 와이어에 모인 전자가 이웃 음극에도 신호를 만드는 원리',
    intro: '양극 와이어 근처에서 전자와 이온의 수가 급증한다. 이 전하들이 움직이면 주변 전극의 전기장이 달라져 음극 띠 여러 개에 전류가 유도된다. 전자가 각 음극에 나뉘어 도착할 필요는 없다. 띠별 신호의 비율을 이용하면 띠 하나의 폭보다 작은 위치 차이도 추정할 수 있다.',
    panels: ['기체층·양극선과 음극 세 개', '채널 응답에 따른 위치 차이'],
    key: 'L, C, R은 왼쪽·가운데·오른쪽 띠다. 중심 간격은 예시로 6 mm, 가운데 띠의 원래 신호는 총량의 60%로 둔다.',
    input: '오른쪽 띠의 비율', secondary: ['가운데 채널 응답', '%', 0, 100, 5, 100],
    guide: '오른쪽 띠가 더 강할 때 가운데 채널 응답을 낮춰 보자. 실제 통과점은 가만히 있지만 계산한 위치가 오른쪽으로 더 치우친다. 좌우가 같을 때도 그럴까?',
    why: '가운데를 원점으로 하고 띠 간격을 p, 세 신호를 L, C, R이라 하자. 가운데 신호에 응답 계수 g를 곱하면 위치를 정하는 분자는 그대로이고 신호 합인 분모만 바뀐다.',
    equation: String.raw`\hat x=p\frac{R-L}{L+gC+R}`,
    limit: '간단한 세 띠의 전하 중심을 사용했다. 실제 CSC는 띠의 기하와 유도 전하 분포, 채널마다 다른 응답을 반영해 위치를 복원한다.',
    refs: [run3(48,'여섯 기체층과 띠 구조'), run3(50,'양극·음극 판독 회로'), run3(55,'상대 기체 이득')]
  },
  rpc: {
    title: 'RPC · 두 기체층의 신호를 어느 충돌에 배정할까?',
    intro: '두 저항판 사이의 얇은 기체층에 높은 전압을 건다. 뮤온이 떼어 낸 전자가 가속되어 다른 전자를 만들고, 이 전하의 이동이 판 바깥의 판독 띠에 빠른 전류를 유도한다. 두 기체층은 가운데 판독 띠를 공유한다. 저항이 큰 판은 한곳의 방전이 주변까지 퍼지는 것을 억제한다.',
    panels: ['기체층 두 개와 공통 판독 띠', '비행시간 보정과 빔 교차 배정'],
    key: 'BX는 양성자 뭉치가 서로 지나가는 한 번의 빔 교차다. 시간 축에서 이웃한 교차의 간격은 25 ns다. 도착 시각에서는 전자회로의 지연만 뺀 상태다.',
    input: '신호 도착 시각', secondary: ['뮤온 비행 거리', 'm', 4, 8, .25, 6],
    guide: '도착 시각을 33 ns로 두고 비행 거리를 바꿔 보자. 같은 시각에 도착했더라도 먼 곳에서 출발했다면 더 일찍 만들어진 뮤온이다. 보정한 시각이 두 교차의 중간을 지나면 배정이 달라진다.',
    why: '빛에 가까운 속력 c로 거리 L을 날아온 뮤온의 비행시간은 L/c다. 보정한 시각을 25 ns로 나누고 가장 가까운 정수에 해당하는 교차를 선택한다.',
    equation: String.raw`t_{\rm collision}\simeq t_{\rm arrival}-L/c`,
    limit: '이 확대도에서만 비행 거리를 바꾼다. 아래 기본 실습은 6 m로 고정한다. 실제 배정에는 채널별 시간 보정과 트리거 논리도 쓰인다.',
    refs: [run3(56,'이중 기체층 단면'), run3(70,'실제 챔버와 수리 사진')]
  },
  gem: {
    title: 'GEM · 얇은 막의 구멍 하나에서 전자는 어떻게 늘어날까?',
    intro: '절연막 양면에 구리를 입히고 작은 구멍을 뚫는다. 두 구리 면 사이에 전압을 걸면 구멍 속에 강한 전기장이 생긴다. 기체 속 전자가 이곳에서 가속되어 다른 원자에서 전자를 떼어 낸다. GE1/1은 이런 막 세 장을 차례로 지나게 한 뒤 마지막 전자 무리가 판독 띠에 유도하는 신호를 읽는다.',
    panels: ['구리·절연막과 구멍 속 전자 증폭', '막 세 장을 통과한 평균 전자 수'],
    key: '구멍 안에서 불어나는 배수를 증폭률, 그중 다음 단계로 넘어가는 비율을 전달률이라 한다. 막에 흡수되거나 다음 구멍에 들어가지 못한 전자는 다음 단계에 기여하지 않는다.',
    input: '각 단계 전달률', secondary: ['구멍 안의 증폭률', '배', 5, 30, 1, 20],
    guide: '증폭률을 20배로 두고 전달률을 100%에서 80%로 낮춰 보자. 한 단계의 손실은 20%지만 세 번 누적되면 최종 전자 수는 처음 예상한 값의 약 절반이 된다.',
    why: '입력 전자 수를 N₀, 각 막에서의 증폭률을 G, 전달률을 η라 한다. 전자 수에 매번 G와 η가 곱해진다. 단계별 전자 수는 기댓값이므로 정수가 아닐 수 있다.',
    equation: String.raw`\overline N_k=N_0(G\eta)^k,\qquad k=1,2,3`,
    limit: '세 단계의 증폭률과 전달률을 같게 놓은 예다. 실제로는 기체 조성과 각 구간의 전기장이 다르고, 구멍 하나의 증폭에도 통계적 변동이 있다.',
    refs: [run3(78,'막의 전자현미경 사진'), run3(76,'세 겹의 GEM 단면'), run3(81,'VFAT3 판독 칩 실물')]
  }
};

export function componentInspector(key, control) {
  const part = parts[key];
  const primary = [part.input, part.unit ?? control.unit, control.min, control.max, control.step, control.value];
  const settings = [primary, part.secondary].map(([name, unit, min, max, step, value], i) =>
    `<label>${esc(name)} <input data-part-slider="${i}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-describedby="${key}-key">
       <span><b data-part-value>${value}</b> ${esc(unit)}</span></label>`);
  const panels = part.panels.map(name => `<div><strong>${esc(name)}</strong>
    <canvas data-part-view role="img" aria-label="${esc(name)}" aria-describedby="${key}-key ${key}-reading"></canvas></div>`);
  const links = part.refs.map(([title, url]) => `<a href="${esc(url)}">${esc(title)} ↗</a>`);
  return `<section class="part-inspector" id="${key}-detail" data-part-inspector aria-labelledby="${key}-title">
    <div class="hardware-lesson"><strong id="${key}-title">${esc(part.title)}</strong><p>${esc(part.intro)}</p>
      <p id="${key}-key">${esc(part.key)}</p></div>
    ${referenceImages(key)}
    <div class="part-views">${panels.join('')}</div>
    <div class="hardware-input part-controls">${settings.join('')}
      <output id="${key}-reading" data-part-reading></output>
      <button type="button" data-part-reset>초깃값으로</button>
    </div>
    <div class="hardware-lesson"><p>${esc(part.guide)}</p></div>
    <details class="learn-more"><summary>확대도 계산 과정과 모형의 가정</summary>
      <div class="hardware-lesson"><p>${esc(part.why)}</p>
        <div class="hardware-equation">${math(part.equation, true)}</div><p>${esc(part.limit)}</p></div>
    </details>
    <div class="part-references">${links.join('')}</div>
  </section>`;
}
