"use client";

import { useState } from "react";
import { CITIES, Profile, computeSaju } from "@/lib/saju";
import { newId } from "@/lib/store";

type Props = {
  initial?: Profile | null;
  withRelation?: boolean;
  submitLabel: string;
  onSubmit: (p: Profile) => void;
  onCancel?: () => void;
};

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1929 }, (_, i) => THIS_YEAR - i);

function Segment<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-[0.875rem] bg-fill p-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`h-11 flex-1 rounded-[0.625rem] text-[15px] font-medium transition ${
            value === v ? "bg-card text-ink shadow-sm" : "text-sub"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="mb-2 block text-[13px] font-medium text-body">{children}</span>
);

export default function ProfileForm({ initial, withRelation, submitLabel, onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [gender, setGender] = useState<Profile["gender"]>(initial?.gender ?? "F");
  const [calendar, setCalendar] = useState<Profile["calendar"]>(initial?.calendar ?? "solar");
  const [leap, setLeap] = useState(initial?.leap ?? false);
  const [year, setYear] = useState(initial?.year ?? 1995);
  const [month, setMonth] = useState(initial?.month ?? 1);
  const [day, setDay] = useState(initial?.day ?? 1);
  const [unknownTime, setUnknownTime] = useState(initial ? initial.hour === null : false);
  const [time, setTime] = useState(
    initial && initial.hour !== null
      ? `${String(initial.hour).padStart(2, "0")}:${String(initial.minute ?? 0).padStart(2, "0")}`
      : "12:00",
  );
  const [city, setCity] = useState(initial?.city ?? "서울");
  const [lateZi, setLateZi] = useState(initial?.lateZi ?? false);
  const [relation, setRelation] = useState(initial?.relation ?? "");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("이름을 입력해 주세요.");
    const [h, m] = time.split(":").map(Number);
    const profile: Profile = {
      id: initial?.id ?? newId(),
      name: name.trim(),
      gender,
      calendar,
      leap: calendar === "lunar" && leap,
      year,
      month,
      day,
      hour: unknownTime || Number.isNaN(h) ? null : h,
      minute: unknownTime || Number.isNaN(m) ? null : m,
      city,
      lateZi,
      relation: withRelation ? relation.trim() : undefined,
    };
    try {
      computeSaju(profile);
    } catch {
      return setError("존재하지 않는 날짜입니다. 생년월일을 다시 확인해 주세요.");
    }
    setError("");
    onSubmit(profile);
  }

  const check = "flex items-center gap-2 text-sm text-body";

  return (
    <form onSubmit={submit} className="space-y-6">
      <label className="block">
        <Label>이름</Label>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="홍길동" />
      </label>

      {withRelation && (
        <label className="block">
          <Label>관계 (선택)</Label>
          <input className="field" value={relation} onChange={(e) => setRelation(e.target.value)} maxLength={20} placeholder="친구, 연인, 동료" />
        </label>
      )}

      <div>
        <Label>성별</Label>
        <Segment value={gender} onChange={setGender} options={[["F", "여성"], ["M", "남성"]]} />
      </div>

      <div>
        <Label>생년월일</Label>
        <Segment value={calendar} onChange={setCalendar} options={[["solar", "양력"], ["lunar", "음력"]]} />
        <div className="mt-2 grid grid-cols-[1.3fr_1fr_1fr] gap-2">
          <select aria-label="년" className="field" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}
          </select>
          <select aria-label="월" className="field" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m}월</option>)}
          </select>
          <select aria-label="일" className="field" value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{d}일</option>)}
          </select>
        </div>
        {calendar === "lunar" && (
          <label className={`mt-3 ${check}`}>
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={leap} onChange={(e) => setLeap(e.target.checked)} /> 윤달
          </label>
        )}
      </div>

      <div>
        <Label>태어난 시각</Label>
        <input type="time" aria-label="태어난 시각" className="field" value={time} disabled={unknownTime} onChange={(e) => setTime(e.target.value)} />
        <label className={`mt-3 ${check}`}>
          <input type="checkbox" className="h-4 w-4 accent-primary" checked={unknownTime} onChange={(e) => setUnknownTime(e.target.checked)} /> 태어난 시각을 몰라요
        </label>
      </div>

      {!unknownTime && (
        <div>
          <Label>태어난 곳</Label>
          <select aria-label="태어난 곳" className="field" value={city} onChange={(e) => setCity(e.target.value)}>
            {Object.keys(CITIES).map((c) => <option key={c} value={c}>{c}</option>)}
            <option value="none">보정 안 함 (시계 시각 그대로)</option>
          </select>
          <p className="mt-2 text-xs leading-relaxed text-sub">출생지 경도로 실제 태양 시각을 구해 시주를 정합니다. 가까운 도시를 고르세요.</p>
          <label className={`mt-3 ${check}`}>
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={lateZi} onChange={(e) => setLateZi(e.target.checked)} /> 야자시 적용 (밤 11시~자정 출생도 당일 일주로 봄)
          </label>
        </div>
      )}

      {error && <p role="alert" className="rounded-xl bg-warn/10 px-4 py-3 text-sm text-warn">{error}</p>}

      <div className="flex gap-2 pt-2">
        {onCancel && <button type="button" onClick={onCancel} className="btn btn-ghost !w-28 shrink-0">취소</button>}
        <button type="submit" className="btn">{submitLabel}</button>
      </div>
    </form>
  );
}
