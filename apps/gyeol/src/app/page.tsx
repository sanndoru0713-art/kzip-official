"use client";

import Link from "next/link";
import Character from "@/components/Character";
import Gate from "@/components/Gate";
import { Bar, ScoreRing, TeaserValue } from "@/components/ui";
import { BOOKS, bookYear } from "@/lib/books";
import { GRANNY_CAUTION, GRANNY_GOOD, GRANNY_TODAY } from "@/lib/copy";
import { teasersFor } from "@/lib/teasers";
import { fortuneFor, todayKST } from "@/lib/fortune";
import { ELEMENTS, pillarHanja, pillarKo } from "@/lib/saju";

const LUCK = [
  { color: "초록", direction: "동쪽" },
  { color: "빨강", direction: "남쪽" },
  { color: "노랑", direction: "중앙" },
  { color: "흰색", direction: "서쪽" },
  { color: "검정", direction: "북쪽" },
];
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

export default function Home() {
  return (
    <Gate>
      {(me, saju) => {
        const t = todayKST();
        const f = fortuneFor(saju, me.gender, t.year, t.month, t.day);
        const luck = LUCK[saju.yong.yong];
        const weekday = WEEK[new Date(Date.UTC(t.year, t.month - 1, t.day)).getUTCDay()];
        const year = bookYear();
        // 날마다 다른 풀이집을 미리 보여 줍니다.
        const pick = BOOKS[(t.year * 372 + t.month * 31 + t.day) % BOOKS.length];
        const rows = [
          { label: "커리어", score: f.career, text: f.lines.career },
          { label: "금전", score: f.money, text: f.lines.money },
          { label: "연애", score: f.love, text: f.lines.love },
        ];
        return (
          <div className="space-y-3">
            <header className="mb-1 flex min-h-14 items-center justify-between px-1">
              <div>
                <p className="text-sm text-sub">
                  {t.month}월 {t.day}일 {weekday}요일
                </p>
                <h1 className="mt-0.5 text-xl font-bold tracking-tight">{me.name}님의 오늘</h1>
              </div>
              <span className="rounded-full bg-card px-3 py-1.5 text-xs font-medium text-body">
                {pillarKo(f.dayPillar)}일 <span className="text-sub">{pillarHanja(f.dayPillar)}</span>
              </span>
            </header>

            <section className="card flex items-center gap-4" style={{ background: "linear-gradient(140deg, var(--color-primary-soft), var(--color-card) 72%)" }}>
              <ScoreRing score={f.total} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-sub">오늘의 총운</p>
                  {f.mark && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        f.mark === "길" ? "bg-primary-soft text-primary" : "bg-warn/10 text-warn"
                      }`}
                    >
                      {f.mark === "길" ? "좋은 날" : "주의"}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[17px] font-semibold leading-snug">{f.headline}</p>
              </div>
            </section>

            <section className="flex items-end gap-3">
              <Character name="꽃분 할매" size={64} />
              <div className="flex-1 rounded-[1.25rem] rounded-bl-md bg-card px-4 py-3.5">
                <p className="text-xs font-semibold text-primary">꽃분 할매의 한마디</p>
                <p className="mt-1 text-[15px] leading-relaxed text-body">
                  {f.mark === "주의" ? GRANNY_CAUTION : f.mark === "길" ? GRANNY_GOOD : GRANNY_TODAY[Math.floor(f.god / 2)]}
                </p>
              </div>
            </section>

            <Link href={`/books/${pick.id}`} className="card block active:bg-fill">
              <div className="flex items-center gap-2">
                <Character name={pick.author.name} size={28} />
                <p className="text-sm font-semibold text-primary">{pick.author.name}가 미리 본 {me.name}님</p>
              </div>
              <ul className="mt-3 space-y-2.5">
                {teasersFor(pick, saju, me.gender, year).map((t) => (
                  <li key={t.label} className="flex items-center justify-between gap-3 text-[15px]">
                    <span className="text-body">{t.label}</span>
                    <TeaserValue t={t} />
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm font-semibold">
                가려진 내용은 풀이집에서 밝혀져요
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </p>
            </Link>

            <section className="card space-y-5">
              {rows.map((r) => (
                <div key={r.label}>
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-[15px] font-semibold">{r.label}</h2>
                    <span className="text-[15px] font-bold tabular-nums">{r.score}</span>
                  </div>
                  <div className="mt-2">
                    <Bar value={r.score} />
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-body">{r.text}</p>
                </div>
              ))}
            </section>

            <section className="card">
              <h2 className="text-[15px] font-semibold">왜 이런 점수인가요?</h2>
              <ul className="mt-3 space-y-2">
                {f.notes.map((n) => (
                  <li key={n} className="flex gap-2.5 text-sm leading-relaxed text-body">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
                    {n}
                  </li>
                ))}
              </ul>
              <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  ["용신", ELEMENTS[saju.yong.yong]],
                  ["행운의 색", luck.color],
                  ["방향", luck.direction],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-[0.875rem] bg-fill py-3">
                    <dt className="text-xs text-sub">{k}</dt>
                    <dd className="mt-0.5 text-[15px] font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <div className="grid grid-cols-2 gap-3">
              <Link href="/chat" className="card !bg-ink text-white active:opacity-90">
                <span className="block text-sm text-white/60">고민이 있다면</span>
                <span className="mt-0.5 block text-[17px] font-semibold">상담가에게 묻기</span>
              </Link>
              <Link href="/books" className="card active:bg-fill">
                <span className="block text-sm text-sub">깊이 알고 싶다면</span>
                <span className="mt-0.5 block text-[17px] font-semibold">풀이집 보기</span>
              </Link>
            </div>
          </div>
        );
      }}
    </Gate>
  );
}
