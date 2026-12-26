import {
  example, paper, fixed, rad, ink, blue, quiet, orange,
  label, line, dot, box, arrow, curve, plot, bars, histogram, ruler, transverse,
} from './lesson-graphics.mjs';

const pf = paper('CMS · Particle-flow reconstruction and global event description', '1706.04965');
const muon = paper('CMS · Muon reconstruction and identification at 13 TeV', '1804.04528');
const egamma = paper('CMS · Electron and photon reconstruction and identification at 13 TeV', '2012.06888');
const met = paper('CMS · Missing transverse momentum reconstruction at 13 TeV', '1903.06078');
const percent = x => fixed(100 * x, 1) + '%';

function ellipse(x, y, rx, ry, color, angle = 0) {
  return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry +
    '" fill="none" stroke="' + color + '" stroke-width="1.6" transform="rotate(' +
    angle + ' ' + x + ' ' + y + ')"/>';
}

export default {
  'pf': example('Particle flow · shared calorimeter energy',
    String.raw`\Delta E=E_{\rm cal}-\sum_{i\in\rm linked}p_i`,
    '연결된 샤워 에너지 (GeV)', [24, 27, 33, 39], pf, energy => {
      const excess = energy - 24;
      const svg = label(67, 21, 'tracks', quiet) + label(280, 21, 'calorimeter', quiet) +
        label(46, 54, '16 GeV', blue) + label(46, 109, '8 GeV', blue) +
        arrow(82, 49, 71, 19) + arrow(82, 104, 71, -18) +
        box(160, 52, 96, 48, blue, .35) + box(256, 52, 48, 48, blue, .2) +
        label(208, 81, '16') + label(280, 81, '8') +
        (excess ? box(304, 52, 6 * excess, 48, orange, .4) : '') +
        label(232, 128, '하전 24', blue) + label(353, 128, '잔여 ' + excess, orange);
      return [svg, '잔여 ' + excess + ' GeV · 트랙과 샤워를 따로 더하면 24 GeV를 중복 계산해.',
        '한 블록 · p ≈ E, c = 1 · 잔여량만으로 중성 입자를 확정하지 않음'];
    }, 2),

  'charged': example('Charged hadron · inverse-variance weighting',
    String.raw`\widehat E=\frac{p/\sigma_p^2+E_{\rm cal}/\sigma_E^2}{1/\sigma_p^2+1/\sigma_E^2}`,
    '트랙 불확도 σₚ (GeV)', [0.5, 1.5, 3, 4], pf, sigma => {
      const weight = 9 / (9 + sigma ** 2);
      const energy = weight * 20 + (1 - weight) * 23;
      const error = sigma * Math.sqrt(weight);
      return [ruler([['track', 20, sigma], ['calorimeter', 23, 3], ['fit', energy, error, orange]], 15, 28, 'E ± σ (GeV)'),
        '트랙 가중치 ' + percent(weight) + ' → ' + fixed(energy) + ' ± ' + fixed(error) + ' GeV',
        '하전 강입자 1개 · p = 20, Ecal = 23 ± 3 GeV · 독립 가우스 오차, c = 1'];
    }, 1),

  'neutral': example('Neutral hadron · calibrated shower residual',
    String.raw`E_{\rm neutral}\simeq E_{\rm ECAL}+C_H E_{\rm HCAL}^{\rm raw}-p_{\rm charged}`,
    'HCAL 보정 계수', [0.9, 1, 1.2, 1.35], pf, factor => {
      const total = 4 + 20 * factor;
      const left = total - 16;
      const svg = label(84, 48, '신호', ink, 'end') + box(95, 25, 36, 36) +
        box(131, 25, 180 * factor, 36, quiet) + label(113, 48, '4') +
        label(131 + 90 * factor, 48, 'HCAL ' + fixed(20 * factor, 1)) +
        label(84, 109, '배정', ink, 'end') + box(95, 86, 144, 36) +
        box(239, 86, 9 * left, 36, orange, .3) + label(167, 109, '하전 16') +
        label(239 + 4.5 * left, 109, fixed(left, 1), orange) + line(239, 66, 239, 134, quiet, true);
      return [svg, '보정 합 ' + fixed(total, 1) + ' GeV 중 중성 몫 ' + fixed(left, 1) + ' GeV',
        'ECAL 4, 원시 HCAL 20, 연결 트랙 16 GeV · c = 1 · 유의한 초과를 모두 중성 강입자로 가정'];
    }, 2),

  'pf-balance': example('Track–calorimeter compatibility · signed pull',
    String.raw`S=\frac{E_{\rm cal}-p}{\sqrt{\sigma_E^2+\sigma_p^2}}`,
    '열량계 에너지 (GeV)', [12, 22, 26, 31], pf, energy => {
      const pull = (energy - 20) / Math.sqrt(10);
      const x = 210 + 42 * pull;
      const svg = box(126, 37, 168, 70, blue, .1) + line(42, 92, 378, 92) +
        [-4, -2, 0, 2, 4].map(s => line(210 + 42 * s, 87, 210 + 42 * s, 98) +
          label(210 + 42 * s, 126, s)).join('') +
        label(80, 59, '결손', quiet) + label(210, 59, '일치', blue) + label(342, 59, '초과', quiet) +
        arrow(x, 68, 0, 23, orange) + label(210, 20, 'signed pull  S');
      const decision = pull < -2 ? '트랙 연결 재검토' : pull > 2 ? '중성 후보 검토' : '한 입자로 적합';
      return [svg, 'S = ' + fixed(pull) + ' → ' + decision,
        'p = 20 ± 1 GeV, σE = 3 GeV · 독립 오차 · ±2는 실습 경계'];
    }, 2),

  'pf-block': example('PF block · connected components',
    String.raw`\Delta R_{ij}=\sqrt{(\Delta\eta)^2+(\Delta\phi)^2},\qquad i\sim j\iff\Delta R_{ij}<r_{ij}`,
    'ECAL–HCAL 거리 ΔR', [0.035, 0.055, 0.06, 0.08], pf, distance => {
      const linked = distance < .06;
      const svg = line(65, 99, 210, 34, blue, false, 3) +
        line(210, 34, 355, 99, linked ? blue : quiet, !linked, 3) + line(65, 99, 355, 99, quiet, true) +
        label(112, 46, '0.012', blue) + label(310, 46, fixed(distance, 3), linked ? blue : quiet) +
        label(210, 120, '0.050', quiet) + dot(65, 99, blue, 8) + dot(210, 34, blue, 8) +
        dot(355, 99, linked ? blue : orange, 8) + label(65, 131, 'track') +
        label(210, 17, 'ECAL') + label(355, 131, 'HCAL');
      return [svg, linked ? '블록 1개 · 트랙에서 ECAL을 거쳐 HCAL까지 연결돼.' : '블록 2개 · HCAL이 분리돼.',
        '실선 = 직접 연결 · 예시 상한 T–E 0.018, T–H 0.040, E–H 0.060 · 트랙은 각 면에 외삽'];
    }, 1),

  'pf-candidate': example('PF candidates · transverse vector sum',
    String.raw`\vec p_T=(p_{T,+}+p_{T,0}\cos\alpha,\;p_{T,0}\sin\alpha)`,
    '두 후보의 방위각 차 (°)', [30, 75, 120, 165], pf, angle => {
      const x = 10 * Math.cos(rad(angle));
      const y = 10 * Math.sin(rad(angle));
      return [transverse([['h⁺', 24, 0], ['h⁰', x, y, quiet], ['합', 24 + x, y, orange]], 2.9),
        '벡터합의 크기 ' + fixed(Math.hypot(24 + x, y)) + ' GeV/c · 크기의 합 34 GeV/c',
        '하전 24 GeV/c는 +x 방향 · 중성 10 GeV/c · 두 후보 모두 pz = 0'];
    }, 1),

  'muon': example('Muon time of flight · direction hypothesis',
    String.raw`\delta t_{\rm out,in}=(t_2-t_1)\mp\frac{L_2-L_1}{c}`,
    '바깥 챔버 시각 (ns)', [4, 14, 24], ['CMS WorkBook · Muon analysis', 'https://twiki.cern.ch/twiki/bin/view/CMSPublic/WorkBookMuonAnalysis'], time => {
      const out = time - 24, incoming = time - 4;
      const svg = box(75, 28, 38, 86) + box(307, 28, 38, 86) +
        label(94, 19, '14 ns') + label(326, 19, time + ' ns') + label(210, 145, 'ΔL = 3 m') +
        arrow(98, 60, 224, 0, blue) + arrow(322, 96, -224, 0, orange) +
        label(210, 48, 'out: ' + out + ' ns', blue) + label(210, 117, 'in: ' + incoming + ' ns', orange);
      return [svg, time === 14 ? '두 가설의 시간 잔차 크기가 같아.' : (time > 14 ? '바깥으로' : '안쪽으로') + ' 가는 가설의 시간 잔차가 0 ns야.',
        '같은 시계 · 속력 c ≈ 0.30 m/ns · 챔버 사이 경로 길이 3 m'];
    }, 2),

  'muon-match': example('Muon segment matching · multiple scattering',
    String.raw`u=\frac{x_{\rm seg}-x_{\rm pred}}{\sqrt{\sigma_0^2+\sigma_{\rm MS}^2}}`,
    '다중 산란 폭 (mm)', [0, 2, 4, 8], muon, scatter => {
      const sigma = Math.hypot(3, scatter);
      const svg = box(210 - 6 * sigma, 30, 12 * sigma, 90) +
        plot(t => 120 - 86 * Math.exp(-.5 * ((t - .5) * 60 / sigma) ** 2)) +
        line(32, 120, 388, 120) + line(281.2, 30, 281.2, 120, orange, false, 3) +
        label(210, 20, '예측 ± σ', blue) + label(330, 46, 'segment', orange) +
        label(32, 142, '−30') + label(210, 142, '0 mm') + label(388, 142, '+30');
      return [svg, '합성 폭 ' + fixed(sigma) + ' mm · 같은 12 mm 잔차의 pull = ' + fixed(12 / sigma),
        '국소 x · σ₀ = 3 mm · 산란과 독립 · 예측 곡선은 최댓값으로 정규화'];
    }, 2),

  'muon-momentum': example('Signed inverse momentum · error propagation',
    String.raw`k=\frac{q}{p_T},\qquad \frac{\sigma(p_T)}{p_T}\simeq\frac{\sigma_k}{|k|}`,
    '측정한 k (TeV⁻¹)', [-4, -2, -1, -0.5], muon, k => {
      const pt = 1000 / Math.abs(k);
      const lower = 1000 / Math.abs(k - .08), upper = 1000 / Math.abs(k + .08);
      const svg = ruler([['k − σₖ', lower], ['k', pt, 0, orange], ['k + σₖ', upper]],
        Math.floor(pt * .8), Math.ceil(pt * 1.2), 'pT (GeV/c)');
      return [svg, fixed(pt, 0) + ' GeV/c · 1차 상대오차 ' + percent(.08 / Math.abs(k)) +
        ' · 양 끝 ' + fixed(lower, 0) + '–' + fixed(upper, 0) + ' GeV/c',
        'q = −1, σₖ = 0.08 TeV⁻¹ · 그림은 k ± σₖ를 각각 역변환'];
    }, 2),

  'muon-probe': example('Tag and probe · background-subtracted efficiency',
    String.raw`\epsilon=\frac{N_p-B_p}{(N_p-B_p)+(N_f-B_f)}`,
    '실패 표본의 추정 배경 (쌍)', [8, 20, 32], muon, background => {
      const rows = [['pass', 120, 8], ['fail', 40, background]];
      const svg = rows.map(([name, n, b], i) => {
        const y = 19 + i * 53;
        return label(72, y + 22, name, ink, 'end') + box(86, y, 2.4 * (n - b), 34) +
          box(86 + 2.4 * (n - b), y, 2.4 * b, 34, orange, .4) + label(98 + 2.4 * n, y + 22, n, ink, 'start');
      }).join('') + label(138, 137, '신호 112 + ' + (40 - background), blue) +
        label(296, 137, '배경 8 + ' + background, orange);
      return [svg, '배경 차감 전 75.0% → 신호 효율 ' + percent(112 / (152 - background)),
        '같은 probe 조건 · 통과 120, 실패 40쌍 · 질량 적합 대신 추정 배경 수를 입력'];
    }, 1),

  'muon-isolation': example('Relative PF isolation · delta-beta correction',
    String.raw`I_{\rm rel}=\frac{C+\max(0,N-0.5U)}{p_T^\mu}`,
    '격리 원뿔 반경 ΔR', [0.2, 0.3, 0.4, 0.5], muon, radius => {
      const particles = [['PV', 3, .15, 20], ['중성', 5, .25, 145], ['PU', 8, .35, 250], ['PV', 4, .45, 320]];
      let charged = 0, neutral = 0, pileup = 0;
      const svg = ellipse(105, 76, 132 * radius, 132 * radius, blue) + dot(105, 76, ink, 4) +
        particles.map(([type, pt, dr, angle], i) => {
          const inside = dr < radius;
          if (inside && type === 'PV') charged += pt;
          if (inside && type === '중성') neutral += pt;
          if (inside && type === 'PU') pileup += pt;
          const color = !inside ? quiet : type === 'PU' ? orange : blue;
          return dot(105 + 132 * dr * Math.cos(rad(angle)), 76 - 132 * dr * Math.sin(rad(angle)), color, 5) +
            label(195, 30 + 30 * i, type + '  ' + pt + ' GeV/c · ΔR ' + dr, color, 'start');
        }).join('');
      const corrected = Math.max(0, neutral - .5 * pileup);
      return [svg, 'Irel = (' + charged + ' + ' + corrected + ') / 40 = ' + fixed((charged + corrected) / 40, 3),
        '중심 뮤온 40 GeV/c 제외 · C = PV 하전, N = 중성, U = PU 하전 · 회색은 원 밖'];
    }, 2),

  'electron': example('Electron supercluster · bremsstrahlung recovery',
    String.raw`E_{\rm SC}=E_{\rm seed}+\sum_{|\Delta\phi_i|<w}E_{\gamma,i}`,
    '방위각 수집 반폭 (mrad)', [12, 25, 50], egamma, width => {
      const energy = 27 + (width > 18 ? 8 : 0) + (width > 43 ? 5 : 0);
      const svg = box(210 - 3.4 * width, 12, 6.8 * width, 108, blue, .08) + line(24, 120, 396, 120) +
        [[0, 27], [18, 8], [43, 5]].map(([phi, e]) => {
          const x = 210 + phi * 3.4, color = phi < width ? blue : orange;
          return box(x - 13, 120 - 3 * e, 26, 3 * e, color, .4) + label(x, 112 - 3 * e, e, color) + label(x, 141, phi);
        }).join('') + label(87, 141, 'Δφ (mrad)', quiet);
      return [svg, 'SC 에너지 ' + energy + ' GeV · 복사 전 40 GeV의 ' + percent(energy / 40) + ' 회수',
        '씨앗 27 GeV + 복사 광자 8, 5 GeV · 고정 각도 창은 실습용'];
    }, 1),

  'electron-brem': example('Bremsstrahlung · tangent and curvature',
    String.raw`r\simeq\frac{(1-f)p_T}{0.3B},\qquad d\simeq\frac{L^2}{2r}`,
    '복사 에너지 비율 f', [0.1, 0.3, 0.45, 0.6], egamma, fraction => {
      const radius = (1 - fraction) * 40 / (0.3 * 3.8);
      const offset = 500 / radius;
      const svg = arrow(32, 34, 356, 0, orange) + label(319, 23, 'γ · 접선', orange) +
        plot(t => 34 + 2.6 * offset * t * t) + dot(32, 34, ink) +
        line(388, 34, 388, 34 + 2.6 * offset, quiet, true) +
        label(70, 21, '복사점') + label(210, 145, 'L = 1 m · 세로 확대') +
        label(370, 53 + 2.6 * offset, 'e⁻', blue);
      return [svg, '남은 pT ' + fixed(40 * (1 - fraction), 1) + ' GeV/c · 접선 이탈 ' + fixed(offset, 1) + ' mm',
        'pT = 40 GeV/c, B = 3.8 T · 공선 복사, L ≪ r · 횡단면에서 작은 휨 근사'];
    }, 1),

  'electron-gsf': example('Gaussian sum filter · mixture reweighting',
    String.raw`w'_i=\frac{w_i L_i}{\sum_j w_j L_j},\quad L_i=\exp\!\left[-\frac{(p_{\rm out}-p_i)^2}{2\sigma^2}\right]`,
    '바깥 운동량 측정 (GeV/c)', [29, 33, 35, 38], egamma, measurement => {
      const large = p => .3 * Math.exp(-.5 * ((p - 28) / 3) ** 2);
      const small = p => .7 * Math.exp(-.5 * ((p - 38) / 3) ** 2);
      const x = 32 + 356 * (measurement - 18) / 30;
      const weight = large(measurement) / (large(measurement) + small(measurement));
      const svg = line(32, 119, 388, 119) +
        plot(t => 119 - 133 * large(18 + 30 * t), orange) + plot(t => 119 - 133 * small(18 + 30 * t)) +
        line(x, 12, x, 119, ink, true) + dot(x, 119 - 133 * large(measurement), orange) +
        dot(x, 119 - 133 * small(measurement)) + label(151, 140, '28', orange) + label(269, 140, '38', blue) +
        label(87, 24, 'wᵢ Lᵢ') + label(364, 140, 'GeV/c', quiet);
      return [svg, '큰 손실 가설 30% → ' + percent(weight) + ' · 작은 손실 가설 ' + percent(1 - weight),
        '한 전자의 예측 28, 38 GeV/c · 사전 비중 3:7 · 공통 폭 3 GeV/c · 점선에서 두 높이를 정규화'];
    }, 1),

  'electron-id': example('Electron identification · energy–momentum consistency',
    String.raw`D=\left|\frac{1}{E_{\rm SC}}-\frac{1}{p_{\rm in}}\right|,\qquad H/E=\frac{E_{\rm HCAL}}{E_{\rm SC}}`,
    '슈퍼클러스터 에너지 (GeV)', [30, 36, 42, 48], egamma, energy => {
      const diff = Math.abs(1000 / energy - 1000 / 42);
      return [ruler([['1/p (안쪽)', 1000 / 42], ['1/p (바깥)', 1000 / 30, 0, quiet], ['1/E (SC)', 1000 / energy, 0, orange]],
        18, 36, 'TeV⁻¹'), 'D = ' + fixed(diff) + ' TeV⁻¹ · E/p = ' + fixed(energy / 42) + ' · H/E = ' + fixed(1.8 / energy, 3),
        'c = 1 · 안쪽 42, 바깥 30, HCAL 1.8 GeV · 복사 전 트랙과 비교'];
    }, 2),

  'photon': example('Electromagnetic shower · energy-weighted width',
    String.raw`\sigma_{\rm cell}=\sqrt{\frac{\sum_i E_i(i-\bar i)^2}{\sum_i E_i}}`,
    '양 끝 결정 각각의 에너지 (GeV)', [0, 1, 2, 4], egamma, edge => {
      const cells = [edge, 4, 24 - 2 * edge, 4, edge];
      const width = Math.sqrt((8 * edge + 8) / 32);
      return [histogram(cells, 25, [0, 4], '결정 위치 −2 … +2 · E (GeV)'),
        '합계 32 GeV · 중심에서 잰 RMS 폭 ' + fixed(width) + '칸',
        '대칭인 한 줄의 결정 · 선형 에너지 가중 · CMS의 로그 가중 폭과 구별'];
    }, 1),

  'photon-direction': example('Photon pointing · vertex-dependent pseudorapidity',
    String.raw`\eta=\operatorname{asinh}\frac{z_s-z_v}{r},\qquad p_T=\frac{E}{\cosh\eta}`,
    '선택한 꼭짓점 zᵥ (cm)', [-20, 0, 20], egamma, vertex => {
      const eta = Math.asinh((78 - vertex) / 129);
      const svg = line(30, 128, 389, 128) + line(30, 31.25, 389, 31.25, quiet, true) +
        label(75, 22, 'ECAL', quiet) + label(365, 148, 'z (cm)') +
        [-20, 0, 20].map(z => dot(170 + .75 * z, 128, z === vertex ? blue : quiet, 4)).join('') +
        arrow(170 + .75 * vertex, 128, .75 * (78 - vertex), -96.75) + dot(228.5, 31.25, orange, 6) +
        label(269, 20, '샤워 z = 78', orange) + label(170 + .75 * vertex, 148, vertex, blue) +
        line(325, 31.25, 325, 128) + label(336, 84, '129 cm', ink, 'start');
      return [svg, 'η = ' + fixed(eta, 3) + ' · pT = ' + fixed(36 / Math.cosh(eta)) + ' GeV/c',
        '광자 E = 36 GeV · 원통 반경 129 cm · 빔축 위 꼭짓점만 이동'];
    }, 1),

  'photon-shape': example('Shower shape · R9 and logarithmic eta width',
    String.raw`R_9=\frac{E_{3\times3}}{E_{\rm SC}^{\rm raw}},\quad w_i=\max\!\left(0,4.7+\ln\frac{E_i}{E_{5\times5}}\right)`,
    '바깥 4 GeV의 분산 방향', ['φ', 'η와 φ', 'η'], egamma, (_, index) => {
      let weight = 0, moment = 0, svg = '';
      for (let eta = -2; eta <= 2; eta++) {
        for (let phi = -2; phi <= 2; phi++) {
          const d = Math.abs(eta) + Math.abs(phi);
          const e = d === 0 ? 22 : d === 1 ? 2 : Math.abs(eta) === 2 && !phi ? index : Math.abs(phi) === 2 && !eta ? 2 - index : 0;
          const w = e ? Math.max(0, 4.7 + Math.log(e / 34)) : 0;
          weight += w;
          moment += w * (.0174 * eta) ** 2;
          const x = 94 + 25 * eta, y = 77 - 25 * phi;
          const color = Math.max(Math.abs(eta), Math.abs(phi)) < 2 ? blue : orange;
          svg += box(x - 12, y - 12, 24, 24, color, e ? .32 : .02) + (e ? label(x, y + 5, e) : '');
        }
      }
      const width = Math.sqrt(moment / weight);
      svg += label(173, 82, 'η') + label(94, 12, 'φ') + label(288, 51, '3×3 : 30 GeV', blue) +
        label(288, 81, 'raw SC : 34 GeV') + label(288, 111, 'σηη = ' + fixed(width, 4), orange);
      return [svg, 'R9 = ' + fixed(30 / 34, 3) + ' 고정 · η 방향 폭 ' + fixed(width, 4),
        '배럴 Δη = 0.0174/칸 · SC = 그림의 25개 결정 · 대칭 중심, 빈 결정의 가중치 0'];
    }),

  'photon-id': example('Photon isolation · effective area subtraction',
    String.raw`I_{\rm corr}=I_c+\max(0,I_n-\rho A_{\rm eff})`,
    '배경 밀도 ρ (GeV/면적)', [0, 10, 20, 35], egamma, rho => {
      const subtraction = rho * .12;
      const remaining = Math.max(0, 3.6 - subtraction);
      return [bars([['PV 하전', 1.2], ['중성 + γ', 3.6], ['ρ Aeff', subtraction, quiet], ['남은 중성', remaining, orange]], 4.5, 2),
        '보정 격리합 ' + fixed(1.2 + remaining) + ' GeV · H/E = 1.5/40 = 0.0375로 일정해.',
        'ΔR < 0.30 · 후보 자신 제외 · 중성 성분을 합친 예시 Aeff = 0.12 · c = 1'];
    }, 1),

  'jet': example('Integrated jet shape · radial momentum fraction',
    String.raw`\Psi(r)=\frac{\sum_{\Delta R_i<r}p_{T,i}}{\sum_{\Delta R_i<R}p_{T,i}}`,
    '제트 축에서 잰 반경 r', [0.1, 0.2, 0.3, 0.4], paper('CMS · Jet shapes at 7 TeV', '1204.3170'), radius => {
      const shells = [[.06, 48], [.16, 24], [.25, 18], [.36, 10]];
      let sum = 0;
      const svg = ellipse(103, 77, 66, 66, quiet) + ellipse(103, 77, 165 * radius, 165 * radius, blue) +
        dot(103, 77, ink, 2) + shells.map(([r, pt], i) => {
          if (r < radius) sum += pt;
          const dx = 165 * r * Math.cos(i * 1.15), dy = 165 * r * Math.sin(i * 1.15);
          const color = r < radius ? blue : quiet;
          return dot(103 + dx, 77 + dy, color, Math.sqrt(pt)) + dot(103 - dx, 77 - dy, color, Math.sqrt(pt)) +
            label(200, 32 + i * 30, 'ΔR ' + fixed(r) + ' : ' + pt + ' GeV/c', color, 'start');
        }).join('');
      return [svg, 'Ψ(' + radius + ') = ' + sum + '/100 · 바깥 고리에 ' + (100 - sum) + ' GeV/c',
        '이미 찾은 제트 1개 · R = 0.4 · 대칭인 두 점의 pT 크기 합을 각 줄에 표시'];
    }, 1),

  'jet-antikt': example('Anti-kt · pair versus beam distance',
    String.raw`d_{ij}=\min(p_{Ti}^{-2},p_{Tj}^{-2})\frac{\Delta R_{ij}^2}{R^2},\quad d_{iB}=p_{Ti}^{-2}`,
    '두 번째 입자의 φ (rad)', [-3.1, -2.95, -2.7, -2.5], paper('Cacciari, Salam & Soyez · Eq. (1)', '0802.1189'), phi => {
      const dr = Math.abs(Math.atan2(Math.sin(phi - 3.05), Math.cos(phi - 3.05)));
      const pair = 400 * (dr / .4) ** 2;
      return [bars([['d₁₂', pair, pair < 400 ? orange : blue], ['d₁B', 400, pair < 400 ? blue : orange], ['d₂B', 2500]], 2500, 1),
        '경계를 감은 ΔR = ' + fixed(dr, 3) + ' → ' + (pair < 400 ? '두 입자 병합' : '입자 1을 제트로 확정'),
        '거리 단위 10⁻⁶ GeV⁻² · pT = 50, 20 GeV · φ₁ = 3.05 rad, Δy = 0, R = 0.4'];
    }, 1),

  'jet-background': example('Photon–jet imbalance · median background density',
    String.raw`\rho=\operatorname{median}_j(p_{T,j}/A_j),\qquad x_{J\gamma}=\frac{p_T^{\rm raw}-\rho A}{p_T^\gamma}`,
    '다섯째 영역의 밀도 (GeV/면적)', [50, 90, 140, 250], paper('CMS · Photon–jet correlations in PbPb and pp', '1711.09738'), patch => {
      const densities = [72, 80, 94, 110, patch].sort((a, b) => a - b);
      const rho = densities[2];
      const subtracted = 112 - rho * Math.PI * .4 ** 2;
      return [histogram(densities, 250, [2], '정렬한 영역 밀도 · 주황 = 중앙값 ρ'),
        'ρ = ' + rho + ' → 차감 뒤 ' + fixed(subtracted) + ' GeV · xJγ = ' + fixed(subtracted / 75, 3),
        '원시 제트 112, 광자 75 GeV · A ≈ π(0.4)² · 면적 차감 모형(arXiv:0707.1378), CMS 분석 절차와 구별'];
    }, 2),

  'jet-mass': example('Two-prong jet · invariant mass',
    String.raw`m_J^2=2p_{T,1}p_{T,2}\left(\cosh\Delta\eta-\cos\Delta\phi\right)`,
    '두 갈래의 Δφ (rad)', [0.05, 0.15, 0.25, 0.36], paper('CMS · Jet mass in dijet and W/Z + jet events', '1303.4811'), angle => {
      const mass = Math.sqrt(2 * 46 * 14 * (1 - Math.cos(angle)));
      const axis = Math.atan2(14 * Math.sin(angle), 46 + 14 * Math.cos(angle));
      const svg = line(40, 119, 363, 119, blue, false, 3) +
        line(40, 119, 40 + 323 * Math.cos(angle), 119 - 323 * Math.sin(angle), orange, false, 3) +
        line(40, 119, 363, 119 - 323 * Math.tan(axis), quiet, true) + dot(40, 119, ink) +
        label(359, 142, '46 GeV', blue) + label(379, 121 - 323 * Math.sin(angle), '14', orange) +
        label(112, 29, '점선 = 제트 축', quiet);
      return [svg, 'mJ = ' + fixed(mass) + ' GeV · pT,J = ' + fixed(Math.sqrt(60 ** 2 - mass ** 2)) + ' GeV',
        '질량 없는 두 입자 · η₁ = η₂ = 0, c = 1 · 같은 제트 안에서 방향만 표시'];
    }, 1),

  'jet-response': example('Jet energy response · scale and spread',
    String.raw`R_i=C\frac{p_{T,i}^{\rm reco}}{p_{T,i}^{\rm gen}},\qquad \sigma_R^2=\left\langle(R_i-\bar R)^2\right\rangle`,
    '공통 보정 배율 C', [1, 1.1, 1.25, 1.4], paper('CMS · Jet energy scale and resolution at 8 TeV', '1607.03663'), factor => {
      const mean = .8 * factor, spread = .08 * factor * Math.sqrt(2 / 3);
      const svg = ruler([['원시 평균', .8, .08 * Math.sqrt(2 / 3), quiet], ['보정 평균', mean, spread],
        ['목표', 1, 0, orange]], .6, 1.3, '평균 응답 ± RMS 폭');
      return [svg, '평균 ' + fixed(mean, 3) + ' · 폭 ' + fixed(spread, 3) + ' · 상대 폭 ' + percent(spread / mean) + ' 유지',
        '생성 제트 100 GeV에 대응한 재구성 72, 80, 88 GeV · 같은 가중치의 모의 표본'];
    }, 2),

  'met': example('Missing transverse momentum · vector closure',
    String.raw`\vec p_T^{\,\rm miss}=-\sum_{i\in\rm visible}\vec p_{T,i}`,
    '반동 입자 방위각 (°)', [60, 100, 140, 180], met, angle => {
      const x = 22 * Math.cos(rad(angle)), y = angle === 180 ? 0 : 22 * Math.sin(rad(angle));
      return [transverse([['A', 32, 0], ['B', x, y, quiet], ['miss', -32 - x, -y, orange]], 2.15),
        'MET = ' + fixed(Math.hypot(32 + x, y)) + ' GeV/c · 보이는 두 입자의 스칼라 합은 54 GeV/c야.',
        'A는 +x 방향 32 GeV/c · B는 22 GeV/c · 측정한 후보만 한 번씩 합산'];
    }, 2),

  'met-balance': example('Momentum ledger · missing or duplicated muon',
    String.raw`\vec m(n)=-\left(\vec p_{T,A}+\vec p_{T,B}+n\vec p_{T,\mu}\right)`,
    '장부에 넣은 뮤온 횟수', [0, 1, 2], met, n => {
      const x = 28 - 16 * n, y = 24 - 8 * n;
      const svg = arrow(57, 124, 190, 0) + arrow(247, 124, -57, -114, quiet) +
        Array.from({length: n}, (_, i) => arrow(190 - 76 * i, 10 + 38 * i, -76, 38, blue)).join('') +
        arrow(57 + 4.75 * x, 124 - 4.75 * y, -4.75 * x, 4.75 * y, orange) +
        label(148, 145, 'A') + label(240, 64, 'B', quiet) + label(334, 38, 'μ × ' + n, blue) +
        label(334, 78, 'miss', orange) + label(334, 105, '(' + (-x) + ', ' + (-y) + ')', orange);
      return [svg, 'MET = ' + fixed(Math.hypot(x, y)) + ' GeV/c · ' + ['뮤온 누락', '정상 합산', '뮤온 중복'][n],
        '끝에서 이어 그린 벡터 · A (40, 0), B (−12, 24), μ (−16, −8) GeV/c'];
    }, 1),

  'met-correction': example('Type-1 correction · jet recoil propagation',
    String.raw`\vec m_{\rm corr}=\vec m_{\rm raw}-(C-1)\vec p_{T,\rm jet}^{\rm raw}`,
    '제트 보정 배율 C', [0.8, 1, 1.25, 1.5], met, factor => {
      const dx = 36 * (factor - 1), dy = 12 * (factor - 1);
      const x = 8 - dx, y = -12 - dy;
      return [transverse([['raw', 8, -12, quiet], ['ΔJ', dx, dy], ['corr', x, y, orange]], 3.3),
        'MET ' + fixed(Math.hypot(8, 12)) + ' → ' + fixed(Math.hypot(x, y)) + ' GeV/c',
        '선택한 원시 제트 (36, 12) GeV/c · 원시 합에 이미 포함돼 변화량만 빼기'];
    }, 2),

  'met-significance': example('MET significance · rotated covariance ellipse',
    String.raw`S=\vec m^{\,T}V^{-1}\vec m=\frac{m_{\parallel}^2}{\sigma_{\parallel}^2}+\frac{m_{\perp}^2}{\sigma_{\perp}^2}`,
    '오차 타원의 긴 축 방향 (°)', [0, 30, 60, 90], met, angle => {
      const s = (1.5 * Math.cos(rad(angle))) ** 2 + (3 * Math.sin(rad(angle))) ** 2;
      const svg = line(23, 77, 214, 77, quiet, true) + line(117, 6, 117, 148, quiet, true) +
        ellipse(117, 77, 33, 16.5, blue, -angle) + ellipse(117, 77, 66, 33, quiet, -angle) +
        arrow(117, 77, 49.5, 0, orange) + label(298, 39, '안쪽 S = 1', blue) +
        label(298, 78, '바깥 S = 4', quiet) + label(298, 117, 'm = (18, 0) GeV', orange);
      return [svg, 'S = ' + fixed(s) + ' · 영가설에서 이 이상일 확률 ' + percent(Math.exp(-s / 2)),
        '주축 폭 12, 6 GeV · 실제 MET = 0, 2차원 가우스 오차와 알려진 공분산 가정'];
    }, 1),

  'btag': example('B tagging · efficiency versus sample purity',
    String.raw`P(b\mid\mathrm{tag})=\frac{f_b\epsilon_b}{f_b\epsilon_b+f_c\epsilon_c+f_{\rm light}\epsilon_{\rm light}}`,
    '태그 전 b 제트 비율 (%)', [1, 5, 20, 50], paper('CMS · Heavy-flavour jet identification at 13 TeV', '1712.07158'), fraction => {
      const b = 70 * fraction, charm = 150, light = 90 - fraction;
      const total = b + charm + light;
      const svg = label(210, 24, '태그 통과 ' + total + '개') +
        box(30, 41, 360 * b / total, 40, blue, .45) +
        box(30 + 360 * b / total, 41, 360 * charm / total, 40, orange, .45) +
        box(390 - 360 * light / total, 41, 360 * light / total, 40, quiet, .4) +
        label(78, 116, 'b : ' + b, blue) + label(207, 116, 'c : ' + charm, orange) +
        label(334, 116, 'light : ' + light, quiet);
      return [svg, 'b 효율은 70% · 통과 표본의 b 순도는 ' + percent(b / total),
        '제트 10,000개 · c 비율 10%, 나머지는 light와 b · 예시 오태그율 c 15%, light 1%'];
    }),

  'tau': example('Hadronic tau decay · visible pion-pair mass',
    String.raw`m_{\rm vis}^2=m_1^2+m_2^2+2(E_1E_2-p_1p_2\cos\Delta\phi)`,
    '하전 파이온과 스트립 사이 Δφ (mrad)', [20, 50, 80, 110], paper('CMS · Hadronic tau reconstruction at 13 TeV', '1809.02816'), angle => {
      const phi = angle / 1000;
      const energy = Math.hypot(18, .140) + Math.hypot(9, .135);
      const pt = Math.hypot(18 + 9 * Math.cos(phi), 9 * Math.sin(phi));
      const mass = Math.sqrt(energy ** 2 - pt ** 2);
      const x = 72 + angle * 2.35;
      const svg = line(36, 113, 388, 113) + label(210, 144, 'Δφ (mrad)') +
        dot(72, 76, blue, 7) + label(72, 54, 'π⁻', blue) + line(72, 85, 72, 116, quiet, true) +
        label(72, 132, '0') + box(x - 31, 59, 62, 34, orange) +
        dot(x - 13, 76, orange) + dot(x + 13, 76, orange) + label(x, 39, 'γγ strip', orange) +
        line(x, 94, x, 116, quiet, true) + label(x, 132, angle) + label(210, 16, 'τ⁻ → π⁻ π⁰ ντ');
      return [svg, '가시 질량 ' + fixed(mass, 3) + ' GeV · pT,vis = ' + fixed(pt, 3) + ' GeV · ντ 제외',
        'η = 0, c = 1 · π⁻와 π⁰로 본 스트립의 (pT, m) = (18, 0.140), (9, 0.135) GeV'];
    }, 1),
};
