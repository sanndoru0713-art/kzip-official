"use client";

import { useMemo, useState } from "react";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";
import { Bar, PageTitle } from "@/components/ui";
import { matchScore } from "@/lib/match";
import { ANIMALS, ELEMENT_COLORS, ELEMENT_TINTS, Profile, Saju, pillarKo, safeSaju, stemElement } from "@/lib/saju";
import { usePeople } from "@/lib/store";

function Match({ saju }: { me: Profile; saju: Saju }) {
  const [people, setPeople, ready] = usePeople();
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const ranked = useMemo(
    () =>
      people
        .map((p) => {
          const s = safeSaju(p);
          return s ? { p, s, r: matchScore(saju, s) } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
        .sort((a, b) => b.r.score - a.r.score),
    [people, saju],
  );

  if (!ready) return null;

  if (adding) {
    return (
      <div>
        <PageTitle title="사람 추가" />
        <div className="card">
          <ProfileForm
            withRelation
            submitLabel="추가"
            onCancel={() => setAdding(false)}
            onSubmit={(p) => {
              setPeople([...people, p]);
              setOpen(p.id);
              setAdding(false);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <PageTitle title="궁합" sub={ranked.length > 1 ? "잘 맞는 순서로 보여드려요" : "나와 결이 맞는 사람을 찾아보세요"} />

      {ranked.length === 0 && (
        <section className="card py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 20s-7.5-4.4-7.5-9.7A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7C19.5 15.6 12 20 12 20z" />
            </svg>
          </div>
          <p className="mt-4 text-[17px] font-semibold">아직 등록한 사람이 없어요</p>
          <p className="mt-1.5 text-sm leading-relaxed text-sub">
            생년월일을 추가하면 나와의 궁합을
            <br />
            점수와 이유로 알려드려요
          </p>
        </section>
      )}

      {ranked.map(({ p, s, r }, i) => {
        const on = open === p.id;
        const el = stemElement(s.day.stem);
        return (
          <section key={p.id} className="card !p-0">
            <button className="flex w-full items-center gap-3.5 p-5 text-left" aria-expanded={on} onClick={() => setOpen(on ? null : p.id)}>
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[17px] font-semibold"
                style={{ background: ELEMENT_TINTS[el], color: ELEMENT_COLORS[el] }}
              >
                {p.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="max-w-[60%] shrink-0 truncate text-[17px] font-semibold">{p.name}</span>
                  {p.relation && <span className="min-w-0 truncate rounded-full bg-fill px-2 py-0.5 text-xs text-body">{p.relation}</span>}
                  {i === 0 && ranked.length > 1 && (
                    <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">1위</span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-sm text-sub">{r.summary}</span>
              </span>
              <span className="text-2xl font-bold tabular-nums tracking-tight">{r.score}</span>
            </button>
            {on && (
              <div className="px-5 pb-5">
                <Bar value={r.score} />
                <p className="mt-4 text-xs text-sub">
                  {pillarKo(s.day)}일주 · {ANIMALS[s.year.branch]}띠
                </p>
                <ul className="mt-2 space-y-2">
                  {r.notes.map((n) => (
                    <li key={n} className="flex gap-2.5 text-sm leading-relaxed text-body">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
                      {n}
                    </li>
                  ))}
                </ul>
                <button
                  className="mt-4 text-sm text-sub underline underline-offset-4"
                  onClick={() => {
                    if (window.confirm(`${p.name} 님을 목록에서 삭제할까요?`)) setPeople(people.filter((x) => x.id !== p.id));
                  }}
                >
                  삭제
                </button>
              </div>
            )}
          </section>
        );
      })}

      <div className="pt-2">
        <button onClick={() => setAdding(true)} className="btn">사람 추가</button>
      </div>
    </div>
  );
}

export default function MatchPage() {
  return <Gate>{(me, saju) => <Match me={me} saju={saju} />}</Gate>;
}
