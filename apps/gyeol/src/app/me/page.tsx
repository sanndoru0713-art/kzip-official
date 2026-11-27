"use client";

import { useState } from "react";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";
import { Bar, PageTitle } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import {
  LuckReading,
  currentDaeun,
  currentLuck,
  daeun,
  gongmang,
  gyeokguk,
  natalRelations,
  readLuck,
  sinsals,
  twelveStage,
  yearPillar,
} from "@/lib/myeongri";
import {
  ANIMALS,
  BRANCHES,
  BRANCHES_KO,
  ELEMENTS,
  ELEMENT_COLORS,
  ELEMENT_TINTS,
  GOD_GROUPS,
  HIDDEN_STEMS,
  Pillar,
  Profile,
  STEMS,
  STEMS_KO,
  Saju,
  TEN_GODS,
  branchElement,
  elSubj,
  pillarKo,
  stemElement,
  tenGodOfBranch,
  tenGodOfStem,
} from "@/lib/saju";
import { KEYS, useMe } from "@/lib/store";

const TABS = ["원국", "분석", "운의 흐름"] as const;
type Tab = (typeof TABS)[number];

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

const ElChip = ({ el, label }: { el: number; label: string }) => (
  <div className="rounded-2xl py-3 text-center" style={{ background: ELEMENT_TINTS[el] }}>
    <p className="text-[11px] text-sub">{label}</p>
    <p className="mt-0.5 text-lg font-bold" style={{ color: ELEMENT_COLORS[el] }}>{ELEMENTS[el]}</p>
  </div>
);

