"use client";

import Link from "next/link";
import Gate from "@/components/Gate";
import { BRAND } from "@/lib/brand";
import { fortuneFor, todayKST } from "@/lib/fortune";
import { ELEMENTS, pillarHanja, pillarKo } from "@/lib/saju";

const LUCK = [
  { color: "초록", direction: "동쪽" },
  { color: "붉은색", direction: "남쪽" },
  { color: "노랑", direction: "중앙" },
  { color: "흰색", direction: "서쪽" },
  { color: "검정", direction: "북쪽" },
];

export default function Home() {
  return (
    <Gate>
      {(me, saju) => {
        const t = todayKST();
        const f = fortuneFor(saju, me.gender, t.year, t.month, t.day);
        const luck = LUCK[saju.weakest];
        const rows = [
          { label: "커리어", score: f.career, text: f.lines.career },
          { label: "금전", score: f.money, text: f.lines.money },
          { label: "연애", score: f.love, text: f.lines.love },
        ];
        return (
          <div>
            <header className="flex items-baseline justify-between">
              <p className="text-xs tracking-[0.3em] text-sub">{BRAND.nameEn}</p>
              <p className="text-xs text-sub">
                {t.year}. {t.month}. {t.day} · {pillarHanja(f.dayPillar)}일
              </p>
            </header>

            <p className="mt-8 text-sm text-sub">{me.name} 님의 오늘</p>
            <div className="mt-1 flex items-end gap-3">
              <span className="font-serif text-8xl font-bold leading-none tracking-tight">{f.total}</span>
              <span className="pb-2 text-sm text-sub">/ 100</span>
              {f.mark && (
                <span className={`mb-2 ml-auto border px-2 py-0.5 text-xs ${f.mark === "길" ? "border-accent text-accent" : "border-ink"}`}>
                  {f.mark === "길" ? "좋은 날" : "주의"}
                </span>
              )}
            </div>
            <p className="mt-5 font-serif text-xl font-medium leading-snug">{f.headline}</p>

            <ul className="mt-8 border-t border-ink">
              {rows.map((r) => (
                <li key={r.label} className="flex gap-4 border-b border-line py-4">
                  <div className="w-14 shrink-0">
                    <p className="text-xs text-sub">{r.label}</p>
                    <p className="font-serif text-2xl font-bold">{r.score}</p>
                  </div>
                  <p className="text-sm leading-relaxed">{r.text}</p>
                </li>
              ))}
            </ul>

            <section className="mt-8">
              <h2 className="text-xs tracking-widest text-sub">오늘의 근거</h2>
              <p className="mt-2 text-sm leading-relaxed">
                오늘은 {pillarKo(f.dayPillar)}({pillarHanja(f.dayPillar)})일. {f.notes.join(" ")}
              </p>
            </section>

            <section className="mt-6 flex gap-8 text-sm">
              <div>
                <p className="text-xs text-sub">보완 기운</p>
                <p className="mt-1 font-bold">{ELEMENTS[saju.weakest]}</p>
              </div>
              <div>
                <p className="text-xs text-sub">색</p>
                <p className="mt-1 font-bold">{luck.color}</p>
              </div>
              <div>
                <p className="text-xs text-sub">방향</p>
                <p className="mt-1 font-bold">{luck.direction}</p>
              </div>
            </section>

            <Link href="/chat" className="mt-10 flex items-center justify-between bg-ink px-5 py-4 text-paper">
              <span className="text-sm font-bold">오늘 일, {BRAND.counselor}에게 물어보기</span>
              <span aria-hidden>→</span>
            </Link>
          </div>
        );
      }}
    </Gate>
  );
}
