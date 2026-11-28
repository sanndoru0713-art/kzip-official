"use client";

import Link from "next/link";
import Gate from "@/components/Gate";
import { Avatar, CoinPill, PageTitle } from "@/components/ui";
import { COUNSELORS } from "@/lib/counselors";
import { todayKST } from "@/lib/fortune";
import { useWallet } from "@/lib/store";

function List() {
  const t = todayKST();
  const { wallet, ready, freeLeft } = useWallet(`${t.year}-${t.month}-${t.day}`);
  if (!ready) return null;
  return (
    <div className="space-y-3">
      <PageTitle title="상담" sub="고민에 맞는 상담가를 골라 보세요" right={<CoinPill coins={wallet.coins} />} />
      {COUNSELORS.map((c) => {
        const free = freeLeft(c);
        return (
          <Link key={c.id} href={`/chat/${c.id}`} className="card block active:bg-fill">
            <div className="flex items-center gap-3">
              <Avatar name={c.name} color={c.color} size={60} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2">
                  <span className="text-[17px] font-bold">{c.name}</span>
                  <span className="rounded-full bg-fill px-2 py-0.5 text-xs font-medium text-body">{c.field}</span>
                </p>
                <p className="mt-0.5 truncate text-sm text-sub">{c.tagline}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${free > 0 ? "bg-ink text-white" : "bg-fill text-body"}`}>
                {free > 0 ? `오늘 무료 ${free}회` : `${c.cost}코인`}
              </span>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-body">{c.intro}</p>
          </Link>
        );
      })}
      <Link href="/books" className="card flex items-center justify-between active:bg-fill">
        <span>
          <span className="block text-sm text-sub">한 권으로 깊이 읽고 싶다면</span>
          <span className="mt-0.5 block text-[17px] font-semibold">풀이집 보기</span>
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sub" aria-hidden>
          <path d="M9 6l6 6-6 6" />
        </svg>
      </Link>
      <p className="px-2 text-xs leading-relaxed text-sub">답변을 받았을 때만 코인이 차감됩니다. 대화는 상담가별로 이 기기에 저장됩니다.</p>
    </div>
  );
}

export default function ChatListPage() {
  return <Gate>{() => <List />}</Gate>;
}
