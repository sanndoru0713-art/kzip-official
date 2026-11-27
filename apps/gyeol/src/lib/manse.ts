import { Solar } from "lunar-typescript";
import { LunarDate, solarToLunarKR } from "./lunar-kr";
import { BRANCHES_KO, Pillar, dayPillar, lunarAt, parseGanZhi } from "./saju";

/** 24절기 이름 (라이브러리의 중국어 표기 → 한글) */
const TERMS: Record<string, string> = {
  立春: "입춘", 雨水: "우수", 惊蛰: "경칩", 春分: "춘분", 清明: "청명", 谷雨: "곡우", 立夏: "입하", 小满: "소만",
  芒种: "망종", 夏至: "하지", 小暑: "소서", 大暑: "대서", 立秋: "입추", 处暑: "처서", 白露: "백로", 秋分: "추분",
  寒露: "한로", 霜降: "상강", 立冬: "입동", 小雪: "소설", 大雪: "대설", 冬至: "동지", 小寒: "소한", 大寒: "대한",
};

export type Term = { name: string; time: string; /** 월이 바뀌는 절기(節)인지 */ isJie: boolean };
export type ManseDay = { day: number; weekday: number; pillar: Pillar; lunar: LunarDate; term: Term | null };

const two = (n: number) => String(n).padStart(2, "0");

/** 한국 시각 기준으로 그 날짜에 드는 절기 */
function termOn(year: number, month: number, day: number): Term | null {
  // 절기 시각은 동경 120도 시계로 주어지므로, 한국 시각(+1시간)으로 옮기면 날짜가 넘어갈 수 있습니다.
  for (const offset of [-1, 0]) {
    const d = new Date(Date.UTC(year, month - 1, day + offset));
    const jq = Solar.fromYmd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()).getLunar().getCurrentJieQi();
    if (!jq) continue;
    const s = jq.getSolar();
    const kst = new Date(Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour() + 1, s.getMinute()));
    if (kst.getUTCFullYear() === year && kst.getUTCMonth() === month - 1 && kst.getUTCDate() === day) {
      return { name: TERMS[jq.getName()] ?? jq.getName(), time: `${two(kst.getUTCHours())}:${two(kst.getUTCMinutes())}`, isJie: jq.isJie() };
    }
  }
  return null;
}

export function manseMonth(year: number, month: number): ManseDay[] {
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => {
    const day = i + 1;
    return {
      day,
      weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
      pillar: dayPillar(year, month, day),
      lunar: solarToLunarKR(year, month, day),
      term: termOn(year, month, day),
    };
  });
}

/** 한국 시각 → 그 순간의 연주·월주 */
function yearMonthAt(year: number, month: number, day: number, hour: number, minute: number) {
  const ec = lunarAt(Date.UTC(year, month - 1, day, hour - 9, minute)).getEightChar();
  return { year: parseGanZhi(ec.getYear()), month: parseGanZhi(ec.getMonth()) };
}

export type ManseDetail = {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  /** 절입일이라 하루 중에 연주·월주가 바뀌는 경우, 절입 전의 간지 */
  before: { year: Pillar; month: Pillar } | null;
  hours: { name: string; range: string; pillar: Pillar }[];
};

export function manseDetail(d: ManseDay, year: number, month: number): ManseDetail {
  const end = yearMonthAt(year, month, d.day, 23, 59);
  const start = yearMonthAt(year, month, d.day, 0, 0);
  const changed = start.month.branch !== end.month.branch;
  // 시주: 일간에 따라 자시의 천간이 정해집니다 (甲己일 甲子시 …)
  const first = (d.pillar.stem % 5) * 2;
  const hours = Array.from({ length: 12 }, (_, b) => ({
    name: `${BRANCHES_KO[b]}시`,
    range: `${two((b * 2 + 23) % 24)}:00~${two((b * 2 + 1) % 24)}:00`,
    pillar: { stem: (first + b) % 10, branch: b },
  }));
  return { ...end, day: d.pillar, before: changed ? start : null, hours };
}
