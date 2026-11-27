"use client";

import { useCallback, useEffect, useState } from "react";
import type { Profile } from "./saju";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export const KEYS = { me: "gyeol.me", people: "gyeol.people", chat: "gyeol.chat" } as const;

/** localStorage에 저장되는 상태. ready가 true가 된 뒤에 값을 신뢰하세요. */
export function useLocal<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      // 저장소를 읽을 수 없으면 초기값으로 동작합니다.
    }
    setReady(true);
  }, [key]);

  const save = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // 저장 실패 시 현재 화면에서만 유지됩니다.
      }
    },
    [key],
  );

  return [value, save, ready] as const;
}

export const useMe = () => useLocal<Profile | null>(KEYS.me, null);
export const usePeople = () => useLocal<Profile[]>(KEYS.people, []);
export const useChat = () => useLocal<ChatMessage[]>(KEYS.chat, []);

export const newId = () => Math.random().toString(36).slice(2, 10);
