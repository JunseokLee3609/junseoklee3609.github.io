import {
  example, paper, fixed, rad, ink, blue, quiet, orange,
  label, line, dot, box, arrow, curve, plot, bars, ruler
} from './lesson-graphics.mjs';

const tracker = topic => paper('CMS · Track and primary-vertex reconstruction · ' + topic, '1405.6569');
const field = 3.8;
const bending = 0.299792458 * field;
const psiMass = 3.0969;

export default {
  detector: example('Layered detector response · electromagnetic fraction',
    String.raw`f_{\rm EM}=\frac{E_{\rm ECAL}}{E_{\rm ECAL}+E_{\rm HCAL}}`,
    '입사 입자', ['γ', 'π⁺', 'μ⁻'], paper('CMS · Run 3 detector, §§2–6', '2309.05466'),
    (particle, i) => {
      const [ecal, hcal] = [[9.8, 0.2], [1.2, 8], [0.3, 1.7]][i];
      const cells = [ecal, hcal].map((energy, j) => {
        const x = 162 + 88 * j;
        const color = j ? orange : blue;
        return box(x - 30, 34, 60, 76, quiet, .04) + box(x - 30, 110 - 7.6 * energy, 60, 7.6 * energy, color, .55) +
          label(x, 134, fixed(energy, 1) + ' GeV', color);
      }).join('');
      const hits = [43, 64, 85, 328, 352, 376].map((x, j) =>
        line(x, 39, x, 106) + ((j < 3 ? i !== 0 : i === 2) ? dot(x, 74, blue) : '')).join('');
      return [label(64, 22, 'Tracker') + label(162, 22, 'ECAL') + label(250, 22, 'HCAL') + label(352, 22, 'Muon') +
        line(15, 74, 108, 74, blue, i === 0) + (i === 2 ? line(302, 74, 396, 74, blue) : '') + hits + cells,
      particle + ' · 전자기 열량계 몫 ' + fixed(100 * ecal / (ecal + hcal), 1) + '%',
      '예시 신호 · 10 GeV 눈금, 점은 하전 입자 히트 · 광자 변환과 샤워 누출은 생략'];
    }),

  trigger: example('HLT output bandwidth · overlapping paths',
    String.raw`\dot D=(R_A+R_B-R_{A\cap B})\,\langle S\rangle`,
    '평균 사건 크기 (MB)', [1, 2, 4, 6], paper('CMS · The CMS trigger system', '1609.02366'),
    size => {
      const rate = 240 + 160 - 90;
      const output = rate * size;
      const a = 240 * size * .19;
      const extra = 70 * size * .19;
      return [label(103, 24, 'A · 240 Hz', blue) + label(292, 24, 'B만 · 70 Hz', orange) +
        box(20, 55, a, 33, blue, .4) + box(20 + a, 55, extra, 33, orange, .5) +
        line(210, 37, 210, 107, ink, true) + line(20, 103, 400, 103) +
        label(20, 128, '0') + label(210, 128, '1 GB/s') + label(400, 128, '2 GB/s', ink, 'end'),
      rate + ' Hz × ' + size + ' MB = ' + output + ' MB/s · 1 GB/s ' + (output > 1000 ? '초과' : '이내'),
      '예시 A 240, B 160, 중복 90 Hz · 사건당 한 번 저장, 1 GB = 1000 MB'];
    }, 1),

  'trigger-muon': example('High-Level Trigger · L3 muon threshold',
    String.raw`N_{\rm pass}=\sum_i\mathbf{1}\!\left[p_{{\rm T},i}^{\rm L3}\ge 24\,\mathrm{GeV}\right]\ge 1`,
    'L3 뮤온 횡운동량 (GeV)', [23, 23.9, 24, 24.1, 25],
    ['CMSSW 14_0_14 · GRun L3 muon prefilter', 'https://github.com/cms-sw/cmssw/blob/CMSSW_14_0_14/HLTrigger/Configuration/python/HLT_GRun_cff.py#L31134-L31177'],
    pt => {
      const pass = pt >= 24;
      const x = 210 + 150 * (pt - 24);
      return [box(210, 43, 171, 56, blue, .12) + label(210, 23, 'MinPt = 24 GeV') + line(210, 30, 210, 107, quiet, true) +
        line(39, 99, 381, 99) + [23, 24, 25].map(t => label(210 + 150 * (t - 24), 125, t)).join('') +
        dot(x, 72, pass ? blue : orange, 7) + label(385, 144, 'GeV', quiet, 'end'),
      'L3 후보 ' + fixed(pt, 1) + ' GeV · 운동량 조건 ' + (pass ? '통과' : '탈락') + ' (' + Number(pass) + '/1)',
      '후보 1개 · 매칭 등 다른 조건 충족, NSigmaPt = 0 · 전체 경로 판정은 별도'];
    }, 2),

  track: example('Transverse momentum · bending radius',
    String.raw`p_{\rm T}\,[\mathrm{GeV}/c]\simeq 0.299792458\,|q/e|\,B\,[\mathrm T]R\,[\mathrm m]`,
    '횡운동량 (GeV/c)', [0.6, 1.2, 2.4, 4.8], tracker('track reconstruction'),
    pt => {
      const radius = pt / bending;
      const point = s => [31 + 242 * radius * Math.sin(s / radius), 123 - 242 * radius * (1 - Math.cos(s / radius))];
      return [line(31, 123, 214, 123, quiet, true) + line(31, 123, 31, 17, quiet, true) + label(18, 20, 'y') + label(215, 141, 'x') +
        curve(Array.from({ length: 51 }, (_, j) => point(.7 * j / 50))) + [0, .175, .35, .525, .7].map(s => dot(...point(s))).join('') +
        label(315, 39, 'B ⊙  3.8 T') + label(315, 74, 'R = ' + fixed(radius, 3) + ' m', blue) +
        label(315, 110, 'Δφ = ' + fixed(.7 / radius, 3) + ' rad'),
      '곡률 크기 1/R = ' + fixed(1 / radius, 3) + ' m⁻¹ · 같은 길이에서 회전각 ' + fixed(.7 / radius * 180 / Math.PI, 1) + '°',
      'q = −e, B ∥ +z · 횡단면 호 길이 0.70 m, 등간격 표식 · 에너지 손실 무시'];
    }, 1),

  parameters: example('Helix parameters · dip angle and signed inverse momentum',
    String.raw`\frac{\Delta z}{s_{\rm T}}=\tan\lambda=\sinh\eta,\qquad \frac{q}{p}=\frac{q}{p_{\rm T}\cosh\eta}`,
    '유사신속도 η', [-1, -0.5, 0, 0.5, 1],
    ['CMSSW · TrackBase, lambda and qoverp', 'https://github.com/cms-sw/cmssw/blob/CMSSW_10_6_18/DataFormats/TrackReco/interface/TrackBase.h'],
    eta => {
      const slope = Math.sinh(eta);
      const dip = Math.atan(slope) * 180 / Math.PI;
      const y = 76 - 52 * slope;
      return [line(37, 9, 37, 143) + line(37, 76, 154, 76, quiet, true) + label(21, 19, 'z') + label(160, 96, 'sₜ') +
        line(141, 76, 141, y, orange, true) + arrow(37, 76, 104, y - 76) +
        label(294, 34, 'λ = ' + fixed(dip, 1) + '°', blue) + label(294, 75, 'pᶻ = ' + fixed(2 * slope) + ' GeV') +
        label(294, 116, 'p = ' + fixed(2 * Math.cosh(eta)) + ' GeV'),
      'Δz = ' + fixed(2 * slope) + ' m · q/p = ' + fixed(-1 / (2 * Math.cosh(eta)), 3) + ' GeV⁻¹',
      '횡단면 호를 펼친 그림 · sₜ = 2 m, pₜ = 2 GeV, q = −1, c = 1'];
    }, 3),

  covariance: example('Covariance propagation · prediction envelope',
    String.raw`\sigma_y^2(L)=\sigma_d^2+2L\rho\sigma_d\sigma_\phi+L^2\sigma_\phi^2`,
    '상관계수 ρ', [-0.9, -0.5, 0, 0.5, 0.9], tracker('track fitting'),
    rho => {
      const sigma = l => Math.sqrt(15 ** 2 + 2 * l * rho * 15 * .3 + (l * .3) ** 2);
      const edge = sign => plot(t => 70 + sign * 1.3 * sigma(100 * t));
      return [line(32, 70, 388, 70, quiet, true) + edge(1) + edge(-1) +
        line(388, 70 - 1.3 * sigma(100), 388, 70 + 1.3 * sigma(100), orange) +
        label(32, 146, '0') + label(210, 146, 'L (mm)') + label(388, 146, '100') + label(64, 28, '±1σ', blue),
      '100 mm 뒤 σᵧ = ' + fixed(sigma(100)) + ' μm · 공분산 항 ' + fixed(900 * rho, 0) + ' μm²',
      'σd = 15 μm, σφ = 0.30 mrad · 작은 각도, 물질 효과 무시'];
    }),

  dca: example('Point of closest approach · transverse projection',
    String.raw`s_*=-\mathbf r_0\cdot\hat{\mathbf u},\qquad \mathrm{DCA}=|\mathbf r_0+s_*\hat{\mathbf u}|`,
    '접선 방위각 φ (°)', [15, 35, 55, 75], tracker('impact parameters'),
    phi => {
      const c = Math.cos(rad(phi)), s = Math.sin(rad(phi));
      const step = -60 * c;
      const x = 126 + step * c, y = 77 - step * s;
      return [line(126 - 70 * c, 77 + 70 * s, 126 + 70 * c, 77 - 70 * s, blue, false, 2.4) +
        line(66, 77, 126, 77, quiet, true) + line(66, 77, x, y, orange, false, 2.5) +
        dot(66, 77, ink) + dot(126, 77) + dot(x, y, orange) + label(47, 70, 'PV') + label(151, 98, 'r₀') +
        label(306, 47, 'PCA (μm)', orange) + label(306, 78, '(' + fixed(x - 66, 1) + ', ' + fixed(77 - y, 1) + ')') +
        label(306, 111, 's* = ' + fixed(step, 1) + ' μm', blue),
      '최단거리 ' + fixed(60 * s, 1) + ' μm · 기준점에서 진행 방향의 반대로 ' + fixed(-step, 1) + ' μm',
      'PV = (0, 0), r₀ = (60, 0) μm · 국소 직선, 주황색 수선은 부호 없는 거리'];
    }, 1),

  impact: example('Signed transverse impact parameter significance',
    String.raw`S_{xy}=\frac{d_{xy}}{\sqrt{\sigma_{\rm trk}^2+\sigma_{\rm PV}^2}}`,
    '꼭짓점 위치 오차 (μm)', [5, 15, 25, 35], tracker('impact parameter resolution'),
    pvError => {
      const sigma = Math.hypot(12, pvError);
      const x = d => 210 + d * 356 / 240;
      return [box(x(-sigma), 24, x(sigma) - x(-sigma), 94, blue, .09) +
        plot(t => 118 - 1190 / sigma * Math.exp(-.5 * ((240 * t - 120) / sigma) ** 2)) +
        line(32, 118, 388, 118) + line(x(-45), 26, x(-45), 118, orange, false, 2.5) + label(x(-45), 18, '−45', orange) +
        label(32, 141, '−120') + label(210, 141, '0') + label(388, 141, '120') + label(339, 26, 'dₓᵧ (μm)'),
      '합성 오차 ' + fixed(sigma, 1) + ' μm · Sₓᵧ = ' + fixed(-45 / sigma),
      'dₓᵧ = −45 μm, σtrk = 12 μm · 독립 오차, 참변위 0인 가우스 분포와 ±1σ 띠'];
    }),

  tracking: example('Kalman innovation · residual and gain',
    String.raw`r=z-x^-,\quad K=\frac{P}{P+R},\quad x^+=x^-+Kr,\quad \Delta\chi^2=\frac{r^2}{P+R}`,
    '새 히트 위치 (μm)', [-120, -50, 0, 50, 120], tracker('Kalman filter'),
    hit => {
      const p = 40 ** 2, r = 30 ** 2;
      const gain = p / (p + r);
      const updated = gain * hit;
      return [ruler([['예측', 0, 40], ['히트', hit, 30, orange], ['갱신', updated, Math.sqrt((1 - gain) * p)]], -160, 160, 'μm'),
        '잔차 ' + hit + ' μm · Δχ² = ' + fixed(hit ** 2 / (p + r)) + ' · 갱신 위치 ' + fixed(updated, 1) + ' μm',
        'x⁻ = 0, √P = 40 μm, √R = 30 μm · 독립 측정, K = ' + fixed(gain) + ', 막대 ±1σ'];
    }, 3),

  quality: example('Track fit quality · reduced chi-square',
    String.raw`\chi^2=\sum_i\frac{(x_i-\bar x)^2}{\sigma^2},\qquad \nu=N-1`,
    '마지막 측정값 (μm)', [2, 4, 6, 8], tracker('track selection'),
    last => {
      const hits = [-2, -1, 0, 1, last];
      const mean = hits.reduce((a, b) => a + b) / hits.length;
      const chi2 = hits.reduce((sum, x) => sum + ((x - mean) / 2) ** 2, 0);
      const y = x => 106 - 10 * x;
      return [line(25, y(mean), 395, y(mean), blue, true) + label(80, 21, '평균 ' + fixed(mean, 1) + ' μm', blue) +
        hits.map((x, i) => {
          const u = 50 + 80 * i;
          return line(u, y(x), u, y(mean), orange, false, 3) + dot(u, y(x), ink) + label(u, 147, x + '');
        }).join(''),
      'χ² = ' + fixed(chi2) + ' · 자유도 5 − 1 = 4 · χ²/ν = ' + fixed(chi2 / 4),
      '독립 위치 5개 (μm), 각 σ = 2 μm · 공통 평균 하나만 적합, 주황색은 잔차'];
    }, 1),

  efficiency: example('Truth matching · tracking efficiency and fake rate',
    String.raw`\epsilon=\frac{N_{\rm truth\,matched}}{N_{\rm truth}},\qquad f=\frac{N_{\rm reco\,unmatched}}{N_{\rm reco}}`,
    '예시 선택 강도', ['약함', '중간', '강함'], tracker('efficiency and fake rate'),
    (_, i) => {
      const reco = [[0, 1, 1, 2, 3, null, null], [0, 1, 2, 3, null], [0, 1, 2]][i];
      const matched = new Set(reco.filter(id => id !== null));
      const fake = reco.filter(id => id === null).length;
      const truthX = id => 115 + 62 * id;
      const links = reco.map((id, j) => {
        const x = 112 + 260 * j / (reco.length - 1);
        return (id === null ? '' : line(truthX(id), 41, x, 113)) + dot(x, 113, id === null ? orange : blue, 6);
      }).join('');
      return [label(52, 45, 'Truth') + label(52, 117, 'Reco') + links +
        [0, 1, 2, 3, 4].map(id => dot(truthX(id), 41, matched.has(id) ? blue : orange, 6)).join(''),
      '효율 ' + matched.size + '/5 = ' + fixed(100 * matched.size / 5, 1) + '% · 가짜율 ' + fake + '/' + reco.length + ' = ' + fixed(100 * fake / reco.length, 1) + '%',
      '주황색은 짝이 없는 입자·트랙 · 여러 트랙과 연결된 참입자는 효율에서 한 번만 계산'];
    }),

  vertex: example('Primary vertex · inverse-variance weighting',
    String.raw`w_i=\sigma_i^{-2},\qquad \hat z=\frac{\sum_i w_i z_i}{\sum_i w_i},\qquad \sigma_{\hat z}=(\sum_i w_i)^{-1/2}`,
    '두 번째 트랙 σ (mm)', [0.05, 0.1, 0.2, 0.4], tracker('primary vertices'),
    sigma => {
      const w = 1 / sigma ** 2;
      const sum = 25 + w + 25;
      const z = (25 * .2 + w * .6 + 25 * .4) / sum;
      const error = 1 / Math.sqrt(sum);
      return [ruler([['z₁', .2, .2], ['z₂', .6, sigma, orange], ['z₃', .4, .2], ['PV', z, error, ink]], 0, 1, 'z (mm)'),
        'ẑ = ' + fixed(z, 3) + ' ± ' + fixed(error, 3) + ' mm · 두 번째 가중치 비중 ' + fixed(100 * w / sum, 1) + '%',
        'z = (0.20, 0.60, 0.40) mm, σ₁ = σ₃ = 0.20 mm · 같은 꼭짓점, 독립 측정'];
    }, 2),

  secondary: example('Secondary vertex · pointing angle and signed flight distance',
    String.raw`\cos\alpha=\frac{\mathbf r_{\rm T}\cdot\mathbf p_{\rm T}}{r_{\rm T}p_{\rm T}},\qquad L_{xy}=r_{\rm T}\cos\alpha`,
    '비행 방향과 운동량 사이 각 (°)', [0, 20, 45, 75, 120], paper('CMS · Strange particle production, V⁰ selection', '1102.4282'),
    angle => {
      const c = Math.cos(rad(angle)), s = Math.sin(rad(angle));
      const x = 100 + 110 * c ** 2, y = 82 - 110 * s * c;
      return [line(100, 82, 210, 82, ink) + line(x, y, 210, 82, quiet, true) +
        line(100, 82, x, y, orange, false, 4) + arrow(100, 82, 64 * c, -64 * s) + dot(x, y, orange) +
        dot(100, 82, ink) + dot(210, 82, ink) + label(80, 101, 'PV') + label(229, 101, 'SV') +
        label(329, 39, 'pₜ 방향', blue) + label(329, 79, 'Lₓᵧ 투영', orange) + label(329, 119, 'cos α = ' + fixed(c, 3)),
      '부호 있는 투영 길이 ' + fixed(10 * c) + ' mm · 두 꼭짓점 사이 거리는 10 mm로 고정',
      '횡단면 · 딸입자 합운동량 방향을 PV로 평행 이동, 점선은 수직 투영'];
    }, 2),

  prompt: example('Prompt and nonprompt J/ψ · pseudo-proper decay length',
    String.raw`\ell_{J/\psi}=L_{xy}\frac{M_{J/\psi}}{p_{\rm T}^{J/\psi}}`,
    '측정한 투영 길이 (μm)', [-250, 0, 250, 600], paper('CMS · Prompt and non-prompt J/ψ production', '1011.4193'),
    length => {
      const ell = length * psiMass / 8;
      const row = (name, value, y, color) => label(53, y + 5, name, color) + line(86, y, 396, y, quiet, true) +
        arrow(180, y, .34 * value, 0, color);
      return [line(180, 25, 180, 117, ink) + label(180, 18, '0') + row('Lₓᵧ', length, 49, blue) + row('ℓ', ell, 93, orange) +
        label(95, 139, '−250') + label(247, 139, 'μm') + label(384, 139, '600'),
      'ℓ = ' + fixed(ell, 1) + ' μm · ' + (ell < 0 ? '측정 오차 등으로 음의 투영도 가능' : '개별 후보의 생성 기원을 확정하지 않음'),
      'M = 3.0969 GeV, pₜ = 8 GeV, c = 1 · J/ψ 관측량으로 환산한 길이, 부모의 cτ와 구별'];
    }, 2),

  mass: example('Two-track invariant mass · particle hypotheses',
    String.raw`M^2=\left(\sum_i\sqrt{p_i^2+m_i^2}\right)^2-|\mathbf p_1+\mathbf p_2|^2`,
    '양전하·음전하 질량 가설', ['μ⁺μ⁻', 'π⁺π⁻', 'K⁺K⁻', 'pπ⁻'],
    ['PDG 2024 · Kinematics, invariant mass', 'https://pdg.lbl.gov/2024/reviews/rpp2024-rev-kinematics.pdf'],
    (pair, i) => {
      const [m1, m2] = [[.10566, .10566], [.13957, .13957], [.49368, .49368], [.93827, .13957]][i];
      const e1 = Math.hypot(.8, m1), e2 = Math.hypot(.5, m2);
      const mass = Math.sqrt((e1 + e2) ** 2 - .3 ** 2);
      return [bars([['E₊', e1], ['E₋', e2], ['|Σp|', .3, quiet], ['M', mass, orange]], 2, 3),
        pair + ' · 에너지 합 ' + fixed(e1 + e2, 3) + ' GeV · 불변질량 ' + fixed(mass, 3) + ' GeV',
        '반대 방향의 운동량 0.80, 0.50 GeV · 가설 질량 ' + m1 + ', ' + m2 + ' GeV, c = 1'];
    }, 1),

  kinfit: example('Mass-constrained fit · correlated vertex shift',
    String.raw`\Delta z=\rho\frac{\sigma_z}{\sigma_m}(M-m),\qquad \sigma_{z\mid M}=\sigma_z\sqrt{1-\rho^2}`,
    '위치와 질량의 상관계수 ρ', [-0.8, -0.4, 0, 0.4, 0.8], paper('CMS · B⁺ production, J/ψ mass constraint', '1101.0131'),
    rho => {
      const pull = (psiMass - 3.06) / .04;
      const scale = Math.sqrt(1 - rho ** 2);
      const shift = rho * 30 * pull;
      const x = 139 + 49 * pull, y = 76 - 27 * shift / 30;
      const contour = n => curve(Array.from({ length: 81 }, (_, j) => {
        const a = j * Math.PI / 40;
        return [139 + 49 * n * Math.cos(a), 76 - 27 * n * (rho * Math.cos(a) + scale * Math.sin(a))];
      }), n === 1 ? blue : quiet);
      return [line(24, 76, 255, 76, quiet, true) + line(139, 12, 139, 140, quiet, true) + contour(2) + contour(1) +
        dot(139, 76) + line(x, 10, x, 141, orange, true) + line(x, y - 27 * scale, x, y + 27 * scale, orange, false, 4) + dot(x, y, orange) +
        label(124, 15, 'z') + label(257, 96, 'm') + label(334, 40, '측정 (m, z)', blue) + label(334, 77, 'm = M 고정', orange) + label(334, 115, 'Δχ² = ' + fixed(pull ** 2)),
      '제약 후 z = ' + fixed(shift, 1) + ' ± ' + fixed(30 * scale, 1) + ' μm',
      '이변량 가우스 · z = 0 ± 30 μm, m = 3.060 ± 0.040 GeV, M = 3.0969 GeV'];
    }, 3),

  refit: example('Tracker alignment · sagitta refit',
    String.raw`s=s_0-\delta,\qquad R=\frac{L^2}{8s}+\frac{s}{2},\qquad p_{\rm T}\propto R`,
    '가운데 센서 위치 보정 δ (μm)', [-100, 0, 100, 200], paper('CMS · Silicon tracker alignment in Run 2', '2111.08757'),
    correction => {
      const sagitta = .001 - correction * 1e-6;
      const radius = s => .6 ** 2 / (8 * s) + s / 2;
      const arc = (s, color) => {
        const r = radius(s);
        return plot(t => 120 - 74000 * (Math.sqrt(r ** 2 - (.6 * t - .3) ** 2) - (r - s)), color);
      };
      return [line(32, 120, 388, 120, quiet, true) + arc(.001, quiet) + arc(sagitta, blue) +
        dot(32, 120) + dot(388, 120) + dot(210, 46, quiet) + dot(210, 120 - 74000 * sagitta) +
        line(210, 120 - 74000 * sagitta, 210, 120, orange, true) + label(210, 20, 's = ' + fixed(sagitta * 1000, 2) + ' mm', orange) +
        label(210, 144, 'L = 0.60 m'),
      '반지름 ' + fixed(radius(sagitta)) + ' m · pₜ ' + fixed(bending * radius(.001)) + ' → ' + fixed(bending * radius(sagitta)) + ' GeV/c',
      '회색 s₀ = 1 mm, 높이 확대 · |q| = e, B = 3.8 T, pₜ = 0.299792458 BR · 세 점 원 적합'];
    }, 2),

  silicon: example('Silicon strip cluster · charge centroid',
    String.raw`\hat x=\frac{\sum_{Q_i\ge T}Q_i x_i}{\sum_{Q_i\ge T}Q_i}`, 
    '채널 보존 문턱 T (ADC)', [5, 15, 35, 65], tracker('silicon strip hit reconstruction'),
    threshold => {
      const charge = [10, 60, 30];
      const kept = charge.map(q => q >= threshold ? q : 0);
      const sum = kept.reduce((a, b) => a + b);
      const x = sum ? 80 * (kept[2] - kept[0]) / sum : null;
      const strips = charge.map((q, j) => {
        const u = 90 + j * 120;
        return box(u - 38, 118 - 1.4 * q, 76, 1.4 * q, kept[j] ? blue : quiet, kept[j] ? .42 : .06) +
          label(u, 111 - 1.4 * q, q + (kept[j] ? '' : ' ×')) + label(u, 141, (j - 1) * 80);
      }).join('');
      return [strips + line(23, 118 - 1.4 * threshold, 397, 118 - 1.4 * threshold, orange, true) +
        (sum ? dot(210 + 1.5 * x, 118, orange, 5) : ''),
      sum ? '남은 신호 ' + sum + ' ADC · 전하 중심 ' + fixed(x, 1) + ' μm' : '모든 채널 억제 · 전하 중심을 정할 수 없음',
      '스트립 중심 (μm), 높이 (ADC) · 선형 응답, 단일 문턱 · ×는 제외한 채널'];
    }),

  jets: example('PbPb jet background · area subtraction',
    String.raw`p_{\rm T}^{\rm corr}=p_{\rm T}^{\rm raw}-\rho A,\qquad A\simeq\pi R^2`,
    '단위 면적당 배경 ρ (GeV)', [60, 100, 140, 180], paper('Cacciari & Salam · Pileup subtraction using jet areas', '0707.1378'),
    density => {
      const area = Math.PI * .4 ** 2;
      const background = density * area;
      const corrected = 120 - background;
      const w = 205 * corrected / 120;
      return [line(25, 128, 157, 128) + line(25, 128, 25, 12) + label(12, 20, 'φ') + label(151, 145, 'η') +
        '<circle cx="89" cy="69" r="51" fill="' + orange + '" fill-opacity="' + density / 400 + '" stroke="' + orange + '"/>' +
        dot(89, 69, blue, 6) + line(89, 69, 140, 69, ink) + label(92, 51, 'R = 0.4') +
        label(296, 33, '원시 제트 120 GeV') + box(193, 52, w, 32, blue, .5) + box(193 + w, 52, 205 - w, 32, orange, .5) +
        label(296, 112, '보정 ' + fixed(corrected, 1) + ' GeV', blue) + label(296, 136, '배경 ' + fixed(background, 1) + ' GeV', orange),
      'ρA = ' + fixed(background, 2) + ' GeV · 보정 후 pₜ = ' + fixed(corrected, 2) + ' GeV',
      'η–φ 면적 ' + fixed(area, 3) + ' · 균일한 배경과 원형 제트 근사, 소광 에너지 측정이 아님'];
    }, 1)
};
