import {
  BRANCHES,
  BRANCHES_KO,
  ELEMENTS,
  GOD_GROUPS,
  Gender,
  HIDDEN_STEMS,
  Pillar,
  STEMS,
  STEMS_KO,
  Saju,
  TEN_GODS,
  fromSexagenary,
  lunarAt,
  mainStem,
  pillarHanja,
  pillarKo,
  sexagenary,
  tenGodOfBranch,
  tenGodOfStem,
} from "./saju";

// ── 십이운성 ────────────────────────────────────────────────

export const TWELVE_STAGES = ["장생", "목욕", "관대", "건록", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"];
/** 천간별 장생지 (양간 순행, 음간 역행) */
const JANGSAENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
export function twelveStage(stem: number, branch: number): string {
  const diff = stem % 2 === 0 ? branch - JANGSAENG[stem] : JANGSAENG[stem] - branch;
  return TWELVE_STAGES[((diff % 12) + 12) % 12];
}

// ── 합·충·형·파·해 ───────────────────────────────────────────

const STEM_HAP_ELEMENT = ["토", "금", "수", "목", "화"]; // 甲己 乙庚 丙辛 丁壬 戊癸
const SIX_HAP: [number, number, string][] = [
  [0, 1, "토"], [2, 11, "목"], [3, 10, "화"], [4, 9, "금"], [5, 8, "수"], [6, 7, "화"],
];
const SAMHAP: [number[], string][] = [
  [[8, 0, 4], "수"], [[11, 3, 7], "목"], [[2, 6, 10], "화"], [[5, 9, 1], "금"],
];
const BANGHAP: [number[], string][] = [
  [[2, 3, 4], "목"], [[5, 6, 7], "화"], [[8, 9, 10], "금"], [[11, 0, 1], "수"],
];
const pairIn = (pairs: number[][], a: number, b: number) => pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const HYEONG = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]];
const SELF_HYEONG = [4, 6, 9, 11];
const PA = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
const HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
const WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
const GWIMUN = [[0, 9], [1, 6], [2, 7], [3, 8], [4, 11], [5, 10]];

/** 두 천간 사이의 관계 */
export function stemPair(a: number, b: number): string[] {
  const out: string[] = [];
  if (a !== b && a % 5 === b % 5) out.push(`천간합(${STEM_HAP_ELEMENT[a % 5]})`);
  const lo = Math.min(a, b);
  if (Math.abs(a - b) === 6 && lo <= 3) out.push("천간충");
  return out;
}
/** 두 지지 사이의 관계 (해당하는 것 모두) */
export function branchPair(a: number, b: number): string[] {
  const out: string[] = [];
  const hap = SIX_HAP.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (hap) out.push(`육합(${hap[2]})`);
  if (a !== b) {
    const sam = SAMHAP.find(([g]) => g.includes(a) && g.includes(b));
    if (sam) out.push(`반합(${sam[1]})`);
  }
  if ((a + 6) % 12 === b) out.push("충");
  if (pairIn(HYEONG, a, b)) out.push("형");
  if (a === b && SELF_HYEONG.includes(a)) out.push("자형");
  if (pairIn(PA, a, b)) out.push("파");
  if (pairIn(HAE, a, b)) out.push("해");
  if (pairIn(WONJIN, a, b)) out.push("원진");
  if (pairIn(GWIMUN, a, b)) out.push("귀문");
  return out;
}

export type Relation = { between: string; kind: string; glyphs: string };

const POS = ["연", "월", "일", "시"];
/** 원국 안의 합충형파해 */
export function natalRelations(s: Saju): Relation[] {
  const ps = [s.year, s.month, s.day, s.hour];
  const out: Relation[] = [];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      const a = ps[i];
      const b = ps[j];
      if (!a || !b) continue;
      for (const kind of stemPair(a.stem, b.stem)) {
        out.push({ between: `${POS[i]}간·${POS[j]}간`, kind, glyphs: STEMS[a.stem] + STEMS[b.stem] });
      }
      for (const kind of branchPair(a.branch, b.branch)) {
        out.push({ between: `${POS[i]}지·${POS[j]}지`, kind, glyphs: BRANCHES[a.branch] + BRANCHES[b.branch] });
      }
    }
  }
  const branches = ps.filter((p): p is Pillar => !!p).map((p) => p.branch);
  for (const [group, el] of SAMHAP) {
    if (group.every((b) => branches.includes(b))) out.push({ between: "지지", kind: `삼합(${el}국)`, glyphs: group.map((b) => BRANCHES[b]).join("") });
  }
  for (const [group, el] of BANGHAP) {
    if (group.every((b) => branches.includes(b))) out.push({ between: "지지", kind: `방합(${el}국)`, glyphs: group.map((b) => BRANCHES[b]).join("") });
  }
  return out;
}

