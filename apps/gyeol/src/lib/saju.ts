import { Lunar, Solar } from "lunar-typescript";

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
export const ELEMENT_COLORS = ["#1F9D57", "#F04452", "#D99A1C", "#6B7684", "#3B74E6"];
export const ELEMENT_TINTS = ["#E6F6EC", "#FEECEE", "#FCF3DD", "#EEF0F3", "#E7EFFD"];
const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
/** 지지의 본기(정기) 천간 — 십성 계산에 사용 */
const BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];

export const TEN_GODS = ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"];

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
  /** 태어난 시각을 모르면 null */
  hour: number | null;
  minute: number | null;
  relation?: string;
};

export type Pillar = { stem: number; branch: number };

export type Saju = {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  /** 양력 생일 */
  solar: { year: number; month: number; day: number };
  /** 오행별 글자 수 (목화토금수) */
  elements: number[];
  weakest: number;
  strongest: number;
};

export const stemElement = (stem: number) => Math.floor(stem / 2);
export const branchElement = (branch: number) => BRANCH_ELEMENT[branch];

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

export const tenGodOfBranch = (dayStem: number, branch: number) =>
  tenGodOfStem(dayStem, BRANCH_MAIN_STEM[branch]);

/** 지지 관계 */
export type BranchRelation = "육합" | "삼합" | "충" | "같음" | null;
const SIX_HARMONY: Record<number, number> = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };

export function branchRelation(a: number, b: number): BranchRelation {
  if (a === b) return "같음";
  if ((a + 6) % 12 === b) return "충";
  if (SIX_HARMONY[a] === b) return "육합";
  if (a % 4 === b % 4) return "삼합";
  return null;
}

/** 천간 관계 */
export type StemRelation = "합" | "충" | null;
export function stemRelation(a: number, b: number): StemRelation {
  if (a !== b && a % 5 === b % 5) return "합";
  // 甲庚 乙辛 丙壬 丁癸
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  if (hi - lo === 6 && lo <= 3) return "충";
  return null;
}

/**
 * 사주 계산.
 * - 일주·시주: 입력한 한국 시각 그대로 사용
 * - 연주·월주: 절기 시각이 동경 120도 기준이므로 한국 시각에서 1시간을 빼고 판정
 * - 태어난 시각을 모르면 시주는 비우고, 연·월 판정에는 정오를 사용
 * 한계: 진태양시(약 -30분) 보정, 1954~1961년 표준시·서머타임은 반영하지 않습니다.
 */
export function computeSaju(p: Profile): Saju {
  let sy = p.year;
  let sm = p.month;
  let sd = p.day;
  if (p.calendar === "lunar") {
    const solar = Lunar.fromYmd(p.year, p.leap ? -p.month : p.month, p.day).getSolar();
    sy = solar.getYear();
    sm = solar.getMonth();
    sd = solar.getDay();
  }
  const check = new Date(Date.UTC(sy, sm - 1, sd));
  if (check.getUTCFullYear() !== sy || check.getUTCMonth() !== sm - 1 || check.getUTCDate() !== sd) {
    throw new Error("존재하지 않는 날짜입니다.");
  }

  const hour = p.hour ?? 12;
  const minute = p.minute ?? 0;

  const local = Solar.fromYmdHms(sy, sm, sd, hour, minute, 0).getLunar().getEightChar();
  const shifted = new Date(Date.UTC(sy, sm - 1, sd, hour, minute) - 60 * 60 * 1000);
  const term = Solar.fromYmdHms(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth() + 1,
    shifted.getUTCDate(),
    shifted.getUTCHours(),
    shifted.getUTCMinutes(),
    0,
  )
    .getLunar()
    .getEightChar();

  const year = parseGanZhi(term.getYear());
  const month = parseGanZhi(term.getMonth());
  const day = parseGanZhi(local.getDay());
  const hourPillar = p.hour === null ? null : parseGanZhi(local.getTime());

  const elements = [0, 0, 0, 0, 0];
  for (const pillar of [year, month, day, hourPillar]) {
    if (!pillar) continue;
    elements[stemElement(pillar.stem)]++;
    elements[branchElement(pillar.branch)]++;
  }
  const min = Math.min(...elements);
  const max = Math.max(...elements);

  return {
    year,
    month,
    day,
    hour: hourPillar,
    solar: { year: sy, month: sm, day: sd },
    elements,
    weakest: elements.indexOf(min),
    strongest: elements.indexOf(max),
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

export function describeSaju(s: Saju): string {
  const parts = [
    `연주 ${pillarHanja(s.year)}(${pillarKo(s.year)})`,
    `월주 ${pillarHanja(s.month)}(${pillarKo(s.month)})`,
    `일주 ${pillarHanja(s.day)}(${pillarKo(s.day)})`,
    s.hour ? `시주 ${pillarHanja(s.hour)}(${pillarKo(s.hour)})` : "시주 미상(태어난 시각 모름)",
  ];
  const el = ELEMENTS.map((e, i) => `${e} ${s.elements[i]}`).join(", ");
  return `${parts.join(" / ")}\n일간: ${STEMS[s.day.stem]}(${ELEMENTS[stemElement(s.day.stem)]})\n오행 분포: ${el}`;
}
