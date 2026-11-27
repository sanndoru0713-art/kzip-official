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
      <div className="pt-6">
        <p className="px-1 text-sm font-semibold text-primary">{BRAND.name}</p>
        <h1 className="mt-2 px-1 text-[28px] font-bold leading-snug tracking-tight">
          생년월일을 알려주시면
          <br />
          오늘의 흐름을 읽어 드려요
        </h1>
        <p className="mt-3 px-1 text-[15px] text-sub">입력한 정보는 이 기기에만 저장됩니다.</p>
        <div className="card mt-7">
          <ProfileForm submitLabel="시작하기" onSubmit={setMe} />
        </div>
      </div>
    );
  }
  return <>{children(me, saju)}</>;
}
