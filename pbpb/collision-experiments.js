"use strict";

function detectorLayer(short, name, color, geometry, marker, principle, purpose) {
  return { short, name, color, geometry, marker, principle, purpose };
}

const lhcbOrigin = 94;
const lhcbUnitsPerMeter = 26;
const lhcbZ = meters => lhcbOrigin + meters * lhcbUnitsPerMeter;
const aliceForwardOrigin = 409;
const aliceForwardUnitsPerMeter = 11;
const aliceForwardZ = meters => aliceForwardOrigin + meters * aliceForwardUnitsPerMeter;
const cmsTrackerZoomUnitsPerMeter = 59;
const cmsTrackerZoomCenter = [476, 120];

const collisionExperiments = {
  cms: {
    name: "CMS", ip: 5, phase: 0, origin: 320, standardObjects: true,
    overview: tr("힉스 보손의 성질을 정밀하게 재고 새로운 입자의 흔적을 찾는 범용 실험입니다. 큰 초전도 솔레노이드가 트래커와 열량계를 둘러싸고, 바깥층은 뮤온을 검출합니다."),
    purpose: tr("힉스 보손과 표준모형의 예측을 정밀하게 검증하고, 암흑물질 후보처럼 아직 알려지지 않은 입자가 남길 신호를 찾습니다."),
    structure: tr("중앙에서는 픽셀·스트립 트래커 → EB(전자기 열량계) → HB(강입자 열량계) → 솔레노이드가 이어집니다. 코일 밖에서는 HO가 강입자 샤워의 누출을 측정하고, 뮤온 검출기 4개 층은 철 귀환 요크 사이와 바깥에 놓입니다."),
    source: "https://cms.cern/about/detector/",
    design: "https://cds.cern.ch/record/357153/files/HCAL_TDR1997.pdf#page=160",
    geometrySource: "https://cds.cern.ch/record/687318/files/note00_060.pdf#page=7",
    longitudinalScale: 15,
    crossSection: {
      center: [218, 124], scale: 13.4,
      // Only the callouts live here. Both sections and the inset use the shared detector.
      get parts() {
        const { barrel, calo, coil, steel, mb, sector } = cmsGeometry;
        return [
          { radius: barrel[3][0], marker: [434, 155] },
          { radius: barrel.at(-1)[0], marker: [538, 79] },
          { radius: calo.EB[0][1], angle: -1.05 },
          { radius: calo.HB[0][1], angle: -.25 },
          { radius: coil[0], angle: .55 },
          { radius: coil[1], angle: 2 * sector },
          { radius: steel[0][0], angle: 4 * sector },
          { radius: mb.at(-1), angle: -4 * sector },
        ];
      },
    },
    layers: [
      detectorLayer(tr("픽셀"), tr("실리콘 픽셀 트래커"), ink.cyan, "pixel", null, tr("빔관 가까운 네 픽셀층이 입자가 지나간 위치를 기록합니다. 층의 반경은 약 3–16 cm입니다."), tr("충돌 위치와 수명이 짧은 입자의 붕괴 위치를 구분합니다.")),
      detectorLayer(tr("스트립"), tr("실리콘 스트립 트래커"), ink.outer, "strip", null, tr("실리콘 스트립 층들이 전하 입자의 위치를 반복해서 기록합니다."), tr("픽셀에서 시작한 궤적을 이어 자기장 안에서 전하 부호와 운동량을 측정합니다.")),
      detectorLayer("EB", tr("배럴 전자기 열량계 (EB)"), ink.measurement, "ecal", null, tr("전자나 광자가 납텅스테이트 결정 안에서 연쇄적으로 2차 입자를 만들면 결정에서 빛이 납니다."), tr("모인 빛의 양으로 전자와 광자의 에너지를 측정합니다.")),
      detectorLayer("HB", tr("배럴 강입자 열량계 (HB)"), ink.amber, "hcal", null, tr("강입자가 흡수판 속 원자핵과 충돌해 만든 2차 입자를 흡수판 사이의 섬광층이 읽습니다."), tr("강입자와 제트의 에너지를 측정합니다. HB는 반경 약 1.81–2.95 m에 놓입니다.")),
      detectorLayer(tr("솔레노이드"), tr("초전도 솔레노이드와 저온 용기"), ink.field, "coil", null, tr("초전도 코일이 빔 축과 나란한 자기장을 만듭니다. 코일과 저온 용기 영역의 안쪽 반경은 약 3 m입니다."), tr("트래커에서 전하 입자의 궤적이 휘는 정도로 운동량을 잽니다.")),
      detectorLayer("HO", tr("외부 강입자 열량계 (HO)"), ink.amber, "ho", null, tr("솔레노이드 바깥에 놓인 섬광층이 HB에서 다 흡수되지 않고 새어 나온 강입자 샤워를 감지합니다."), tr("코일을 통과해 빠져나온 에너지까지 강입자 에너지 측정에 포함합니다.")),
      detectorLayer(tr("철 요크"), tr("철 귀환 요크"), ink.steel, "iron", null, tr("솔레노이드 바깥의 철 구조가 자기장이 돌아오는 통로를 제공합니다."), tr("자기장을 제어하고, 철 사이에 뮤온 검출기를 배치할 수 있게 합니다.")),
      detectorLayer(tr("뮤온"), tr("배럴 뮤온 검출기 (MB1–MB4)"), ink.muon, "dt", null, tr("철 귀환 요크 사이와 바깥에 놓인 기체 검출기가 뮤온이 지나갈 때 생기는 신호를 읽습니다."), tr("네 배럴 층에서 뮤온을 추적하고 안쪽 트래커에서 얻은 운동량 측정을 보완합니다.")),
    ],
  },
  atlas: {
    name: "ATLAS", ip: 1, phase: .26, origin: 320, standardObjects: true,
    overview: tr("힉스 보손과 표준모형을 정밀하게 검증하고 새 물리 현상을 찾는 범용 실험입니다. 외곽 토로이드 자석과 뮤온 분광기가 특징입니다."),
    purpose: tr("히그스 보손과 다른 표준모형 입자의 성질을 측정하고, 암흑물질 후보나 새로운 입자가 남기는 충돌 패턴을 찾습니다."),
    structure: tr("내부 검출기 → 얇은 중앙 솔레노이드 → 액체 아르곤 전자기 열량계 → 타일 강입자 열량계 순입니다. 바깥의 토로이드 코일과 뮤온 측정층은 같은 분광기 영역에 배치됩니다."),
    source: "https://atlas.cern/Discover/Detector",
    design: "https://cds.cern.ch/record/331067",
    geometrySource: "https://twiki.cern.ch/twiki/bin/view/AtlasPublic/AtlasTechnicalPaperListOfFigures",
    crossSection: {
      center: [304, 124], scale: 9.4, reach: 11,
      parts: [
        { rings: [.35, .68, 1.03], angle: -2.25 },
        { band: [1.16, 1.29], angle: -1.3 },
        { band: [1.5, 2.05], angle: -.55, segments: 16 },
        { band: [2.28, 4.23], angle: .46, segments: 24 },
        { coils: [5.1, 9.1], marker: [358, 70] },
        { rings: [4.9, 7.3, 10.2], angle: 2.32, segments: 8 },
      ],
    },
    // Representative end-cap disks are drawn only in the longitudinal view.
    endcaps: [
      { layer: 2, z: 83, radial: [8, 31], width: 9 },
      { layer: 4, z: 150, radial: [19, 68], width: 9 },
      { layer: 5, z: 166, radial: [12, 80], width: 3 },
      { layer: 5, z: 196, radial: [14, 85], width: 3 },
      { layer: 5, z: 218, radial: [16, 88], width: 3 },
    ],
    layers: [
      detectorLayer(tr("내부 트래커"), tr("내부 검출기"), ink.cyan, ["barrel", 320, 54, 2, 10], null, tr("안쪽부터 실리콘 픽셀, 실리콘 스트립(SCT), 기체 관 트래커(TRT)가 입자가 지나간 위치를 기록합니다."), tr("충돌과 붕괴가 일어난 위치, 궤적의 방향과 전하, 운동량을 측정합니다.")),
      detectorLayer(tr("솔레노이드"), tr("중앙 솔레노이드"), ink.field, ["barrel", 320, 59, 11, 12.5], null, tr("액체 아르곤 배럴 열량계의 저온 용기 안쪽에 얇은 코일을 통합해 빔 축 방향 자기장을 만듭니다."), tr("내부 트래커에서 전하 입자의 휘어진 궤적을 측정할 수 있게 합니다.")),
      detectorLayer(tr("액체 아르곤"), tr("배럴 액체 아르곤 전자기 열량계"), ink.ion, ["barrel", 320, 69, 14, 21], null, tr("흡수판에서 생긴 입자 무리가 액체 아르곤을 이온화합니다. 전기장이 모은 전하량을 읽습니다."), tr("배럴에서는 전자와 광자의 에너지를 측정합니다. 엔드캡에는 강입자용 액체 아르곤 열량계도 있습니다.")),
      detectorLayer(tr("타일"), tr("타일 강입자 열량계"), ink.amber, ["barrel", 320, 104, 22, 40], null, tr("강입자가 철판에서 2차 입자를 만들면, 사이사이의 플라스틱 타일이 빛을 냅니다."), tr("중앙부에서 강입자와 제트의 에너지를 측정합니다.")),
      detectorLayer(tr("토로이드"), tr("배럴 토로이드 자석"), ink.field, ["coils", 320, 178, 63], null, tr("충돌점 둘레에 배치된 여덟 초전도 코일이 외곽 뮤온 검출 구역에 자기장을 만듭니다."), tr("뮤온 궤적을 휘게 해 바깥 검출기만으로도 운동량을 잴 수 있게 합니다.")),
      detectorLayer(tr("뮤온"), tr("뮤온 분광기"), ink.muon, ["chambers", 320, 220, [48, 69, 91]], null, tr("뮤온이 기체를 이온화하면 검출기가 신호의 위치와 도착 시각을 읽습니다. 배럴 측정층은 토로이드 코일 사이에도 놓입니다."), tr("열량계를 통과한 뮤온을 식별하고 자기장 속 궤적을 이용해 운동량을 측정합니다.")),
    ],
  },
  lhcb: {
    name: "LHCb", ip: 8, phase: -.12, origin: lhcbOrigin, forward: true,
    overview: tr("b·c 쿼크를 포함한 입자의 붕괴를 조사해 물질과 반물질의 차이와 희귀 붕괴를 연구합니다. 검출기들이 충돌점 한쪽에 길게 늘어선 전방 분광기입니다."),
    purpose: tr("b·c 쿼크를 포함한 입자와 그 반입자의 붕괴가 얼마나 다른지 비교합니다. 매우 드문 붕괴도 측정해 표준모형의 예측을 검증합니다."),
    structure: tr("충돌점 바로 옆의 VELO 뒤로 RICH 1, 자석 앞 트래커, 쌍극 자석, SciFi 트래커, RICH 2, 열량계, 뮤온 검출기가 이어집니다."),
    source: "https://lhcb-outreach.web.cern.ch/detector/",
    design: "https://cds.cern.ch/record/1647400/files/LHCB-TDR-015.pdf#page=2",
    geometrySource: "https://cds.cern.ch/record/2859353/files/2305.10515.pdf",
    layers: [
      detectorLayer("VELO", tr("정점 트래커 (VELO)"), ink.cyan, ["planes", [-.2, .1, .4, .7].map(lhcbZ), 29], [lhcbZ(.2), 86], tr("빔에 가까운 실리콘 픽셀이 전하 입자의 첫 통과 위치들을 기록합니다."), tr("충돌 지점과 그 지점에서 조금 떨어진 b·c 입자의 붕괴 지점을 구분합니다.")),
      detectorLayer("RICH", tr("체렌코프 검출기 (RICH 1·2)"), ink.ion, ["planes", [1.4, 10.8].map(lhcbZ), 51], [lhcbZ(1.4), 63], tr("기체 안의 빛보다 빠르게 이동한 전하 입자가 원뿔 모양의 빛을 냅니다. 거울로 모은 빛의 고리 크기가 입자 속도를 알려 줍니다."), tr("속도와 트래커가 측정한 운동량을 조합해 파이온, 카온, 양성자를 구별합니다.")),
      detectorLayer("UT·SciFi", tr("자석 앞뒤 트래커 (UT·SciFi)"), ink.steel, ["planes", [2.5, 7.8, 8.52, 9.2].map(lhcbZ), 66], [lhcbZ(8.52), 48], tr("UT의 실리콘은 자석 앞 위치를 기록합니다. 자석 뒤 SciFi의 섬광 섬유는 전하 입자가 지나면 빛을 냅니다."), tr("자석 전후에 측정한 경로를 이어 입자의 운동량을 계산합니다.")),
      detectorLayer(tr("쌍극 자석"), tr("쌍극 자석"), ink.field, ["planes", [5.2].map(lhcbZ), 48], [lhcbZ(5.2), 66], tr("자기장이 전하 입자의 경로를 옆으로 휘게 합니다. 전하 부호가 반대면 휘는 방향도 반대입니다."), tr("휘어진 정도로 운동량을 재고 전하 부호를 판단합니다.")),
      detectorLayer(tr("열량계"), tr("전자기·강입자 열량계"), ink.amber, ["planes", [12.5, 13.4].map(lhcbZ), 77], [lhcbZ(12.5), 36], tr("금속 흡수층에서 입자가 연쇄적으로 2차 입자를 만들면 섬광층이 빛을 냅니다."), tr("전자·광자 및 강입자가 남긴 에너지를 측정합니다.")),
      detectorLayer(tr("뮤온"), tr("뮤온 검출기"), ink.muon, ["planes", [15.2, 16.4, 17.6, 18.8].map(lhcbZ), 85], [lhcbZ(17.6), 27], tr("흡수층을 지나온 뮤온이 기체를 이온화하면 가는 전극선이 그 신호를 읽습니다."), tr("뮤온을 식별해 뮤온을 포함하는 B 중간자 붕괴 등을 찾습니다.")),
    ],
  },
  alice: {
    name: "ALICE", ip: 2, phase: -.12, origin: 284,
    overview: tr("납 이온 충돌로 만들어지는 쿼크–글루온 플라스마를 연구합니다. 중앙 통형 검출기가 많은 입자의 경로와 종류를 측정하고, 한쪽 전방 분광기가 뮤온을 잡습니다."),
    purpose: tr("납 이온 충돌에서 만들어지는 쿼크–글루온 플라스마의 성질을 연구합니다. 양성자 충돌도 측정해 비교 기준으로 사용합니다."),
    structure: tr("중앙 배럴은 안쪽부터 실리콘 ITS2, 기체 TPC, 전이복사 검출기 TRD, 비행시간 검출기 TOF를 사용합니다. 전방에서는 흡수체 앞의 MFT와 뒤쪽 뮤온 분광기가 함께 뮤온을 추적합니다."),
    source: "https://alice-collaboration.web.cern.ch/",
    design: "https://cds.cern.ch/record/2771691/files/6-ALICE-TPC-TDR-140513-v2.pdf",
    geometrySource: "https://cds.cern.ch/record/2847599/files/2302.01238.pdf?version=1#page=48",
    crossSection: {
      center: [203, 124], scale: 21.5, reach: 3.9,
      parts: [
        { rings: [.023, .031, .039, .196, .245, .344, .393], angle: -1.38 },
        { band: [.85, 2.47], angle: -.39, segments: 18 },
        { band: [2.9, 3.68], angle: .7, segments: 18 },
        { rings: [3.78], angle: 2.35, segments: 18 },
      ],
      forwardInset: true,
    },
    layers: [
      detectorLayer("ITS2", tr("내부 트래커 (ITS2)"), ink.cyan, ["barrel", 284, 54, 0, 8], null, tr("충돌점 가까이의 실리콘 픽셀 7개 층이 전하 입자가 남기는 전기 신호를 읽습니다."), tr("입자가 만들어진 위치를 찾고 수명이 짧은 입자의 붕괴 지점을 구분합니다.")),
      detectorLayer("TPC", tr("시간 투영 검출기 (TPC)"), ink.ion, ["barrel", 284, 103, 17, 52], null, tr("전하 입자가 기체를 이온화하면 전자가 빔 축을 따라 양쪽 끝판으로 이동합니다. 끝판에서 GEM으로 신호를 증폭해 위치와 이동 시간을 읽습니다."), tr("납 이온 충돌에서 나온 많은 입자의 3차원 궤적을 동시에 복원하고, 이온화량으로 입자 종류를 구별합니다.")),
      detectorLayer("TRD", tr("전이복사 검출기 (TRD)"), ink.field, ["barrel", 284, 128, 61, 76], null, tr("빠른 전하 입자가 여러 재료의 경계를 지나며 낸 X선을 기체 검출층이 감지합니다."), tr("특히 운동량이 큰 전자와 파이온을 구별하고 바깥쪽에서 궤적 정보를 보탭니다.")),
      detectorLayer("TOF", tr("비행시간 검출기 (TOF)"), ink.amber, ["barrel", 284, 138, 78, 81], null, tr("입자가 여러 얇은 기체층을 지날 때 생기는 전기 펄스로 도착 시각을 정밀하게 측정합니다."), tr("비행시간과 운동량을 조합해 파이온·카온·양성자 등을 구별합니다.")),
      detectorLayer("MFT", tr("전방 뮤온 트래커 (MFT)"), ink.steel, ["planes", [338, 346, 354], 16], [aliceForwardZ(.6), 84], tr("앞쪽 흡수체에 들어가기 전에 실리콘 픽셀이 전방으로 나가는 하전 입자의 위치를 기록합니다."), tr("흡수체 뒤에서 읽은 뮤온 궤적에 연결해 뮤온이 나온 위치를 더 정확히 찾습니다.")),
      detectorLayer(tr("전방 뮤온"), tr("전방 뮤온 분광기"), ink.muon, ["planes", [455, 472, 515, 532, 570], 54], [aliceForwardZ(14.22), 84], tr("흡수체를 통과한 뮤온의 경로를 여러 검출층이 읽습니다. 쌍극 자기장에서 휘는 정도로 운동량을 잽니다."), tr("뮤온 두 개를 함께 측정해 J/ψ 같은 입자를 재구성하고 고온 물질의 영향을 조사합니다.")),
    ],
  },
};

