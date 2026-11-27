"use client";

import { useState } from "react";
import Gate from "@/components/Gate";
import ProfileForm from "@/components/ProfileForm";
import { Bar, PageTitle } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { DAY_MASTER, ELEMENT_TIPS, STRENGTH_TEXT, TONE_TEXT, gyeokText, luckTheme, relationText } from "@/lib/copy";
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
  pillarHanja,
  pillarKo,
  stemElement,
  tenGodOfBranch,
  tenGodOfStem,
} from "@/lib/saju";
import { KEYS, useMe } from "@/lib/store";

const TABS = ["요약", "사주표", "운의 흐름"] as const;
type Tab = (typeof TABS)[number];

/** 한자 글자를 한글 독음으로 */
const readKo = (glyphs: string) =>
  [...glyphs].map((g) => STEMS_KO[STEMS.indexOf(g)] ?? BRANCHES_KO[BRANCHES.indexOf(g)] ?? g).join("·");

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-sm font-medium text-sub">{children}</h2>;

/** 접어 두는 전문 내용 */
function More({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group mt-5 border-t border-line pt-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-body [&::-webkit-details-marker]:hidden">
        {label}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sub transition group-open:rotate-180" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

const Tone = ({ tone }: { tone: LuckReading["tone"] }) =>
  tone ? (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone === "기신" ? "bg-warn/10 text-warn" : "bg-ink text-white"}`}>
      {TONE_TEXT[tone]}
    </span>
  ) : null;

// ── 요약 ────────────────────────────────────────────────────

function Summary({ saju }: { saju: Saju }) {
  const dm = saju.day.stem;
  const el = stemElement(dm);
  const st = saju.strength;
  const g = gyeokguk(saju);
  const ss = sinsals(saju).filter((x) => x.name !== "공망");
  const tip = ELEMENT_TIPS[saju.yong.yong];
  return (
    <>
      <section className="card">
        <H2>나는 어떤 사람?</H2>
        <div className="mt-4 flex items-center gap-4">
          <div className="flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-3xl" style={{ background: ELEMENT_TINTS[el] }}>
            <span className="text-[28px] font-semibold leading-none" style={{ color: ELEMENT_COLORS[el] }}>{STEMS[dm]}</span>
            <span className="mt-1 text-xs font-medium" style={{ color: ELEMENT_COLORS[el] }}>{STEMS_KO[dm]} · {ELEMENTS[el]}</span>
          </div>
          <p className="text-[22px] font-bold leading-snug tracking-tight">{DAY_MASTER[dm].title}</p>
        </div>
        <p className="mt-4 text-base leading-relaxed text-body">{DAY_MASTER[dm].text}</p>
      </section>

      <section className="card">
        <H2>내 기운의 세기</H2>
        <p className="mt-2 text-[22px] font-bold tracking-tight">{STRENGTH_TEXT[st.label].short}</p>
        <div className="relative mt-5">
          <div className="h-2 rounded-full bg-fill" />
          <div className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-card bg-ink shadow" style={{ left: `${Math.max(4, Math.min(96, st.score))}%` }} />
        </div>
        <div className="mt-2.5 flex justify-between text-xs text-sub">
          <span>부드러움</span>
          <span>균형</span>
          <span>강함</span>
        </div>
        <p className="mt-4 text-base leading-relaxed text-body">{STRENGTH_TEXT[st.label].text}</p>
      </section>

      <section className="card">
        <H2>나에게 필요한 기운</H2>
        <div className="mt-4 flex items-center gap-4">
          <div className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-3xl text-[28px] font-bold" style={{ background: ELEMENT_TINTS[saju.yong.yong], color: ELEMENT_COLORS[saju.yong.yong] }}>
            {ELEMENTS[saju.yong.yong]}
          </div>
          <p className="text-base leading-relaxed text-body">
            <b className="text-ink">{tip.color}</b> 계열의 색, <b className="text-ink">{tip.direction}</b> 방향이 잘 맞아요.
          </p>
        </div>
        <p className="mt-4 rounded-2xl bg-fill px-4 py-3.5 text-[15px] leading-relaxed text-body">
          이런 걸 해 보세요: {tip.todo}
        </p>
        <More label="왜 그런가요?">
          <p className="text-[15px] leading-relaxed text-body">{saju.yong.reason}</p>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["용신", saju.yong.yong],
              ["희신 (도움)", saju.yong.hee],
              ["기신 (주의)", saju.yong.gi],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-2xl py-3" style={{ background: ELEMENT_TINTS[v as number] }}>
                <dt className="text-xs text-sub">{k}</dt>
                <dd className="mt-0.5 text-lg font-bold" style={{ color: ELEMENT_COLORS[v as number] }}>{ELEMENTS[v as number]}</dd>
              </div>
            ))}
          </dl>
          {saju.yong.johu !== null && (
            <p className="mt-3 text-sm leading-relaxed text-sub">
              {saju.yong.johu === 1 ? "추운 계절에 태어나 따뜻한 화" : "더운 계절에 태어나 시원한 수"}의 기운도 함께 있으면 좋아요.
            </p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-sub">강약의 균형(억부)을 기준으로 계산했어요. 유파에 따라 다르게 볼 수 있어요.</p>
        </More>
      </section>

      <section className="card">
        <H2>타고난 틀</H2>
        <p className="mt-2 text-[22px] font-bold tracking-tight">{g.name}</p>
        <p className="mt-2 text-base leading-relaxed text-body">{gyeokText(g.name)}</p>
      </section>

      {ss.length > 0 && (
        <section className="card">
          <H2>타고난 별</H2>
          <ul className="mt-2 divide-y divide-line">
            {ss.map((x) => (
              <li key={x.name} className="py-3.5">
                <p className="text-[17px] font-semibold">{x.name}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-body">{x.meaning}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

// ── 사주표 ───────────────────────────────────────────────────

function Glyph({ hanja, ko, el, god }: { hanja: string; ko: string; el: number; god: string }) {
  return (
    <div className="rounded-2xl py-3.5" style={{ background: ELEMENT_TINTS[el] }}>
      <p className="text-[28px] font-semibold leading-none" style={{ color: ELEMENT_COLORS[el] }}>{hanja}</p>
      <p className="mt-2 text-[13px] font-semibold" style={{ color: ELEMENT_COLORS[el] }}>{ko}</p>
      <p className="mt-0.5 text-xs text-sub">{god}</p>
    </div>
  );
}

function Table({ saju }: { saju: Saju }) {
  const cols: { label: string; p: Pillar | null; self?: boolean }[] = [
    { label: "시", p: saju.hour },
    { label: "일 (나)", p: saju.day, self: true },
    { label: "월", p: saju.month },
    { label: "연", p: saju.year },
  ];
  const total = saju.elements.reduce((a, b) => a + b, 0);
  const rel = natalRelations(saju);
  const de = stemElement(saju.day.stem);
  const st = saju.strength;
  return (
    <>
      <section className="card !px-4">
        <div className="px-2">
          <H2>사주팔자</H2>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {cols.map((c) => (
            <div key={c.label} className="space-y-2">
              <p className={`text-[13px] ${c.self ? "font-bold text-ink" : "text-sub"}`}>{c.label}</p>
              {c.p ? (
                <>
                  <Glyph hanja={STEMS[c.p.stem]} ko={STEMS_KO[c.p.stem]} el={stemElement(c.p.stem)} god={c.self ? "나" : TEN_GODS[tenGodOfStem(saju.day.stem, c.p.stem)]} />
                  <Glyph hanja={BRANCHES[c.p.branch]} ko={BRANCHES_KO[c.p.branch]} el={branchElement(c.p.branch)} god={TEN_GODS[tenGodOfBranch(saju.day.stem, c.p.branch)]} />
                </>
              ) : (
                <div className="flex h-[13.5rem] items-center justify-center rounded-2xl bg-fill text-sm text-sub">모름</div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 px-2 text-[13px]">
          {ELEMENTS.map((e, i) => (
            <span key={e} className="flex items-center gap-1.5 text-body">
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: ELEMENT_COLORS[i] }} />
              {e}
            </span>
          ))}
        </div>
        <div className="px-2">
          <More label="지장간 · 십이운성 · 공망">
            <table className="w-full text-center text-[15px]">
              <tbody className="divide-y divide-line">
                <tr>
                  <th className="w-16 py-2.5 text-left text-sm font-normal text-sub">지장간</th>
                  {cols.map((c) => <td key={c.label} className="font-medium">{c.p ? HIDDEN_STEMS[c.p.branch].map(([s]) => STEMS_KO[s]).join(" ") : "–"}</td>)}
                </tr>
                <tr>
                  <th className="py-2.5 text-left text-sm font-normal text-sub">십이운성</th>
                  {cols.map((c) => <td key={c.label} className="font-medium">{c.p ? twelveStage(saju.day.stem, c.p.branch) : "–"}</td>)}
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-sm text-sub">공망: {gongmang(saju.day).map((b) => BRANCHES_KO[b]).join(" · ")}</p>
          </More>
        </div>
      </section>

      <section className="card">
        <H2>오행 분포</H2>
        <ul className="mt-4 space-y-4">
          {ELEMENTS.map((e, i) => (
            <li key={e} className="flex items-center gap-3">
              <span className="w-5 text-base font-bold" style={{ color: ELEMENT_COLORS[i] }}>{e}</span>
              <span className="flex-1"><Bar value={(saju.elements[i] / total) * 100} color={ELEMENT_COLORS[i]} /></span>
              <span className="w-10 text-right text-[15px] tabular-nums text-body">{saju.elements[i]}개</span>
            </li>
          ))}
        </ul>
        <More label="십성 세력과 강약 판정 근거">
          <ul className="space-y-3.5">
            {GOD_GROUPS.map((name, i) => (
              <li key={name} className="flex items-center gap-3 text-[15px]">
                <span className="w-10 font-medium text-body">{name}</span>
                <span className="flex-1"><Bar value={saju.groups[i]} color={ELEMENT_COLORS[(de + i) % 5]} /></span>
                <span className="w-10 text-right tabular-nums text-body">{saju.groups[i]}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-sub">
            나를 돕는 비겁·인성이 {st.score}%로 {st.label}입니다. 득령 {st.deukryeong ? "O" : "X"} · 득지 {st.deukji ? "O" : "X"} · 득세 {st.deukse ? "O" : "X"}.
            월지 30, 일지·시지 15, 나머지 10의 가중치에 지장간 비율을 반영했어요.
          </p>
        </More>
      </section>

      <section className="card">
        <H2>글자들 사이의 관계</H2>
        {rel.length === 0 ? (
          <p className="mt-3 text-base text-body">서로 크게 끌어당기거나 부딪히는 글자가 없어요.</p>
        ) : (
          <>
            <p className="mt-2 text-[22px] font-bold tracking-tight">
              끌어당김 {rel.filter((r) => relationText(r.kind).good).length} · 부딪힘 {rel.filter((r) => !relationText(r.kind).good).length}
            </p>
            <More label="하나씩 보기">
              <ul className="divide-y divide-line">
                {rel.map((r, i) => {
                  const t = relationText(r.kind);
                  return (
                    <li key={i} className="flex items-start gap-3 py-3.5">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${t.good ? "bg-ink" : "bg-warn"}`} />
                      <div>
                        <p className="text-base font-semibold">
                          {readKo(r.glyphs)} <span className="font-normal text-body">{r.kind.replace(/\(.+\)/, "")}</span>
                        </p>
                        <p className="mt-0.5 text-[15px] text-body">{t.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </More>
          </>
        )}
      </section>
    </>
  );
}

