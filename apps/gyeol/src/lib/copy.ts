/** 전문용어를 쉬운 말로 풀어 주는 문구 모음 */

/** 일간(천간 10개)별 한 줄 비유와 설명 */
export const DAY_MASTER: { title: string; text: string }[] = [
  { title: "곧게 뻗는 큰 나무", text: "기준이 분명하고 추진력이 있어요. 한번 정한 방향은 쉽게 굽히지 않아요." },
  { title: "유연한 덩굴과 풀", text: "부드럽게 적응하면서도 끝내 원하는 곳에 닿는 끈기가 있어요." },
  { title: "세상을 비추는 태양", text: "밝고 솔직해요. 사람들 앞에 설 때 에너지가 살아나요." },
  { title: "어둠을 밝히는 촛불", text: "섬세하고 따뜻해요. 한 가지에 깊이 집중하는 힘이 있어요." },
  { title: "묵직한 큰 산", text: "믿음직하고 포용력이 커서 주변 사람들이 기대는 편이에요." },
  { title: "만물을 기르는 밭", text: "꼼꼼하고 실속 있어요. 사람과 일을 잘 챙겨요." },
  { title: "단단한 바위와 쇠", text: "결단력과 의리가 강해요. 맺고 끊음이 분명해요." },
  { title: "빛나는 보석", text: "감각이 예리하고, 완성도에 대한 기준이 높아요." },
  { title: "넓게 흐르는 바다", text: "생각의 폭이 넓고 흐름을 읽는 지혜가 있어요." },
  { title: "촉촉이 스미는 비", text: "조용하지만 직관이 뛰어나고 상대의 마음을 잘 읽어요." },
];

export const STRENGTH_TEXT: Record<string, { short: string; text: string }> = {
  극신강: { short: "아주 강한 편", text: "주도적으로 밀고 나갈 때 잘 풀려요. 넘치는 힘을 쓰고 나눌 곳이 있어야 편안해요." },
  신강: { short: "강한 편", text: "스스로 결정하고 움직일 때 힘이 나요. 남에게 맞추기보다 내 방식이 잘 맞아요." },
  중화: { short: "균형 잡힌 편", text: "기운이 고르게 잡혀 있어요. 상황에 따라 유연하게 움직일 수 있어요." },
  신약: { short: "부드러운 편", text: "혼자 버티기보다 사람과 환경의 도움을 받을 때 잘 풀려요." },
  극신약: { short: "아주 부드러운 편", text: "무리하기보다 흐름을 타는 게 좋아요. 나를 지지해 주는 환경을 고르는 게 중요해요." },
};

/** 오행별 생활 속 보완법 (목화토금수) */
export const ELEMENT_TIPS: { color: string; direction: string; todo: string }[] = [
  { color: "초록", direction: "동쪽", todo: "새로 시작하기, 배우기, 식물과 산책" },
  { color: "빨강", direction: "남쪽", todo: "표현하기, 사람 만나기, 햇볕 쬐기" },
  { color: "노랑·베이지", direction: "중앙", todo: "루틴 만들기, 정리하기, 꾸준히 쌓기" },
  { color: "흰색·메탈", direction: "서쪽", todo: "결단하기, 주변 정돈, 운동으로 단련" },
  { color: "검정·네이비", direction: "북쪽", todo: "충분한 휴식, 공부, 물가에서 쉬기" },
];

/** 격국 이름의 앞머리 → 쉬운 설명 */
export const GYEOK_TEXT: [string, string][] = [
  ["정관", "규칙과 책임이 있는 자리에서 빛나는 타입이에요."],
  ["편관", "압박을 돌파하면서 크는 타입이에요."],
  ["정재", "성실하게 하나씩 쌓아 가는 타입이에요."],
  ["편재", "기회를 넓게 보고 잡는 사업가 타입이에요."],
  ["식신", "재능을 즐기며 꾸준히 만들어 내는 타입이에요."],
  ["상관", "틀을 깨고 표현하는 타입이에요."],
  ["정인", "배우고 인정받으며 크는 타입이에요."],
  ["편인", "한 분야를 깊이 파고드는 전문가 타입이에요."],
  ["건록", "자기 힘으로 일어서는 자립형이에요."],
  ["양인", "승부욕이 강한 돌파형이에요."],
  ["월겁", "경쟁 속에서 단련되는 타입이에요."],
];
export const gyeokText = (name: string) => GYEOK_TEXT.find(([k]) => name.startsWith(k))?.[1] ?? "";

/** 운에서 들어오는 십성(천간 기준 0~9)의 주제 */
const LUCK_THEME = [
  { key: "나 자신 · 독립", text: "내 힘으로 서야 하는 일이 많아져요." },
  { key: "표현 · 재능", text: "하고 싶은 것을 펼치기 좋아요." },
  { key: "돈 · 성과", text: "결과를 손에 쥐는 일이 중요해져요." },
  { key: "책임 · 직장", text: "역할이 커지고 압박도 함께 와요." },
  { key: "배움 · 준비", text: "공부하고 기반을 다지기 좋아요." },
];
export const luckTheme = (tenGodIndex: number) => LUCK_THEME[Math.floor(tenGodIndex / 2)];

export const TONE_TEXT: Record<string, string> = {
  용신: "나에게 힘이 되는 흐름",
  희신: "순조로운 흐름",
  기신: "무리하지 않는 게 좋은 흐름",
};

/** 합충형파해 종류 → 쉬운 말 */
export function relationText(kind: string): { good: boolean; text: string } {
  if (kind.includes("합")) return { good: true, text: "서로 끌어당겨 힘을 모아요" };
  if (kind.includes("충")) return { good: false, text: "정면으로 부딪혀 변화가 잦아요" };
  if (kind.includes("형")) return { good: false, text: "서로 다듬느라 마찰이 생겨요" };
  if (kind === "파") return { good: false, text: "잘 가다가 어긋나기 쉬워요" };
  if (kind === "해") return { good: false, text: "은근히 서로를 방해해요" };
  return { good: false, text: "이유 없이 예민해지기 쉬워요" };
}

/** 홈 화면 '오늘의 한마디' (꽃분 할매). 십성 묶음(비겁·식상·재성·관성·인성) 순서 */
export const GRANNY_TODAY = [
  "오늘은 남 눈치 보지 말고 니 뜻대로 밀고 나가거라. 대신 고집은 한 숟갈만 덜고.",
  "오늘은 입이 풀리는 날이구먼. 하고 싶은 말, 만들고 싶은 거 아끼지 말거라.",
  "오늘은 손에 쥐는 게 있는 날이란다. 움직인 만큼 들어오니 엉덩이 붙이고 있지 말고.",
  "오늘은 어깨가 좀 무겁겠구먼. 할 일부터 하나씩, 급할수록 천천히 하거라.",
  "오늘은 배우고 챙김 받는 날이여. 도와준다는 사람 있으면 사양 말고 받거라.",
];
export const GRANNY_CAUTION = "아이고, 오늘은 일진이 사납구먼. 큰 결정은 내일로 미루고 말조심만 하거라.";
export const GRANNY_GOOD = "오늘은 일진이 참 곱구먼. 미뤄 둔 일 있으면 오늘 꺼내 보거라.";
