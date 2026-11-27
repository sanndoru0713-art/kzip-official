# 결 (GYEOL)

생년월일시로 사주를 계산해 오늘의 운세, 월간 달력, 궁합, AI 상담을 제공하는 모바일 웹앱(PWA)입니다.
K:ZIP 홈페이지와는 별개의 앱이며, 이 폴더(`apps/gyeol`)만으로 독립 실행됩니다.

## 실행

```bash
cd apps/gyeol
npm install
cp .env.example .env.local   # ANTHROPIC_API_KEY 입력 (AI 상담에만 필요)
npm run dev
```

## 구조

| 경로 | 역할 |
|---|---|
| `src/lib/brand.ts` | 앱 이름·문구. 색상은 `src/app/globals.css`의 `@theme` |
| `src/lib/saju.ts` | 만세력(양력·음력, 절입 시각, 한국 표준시·서머타임 이력, 출생지 평균태양시, 야자시), 십성, 지장간, 신강약, 억부용신 |
| `src/lib/myeongri.ts` | 십이운성, 합충형파해, 신살, 공망, 격국, 대운·세운·월운, AI 상담용 사주 요약 |
| `src/lib/manse.ts`, `src/components/Manse.tsx` | 만세력 조회(1900~2050): 일진, 한국 음력, 24절기 시각, 시간별 시주 |
| `src/lib/lunar-kr.ts` | 한국 음력 변환(`korean-lunar-calendar`, 한국천문연구원 기준). 음력 생일 입력에도 사용 |
| `src/lib/counselors.ts` | 상담 캐릭터 5명(이름·말투·전문 분야·가격)과 코인 상품. `/chat`, `/chat/[id]`, `/shop` 화면에서 사용 |
| `src/lib/books.ts` | 유료 풀이집 3종(제목·가격·목차·집필 지시). `/books`, `/books/[id]` 화면과 `src/app/api/book/route.ts`(장별 생성)에서 사용 |
| `src/lib/ai-server.ts` | 상담·풀이집 API가 함께 쓰는 서버 코드(사주 근거 자료, 스트리밍, 앱 요청 허용) |
| `src/lib/fortune.ts` | 일진 기반 오늘의 운세 점수와 문구 |
| `src/lib/match.ts` | 일주·용신 중심 궁합 점수 |
| `src/lib/store.ts` | 기기 내 저장(localStorage). 서버 DB 없음 |
| `src/app/api/chat/route.ts` | Claude API 스트리밍 상담. 사주 전체를 서버에서 다시 계산해 전달 |

## 계산 기준과 한계

- 절기·일진·음양력 변환은 `lunar-typescript`를 사용. 십이운성·공망·대운 간지와 대운 시작 나이는 같은 라이브러리의 값과 무작위 500건 대조에서 일치
- 지장간은 한국 통용 월률분야(子 壬癸, 午 丙己丁, 酉 庚辛 등) 기준
- 신강약: 월지 30, 일지·시지 15, 그 외 10의 자리 가중치에 지장간 일수 비율을 반영한 비겁+인성 비중. 용신은 억부 기준이며 조후는 참고로만 표시. 유파에 따라 결과가 다를 수 있어 전문가 검수 권장
- 격국: 건록·양인·월겁격, 왕지 월은 본기, 그 외는 투출한 지장간 기준. 종격·화격 등 특수격은 판정하지 않음
- 신살: 천을·천덕·월덕·문창귀인, 역마·도화·화개(연지·일지 기준), 양인, 괴강, 백호, 공망
- 미반영: 균시차, 해외 출생, 합화(合化) 성립 여부, 소운, 12신살 전체, 통근·투간의 세부 판정
- 풀이집 구매도 시제품: 구매 내역과 본문이 기기에만 저장되고, 서버가 구매 여부를 확인하지 않음
- 코인 결제는 시제품: 지갑이 기기에만 저장되고 PG 연동 없이 테스트 충전만 동작. 실제 과금에는 로그인, 서버 장부, PG(또는 스토어 인앱결제) 연동 필요
- 로그인·광고 없음. 데이터는 기기에만 저장
- AI 상담 호출 횟수 제한 없음 (공개 배포 전 제한 필요)

## 배포

**웹**: Vercel에서 새 프로젝트를 만들고 Root Directory를 `apps/gyeol`로 지정한 뒤 환경변수 `ANTHROPIC_API_KEY`를 등록합니다.

**스토어 앱 (Capacitor)**: 화면은 정적 파일로 앱 안에 넣고, 상담 API만 위 웹 서버를 호출합니다.

```bash
NEXT_PUBLIC_API_BASE=https://배포한-웹-주소 ./scripts/build-app.sh   # out/ 생성 후 android/에 복사
npx cap open android    # Android Studio에서 빌드·서명
npx cap add ios         # iOS는 Mac + Xcode에서
```

- 앱 ID는 `capacitor.config.ts`의 `kr.kzip.gyeol` (출시 전 확정, 출시 후 변경 불가)
- 앱 안에서는 화면 이동을 반드시 `next/link`·`router`로 합니다. 새로고침이나 `<a href>` 전체 이동은 첫 화면으로 떨어집니다
- 스토어 앱에서는 `src/lib/purchase.ts`가 테스트 충전을 막습니다. 인앱결제(소모성 상품 ID는 같은 파일) 연결 전까지 충전 불가
