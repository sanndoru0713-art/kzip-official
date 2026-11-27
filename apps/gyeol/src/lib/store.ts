"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Counselor, WELCOME_COINS } from "./counselors";
import type { Profile } from "./saju";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export const KEYS = { me: "gyeol.me", people: "gyeol.people", chat: "gyeol.chat", wallet: "gyeol.wallet", books: "gyeol.books" } as const;

/** localStorage에 저장되는 상태. ready가 true가 된 뒤에 값을 신뢰하세요. */
export function useLocal<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const initialRef = useRef(initial);

  useEffect(() => {
    const read = () => {
      try {
        const raw = window.localStorage.getItem(key);
        setValue(raw !== null ? (JSON.parse(raw) as T) : initialRef.current);
      } catch {
        // 저장소를 읽을 수 없으면 초기값으로 동작합니다.
      }
    };
    read();
    setReady(true);
    // 같은 값을 쓰는 다른 화면 조각과 맞춥니다.
    const onChange = (e: Event) => {
      const changed = (e as CustomEvent<string | null>).detail;
      if (changed === null || changed === key) read();
    };
    window.addEventListener(STORE_EVENT, onChange);
    return () => window.removeEventListener(STORE_EVENT, onChange);
  }, [key]);

  const save = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // 저장 실패 시 현재 화면에서만 유지됩니다.
      }
      window.dispatchEvent(new CustomEvent(STORE_EVENT, { detail: key }));
    },
    [key],
  );

  return [value, save, ready] as const;
}

export const useMe = () => useLocal<Profile | null>(KEYS.me, null);
export const usePeople = () => useLocal<Profile[]>(KEYS.people, []);
/** 상담 캐릭터별 대화 기록. 기본 상담가 "gyeol"은 예전 저장 위치를 그대로 씁니다. */
export const useChat = (counselorId: string) =>
  useLocal<ChatMessage[]>(counselorId === "gyeol" ? KEYS.chat : `${KEYS.chat}.${counselorId}`, []);

export type Wallet = { coins: number; freeDate: string; freeUsed: Record<string, number>; welcomed: boolean };
const EMPTY_WALLET: Wallet = { coins: 0, freeDate: "", freeUsed: {}, welcomed: false };

/**
 * 코인 지갑. 지금은 기기에만 저장하는 시제품입니다.
 * 실제 과금을 하려면 로그인과 서버 장부로 옮겨야 합니다 (기기 저장은 사용자가 고칠 수 있음).
 */
export function useWallet(today: string) {
  const [raw, save, ready] = useLocal<Wallet>(KEYS.wallet, EMPTY_WALLET);
  const wallet: Wallet = raw.freeDate === today ? raw : { ...raw, freeDate: today, freeUsed: {} };

  useEffect(() => {
    if (ready && !raw.welcomed) save({ ...wallet, coins: wallet.coins + WELCOME_COINS, welcomed: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, raw.welcomed]);

  const freeLeft = (c: Counselor) => Math.max(0, c.freeDaily - (wallet.freeUsed[c.id] ?? 0));
  const canAsk = (c: Counselor) => freeLeft(c) > 0 || wallet.coins >= c.cost;
  /** 답변을 받은 뒤 호출: 무료 횟수가 남았으면 그것부터 씁니다. */
  const charge = (c: Counselor) => {
    if (freeLeft(c) > 0) save({ ...wallet, freeUsed: { ...wallet.freeUsed, [c.id]: (wallet.freeUsed[c.id] ?? 0) + 1 } });
    else save({ ...wallet, coins: Math.max(0, wallet.coins - c.cost) });
  };
  const add = (coins: number) => save({ ...wallet, coins: wallet.coins + coins });
  return { wallet, ready, freeLeft, canAsk, charge, add };
}

export type OwnedBook = { purchasedAt: string; year: number; chapters: (string | null)[] };
/** 구매한 풀이집과 생성된 본문. 지갑과 마찬가지로 지금은 기기에만 저장합니다. */
export const useBooks = () => useLocal<Record<string, OwnedBook>>(KEYS.books, {});

const STORE_EVENT = "gyeol-store";

/** 이 기기에 저장된 앱 데이터를 모두 지웁니다. */
export function clearAll() {
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith("gyeol."))
    .forEach((k) => window.localStorage.removeItem(k));
  window.dispatchEvent(new CustomEvent(STORE_EVENT, { detail: null }));
}

export const newId = () => Math.random().toString(36).slice(2, 10);
