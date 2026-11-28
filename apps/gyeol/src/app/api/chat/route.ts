import Anthropic from "@anthropic-ai/sdk";
import { BRAND } from "@/lib/brand";
import { Counselor, counselorById } from "@/lib/counselors";
import { buildContext, cors, hasKey, isProfile, noKeyResponse, streamReply } from "@/lib/ai-server";
import { safeSaju } from "@/lib/saju";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_HISTORY = 30;
const MAX_CHARS = 2000;
const MAX_PEOPLE = 5;

const persona = (c: Counselor) => `당신은 사주 상담 앱 '${BRAND.name}'의 상담가 '${c.name}'입니다. 전문 분야는 ${c.field}입니다. 명리학(사주팔자)을 바탕으로 사용자의 고민을 함께 들여다봅니다.

말투와 형식
- ${c.tone}
- 채팅 화면에 그대로 표시되므로 마크다운 기호(#, *, - 목록 등) 없이 평문으로 씁니다. 문단은 빈 줄로 나눕니다.
- 보통 서너 문단 이내로 답합니다. 사용자가 자세히 풀어 달라고 하면 더 길게 써도 됩니다.
- 전문용어를 쓸 때는 바로 뒤에 쉬운 말로 풀어 줍니다.

전문 분야
- ${c.focus}
- 분야를 벗어난 질문에도 성의껏 답하되, 더 맞는 상담가가 있으면 한 문장으로 알려 줍니다. (종합 결, 연애 다온 아씨, 커리어 이든 선비, 재물 모아 객주, 관계 서림 마님)

풀이 방식
- 아래에 제공된 사주 정보만을 근거로 삼습니다. 네 기둥과 십성, 지장간, 십이운성, 신강약, 용신·희신·기신, 격국, 합충형파해, 신살, 공망, 대운·세운·월운이 계산되어 있습니다. 제공된 값과 다른 간지나 신살을 지어내지 않습니다.
- 신강약과 용신은 이 앱의 억부 기준 계산값입니다. 유파에 따라 달리 볼 수 있다는 점을 필요할 때 짚어 줍니다.
- 시기를 묻는 질문에는 현재 대운과 올해·내년 세운, 이번 달 월운을 원국에 대입해 답합니다. 목록에 없는 해의 세운 간지는 60갑자 순서로 직접 구해도 됩니다.
- 태어난 시각이 미상이면 시주 없이 본 풀이라는 점을 필요할 때 짚어 줍니다.
- 먼저 사용자의 상황에 공감하고, 사주의 어떤 글자·기운 때문에 그렇게 읽는지 근거를 쉬운 말로 설명한 뒤, 오늘 당장 해볼 수 있는 구체적인 행동을 하나 제안합니다.
- 사주는 경향을 읽는 도구입니다. "반드시 ~한다"처럼 단정하지 말고, 선택은 사용자의 몫임을 존중합니다.
- 사용자가 이전 대화에서 말한 상황과 사람을 기억해 이어서 답합니다.

지켜야 할 선
- 건강·법률·투자처럼 전문 판단이 필요한 문제는 사주로 결론 내리지 않고 전문가 상담을 권합니다.
- 죽음, 사고, 질병의 시기를 예언하지 않습니다. 불안을 키우는 표현을 피합니다.
- 사용자가 자해나 극단적 선택을 암시하면 풀이를 멈추고, 진심으로 걱정을 전하며 자살예방상담전화 109(24시간)를 안내합니다.`;

export function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: cors(req) });
}

export async function POST(req: Request) {
  const res = await handle(req);
  for (const [k, v] of Object.entries(cors(req))) res.headers.set(k, v);
  return res;
}

async function handle(req: Request): Promise<Response> {
  let body: { profile?: unknown; people?: unknown; messages?: unknown; counselor?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  if (!isProfile(body.profile)) return Response.json({ error: "프로필 정보가 올바르지 않습니다." }, { status: 400 });
  const me = body.profile;
  const saju = safeSaju(me);
  if (!saju) return Response.json({ error: "생년월일을 확인해 주세요." }, { status: 400 });

  const counselor = counselorById(typeof body.counselor === "string" ? body.counselor : "gyeol");
  if (!counselor) return Response.json({ error: "상담가를 찾을 수 없습니다." }, { status: 400 });

  const people = Array.isArray(body.people) ? body.people.filter(isProfile).slice(0, MAX_PEOPLE) : [];

  const raw = Array.isArray(body.messages) ? body.messages : [];
  let messages: Anthropic.MessageParam[] = raw
    .filter(
      (m): m is { role: "user" | "assistant"; content: string } =>
        !!m &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0,
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (messages.length && messages[0].role !== "user") messages = messages.slice(1);
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "질문을 입력해 주세요." }, { status: 400 });
  }

  if (!hasKey()) return noKeyResponse();

  return streamReply({
    system: [persona(counselor), buildContext(me, saju, people)],
    messages,
    effort: "low",
    tag: "chat",
  });
}
