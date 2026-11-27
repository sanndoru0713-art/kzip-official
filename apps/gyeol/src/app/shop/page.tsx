"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Gate from "@/components/Gate";
import { PACKS } from "@/lib/counselors";
import { todayKST } from "@/lib/fortune";
import { paymentMode } from "@/lib/purchase";
import { useWallet } from "@/lib/store";


function Shop() {
  const router = useRouter();
  const t = todayKST();
  const { wallet, ready, add } = useWallet(`${t.year}-${t.month}-${t.day}`);
  const [picked, setPicked] = useState(PACKS[1].id);
  const [done, setDone] = useState("");
  if (!ready) return null;
  const pack = PACKS.find((p) => p.id === picked)!;
  const mode = paymentMode();

  return (
    <div className="space-y-3">
      <header className="mb-4 flex min-h-14 items-center gap-2">
        <button onClick={() => router.back()} aria-label="뒤로" className="-ml-1 flex h-11 w-9 items-center justify-center text-body">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold tracking-tight">코인 충전</h1>
      </header>

      <section className="card">
        <p className="text-sm font-medium text-sub">보유 코인</p>
        <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight">{wallet.coins.toLocaleString()}코인</p>
        <p className="mt-2 text-sm leading-relaxed text-sub">전문 상담가에게 질문 1회 10코인, 결에게는 하루 3회 무료 뒤 5코인이 사용돼요.</p>
      </section>

      <div className="space-y-2" role="radiogroup" aria-label="충전 상품">
        {PACKS.map((p) => {
          const on = p.id === picked;
          return (
            <button
              key={p.id}
              role="radio"
              aria-checked={on}
              onClick={() => setPicked(p.id)}
              className={`card flex w-full items-center gap-3 !py-4 text-left ring-2 ${on ? "ring-ink" : "ring-transparent"}`}
            >
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-ink" : "border-line"}`}>
                {on && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
              </span>
              <span className="flex-1">
                <span className="block text-[17px] font-bold tabular-nums">{p.coins.toLocaleString()}코인</span>
                <span className="block text-sm text-sub">{p.note}</span>
              </span>
              <span className="text-[17px] font-semibold tabular-nums">{p.price.toLocaleString()}원</span>
            </button>
          );
        })}
      </div>

      {done && <p role="status" className="rounded-[0.875rem] bg-fill px-4 py-3.5 text-[15px] text-body">{done}</p>}

      <div className="pt-1">
        {mode === "test" ? (
          <button
            className="btn"
            onClick={() => {
              add(pack.coins);
              setDone(`테스트로 ${pack.coins.toLocaleString()}코인을 충전했어요. 실제 결제는 이루어지지 않았습니다.`);
            }}
          >
            테스트 충전 ({pack.coins.toLocaleString()}코인, 결제 없음)
          </button>
        ) : (
          <button className="btn btn-ghost" disabled>
            결제 준비 중이에요
          </button>
        )}
      </div>

      <p className="px-2 text-xs leading-relaxed text-sub">
        {mode === "test"
          ? "지금은 결제가 연결되지 않은 시제품입니다. 위 버튼은 돈을 받지 않고 코인만 채워 주는 테스트용이며, 가격은 확정 전 제안값입니다."
          : "인앱결제를 준비하고 있어요. 곧 충전할 수 있습니다."}
      </p>
    </div>
  );
}

export default function ShopPage() {
  return <Gate>{() => <Shop />}</Gate>;
}
