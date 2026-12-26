export default {
  'qft-00': {
    origin: String.raw`길이 $L=1.20\,\mathrm{m}$인 팽팽한 줄의 왼쪽 끝에서 오른쪽으로 잰 거리를 $x$, 시각 $t$에 줄이 평형선에서 위로 벗어난 양을 $u$라 하자. 양끝을 고정하고 줄을 작게 흔들 때, 줄의 각 부분이 같은 진동수로 움직이면서 가만히 있는 점인 마디의 위치가 바뀌지 않는 진동 모양을 정상파 모드라 한다.`,
    derivation: String.raw`속력 $v=120\,\mathrm{m/s}$로 서로 반대 방향으로 가는 두 파동 $\tfrac A2\sin[k(x-vt)]$와 $\tfrac A2\sin[k(x+vt)]$를 더하면 $A\sin(kx)\cos(kvt)$가 된다. 여기서 $A=1\,\mathrm{cm}$는 최대 변위이고, 파수 $k$는 1 m당 위상 변화로 오른쪽 끝의 변위도 늘 0이려면 $kL=n\pi$여야 한다. 양의 정수 $n$은 줄에 들어가는 반파장 수이므로 파장은 $\lambda=2L/n$, 한 주기에 위상이 $2\pi$만큼 변하므로 진동수는 $f_n=kv/(2\pi)=nv/(2L)$이다.`,
    comparison: String.raw`줄과 최대 변위를 그대로 두고 $n=1$에서 $2$로 바꾸면 파장은 2.40 m에서 1.20 m로 줄고 진동수는 50 Hz에서 100 Hz로 오른다. 반파장 두 개가 만나는 곳에 내부 마디가 하나 생겨, 처음에는 $t=0$에 1 cm 올라가 있던 줄의 한가운데가 이제는 한 주기 내내 움직이지 않는다.`,
    reference: 'MIT OpenCourseWare · 8.03SC Physics III: Vibrations and Waves — 줄의 정상파와 고정단 경계 조건'
  },
  'qft-01': {
    origin: String.raw`질량 $m=1\,\mathrm{kg}$인 입자가 원점에서 출발해 $T=1\,\mathrm{s}$ 뒤에 1 m 지점에 도착한다면 평균 속도는 $v=1\,\mathrm{m/s}$이다. 힘이 작용하지 않는 자유입자의 실제 운동을 찾기 위해, 중간 시각에 등속 경로보다 $\epsilon$만큼 앞서거나 뒤처지는 후보 경로마다 운동 에너지를 시간에 따라 적분한 작용(action) $S$를 비교한다.`,
    derivation: String.raw`시각 $t$의 위치 $q_\epsilon(t)$를 미분하면 평균 속도에서 벗어난 양은 $\delta v=\dot q_\epsilon-v=(\pi\epsilon/T)\cos(\pi t/T)$이다. 출발점과 도착점이 같게 정해져 있어 $\int_0^T\delta v\,dt=0$이므로, $m(v+\delta v)^2/2$를 적분할 때 등속 경로보다 더 드는 작용은 $\tfrac m2\int_0^T(\delta v)^2dt$뿐이다. 이 구간에서 코사인 제곱의 평균은 $1/2$이므로 $\Delta S=m\pi^2\epsilon^2/(4T)$이고, 기울기 $dS/d\epsilon=m\pi^2\epsilon/(2T)$는 등속 경로에서 0이다.`,
    comparison: String.raw`도착 시각과 위치를 고정하고 $\epsilon$을 0.2 m에서 0.4 m로 늘리면 기울기는 0.987 N·s에서 1.974 N·s로 두 배가 되고, 속도 차이를 제곱해 누적한 작용 차이는 반올림 전 기준으로 네 배가 된다(0.099 J·s → 0.395 J·s). 두 번째 경로에서는 도착 순간의 속도 $v-\pi\epsilon/T$가 음수라서 입자가 도착점을 한 번 지나쳤다가 돌아온다.`,
    reference: 'David Tong · Classical Dynamics, §2 The Lagrangian Formalism — 끝점을 고정한 작용의 변분'
  },
  'qft-02': {
    origin: String.raw`용수철에 매달린 질량 $m$의 물체를 평형점에서 $q$만큼 옮기면 변위에 비례하는 힘이 물체를 되당기는데, 이런 계를 조화 진동자(harmonic oscillator)라 한다. 각진동수 $\omega$는 초당 위상 변화량이고, 양자역학에서는 플랑크 상수를 $2\pi$로 나눈 $\hbar$를 써서 에너지를 $\hbar\omega$ 단위로, 위치를 $\sqrt{\hbar/(m\omega)}$ 단위로 잰 값이 각각 $E/(\hbar\omega)$와 $X$이다.`,
    derivation: String.raw`이 단위에서 운동 에너지와 위치 에너지의 합을 나타내는 연산자는 $\tfrac12(-d^2/dX^2+X^2)$이고, 가장 낮은 상태의 파동함수 $\psi\propto e^{-X^2/2}$를 두 번 미분하면 $\psi''=(X^2-1)\psi$가 된다. 따라서 두 $X^2$ 항이 상쇄되어 최저 에너지는 $\hbar\omega/2$이고, 여기서 에너지 한 묶음 $\hbar\omega$를 $n$개 더한 상태의 에너지는 $(n+1/2)\hbar\omega$이다. 같은 에너지의 고전 입자가 방향을 바꿀 때는 속도가 0이므로 위치 에너지만 남아 $X^2/2=n+1/2$, 즉 $X=\pm\sqrt{2n+1}$이다.`,
    comparison: String.raw`질량과 용수철을 그대로 두고 $n=0$에서 $4$로 바꾸면 에너지는 $0.5\hbar\omega$에서 $4.5\hbar\omega$로 아홉 배가 되지만 전환점은 $X=\pm1.00$에서 $\pm3.00$으로 옮겨 간다. 위치 에너지가 거리의 제곱에 비례해 두 점 사이의 폭은 세 배만 된다. 이 폭은 고전 운동의 범위이고, 바닥상태의 $e^{-X^2/2}$는 그 밖에서도 0이 아니다.`,
    reference: 'Lancaster & Blundell · Quantum Field Theory for the Gifted Amateur — 양자 조화 진동자의 에너지 준위'
  },
  'qft-03': {
    origin: String.raw`거울 사이에 갇힌 빛에 서로 다른 두 진동 모양인 모드(mode)가 있고, 그 안에 광자 네 개가 있다고 하자. 광자는 여럿이 한 모드에 함께 들어갈 수 있는 보손(boson)이므로, 광자마다 번호를 붙이는 대신 두 모드에 든 개수인 점유수 $n_1,n_2$로 상태 $|n_1,n_2\rangle$를 적는다.`,
    derivation: String.raw`길이를 1로 맞춘 한 모드의 상태 $|n\rangle$에서 하나를 없애는 연산 $a$의 결과는 길이 제곱이 $\langle n|a^\dagger a|n\rangle=n$이므로 계수가 $\sqrt n$이다. 하나를 만드는 연산 $a^\dagger$의 계수는 거꾸로 $n+1$개에서 하나를 없앨 때와 크기가 같아 $\sqrt{n+1}$이다. 따라서 오른쪽의 $a_1$부터 작용시켜 첫 모드에서 하나를 빼고 $a_2^\dagger$로 둘째에 보태면 두 계수가 곱해져 출력의 길이 제곱은 단위 없는 수 $n_1(n_2+1)$이 된다.`,
    comparison: String.raw`총 네 개를 유지하며 입력을 $|4,0\rangle$에서 $|3,1\rangle$로 바꾸면 출력은 $\sqrt4\,|3,1\rangle$에서 $\sqrt6\,|2,2\rangle$로 바뀐다. 꺼낼 쪽의 인자는 4에서 3으로 줄지만 받을 쪽의 인자가 1에서 2로 커져 길이 제곱은 4에서 6으로 늘어난다. 같은 모드에 이미 광자가 있을 때 그 모드로 하나 더 들어가는 효과가 커진다는 뜻이다.`,
    reference: 'David Tong · Quantum Field Theory, §2 Free Fields — 보손의 수 상태와 생성·소멸 연산자'
  },
  'qcd-01': {
    origin: String.raw`쿼크의 색은 세 가지 기본 색 상태가 각각 어떤 진폭으로 섞였는지를 복소수 세 개로 나타내는 내부 자유도다. 이를 $N$개 성분으로 일반화할 때 벡터의 길이를 보존하고 행렬식이 1인 변환들의 모임을 특수 유니터리 군(special unitary group) $\mathrm{SU}(N)$이라 하며, 항등변환에서 출발하는 작은 변화의 방향을 생성자라고 한다.`,
    derivation: String.raw`작은 실수 $\epsilon$에 대해 변환을 일차까지 $U=I+i\epsilon T$로 쓰면, 길이 보존 조건 $U^\dagger U=I$에서 $T=T^\dagger$가 되어 대각은 실수이고 대각 양쪽의 짝은 서로 복소켤레다. 행렬식을 전개할 때 대각 밖의 칸을 쓰려면 적어도 두 칸을 써야 하므로 일차항은 대각에서만 나오는 $i\epsilon\sum_j T_{jj}$이고, 행렬식이 1이려면 이 합이 0이어야 한다. 마지막 대각을 뺀 실수 $N-1$개와 서로 다른 두 색을 고르는 $N(N-1)/2$쌍마다 실수부와 허수부 두 개를 세면 독립적인 방향은 모두 $N^2-1$개다.`,
    comparison: String.raw`길이와 행렬식을 보존하는 조건은 그대로 두고 $N=2$에서 $3$으로 바꾸면 생성자 수는 $1+2\times1=3$개에서 $2+2\times3=8$개로 늘어난다. 새 색 하나가 기존 두 색과 각각 섞일 수 있어 네 방향이 더 생기고, 다른 색에 대한 상대적인 위상을 조절하는 대각 방향도 하나 더 생긴다.`,
    reference: 'Peskin & Schroeder · An Introduction to Quantum Field Theory, ch. 15 — SU(N)의 생성자와 비가환 게이지 대칭'
  },
  'qcd-02': {
    origin: String.raw`위치 $x$를 미터로 재고, 세 색 중 첫 방향 $e_1$만 가진 쿼크장 $q=e^{ikx}e_1$의 위상이 1 m마다 2 라디안씩 증가한다고 하자. 각 위치에서 색을 표시하는 기준을 따로 고르는 국소 게이지 변환에서, 그 기준의 변화까지 고려해 이웃한 두 점의 장을 비교하는 연산이 공변 미분(covariant derivative)이다.`,
    derivation: String.raw`변환 $U$는 첫째와 둘째 색의 위상을 각각 $\kappa x$와 $-\kappa x$만큼 바꿔 행렬식을 1로 유지하므로, 첫째 색만 있는 $q'=Uq$는 보통 미분을 하면 $\partial_x q'=i(k+\kappa)q'$가 된다. 처음에 게이지장 $A_x$가 0이었다면 거리 $\Delta x$를 건너며 새 기준 때문에 생긴 위상 $\kappa\Delta x$만큼 되돌려 비교해야 하므로, 강한 상호작용의 결합 상수 $g_s$와 변환된 장 $A'_x$가 주는 보정은 $-ig_s A'_x q'=-i\kappa q'$이다. 두 항을 더한 $D'_x q'=ikq'=U D_x q$에서 $iq'$의 계수는 원래 파수 $k=2\,\mathrm{m}^{-1}$이다.`,
    comparison: String.raw`원래 파동을 그대로 두고 $\kappa$를 0에서 $-3\,\mathrm{m}^{-1}$로 바꾸면 보통 미분의 계수는 2에서 −1로, 보정 계수는 0에서 3으로 바뀐다. 겉으로는 위상이 반대로 감기지만 합은 두 경우 모두 $2\,\mathrm{m}^{-1}$이다. 공변이라는 말은 미분 결과도 장과 함께 $U$만큼 회전한다는 뜻이며, 그 결과의 각 성분이 그대로라는 뜻은 아니다.`,
    reference: 'Peskin & Schroeder · An Introduction to Quantum Field Theory, ch. 15 — 국소 게이지 변환과 공변 미분'
  },
  'fourier': {
    origin: String.raw`한 주기를 위상 $2\pi$ 라디안으로 표시하고, 위상 $x$가 $-\pi$에서 0까지일 때 −1, 0에서 $\pi$까지일 때 +1을 내는 스위치 신호를 반복한다. 이 사각파를 한 주기 동안 정수 번 진동하는 파동인 조화파(harmonic) 몇 개로 합성하면 스위치가 켜진 직후 목표 높이 1을 넘는 봉우리가 생긴다.`,
    derivation: String.raw`서로 다른 차수의 사인파는 곱해서 한 주기 적분하면 0이므로, 홀대칭인 신호에서 $k$차 사인파만 골라낸 계수는 $b_k=(2/\pi)\int_0^\pi\sin(kx)\,dx=2[1-(-1)^k]/(\pi k)$여서 홀수 차수만 남는다. 홀수 항 $M$개를 더한 $S_M$을 미분하면 각 항의 $1/k$가 사라지고, $2\sin x\cos(kx)=\sin[(k+1)x]-\sin[(k-1)x]$를 쓰면 이웃한 항이 지워져 $S'_M=2\sin(2Mx)/(\pi\sin x)$가 된다. 원점 오른쪽에서 분자가 처음 양수에서 음수로 바뀌는 $x=\pi/(2M)$이 첫 봉우리의 위치다.`,
    comparison: String.raw`주기와 점프 크기 2를 고정하고 $M=2$에서 $4$로 늘리면 첫 봉우리는 $\pi/4$에서 $\pi/8$로 가까워지지만 높이는 1.2004에서 1.1842로, 점프 대비 초과율은 10.02%에서 9.21%로만 줄어든다. 원점에서는 모든 항의 기울기가 $4/\pi$씩 더해져 전체 기울기가 두 배가 되므로, 높이가 비슷한 봉우리에 훨씬 짧은 구간 안에 도달한다.`,
    reference: 'Wolfram MathWorld · Fourier Series—Square Wave — 사각파의 홀수 조화파 전개'
  },
  'python-copy': {
    origin: '센서 한 대의 첫 측정값 7을 a = [[7]]에 저장하고, 사본 b에서만 다음 측정값 8을 추가해 보자. 바깥 리스트의 첫 칸 a[0]에는 측정값 목록 [7]을 찾아가는 참조(reference)가 들어 있어, 서로 다른 두 리스트의 첫 칸이 같은 목록을 가리킬 수도 있다.',
    derivation: '반복문은 매번 a를 새로 만든 뒤 clone에 지정한 복사 함수로 b를 만들므로, 두 실험의 출발값은 같다. 얕은 복사인 copy.copy는 바깥 리스트만 새로 만들고 첫 칸의 참조를 복사하지만, 깊은 복사인 copy.deepcopy는 여기서 안쪽 리스트도 새로 만든다. b[0].append(8)은 먼저 첫 칸의 참조를 따라간 뒤, 도착한 리스트 자체의 끝에 8을 붙인다.',
    comparison: 'copy.copy에서 copy.deepcopy로 바꾸면 a[0] is b[0]이 True에서 False로 바뀌어 a의 출력은 [[7, 8]]에서 [[7]]로 달라진다. b는 두 경우 모두 [[7, 8]]이고 바깥 객체가 같은지 묻는 a is b는 늘 False다. 만약 b[0] = [7, 8]처럼 첫 칸의 참조를 교체한다면 바깥 리스트만 따로 있어도 원본을 보존할 수 있다.',
    reference: 'Python 표준 라이브러리 · copy — 얕은 복사와 깊은 복사, 복합 객체의 참조'
  }
};
