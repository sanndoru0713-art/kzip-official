"use client";

import { useMemo, useState } from "react";
import Gate from "@/components/Gate";
import { Fortune, fortuneFor, todayKST } from "@/lib/fortune";
import { Profile, Saju, pillarHanja, pillarKo } from "@/lib/saju";

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

function Month({ me, saju }: { me: Profile; saju: Saju }) {
  const today = todayKST();
  const [ym, setYm] = useState({ year: today.year, month: today.month });
  const [selected, setSelected] = useState<number | null>(today.day);

  const days = useMemo(() => {
    const count = new Date(Date.UTC(ym.year, ym.month, 0)).getUTCDate();
    return Array.from({ length: count }, (_, i) => fortuneFor(saju, me.gender, ym.year, ym.month, i + 1));
  }, [saju, me.gender, ym]);

  const offset = new Date(Date.UTC(ym.year, ym.month - 1, 1)).getUTCDay();
  const move = (delta: number) => {
    const d = new Date(Date.UTC(ym.year, ym.month - 1 + delta, 1));
    setYm({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 });
    setSelected(null);
  };
  const best = [...days].sort((a, b) => b.total - a.total).slice(0, 3);
  const picked: Fortune | null = selected ? days[selected - 1] ?? null : null;
  const isToday = (d: number) => ym.year === today.year && ym.month === today.month && d === today.day;

  return (
    <div>
      <header className="flex items-center justify-between">
        <button onClick={() => move(-1)} aria-label="이전 달" className="h-10 w-10 text-lg">←</button>
        <h1 className="font-serif text-2xl font-bold">
          {ym.year}년 {ym.month}월
        </h1>
        <button onClick={() => move(1)} aria-label="다음 달" className="h-10 w-10 text-lg">→</button>
      </header>

      <div className="mt-6 grid grid-cols-7 text-center text-xs text-sub">
        {WEEK.map((w) => <div key={w} className="pb-2">{w}</div>)}
      </div>
      <div className="grid grid-cols-7 border-t border-ink">
        {Array.from({ length: offset }, (_, i) => <div key={`e${i}`} />)}
        {days.map((f) => {
          const d = f.date.day;
          const on = selected === d;
          return (
            <button
              key={d}
              onClick={() => setSelected(d)}
              aria-pressed={on}
              aria-label={`${d}일 ${f.total}점`}
              className={`flex h-16 flex-col items-center justify-center gap-0.5 border-b border-line ${on ? "bg-ink text-paper" : ""}`}
            >
              <span className={`text-[11px] ${on ? "text-paper/70" : isToday(d) ? "font-bold text-accent" : "text-sub"}`}>{d}</span>
              <span className={`font-serif text-base font-bold ${!on && f.total < 60 ? "text-sub" : ""}`}>{f.total}</span>
              <span
                className={`h-1 w-1 rounded-full ${
                  f.mark === "길" ? "bg-accent" : f.mark === "주의" ? (on ? "border border-paper" : "border border-ink") : "bg-transparent"
                }`}
              />
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex gap-4 text-xs text-sub">
        <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-accent" /> 좋은 날</span>
        <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full border border-ink" /> 주의할 날</span>
      </p>

      {picked ? (
        <section className="mt-8 border-t border-ink pt-5">
          <p className="text-xs text-sub">
            {ym.month}월 {picked.date.day}일 · {pillarKo(picked.dayPillar)}({pillarHanja(picked.dayPillar)})일 · {picked.tenGod}
          </p>
          <p className="mt-2 font-serif text-lg font-medium leading-snug">{picked.headline}</p>
          <dl className="mt-4 flex gap-8 text-sm">
            {[["커리어", picked.career], ["금전", picked.money], ["연애", picked.love]].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-sub">{k}</dt>
                <dd className="font-serif text-xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-sub">{picked.notes.join(" ")}</p>
        </section>
      ) : (
        <section className="mt-8 border-t border-ink pt-5">
          <h2 className="text-xs tracking-widest text-sub">이달의 좋은 날</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {best.map((f) => (
              <li key={f.date.day} className="flex justify-between">
                <button className="underline underline-offset-4" onClick={() => setSelected(f.date.day)}>
                  {ym.month}월 {f.date.day}일
                </button>
                <span className="font-serif font-bold">{f.total}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function CalendarPage() {
  return <Gate>{(me, saju) => <Month me={me} saju={saju} />}</Gate>;
}
