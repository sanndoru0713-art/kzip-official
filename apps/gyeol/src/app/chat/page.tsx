"use client";

import { useEffect, useRef, useState } from "react";
import Gate from "@/components/Gate";
import { BRAND } from "@/lib/brand";
import { Profile } from "@/lib/saju";
import { ChatMessage, useChat, usePeople } from "@/lib/store";

const ERROR_MARK = "[[GYEOL_ERROR]]";
const SUGGESTIONS = [
  "오늘 하루, 어디에 힘을 쓰면 좋을까요?",
  "지금 회사를 계속 다녀도 괜찮을까요?",
  "요즘 연애가 잘 안 풀리는 이유가 뭘까요?",
  "제 사주의 강점과 약점을 알려 주세요.",
];

function Chat({ me }: { me: Profile }) {
  const [history, setHistory, ready] = useChat();
  const [people] = usePeople();
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const busy = streaming !== null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [history, streaming]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const next: ChatMessage[] = [...history, { role: "user", content: question }];
    setHistory(next);
    setDraft("");
    setError("");
    setStreaming("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: me, people, messages: next }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setStreaming(answer.split(ERROR_MARK)[0]);
      }
      const [body, failure] = answer.split(ERROR_MARK);
      if (body.trim()) setHistory([...next, { role: "assistant", content: body.trim() }]);
      if (failure) setError(failure);
    } catch (e) {
      setError(e instanceof Error ? e.message : "응답을 받지 못했습니다.");
    } finally {
      setStreaming(null);
    }
  }

  if (!ready) return null;
  const shown: ChatMessage[] = streaming ? [...history, { role: "assistant", content: streaming }] : history;

  return (
    <div className="pb-20">
      <header className="flex items-baseline justify-between">
        <div>
          <p className="text-xs tracking-[0.3em] text-sub">COUNSEL</p>
          <h1 className="mt-2 font-serif text-3xl font-bold">{BRAND.counselor}에게 묻다</h1>
        </div>
        {history.length > 0 && !busy && (
          <button
            className="text-xs text-sub underline underline-offset-4"
            onClick={() => {
              if (window.confirm("상담 기록을 모두 지울까요?")) setHistory([]);
            }}
          >
            기록 지우기
          </button>
        )}
      </header>

      {shown.length === 0 && !busy ? (
        <div className="mt-6">
          <p className="text-sm leading-relaxed text-sub">
            {me.name} 님의 사주와 오늘의 흐름을 알고 있습니다. 고민을 편하게 적어 주세요. 대화는 이 기기에 저장되어 다음에도 이어집니다.
          </p>
          <ul className="mt-6 border-t border-ink">
            {SUGGESTIONS.map((s) => (
              <li key={s} className="border-b border-line">
                <button className="flex w-full items-center justify-between py-3.5 text-left text-sm" onClick={() => send(s)}>
                  {s} <span aria-hidden className="text-sub">→</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol className="mt-8 space-y-6" aria-live="polite">
          {shown.map((m, i) =>
            m.role === "user" ? (
              <li key={i} className="ml-10 bg-ink px-4 py-3 text-sm leading-relaxed text-paper">
                {m.content}
              </li>
            ) : (
              <li key={i} className="mr-4 border-l-2 border-accent pl-4">
                <p className="text-xs text-sub">{BRAND.counselor}</p>
                <p className="mt-1 whitespace-pre-wrap text-[15px] leading-7">{m.content}</p>
              </li>
            ),
          )}
          {streaming === "" && <li className="border-l-2 border-accent pl-4 text-sm text-sub">결을 읽는 중…</li>}
        </ol>
      )}

      {error && <p role="alert" className="mt-6 border border-accent px-4 py-3 text-sm text-accent">{error}</p>}
      <div ref={endRef} />

      <form
        className="fixed inset-x-0 z-10 border-t border-line bg-paper"
        style={{ bottom: "calc(3.5rem + env(safe-area-inset-bottom))" }}
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <div className="mx-auto flex max-w-md items-end gap-2 px-5 py-2.5">
          <textarea
            aria-label="질문 입력"
            rows={1}
            value={draft}
            maxLength={2000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(draft);
              }
            }}
            placeholder="고민을 적어 주세요"
            className="max-h-28 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] outline-none"
          />
          <button type="submit" disabled={busy || !draft.trim()} className="h-10 shrink-0 bg-ink px-4 text-sm font-bold text-paper disabled:bg-line">
            보내기
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ChatPage() {
  return <Gate>{(me) => <Chat me={me} />}</Gate>;
}