function drawLongitudinalLayers(context, experiment, activeLayer) {
  const axis = 125;
  if (experiment.ip === 5) {
    cmsSection.paint(context, "rz", {
      origin: [experiment.origin, axis], scale: experiment.longitudinalScale,
      selected: experiment.layers[activeLayer]?.geometry,
    });
    return;
  }
  if (experiment.crossSection?.forwardInset) {
    for (const [x, width, depth] of [[376, 59, 27], [488, 25, 49]]) {
      for (const sign of [-1, 1]) {
        const top = sign < 0 ? axis - depth - 5 : axis + 5;
        context.fillStyle = (x === 376 ? ink.steel : ink.field) + "60";
        context.fillRect(x, top, width, depth);
      }
    }
  }
  for (const [index, layer] of experiment.layers.entries()) {
    const [shape, first, second, third, fourth] = layer.geometry;
    const highlight = index === activeLayer;
    context.save();
    context.globalAlpha = activeLayer === undefined || highlight ? 1 : .5;
    context.strokeStyle = layer.color;
    context.fillStyle = layer.color + "39";
    context.lineWidth = highlight ? 3 : 1.4;
    if (shape === "barrel") {
      for (const direction of [-1, 1]) {
        const top = direction < 0 ? axis - fourth : axis + third;
        const thickness = fourth - third;
        context.fillRect(first - second, top, second * 2, thickness);
        context.strokeRect(first - second, top, second * 2, thickness);
      }
    } else if (shape === "planes") {
      for (const x of first) {
        // The aperture is left open for the two circulating beams.
        for (const y of [axis - second, axis + 4]) {
          context.fillRect(x - 4, y, 8, second - 4);
          context.strokeRect(x - 4, y, 8, second - 4);
        }
      }
    } else if (shape === "coils") {
      for (const y of [axis - third, axis + third]) {
        context.beginPath();
        context.ellipse(first, y, second, 9, 0, 0, tau);
        context.stroke();
      }
    } else {
      const width = second * 2 / 6;
      for (const radius of third) {
        for (const y of [axis - radius, axis + radius]) {
          for (let station = 0; station < 6; station++) {
            context.strokeRect(first - second + station * width, y - 2, width - 5, 4);
          }
        }
      }
    }
    context.restore();
  }
  for (const section of experiment.endcaps ?? []) {
    const [inner, outer] = section.radial;
    context.fillStyle = experiment.layers[section.layer].color + "76";
    for (const sign of [-1, 1]) {
      for (const top of [axis - outer, axis + inner]) {
        context.fillRect(experiment.origin + sign * section.z - section.width / 2,
          top, section.width, outer - inner);
      }
    }
  }
}

