"use client";

import { useState } from "react";
import { Profile, computeSaju } from "@/lib/saju";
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

  const seg = (on: boolean) =>
    `flex-1 border py-2.5 text-sm ${on ? "border-ink bg-ink text-paper" : "border-line text-sub"}`;

  return (
    <form onSubmit={submit} className="space-y-6">
      <label className="block">
        <span className="text-xs text-sub">이름</span>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="홍길동" />
      </label>

      {withRelation && (
        <label className="block">
          <span className="text-xs text-sub">관계 (선택)</span>
          <input className="field" value={relation} onChange={(e) => setRelation(e.target.value)} maxLength={20} placeholder="친구, 연인, 동료…" />
        </label>
      )}

      <div>
        <span className="text-xs text-sub">성별</span>
        <div className="mt-2 flex gap-2">
          <button type="button" className={seg(gender === "F")} onClick={() => setGender("F")}>여성</button>
          <button type="button" className={seg(gender === "M")} onClick={() => setGender("M")}>남성</button>
        </div>
      </div>

      <div>
        <span className="text-xs text-sub">생년월일</span>
        <div className="mt-2 flex gap-2">
          <button type="button" className={seg(calendar === "solar")} onClick={() => setCalendar("solar")}>양력</button>
          <button type="button" className={seg(calendar === "lunar")} onClick={() => setCalendar("lunar")}>음력</button>
        </div>
        <div className="mt-2 flex gap-3">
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
          <label className="mt-3 flex items-center gap-2 text-sm text-sub">
            <input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} /> 윤달
          </label>
        )}
      </div>

      <div>
        <span className="text-xs text-sub">태어난 시각</span>
        <input type="time" aria-label="태어난 시각" className="field disabled:text-line" value={time} disabled={unknownTime} onChange={(e) => setTime(e.target.value)} />
        <label className="mt-3 flex items-center gap-2 text-sm text-sub">
          <input type="checkbox" checked={unknownTime} onChange={(e) => setUnknownTime(e.target.checked)} /> 태어난 시각을 몰라요
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-accent">{error}</p>}

      <div className="flex gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="flex-1 border border-line py-3.5 text-sm text-sub">취소</button>
        )}
        <button type="submit" className="flex-1 bg-ink py-3.5 text-sm font-bold text-paper">{submitLabel}</button>
      </div>
    </form>
  );
}
