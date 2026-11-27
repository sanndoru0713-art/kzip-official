/** 여러 화면에서 함께 쓰는 작은 UI 조각 */
import { ELEMENT_COLORS, ELEMENT_TINTS } from "@/lib/saju";

/** 오행 색 타일에 담은 간지 한 글자 */
export function Glyph({ hanja, ko, el, sub }: { hanja: string; ko: string; el: number; sub?: string }) {
  return (
    <div className="rounded-[0.875rem] py-3.5 text-center" style={{ background: ELEMENT_TINTS[el] }}>
      <p className="text-[28px] font-semibold leading-none" style={{ color: ELEMENT_COLORS[el] }}>{hanja}</p>
      <p className="mt-2 text-sm font-semibold" style={{ color: ELEMENT_COLORS[el] }}>{ko}</p>
      {sub && <p className="mt-0.5 text-xs text-sub">{sub}</p>}
    </div>
  );
}

/** 둘 중 하나를 고르는 토글 */
export function Segment<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-[0.875rem] bg-line/70 p-1" role="tablist">
      {options.map((t) => (
        <button key={t} role="tab" aria-selected={value === t} onClick={() => onChange(t)} className={`h-11 flex-1 rounded-[0.625rem] text-[15px] font-semibold ${value === t ? "bg-card text-ink shadow-sm" : "text-sub"}`}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function ScoreRing({ score, size = 112 }: { score: number; size?: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${score}점`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-fill)" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold leading-none tracking-tight">{score}</span>
        <span className="mt-1 text-xs text-sub">점</span>
      </div>
    </div>
  );
}

export function Bar({ value, color = "var(--color-primary)" }: { value: number; color?: string }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-fill">
      <span className="block h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </span>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <header className="mb-4 flex min-h-14 items-center justify-between px-1">
      <div>
        <h1 className="text-2xl font-bold leading-tight tracking-tight">{title}</h1>
        {sub && <p className="mt-1.5 text-sm text-sub">{sub}</p>}
      </div>
      {right}
    </header>
  );
}