const Tone = ({ tone }: { tone: LuckReading["tone"] }) =>
  tone ? (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone === "기신" ? "bg-warn/10 text-warn" : "bg-primary-soft text-ink"}`}>
      {tone}
    </span>
  ) : null;

function LuckRow({ label, r }: { label: string; r: LuckReading }) {
  return (
    <li className="py-3.5">
      <div className="flex items-center gap-2">
        <span className="w-16 shrink-0 text-[13px] text-sub">{label}</span>
        <span className="text-[17px] font-semibold">
          {STEMS[r.pillar.stem]}
          {BRANCHES[r.pillar.branch]}
        </span>
        <span className="text-[13px] text-sub">{pillarKo(r.pillar)}</span>
        <Tone tone={r.tone} />
        <span className="ml-auto text-[13px] text-body">
          {r.stemGod} · {r.branchGod} · {r.stage}
        </span>
      </div>
      {r.relations.length > 0 && <p className="mt-1.5 pl-[4.5rem] text-xs leading-relaxed text-sub">{r.relations.join(" / ")}</p>}
    </li>
  );
}

function Natal({ saju }: { saju: Saju }) {
  const cols: { label: string; p: Pillar | null; self?: boolean }[] = [
    { label: "시주", p: saju.hour },
    { label: "일주", p: saju.day, self: true },
    { label: "월주", p: saju.month },
    { label: "연주", p: saju.year },
  ];
  const total = saju.elements.reduce((a, b) => a + b, 0);
  const kong = gongmang(saju.day);
  return (
    <>
      <section className="card !px-4">
        <h2 className="px-2 text-[15px] font-semibold">사주팔자</h2>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {cols.map((c) => (
            <div key={c.label} className="space-y-2">
              <p className={`text-xs ${c.self ? "font-semibold text-ink" : "text-sub"}`}>{c.self ? "일주 · 나" : c.label}</p>
              {c.p ? (
                <>
                  <Glyph hanja={STEMS[c.p.stem]} ko={STEMS_KO[c.p.stem]} el={stemElement(c.p.stem)} god={c.self ? "일간" : TEN_GODS[tenGodOfStem(saju.day.stem, c.p.stem)]} />
                  <Glyph hanja={BRANCHES[c.p.branch]} ko={BRANCHES_KO[c.p.branch]} el={branchElement(c.p.branch)} god={TEN_GODS[tenGodOfBranch(saju.day.stem, c.p.branch)]} />
                  <div className="rounded-2xl bg-fill py-2.5">
                    <p className="text-[10px] text-sub">지장간</p>
                    <p className="text-[13px] font-medium tracking-wider">{HIDDEN_STEMS[c.p.branch].map(([s]) => STEMS[s]).join("")}</p>
                    <p className="mt-1.5 text-[10px] text-sub">십이운성</p>
                    <p className="text-[13px] font-medium">{twelveStage(saju.day.stem, c.p.branch)}</p>
                  </div>
                </>
              ) : (
                <div className="flex h-[16.5rem] items-center justify-center rounded-2xl bg-fill text-xs text-sub">모름</div>
              )}
            </div>
          ))}
        </div>
        <p className="mt-4 px-2 text-xs text-sub">
          공망 {kong.map((b) => `${BRANCHES[b]}(${BRANCHES_KO[b]})`).join(" · ")}
        </p>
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
    </>
  );
}

function Analysis({ saju }: { saju: Saju }) {
  const g = gyeokguk(saju);
  const rel = natalRelations(saju);
  const ss = sinsals(saju);
  const st = saju.strength;
  const de = stemElement(saju.day.stem);
  return (
    <>
      <section className="card">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold">신강 · 신약</h2>
          <span className="text-[17px] font-bold">{st.label}</span>
        </div>
        <div className="relative mt-5">
          <div className="h-2 rounded-full bg-fill" />
          <div className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card bg-ink" style={{ left: `${st.score}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-sub">
          <span>신약</span>
          <span>중화</span>
          <span>신강</span>
        </div>
        <div className="mt-4 flex gap-2">
          {[["득령", st.deukryeong], ["득지", st.deukji], ["득세", st.deukse]].map(([k, v]) => (
            <span key={k as string} className={`rounded-full px-3 py-1.5 text-xs font-medium ${v ? "bg-ink text-white" : "bg-fill text-sub"}`}>
              {k} {v ? "O" : "X"}
            </span>
          ))}
        </div>
        <ul className="mt-5 space-y-3">
          {GOD_GROUPS.map((name, i) => (
            <li key={name} className="flex items-center gap-3 text-sm">
              <span className="w-9 font-medium text-body">{name}</span>
              <span className="flex-1"><Bar value={saju.groups[i]} color={ELEMENT_COLORS[(de + i) % 5]} /></span>
              <span className="w-9 text-right tabular-nums text-sub">{saju.groups[i]}%</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-sub">
          일간을 돕는 비겁·인성의 비중이 {st.score}%입니다. 월지 30, 일지·시지 15, 나머지 자리 10의 가중치에 지장간 비율을 반영했습니다.
        </p>
      </section>

      <section className="card">
        <h2 className="text-[15px] font-semibold">용신</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <ElChip el={saju.yong.yong} label={`용신 · ${GOD_GROUPS[saju.yong.yongGroup]}`} />
          <ElChip el={saju.yong.hee} label={`희신 · ${GOD_GROUPS[saju.yong.heeGroup]}`} />
          <ElChip el={saju.yong.gi} label="기신" />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-body">{saju.yong.reason}</p>
        {saju.yong.johu !== null && (
          <p className="mt-2 text-sm leading-relaxed text-body">
            조후로는 {saju.yong.johu === 1 ? "추운 계절에 태어나 따뜻한 화" : "더운 계절에 태어나 시원한 수"}의 기운이 함께 필요합니다.
          </p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-sub">억부(강약의 균형) 기준의 계산값입니다. 유파에 따라 다르게 볼 수 있습니다.</p>
      </section>

      <section className="card">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold">격국</h2>
          <span className="text-[17px] font-bold">{g.name}</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-body">{g.basis}</p>
      </section>

      <section className="card">
        <h2 className="text-[15px] font-semibold">합 · 충 · 형 · 파 · 해</h2>
        {rel.length === 0 ? (
          <p className="mt-3 text-sm text-sub">원국 안에 두드러진 합충 관계가 없습니다.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {rel.map((r, i) => (
              <li key={i} className="flex items-center gap-3 py-3 text-sm">
                <span className="w-12 text-[17px] font-semibold tracking-wider">{r.glyphs}</span>
                <span className="font-medium">{r.kind}</span>
                <span className="ml-auto text-[13px] text-sub">{r.between}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2 className="text-[15px] font-semibold">신살</h2>
        {ss.length === 0 ? (
          <p className="mt-3 text-sm text-sub">해당하는 주요 신살이 없습니다.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {ss.map((x) => (
              <li key={x.name} className="py-3">
                <p className="flex items-baseline gap-2 text-[15px] font-semibold">
                  {x.name}
                  <span className="text-xs font-normal text-sub">{x.where}</span>
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-body">{x.meaning}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Flow({ me, saju }: { me: Profile; saju: Saju }) {
  const info = daeun(saju, me.gender);
  const cur = currentDaeun(info, saju);
  const luck = currentLuck();
  const [picked, setPicked] = useState(cur ?? info.list[0]);
  const reading = readLuck(saju, picked.pillar);
  const years = Array.from({ length: 5 }, (_, i) => luck.sajuYear + i);
  return (
    <>
      <section className="card !px-0">
        <div className="flex items-baseline justify-between px-6">
          <h2 className="text-[15px] font-semibold">대운</h2>
          <span className="text-[13px] text-sub">
            {info.forward ? "순행" : "역행"} · 대운수 {info.number}
            {saju.timeKnown ? "" : " (근사)"}
          </span>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto px-6 pb-1">
          {info.list.slice(0, 9).map((d) => {
            const on = d === picked;
            return (
              <button
                key={d.startYear}
                onClick={() => setPicked(d)}
                aria-pressed={on}
                className={`w-[4.5rem] shrink-0 rounded-2xl py-3 text-center ${on ? "bg-ink text-white" : "bg-fill"}`}
              >
                <p className={`text-[11px] ${on ? "text-white/60" : "text-sub"}`}>{d.startAge}세</p>
                <p className="mt-1 text-xl font-semibold leading-tight">
                  {STEMS[d.pillar.stem]}
                  <br />
                  {BRANCHES[d.pillar.branch]}
                </p>
                <p className={`mt-1 text-[11px] ${on ? "text-white/60" : d === cur ? "font-semibold text-ink" : "text-sub"}`}>{d === cur ? "현재" : d.startYear}</p>
              </button>
            );
          })}
        </div>
        <div className="mt-4 px-6">
          <p className="flex items-center gap-2 text-[15px] font-semibold">
            {picked.startYear}~{picked.endYear} · {pillarKo(picked.pillar)}대운 <Tone tone={reading.tone} />
          </p>
          <p className="mt-1.5 text-sm text-body">
            천간 {reading.stemGod} · 지지 {reading.branchGod} · 십이운성 {reading.stage}
          </p>
          {reading.relations.length > 0 && <p className="mt-1.5 text-xs leading-relaxed text-sub">{reading.relations.join(" / ")}</p>}
        </div>
      </section>

      <section className="card">
        <h2 className="text-[15px] font-semibold">세운</h2>
        <ul className="mt-1 divide-y divide-line">
          {years.map((y, i) => (
            <LuckRow key={y} label={i === 0 ? `${y} 올해` : String(y)} r={readLuck(saju, yearPillar(y))} />
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="text-[15px] font-semibold">이번 달 월운</h2>
        <ul>
          <LuckRow label="절기 기준" r={readLuck(saju, luck.month)} />
        </ul>
        <p className="text-xs leading-relaxed text-sub">세운은 입춘, 월운은 절기를 기준으로 바뀝니다. 십성 · 십성 · 십이운성 순으로 표시합니다.</p>
      </section>
    </>
  );
}

function Chart({ me, saju }: { me: Profile; saju: Saju }) {
  const [, setMe] = useMe();
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>("원국");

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

  const two = (n: number) => String(n).padStart(2, "0");
  const birth = `${saju.solar.year}.${saju.solar.month}.${saju.solar.day}${me.hour !== null ? ` ${two(me.hour)}:${two(me.minute ?? 0)}` : ""}`;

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

      <div className="flex rounded-2xl bg-line/70 p-1" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`h-10 flex-1 rounded-xl text-sm font-medium ${tab === t ? "bg-card text-ink shadow-sm" : "text-sub"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "원국" && <Natal saju={saju} />}
      {tab === "분석" && <Analysis saju={saju} />}
      {tab === "운의 흐름" && <Flow me={me} saju={saju} />}

      <p className="px-2 pt-2 text-xs leading-relaxed text-sub">
        {saju.clock
          ? `일주·시주는 ${saju.clock.note} 기준 ${two(saju.clock.hour)}:${two(saju.clock.minute)}(입력 시각 대비 ${saju.clock.offsetMin}분)으로 계산했습니다. ${me.lateZi ? "야자시를 적용했습니다. " : ""}`
          : "태어난 시각을 몰라 시주 없이 계산했습니다. "}
        연주·월주는 절입 시각 기준이며, 균시차는 반영하지 않습니다. {BRAND.disclaimer}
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
