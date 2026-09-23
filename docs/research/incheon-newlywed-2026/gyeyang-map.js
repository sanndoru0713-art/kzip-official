/* 계양신도시(인천계양 공공주택지구) 개념적 3D 아이소메트릭 조성도 생성기
 * - 공식 토지이용계획도(iH land.ih.co.kr/open_content/sub/gyeyang/drawing.jsp, 국토부 고시 제2025-937호)를
 *   이 세션에서 직접 열람하지 못했으므로, 보도·공고에서 확인된 상대 위치만 반영한 "개념적 입체 표현"이다.
 * - 건물 형태·층수·정류장 위치는 확정 계획이 아니다.
 * 사용: renderGyeyangMap(containerElement)
 */
(function () {
  // ---------- 좌표계: 평면 0~100 (x 동쪽+, y 남쪽+), z 높이 ----------
  const S = 9.5;               // 평면 1단위 = 9.5px
  const OX = 760, OY = 40;      // 화면 원점
  function P(x, y, z) {
    z = z || 0;
    return [OX + (x - y) * 0.866 * S, OY + (x + y) * 0.5 * S - z];
  }
  function pts(arr) { return arr.map(p => P(p[0], p[1], p[2] || 0).join(',')).join(' '); }
  function poly(arr, fill, stroke, extra) {
    return `<polygon points="${pts(arr)}" fill="${fill}" stroke="${stroke || 'none'}" ${extra || ''}/>`;
  }
  function line(arr, stroke, w, extra) {
    return `<polyline points="${pts(arr)}" fill="none" stroke="${stroke}" stroke-width="${w}" ${extra || ''}/>`;
  }
  // 상자(건물): 밑면 (x,y) 폭 w 깊이 d 높이 h
  function box(x, y, w, d, h, top, left, right, extra) {
    const a = [x, y], b = [x + w, y], c = [x + w, y + d], dd = [x, y + d];
    const s = [];
    s.push(poly([[c[0], c[1], 0], [c[0], c[1], h], [dd[0], dd[1], h], [dd[0], dd[1], 0]], left, 'none', extra));   // 남서면
    s.push(poly([[b[0], b[1], 0], [b[0], b[1], h], [c[0], c[1], h], [c[0], c[1], 0]], right, 'none', extra));   // 남동면
    s.push(poly([[a[0], a[1], h], [b[0], b[1], h], [c[0], c[1], h], [dd[0], dd[1], h]], top, 'rgba(0,0,0,.18)', extra + ' stroke-width=".5"'));
    return s.join('');
  }
  function label(x, y, z, text, cls, anchor) {
    const [sx, sy] = P(x, y, z);
    return `<text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" class="${cls}" text-anchor="${anchor || 'middle'}">${text}</text>`;
  }
  function pin(x, y, z, num, colorCls) {
    const [sx, sy] = P(x, y, z);
    return `<g class="pin ${colorCls || ''}"><line x1="${sx}" y1="${sy}" x2="${sx}" y2="${sy - 34}"/><circle cx="${sx}" cy="${sy - 46}" r="13"/><text x="${sx}" y="${sy - 41.5}" text-anchor="middle">${num}</text></g>`;
  }

  // ---------- 팔레트 ----------
  const C = {
    ground: '#e9e4d8', groundEdge: '#c9c1af',
    site: '#f3efe6',
    resTop: '#e7b8a1', resL: '#c98f76', resR: '#b57a62',
    resGTop: '#dcc8bc', resGL: '#bfa99a', resGR: '#a9948a',   // 블록 미표기 공동주택
    indTop: '#a9c4dd', indL: '#7e9fbf', indR: '#6a8aa8',
    comTop: '#f2cf7a', comL: '#d3aa4c', comR: '#b8923c',
    schTop: '#c9b6e6', schL: '#a58cd0', schR: '#8f77b8',
    park: '#b9d7a3', parkD: '#8fbf78', water: '#a8cde6', waterD: '#7fb0d3',
    road: '#ffffff', rail: '#2f3a48', rail2: '#e05a4e', brt: '#d33a2f',
    text: '#243040', muted: '#5c6675'
  };

  // ---------- 데이터 (평면 좌표) ----------
  // 지구 경계 (개략)
  const SITE = [[22, 12], [58, 11], [86, 20], [92, 46], [82, 84], [48, 88], [24, 76], [18, 44]];
  // 산단·자족 (계양 AX파크, 75.7만㎡, 북·동측 개략)
  const IND = [[26, 14], [58, 13], [84, 22], [88, 44], [62, 46], [46, 38], [27, 32]];
  // 중심상업 (박촌역 동측, AC3·AC4 인접)
  const COM = [[22, 54], [34, 54], [34, 66], [22, 66]];
  // 계양벼리 선형공원 5개 (개략, 남서→북동 방향)
  const LINEAR = [
    [[24, 40], [60, 20]], [[26, 50], [70, 30]], [[30, 62], [80, 40]], [[38, 72], [86, 50]], [[48, 82], [88, 62]]
  ];
  // 하천·수공간
  const ARA = [[0, 0], [100, 0], [100, 6], [0, 6]];                 // 경인아라뱃길 (북측)
  const GULPO = [[92, 10], [96, 10], [98, 60], [90, 95], [86, 95]]; // 굴포천 (동측 경계, 개략)

  // 주거 블록 (확인/미확인 표시)
  // conf: 'C' 보도·공고로 상대 위치 확인, 'L' 개략 배치
  const BLOCKS = [
    { id: 'A6', name: 'A6 공공분양 663세대', x: 30, y: 46, w: 8, d: 7, n: 9, h: 9, conf: 'C', pin: 7 },
    { id: 'AC3', name: 'AC3 카이브 유보라 614세대(주상복합)', x: 23, y: 58, w: 5, d: 5, n: 4, h: 12, conf: 'C', pin: 1, com: true },
    { id: 'AC4', name: 'AC4 카이브 유보라 496세대(주상복합)', x: 29, y: 60, w: 5, d: 5, n: 4, h: 12, conf: 'C', pin: 1, com: true },
    { id: 'A2', name: 'A2 공공분양 747세대 (2026.12 입주)', x: 26, y: 68, w: 8, d: 7, n: 8, h: 8, conf: 'C' },
    { id: 'A3', name: 'A3 신혼희망타운 (2026.12 입주)', x: 35, y: 70, w: 7, d: 6, n: 6, h: 8, conf: 'C' },
    // 블록 미표기 공동주택군 (A1~A21·AC1·AC2 등 위치 미확인 → 개념적 표현)
    { id: '', x: 42, y: 50, w: 9, d: 7, n: 8, h: 8, conf: 'L' },
    { id: '', x: 54, y: 52, w: 9, d: 8, n: 9, h: 8, conf: 'L' },
    { id: '', x: 66, y: 56, w: 9, d: 8, n: 9, h: 8, conf: 'L' },
    { id: '', x: 46, y: 62, w: 9, d: 8, n: 9, h: 8, conf: 'L' },
    { id: '', x: 58, y: 66, w: 10, d: 8, n: 10, h: 8, conf: 'L' },
    { id: '', x: 70, y: 70, w: 8, d: 8, n: 8, h: 8, conf: 'L' },
    { id: '', x: 52, y: 76, w: 10, d: 7, n: 9, h: 8, conf: 'L' },
    { id: '', x: 64, y: 80, w: 9, d: 6, n: 7, h: 8, conf: 'L' },
    { id: '', x: 38, y: 80, w: 8, d: 6, n: 6, h: 8, conf: 'L' }
  ];
  // 학교 (유·초·중 부지: AC3·A6 인접 = 확인, 그 외 개략)
  const SCHOOLS = [
    { x: 27, y: 52, name: '유·초·중 부지(초1, 2029.3 개교 예정)', conf: 'C' },
    { x: 50, y: 58, conf: 'L' }, { x: 62, y: 74, conf: 'L' }, { x: 44, y: 72, conf: 'L' }
  ];
  // 산단 건물군
  const IND_BLD = [
    [30, 18, 7, 5, 6], [40, 16, 8, 5, 7], [52, 16, 8, 6, 7], [64, 20, 8, 6, 8], [74, 26, 8, 6, 8],
    [34, 26, 7, 5, 5], [46, 27, 8, 6, 6], [58, 30, 8, 6, 7], [70, 36, 8, 6, 7], [80, 34, 6, 6, 6]
  ];
  // 철도
  const AREX = [[-4, 8], [104, 8]];                     // 공항철도 (동서)
  const LINE1 = [[13, 8], [13, 34], [14, 60], [15, 100]]; // 인천1호선 (남북)
  const STATIONS = [
    { x: 13, y: 8, name: '계양역 (공항철도·인천1호선)' },
    { x: 13, y: 34, name: '귤현역' },
    { x: 14, y: 60, name: '박촌역' }
  ];
  // S-BRT 계획 노선 (개략): 김포공항 ← 북측 → 지구 관통 → 박촌역 지선 / 대장·부천종합운동장
  const BRT_MAIN = [[104, 12], [62, 12], [50, 30], [42, 48], [40, 56], [56, 74], [76, 90], [96, 100]];
  const BRT_SPUR = [[40, 56], [16, 60]];
  // 주요 도로 (개략)
  const ROADS = [
    [[20, 40], [88, 40]], [[20, 66], [84, 66]], [[40, 12], [44, 86]], [[62, 12], [66, 84]], [[24, 12], [22, 74]]
  ];

  function render(el) {
    let s = '';
    // 바탕
    s += `<rect x="0" y="0" width="1600" height="900" fill="${C.ground}"/>`;
    s += poly([[-10, -6], [110, -6], [110, 106], [-10, 106]], C.ground, C.groundEdge);
    // 아라뱃길·굴포천
    s += poly(ARA, C.water, C.waterD);
    s += label(50, 3, 0, '경인아라뱃길', 'lbl-water');
    s += poly(GULPO, C.water, C.waterD);
    s += label(94, 72, 0, '굴포천', 'lbl-water');
    // 지구 경계
    s += poly(SITE, C.site, '#8a7f6a', 'stroke-width="2" stroke-dasharray="9 5"');
    // 산단 용지
    s += poly(IND, '#cfe0ef', '#6a8aa8', 'stroke-width="1.2"');
    // 중심상업 용지
    s += poly(COM, '#f8e6b8', '#b8923c', 'stroke-width="1"');
    // 선형공원(계양벼리)
    LINEAR.forEach(l => { s += line(l, C.parkD, 11, 'stroke-linecap="round" opacity=".85"'); });
    // 도로
    ROADS.forEach(r => { s += line(r, C.road, 4, 'opacity=".9"'); });
    // 공원 (근린공원 몇 곳, 개략)
    [[36, 44, 6, 5], [76, 48, 7, 6], [30, 78, 6, 5]].forEach(p => {
      s += poly([[p[0], p[1]], [p[0] + p[2], p[1]], [p[0] + p[2], p[1] + p[3]], [p[0], p[1] + p[3]]], C.park, C.parkD);
    });
    // 철도
    s += line(AREX, C.rail, 5); s += line(AREX, '#fff', 1.5, 'stroke-dasharray="6 6"');
    s += line(LINE1, C.rail, 5); s += line(LINE1, '#8fd0ff', 1.5, 'stroke-dasharray="6 6"');
    // BRT (계획)
    s += line(BRT_MAIN, C.brt, 3, 'stroke-dasharray="8 6" opacity=".9"');
    s += line(BRT_SPUR, C.brt, 3, 'stroke-dasharray="8 6" opacity=".9"');

    // 건물: 뒤(북쪽, x+y 작은 것)부터 그리기
    const draw = [];
    IND_BLD.forEach(b => draw.push({ k: b[0] + b[1], f: () => box(b[0], b[1], b[2], b[3], b[4], C.indTop, C.indL, C.indR, '') }));
    BLOCKS.forEach(b => {
      const top = b.com ? C.comTop : (b.conf === 'C' ? C.resTop : C.resGTop);
      const l = b.com ? C.comL : (b.conf === 'C' ? C.resL : C.resGL);
      const r = b.com ? C.comR : (b.conf === 'C' ? C.resR : C.resGR);
      // 단지 바닥
      draw.push({ k: b.x + b.y - 0.5, f: () => poly([[b.x - .6, b.y - .6], [b.x + b.w + .6, b.y - .6], [b.x + b.w + .6, b.y + b.d + .6], [b.x - .6, b.y + b.d + .6]], b.conf === 'C' ? '#f7dccd' : '#ece4dc', b.conf === 'C' ? '#b57a62' : '#a9948a', b.conf === 'L' ? 'stroke-dasharray="4 3"' : '') });
      // 동 배치 (격자)
      const cols = Math.ceil(Math.sqrt(b.n)), rows = Math.ceil(b.n / cols);
      const cw = b.w / cols, cd = b.d / rows;
      let k = 0;
      for (let r2 = 0; r2 < rows; r2++) for (let c2 = 0; c2 < cols && k < b.n; c2++, k++) {
        const bx = b.x + c2 * cw + cw * .18, by = b.y + r2 * cd + cd * .18;
        const bw = cw * .64, bd = cd * .64, bh = b.h + ((k * 7) % 3);
        draw.push({ k: bx + by, f: () => box(bx, by, bw, bd, bh, top, l, r, '') });
      }
    });
    SCHOOLS.forEach(sc => {
      draw.push({ k: sc.x + sc.y, f: () => box(sc.x, sc.y, 4, 3, 3, C.schTop, C.schL, C.schR, sc.conf === 'L' ? 'stroke-dasharray="3 2"' : '') });
    });
    draw.sort((a, b) => a.k - b.k).forEach(d => { s += d.f(); });

    // 역 표시
    STATIONS.forEach(st => {
      const [sx, sy] = P(st.x, st.y, 0);
      s += `<circle cx="${sx}" cy="${sy}" r="6" fill="#fff" stroke="${C.rail}" stroke-width="2.5"/>`;
      s += `<text x="${sx - 12}" y="${sy + 4}" class="lbl-station" text-anchor="end">${st.name}</text>`;
    });

    // 라벨
    s += label(60, 24, 22, '도시첨단산업단지 (계양 AX파크) 75.7만㎡', 'lbl-zone');
    s += label(60, 24, 6, '2026.8 산단계획 승인 · 입주기업 계약 0건 · 위치 개략', 'lbl-zone-sub');
    s += label(28, 60, 16, '중심상업·주상복합', 'lbl-zone-s');
    s += label(66, 31, 0, '계양벼리 선형공원 5개(개략)', 'lbl-park');
    s += label(78, 14, 0, 'S-BRT 계획 노선(개략·정류장 미확정) → 김포공항역', 'lbl-brt');
    s += label(74, 86, 0, 'S-BRT → 부천대장 · 부천종합운동장역', 'lbl-brt');
    s += label(58, 62, 0, '공동주택 블록군 (블록번호 미확인 · 개념적 표현)', 'lbl-generic');
    // 확인 블록 라벨
    s += label(34, 47, 22, 'A6 공공분양 663세대', 'lbl-block');
    s += label(26, 61, 24, 'AC3', 'lbl-block');
    s += label(32, 63, 24, 'AC4', 'lbl-block');
    s += label(30, 70, 18, 'A2 (2026.12 입주)', 'lbl-block');
    s += label(38.5, 72, 18, 'A3 신혼희망타운', 'lbl-block');
    s += label(29, 53.5, 6, '유·초·중 부지', 'lbl-school');
    // 핀 (민간분양 번호)
    s += pin(26, 61, 14, '1', 'pin-priv');   // AC3·AC4
    s += pin(34, 49.5, 12, 'A6', 'pin-pub');
    // 방위·인접지역
    s += `<g class="compass" transform="translate(1520,820)"><circle r="34" fill="#fff" stroke="#8a7f6a"/><g transform="rotate(60)"><polygon points="0,-28 8,6 0,0 -8,6" fill="#243040"/><text y="-33" text-anchor="middle" transform="rotate(0)">N</text></g><text y="52" text-anchor="middle">북쪽 = 우상단</text></g>`;
    s += label(-4, -6, 0, '↖ 검단신도시 (약 8~10km, 아라뱃길 북서측)', 'lbl-dir', 'start');
    s += label(106, 10, 0, '김포공항 · 서울 →', 'lbl-dir', 'start');
    s += label(98, 92, 0, '↘ 부천대장신도시', 'lbl-dir', 'start');
    s += label(2, 40, 0, '← 계양산 · 기존 시가지', 'lbl-dir', 'end');
    s += label(58, 96, 0, '↓ 서운산단 · 봉오대로 · 기존 시가지', 'lbl-dir');
    el.innerHTML = `<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="계양신도시 개념적 3D 조성도">${s}</svg>`;
  }
  window.renderGyeyangMap = render;
})();
