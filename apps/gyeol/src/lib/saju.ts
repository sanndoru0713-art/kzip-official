import { Lunar, Solar } from "lunar-typescript";
import { lunarToSolarKR } from "./lunar-kr";

export const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const STEMS_KO = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
export const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
export const BRANCHES_KO = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
export const ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];

/** 오행: 0 목, 1 화, 2 토, 3 금, 4 수 */
export const ELEMENTS = ["목", "화", "토", "금", "수"];
/** 오행 이름 뒤에 붙는 조사 (받침: 목·금) */
const hasBatchim = (el: number) => el === 0 || el === 3;
export const elWith = (el: number) => ELEMENTS[el] + (hasBatchim(el) ? "과" : "와");
export const elSubj = (el: number) => ELEMENTS[el] + (hasBatchim(el) ? "이" : "가");
export const ELEMENTS_HANJA = ["木", "火", "土", "金", "水"];
export const ELEMENT_COLORS = ["#3F7D62", "#B8503F", "#A8823A", "#7B746C", "#3F6198"];
export const ELEMENT_TINTS = ["#E6EFE8", "#F6E6E1", "#F3EBD8", "#EDEAE5", "#E4EAF3"];
const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

/**
 * 지장간 [천간, 일수] — 여기 → (중기) → 정기 순. 마지막이 정기(본기)입니다.
 * 한국에서 통용되는 월률분야 기준.
 */
export const HIDDEN_STEMS: [number, number][][] = [
  [[8, 10], [9, 20]], // 子 壬癸
  [[9, 9], [7, 3], [5, 18]], // 丑 癸辛己
  [[4, 7], [2, 7], [0, 16]], // 寅 戊丙甲
  [[0, 10], [1, 20]], // 卯 甲乙
  [[1, 9], [9, 3], [4, 18]], // 辰 乙癸戊
  [[4, 7], [6, 7], [2, 16]], // 巳 戊庚丙
  [[2, 10], [5, 9], [3, 11]], // 午 丙己丁
  [[3, 9], [1, 3], [5, 18]], // 未 丁乙己
  [[4, 7], [8, 7], [6, 16]], // 申 戊壬庚
  [[6, 10], [7, 20]], // 酉 庚辛
  [[7, 9], [3, 3], [4, 18]], // 戌 辛丁戊
  [[4, 7], [0, 7], [8, 16]], // 亥 戊甲壬
];
export const mainStem = (branch: number) => HIDDEN_STEMS[branch][HIDDEN_STEMS[branch].length - 1][0];

export const TEN_GODS = ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"];
/** 십성 묶음: 0 비겁, 1 식상, 2 재성, 3 관성, 4 인성 */
export const GOD_GROUPS = ["비겁", "식상", "재성", "관성", "인성"];

/** 출생지 경도 (지역 평균태양시 보정용) */
export const CITIES: Record<string, number> = {
  서울: 126.98, 인천: 126.71, 수원: 127.03, 춘천: 127.73, 강릉: 128.88, 대전: 127.38, 세종: 127.29, 청주: 127.49,
  대구: 128.6, 포항: 129.37, 부산: 129.08, 울산: 129.31, 창원: 128.68, 광주: 126.85, 전주: 127.15, 목포: 126.39,
  제주: 126.53, 평양: 125.75,
};

export type Gender = "M" | "F";

export type Profile = {
  id: string;
  name: string;
  gender: Gender;
  calendar: "solar" | "lunar";
  leap: boolean;
  year: number;
  month: number;
  day: number;
  /** 태어난 시각(시계 시각)을 모르면 null */
  hour: number | null;
  minute: number | null;
  /** 출생지. CITIES의 키. "none"이면 경도 보정을 하지 않습니다. 없으면 서울. */
  city?: string;
  /** 야자시 적용: true면 자정에 일주가 바뀌고, false(기본)면 23시에 다음 날 일주로 넘어갑니다. */
  lateZi?: boolean;
  relation?: string;
};

export type Pillar = { stem: number; branch: number };

export type Strength = {
  /** 일간을 돕는 세력(비겁+인성)의 비중 0~100 */
  score: number;
  label: "극신약" | "신약" | "중화" | "신강" | "극신강";
  /** 득령: 월지 본기가 비겁·인성 */
  deukryeong: boolean;
  /** 득지: 일지 본기가 비겁·인성 */
  deukji: boolean;
  /** 득세: 월지·일지를 뺀 나머지에서 돕는 세력이 절반 이상 */
  deukse: boolean;
};

