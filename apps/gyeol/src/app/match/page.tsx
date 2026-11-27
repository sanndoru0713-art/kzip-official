"use client";

import { useMemo, useState } from "react";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";
import { matchScore } from "@/lib/match";
import { ANIMALS, Profile, Saju, pillarHanja, safeSaju } from "@/lib/saju";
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
        <h1 className="font-serif text-2xl font-bold">사람 추가</h1>
        <div className="mt-8">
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
    <div>
      <p className="text-xs tracking-[0.3em] text-sub">MATCH</p>
      <h1 className="mt-2 font-serif text-3xl font-bold">누구와 결이 맞을까</h1>

      {ranked.length === 0 ? (
        <p className="mt-6 text-sm leading-relaxed text-sub">
          궁금한 사람의 생년월일을 추가하면 나와의 궁합을 점수와 근거로 보여 드립니다. 여러 명을 추가하면 잘 맞는 순서로 정렬됩니다.
        </p>
      ) : (
        <ol className="mt-8 border-t border-ink">
          {ranked.map(({ p, s, r }, i) => {
            const on = open === p.id;
            return (
              <li key={p.id} className="border-b border-line">
                <button className="flex w-full items-center gap-4 py-4 text-left" aria-expanded={on} onClick={() => setOpen(on ? null : p.id)}>
                  <span className="w-5 font-serif text-sm text-sub">{i + 1}</span>
                  <span className="flex-1">
                    <span className="block font-bold">
                      {p.name}
                      {p.relation && <span className="ml-2 text-xs font-normal text-sub">{p.relation}</span>}
                    </span>
                    <span className="text-xs text-sub">
                      {pillarHanja(s.day)}일주 · {ANIMALS[s.year.branch]}띠 · {r.summary}
                    </span>
                  </span>
                  <span className={`font-serif text-3xl font-bold ${i === 0 && ranked.length > 1 ? "text-accent" : ""}`}>{r.score}</span>
                </button>
                {on && (
                  <div className="pb-5 pl-9">
                    <ul className="space-y-2 text-sm leading-relaxed">
                      {r.notes.map((n) => <li key={n}>{n}</li>)}
                    </ul>
                    <button
                      className="mt-4 text-xs text-sub underline underline-offset-4"
                      onClick={() => {
                        if (window.confirm(`${p.name} 님을 목록에서 삭제할까요?`)) setPeople(people.filter((x) => x.id !== p.id));
                      }}
                    >
                      삭제
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <button onClick={() => setAdding(true)} className="mt-8 w-full bg-ink py-3.5 text-sm font-bold text-paper">
        사람 추가
      </button>
    </div>
  );
}

export default function MatchPage() {
  return <Gate>{(me, saju) => <Match me={me} saju={saju} />}</Gate>;
}
