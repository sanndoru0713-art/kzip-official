import { Book } from "./books";
import { luckTheme } from "./copy";
import { branchPair, currentDaeun, currentLuck, daeun, gyeokguk, monthsOfYear, natalRelations, readLuck, yearPillar } from "./myeongri";
import { ELEMENTS, Gender, Saju } from "./saju";

/**
 * 풀이집 미리보기 한 줄. 값은 실제로 계산한 결과이고,
 * hidden이면 화면에는 가려서 보여 주고 풀이집 본문에서 밝힙니다.
 */
export type Teaser = { label: string; value: string; mask: string; hidden: boolean };

const show = (label: string, value: string): Teaser => ({ label, value, mask: value, hidden: false });
const hide = (label: string, value: string, mask: string): Teaser => ({ label, value, mask, hidden: true });

export function teasersFor(book: Book, saju: Saju, gender: Gender, year: number, now = Date.now()): Teaser[] {
  const info = daeun(saju, gender);
  const cur = currentDaeun(info, saju, now);
  const thisYear = currentLuck(now).sajuYear;

  if (book.id === "year") {
    const months = monthsOfYear(saju, year);
    const best = months.find((m) => m.reading.tone === "용신") ?? months.find((m) => m.reading.tone === "희신");
    const rest =
      months.find((m) => branchPair(saju.day.branch, m.reading.pillar.branch).includes("충")) ?? months.find((m) => m.reading.tone === "기신");
    const monthOf = (label: string) => label.split(" ")[1];
    return [
      show(`${year}년의 주제`, luckTheme(readLuck(saju, yearPillar(year)).god).key),
      best ? hide("가장 힘이 실리는 달", monthOf(best.label), "●월") : show("가장 힘이 실리는 달", "고르게 흐르는 해"),
      rest ? hide("쉬어 가야 할 달", monthOf(rest.label), "●월") : show("쉬어 가야 할 달", "크게 걸리는 달 없음"),
    ];
  }

  if (book.id === "love") {
    const stars = gender === "M" ? [4, 5] : [6, 7];
    let meet: number | null = null;
    for (let y = thisYear; y < thisYear + 6 && meet === null; y++) {
      const r = readLuck(saju, yearPillar(y));
      if (stars.includes(r.god) || branchPair(saju.day.branch, r.pillar.branch).some((k) => k.startsWith("육합"))) meet = y;
    }
    const clash = natalRelations(saju).find((r) => r.between.includes("일지") && !r.kind.includes("합"));
    return [
      meet ? hide("인연의 기운이 드는 해", `${meet}년`, "20●●년") : show("앞으로 5년의 흐름", "인연보다 나를 다지는 시기"),
      hide("곁에 두면 편안한 사람의 기운", `${ELEMENTS[saju.yong.yong]}의 기운`, "●의 기운"),
      clash ? hide("배우자 자리에 걸린 것", clash.kind, "●●") : show("배우자 자리", "크게 부딪히는 글자 없음"),
    ];
  }

  const good = info.list.find((d) => {
    const t = readLuck(saju, d.pillar).tone;
    return (t === "용신" || t === "희신") && d.endYear >= thisYear;
  });
  const hard = info.list.find((d) => readLuck(saju, d.pillar).tone === "기신" && d.endYear >= thisYear);
  return [
    show("타고난 틀", gyeokguk(saju).name),
    cur ? show("지금 지나는 10년", `${luckTheme(readLuck(saju, cur.pillar).god).key}의 시기`) : show("지금", "첫 대운이 시작되기 전"),
    good ? hide("가장 순풍이 부는 10년", `${good.startAge}세부터`, "●●세부터") : show("순풍의 시기", "고르게 흐르는 편"),
    ...(hard ? [hide("힘을 아껴야 할 10년", `${hard.startAge}세부터`, "●●세부터")] : []),
  ];
}
