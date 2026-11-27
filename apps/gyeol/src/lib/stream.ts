const ERROR_MARK = "[[GYEOL_ERROR]]";
/** 스토어 앱에서는 화면이 기기 안에 들어 있으므로 AI 서버 주소를 따로 지정합니다. */
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

/** 글자가 나오는 대로 받는 요청. 성공하면 text, 실패하면 error가 채워집니다. */
export async function streamText(path: string, body: unknown, onChunk?: (soFar: string) => void): Promise<{ text: string; error: string }> {
  try {
    const res = await fetch(`${API_BASE}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => null);
      return { text: "", error: data?.error ?? "응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요." };
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let all = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      all += decoder.decode(value, { stream: true });
      onChunk?.(all.split(ERROR_MARK)[0]);
    }
    const [text, error] = all.split(ERROR_MARK);
    return { text: text.trim(), error: error ?? "" };
  } catch {
    return { text: "", error: "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}
