import {
  ELEMENTS,
  Gender,
  Pillar,
  Saju,
  TEN_GODS,
  branchRelation,
  dayPillar,
  stemElement,
  stemRelation,
  tenGodOfBranch,
  tenGodOfStem,
} from "./saju";
import { branchPair, gongmang, twelveStage } from "./myeongri";

export type Fortune = {
  date: { year: number; month: number; day: number };
  dayPillar: Pillar;
  tenGod: string;
  /** 오늘 천간의 십성 인덱스 (0~9) */
  god: number;
  total: number;
  career: number;
  money: number;
  love: number;
  headline: string;
  lines: { career: string; money: string; love: string };
  /** 점수에 반영된 근거 */
  notes: string[];
  mark: "길" | "주의" | null;
};

/** 십성별 [커리어, 금전, 연애] 가감점 */
const GOD_DELTA: number[][] = [
  [2, -2, 0], // 비견
  [0, -6, -2], // 겁재
  [4, 5, 4], // 식신
  [3, 2, -3], // 상관
  [3, 8, 5], // 편재
  [4, 7, 5], // 정재
  [2, -3, -3], // 편관
  [8, 2, 4], // 정관
  [1, -2, -2], // 편인
  [6, 1, 2], // 정인
];

const GOD_COPY: { headline: string; career: string; money: string; love: string }[] = [
  {
    headline: "내 속도를 지키는 날. 남의 박자에 맞추지 않아도 됩니다.",
    career: "혼자 밀고 나가는 일에 힘이 실립니다. 협업은 역할을 먼저 나누세요.",
    money: "지출이 분산되기 쉬우니 큰 결제는 하루 미뤄도 좋습니다.",
    love: "주장보다 경청이 관계를 편하게 만듭니다.",
  },
  {
    headline: "경쟁과 비교가 눈에 들어오는 날. 지킬 것부터 챙기세요.",
    career: "성과를 나누는 방식에서 이견이 생길 수 있습니다. 기록을 남기세요.",
    money: "빌려주거나 대신 내는 돈은 신중하게. 충동 지출을 조심하세요.",
    love: "사소한 승부욕이 말다툼으로 번지지 않게 한 박자 쉬어가세요.",
  },
  {
    headline: "하던 일이 자연스럽게 풀리는 날. 여유가 실력이 됩니다.",
    career: "꾸준히 해온 작업의 결과물이 드러납니다. 표현하고 공유하세요.",
    money: "작지만 확실한 수입, 실속 있는 소비에 운이 따릅니다.",
    love: "함께 먹고 쉬는 편안한 시간이 관계를 깊게 합니다.",
  },
  {
    headline: "아이디어가 날카로운 날. 말의 온도만 조절하세요.",
    career: "새로운 제안과 기획에 강합니다. 다만 윗사람과의 표현은 부드럽게.",
    money: "재능이 수입으로 이어질 수 있지만 계약 조건은 꼼꼼히 확인하세요.",
    love: "솔직함이 지나치면 상처가 됩니다. 평가보다 공감을 먼저.",
  },
  {
    headline: "기회가 바깥에서 들어오는 날. 움직이는 만큼 얻습니다.",
    career: "사람을 만나고 영역을 넓히는 일에 유리합니다.",
    money: "예상 밖의 수입이나 좋은 거래의 가능성. 단, 욕심은 한 단계 낮추세요.",
    love: "새로운 만남과 설레는 대화의 운이 있습니다.",
  },
  {
    headline: "성실함이 그대로 결과가 되는 날. 계획대로 가세요.",
    career: "맡은 일을 정확히 마무리하면 신뢰가 쌓입니다.",
    money: "안정적인 수입, 저축과 정리에 좋은 흐름입니다.",
    love: "약속을 지키는 작은 행동이 가장 큰 표현이 됩니다.",
  },
  {
    headline: "압박이 있지만 넘기면 한 단계 올라서는 날.",
    career: "까다로운 요구나 급한 일이 들어올 수 있습니다. 우선순위를 좁히세요.",
    money: "예상치 못한 지출 가능성. 보수적으로 운용하세요.",
    love: "예민해지기 쉬우니 중요한 대화는 컨디션이 좋을 때로 미루세요.",
  },
  {
    headline: "원칙과 책임이 빛나는 날. 인정받을 자리가 생깁니다.",
    career: "평가, 보고, 공식적인 자리에 강합니다. 정석대로 준비하세요.",
    money: "규칙적인 관리가 이득이 됩니다. 계약과 서류에 좋은 날.",
    love: "신뢰를 바탕으로 한 진지한 대화에 좋습니다.",
  },
  {
    headline: "생각이 깊어지는 날. 혼자만의 시간이 답을 줍니다.",
    career: "분석과 연구, 방향 재점검에 좋습니다. 실행은 조금 늦춰도 됩니다.",
    money: "직감에 의존한 투자는 피하고 정보를 한 번 더 확인하세요.",
    love: "혼자 결론 내리지 말고 생각을 말로 꺼내 보세요.",
  },
  {
    headline: "도움과 배움이 들어오는 날. 받아들이면 넓어집니다.",
    career: "조언, 교육, 문서 작업에 운이 따릅니다. 윗사람의 지원을 기대해도 좋습니다.",
    money: "큰 수익보다 안정을 다지는 날입니다.",
    love: "챙김을 받는 날. 고마움을 표현하면 관계가 따뜻해집니다.",
  },
];

