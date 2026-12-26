import { example, fixed, ink, blue, orange, quiet, label, line, dot, box, arrow, curve, plot } from './lesson-graphics.mjs';

const gaugeTheory = ['Peskin & Schroeder · An Introduction to Quantum Field Theory, ch. 15', '../references.html#section-2'];
const trace = (point, color) => curve(Array.from({ length: 81 }, (_, i) => point(i / 80)), color);

function occupations(x, first) {
  const second = 4 - first;
  return label(x, 19, '|' + first + ', ' + second + '⟩') + [first, second].map((count, i) => {
    const center = x + (i ? 31 : -31);
    const color = i ? orange : blue;
    return box(center - 24, 30, 48, 94, color, .07) + label(center, 144, i ? 'n₂' : 'n₁', color) +
      Array.from({ length: count }, (_, j) => dot(center, 109 - 21 * j, color, 8)).join('');
  }).join('');
}

export default {
  'qft-00': example('Standing Waves on a Fixed String',
    String.raw`u_n(x,t)=A\sin\frac{n\pi x}{L}\cos(2\pi f_n t),\quad f_n=\frac{nv}{2L}`,
    '정상파 모드 번호 n', [1, 2, 3, 4, 5],
    ['MIT OpenCourseWare · 8.03SC Physics III: Vibrations and Waves', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/'],
    n => {
      const span = 356 / n;
      const nodes = Array.from({ length: n + 1 }, (_, i) => dot(32 + span * i, 75, orange, 4.5)).join('');
      return [
        label(32, 17, 'u(x, 0)', blue, 'start') + label(388, 17, '● 마디', orange, 'end') +
        line(32, 75, 388, 75, quiet, true) + line(32, 28, 32, 121, ink, false, 3) + line(388, 28, 388, 121, ink, false, 3) +
        plot(x => 75 - 41 * Math.sin(n * Math.PI * x)) + nodes + line(32, 130, 32 + span, 130) +
        line(32, 125, 32, 135) + line(32 + span, 125, 32 + span, 135) + label(32 + span / 2, 147, 'λ/2'),
        '파장 λ = ' + fixed(2.4 / n) + ' m · 진동수 f = ' + 50 * n + ' Hz · 내부 마디 ' + (n - 1) + '개',
        '양 끝 고정 · L = 1.20 m · v = 120 m/s · A = 1 cm · t = 0'
      ];
    }, 2),

  'qft-01': example('Stationary Action with Fixed Endpoints',
    String.raw`\begin{aligned}q_\epsilon(t)&=vt+\epsilon\sin(\pi t/T)\\ S(\epsilon)-S(0)&=\frac{m\pi^2\epsilon^2}{4T}\end{aligned}`,
    '경로 변형 진폭 ε (m)', [-0.4, -0.2, 0, 0.2, 0.4],
    ['David Tong · Classical Dynamics, §2 The Lagrangian Formalism', 'https://www.damtp.cam.ac.uk/user/tong/dynamics.html'],
    epsilon => {
      const delta = e => (Math.PI * e) ** 2 / 4;
      const actionPoint = e => [309 + 190 * e, 119 - 200 * delta(e)];
      return [
        label(105, 18, 'q(t)  [m]') + line(25, 32, 25, 119) + line(25, 119, 185, 119) +
        label(13, 45, '1') + label(25, 141, '0') + label(185, 141, 'T') + line(25, 119, 185, 41, quiet, true) +
        trace(t => [25 + 160 * t, 119 - 78 * (t + epsilon * Math.sin(Math.PI * t))], blue) +
        dot(25, 119, orange) + dot(185, 41, orange) + label(309, 18, 'S(ε) − S(0)  [J·s]') +
        line(229, 119, 389, 119) + line(309, 32, 309, 119, quiet, true) +
        trace(t => actionPoint(.8 * t - .4), blue) + dot(...actionPoint(epsilon), orange, 5) +
        label(233, 141, '−0.4') + label(309, 141, 'ε (m)') + label(385, 141, '0.4'),
        '작용 차이 ΔS = ' + fixed(delta(epsilon), 3) + ' J·s · 기울기 dS/dε = ' + fixed(Math.PI ** 2 * epsilon / 2, 3) + ' N·s',
        '자유입자 · L = m(dq/dt)²/2 · m = 1 kg · v = 1 m/s · T = 1 s'
      ];
    }, 3),

  'qft-02': example('Quantum Harmonic Oscillator Energy Levels',
    String.raw`E_n=\hbar\omega\left(n+\tfrac12\right),\qquad X_{\rm turn}=\pm\sqrt{2n+1}`,
    '에너지 양자수 n', [0, 1, 2, 3, 4],
    ['Lancaster & Blundell · Quantum Field Theory for the Gifted Amateur', 'https://tomlancaster.webspace.durham.ac.uk/qftgabook/'],
    n => {
      const levels = Array.from({ length: 5 }, (_, j) => {
        const half = 33 * Math.sqrt(2 * j + 1);
        const y = 128 - 22 * (j + .5);
        const color = n === j ? orange : quiet;
        return line(125 - half, y, 125 + half, y, color, false, n === j ? 3 : 1.2) +
          (n === j ? dot(125 - half, y, orange) + dot(125 + half, y, orange) : '') +
          label(275, y + 5, j, color) + label(354, y + 5, j + .5, color);
      }).join('');
      return [
        line(13, 128, 237, 128) + label(237, 146, 'X') + label(125, 18, 'V/(ℏω) = X²/2', blue) +
        trace(t => [125 + 33 * (6.4 * t - 3.2), 128 - 11 * (6.4 * t - 3.2) ** 2], blue) +
        label(275, 16, 'n') + label(354, 16, 'E/(ℏω)') + levels,
        '에너지 E = ' + (n + .5) + ' ℏω · 고전적 전환점 X = ±' + fixed(Math.sqrt(2 * n + 1)),
        'X = √(mω/ℏ) q · V = mω²q²/2 · 전환점에서 V = E'
      ];
    }),

  'qft-03': example('Bosonic Occupation and Mode Transfer',
    String.raw`\left\|a_2^\dagger a_1|n_1,n_2\rangle\right\|^2=n_1(n_2+1)`,
    '모드 1의 초기 보손 수 n₁', [0, 1, 2, 3, 4],
    ['David Tong · Quantum Field Theory, §2 Free Fields', 'https://www.damtp.cam.ac.uk/user/tong/qft/qft.pdf'],
    first => {
      const normSquared = first * (5 - first);
      const output = first ? occupations(337, first - 1) : label(337, 82, '0  (영벡터)', orange);
      return [
        occupations(83, first) + label(210, 60, 'a₂† a₁') + arrow(156, 77, 108, 0, ink) + output,
        first ? '출력 = √' + normSquared + ' |' + (first - 1) + ', ' + (5 - first) + '⟩ · 노름 제곱 = ' + normSquared : '모드 1이 비어 있어 a₁이 상태를 소멸시켜요. 노름 제곱 = 0',
        '정규화된 두 모드 수 상태 · n₁ + n₂ = 4 · 원 하나 = 보손 하나'
      ];
    }, 2),

  'qcd-01': example('Independent Generators of SU(N)',
    String.raw`\dim\mathrm{SU}(N)=(N-1)+2\binom{N}{2}=N^2-1`,
    '기본 표현의 차원 N', [2, 3, 4, 5], gaugeTheory,
    n => {
      const step = 130 / n;
      const pairs = n * (n - 1) / 2;
      let matrix = '';
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const x = 16 + step * j, y = 12 + step * i;
          const last = i === j && i === n - 1;
          const color = last || i > j ? quiet : i === j ? orange : blue;
          const entry = last ? '−Σ' : i === j ? 'r' : i < j ? 'z' : 'z*';
          matrix += box(x, y, step, step, color, .1) + label(x + step / 2, y + step / 2 + 5, entry, color);
        }
      }
      return [
        matrix + label(175, 28, 'r  독립 대각 실수 ' + (n - 1) + '개', orange, 'start') +
        label(175, 60, 'z  독립 복소수 ' + pairs + '개', blue, 'start') +
        label(175, 92, 'z*  반대편 원소의 켤레', quiet, 'start') + label(175, 124, '−Σ  나머지 대각합의 음수', quiet, 'start'),
        'SU(' + n + ') 생성자 수 = ' + (n - 1) + ' + 2 × ' + pairs + ' = ' + (n * n - 1),
        '생성자 T† = T · tr T = 0 · 복소수 한 칸당 실수 두 개'
      ];
    }, 1),

  'qcd-02': example('Gauge Covariance under a Local SU(3) Rotation',
    String.raw`\begin{aligned}U&=\operatorname{diag}(e^{i\kappa x},e^{-i\kappa x},1)\\D'_x q'&=i[(k+\kappa)-\kappa]q'=U D_x q\end{aligned}`,
    '국소 위상 기울기 κ (m⁻¹)', [-3, -1, 0, 1, 3], gaugeTheory,
    kappa => {
      const rows = [['보통 미분', 2 + kappa, blue], ['게이지 항', -kappa, orange], ['공변 미분', 2, ink]];
      return [
        line(206, 10, 206, 126, quiet, true) + rows.map(([name, value, color], i) => {
          const y = 26 + 39 * i;
          return label(91, y + 5, name, color, 'end') + arrow(206, y, 28 * value, 0, color) + label(381, y + 5, value, color);
        }).join('') + line(122, 126, 346, 126) + label(122, 144, '−3') + label(206, 144, '0') + label(346, 144, '5') + label(383, 144, 'm⁻¹'),
        'iq′의 계수: (' + (2 + kappa) + ') + (' + (-kappa) + ') = 2 m⁻¹ · κ와 무관',
        'q = exp(ikx) e₁ · q′ = Uq · k = 2 m⁻¹ · Aₓ = 0 · Dₓ = ∂ₓ − igₛAₓ'
      ];
    }, 4),

  'fourier': example('Square-Wave Harmonics and Gibbs Overshoot',
    String.raw`S_M(x)=\frac4\pi\sum_{j=1}^M\frac{\sin[(2j-1)x]}{2j-1},\quad x_{\rm peak}=\frac{\pi}{2M}`,
    '더할 홀수 조화파 수 M', [1, 2, 4, 8, 16],
    ['Wolfram MathWorld · Fourier Series—Square Wave', 'https://mathworld.wolfram.com/FourierSeriesSquareWave.html'],
    m => {
      const partial = x => {
        let sum = 0;
        for (let k = 1; k < 2 * m; k += 2) sum += Math.sin(k * x) / k;
        return 4 * sum / Math.PI;
      };
      const peak = partial(Math.PI / (2 * m));
      return [
        line(32, 78, 388, 78) + line(210, 26, 210, 130, quiet, true) +
        line(32, 117, 210, 117, quiet, true) + line(210, 39, 388, 39, quiet, true) +
        label(16, 44, '1') + label(16, 122, '−1') + label(32, 145, '−π') + label(210, 145, '0') + label(388, 145, 'π') +
        plot(t => 78 - 39 * partial((2 * t - 1) * Math.PI), blue, 256) +
        dot(210 + 89 / m, 78 - 39 * peak, orange, 4.5) + label(210, 16, '첫 봉우리  x = π/' + 2 * m, orange),
        '첫 봉우리 높이 = ' + fixed(peak, 4) + ' · 점프 크기 대비 초과율 = ' + fixed(50 * (peak - 1)) + '%',
        '주기 2π · 목표값 ±1 · 점프 크기 2 · 최고 조화파 ' + (2 * m - 1) + '차'
      ];
    }, 2),

  'python-copy': example('Shallow Copy vs. Deep Copy of Nested Lists',
    { code: 'import copy\nfor clone in (copy.copy, copy.deepcopy):\n    a = [[7]]\n    b = clone(a)\n    b[0].append(8)\n    print(a, b)' },
    '복사 함수 clone', ['copy.copy', 'copy.deepcopy'],
    ['Python 표준 라이브러리 · copy', 'https://docs.python.org/ko/3/library/copy.html'],
    clone => {
      const shared = clone === 'copy.copy';
      const inner = (y, text, color) => box(254, y - 19, 125, 38, color) + label(316, y + 5, text, color);
      return [
        label(113, 17, '바깥 리스트') + label(316, 17, '안쪽 리스트') +
        ['a', 'b'].map((name, i) => {
          const y = 51 + 65 * i, color = i ? orange : blue;
          return label(26, y + 5, name, color) + box(58, y - 19, 110, 38, color) + label(113, y + 5, '[0]', color) +
            arrow(168, y, 85, shared ? 83 - y : 0, color);
        }).join('') + (shared ? inner(83, '[7, 8]', ink) : inner(51, '[7]', blue) + inner(116, '[7, 8]', orange)),
        'a = ' + (shared ? '[[7, 8]]' : '[[7]]') + ' · b = [[7, 8]]',
        'a is b → False · a[0] is b[0] → ' + (shared ? 'True' : 'False')
      ];
    })
};