function crossSectionRadius(part) {
  if (part.radius !== undefined) return part.radius;
  if (part.band) return (part.band[0] + part.band[1]) / 2;
  if (part.bands) return (part.bands[0][0] + part.bands[0][1]) / 2;
  if (part.coils) return (part.coils[0] + part.coils[1]) / 2;
  return part.rings.at(-1);
}

function transversePoint(center, radius, angle) {
  return [center[0] + Math.cos(angle) * radius, center[1] + Math.sin(angle) * radius];
}

function detectorMarkerPosition(experiment, index) {
  const section = experiment.crossSection;
  const part = section?.parts[index];
  if (!part) return experiment.layers[index].marker;
  if (part.marker) return part.marker;
  const distance = crossSectionRadius(part) * section.scale;
  return transversePoint(section.center, Math.max(43, distance + 11), part.angle);
}

function drawTransverseShell(context, center, inner, outer, { sides, segments }, color) {
  if (sides) {
    const polygon = radius => Array.from({ length: sides }, (_, index) =>
      transversePoint(center, radius, tau * (index + .5) / sides));
    const width = outer - inner;
    traced(context, polygon((outer + inner) / 2), color, width, true);
    return;
  }
  const count = segments ?? 1;
  const radialWidth = Math.max(.8, outer - inner);
  context.strokeStyle = color;
  context.lineWidth = radialWidth;
  const gap = segments ? .045 : 0;
  for (let index = 0; index < count; index++) {
    const start = index * tau / count;
    context.beginPath();
    context.arc(...center, (inner + outer) / 2, start + gap, start + tau / count - gap);
    context.stroke();
  }
}