// ── 신살 ────────────────────────────────────────────────────

/** 일주 기준 공망 지지 두 개 */
export function gongmang(day: Pillar): number[] {
  const start = sexagenary(day) - (sexagenary(day) % 10);
  return [(start + 10) % 12, (start + 11) % 12];
}

const CHEONEUL: number[][] = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [5, 3], [5, 3]];
const MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
const YANGIN: Record<number, number> = { 0: 3, 2: 6, 4: 6, 6: 9, 8: 0 };
/** 삼합 그룹(지지 % 4) → 역마, 도화, 화개 지지 */
const YEOKMA: Record<number, number> = { 0: 2, 2: 8, 1: 11, 3: 5 };
const DOHWA: Record<number, number> = { 0: 9, 2: 3, 1: 6, 3: 0 };
const HWAGAE: Record<number, number> = { 0: 4, 2: 10, 1: 1, 3: 7 };
const GOEGANG = ["庚辰", "庚戌", "壬辰", "戊戌"];
const BAEKHO = ["甲辰", "乙未", "丙戌", "丁丑", "戊辰", "壬戌", "癸丑"];
/** 월덕귀인: 월지 삼합 그룹 → 천간 */
const WOLDEOK: Record<number, number> = { 2: 2, 0: 8, 3: 0, 1: 6 };
/** 천덕귀인: 월지 → 천간(s) 또는 지지(b) */
const CHEONDEOK: Record<number, ["s" | "b", number]> = {
  2: ["s", 3], 3: ["b", 8], 4: ["s", 8], 5: ["s", 7], 6: ["b", 11], 7: ["s", 0],
  8: ["s", 9], 9: ["b", 2], 10: ["s", 2], 11: ["s", 1], 0: ["b", 5], 1: ["s", 6],
};

export type Sinsal = { name: string; where: string; meaning: string };

const MEANINGS: Record<string, string> = {
  천을귀인: "어려울 때 돕는 사람이 나타나는 귀한 기운",
  천덕귀인: "하늘의 덕으로 흉을 덜어 주는 기운",
  월덕귀인: "주변의 덕과 보호를 받는 기운",
  문창귀인: "배움·글·표현에 재능이 있는 기운",
  역마살: "이동·변화·해외와 인연이 많은 기운",
  도화살: "사람을 끄는 매력과 인기의 기운",
  화개살: "예술·종교·학문에 깊이 몰입하는 기운",
  양인살: "강한 추진력과 승부욕, 다만 과격해지기 쉬운 기운",
  괴강살: "카리스마와 결단력이 강한 기운",
  백호살: "기세가 세고 급한 변화를 겪기 쉬운 기운",
  공망: "그 자리의 기운이 비어 힘이 덜 실리는 자리",
};

