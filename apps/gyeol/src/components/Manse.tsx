"use client";

import { useMemo, useState } from "react";
import { Glyph } from "@/components/ui";
import { todayKST } from "@/lib/fortune";
import { manseDetail, manseMonth } from "@/lib/manse";
import { BRANCHES, BRANCHES_KO, Pillar, STEMS, STEMS_KO, branchElement, pillarHanja, pillarKo, stemElement } from "@/lib/saju";

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const YEARS = Array.from({ length: 151 }, (_, i) => 1900 + i);

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={flip ? "rotate-180" : ""} aria-hidden>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

function PillarTile({ label, p }: { label: string; p: Pillar }) {
  return (
    <div className="space-y-2 text-center">
      <p className="text-sm text-sub">{label}</p>
      <Glyph hanja={STEMS[p.stem]} ko={STEMS_KO[p.stem]} el={stemElement(p.stem)} />
      <Glyph hanja={BRANCHES[p.branch]} ko={BRANCHES_KO[p.branch]} el={branchElement(p.branch)} />
    </div>
  );
}

/** 만세력: 날짜별 일진·음력·절기 조회 */
export default function Manse() {
  const today = todayKST();
  const [ym, setYm] = useState({ year: today.year, month: today.month });
  const [selected, setSelected] = useState(today.day);

  const days = useMemo(() => manseMonth(ym.year, ym.month), [ym]);
  const picked = days[Math.min(selected, days.length) - 1];
  const detail = useMemo(() => manseDetail(picked, ym.year, ym.month), [picked, ym]);
  const isThisMonth = ym.year === today.year && ym.month === today.month;

  const go = (year: number, month: number, day = 1) => {
    const d = new Date(Date.UTC(year, month - 1, 1));
    if (d.getUTCFullYear() < 1900 || d.getUTCFullYear() > 2050) return;
    setYm({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 });
    setSelected(day);
  };

  const select = "h-11 appearance-none rounded-[0.875rem] bg-card px-3 text-[17px] font-bold outline-none";

  return (
    <>
      <header className="flex min-h-14 items-center gap-1.5 px-1">
        <select aria-label="연도" className={select} value={ym.year} onChange={(e) => go(Number(e.target.value), ym.month)}>
          {YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}
        </select>
        <select aria-label="월" className={select} value={ym.month} onChange={(e) => go(ym.year, Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m}월</option>)}
        </select>
        {!(isThisMonth && selected === today.day) && (
          <button onClick={() => go(today.year, today.month, today.day)} className="h-11 rounded-[0.875rem] px-3 text-sm font-semibold text-body">
            오늘
          </button>
        )}
        <div className="ml-auto flex gap-1.5">
          <button onClick={() => go(ym.year, ym.month - 1)} aria-label="이전 달" className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-body"><Chevron flip /></button>
          <button onClick={() => go(ym.year, ym.month + 1)} aria-label="다음 달" className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-body"><Chevron /></button>
        </div>
      </header>

      <section className="card !px-2">
        <div className="grid grid-cols-7 text-center text-xs text-sub">
          {WEEK.map((w, i) => <div key={w} className={`pb-2 ${i === 0 ? "text-warn" : ""}`}>{w}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {Array.from({ length: days[0].weekday }, (_, i) => <div key={`e${i}`} />)}
          {days.map((d) => {
            const on = picked.day === d.day;
            const isToday = isThisMonth && d.day === today.day;
            return (
              <button
                key={d.day}
                onClick={() => setSelected(d.day)}
                aria-pressed={on}
                aria-label={`${d.day}일 ${pillarKo(d.pillar)}일`}
                className={`mx-0.5 flex flex-col items-center rounded-[0.875rem] py-2 ${on ? "bg-ink text-white" : isToday ? "bg-fill" : ""}`}
              >
                <span className={`text-[15px] font-semibold tabular-nums ${!on && d.weekday === 0 ? "text-warn" : ""}`}>{d.day}</span>
                <span className={`mt-0.5 text-xs ${on ? "text-white/80" : "text-body"}`}>{pillarKo(d.pillar)}</span>
                <span className={`mt-0.5 text-xs ${on ? "text-white/70" : d.term ? "font-semibold text-warn" : "text-sub"}`}>
                  {d.term ? d.term.name : d.lunar.day === 1 ? `${d.lunar.month}월` : d.lunar.day}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-xs text-sub">날짜 · 일진 · 음력 날짜(초하루는 월) 또는 절기</p>
      </section>

      <section className="card">
        <p className="text-sm text-sub">
          음력 {picked.lunar.year}년 {picked.lunar.leap ? "윤" : ""}{picked.lunar.month}월 {picked.lunar.day}일
        </p>
        <p className="mt-1 text-xl font-bold tracking-tight">
          {ym.year}년 {ym.month}월 {picked.day}일 {WEEK[picked.weekday]}요일
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <PillarTile label="일" p={detail.day} />
          <PillarTile label="월" p={detail.month} />
          <PillarTile label="연" p={detail.year} />
        </div>
        {picked.term && (
          <p className="mt-4 rounded-[0.875rem] bg-fill px-4 py-3.5 text-[15px] leading-relaxed text-body">
            <b className="text-ink">{picked.term.name}</b> {picked.term.time}에 듭니다.
            {detail.before && ` 이 시각 전에 태어났다면 월주는 ${pillarKo(detail.before.month)}${
              detail.before.year.stem !== detail.year.stem ? `, 연주는 ${pillarKo(detail.before.year)}` : ""
            }입니다.`}
          </p>
        )}
        <details className="group mt-5 border-t border-line pt-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-body [&::-webkit-details-marker]:hidden">
            시간별 시주 보기
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sub transition group-open:rotate-180" aria-hidden>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <ul className="mt-3 divide-y divide-line">
            {detail.hours.map((h) => (
              <li key={h.name} className="flex items-center gap-3 py-3 text-[15px]">
                <span className="w-10 font-semibold">{h.name}</span>
                <span className="tabular-nums text-body">{h.range}</span>
                <span className="ml-auto font-semibold">{pillarKo(h.pillar)}</span>
                <span className="w-9 text-right text-sm text-sub">{pillarHanja(h.pillar)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-sub">
            시간은 태양시 기준입니다. 한국 시계로는 서울 기준 약 32분을 더한 시각(자시 23:32~01:32)이며, 밤 11시 이후의 일주는 다음 날로 넘어가는 기준입니다.
          </p>
        </details>
      </section>

      <p className="px-2 text-xs leading-relaxed text-sub">
        음력은 한국천문연구원 기준(양력 2050년까지), 절기 시각은 한국 표준시 기준입니다. 1900~2050년을 조회할 수 있습니다.
      </p>
    </>
  );
}
