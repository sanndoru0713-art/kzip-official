/** 여러 화면에서 함께 쓰는 작은 UI 조각 */
import Link from "next/link";
import Character, { LOOKS } from "@/components/Character";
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

/** 상담 캐릭터 아바타: 오행 색 원 안에 이름 첫 글자 */
export function Avatar({ name, color, size = 48 }: { name: string; color: number; size?: number }) {
  if (LOOKS[name]) return <Character name={name} size={size} />;
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold"
      style={{ width: size, height: size, fontSize: size * 0.4, background: ELEMENT_TINTS[color], color: ELEMENT_COLORS[color] }}
      aria-hidden
    >
      {name.slice(0, 1)}
    </span>
  );
}

export function CoinPill({ coins }: { coins: number }) {
  return (
    <Link href="/shop" className="flex h-9 items-center gap-1.5 rounded-full bg-card px-3 text-sm font-semibold" aria-label={`보유 코인 ${coins}개, 충전하기`}>
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">C</span>
      <span className="tabular-nums">{coins}</span>
    </Link>
  );
}

/**
 * 풀이집 표지: 옛 책 모양(오침 제본, 세로 제목 띠, 낙관)에 글쓴이 초상을 넣습니다.
 */
export function BookCover({ title, year, author, color, large }: { title: string; year?: number; author: string; color: number; large?: boolean }) {
  const c = ELEMENT_COLORS[color];
  const w = large ? 168 : 100;
  const h = large ? 232 : 138;
  const u = w / 100; // 표지 너비를 100으로 본 단위
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-r-md rounded-l-[2px]"
      style={{
        width: w,
        height: h,
        background: `linear-gradient(155deg, ${c} 0%, ${c}e6 55%, ${c}cc 100%)`,
        boxShadow: "0 1px 2px rgb(35 27 21 / 0.2), 0 8px 18px -6px rgb(35 27 21 / 0.35)",
      }}
      aria-hidden
    >
      {/* 종이 결 무늬 */}
      <div
        className="absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0 1px, transparent 1px 7px), repeating-linear-gradient(-45deg, #fff 0 1px, transparent 1px 7px)",
        }}
      />
      {/* 제본 실 */}
      <div className="absolute inset-y-0 left-0 bg-black/20" style={{ width: 9 * u }} />
      {[0.08, 0.29, 0.5, 0.71, 0.92].map((t) => (
        <span key={t} className="absolute bg-[#f3e9d6]" style={{ left: 0, top: h * t, width: 9 * u, height: Math.max(1, 1.2 * u) }} />
      ))}
      <span className="absolute inset-y-0 bg-[#f3e9d6]/70" style={{ left: 9 * u, width: Math.max(1, 0.8 * u) }} />
      {/* 안쪽 테두리 */}
      <div className="absolute border border-[#f3e9d6]/40" style={{ left: 14 * u, right: 5 * u, top: 5 * u, bottom: 5 * u }} />
      {/* 세로 제목 띠 */}
      <div
        className="absolute flex items-center justify-center bg-[#fbf5e9] font-bold text-[#231b15]"
        style={{
          left: 19 * u,
          top: 10 * u,
          width: 21 * u,
          paddingBlock: 6 * u,
          writingMode: "vertical-rl",
          fontSize: 10.5 * u,
          letterSpacing: "0.08em",
          lineHeight: 1,
          boxShadow: "0 0 0 1px rgb(35 27 21 / 0.15)",
        }}
      >
        {title}
      </div>
      {/* 연도 */}
      {year && (
        <p className="absolute font-bold tabular-nums text-[#fbf5e9]" style={{ right: 10 * u, top: 11 * u, fontSize: 13 * u, letterSpacing: "0.04em" }}>
          {year}
        </p>
      )}
      {/* 낙관 */}
      <span
        className="absolute flex items-center justify-center rounded-[2px] bg-[#a8322a] font-bold text-[#fbf5e9]"
        style={{ right: 10 * u, top: (year ? 30 : 11) * u, width: 13 * u, height: 13 * u, fontSize: 8.5 * u }}
      >
        結
      </span>
      {/* 글쓴이 초상 */}
      <div className="absolute rounded-full ring-2 ring-[#fbf5e9]" style={{ right: 9 * u, bottom: 18 * u, width: 46 * u, height: 46 * u }}>
        <Character name={author} size={46 * u} />
      </div>
      <p className="absolute text-right font-semibold text-[#fbf5e9]" style={{ right: 10 * u, bottom: 7 * u, fontSize: 7.5 * u }}>
        {author}
      </p>
    </div>
  );
}

/** 미리보기 값: 가려진 값은 자물쇠와 함께 보여 줍니다. */
export function TeaserValue({ t }: { t: { mask: string; hidden: boolean } }) {
  if (!t.hidden) return <span className="shrink-0 font-bold">{t.mask}</span>;
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-sm font-bold text-white">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
      <span aria-label="풀이집에서 공개">{t.mask}</span>
    </span>
  );
}
