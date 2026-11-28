/**
 * 캐릭터 일러스트 (직접 그린 벡터 그림). 사진·외부 이미지를 쓰지 않습니다.
 * 생김새는 아래 LOOKS에서 조합합니다.
 */
type Look = {
  bg: string;
  robe: string;
  hair: string;
  /** 머리 모양 */
  style: "bun" | "braid" | "topknot" | "matron";
  hat?: "gat" | "yugeon" | "tanggeon";
  eyes: "smile" | "dot" | "calm";
  beard?: "long" | "short";
  brows?: string;
  wrinkles?: boolean;
  glasses?: boolean;
  /** 머리 장식 색 (비녀·댕기) */
  accent?: string;
  blush?: boolean;
};

export const LOOKS: Record<string, Look> = {
  "꽃분 할매": { bg: "#E6EFE8", robe: "#3F7D62", hair: "#C9C3BA", style: "bun", eyes: "smile", wrinkles: true, accent: "#B8503F", blush: true, brows: "#A39C92" },
  "한솔 도령": { bg: "#F6E6E1", robe: "#B8503F", hair: "#2B211B", style: "topknot", hat: "yugeon", eyes: "dot", blush: true },
  "청운 선생": { bg: "#F3EBD8", robe: "#EDE6D8", hair: "#DAD4CA", style: "topknot", hat: "gat", eyes: "calm", beard: "long", brows: "#C9C3BA", wrinkles: true },
  "다온 아씨": { bg: "#F6E6E1", robe: "#D98B86", hair: "#2B211B", style: "braid", eyes: "smile", accent: "#B8503F", blush: true },
  "이든 선비": { bg: "#E6EFE8", robe: "#3E5C7E", hair: "#2B211B", style: "topknot", hat: "gat", eyes: "dot" },
  "모아 객주": { bg: "#F3EBD8", robe: "#A8823A", hair: "#3A2E26", style: "topknot", hat: "tanggeon", eyes: "dot", glasses: true, beard: "short" },
  결: { bg: "#EFE3D0", robe: "#8F6B43", hair: "#2B211B", style: "braid", eyes: "smile", accent: "#C8A45A", blush: true },
  "서림 마님": { bg: "#E4EAF3", robe: "#3F6198", hair: "#2B211B", style: "matron", eyes: "calm", accent: "#C8A45A" },
};

const SKIN = "#F3D9C2";
const SKIN_SHADE = "#E6C3A6";
const LINE = "#4A3528";

