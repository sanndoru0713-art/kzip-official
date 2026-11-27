import Anthropic from "@anthropic-ai/sdk";
import { fortuneFor, todayKST } from "@/lib/fortune";
import { matchScore } from "@/lib/match";
import { describeSaju } from "@/lib/myeongri";
import { CITIES, Profile, Saju, pillarHanja, safeSaju } from "@/lib/saju";

/** AI를 부르는 서버 API(상담, 풀이집)가 함께 쓰는 부분 */

const DEFAULT_MODEL = "claude-opus-5-5";
/** 오류를 스트림 본문으로 전달할 때 쓰는 표식. 클라이언트(lib/stream.ts)와 맞춰야 합니다. */
const ERROR_MARK = "[[GYEOL_ERROR]]";

export function isProfile(v: unknown): v is Profile {
  if (!v || typeof v !== "object") return false;
  const p = v as Record<string, unknown>;
  return (
    typeof p.name === "string" &&
    p.name.length <= 40 &&
    (p.gender === "M" || p.gender === "F") &&
    (p.calendar === "solar" || p.calendar === "lunar") &&
    Number.isInteger(p.year) &&
    Number.isInteger(p.month) &&
    Number.isInteger(p.day) &&
    (p.hour === null || Number.isInteger(p.hour)) &&
    (p.city === undefined || p.city === "none" || (typeof p.city === "string" && p.city in CITIES)) &&
    (p.lateZi === undefined || typeof p.lateZi === "boolean") &&
    (p.relation === undefined || (typeof p.relation === "string" && p.relation.length <= 40))
  );
}

export function buildContext(me: Profile, saju: Saju, people: Profile[]): string {
  const t = todayKST();
  const f = fortuneFor(saju, me.gender, t.year, t.month, t.day);
  const lines = [
    "[사용자 정보]",
    `이름: ${me.name} / 성별: ${me.gender === "M" ? "남성" : "여성"} / 양력 생일: ${saju.solar.year}-${saju.solar.month}-${saju.solar.day}`,
    describeSaju(saju, me.gender),
    "",
    "[오늘]",
    `${t.year}-${t.month}-${t.day} (한국 시간), 일진 ${pillarHanja(f.dayPillar)}, 사용자에게 ${f.tenGod}의 날`,
    `앱이 계산한 오늘 점수 — 총운 ${f.total}, 커리어 ${f.career}, 금전 ${f.money}, 연애 ${f.love}`,
    `근거: ${f.notes.join(" ")}`,
  ];
  const others = people
    .map((p) => ({ p, s: safeSaju(p) }))
    .filter((x): x is { p: Profile; s: Saju } => x.s !== null);
  if (others.length) {
    lines.push("", "[사용자가 등록한 사람들 — 앱의 궁합 점수 포함]");
    for (const { p, s } of others) {
      const r = matchScore(saju, s);
      lines.push(
        `- ${p.name}${p.relation ? `(${p.relation})` : ""}, ${p.gender === "M" ? "남성" : "여성"}: ${describeSaju(s, p.gender).replace(/\n/g, " / ")} / 궁합 ${r.score}점 (${r.notes.join(" ")})`,
      );
    }
  }
  return lines.join("\n");
}

function errorText(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return "API 키가 올바르지 않습니다. 서버 설정을 확인해 주세요.";
  if (err instanceof Anthropic.RateLimitError) return "요청이 많아 잠시 쉬어 갑니다. 조금 뒤에 다시 물어봐 주세요.";
  if (err instanceof Anthropic.APIConnectionError) return "AI 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.";
  if (err instanceof Anthropic.APIError) return `AI 응답 중 오류가 발생했습니다. (${err.status ?? "알 수 없음"})`;
  return "응답 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
}

/** 스토어 앱(기기 안의 화면)에서 오는 요청을 허용합니다. iOS는 capacitor://, 안드로이드는 https://localhost */

const APP_ORIGINS = ["capacitor://localhost", "https://localhost", "http://localhost"];
export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  if (!APP_ORIGINS.includes(origin)) return {};
  return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
}

export const hasKey = () => !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
export const noKeyResponse = () =>
  Response.json({ error: "AI 기능을 쓰려면 서버에 ANTHROPIC_API_KEY 환경변수를 설정해야 합니다." }, { status: 503 });

/** Claude의 답을 글자가 나오는 대로 흘려보내는 응답을 만듭니다. */
export function streamReply(opts: {
  system: string[];
  messages: Anthropic.MessageParam[];
  effort: "low" | "medium" | "high";
  tag: string;
}): Response {
  const model = process.env.GYEOL_MODEL || DEFAULT_MODEL;
  const client = new Anthropic();
  const stream = client.beta.messages.stream({
    model,
    max_tokens: 16000,
    output_config: { effort: opts.effort },
    system: opts.system.map((text) => ({ type: "text" as const, text })),
    messages: opts.messages,
    // 안전 분류기가 요청을 거절하면 같은 호출 안에서 대체 모델이 이어받습니다. (기본 모델에서만 사용)
    ...(model === DEFAULT_MODEL
      ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
      : {}),
  });

  const encoder = new TextEncoder();
  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sent = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal" && !sent) {
          controller.enqueue(encoder.encode("이 요청에는 답을 드리기 어렵습니다. 다른 방식으로 물어봐 주시겠어요?"));
        }
      } catch (err) {
        console.error(`[gyeol/${opts.tag}]`, err);
        controller.enqueue(encoder.encode(ERROR_MARK + errorText(err)));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(out, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
