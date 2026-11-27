import KoreanLunarCalendar from "korean-lunar-calendar";
import { Lunar, Solar } from "lunar-typescript";

/**
 * 한국 음력 변환 (한국천문연구원 기준 데이터, 양력 2050년까지).
 * 범위를 벗어나면 중국 기준 계산으로 대신합니다. 두 달력은 초하루가 하루씩 어긋나는 날이 있습니다.
 */
export type LunarDate = { year: number; month: number; day: number; leap: boolean };

export function solarToLunarKR(year: number, month: number, day: number): LunarDate {
  const cal = new KoreanLunarCalendar();
  if (cal.setSolarDate(year, month, day)) {
    const l = cal.getLunarCalendar();
    return { year: l.year, month: l.month, day: l.day, leap: !!l.intercalation };
  }
  const l = Solar.fromYmd(year, month, day).getLunar();
  return { year: l.getYear(), month: Math.abs(l.getMonth()), day: l.getDay(), leap: l.getMonth() < 0 };
}

/** 음력 → 양력. 존재하지 않는 음력 날짜면 오류를 던집니다. */
export function lunarToSolarKR(year: number, month: number, day: number, leap: boolean): { year: number; month: number; day: number } {
  const cal = new KoreanLunarCalendar();
  if (year <= 2050) {
    if (!cal.setLunarDate(year, month, day, leap)) throw new Error("존재하지 않는 음력 날짜입니다.");
    const s = cal.getSolarCalendar();
    // 윤달이 아닌데 윤달로 지정한 경우 등을 걸러 내기 위해 되돌려 확인합니다.
    const back = solarToLunarKR(s.year, s.month, s.day);
    if (back.month !== month || back.day !== day || back.leap !== leap) throw new Error("존재하지 않는 음력 날짜입니다.");
    return { year: s.year, month: s.month, day: s.day };
  }
  const s = Lunar.fromYmd(year, leap ? -month : month, day).getSolar();
  return { year: s.getYear(), month: s.getMonth(), day: s.getDay() };
}