export function sinsals(s: Saju): Sinsal[] {
  const ps = [s.year, s.month, s.day, s.hour];
  const dm = s.day.stem;
  const found = new Map<string, string[]>();
  const add = (name: string, where: string) => found.set(name, [...(found.get(name) ?? []), where]);

  ps.forEach((p, i) => {
    if (!p) return;
    const pos = POS[i];
    if (CHEONEUL[dm].includes(p.branch)) add("천을귀인", `${pos}지`);
    if (MUNCHANG[dm] === p.branch) add("문창귀인", `${pos}지`);
    if (YANGIN[dm] === p.branch) add("양인살", `${pos}지`);
    if (BAEKHO.includes(pillarHanja(p))) add("백호살", `${pos}주`);
    if (WOLDEOK[s.month.branch % 4] === p.stem) add("월덕귀인", `${pos}간`);
    const cd = CHEONDEOK[s.month.branch];
    if (cd[0] === "s" ? cd[1] === p.stem : cd[1] === p.branch && i !== 1) add("천덕귀인", cd[0] === "s" ? `${pos}간` : `${pos}지`);
    // 역마·도화·화개: 연지 또는 일지를 기준으로 다른 자리에서 찾습니다.
    for (const [baseIdx, base] of [[0, s.year.branch], [2, s.day.branch]] as const) {
      if (i === baseIdx) continue;
      const g = base % 4;
      if (YEOKMA[g] === p.branch) add("역마살", `${pos}지`);
      if (DOHWA[g] === p.branch) add("도화살", `${pos}지`);
      if (HWAGAE[g] === p.branch) add("화개살", `${pos}지`);
    }
    if (i !== 2 && gongmang(s.day).includes(p.branch)) add("공망", `${pos}지`);
  });
  if (GOEGANG.includes(pillarHanja(s.day))) add("괴강살", "일주");

  return [...found.entries()].map(([name, where]) => ({
    name,
    where: [...new Set(where)].join("·"),
    meaning: MEANINGS[name],
  }));
}

// ── 격국 ────────────────────────────────────────────────────

export type Gyeokguk = { name: string; basis: string };

export function gyeokguk(s: Saju): Gyeokguk {
  const dm = s.day.stem;
  const mb = s.month.branch;
  const main = mainStem(mb);
  const mainGod = tenGodOfStem(dm, main);
  if (mainGod === 0) return { name: "건록격", basis: `월지 ${BRANCHES[mb]}의 본기가 일간과 같은 비견입니다.` };
  if (mainGod === 1) {
    return dm % 2 === 0
      ? { name: "양인격", basis: `월지 ${BRANCHES[mb]}의 본기가 겁재(양인)입니다.` }
      : { name: "월겁격", basis: `월지 ${BRANCHES[mb]}의 본기가 겁재입니다.` };
  }
  const shown = [s.year.stem, s.month.stem, s.hour?.stem];
  const hidden = [...HIDDEN_STEMS[mb]].reverse().map(([stem]) => stem);
  // 왕지(子午卯酉) 월은 본기로 격을 잡고, 그 밖의 월은 투출한 지장간(정기 → 중기 → 여기 순)을 봅니다.
  const out = [0, 3, 6, 9].includes(mb)
    ? undefined
    : hidden.find((stem) => shown.includes(stem) && tenGodOfStem(dm, stem) > 1);
  const pick = out ?? main;
  const god = TEN_GODS[tenGodOfStem(dm, pick)];
  return {
    name: `${god === "편관" ? "편관(칠살)" : god}격`,
    basis:
      out !== undefined
        ? `월지 ${BRANCHES[mb]}의 지장간 ${STEMS[pick]}(${STEMS_KO[pick]})가 천간에 투출해 격을 이룹니다.`
        : `월지 ${BRANCHES[mb]}의 본기 ${STEMS[pick]}(${STEMS_KO[pick]}) 기준입니다.`,
  };
}

// ── 대운·세운·월운 ────────────────────────────────────────────

const YEAR_MS = 365.2422 * 86400000;

export type Daeun = { pillar: Pillar; startAge: number; startYear: number; endYear: number };
export type DaeunInfo = {
  forward: boolean;
  /** 대운수 (전통 표기, 3일 = 1년) */
  number: number;
  /** 첫 대운이 시작되는 만 나이 (소수) */
  startAgeExact: number;
  list: Daeun[];
};

export function daeun(s: Saju, gender: Gender): DaeunInfo {
  const yangYear = s.year.stem % 2 === 0;
  const forward = (gender === "M") === yangYear;
  const lunar = lunarAt(s.birthUTC);
  const jie = (forward ? lunar.getNextJie() : lunar.getPrevJie()).getSolar();
  const jieUTC =
    Date.UTC(jie.getYear(), jie.getMonth() - 1, jie.getDay(), jie.getHour(), jie.getMinute(), jie.getSecond()) - 8 * 3600000;
  const days = Math.abs(jieUTC - s.birthUTC) / 86400000;
  const startAgeExact = days / 3;
  const base = sexagenary(s.month);
  const list: Daeun[] = Array.from({ length: 10 }, (_, i) => {
    const startMs = s.birthUTC + (startAgeExact + i * 10) * YEAR_MS;
    const startYear = new Date(startMs + 9 * 3600000).getUTCFullYear();
    return {
      pillar: fromSexagenary(base + (forward ? i + 1 : -(i + 1)) + 60),
      startAge: Math.round(startAgeExact) + i * 10,
      startYear,
      endYear: startYear + 9,
    };
  });
  return { forward, number: Math.max(1, Math.round(startAgeExact)), startAgeExact, list };
}

