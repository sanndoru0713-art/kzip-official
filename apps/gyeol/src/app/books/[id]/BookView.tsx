"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Gate from "@/components/Gate";
import Character from "@/components/Character";
import { BookCover, TeaserValue } from "@/components/ui";
import { Book, bookById, bookTitle, bookYear } from "@/lib/books";
import { currentDaeun, daeun, gyeokguk } from "@/lib/myeongri";
import { paymentMode } from "@/lib/purchase";
import { ELEMENT_TINTS, Profile, Saju, pillarKo } from "@/lib/saju";
import { OwnedBook, useBooks } from "@/lib/store";
import { streamText } from "@/lib/stream";
import { teasersFor } from "@/lib/teasers";

const Back = () => (
  <Link href="/books" aria-label="풀이집 목록으로" className="-ml-1 flex h-11 w-9 items-center justify-center text-body">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M15 6l-6 6 6 6" />
    </svg>
  </Link>
);

/** "## 소제목" 줄만 제목으로, 나머지는 문단으로 보여 줍니다. */
function Prose({ text }: { text: string }) {
  return (
    <div className="space-y-4">
      {text.split(/\n{2,}/).map((block, i) => {
        const t = block.trim();
        if (!t) return null;
        if (t.startsWith("## ")) {
          const [head, ...rest] = t.split("\n");
          return (
            <div key={i} className="space-y-2 pt-2">
              <h3 className="text-[17px] font-bold">{head.slice(3)}</h3>
              {rest.length > 0 && <p className="whitespace-pre-wrap text-[15px] leading-8 text-body">{rest.join("\n")}</p>}
            </div>
          );
        }
        return <p key={i} className="whitespace-pre-wrap text-[15px] leading-8 text-body">{t}</p>;
      })}
    </div>
  );
}

