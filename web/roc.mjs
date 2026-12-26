import { referenceImages } from './hardware-references.mjs';
import { math } from './render.mjs';

// The magnified cells are local coordinates, not absolute addresses on the chip.
export function rocInspector(control, charges) {
  const chips = Array.from({length:16}, () => '<i></i>').join('');
  const cells = charges.map((charge, i) => {
    const address = `R${1 + Math.floor(i / 2)}C${1 + i % 2}`;
    return `<button type="button" data-roc-cell="${address}" aria-pressed="${i === 2}" style="--charge:${charge * 10}%">
      ${address}<b>${charge} ke⁻</b></button>`;
  });
  const paper = 'https://arxiv.org/pdf/2012.14304';
  return `<section class="roc-inspector" id="pixel-roc" data-roc-inspector aria-labelledby="roc-title">
    <div class="hardware-lesson">
      <strong id="roc-title">픽셀 센서 뒤에 붙은 ROC는 무엇을 읽을까?</strong>
      <p>실리콘 센서는 입자가 지나간 자리에 전하를 만든다. 그 전하가 <b>어느 칸에 얼마나</b> 모였는지 읽는 전자회로가 판독 칩(Readout Chip, <b>ROC</b>)이다. CMS Phase-1 모듈을 칩이 붙은 쪽에서 보면 센서 한 장을 ROC 16개가 나눠 맡는다.</p>
    </div>
    ${referenceImages('pixel')}
    <div class="roc-zoom">
      <div>
        <strong>모듈 한 개</strong>
        <div class="roc-module" role="img" aria-label="센서 한 장 위에 판독 칩 16개가 두 줄로 붙어 있다. 이 중 한 칩을 확대한다.">${chips}</div>
        <span>2 × 8개 칩</span>
      </div>
      <div>
        <strong>ROC 한 개</strong>
        <div class="roc-chip" role="img" aria-label="칩 하나가 읽는 4,160개 픽셀 중 이웃한 네 칸을 확대한다."></div>
        <span>52 × 80개 픽셀</span>
      </div>
      <div>
        <strong>픽셀 네 칸 · 칸 선택</strong>
        <div class="roc-cells" role="group" aria-label="전하를 읽을 픽셀 선택">${cells.join('')}</div>
        <span>R은 행, C는 열</span>
      </div>
    </div>
    <div class="hardware-lesson">
      <p>아래는 선택한 행을 옆에서 자른 단면이다. 초록색 <b>n⁺ 전극</b>과 칩 사이를 잇는 작은 금속 접점이 <b>범프(bump)</b>다. 픽셀마다 범프가 하나씩 있어서 같은 칩에 연결된 이웃 픽셀도 신호가 섞이지 않고 각자의 회로로 들어간다.</p>
    </div>
    <div class="roc-readout">
      <div>
        <strong data-roc-row></strong>
        <canvas data-roc-section role="img" aria-label="센서 안의 전자와 정공의 이동 방향, 각 픽셀의 n⁺ 전극과 판독 칩을 연결하는 금속 범프"></canvas>
      </div>
      <div>
        <strong data-roc-channel></strong>
        <canvas data-roc-pulse role="img" aria-label="시간에 따른 신호와 판독 문턱 비교" aria-describedby="roc-decision"></canvas>
      </div>
    </div>
    <p class="roc-key">e⁻ 전자 · h⁺ 정공 · E 전기장 방향 · 1 ke⁻ = 전자 1,000개의 전하량</p>
    <div class="hardware-input roc-settings">
      <label>입사점 x₀ <input type="range" data-roc-position min="${control.min}" max="${control.max}" step="${control.step}" value="${control.value}"><span data-roc-distance>${control.value} µm</span></label>
      <label>판독 문턱 <input type="range" data-roc-threshold min="0.5" max="12" step="0.5" value="3"><span data-roc-cut>3 ke⁻</span></label>
      <output id="roc-decision" data-roc-decision></output>
    </div>
    <div class="hardware-lesson">
      <p>n형 실리콘에는 움직일 수 있는 전자가, p형에는 전자가 빠진 자리인 정공이 많다. 위첨자 <b>+</b>는 불순물을 많이 넣었다는 뜻이다. 양쪽에 전압을 걸면 센서 내부에 전기장이 생겨 전자는 n⁺ 쪽으로, 정공은 반대편 p⁺ 쪽으로 이동한다. 이 이동이 전극에 전류 신호를 유도한다.</p>
    </div>
    <div class="hardware-lesson">
      <p>칩은 전류를 모아 전압 펄스로 바꾸고, 그 높이가 정해 둔 기준인 <b>문턱(threshold)</b>을 넘는지 비교한다. 그래프에서는 신호와 문턱을 모두 입력 전하로 환산했다. 1 ke⁻는 전자 1,000개의 전하량이다.</p>
      <p>입사점 <b>x₀</b>는 입자가 센서 윗면에 들어온 지점까지 첫 열(C1)의 왼쪽 가장자리에서 가로로 잰 거리다. 이 예에서 입자는 비스듬히 한 열, 한 행만큼 이동한다. 입사점을 옮기면 각 칸을 지나는 길이가 달라져 전자 20,000개가 나뉘는 비율도 바뀐다.</p>
    </div>
    <details class="learn-more">
      <summary>센서에 모인 전하와 칩에 남는 신호가 다른 이유</summary>
      <div class="hardware-lesson">
        <p>실리콘에서 전자와 정공 한 쌍을 만드는 데 평균 3.6 eV가 든다. 이 예에서는 입자가 72 keV를 남기므로 평균 20,000쌍이 생긴다. 전하를 모두 수집하면 전자 20,000개에 해당하는 약 3.20 fC다. 각 픽셀의 전하량은 그 칸에서 입자가 지나간 길이에 비례한다고 가정했다.</p>
        <p>전하 감응형 전치증폭기는 입력 전하를 되먹임 축전기에 모은다. 축전기의 전기 용량을 ${math('C_f',false)}, 입력 전하를 ${math('Q',false)}라 하면 이상적인 전압 변화의 크기는 ${math(String.raw`|\Delta V| \simeq |Q|/C_f`,false)}다. 뒤의 회로가 펄스 모양을 다듬고, 비교기가 문턱을 넘은 채널을 가려낸다. ROC는 해당 픽셀의 주소와 펄스 높이를 임시로 보관했다가 선택된 충돌의 정보를 내보낸다.</p>
        <p>아래 전하 분배 실습과 이 확대도는 입사점을 공유한다. 판독 문턱은 확대도에만 적용한다. 문턱을 바꿔도 센서의 전하 분배는 그대로다. 곡선은 비교기의 원리를 보여 주는 예시이며 시간 축과 문턱값은 실제 칩의 보정값이 아니다.</p>
      </div>
    </details>
    <div class="hardware-sources roc-sources"><strong>CMS Tracker Group · Phase-1</strong>
      <a href="${paper}#page=10">그림 4 · 모듈 구조 ↗</a>
      <a href="${paper}#page=12">그림 5 · 픽셀 실물 확대 사진 ↗</a>
      <a href="${paper}#page=14">ROC 판독 회로 ↗</a>
    </div>
  </section>`;
}
