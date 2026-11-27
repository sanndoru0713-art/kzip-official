"use client";

import { BRAND } from "@/lib/brand";
import { Profile, Saju, safeSaju } from "@/lib/saju";
import { useMe } from "@/lib/store";
import ProfileForm from "./ProfileForm";

/** 내 프로필이 있어야 보이는 화면을 감쌉니다. 없으면 첫 입력 화면을 보여줍니다. */
export default function Gate({ children }: { children: (me: Profile, saju: Saju) => React.ReactNode }) {
  const [me, setMe, ready] = useMe();
  if (!ready) return null;
  const saju = me ? safeSaju(me) : null;
  if (!me || !saju) {
    return (
      <div>
        <p className="text-xs tracking-[0.3em] text-sub">{BRAND.nameEn}</p>
        <h1 className="mt-3 font-serif text-4xl font-bold leading-tight">
          {BRAND.tagline.replace("읽다", "")}
          <br />
          읽다<span className="text-accent">.</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-sub">
          생년월일시를 알려 주시면 사주를 계산해 오늘의 흐름을 읽어 드립니다. 입력한 정보는 이 기기에만 저장됩니다.
        </p>
        <div className="mt-10">
          <ProfileForm submitLabel="시작하기" onSubmit={setMe} />
        </div>
      </div>
    );
  }
  return <>{children(me, saju)}</>;
}