export type Yong = {
  /** 용신·희신·기신의 오행 */
  yong: number;
  hee: number;
  gi: number;
  /** 용신·희신의 십성 묶음 인덱스 */
  yongGroup: number;
  heeGroup: number;
  reason: string;
  /** 조후상 필요한 오행 (겨울 生 화, 여름 生 수). 해당 없으면 null */
  johu: number | null;
};

export type Saju = {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  /** 양력 생일 (입력한 시계 기준) */
  solar: { year: number; month: number; day: number };
  /** 출생 순간 (UTC ms). 시각 미상이면 정오로 가정 */
  birthUTC: number;
  timeKnown: boolean;
  /** 일주·시주 판정에 쓴 시각과 보정 내역 */
  clock: { hour: number; minute: number; dst: boolean; offsetMin: number; note: string } | null;
  /** 오행별 글자 수 (목화토금수) */
  elements: number[];
  weakest: number;
  strongest: number;
  /** 십성 묶음별 세력 비중 (지장간·자리 가중치 반영, 합 100) */
  groups: number[];
  strength: Strength;
  yong: Yong;
};

export const stemElement = (stem: number) => Math.floor(stem / 2);
export const branchElement = (branch: number) => BRANCH_ELEMENT[branch];
/** 60갑자 순번 (甲子 = 0) */
export const sexagenary = (p: Pillar) => (((6 * p.stem - 5 * p.branch) % 60) + 60) % 60;
export const fromSexagenary = (n: number): Pillar => ({ stem: ((n % 10) + 10) % 10, branch: ((n % 12) + 12) % 12 });

export function parseGanZhi(gz: string): Pillar {
  const stem = STEMS.indexOf(gz[0]);
  const branch = BRANCHES.indexOf(gz[1]);
  if (stem < 0 || branch < 0) throw new Error(`간지를 해석할 수 없습니다: ${gz}`);
  return { stem, branch };
}

export const pillarHanja = (p: Pillar) => STEMS[p.stem] + BRANCHES[p.branch];
export const pillarKo = (p: Pillar) => STEMS_KO[p.stem] + BRANCHES_KO[p.branch];

/** 일간(day stem) 기준 다른 천간의 십성 인덱스 */
export function tenGodOfStem(dayStem: number, other: number): number {
  const rel = (stemElement(other) - stemElement(dayStem) + 5) % 5;
  const samePolarity = dayStem % 2 === other % 2;
  return rel * 2 + (samePolarity ? 0 : 1);
}
export const tenGodOfBranch = (dayStem: number, branch: number) => tenGodOfStem(dayStem, mainStem(branch));
const groupOf = (dayStem: number, other: number) => (stemElement(other) - stemElement(dayStem) + 5) % 5;

/** 지지 관계 (가장 강한 것 하나) */
export type BranchRelation = "육합" | "삼합" | "충" | "같음" | null;
const SIX_HARMONY: Record<number, number> = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };

export function branchRelation(a: number, b: number): BranchRelation {
  if (a === b) return "같음";
  if ((a + 6) % 12 === b) return "충";
  if (SIX_HARMONY[a] === b) return "육합";
  if (a % 4 === b % 4) return "삼합";
  return null;
}

export type StemRelation = "합" | "충" | null;
export function stemRelation(a: number, b: number): StemRelation {
  if (a !== b && a % 5 === b % 5) return "합";
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (hi - lo === 6 && lo <= 3) return "충"; // 甲庚 乙辛 丙壬 丁癸
  return null;
}

// ── 시간 보정 ────────────────────────────────────────────────

const HOUR = 3600000;
const seoulFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});
/** 해당 순간 한국 시계가 UTC보다 얼마나 빠른지 (ms). 표준시 변경·서머타임 이력 포함 */
function seoulOffset(ts: number): number {
  const p: Record<string, number> = {};
  for (const part of seoulFmt.formatToParts(ts)) if (part.type !== "literal") p[part.type] = Number(part.value);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ts;
}
/** 한국 시계 시각 → UTC */
function seoulWallToUTC(y: number, m: number, d: number, h: number, mi: number): number {
  const wall = Date.UTC(y, m - 1, d, h, mi);
  let utc = wall - seoulOffset(wall - 9 * HOUR);
  utc = wall - seoulOffset(utc);
  return utc;
}
const clockParts = (ms: number) => {
  const d = new Date(ms);
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()] as const;
};
/** 절기 판정용: UTC 순간 → 라이브러리가 쓰는 동경 120도 시계의 음력 객체 */
export function lunarAt(utc: number): Lunar {
  const [y, m, d, h, mi] = clockParts(utc + 8 * HOUR);
  return Solar.fromYmdHms(y, m, d, h, mi, 0).getLunar();
}

