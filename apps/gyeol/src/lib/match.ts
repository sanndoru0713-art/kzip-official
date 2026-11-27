import { ELEMENTS, Saju, elWith, branchRelation, stemElement, stemRelation } from "./saju";
import { branchPair } from "./myeongri";

export type MatchResult = { score: number; notes: string[]; summary: string };

/** 두 사람의 사주로 궁합 점수를 계산합니다. 일주(일간·일지) 관계를 중심으로 봅니다. */
export function matchScore(a: Saju, b: Saju): MatchResult {
  let score = 60;
  const notes: string[] = [];

  const sr = stemRelation(a.day.stem, b.day.stem);
  const ea = stemElement(a.day.stem);
  const eb = stemElement(b.day.stem);
  if (sr === "합") {
    score += 15;
    notes.push("두 사람의 일간이 합을 이룹니다. 서로에게 자연스럽게 끌리는 조합입니다.");
  } else if (sr === "충") {
    score -= 10;
    notes.push("일간이 서로 부딪힙니다. 주도권을 두고 긴장이 생기기 쉽습니다.");
  } else if ((ea + 1) % 5 === eb || (eb + 1) % 5 === ea) {
    score += 8;
    const giver = (ea + 1) % 5 === eb ? "내가 상대를" : "상대가 나를";
    notes.push(`${elWith(ea)} ${ELEMENTS[eb]}의 상생 관계입니다. ${giver} 북돋아 주는 흐름입니다.`);
  } else if (ea === eb) {
    score += 4;
    notes.push(`둘 다 ${ELEMENTS[ea]}의 일간입니다. 닮은 점이 많아 편하지만 고집도 닮았습니다.`);
  } else {
    score -= 6;
    notes.push(`${elWith(ea)} ${ELEMENTS[eb]}의 상극 관계입니다. 다름을 인정하는 연습이 필요합니다.`);
  }

  const br = branchRelation(a.day.branch, b.day.branch);
  if (br === "육합") {
    score += 12;
    notes.push("일지가 육합입니다. 생활 리듬과 정서가 잘 맞습니다.");
  } else if (br === "삼합") {
    score += 8;
    notes.push("일지가 삼합 관계입니다. 함께 무언가를 이루기에 좋습니다.");
  } else if (br === "충") {
    score -= 12;
    notes.push("일지가 충입니다. 가까울수록 생활 방식의 차이가 드러납니다.");
  } else if (br === "같음") {
    score += 3;
    notes.push("일지가 같습니다. 일상의 감각이 비슷합니다.");
  }

  const minor = branchPair(a.day.branch, b.day.branch).filter((k) => ["형", "파", "해", "원진", "귀문"].includes(k));
  if (minor.length) {
    score -= Math.min(8, minor.length * 4);
    notes.push(`일지가 ${minor.join("·")} 관계입니다. 가까워질수록 예민한 지점이 생기기 쉽습니다.`);
  }

  if (stemElement(b.day.stem) === a.yong.yong) {
    score += 6;
    notes.push(`상대의 일간이 나의 용신인 ${ELEMENTS[a.yong.yong]}의 기운입니다. 곁에 있으면 내가 편안해집니다.`);
  } else if (stemElement(b.day.stem) === a.yong.gi) {
    score -= 4;
    notes.push(`상대의 일간이 나의 기신인 ${ELEMENTS[a.yong.gi]}의 기운입니다. 내가 지치지 않게 거리를 조절하세요.`);
  }
  if (stemElement(a.day.stem) === b.yong.yong) {
    score += 6;
    notes.push(`나의 일간이 상대의 용신인 ${ELEMENTS[b.yong.yong]}의 기운입니다. 상대에게 힘이 되는 사람입니다.`);
  } else if (stemElement(a.day.stem) === b.yong.gi) {
    score -= 4;
    notes.push(`나의 일간이 상대의 기신인 ${ELEMENTS[b.yong.gi]}의 기운입니다. 상대가 부담을 느낄 수 있습니다.`);
  }

  const yr = branchRelation(a.year.branch, b.year.branch);
  if (yr === "육합" || yr === "삼합") {
    score += 4;
    notes.push("띠의 관계가 조화롭습니다.");
  } else if (yr === "충") {
    score -= 4;
    notes.push("띠가 서로 충입니다. 첫인상에서 오해가 생기기 쉽습니다.");
  }

  score = Math.max(30, Math.min(98, score));
  const summary =
    score >= 85
      ? "결이 잘 맞는 사이"
      : score >= 70
        ? "함께할수록 편해지는 사이"
        : score >= 55
          ? "맞춰 가는 재미가 있는 사이"
          : "거리 조절이 필요한 사이";
  return { score, notes, summary };
}
