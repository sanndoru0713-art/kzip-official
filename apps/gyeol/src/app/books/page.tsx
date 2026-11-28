"use client";

import Link from "next/link";
import Gate from "@/components/Gate";
import Character from "@/components/Character";
import { BookCover, PageTitle } from "@/components/ui";
import { BOOKS, bookTitle, bookYear } from "@/lib/books";
import { useBooks } from "@/lib/store";

function List() {
  const [owned, , ready] = useBooks();
  if (!ready) return null;
  const year = bookYear();
  return (
    <div className="space-y-3">
      <PageTitle title="풀이집" sub="나 한 사람을 위해 쓰는 사주 책" />

      <section className="card relative overflow-hidden !bg-ink text-white">
        <p className="text-sm text-white/60">세 사람의 이야기꾼</p>
        <p className="mt-1 max-w-[60%] text-xl font-bold leading-snug tracking-tight">
          할매와 도령이
          <br />
          내 사주를 책으로
        </p>
        <div className="mt-4 flex -space-x-3">
          {BOOKS.map((b) => (
            <span key={b.id} className="rounded-full ring-2 ring-ink">
              <Character name={b.author.name} size={52} />
            </span>
          ))}
        </div>
        <span className="absolute -right-6 -top-8 text-[120px] font-bold leading-none text-white/5" aria-hidden>
          結
        </span>
      </section>

      {BOOKS.map((b) => (
        <Link key={b.id} href={`/books/${b.id}`} className="card flex gap-4 active:bg-fill">
          <BookCover title={b.title} year={b.id === "year" ? year : undefined} author={b.author.name} color={b.color} />
          <div className="flex min-w-0 flex-1 flex-col py-0.5">
            <p className="text-sm font-semibold text-primary">{b.author.name}</p>
            <p className="mt-0.5 text-[17px] font-bold leading-snug">{bookTitle(b, year)}</p>
            <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-body">{b.intro}</p>
            <p className="mt-auto flex items-center justify-between pt-3">
              {owned[b.id] ? (
                <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white">구매함 · 읽기</span>
              ) : (
                <span className="text-[17px] font-bold tabular-nums">{b.price.toLocaleString()}원</span>
              )}
              <span className="rounded-full bg-fill px-2.5 py-1 text-xs font-medium text-body">{b.chapters.length}개 장</span>
            </p>
          </div>
        </Link>
      ))}
      <p className="px-2 text-xs leading-relaxed text-sub">풀이집은 구매 후 내 사주를 바탕으로 한 장씩 새로 작성되어 이 기기에 저장됩니다.</p>
    </div>
  );
}

export default function BooksPage() {
  return <Gate>{() => <List />}</Gate>;
}
