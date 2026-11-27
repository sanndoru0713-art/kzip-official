"use client";

import { useEffect, useRef, useState } from "react";
import Gate from "@/components/Gate";
import { PageTitle } from "@/components/ui";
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
      <PageTitle
        title={`${BRAND.counselor}에게 묻다`}
        sub={`${me.name}님의 사주와 오늘의 흐름을 알고 있어요`}
        right={
          history.length > 0 && !busy ? (
            <button
              className="rounded-full bg-card px-3.5 py-2 text-[13px] font-medium text-body"
              onClick={() => {
                if (window.confirm("상담 기록을 모두 지울까요?")) setHistory([]);
              }}
            >
              새 대화
            </button>
          ) : undefined
        }
      />

      {shown.length === 0 && !busy ? (
        <div className="space-y-2">
          <p className="px-1 pb-1 text-[13px] font-medium text-sub">이런 걸 물어보세요</p>
          {SUGGESTIONS.map((s) => (
            <button key={s} className="card flex w-full items-center justify-between !rounded-2xl !px-5 !py-4 text-left text-[15px] active:bg-fill" onClick={() => send(s)}>
              {s}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-sub" aria-hidden>
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          ))}
          <p className="px-1 pt-3 text-xs leading-relaxed text-sub">대화는 이 기기에 저장되어 다음에도 이어집니다.</p>
        </div>
      ) : (
        <ol className="space-y-3" aria-live="polite">
          {shown.map((m, i) =>
            m.role === "user" ? (
              <li key={i} className="flex justify-end">
                <p className="max-w-[82%] whitespace-pre-wrap rounded-[1.25rem] rounded-br-md bg-primary px-4 py-3 text-[15px] leading-relaxed text-white">{m.content}</p>
              </li>
            ) : (
              <li key={i} className="flex">
                <p className="max-w-[88%] whitespace-pre-wrap rounded-[1.25rem] rounded-bl-md bg-card px-4 py-3 text-[15px] leading-7 text-body">{m.content}</p>
              </li>
            ),
          )}
          {streaming === "" && (
            <li className="flex">
              <p className="flex gap-1 rounded-[1.25rem] rounded-bl-md bg-card px-4 py-4" aria-label="답변을 쓰는 중">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-sub" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </p>
            </li>
          )}
        </ol>
      )}

      {error && <p role="alert" className="mt-4 rounded-2xl bg-warn/10 px-4 py-3.5 text-sm leading-relaxed text-warn">{error}</p>}
      <div ref={endRef} />

      <form
        className="fixed inset-x-0 z-10 bg-bg"
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <div className="mx-auto max-w-md px-5 pb-3 pt-2">
          <div className="flex items-end gap-2 rounded-[1.5rem] bg-card py-1.5 pl-5 pr-1.5">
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
              className="max-h-28 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] outline-none placeholder:text-sub"
            />
            <button type="submit" aria-label="보내기" disabled={busy || !draft.trim()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white disabled:bg-line">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function ChatPage() {
  return <Gate>{(me) => <Chat me={me} />}</Gate>;
}