const clamp = (n: number) => Math.max(35, Math.min(98, Math.round(n)));

export function fortuneFor(saju: Saju, gender: Gender, year: number, month: number, day: number): Fortune {
  const today = dayPillar(year, month, day);
  const dm = saju.day.stem;
  const god = tenGodOfStem(dm, today.stem);
  const branchGod = tenGodOfBranch(dm, today.branch);
  const [dc, dmn, dl] = GOD_DELTA[god];
  const [bc, bmn, bl] = GOD_DELTA[branchGod];

  let career = 70 + dc + bc * 0.5;
  let money = 70 + dmn + bmn * 0.5;
  let love = 70 + dl + bl * 0.5;
  const notes: string[] = [`오늘의 천간은 나에게 ${TEN_GODS[god]}의 기운입니다.`];
  let mark: Fortune["mark"] = null;

  // 연애운: 남성은 재성, 여성은 관성을 인연의 기운으로 봅니다.
  const loveStar = gender === "M" ? god === 4 || god === 5 : god === 6 || god === 7;
  if (loveStar) love += 3;

  let common = 0;
  const todayEl = stemElement(today.stem);
  if (todayEl === saju.yong.yong) {
    common += 6;
    notes.push(`나에게 필요한 용신 ${ELEMENTS[todayEl]}의 기운이 들어옵니다.`);
  } else if (todayEl === saju.yong.hee) {
    common += 3;
    notes.push(`용신을 돕는 희신 ${ELEMENTS[todayEl]}의 기운이 들어옵니다.`);
  } else if (todayEl === saju.yong.gi) {
    common -= 5;
    notes.push(`용신을 누르는 기신 ${ELEMENTS[todayEl]}의 기운이 강한 날입니다.`);
  }

  const stage = twelveStage(dm, today.branch);
  const stageDelta: Record<string, number> = { 건록: 3, 제왕: 3, 장생: 2, 관대: 2, 병: -1, 사: -2, 묘: -2, 절: -3 };
  if (stageDelta[stage]) {
    common += stageDelta[stage];
    notes.push(`십이운성으로는 ${stage}의 자리입니다.`);
  }

  const br = branchRelation(saju.day.branch, today.branch);
  if (br === "육합") {
    common += 6;
    love += 3;
    mark = "길";
    notes.push("일지와 오늘의 지지가 육합을 이룹니다. 사람과의 일이 순조롭습니다.");
  } else if (br === "삼합") {
    common += 4;
    notes.push("일지와 오늘의 지지가 삼합 관계입니다. 협력에 힘이 실립니다.");
  } else if (br === "충") {
    common -= 10;
    mark = "주의";
    notes.push("일지와 오늘의 지지가 충입니다. 이동·변동·말실수에 유의하세요.");
  }
  const minor = branchPair(saju.day.branch, today.branch).filter((k) => ["형", "자형", "파", "해", "원진"].includes(k));
  if (minor.length) {
    common -= Math.min(6, minor.length * 3);
    notes.push(`일지와 오늘의 지지가 ${minor.join("·")} 관계입니다. 사소한 마찰에 유의하세요.`);
  }
  if (gongmang(saju.day).includes(today.branch)) {
    common -= 2;
    notes.push("오늘의 지지가 공망에 들어 힘이 덜 실립니다. 큰 결정은 서두르지 마세요.");
  }

  const sr = stemRelation(dm, today.stem);
  if (sr === "합") {
    common += 4;
    notes.push("일간과 오늘의 천간이 합을 이룹니다.");
  } else if (sr === "충") {
    common -= 5;
    notes.push("일간과 오늘의 천간이 부딪힙니다. 서두르지 마세요.");
  }

  career = clamp(career + common);
  money = clamp(money + common);
  love = clamp(love + common);
  const total = clamp((career + money + love) / 3);
  if (!mark && total >= 82) mark = "길";

  const copy = GOD_COPY[god];
  return {
    date: { year, month, day },
    dayPillar: today,
    tenGod: TEN_GODS[god],
    god,
    total,
    career,
    money,
    love,
    headline: copy.headline,
    lines: { career: copy.career, money: copy.money, love: copy.love },
    notes,
    mark,
  };
}

/** 한국 시간 기준 오늘 날짜 */
export function todayKST(): { year: number; month: number; day: number } {
  const now = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate() };
}
