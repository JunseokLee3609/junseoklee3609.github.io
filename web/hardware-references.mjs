import { esc } from './render.mjs';

function run3(file, title) {
  const number = parseInt(file, 10);
  return [title, `https://arxiv.org/html/2309.05466v2/Figure_${file}`,
    `CMS Run 3 · Fig. ${number}`, `https://arxiv.org/html/2309.05466v2#Ch0.F${number}`];
}

function magnet(figure, title) {
  const base = 'https://mdpi-res.com/d_attachment/symmetry/symmetry-13-01052/article_deploy/html/images';
  return [title, `${base}/symmetry-13-01052-g00${figure}.png`,
    `V. Klyukhin · Fig. ${figure} (CC BY 4.0)`, `https://arxiv.org/pdf/2201.10478#page=8`];
}

const references = {
  pixel: [
    ['실물 · 배럴 센서의 픽셀 네 칸', 'https://ar5iv.labs.arxiv.org/html/2012.14304/assets/figures/sensor-picture.jpg',
      'CMS Tracker Group · Fig. 5', 'https://arxiv.org/pdf/2012.14304#page=12'],
    run3('007.png', '단면도 · 센서와 ROC 사이의 금속 범프')
  ],
  strip: [
    ['실물 · 실리콘 스트립 모듈의 종류', 'https://arxiv.org/html/2506.17195v2/Figure_004.jpg',
      'CMS TRK-20-002 · Fig. 4', 'https://arxiv.org/html/2506.17195v2#Ch0.F4'],
    ['회로도 · APV25 한 채널의 증폭과 신호 저장', 'https://arxiv.org/html/2506.17195v2/Figure_005.svg',
      'CMS TRK-20-002 · Fig. 5', 'https://arxiv.org/html/2506.17195v2#Ch0.F5']
  ],
  ecal: [
    ['배치도 · 배럴 모듈과 양쪽 엔드캡', 'https://cms-results.web.cern.ch/cms-results/public-results/publications/EGM-11-001/CMS-EGM-11-001_Figure_001.png',
      'CMS EGM-11-001 · Fig. 1', 'https://ar5iv.labs.arxiv.org/html/1306.2016#S2.F1']
  ],
  hcal: [run3('020-b.png', '실물 · 섬광 타일과 파장 변환 섬유'), run3('026-b.jpg', '실물 · SiPM을 넣은 세라믹 패키지')],
  hf: [run3('022.png', '단면도 · 강철 흡수체와 광섬유의 신호 전달 경로')],
  coil: [run3('002.jpg', '실물 · 솔레노이드의 저온 용기'), magnet(3, '단면 모형 · 중앙 휠 안의 네 겹 권선')],
  iron: [magnet(2, '3차원 모형 · 배럴의 강철 휠 다섯 개와 엔드캡 원판')],
  dt: [run3('040-a.png', '셀 단면 · 전자 이동 경로와 이동 시간이 같은 선'), run3('043-a.png', '실물 · 신호를 처리하는 TM7 보드')],
  csc: [run3('048-a.png', '분해도 · 여섯 기체층과 양극선·음극 띠의 방향')],
  rpc: [run3('056-a.png', '단면도 · 두 기체층 사이의 공통 판독 띠')],
  gem: [run3('078.png', '전자현미경 사진 · 막의 미세 구멍과 전자 증폭 원리'), run3('081-a.jpg', '실물 · 판독 띠에 연결하는 VFAT3 칩')]
};

export function referenceImages(key) {
  const items = references[key].map(([title, image, citation, source]) =>
    `<div class="component-reference">
      <a class="reference-image" href="${esc(image)}" target="_blank" rel="noreferrer" aria-label="${esc(title)} · 원본 확대">
        <img src="${esc(image)}" alt="${esc(title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
      </a>
      <strong>${esc(title)}</strong>
      <a href="${esc(source)}" target="_blank" rel="noreferrer">${esc(citation)} ↗</a>
    </div>`);
  return `<div class="component-references" role="group" aria-label="원자료 사진과 도면">${items.join('')}</div>`;
}