// ── 운의 흐름 ─────────────────────────────────────────────────

function Flow({ me, saju }: { me: Profile; saju: Saju }) {
  const info = daeun(saju, me.gender);
  const cur = currentDaeun(info, saju);
  const luck = currentLuck();
  const [picked, setPicked] = useState(cur ?? info.list[0]);
  const reading = readLuck(saju, picked.pillar);
  const theme = luckTheme(reading.god);
  const years = Array.from({ length: 5 }, (_, i) => luck.sajuYear + i);
  const month = readLuck(saju, luck.month);

  const Detail = ({ r }: { r: LuckReading }) => (
    <p className="mt-2 text-sm leading-relaxed text-sub">
      {pillarHanja(r.pillar)} · 천간 {r.stemGod} · 지지 {r.branchGod} · 십이운성 {r.stage}
      {r.relations.length > 0 && ` · 원국과 ${r.relations.length}개의 합충 관계`}
    </p>
  );

  return (
    <>
      <section className="card !px-0">
        <div className="px-6">
          <H2>{picked === cur ? "지금의 10년" : `${picked.startAge}세부터의 10년`}</H2>
          <p className="mt-2 text-[22px] font-bold tracking-tight">{theme.key}의 시기</p>
          <p className="mt-1 text-sm text-sub">
            {picked.startYear}~{picked.endYear}년 · {pillarKo(picked.pillar)} 대운
          </p>
          <p className="mt-3 text-base leading-relaxed text-body">{theme.text}</p>
          {reading.tone && <p className="mt-3"><Tone tone={reading.tone} /></p>}
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto px-6 pb-1">
          {info.list.slice(0, 9).map((d) => {
            const on = d === picked;
            return (
              <button key={d.startYear} onClick={() => setPicked(d)} aria-pressed={on} className={`w-[4.75rem] shrink-0 rounded-2xl py-3 text-center ${on ? "bg-ink text-white" : "bg-fill"}`}>
                <p className={`text-xs ${on ? "text-white/70" : "text-sub"}`}>{d.startAge}세~</p>
                <p className="mt-1 text-[17px] font-semibold">{pillarKo(d.pillar)}</p>
                <p className={`mt-1 text-xs ${on ? "text-white/70" : d === cur ? "font-bold text-ink" : "text-sub"}`}>{d === cur ? "지금" : d.startYear}</p>
              </button>
            );
          })}
        </div>
        <div className="px-6">
          <More label="전문 정보">
            <p className="text-sm text-sub">
              {info.forward ? "순행" : "역행"} · 대운수 {info.number}
              {saju.timeKnown ? "" : " (시각을 몰라 근사값)"}
            </p>
            <Detail r={reading} />
          </More>
        </div>
      </section>

      <section className="card">
        <H2>올해와 앞으로</H2>
        <ul className="mt-1 divide-y divide-line">
          {years.map((y, i) => {
            const r = readLuck(saju, yearPillar(y));
            const t = luckTheme(r.god);
            return (
              <li key={y} className="py-4">
                <div className="flex items-center gap-3">
                  <span className="w-[3.25rem] shrink-0 text-[17px] font-bold tabular-nums">{y}</span>
                  <span className="flex-1 text-base font-medium">{t.key}</span>
                  {i === 0 && <span className="rounded-full bg-fill px-2.5 py-1 text-xs font-semibold text-body">올해</span>}
                </div>
                <p className="mt-1 pl-[4rem] text-[15px] leading-relaxed text-body">{t.text}</p>
                {r.tone && <p className="mt-2 pl-[4rem]"><Tone tone={r.tone} /></p>}
              </li>
            );
          })}
        </ul>
        <More label="간지와 전문 정보">
          <ul className="space-y-3">
            {years.map((y) => {
              const r = readLuck(saju, yearPillar(y));
              return (
                <li key={y} className="text-sm leading-relaxed text-sub">
                  <b className="font-semibold text-body">{y} {pillarKo(r.pillar)}</b> · 천간 {r.stemGod} · 지지 {r.branchGod} · {r.stage}
                </li>
              );
            })}
          </ul>
        </More>
      </section>

      <section className="card">
        <H2>이번 달</H2>
        <p className="mt-2 text-[22px] font-bold tracking-tight">{luckTheme(month.god).key}</p>
        <p className="mt-2 text-base leading-relaxed text-body">{luckTheme(month.god).text}</p>
        {month.tone && <p className="mt-3"><Tone tone={month.tone} /></p>}
      </section>
    </>
  );
}

function Chart({ me, saju }: { me: Profile; saju: Saju }) {
  const [, setMe] = useMe();
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>("요약");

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
        sub={`${birth}${me.hour === null ? " · 시각 모름" : ""} · ${ANIMALS[saju.year.branch]}띠`}
        right={
          <button onClick={() => setEditing(true)} className="rounded-full bg-card px-4 py-2 text-sm font-medium text-body">
            수정
          </button>
        }
      />

      <div className="flex rounded-2xl bg-line/70 p-1" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`h-11 flex-1 rounded-xl text-[15px] font-semibold ${tab === t ? "bg-card text-ink shadow-sm" : "text-sub"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === "요약" && <Summary saju={saju} />}
      {tab === "사주표" && <Table saju={saju} />}
      {tab === "운의 흐름" && <Flow me={me} saju={saju} />}

      <details className="px-2 pt-2 text-sm leading-relaxed text-sub">
        <summary className="cursor-pointer">계산 기준 보기</summary>
        <p className="mt-2">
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
          className="mt-3 underline underline-offset-4"
        >
          모든 데이터 삭제
        </button>
      </details>
    </div>
  );
}

export default function MePage() {
  return <Gate>{(me, saju) => <Chart me={me} saju={saju} />}</Gate>;
}