function drawTransverseLayers(context, experiment, activeLayer) {
  const { center, scale, parts, forwardInset } = experiment.crossSection;
  if (experiment.ip === 5) {
    const selected = experiment.layers[activeLayer]?.geometry;
    cmsSection.paint(context, "xy", { origin: center, scale, selected });
    const inset = [389, 30, 174, 180];
    cmsSection.paint(context, "xy", {
      origin: cmsTrackerZoomCenter, scale: cmsTrackerZoomUnitsPerMeter, clip: inset,
      parts: ["pixel", "strip"], selected,
    });
    context.strokeStyle = ink.line;
    context.strokeRect(...inset);
    traced(context, [[center[0] + parts[1].radius * scale, center[1] - 3], [388, 106]], ink.line + "80");
    parts.forEach(({ radius, marker, angle }, index) => {
      const origin = marker ? cmsTrackerZoomCenter : center;
      const k = marker ? cmsTrackerZoomUnitsPerMeter : scale;
      const target = marker ?? detectorMarkerPosition(experiment, index);
      const direction = angle ?? Math.atan2(target[1] - origin[1], target[0] - origin[0]);
      const anchor = transversePoint(origin, radius * k, direction);
      traced(context, [anchor, target], experiment.layers[index].color + "85", 1);
    });
    return;
  }
  parts.forEach((part, index) => {
    const { color } = experiment.layers[index];
    context.save();
    const emphasis = activeLayer === index;
    context.globalAlpha = emphasis ? 1 : .72;
    if (part.coils) {
      const [from, to] = part.coils.map(radius => radius * scale);
      for (let i = 0; i < 8; i++) {
        const angle = i * tau / 8;
        traced(context, [transversePoint(center, from, angle), transversePoint(center, to, angle)], color, emphasis ? 6 : 4);
      }
    } else {
      for (const [from, to] of part.bands ?? (part.band ? [part.band] : part.rings.map(radius => [radius, radius]))) {
        const thickness = from === to ? (emphasis ? 1.6 : 1) : .5;
        drawTransverseShell(context, center, from * scale, to * scale + thickness, part, color);
      }
    }
    if (part.angle !== undefined) {
      const anchor = transversePoint(center, crossSectionRadius(part) * scale, part.angle);
      traced(context, [anchor, detectorMarkerPosition(experiment, index)], color + "85", 1);
    }
    context.restore();
  });

  if (forwardInset) {
    context.strokeStyle = ink.line;
    context.strokeRect(390, 44, 219, 166);
    const axis = 117;
    for (const [from, to, halfHeight, color] of [[.9, 5, 21, ink.steel], [7.37, 12.37, 32, ink.field], [14.45, 15.5, 26, ink.steel]]) {
      context.fillStyle = color + "60";
      for (const y of [axis - halfHeight, axis + 4]) {
        context.fillRect(aliceForwardZ(from), y, (to - from) * aliceForwardUnitsPerMeter, halfHeight - 4);
      }
    }
    traced(context, [[aliceForwardOrigin, axis], [aliceForwardZ(17.6), axis]], ink.line, 1);
    const stations = [[.46, .61, .77], [5.357, 6.86, 9.83, 12.92, 14.221, 16.1, 17.1]];
    for (const [index, positions] of stations.entries()) {
      const layerIndex = parts.length + index;
      const color = experiment.layers[layerIndex].color;
      const height = index === 0 ? 7 : 27;
      for (const meters of positions) {
        const x = aliceForwardZ(meters);
        traced(context, [[x, axis - height], [x, axis - 3]], color, layerIndex === activeLayer ? 2 : 1);
        traced(context, [[x, axis + 3], [x, axis + height]], color, layerIndex === activeLayer ? 2 : 1);
      }
      traced(context, [[aliceForwardZ(index ? 14.221 : .61), axis - height], detectorMarkerPosition(experiment, layerIndex)],
        color + "70", 1);
    }
    disc(context, aliceForwardOrigin, axis, 2.2, ink.white);
  }
}
