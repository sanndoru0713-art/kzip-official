"use client";

import { useState } from "react";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";
import { BRAND } from "@/lib/brand";
import {
  ANIMALS,
  BRANCHES,
  BRANCHES_KO,
  ELEMENTS,
  ELEMENTS_HANJA,
  ELEMENT_COLORS,
  Pillar,
  Profile,
  STEMS,
  STEMS_KO,
  Saju,
  TEN_GODS,
  branchElement,
  elSubj,
  stemElement,
  tenGodOfBranch,
  tenGodOfStem,
} from "@/lib/saju";
import { KEYS, useMe } from "@/lib/store";

function Chart({ me, saju }: { me: Profile; saju: Saju }) {
  const [, setMe] = useMe();
  const [editing, setEditing] = useState(false);
  const cols: { label: string; p: Pillar | null; self?: boolean }[] = [
    { label: "시", p: saju.hour },
    { label: "일", p: saju.day, self: true },
    { label: "월", p: saju.month },
    { label: "연", p: saju.year },
  ];
  const total = saju.elements.reduce((a, b) => a + b, 0);

  if (editing) {
    return (
      <div>
        <h1 className="font-serif text-2xl font-bold">정보 수정</h1>
        <div className="mt-8">
          <ProfileForm
            initial={me}
            submitLabel="저장"
            onCancel={() => setEditing(false)}
            onSubmit={(p) => {
              setMe(p);
              window.location.reload();
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs tracking-[0.3em] text-sub">MY CHART</p>
      <h1 className="mt-2 font-serif text-3xl font-bold">{me.name}</h1>
      <p className="mt-2 text-sm text-sub">
        양력 {saju.solar.year}. {saju.solar.month}. {saju.solar.day}
        {me.hour !== null ? ` ${String(me.hour).padStart(2, "0")}:${String(me.minute ?? 0).padStart(2, "0")}` : " · 시각 미상"} ·{" "}
        {ANIMALS[saju.year.branch]}띠
      </p>

      <div className="mt-8 grid grid-cols-4 border-t border-ink text-center">
        {cols.map((c) => (
          <div key={c.label} className="border-b border-line py-4">
            <p className="text-xs text-sub">{c.label}주</p>
            {c.p ? (
              <>
                <p className="mt-2 text-[11px] text-sub">{c.self ? "나(일간)" : TEN_GODS[tenGodOfStem(saju.day.stem, c.p.stem)]}</p>
                <p className="font-serif text-4xl font-bold" style={{ color: ELEMENT_COLORS[stemElement(c.p.stem)] }}>{STEMS[c.p.stem]}</p>
                <p className="text-[11px] text-sub">{STEMS_KO[c.p.stem]}</p>
                <p className="mt-2 font-serif text-4xl font-bold" style={{ color: ELEMENT_COLORS[branchElement(c.p.branch)] }}>{BRANCHES[c.p.branch]}</p>
                <p className="text-[11px] text-sub">{BRANCHES_KO[c.p.branch]}</p>
                <p className="mt-1 text-[11px] text-sub">{TEN_GODS[tenGodOfBranch(saju.day.stem, c.p.branch)]}</p>
              </>
            ) : (
              <p className="mt-10 text-sm text-sub">미상</p>
            )}
          </div>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="text-xs tracking-widest text-sub">오행 분포</h2>
        <ul className="mt-3 space-y-2.5">
          {ELEMENTS.map((e, i) => (
            <li key={e} className="flex items-center gap-3 text-sm">
              <span className="w-10 font-serif font-bold">{ELEMENTS_HANJA[i]} {e}</span>
              <span className="h-1.5 flex-1 bg-line">
                <span className="block h-full" style={{ width: `${(saju.elements[i] / total) * 100}%`, background: ELEMENT_COLORS[i] }} />
              </span>
              <span className="w-4 text-right text-sub">{saju.elements[i]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed">
          일간은 <b>{STEMS_KO[saju.day.stem]}({STEMS[saju.day.stem]})</b>, {ELEMENTS[stemElement(saju.day.stem)]}의 기운입니다. 여덟 글자 가운데{" "}
          {elSubj(saju.strongest)} 가장 많고 {elSubj(saju.weakest)} 가장 적습니다.
        </p>
      </section>

      <div className="mt-10 flex gap-2">
        <button onClick={() => setEditing(true)} className="flex-1 border border-ink py-3 text-sm">정보 수정</button>
        <button
          onClick={() => {
            if (!window.confirm("이 기기에 저장된 프로필, 궁합 목록, 상담 기록을 모두 지울까요?")) return;
            Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
            window.location.href = "/";
          }}
          className="flex-1 border border-line py-3 text-sm text-sub"
        >
          모든 데이터 삭제
        </button>
      </div>

      <p className="mt-8 text-xs leading-relaxed text-sub">
        연주·월주는 절기 시각을 기준으로, 일주·시주는 입력한 한국 시각을 기준으로 계산합니다. 진태양시 보정과 과거 서머타임은 반영하지 않습니다.{" "}
        {BRAND.disclaimer}
      </p>
    </div>
  );
}

export default function MePage() {
  return <Gate>{(me, saju) => <Chart me={me} saju={saju} />}</Gate>;
}
