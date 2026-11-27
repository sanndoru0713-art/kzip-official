import { COUNSELORS } from "@/lib/counselors";
import ChatRoom from "./ChatRoom";

// 앱 번들(정적 내보내기)에 상담가별 화면이 모두 들어가도록 미리 만들어 둡니다.
export const dynamicParams = false;
export const generateStaticParams = () => COUNSELORS.map((c) => ({ id: c.id }));

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ChatRoom id={id} />;
}
