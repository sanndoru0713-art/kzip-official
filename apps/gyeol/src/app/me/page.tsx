"use client";

import { useState } from "react";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";
import { Bar, PageTitle } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import {
  ANIMALS,
  BRANCHES,
  BRANCHES_KO,
  ELEMENTS,
  ELEMENT_COLORS,
  ELEMENT_TINTS,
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

function Glyph({ hanja, ko, el, god }: { hanja: string; ko: string; el: number; god: string }) {
  return (
    <div className="rounded-2xl py-3" style={{ background: ELEMENT_TINTS[el] }}>
      <p className="text-[26px] font-semibold leading-none" style={{ color: ELEMENT_COLORS[el] }}>{hanja}</p>
      <p className="mt-1.5 text-[11px] font-medium" style={{ color: ELEMENT_COLORS[el] }}>
        {ko} · {ELEMENTS[el]}
      </p>
      <p className="mt-0.5 text-[11px] text-sub">{god}</p>
    </div>
  );
}

function Chart({ me, saju }: { me: Profile; saju: Saju }) {
  const [, setMe] = useMe();
  const [editing, setEditing] = useState(false);
  const cols: { label: string; p: Pillar | null; self?: boolean }[] = [
    { label: "시주", p: saju.hour },
    { label: "일주", p: saju.day, self: true },
    { label: "월주", p: saju.month },
    { label: "연주", p: saju.year },
  ];
  const total = saju.elements.reduce((a, b) => a + b, 0);

  if (editing) {
    return (
      <div>
        <PageTitle title="정보 수정" />
        <div className="card">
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

  const birth = `${saju.solar.year}.${saju.solar.month}.${saju.solar.day}${
    me.hour !== null ? ` ${String(me.hour).padStart(2, "0")}:${String(me.minute ?? 0).padStart(2, "0")}` : ""
  }`;

  return (
    <div className="space-y-3">
      <PageTitle
        title={me.name}
        sub={`양력 ${birth}${me.hour === null ? " · 시각 모름" : ""} · ${ANIMALS[saju.year.branch]}띠`}
        right={
          <button onClick={() => setEditing(true)} className="rounded-full bg-card px-3.5 py-2 text-[13px] font-medium text-body">
            수정
          </button>
        }
      />

      <section className="card !px-4">
        <h2 className="px-2 text-[15px] font-semibold">나의 사주</h2>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {cols.map((c) => (
            <div key={c.label} className="space-y-2">
              <p className={`text-xs ${c.self ? "font-semibold text-primary" : "text-sub"}`}>{c.self ? "일주 · 나" : c.label}</p>
              {c.p ? (
                <>
                  <Glyph
                    hanja={STEMS[c.p.stem]}
                    ko={STEMS_KO[c.p.stem]}
                    el={stemElement(c.p.stem)}
                    god={c.self ? "일간" : TEN_GODS[tenGodOfStem(saju.day.stem, c.p.stem)]}
                  />
                  <Glyph
                    hanja={BRANCHES[c.p.branch]}
                    ko={BRANCHES_KO[c.p.branch]}
                    el={branchElement(c.p.branch)}
                    god={TEN_GODS[tenGodOfBranch(saju.day.stem, c.p.branch)]}
                  />
                </>
              ) : (
                <div className="flex h-[10.5rem] items-center justify-center rounded-2xl bg-fill text-xs text-sub">모름</div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="text-[15px] font-semibold">오행 분포</h2>
        <ul className="mt-4 space-y-3.5">
          {ELEMENTS.map((e, i) => (
            <li key={e} className="flex items-center gap-3 text-sm">
              <span className="w-5 font-semibold" style={{ color: ELEMENT_COLORS[i] }}>{e}</span>
              <span className="flex-1"><Bar value={(saju.elements[i] / total) * 100} color={ELEMENT_COLORS[i]} /></span>
              <span className="w-4 text-right tabular-nums text-sub">{saju.elements[i]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 rounded-2xl bg-fill px-4 py-3.5 text-sm leading-relaxed text-body">
          일간은 <b className="text-ink">{STEMS_KO[saju.day.stem]}({STEMS[saju.day.stem]})</b>, {ELEMENTS[stemElement(saju.day.stem)]}의 기운이에요. 여덟 글자 가운데{" "}
          {elSubj(saju.strongest)} 가장 많고 {elSubj(saju.weakest)} 가장 적어요.
        </p>
      </section>

      <p className="px-2 pt-2 text-xs leading-relaxed text-sub">
        연주·월주는 절기 시각, 일주·시주는 입력한 한국 시각 기준으로 계산합니다. 진태양시 보정과 과거 서머타임은 반영하지 않습니다. {BRAND.disclaimer}
      </p>
      <button
        onClick={() => {
          if (!window.confirm("이 기기에 저장된 프로필, 궁합 목록, 상담 기록을 모두 지울까요?")) return;
          Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
          window.location.href = "/";
        }}
        className="px-2 py-2 text-[13px] text-sub underline underline-offset-4"
      >
        모든 데이터 삭제
      </button>
    </div>
  );
}

export default function MePage() {
  return <Gate>{(me, saju) => <Chart me={me} saju={saju} />}</Gate>;
}
