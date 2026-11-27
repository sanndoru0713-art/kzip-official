import { Capacitor } from "@capacitor/core";

/** 스토어 앱 안에서 실행 중인지 */
export const isNativeApp = () => Capacitor.isNativePlatform();

/**
 * 코인 상품의 스토어 상품 ID (구글 플레이·앱스토어 콘솔에 같은 ID로 '소모성 상품'을 등록해야 합니다).
 * 키는 counselors.ts의 PACKS id.
 */
export const STORE_PRODUCT_IDS: Record<string, string> = {
  p30: "gyeol.coins.30",
  p100: "gyeol.coins.100",
  p300: "gyeol.coins.330",
  p700: "gyeol.coins.800",
};

/**
 * 결제 상태.
 * - "test": 웹 시제품. 돈을 받지 않고 코인만 채웁니다.
 * - "unavailable": 스토어 앱인데 인앱결제가 아직 연결되지 않음. 충전을 막습니다
 *   (스토어 앱에서 무료 충전이 열려 있으면 안 되므로).
 * 인앱결제를 붙이면 여기에 "store" 상태와 구매 함수를 추가합니다.
 */
export const paymentMode = (): "test" | "unavailable" => (isNativeApp() ? "unavailable" : "test");
