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
| `src/lib/brand.ts` | 앱 이름·문구. 브랜드 변경은 여기와 `globals.css`의 색상만 수정 |
| `src/lib/saju.ts` | 사주팔자 계산(양력·음력, 절기 기준 연·월주), 십성·합충 관계 |
| `src/lib/fortune.ts` | 일진 기반 오늘의 운세 점수와 문구 |
| `src/lib/match.ts` | 일주 중심 궁합 점수 |
| `src/lib/store.ts` | 기기 내 저장(localStorage). 서버 DB 없음 |
| `src/app/api/chat/route.ts` | Claude API 스트리밍 상담. 사주·오늘 운세·궁합을 서버에서 다시 계산해 전달 |

## 알려진 한계

- 진태양시 보정, 1954~1961년 표준시·서머타임 미반영
- 대운·세운·신살 미계산
- 로그인·결제·광고 없음. 데이터는 기기에만 저장되어 기기를 바꾸면 이어지지 않음
- AI 상담 호출 횟수 제한 없음 (공개 배포 전 제한 필요)

## 배포

Vercel에서 새 프로젝트를 만들고 Root Directory를 `apps/gyeol`로 지정한 뒤 환경변수 `ANTHROPIC_API_KEY`를 등록합니다.
