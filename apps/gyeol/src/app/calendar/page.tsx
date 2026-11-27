"use client";

import { useMemo, useState } from "react";
import Gate from "@/components/Gate";
import Manse from "@/components/Manse";
import { Segment } from "@/components/ui";
import { Fortune, fortuneFor, todayKST } from "@/lib/fortune";
import { Profile, Saju, pillarHanja, pillarKo } from "@/lib/saju";

const MODES = ["내 운세", "만세력"] as const;
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={flip ? "rotate-180" : ""} aria-hidden>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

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
    <div className="space-y-3">
      <header className="mb-1 flex min-h-14 items-center justify-between px-1">
        <h1 className="text-2xl font-bold tracking-tight">
          {ym.year}년 {ym.month}월
        </h1>
        <div className="flex gap-1.5">
          <button onClick={() => move(-1)} aria-label="이전 달" className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-body"><Chevron flip /></button>
          <button onClick={() => move(1)} aria-label="다음 달" className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-body"><Chevron /></button>
        </div>
      </header>

      <section className="card !px-2">
        <div className="grid grid-cols-7 text-center text-xs text-sub">
          {WEEK.map((w) => <div key={w} className="pb-3">{w}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {Array.from({ length: offset }, (_, i) => <div key={`e${i}`} />)}
          {days.map((f) => {
            const d = f.date.day;
            const on = selected === d;
            const tone = on
              ? "bg-primary text-white"
              : f.mark === "길"
                ? "bg-primary-soft text-primary"
                : f.mark === "주의"
                  ? "text-sub ring-1 ring-inset ring-sub/50"
                  : "text-ink";
            return (
              <button key={d} onClick={() => setSelected(d)} aria-pressed={on} aria-label={`${d}일 ${f.total}점`} className="flex flex-col items-center gap-1 py-1">
                <span className={`text-xs ${isToday(d) ? "font-bold text-primary" : "text-sub"}`}>{isToday(d) ? "오늘" : d}</span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-semibold tabular-nums ${tone}`}>{f.total}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 flex justify-center gap-5 text-xs text-sub">
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-primary-soft ring-1 ring-primary/30" /> 좋은 날</span>
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full ring-1 ring-inset ring-sub/60" /> 주의할 날</span>
        </p>
      </section>

      {picked ? (
        <section className="card">
          <p className="text-sm text-sub">
            {ym.month}월 {picked.date.day}일 · {pillarKo(picked.dayPillar)}일 {pillarHanja(picked.dayPillar)} · {picked.tenGod}
          </p>
          <p className="mt-2 text-[17px] font-semibold leading-snug">{picked.headline}</p>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[["커리어", picked.career], ["금전", picked.money], ["연애", picked.love]].map(([k, v]) => (
              <div key={k} className="rounded-[0.875rem] bg-fill py-3">
                <dt className="text-xs text-sub">{k}</dt>
                <dd className="mt-0.5 text-[17px] font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-body">{picked.notes.join(" ")}</p>
        </section>
      ) : (
        <section className="card">
          <h2 className="text-[15px] font-semibold">이달의 좋은 날</h2>
          <ul className="mt-2">
            {best.map((f) => (
              <li key={f.date.day}>
                <button className="flex w-full items-center justify-between py-2.5 text-[15px]" onClick={() => setSelected(f.date.day)}>
                  <span>{ym.month}월 {f.date.day}일</span>
                  <span className="font-bold tabular-nums text-primary">{f.total}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Calendar({ me, saju }: { me: Profile; saju: Saju }) {
  const [mode, setMode] = useState<(typeof MODES)[number]>("내 운세");
  return (
    <div className="space-y-3">
      <Segment value={mode} options={MODES} onChange={setMode} />
      {mode === "내 운세" ? <Month me={me} saju={saju} /> : <Manse />}
    </div>
  );
}

export default function CalendarPage() {
  return <Gate>{(me, saju) => <Calendar me={me} saju={saju} />}</Gate>;
}
