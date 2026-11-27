"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Gate from "@/components/Gate";
import { Avatar, CoinPill } from "@/components/ui";
import { Counselor, counselorById } from "@/lib/counselors";
import { todayKST } from "@/lib/fortune";
import { Profile } from "@/lib/saju";
import { ChatMessage, useChat, usePeople, useWallet } from "@/lib/store";

const ERROR_MARK = "[[GYEOL_ERROR]]";

function Chat({ me, c }: { me: Profile; c: Counselor }) {
  const t = todayKST();
  const [history, setHistory, ready] = useChat(c.id);
  const [people] = usePeople();
  const { wallet, ready: walletReady, freeLeft, canAsk, charge } = useWallet(`${t.year}-${t.month}-${t.day}`);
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
    if (!question || busy || !canAsk(c)) return;
    const next: ChatMessage[] = [...history, { role: "user", content: question }];
    setHistory(next);
    setDraft("");
    setError("");
    setStreaming("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: me, people, messages: next, counselor: c.id }),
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
      if (body.trim()) {
        setHistory([...next, { role: "assistant", content: body.trim() }]);
        if (!failure) charge(c); // 온전한 답변을 받았을 때만 차감
      }
      if (failure) setError(`${failure} 코인은 차감되지 않았어요.`);
    } catch (e) {
      setError(`${e instanceof Error ? e.message : "응답을 받지 못했습니다."} 코인은 차감되지 않았어요.`);
    } finally {
      setStreaming(null);
    }
  }

  if (!ready || !walletReady) return null;
  const shown: ChatMessage[] = streaming ? [...history, { role: "assistant", content: streaming }] : history;
  const free = freeLeft(c);
  const allowed = canAsk(c);

  return (
    <div className="pb-28">
      <header className="mb-4 flex min-h-14 items-center gap-3">
        <Link href="/chat" aria-label="상담가 목록으로" className="-ml-1 flex h-11 w-9 items-center justify-center text-body">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </Link>
        <Avatar name={c.name} color={c.color} size={40} />
        <div className="min-w-0 flex-1">
          <h1 className="text-[17px] font-bold leading-tight">{c.name}</h1>
          <p className="truncate text-sm text-sub">{c.field} 상담</p>
        </div>
        <CoinPill coins={wallet.coins} />
      </header>

      {shown.length === 0 && !busy ? (
        <div className="space-y-2">
          <div className="card">
            <p className="text-[15px] leading-relaxed text-body">
              안녕하세요, {me.name}님. {c.intro}
            </p>
          </div>
          <p className="px-1 pb-1 pt-3 text-sm font-medium text-sub">이런 걸 물어보세요</p>
          {c.suggestions.map((s) => (
            <button key={s} disabled={!allowed} className="card flex w-full items-center justify-between !py-4 text-left text-[15px] active:bg-fill disabled:opacity-50" onClick={() => send(s)}>
              {s}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-sub" aria-hidden>
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          ))}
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

      {error && <p role="alert" className="mt-4 rounded-[0.875rem] bg-warn/10 px-4 py-3.5 text-sm leading-relaxed text-warn">{error}</p>}
      {history.length > 0 && !busy && (
        <button
          className="mt-4 px-1 text-sm text-sub underline underline-offset-4"
          onClick={() => {
            if (window.confirm(`${c.name}와의 대화 기록을 모두 지울까요?`)) setHistory([]);
          }}
        >
          대화 지우기
        </button>
      )}
      <div ref={endRef} />

      <div className="fixed inset-x-0 z-10 bg-bg" style={{ bottom: "calc(3.5rem + env(safe-area-inset-bottom))" }}>
        <div className="mx-auto max-w-md px-4 pb-3 pt-2">
          {allowed ? (
            <>
              <form
                className="flex items-end gap-2 rounded-[1.5rem] bg-card py-1.5 pl-5 pr-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(draft);
                }}
              >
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
                  placeholder={`${c.name}에게 고민을 적어 주세요`}
                  className="max-h-28 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-sub"
                />
                <button type="submit" aria-label="보내기" disabled={busy || !draft.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white disabled:bg-line">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 19V5M6 11l6-6 6 6" />
                  </svg>
                </button>
              </form>
              <p className="mt-1.5 text-center text-xs text-sub">
                {free > 0 ? `오늘 무료 질문 ${free}회 남았어요` : `질문 1회에 ${c.cost}코인이 사용돼요`}
              </p>
            </>
          ) : (
            <div className="card flex items-center gap-3 !py-4">
              <p className="flex-1 text-[15px] leading-snug">
                <b>코인이 부족해요.</b>
                <span className="block text-sm text-sub">
                  {c.name}에게 물으려면 {c.cost}코인이 필요해요
                </span>
              </p>
              <Link href="/shop" className="btn !h-11 !w-auto shrink-0 px-5 text-sm">
                충전하기
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="card mt-6 text-center">
      <p className="text-[17px] font-semibold">상담가를 찾을 수 없어요</p>
      <Link href="/chat" className="btn mt-4">
        상담가 목록으로
      </Link>
    </div>
  );
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const c = counselorById(id);
  return <Gate>{(me) => (c ? <Chat me={me} c={c} /> : <NotFound />)}</Gate>;
}