// ── 신강·신약, 용신 ───────────────────────────────────────────

function analyzeStrength(year: Pillar, month: Pillar, day: Pillar, hour: Pillar | null) {
  const dm = day.stem;
  const groups = [0, 0, 0, 0, 0];
  const addStem = (stem: number, w: number) => (groups[groupOf(dm, stem)] += w);
  const addBranch = (branch: number, w: number) => {
    const total = HIDDEN_STEMS[branch].reduce((a, [, days]) => a + days, 0);
    for (const [stem, days] of HIDDEN_STEMS[branch]) addStem(stem, (w * days) / total);
  };
  // 자리 가중치: 월지 30, 일지 15, 시지 15, 연지 10, 천간 각 10 (일간 제외)
  addStem(year.stem, 10);
  addStem(month.stem, 10);
  addBranch(year.branch, 10);
  addBranch(month.branch, 30);
  addBranch(day.branch, 15);
  let outer = 20; // 월지·일지 밖의 가중치 합 (연간, 월간, 연지 … )
  let outerHelp = 0;
  const helps = (stem: number) => [0, 4].includes(groupOf(dm, stem));
  if (helps(year.stem)) outerHelp += 10;
  if (helps(month.stem)) outerHelp += 10;
  outer += 10;
  if (helps(mainStem(year.branch))) outerHelp += 10;
  if (hour) {
    addStem(hour.stem, 10);
    addBranch(hour.branch, 15);
    outer += 25;
    if (helps(hour.stem)) outerHelp += 10;
    if (helps(mainStem(hour.branch))) outerHelp += 15;
  }
  const sum = groups.reduce((a, b) => a + b, 0);
  const pct = groups.map((g) => (g / sum) * 100);
  const score = Math.round(pct[0] + pct[4]);
  const label: Strength["label"] =
    score >= 70 ? "극신강" : score >= 55 ? "신강" : score >= 45 ? "중화" : score >= 30 ? "신약" : "극신약";
  const strength: Strength = {
    score,
    label,
    deukryeong: helps(mainStem(month.branch)),
    deukji: helps(mainStem(day.branch)),
    deukse: outerHelp * 2 >= outer,
  };

  const de = stemElement(dm);
  let yongGroup: number;
  let heeGroup: number;
  let reason: string;
  if (score >= 50) {
    if (pct[4] > pct[0]) {
      yongGroup = 2;
      heeGroup = 1;
      reason = "인성이 많아 일간이 강하므로, 인성을 눌러 주는 재성을 용신으로 봅니다.";
    } else if (pct[3] === 0 && pct[1] > 0) {
      yongGroup = 1;
      heeGroup = 2;
      reason = "비겁이 많아 일간이 강한데 관성이 없으므로, 기운을 덜어 주는 식상을 용신으로 봅니다.";
    } else {
      yongGroup = 3;
      heeGroup = 2;
      reason = "비겁이 많아 일간이 강하므로, 일간을 다스리는 관성을 용신으로 봅니다.";
    }
  } else {
    const enemy = [1, 2, 3].reduce((a, b) => (pct[b] > pct[a] ? b : a));
    if (enemy === 2) {
      yongGroup = 0;
      heeGroup = 4;
      reason = "재성이 많아 일간이 약하므로, 일간과 같은 편인 비겁을 용신으로 봅니다.";
    } else {
      yongGroup = 4;
      heeGroup = 0;
      reason = `${GOD_GROUPS[enemy]}이 많아 일간이 약하므로, 일간을 낳아 주는 인성을 용신으로 봅니다.`;
    }
  }
  const yongEl = (de + yongGroup) % 5;
  const mb = month.branch;
  const yong: Yong = {
    yong: yongEl,
    hee: (de + heeGroup) % 5,
    gi: (yongEl + 3) % 5,
    yongGroup,
    heeGroup,
    reason,
    johu: [11, 0, 1].includes(mb) ? 1 : [5, 6, 7].includes(mb) ? 4 : null,
  };
  return { groups: pct.map((p) => Math.round(p)), strength, yong };
}

