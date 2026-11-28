"use client";

import Link from "next/link";
import Gate from "@/components/Gate";
import { BookCover, PageTitle } from "@/components/ui";
import { BOOKS, bookTitle, bookYear } from "@/lib/books";
import { useBooks } from "@/lib/store";

function List() {
  const [owned, , ready] = useBooks();
  if (!ready) return null;
  const year = bookYear();
  return (
    <div className="space-y-3">
      <PageTitle title="풀이집" sub="할매와 도령이 나 한 사람을 위해 쓰는 책" />
      {BOOKS.map((b) => (
        <Link key={b.id} href={`/books/${b.id}`} className="card flex gap-4 active:bg-fill">
          <BookCover title={bookTitle(b, year)} author={b.author.name} color={b.color} />
          <div className="min-w-0 flex-1 py-0.5">
            <p className="text-sm font-semibold text-primary">{b.author.name}</p>
            <p className="mt-0.5 text-[17px] font-bold leading-snug">{bookTitle(b, year)}</p>
            <p className="mt-0.5 text-sm text-sub">{b.subtitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-body">{b.intro}</p>
            <p className="mt-3 flex items-center gap-2">
              {owned[b.id] ? (
                <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">구매함 · 읽기</span>
              ) : (
                <span className="text-[17px] font-bold tabular-nums">{b.price.toLocaleString()}원</span>
              )}
              <span className="text-xs text-sub">{b.chapters.length}개 장</span>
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