export default function Character({ name, size = 48 }: { name: string; size?: number }) {
  const k = LOOKS[name];
  if (!k) return null;
  const brow = k.brows ?? k.hair;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="block shrink-0 rounded-full" role="img" aria-label={name}>
      <rect width="100" height="100" fill={k.bg} />

      {/* 뒷머리 */}
      {k.style === "bun" && <circle cx="50" cy="20" r="11" fill={k.hair} />}
      {k.style === "bun" && <rect x="33" y="17.5" width="34" height="3" rx="1.5" fill={k.accent} />}
      {k.style === "matron" && <ellipse cx="50" cy="33" rx="31" ry="23" fill={k.hair} />}
      {k.style === "braid" && <path d="M71 50c7 8 8 22 3 36" fill="none" stroke={k.hair} strokeWidth="8" strokeLinecap="round" />}
      {k.style === "braid" && <path d="M71 80l8 6-3 8-9-5z" fill={k.accent} />}

      {/* 옷: 저고리와 흰 동정 */}
      <path d="M12 100c2-17 15-26 38-26s36 9 38 26z" fill={k.robe} />
      <path d="M38 76l12 15 12-15-4-3-8 9-8-9z" fill="#FFFDF9" />
      {/* 옷깃 선과 고름 */}
      <path d="M22 84c7-6 15-9 24-9M78 84c-7-6-15-9-24-9" fill="none" stroke="#231B15" strokeOpacity="0.14" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M52 90c5 0 9 2 11 6M52 90c2 3 2 7 1 10" fill="none" stroke="#FFFDF9" strokeOpacity="0.85" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="51.5" cy="90" r="2.2" fill="#FFFDF9" />
      <rect x="44" y="64" width="12" height="13" fill={SKIN_SHADE} />

      {/* 얼굴 */}
      <ellipse cx="50" cy="47" rx="22" ry="23" fill={SKIN} />
      <circle cx="28" cy="49" r="3.5" fill={SKIN} />
      <circle cx="72" cy="49" r="3.5" fill={SKIN} />

      {/* 앞머리 */}
      {(k.style === "bun" || k.style === "matron") && <path d="M28 43c1-13 10-20 22-20s21 7 22 20c-6-8-13-11-22-11s-16 3-22 11z" fill={k.hair} />}
      {k.style === "braid" && <path d="M27 46c0-15 10-23 23-23s23 8 23 23c-5-9-11-12-23-13-12 1-18 4-23 13z" fill={k.hair} />}
      {k.style === "topknot" && <path d="M29 40c2-11 10-16 21-16s19 5 21 16c-6-5-13-7-21-7s-15 2-21 7z" fill={k.hair} />}
      {k.style === "matron" && <rect x="26" y="27" width="48" height="3" rx="1.5" fill={k.accent} />}

      {/* 모자 */}
      {k.hat === "gat" && (
        <>
          <ellipse cx="50" cy="29" rx="41" ry="7" fill="#231B15" opacity="0.88" />
          <path d="M36 28c0-12 2-20 14-20s14 8 14 20z" fill="#231B15" />
          <rect x="36" y="24" width="28" height="3" fill="#4A3F36" />
        </>
      )}
      {k.hat === "yugeon" && <path d="M30 33l5-22h30l5 22c-6-3-13-4-20-4s-14 1-20 4z" fill="#231B15" />}
      {k.hat === "tanggeon" && <path d="M31 34c0-12 4-22 12-23h14c8 1 12 11 12 23-6-3-12-4-19-4s-13 1-19 4z" fill="#231B15" opacity="0.92" />}

      {/* 머리 윤기 */}
      {!k.hat && <path d="M38 29c4-3 9-4 14-4" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />}

      {/* 눈썹 */}
      <path d="M36 41c3-2 6-2 9-1M55 40c3-1 6-1 9 1" fill="none" stroke={brow} strokeWidth="2" strokeLinecap="round" />

      {/* 눈 */}
      {k.eyes === "smile" && <path d="M36 48c2-3 6-3 8 0M56 48c2-3 6-3 8 0" fill="none" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />}
      {k.eyes === "dot" && (
        <>
          <circle cx="40" cy="48" r="2.4" fill={LINE} />
          <circle cx="60" cy="48" r="2.4" fill={LINE} />
        </>
      )}
      {k.eyes === "calm" && <path d="M36 48h8M56 48h8" fill="none" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />}
      {k.glasses && (
        <g fill="none" stroke={LINE} strokeWidth="1.6">
          <circle cx="40" cy="48" r="6.5" />
          <circle cx="60" cy="48" r="6.5" />
          <path d="M46.5 48h7" />
        </g>
      )}

      {/* 주름과 볼 */}
      {k.wrinkles && <path d="M32 53c1 2 2 3 4 4M68 53c-1 2-2 3-4 4" fill="none" stroke={SKIN_SHADE} strokeWidth="1.6" strokeLinecap="round" />}
      {k.blush && (
        <>
          <ellipse cx="35" cy="56" rx="4.5" ry="2.8" fill="#E9A99A" opacity="0.6" />
          <ellipse cx="65" cy="56" rx="4.5" ry="2.8" fill="#E9A99A" opacity="0.6" />
        </>
      )}

      {/* 수염 */}
      {k.beard === "long" && <path d="M36 58c2 3 8 4 14 4s12-1 14-4c1 12-4 26-14 30-10-4-15-18-14-30z" fill={k.hair} />}
      {k.beard === "short" && <path d="M40 62c3 5 17 5 20 0-1 6-5 9-10 9s-9-3-10-9z" fill={k.hair} />}

      {/* 입 */}
      <path d={k.eyes === "calm" ? "M45 59c3 2 7 2 10 0" : "M44 58c3 4 9 4 12 0"} fill="none" stroke={k.beard === "long" ? "#9A8F84" : LINE} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
