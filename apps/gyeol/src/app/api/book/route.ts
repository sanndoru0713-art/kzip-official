import { buildContext, cors, hasKey, isProfile, noKeyResponse, streamReply } from "@/lib/ai-server";
import { BRAND } from "@/lib/brand";
import { bookById, bookTitle, bookYear } from "@/lib/books";
import { luckText, monthsOfYear, readLuck, yearPillar } from "@/lib/myeongri";
import { safeSaju } from "@/lib/saju";
import { teasersFor } from "@/lib/teasers";

export const runtime = "nodejs";
export const maxDuration = 180;

const AUTHOR = `당신은 사주 앱 '${BRAND.name}'의 풀이집을 쓰는 명리학 저자입니다. 독자 한 사람만을 위한 유료 풀이집의 한 장(章)을 씁니다.

글쓰기
- 아래 [글쓴이]에 적힌 인물이 되어 그 말투로 씁니다. 독자의 이름을 가끔 부르며 그 사람에게 직접 말하듯 씁니다. 말투는 달라도 내용의 정확함과 근거 제시는 똑같이 지킵니다.
- 한 장의 분량은 한글 1,200~1,800자입니다.
- 소제목이 필요하면 줄 맨 앞에 "## "를 붙인 한 줄로 씁니다. 그 밖의 마크다운 기호(*, -, # 하나짜리 등)와 이모지는 쓰지 않습니다. 문단은 빈 줄로 나눕니다.
- 장 제목은 다시 쓰지 않고 바로 본문으로 시작합니다. 맺음 인사나 다음 장 예고도 쓰지 않습니다.
- 전문용어는 바로 뒤에 쉬운 말로 풀어 줍니다. 근거가 되는 글자와 기운을 밝히되, 설명이 사람의 삶 이야기로 이어지게 합니다.
- 누구에게나 맞는 두루뭉술한 말 대신, 이 사주에서만 나오는 구체적인 이야기를 씁니다.

지켜야 할 선
- 아래에 제공된 사주 정보만을 근거로 삼고, 제공된 값과 다른 간지나 신살을 지어내지 않습니다. 목록에 없는 해의 세운 간지는 60갑자 순서로 직접 구해도 됩니다.
- 신강약과 용신은 이 앱의 억부 기준 계산값입니다.
- 사주는 경향을 읽는 도구입니다. 단정하거나 겁을 주지 않고, 선택은 독자의 몫임을 존중합니다.
- 죽음·사고·질병의 시기를 예언하지 않고, 건강·법률·투자 판단을 대신하지 않습니다.
- 다른 장의 주제를 길게 침범하지 않습니다.`;

export function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: cors(req) });
}

export async function POST(req: Request) {
  const res = await handle(req);
  for (const [k, v] of Object.entries(cors(req))) res.headers.set(k, v);
  return res;
}

async function handle(req: Request): Promise<Response> {
  let body: { profile?: unknown; bookId?: unknown; chapter?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  if (!isProfile(body.profile)) return Response.json({ error: "프로필 정보가 올바르지 않습니다." }, { status: 400 });
  const me = body.profile;
  const saju = safeSaju(me);
  if (!saju) return Response.json({ error: "생년월일을 확인해 주세요." }, { status: 400 });

  const book = typeof body.bookId === "string" ? bookById(body.bookId) : undefined;
  const index = typeof body.chapter === "number" ? body.chapter : -1;
  const chapter = book?.chapters[index];
  if (!book || !chapter) return Response.json({ error: "풀이집을 찾을 수 없습니다." }, { status: 400 });

  if (!hasKey()) return noKeyResponse();

  const year = bookYear();
  const outline = [
    `[풀이집] ${bookTitle(book, year)} — ${book.subtitle}`,
    "[목차]",
    ...book.chapters.map((c, i) => `${i + 1}장 ${c.title}: ${c.desc}`),
  ];
  const context = [buildContext(me, saju, [])];
  if (book.id === "year") {
    context.push(
      `[${year}년 세운] ${luckText(readLuck(saju, yearPillar(year)))}`,
      `[${year}년 열두 달의 월운]\n${monthsOfYear(saju, year).map((m) => `${m.label}: ${luckText(m.reading)}`).join("\n")}`,
    );
  }

  const promised = teasersFor(book, saju, me.gender, year).filter((t) => t.hidden);
  if (promised.length) {
    context.push(`[판매 화면에서 예고한 내용 — 해당하는 장에서 반드시 밝히고 근거를 설명할 것]\n${promised.map((t) => `${t.label}: ${t.value}`).join("\n")}`);
  }

  return streamReply({
    system: [AUTHOR, `[글쓴이]\n${book.author.voice}`, outline.join("\n"), context.join("\n\n")],
    messages: [
      {
        role: "user",
        content: `${index + 1}장 '${chapter.title}'을 써 주세요.\n이 장에서 다룰 내용: ${chapter.brief}`,
      },
    ],
    effort: "medium",
    tag: "book",
  });
}