// ── 사주 계산 ────────────────────────────────────────────────

/**
 * 사주 계산.
 * - 연주·월주: 출생 순간을 UTC로 바꿔 절입 시각과 비교 (한국 표준시 변경·서머타임 이력 반영)
 * - 일주·시주: 출생지 경도로 지역 평균태양시를 구해 판정. 출생지를 "none"으로 두면 시계 시각(서머타임만 제거)
 * - 자시: 기본은 23시에 다음 날 일주로 넘어가고, lateZi(야자시)면 자정에 넘어갑니다
 * - 시각 미상: 시주는 비우고 연·월 판정에는 정오를 사용
 * 한계: 균시차(연중 ±16분)는 반영하지 않습니다. 해외 출생은 지원하지 않습니다.
 */
export function computeSaju(p: Profile): Saju {
  let sy = p.year;
  let sm = p.month;
  let sd = p.day;
  if (p.calendar === "lunar") {
    const solar = lunarToSolarKR(p.year, p.month, p.day, p.leap);
    sy = solar.year;
    sm = solar.month;
    sd = solar.day;
  }
  const check = new Date(Date.UTC(sy, sm - 1, sd));
  if (check.getUTCFullYear() !== sy || check.getUTCMonth() !== sm - 1 || check.getUTCDate() !== sd) {
    throw new Error("존재하지 않는 날짜입니다.");
  }

  const timeKnown = p.hour !== null;
  const wallHour = p.hour ?? 12;
  const wallMinute = p.minute ?? 0;
  const birthUTC = seoulWallToUTC(sy, sm, sd, wallHour, wallMinute);

  const term = lunarAt(birthUTC).getEightChar();
  const year = parseGanZhi(term.getYear());
  const month = parseGanZhi(term.getMonth());

  let day: Pillar;
  let hour: Pillar | null = null;
  let clock: Saju["clock"] = null;
  if (!timeKnown) {
    day = parseGanZhi(Solar.fromYmd(sy, sm, sd).getLunar().getDayInGanZhi());
  } else {
    const offset = seoulOffset(birthUTC);
    const dst = offset === 10 * HOUR || offset === 9.5 * HOUR;
    const city = p.city ?? "서울";
    const lon = CITIES[city];
    let localMs: number;
    let note: string;
    if (lon !== undefined) {
      localMs = birthUTC + lon * 4 * 60000;
      note = `${city}(동경 ${lon.toFixed(1)}°) 평균태양시`;
    } else {
      localMs = birthUTC + offset - (dst ? HOUR : 0);
      note = "시계 시각 그대로";
    }
    if (dst) note += ", 서머타임 1시간 제거";
    const [y, m, d, h, mi] = clockParts(localMs);
    const ec = Solar.fromYmdHms(y, m, d, h, mi, 0).getLunar().getEightChar();
    ec.setSect(p.lateZi ? 2 : 1);
    day = parseGanZhi(ec.getDay());
    hour = parseGanZhi(ec.getTime());
    const wallMs = Date.UTC(sy, sm - 1, sd, wallHour, wallMinute);
    clock = { hour: h, minute: mi, dst, offsetMin: Math.round((localMs - wallMs) / 60000), note };
  }

  const elements = [0, 0, 0, 0, 0];
  for (const pillar of [year, month, day, hour]) {
    if (!pillar) continue;
    elements[stemElement(pillar.stem)]++;
    elements[branchElement(pillar.branch)]++;
  }

  return {
    year,
    month,
    day,
    hour,
    solar: { year: sy, month: sm, day: sd },
    birthUTC,
    timeKnown,
    clock,
    elements,
    weakest: elements.indexOf(Math.min(...elements)),
    strongest: elements.indexOf(Math.max(...elements)),
    ...analyzeStrength(year, month, day, hour),
  };
}

export function safeSaju(p: Profile): Saju | null {
  try {
    return computeSaju(p);
  } catch {
    return null;
  }
}

/** 특정 양력 날짜의 일진 */
export function dayPillar(year: number, month: number, day: number): Pillar {
  return parseGanZhi(Solar.fromYmd(year, month, day).getLunar().getDayInGanZhi());
}