function Sales({ me, saju, book, year, onBuy }: { me: Profile; saju: Saju; book: Book; year: number; onBuy: () => void }) {
  const mode = paymentMode();
  const cur = currentDaeun(daeun(saju, me.gender), saju);
  return (
    <div className="space-y-3">
      <header className="flex min-h-14 items-center"><Back /></header>
      <section className="card flex flex-col items-center !pt-8 text-center" style={{ background: `linear-gradient(180deg, ${ELEMENT_TINTS[book.color]} 0%, var(--color-card) 62%)` }}>
        <BookCover title={book.title} year={book.id === "year" ? year : undefined} author={book.author.name} color={book.color} large />
        <h1 className="mt-5 text-2xl font-bold tracking-tight">{bookTitle(book, year)}</h1>
        <p className="mt-1 text-sm text-sub">{book.subtitle}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-body">{book.intro}</p>
      </section>

      <section className="card">
        <div className="flex items-end gap-3">
          <Character name={book.author.name} size={76} />
          <div className="relative flex-1 rounded-[1.125rem] rounded-bl-md bg-fill px-4 py-3.5">
            <p className="text-[15px] leading-relaxed text-body">{book.author.pitch}</p>
          </div>
        </div>
        <p className="mt-3 text-[15px] font-bold">
          {book.author.name} <span className="ml-1 text-sm font-normal text-sub">{book.author.role}</span>
        </p>
      </section>

      <section className="card">
        <h2 className="text-sm font-medium text-sub">{book.author.name}가 미리 본 {me.name}님</h2>
        <ul className="mt-3 divide-y divide-line">
          {teasersFor(book, saju, me.gender, year).map((t) => (
            <li key={t.label} className="flex items-center justify-between gap-3 py-3 text-[15px]">
              <span className="text-body">{t.label}</span>
              <TeaserValue t={t} />
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-sub">가려진 내용은 실제로 계산된 값이며, 풀이집 본문에서 이유와 함께 밝혀져요.</p>
      </section>

      <section className="card">
        <h2 className="text-sm font-medium text-sub">{me.name}님만을 위해 {book.author.name}가 씁니다</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-body">
          {pillarKo(saju.day)}일주, {gyeokguk(saju).name}
          {cur ? `, 지금 지나고 있는 ${pillarKo(cur.pillar)} 대운` : ""}을 바탕으로 구매 후 한 장씩 새로 작성돼요. 같은 책이라도 사람마다 내용이 달라요.
        </p>
      </section>

      <section className="card">
        <h2 className="text-sm font-medium text-sub">담기는 내용 · {book.chapters.length}개 장</h2>
        <ol className="mt-2 divide-y divide-line">
          {book.chapters.map((c, i) => (
            <li key={c.title} className="flex gap-3 py-3.5">
              <span className="w-5 shrink-0 text-[15px] font-bold tabular-nums text-primary">{i + 1}</span>
              <div>
                <p className="text-[15px] font-semibold">{c.title}</p>
                <p className="mt-0.5 text-sm text-sub">{c.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <p className="px-2 text-xs leading-relaxed text-sub">
        {mode === "test" ? "지금은 결제가 연결되지 않은 시제품이라 돈을 받지 않고 열어 드립니다. 가격은 확정 전 제안값입니다. " : ""}
        풀이집은 명리학 이론에 기반한 참고용 콘텐츠이며, 의료·법률·투자 판단을 대신하지 않습니다.
      </p>
      <div className="h-20" />

      <div className="fixed inset-x-0 z-10 border-t border-line bg-card" style={{ bottom: "calc(3.5rem + env(safe-area-inset-bottom))" }}>
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-2.5">
          <div className="shrink-0">
            <p className="text-xs text-sub">{book.chapters.length}개 장</p>
            <p className="text-[17px] font-bold tabular-nums">{book.price.toLocaleString()}원</p>
          </div>
          {mode === "test" ? (
            <button className="btn" onClick={onBuy}>
              테스트 구매 (결제 없음)
            </button>
          ) : (
            <button className="btn btn-ghost" disabled>
              결제 준비 중이에요
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Reader({ me, book, owned, save }: { me: Profile; book: Book; owned: OwnedBook; save: (o: OwnedBook) => void }) {
  const [writing, setWriting] = useState<{ index: number; text: string } | null>(null);
  const [error, setError] = useState("");
  const running = useRef(false);
  const latest = useRef(owned);
  latest.current = owned;

  async function writeMissing() {
    if (running.current) return;
    running.current = true;
    setError("");
    for (let i = 0; i < book.chapters.length; i++) {
      if (latest.current.chapters[i]) continue;
      setWriting({ index: i, text: "" });
      const { text, error } = await streamText("/api/book", { profile: me, bookId: book.id, chapter: i }, (soFar) => setWriting({ index: i, text: soFar }));
      if (error || !text) {
        setError(error || "이 장을 쓰지 못했습니다.");
        break;
      }
      const chapters = [...latest.current.chapters];
      chapters[i] = text;
      const next = { ...latest.current, chapters };
      latest.current = next;
      save(next);
    }
    setWriting(null);
    running.current = false;
  }

  useEffect(() => {
    writeMissing();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const done = owned.chapters.filter(Boolean).length;
  const total = book.chapters.length;

  return (
    <div className="space-y-3">
      <header className="flex min-h-14 items-center gap-2">
        <Back />
        <p className="text-sm text-sub">{done < total ? `${total}개 장 중 ${done}개 완성` : "완성된 풀이집"}</p>
      </header>

      <section className="card flex flex-col items-center py-8 text-center" style={{ background: `linear-gradient(180deg, ${ELEMENT_TINTS[book.color]} 0%, var(--color-card) 62%)` }}>
        <BookCover title={book.title} year={book.id === "year" ? owned.year : undefined} author={book.author.name} color={book.color} large />
        <h1 className="mt-5 text-2xl font-bold tracking-tight">{bookTitle(book, owned.year)}</h1>
        <p className="mt-1 text-sm text-sub">{book.author.name}가 {me.name}님에게</p>
      </section>

      {book.chapters.map((c, i) => {
        const text = owned.chapters[i] ?? (writing?.index === i ? writing.text : "");
        const isWriting = writing?.index === i && !owned.chapters[i];
        if (!text && !isWriting) return null;
        return (
          <section key={c.title} className="card">
            <p className="text-sm font-bold tabular-nums text-primary">{i + 1}장</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight">{c.title}</h2>
            <div className="mt-4">
              {text ? <Prose text={text} /> : null}
              {isWriting && <p className="mt-3 text-sm text-sub" aria-live="polite">{book.author.name}가 쓰는 중이에요…</p>}
            </div>
          </section>
        );
      })}

      {error && (
        <section className="card">
          <p role="alert" className="text-[15px] leading-relaxed text-warn">{error}</p>
          <p className="mt-1 text-sm text-sub">구매 내역과 이미 쓰인 장은 그대로 남아 있어요.</p>
          <button className="btn mt-4" onClick={writeMissing}>
            이어서 쓰기
          </button>
        </section>
      )}
    </div>
  );
}

function View({ me, saju, book }: { me: Profile; saju: Saju; book: Book }) {
  const [books, setBooks, ready] = useBooks();
  if (!ready) return null;
  const owned = books[book.id];
  const year = bookYear();
  if (!owned) {
    return (
      <Sales
        me={me}
        saju={saju}
        book={book}
        year={year}
        onBuy={() => setBooks({ ...books, [book.id]: { purchasedAt: new Date().toISOString(), year, chapters: book.chapters.map(() => null) } })}
      />
    );
  }
  return <Reader me={me} book={book} owned={owned} save={(o) => setBooks({ ...books, [book.id]: o })} />;
}

export default function BookView({ id }: { id: string }) {
  const book = bookById(id);
  if (!book) return null;
  return <Gate>{(me, saju) => <View me={me} saju={saju} book={book} />}</Gate>;
}
