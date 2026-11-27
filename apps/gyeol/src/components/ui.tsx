/** 여러 화면에서 함께 쓰는 작은 UI 조각 */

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