/** 해당 양력 연도(입춘 이후)의 세운 간지 */
export const yearPillar = (year: number): Pillar => fromSexagenary((((year - 4) % 60) + 60) % 60);

/** 지금 시점의 세운·월운 간지 (절기 기준) */
export function currentLuck(now = Date.now()): { year: Pillar; month: Pillar; sajuYear: number } {
  const ec = lunarAt(now).getEightChar();
  const year = { stem: STEMS.indexOf(ec.getYear()[0]), branch: BRANCHES.indexOf(ec.getYear()[1]) };
  const month = { stem: STEMS.indexOf(ec.getMonth()[0]), branch: BRANCHES.indexOf(ec.getMonth()[1]) };
  const civil = new Date(now + 9 * 3600000).getUTCFullYear();
  const sajuYear = sexagenary(yearPillar(civil)) === sexagenary(year) ? civil : civil - 1;
  return { year, month, sajuYear };
}

export type LuckReading = {
  pillar: Pillar;
  /** 천간 십성 인덱스 (0~9) */
  god: number;
  stemGod: string;
  branchGod: string;
  stage: string;
  /** 원국과의 합충형파해 */
  relations: string[];
  /** 용신·희신·기신 여부 */
  tone: "용신" | "희신" | "기신" | null;
};

/** 운(대운·세운·월운·일진)의 간지를 원국에 대입해 읽습니다. */
export function readLuck(s: Saju, luck: Pillar): LuckReading {
  const dm = s.day.stem;
  const relations: string[] = [];
  const ps = [s.year, s.month, s.day, s.hour];
  ps.forEach((p, i) => {
    if (!p) return;
    for (const k of stemPair(luck.stem, p.stem)) relations.push(`${POS[i]}간 ${STEMS[p.stem]}과 ${k}`);
    for (const k of branchPair(luck.branch, p.branch)) relations.push(`${POS[i]}지 ${BRANCHES[p.branch]}와 ${k}`);
  });
  if (gongmang(s.day).includes(luck.branch)) relations.push("공망에 해당");
  const el = Math.floor(luck.stem / 2);
  const tone = el === s.yong.yong ? "용신" : el === s.yong.hee ? "희신" : el === s.yong.gi ? "기신" : null;
  return {
    pillar: luck,
    god: tenGodOfStem(dm, luck.stem),
    stemGod: TEN_GODS[tenGodOfStem(dm, luck.stem)],
    branchGod: TEN_GODS[tenGodOfBranch(dm, luck.branch)],
    stage: twelveStage(dm, luck.branch),
    relations,
    tone,
  };
}

/** 한 해 열두 달의 월운 (그 해 2월부터 다음 해 1월까지, 절기 기준) */
export function monthsOfYear(s: Saju, year: number): { label: string; reading: LuckReading }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(year, 1 + i, 15, 3));
    const gz = lunarAt(d.getTime()).getEightChar().getMonth();
    const pillar = { stem: STEMS.indexOf(gz[0]), branch: BRANCHES.indexOf(gz[1]) };
    return { label: `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월`, reading: readLuck(s, pillar) };
  });
}

/** 현재 대운 (없으면 아직 대운 전) */
export function currentDaeun(info: DaeunInfo, s: Saju, now = Date.now()): Daeun | null {
  const age = (now - s.birthUTC) / YEAR_MS;
  const idx = Math.floor((age - info.startAgeExact) / 10);
  return idx >= 0 && idx < info.list.length ? info.list[idx] : null;
}

// ── AI 상담·화면 공용 요약 ─────────────────────────────────────

