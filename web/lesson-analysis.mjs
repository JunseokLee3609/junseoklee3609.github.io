import { example, fixed, rad, ink, blue, quiet, orange, label, line, dot, box, arrow, transverse } from './lesson-graphics.mjs';

const workbook = (title, page) => ['CMS WorkBook ' + title, 'https://twiki.cern.ch/twiki/bin/view/CMSPublic/WorkBook' + page];
const cmssw = path => ['CMSSW 14_0_14 · ' + path.split('/').at(-1), 'https://github.com/cms-sw/cmssw/blob/CMSSW_14_0_14/' + path];
const start = (x, y, text, color = ink) => label(x, y, text, color, 'start');
const ring = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + blue + '" stroke-dasharray="4 3"/>';

// Toy run-number tags: [since, payload alias, one channel or sensor value].
const alignment = [[100, 'A0', 0], [200, 'A1', 100]];
const pedestal = [[100, 'P0', 200], [160, 'P1', 204], [240, 'P2', 201]];
const atRun = (rows, run) => rows.filter(([since]) => since <= run).at(-1);

export default {
  setup: example('Event sample and EventSetup pedestal', { code: 'sample.adc() - ped->mean_x12' },
    '사건 선택 (Run:LS:Event)', ['159:1:7', '160:1:7', '160:1:8'],
    workbook('§4.1.1 · EventSetup', 'MoreOnCMSSWFramework#EventSetupLink'), (key, i) => {
      const adc = [248, 248, 273][i];
      const [, id, ped] = atRun(pedestal, Number(key.split(':')[0]));
      const x = n => 106 + n;
      const svg = start(9, 35, 'Event') + box(106, 18, adc, 22, blue, .35) + label(x(adc) - 21, 34, adc) +
        start(9, 82, 'EventSetup') + box(106, 65, ped, 22, orange, .32) + label(x(ped) - 42, 81, id + ' · ' + ped) +
        line(x(ped), 42, x(ped), 124, orange, true) + line(x(adc), 42, x(adc), 124, blue, true) +
        arrow(x(ped), 116, adc - ped, 0) + label((x(adc) + x(ped)) / 2, 141, adc - ped + ' ADC', blue) + start(106, 120, '기준선 위 신호');
      return [svg, key + '  →  ' + adc + ' − ' + ped + ' = ' + (adc - ped) + ' ADC',
        'ECAL 배럴 · 같은 rawId, 이득 ×12 · 한 표본의 기준선 차감값이며 에너지는 아님'];
    }, 1),

  conditions: example('Record, condition tag and payload', { code: 'conddb list Align_B' },
    '조회할 Run', [150, 180, 219, 254], cmssw('CondCore/Utilities/scripts/conddb'), run => {
      const rows = [['TrackerAlignmentRcd', 'Align_B', alignment, 'μm'], ['EcalPedestalsRcd', 'Ped_1', pedestal, 'ADC']];
      const svg = rows.map(([record, tag, data, unit], i) => {
        const y = 18 + 74 * i;
        const active = atRun(data, run);
        return start(9, y, record) + arrow(174, y - 5, 27, 0, quiet) + start(211, y, tag, blue) +
          start(301, y, active[2] + ' ' + unit, orange) + start(9, y + 33, 'since : ID', quiet) +
          data.map((row, j) => {
            const x = 96 + 105 * j, color = row === active ? orange : quiet;
            return box(x, y + 12, 96, 31, color, row === active ? .24 : .03) + label(x + 48, y + 33, row[0] + ' : ' + row[1], color);
          }).join('');
      }).join('');
      return [svg, 'Run ' + run + ' → 정렬 ' + atRun(alignment, run)[1] + ' · 기준선 ' + atRun(pedestal, run)[1],
        '가상 GT_B · 빈 데이터 라벨 · 각 Tag에서 Run 이하인 가장 큰 since 선택'];
    }, 2),

  iov: example('Intersection of intervals of validity', String.raw`I_{\rm common}=I_{\rm align}\cap I_{\rm ped}`, '현재 Run',
    [159, 160, 199, 200, 239, 240], workbook('§4.1.1 · EventSetup', 'MoreOnCMSSWFramework#EventSetupLink'), run => {
      const x = n => 96 + (n - 100) * 1.48;
      const bounds = [100, 160, 200, 240, 300];
      const k = bounds.findIndex(n => n > run), lo = bounds[k - 1], hi = bounds[k];
      const svg = [alignment, pedestal].map((rows, i) => {
        const y = 16 + 36 * i;
        return start(9, y + 19, i ? '기준선' : '정렬') + rows.map(([since, id], j) => {
          const end = rows[j + 1]?.[0] ?? 300, active = since <= run && run < end;
          return box(x(since), y, x(end) - x(since), 27, blue, active ? .27 : .04) + label(x((since + end) / 2), y + 19, id);
        }).join('');
      }).join('') + start(9, 108, '공통 IOV') + box(x(lo), 92, x(hi) - x(lo), 18, orange, .45) +
        line(x(run), 6, x(run), 118, orange, true, 2) + dot(x(run), 118, orange) +
        bounds.map(n => label(x(n), 141, n)).join('');
      return [svg, atRun(alignment, run)[1] + ' + ' + atRun(pedestal, run)[1] + ' → ' + lo + ' ≤ Run < ' + hi,
        '두 Tag 모두 Run 기준 · 왼쪽 경계 포함 · 300은 그림의 끝'];
    }, 3),

  globaltag: example('Global Tag and per-record override', { code: 'process.GlobalTag.toGet' },
    '조건 묶음과 정렬 예외', ['GT_A', 'GT_B', 'GT_B + 예외'], cmssw('Configuration/AlCa/python/GlobalTag.py'), (choice, i) => {
      const base = i ? 'Align_B' : 'Align_A';
      const effective = i === 2 ? 'Align_A' : base;
      const shift = effective === 'Align_B' ? atRun(alignment, 219)[2] : 0;
      const svg = [ ['Record', 'GT 기본값', 'toGet', '최종값'], ['Tracker', base, i === 2 ? 'Align_A' : '—', shift + ' μm'],
        ['ECAL', 'Ped_1', '—', '204 ADC'] ].map((row, r) => row.map((text, c) => {
          const x = 7 + 102 * c, y = 8 + r * 45;
          const color = !r ? quiet : c === 2 && i === 2 && r === 1 ? orange : c === 3 ? blue : ink;
          return (r ? box(x, y, 98, 37, color, .07) : '') + label(x + 49, y + 24, text, color);
        }).join('')).join('');
      return [svg, choice + ' → ' + effective + ' (' + shift + ' μm) · Ped_1 (204 ADC)',
        '가상 Run 219 · 예외: TrackerAlignmentRcd의 빈 라벨만 Align_A로 교체'];
    }, 1),

  provenance: example('InputTag resolution and product parentage', { code: 'cms.InputTag("tracks", "fit", processName)' },
    '프로세스 이름', ['생략', 'RECO', 'BEAM', 'REFIT'], cmssw('DataFormats/Provenance/interface/ProductProvenance.h'), (name, i) => {
      const selected = i === 2 ? -1 : i === 1 ? 1 : 3;
      const parents = selected === 3 ? [1, 2] : selected === 1 ? [0] : [];
      const nodes = [['hits', 'RECO', 56, 42], ['tracks:fit', 'RECO', 192, 42], ['spot', 'BEAM', 192, 114], ['tracks:fit', 'REFIT', 354, 78]];
      const svg = arrow(105, 42, 38, 0, parents.includes(0) ? orange : quiet) +
        arrow(241, 42, 63, 27, parents.includes(1) ? orange : quiet) + arrow(241, 114, 63, -27, parents.includes(2) ? orange : quiet) +
        nodes.map(([tag, process, x, y], j) => {
          const color = selected === j ? blue : parents.includes(j) ? orange : quiet;
          return box(x - 48, y - 26, 96, 52, color, selected === j ? .22 : .04) + label(x, y - 4, tag, color) + label(x, y + 16, process, color);
        }).join('');
      return [svg, selected < 0 ? 'BEAM에는 tracks:fit이 없어 조회 실패' : 'tracks:fit:' + nodes[selected][1] + ' · 직접 부모 ' + parents.length + '개',
        'reco::TrackCollection · RECO → BEAM → REFIT 순 · 생략하면 최신 일치 항목 · 화살표는 실제 입력'];
    }),

  environment: example('CMSSW work area and shell runtime', { code: 'echo "$CMSSW_VERSION"; command -v cmsRun' },
    '작업 단계', ['cmsrel', 'cmsenv', '새 셸'], workbook('· Release selection', 'WhichRelease'), (step, i) => {
      const active = i === 1;
      const svg = box(14, 10, 392, 49, blue, .09) + start(28, 30, '디스크 · 작업 영역', blue) + start(28, 50, 'CMSSW_14_0_14/src') +
        (active ? arrow(211, 60, 0, 26) : line(211, 60, 211, 86, quiet, true)) +
        box(14, 87, 392, 55, active ? blue : quiet, .09) + start(28, 109, '현재 셸 · CMSSW_VERSION') +
        start(28, 132, active ? 'CMSSW_14_0_14' : '미설정', active ? blue : orange) + label(327, 121, active ? 'cmsRun ✓' : '경로 없음');
      return [svg, step + ' → ' + (active ? '현재 셸에서 cmsRun을 찾음' : '영역은 존재 · src에서 cmsenv 필요'),
        '호환 SCRAM_ARCH · CMS 기본 설정만 읽은 셸에서 시작 · 새 셸은 이전 환경을 상속하지 않음'];
    }, 1),

  formats: example('NanoAOD cross-reference by index', { code: 'Jet_pt[j] if 0 <= j < nJet else None' },
    '원래 뮤온 번호 i', [0, 1, 2], workbook('§4.8 · NanoAOD', 'NanoAOD'), i => {
      const indices = [1, -1, 0], jets = [68, 47], j = indices[i];
      const svg = label(90, 20, 'Muon_jetIdx') + label(327, 20, 'Jet_pt (GeV)') + indices.map((v, k) => {
        const y = 47 + k * 41, color = i === k ? blue : quiet;
        return box(25, y - 16, 130, 31, color, .1) + label(90, y + 5, '[' + k + '] = ' + v, color);
      }).join('') + jets.map((pt, k) => {
        const y = 61 + k * 54, color = j === k ? blue : quiet;
        return box(262, y - 18, 130, 36, color, .1) + label(327, y + 5, '[' + k + '] = ' + pt, color);
      }).join('') + (j < 0 ? start(170, 93, '연결 없음', orange) : arrow(155, 47 + 41 * i, 106, 61 + 54 * j - (47 + 41 * i)));
      return [svg, 'j = Muon_jetIdx[' + i + '] = ' + j + ' → ' + (j < 0 ? 'None · 마지막 제트가 아님' : jets[j] + ' GeV'),
        '같은 사건의 원본 배열 · nJet = 2 · −1은 참조 없음'];
    }, 1),

  framework: example('EDAnalyzer candidate cut flow', { code: 'mu.pt() >= minPt && std::abs(mu.eta()) < 2.4' },
    '횡운동량 하한 (GeV)', [16, 25, 28, 30, 45], workbook('§4.1 · Framework module', 'WriteFrameworkModule'), minPt => {
      const muons = [[42, 1.1], [25, -2], [28, 2.4], [16, .5]];
      let hard = 0, kept = 0;
      const svg = label(72, 19, '(pT, η)') + label(210, 19, 'pT 통과') + label(339, 19, '+ |η| 통과') + muons.map(([pt, eta], i) => {
        const y = 42 + i * 30, pass = pt >= minPt, selected = pass && Math.abs(eta) < 2.4;
        if (pass) hard++;
        if (selected) kept++;
        return label(72, y + 5, '(' + pt + ', ' + eta + ')') + line(130, y, 339, y, quiet, true) +
          dot(210, y, pass ? blue : orange, 6) + (pass ? dot(339, y, selected ? blue : orange, 6) : label(339, y + 4, '—', quiet));
      }).join('');
      return [svg, 'all=4  pt=' + hard + '  selected=' + kept + ' → 뮤온 ≥ 2인 사건 ' + Number(kept >= 2) + '건',
        '단일 사건 · 파랑은 통과, 주황은 탈락, —는 미평가 · pT 경계 포함, |η| 경계 제외'];
    }, 1),

  products: example('EDM Ref key and ValueMap lookup', { code: 'auto distance = distances[refs.front()];' },
    '참조 목록의 원래 키 순서', ['0, 1, 2', '2, 1, 0', '1, 2'], cmssw('DataFormats/Common/interface/ValueMap.h'), order => {
      const keys = order.split(', ').map(Number), key = keys[0], values = [.05, .01, .08];
      const svg = label(100, 22, 'refs · (ProductID, key)') + label(321, 22, 'ValueMap (cm)') +
        keys.map((k, i) => {
          const y = 48 + 40 * i, color = i ? quiet : blue;
          return box(36, y - 15, 128, 30, color, .1) + label(100, y + 5, '(' + 'M, ' + k + ')', color);
        }).join('') + values.map((d, k) => {
          const y = 48 + 40 * k, color = k === key ? blue : quiet;
          return box(256, y - 15, 130, 30, color, .1) + label(321, y + 5, k + ' : ' + fixed(d), color);
        }).join('') + arrow(164, 48, 91, 40 * key);
      return [svg, '첫 참조의 key = ' + key + ' → ' + fixed(values[key]) + ' cm',
        '같은 사건 · M은 원본 벡터의 ProductID · 참조만 정렬하거나 일부 제외'];
    }, 1),

  fwlite: example('FWLite handle validity and collection size', { code: 'event.getByLabel("slimmedMuons", handle)' },
    '입력 사건 번호', [57, 58, 59], workbook('· Python FWLite', 'FWLitePython'), (event, i) => {
      const pts = [[31, 19, 26], [], null][i], valid = pts !== null;
      const svg = start(12, 24, 'Event ' + event + ' · vector<pat::Muon>') + line(12, 35, 408, 35) +
        start(12, 60, 'handle.isValid()') + start(200, 60, valid ? 'True' : 'False', valid ? blue : orange) +
        start(12, 93, 'handle.product()') + (valid ? (pts.length ? pts.map((pt, j) =>
          box(199 + 65 * j, 72, 58, 30, pt >= 25 ? blue : quiet) + label(228 + 65 * j, 93, pt)).join('') : start(200, 93, '[ ]', blue)) : start(200, 93, '호출 생략', orange)) +
        start(12, 132, 'pT ≥ 25 GeV') + start(200, 132, valid ? pts.filter(pt => pt >= 25).length + '개' : '집계 불가', valid ? blue : orange);
      return [svg, valid ? '조회 성공 · 후보 ' + pts.length + '개 중 ' + pts.filter(pt => pt >= 25).length + '개 선택' : 'missing · 빈 모음으로 세지 않음',
        '가상 입력 · pT (GeV) · 조회 후 핸들이 무효인 경우와 길이 0인 경우 비교'];
    }),

  workbook: example('PoolSource event slice across files', { code: 'process.maxEvents = cms.untracked.PSet(input=cms.untracked.int32(n))' },
    '작업 전체 사건 상한 n', [2, 4, 6, -1], workbook('§3.3.2 · Data samples', 'DataSamples'), n => {
      const files = [[51, 53, 57, 58], [62, 64, 69]], selected = files.flat().slice(0, n < 0 ? undefined : n);
      const svg = files.map((file, i) => {
        const y = 12 + i * 47;
        return start(16, y + 23, i ? 'b.root' : 'a.root') + file.map((event, j) => {
          const x = 102 + 77 * j, color = selected.includes(event) ? blue : quiet;
          return box(x, y, 65, 34, color, selected.includes(event) ? .26 : .03) + label(x + 32, y + 23, event, color);
        }).join('');
      }).join('') + line(12, 106, 408, 106) + start(16, 134, '출력') + start(102, 134, selected.join(' · '), blue);
      return [svg, 'a.root ' + Math.min(4, selected.length) + '건 + b.root ' + Math.max(0, selected.length - 4) + '건 = ' + selected.length + '건',
        '동일 Run·LS · 숫자는 사건 번호 · 파일 순서대로 읽고 필터 없이 복사 · −1은 전체'];
    }, 2),

  computing: example('Certified luminosity-section coverage', String.raw`\mathcal L=\sum_{i\in\mathrm{certified}\,\cap\,\mathrm{complete}}\mathcal L_i`,
    '입력 처리 상태', ['누락', '재시도 중복', '복구 완료'], workbook('· CRAB3', 'CRAB3Tutorial'), (_, i) => {
      const ids = [10, 11, 12, 14, 15], lumi = [.20, .22, .24, .18, .16];
      const reports = [[10, 11, 12, 14], [10, 11, 11, 12, 14], [10, 11, 12, 14, 15]][i];
      const sum = rows => rows.reduce((s, ls) => s + lumi[ids.indexOf(ls)], 0);
      const svg = start(8, 27, 'LS') + start(8, 70, '보고 횟수') + start(8, 121, '합산값') + ids.map((ls, j) => {
        const x = 115 + j * 66, count = reports.filter(id => id === ls).length, color = count === 1 ? blue : orange;
        return label(x, 27, ls) + box(x - 25, 44, 50, 38, color, .15) + label(x, 69, count, color) +
          label(x, 121, count ? fixed(lumi[j]) : '—', count ? blue : quiet);
      }).join('') + line(10, 94, 407, 94);
      return [svg, '보고 합 ' + fixed(sum(reports)) + ' → 고유 LS 합 ' + fixed(sum([...new Set(reports)])) + ' pb⁻¹',
        '한 Run · 보고된 인증 LS는 전부 읽었다고 가정 · 사건 중복은 Run:LS:Event로 별도 확인'];
    }, 1),

  simulation: example('Signed Monte Carlo event weights', String.raw`N_{\rm exp}=\sigma_{\rm filtered}\mathcal L\,\frac{\sum_{\rm selected} w}{\sum_{\rm stored} w}`,
    '재구성 뮤온 pT 하한 (GeV)', [25, 30, 35, 40], cmssw('SimDataFormats/GeneratorProducts/interface/GenEventInfoProduct.h'), cut => {
      const bins = [[25, 1700, 200], [30, 1600, 100], [35, 100, 300], [40, 1900, 200]];
      let plus = 0, minus = 0;
      const svg = label(86, 18, 'pT (GeV)') + label(210, 18, 'w = +1', blue) + label(335, 18, 'w = −1', orange) + bins.map(([lo, p, m], i) => {
        const y = 39 + i * 30, pass = lo >= cut;
        if (pass) { plus += p; minus += m; }
        return label(86, y + 5, lo === 40 ? '≥ 40' : '[' + lo + ', ' + (lo + 5) + ')', pass ? ink : quiet) +
          box(149, y - 11, p / 16, 22, pass ? blue : quiet, .28) + label(210, y + 5, p) +
          box(281, y - 11, m / 16, 22, pass ? orange : quiet, .35) + label(335, y + 5, m);
      }).join('');
      return [svg, '선택 Σw = ' + plus + ' − ' + minus + ' = ' + (plus - minus) + ' → 예상 ' + (plus - minus) / 2 + '건',
        '필터 후 1 pb × 10,000 pb⁻¹ · 저장 Σw = 20,000 (25 GeV 미만 포함) · 사건당 대표 뮤온 하나'];
    }, 1),

  genmatch: example('Generator matching with momentum compatibility', String.raw`\Delta R<0.13,\qquad \frac{|p_{\rm T}^{\rm reco}-p_{\rm T}^{\rm gen}|}{p_{\rm T}^{\rm gen}}<\delta`,
    '상대 운동량 차이 상한 δ', [.05, .1, .2, .35], workbook('§4.5 · MC truth matching', 'MCTruthMatch'), limit => {
      const candidates = [['A', 40, .08], ['B', 30, .12]];
      const pass = ([, pt, dr]) => dr < .13 && Math.abs(28 - pt) / pt < limit;
      const match = candidates.find(pass);
      const svg = label(112, 21, 'ΔR') + label(305, 21, 'GEN pT · 상대 차이') + line(26, 126, 208, 126) +
        line(195, 30, 195, 126, quiet, true) + label(26, 144, '0') + label(195, 144, '0.13') +
        candidates.map((row, i) => {
          const [id, pt, dr] = row, y = 52 + i * 46, color = pass(row) ? blue : orange;
          return line(26, y, 26 + dr * 1300, y, color) + dot(26 + dr * 1300, y, color) + label(67, y - 7, id + ' · ' + dr, color) +
            start(228, y + 5, pt + ' GeV · ' + fixed(Math.abs(28 - pt) / pt, 3), color);
        }).join('');
      return [svg, match ? '운동량 조건을 통과한 후보 중 최근접 → ' + match[0] + ' (ΔR = ' + match[2] + ')' : '두 후보 모두 운동량 조건에서 탈락',
        'RECO 28 GeV · 같은 전하의 최종 상태 뮤온 · 거리순 A, B · 연습용 기준'];
    }, 2),

  trigmatch: example('HLT decision and trigger-object matching', { code: 'hlt and (bits & mask) == mask and dr < 0.1' },
    '가상 사건', ['경로 실패', '비트 불일치', '먼 객체', '모두 통과'], cmssw('PhysicsTools/NanoAOD/python/triggerObjects_cff.py'), (_, i) => {
      const hlt = i !== 0, bits = i === 1 ? 1 : 3, mask = 2, dr = i === 2 ? .16 : .05;
      const tests = [['HLT_IsoMu24', hlt], ['bits & 2 == 2', (bits & mask) === mask], ['ΔR < 0.10', dr < .1]];
      const fail = tests.find(([, ok]) => !ok);
      const svg = ring(89, 78, 56) + dot(89, 78) + label(89, 67, 'μ') + dot(89 + dr * 560, 78, orange, 5) +
        label(89 + dr * 560, 100, 'HLT', orange) + tests.map(([name, ok], j) => {
          const y = 35 + j * 41;
          return start(218, y, name) + label(380, y, ok ? '통과' : '실패', ok ? blue : orange);
        }).join('');
      return [svg, 'bits = ' + bits + ' · ΔR = ' + fixed(dr) + ' → ' + (fail ? fail[0] + ' 조건 실패' : '경로와 객체 모두 선택'),
        'NanoAOD · 유효한 경로, TrigObj_id = 13 · 예시 mask = 2, 실제 비트는 제작 버전별 확인'];
    }, 1),

  objects: example('Muon–jet overlap removal', String.raw`\Delta R_{\mu j}=\sqrt{(\Delta\eta)^2+(\Delta\phi)^2}\ge R_{\rm clean}`,
    '제트 제거 반경', [.2, .3, .4, .5], workbook('§4.2 · PAT workflow', 'PATWorkflow'), radius => {
      const jets = [[.18, .12], [-.32, .24], [.56, -.24]], kept = [];
      const svg = line(14, 78, 218, 78, quiet, true) + line(104, 9, 104, 146, quiet, true) +
        label(215, 69, 'Δη', quiet) + label(122, 16, 'Δφ', quiet) + ring(104, 78, 125 * radius) + dot(104, 78) + label(93, 94, 'μ') +
        jets.map(([eta, phi], i) => {
          const dr = Math.hypot(eta, phi), keep = dr >= radius, color = keep ? blue : orange;
          if (keep) kept.push(i);
          const x = 104 + 125 * eta, y = 78 - 125 * phi;
          return dot(x, y, color, 5) + label(x + 12, y - 6, i, color) + start(238, 38 + i * 40, 'j' + i + ' · ' + fixed(dr, 3) + (keep ? ' 유지' : ' 제거'), color);
        }).join('');
      return [svg, '원래 제트 번호 [' + kept.join(', ') + '] → 제트 ≥ 2 조건 ' + (kept.length >= 2 ? '통과' : '탈락'),
        '선택된 뮤온 우선 · pT ≥ 30 GeV 제트 · ΔR이 반경과 같으면 유지 · MET 재계산 없음'];
    }, 2),

  dimuon: example('Dimuon opening angle and invariant mass', String.raw`M_{\mu\mu}=2\sqrt{m_\mu^2+p_{\rm T}^2\sin^2(\Delta\phi/2)}`,
    '두 뮤온 사이각 Δφ (°)', [15, 30, 60, 90, 120, 180], ['ROOT · NanoAOD dimuon analysis', 'https://root.cern.ch/doc/master/df102__NanoAODDimuonAnalysis_8py.html'], angle => {
      const half = rad(angle / 2), px = 45 * Math.cos(half), py = 45 * Math.sin(half);
      const mass = 2 * Math.hypot(.10566, py);
      const svg = transverse([['μ⁺', px, py], ['μ⁻', px, -py, orange], ['합', 2 * px, 0, ink]], 1.12);
      return [svg, '|Σp⃗| = ' + fixed(2 * px, 2) + ' GeV/c → M = ' + fixed(mass, 5) + ' GeV/c²',
        '각 pT = 45 GeV/c · η₁ = η₂ = 0 · mμ = 0.10566 GeV/c² · 식은 c = 1'];
    }, 5),

  fit: example('Binned Poisson template fit', String.raw`\mu_i=S s_i+(240-S)/7,\quad D=2\sum_i\left[\mu_i-n_i+n_i\ln(n_i/\mu_i)\right]`,
    '가정한 신호량 S (쌍)', [0, 60, 100, 140, 200], workbook('· How to fit', 'HowToFit'), signal => {
      const observed = [18, 25, 38, 72, 46, 19, 22], shape = [0, .02, .22, .52, .22, .02, 0];
      const b = (240 - signal) / 7;
      let deviance = 0;
      const svg = line(13, 129, 302, 129) + observed.map((n, i) => {
        const x = 17 + 41 * i, s = signal * shape[i], mu = b + s;
        deviance += 2 * (mu - n + n * Math.log(n / mu));
        return box(x, 129 - b, 36, b, blue, .28) + (s ? box(x, 129 - mu, 36, s, orange, .48) : '') + dot(x + 18, 129 - n, ink) + label(x + 18, 147, i + 1);
      }).join('') + dot(321, 34, ink) + start(335, 39, '관측') + box(315, 57, 12, 12, orange, .48) + start(335, 69, '신호') +
        box(315, 87, 12, 12, blue, .28) + start(335, 99, '배경');
      return [svg, 'S = ' + signal + ' · B = ' + (240 - signal) + ' · 포아송 편차 D = ' + fixed(deviance) + ' (작을수록 적합)',
        '2.957–3.237 GeV · 40 MeV씩 7구간 · 총 240쌍 고정 · 평평한 배경, 대칭 신호 모형'];
    }, 2),

  channels: example('Control-to-signal transfer factors', String.raw`R_i=\frac{N_{i,\rm iso}^{\rm low}}{N_{i,\rm noniso}^{\rm low}},\qquad \widehat N_{\rm iso}^{\rm high}=\sum_i R_i N_{i,\rm noniso}^{\rm high}`,
    '높은 mT · 비고립 80건 중 pT < 45 GeV인 수', [20, 40, 60, 80], workbook('§8.2 · Electroweak channels', 'PATExampleElectroweak'), lowPt => {
      const counts = [lowPt, 80 - lowPt], ratios = [30 / 200, 70 / 200];
      const prediction = counts.reduce((sum, n, i) => sum + n * ratios[i], 0);
      const svg = label(58, 21, 'pT (GeV)') + label(171, 21, '낮은 mT · R') + label(312, 21, '높은 mT · 비고립 → 고립') +
        counts.map((n, i) => {
          const y = 50 + i * 40, color = i ? orange : blue;
          return label(58, y, i ? '≥ 45' : '< 45', color) + label(171, y, (i ? '70' : '30') + '/200', color) +
            label(312, y, n + ' × ' + fixed(ratios[i]) + ' = ' + fixed(n * ratios[i], 1), color);
        }).join('') + line(16, 106, 404, 106) + label(210, 135, '구간을 합친 비율: 80 × 0.25 = 20건');
      return [svg, 'pT별 다중 제트 예측 ' + fixed(prediction, 1) + '건 · 통합 비율로는 20건',
        '다른 과정 차감 후 · mT < 30 → ≥ 50 GeV · 각 pT 구간에서 고립/비고립 비율 불변 가정'];
    }, 2),
};