const hiddenText = (branch: number) => HIDDEN_STEMS[branch].map(([stem]) => STEMS[stem]).join("");
export const luckText = (r: LuckReading) =>
  `${pillarHanja(r.pillar)}(${pillarKo(r.pillar)}) — 천간 ${r.stemGod}, 지지 ${r.branchGod}, 십이운성 ${r.stage}` +
  (r.tone ? `, 천간이 ${r.tone} 오행` : "") +
  (r.relations.length ? `, 원국과: ${r.relations.join("; ")}` : "");

/** 사주 전체를 글로 풀어 씁니다. (AI 상담 근거 자료) */
export function describeSaju(s: Saju, gender: Gender, now = Date.now()): string {
  const dm = s.day.stem;
  const cols: [string, Pillar | null][] = [["연주", s.year], ["월주", s.month], ["일주", s.day], ["시주", s.hour]];
  const lines: string[] = [];
  for (const [label, p] of cols) {
    if (!p) {
      lines.push(`${label}: 미상(태어난 시각 모름)`);
      continue;
    }
    const stemGod = label === "일주" ? "일간(나)" : TEN_GODS[tenGodOfStem(dm, p.stem)];
    lines.push(
      `${label} ${pillarHanja(p)}(${pillarKo(p)}): 천간 ${stemGod}, 지지 ${TEN_GODS[tenGodOfBranch(dm, p.branch)]}, 지장간 ${hiddenText(p.branch)}, 십이운성 ${twelveStage(dm, p.branch)}`,
    );
  }
  lines.push(`일간: ${STEMS[dm]}(${STEMS_KO[dm]}, ${ELEMENTS[Math.floor(dm / 2)]})`);
  lines.push(`오행 글자 수: ${ELEMENTS.map((e, i) => `${e} ${s.elements[i]}`).join(", ")}`);
  lines.push(`십성 세력(지장간·자리 가중): ${GOD_GROUPS.map((g, i) => `${g} ${s.groups[i]}%`).join(", ")}`);
  lines.push(
    `신강약: ${s.strength.label} (돕는 세력 ${s.strength.score}%, 득령 ${s.strength.deukryeong ? "O" : "X"}, 득지 ${s.strength.deukji ? "O" : "X"}, 득세 ${s.strength.deukse ? "O" : "X"})`,
  );
  lines.push(
    `억부용신: ${ELEMENTS[s.yong.yong]}(${GOD_GROUPS[s.yong.yongGroup]}), 희신 ${ELEMENTS[s.yong.hee]}, 기신 ${ELEMENTS[s.yong.gi]}. ${s.yong.reason}` +
      (s.yong.johu !== null ? ` 조후로는 ${ELEMENTS[s.yong.johu]}가 필요한 계절에 태어났습니다.` : ""),
  );
  const g = gyeokguk(s);
  lines.push(`격국: ${g.name} (${g.basis})`);
  const rel = natalRelations(s);
  lines.push(`원국의 합충형파해: ${rel.length ? rel.map((r) => `${r.between} ${r.glyphs} ${r.kind}`).join(", ") : "없음"}`);
  const ss = sinsals(s);
  lines.push(`신살: ${ss.length ? ss.map((x) => `${x.name}(${x.where})`).join(", ") : "없음"}`);
  lines.push(`공망: ${gongmang(s.day).map((b) => BRANCHES[b] + `(${BRANCHES_KO[b]})`).join(", ")}`);

  const info = daeun(s, gender);
  lines.push(
    `대운: ${info.forward ? "순행" : "역행"}, 대운수 ${info.number}${s.timeKnown ? "" : " (시각 미상이라 근사값)"}. ` +
      info.list.slice(0, 9).map((d) => `${d.startYear}~${d.endYear} ${pillarHanja(d.pillar)}`).join(" / "),
  );
  const cur = currentDaeun(info, s, now);
  if (cur) lines.push(`현재 대운(${cur.startYear}~${cur.endYear}): ${luckText(readLuck(s, cur.pillar))}`);
  else lines.push("현재는 첫 대운이 시작되기 전입니다.");
  const luck = currentLuck(now);
  lines.push(`올해 세운(${luck.sajuYear}년): ${luckText(readLuck(s, luck.year))}`);
  lines.push(`내년 세운(${luck.sajuYear + 1}년): ${luckText(readLuck(s, yearPillar(luck.sajuYear + 1)))}`);
  lines.push(`이번 달 월운: ${luckText(readLuck(s, luck.month))}`);
  return lines.join("\n");
}
