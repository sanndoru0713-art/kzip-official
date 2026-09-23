# AI 인플루언서 인스타그램 사진 생성 킷

기준 인물(최종 승인 얼굴 그리드 + 전신 그리드)을 유지한 채 인스타그램용 사진을 생성하기 위한 프롬프트 세트입니다.
기준 이미지는 개인 얼굴 사진이므로 저장소에 넣지 않습니다. 생성할 때마다 PC에서 직접 첨부합니다.

## 실행 전 체크 (어느 세션에서 실행하는지 먼저 확인)

| 세션 종류 | 방법 A (ChatGPT 브라우저) | 방법 B (OpenAI API) |
|---|---|---|
| PC 세션 (Claude 데스크톱 앱 / `claude remote-control`) | 가능 — 로그인된 브라우저와 첨부 파일을 그대로 사용 | 가능 (`OPENAI_API_KEY` 필요) |
| 클라우드 세션 (claude.ai/code 웹) | 불가 — 컨테이너에 로그인된 브라우저가 없고 `chatgpt.com` 이 네트워크 정책에 막힘 | 환경 설정에 `OPENAI_API_KEY` 와 허용 도메인 `api.openai.com` 을 추가한 뒤에만 가능 |

클라우드 세션에서는 채팅창에 첨부한 이미지가 컨테이너로 전달되지 않을 수 있으므로, 기준 이미지는 PC 세션에서 첨부하거나 방법 B처럼 파일로 복사해 둡니다.

## 사용 방법 A — Remote Control 세션에서 ChatGPT로 생성 (권장)

1. PC에서 Claude 데스크톱 앱을 열거나, 터미널에서 이 저장소 폴더로 이동해 `claude remote-control` 실행
2. Claude Code 앱 목록에 뜬 PC 세션을 열고 아래를 붙여넣기 (기준 이미지 2장 첨부)

```
docs/influencer/prompts 폴더의 6개 프롬프트로, 첨부한 기준 이미지 2장을 매번 함께 넣어
브라우저의 ChatGPT에서 인스타그램용 사진을 한 장씩 생성해줘.
결과는 docs/influencer/out 폴더에 01~06 번호로 저장하고, 얼굴이 기준과 다르면
"Regenerate, matching the attached reference face more closely — keep the bangs, eye shape, and cheek volume identical" 로 재생성해줘.
```

## 사용 방법 B — OpenAI API로 생성 (클라우드 세션)

환경 설정에 `OPENAI_API_KEY` 추가 + 허용 도메인에 `api.openai.com` 추가 후 새 세션에서:

```
cp <기준 얼굴 이미지> docs/influencer/ref_face.webp
cp <기준 전신 이미지> docs/influencer/ref_body.webp
bash docs/influencer/generate.sh
```

API는 4:5를 직접 지원하지 않아 1024x1536(2:3)으로 생성 후 4:5로 크롭합니다.

## 프롬프트 구성 (협찬 유치용 첫 피드 6장)

| 번호 | 콘셉트 | 구도 | 협찬 카테고리 |
|---|---|---|---|
| 01 | 카페 OOTD | 전신 | 패션·카페 |
| 02 | 뷰티 클로즈업 | 상반신 | 코스메틱 |
| 03 | 호텔 스테이케이션 | 전신 | 호텔·라이프스타일 |
| 04 | 도쿄 여행 | 전신 | 여행·항공·관광청 |
| 05 | 패션 거울 셀피 | 전신 | 의류·백·슈즈 |
| 06 | 홈카페 + 반려견 | 상반신 | F&B·펫·리빙 |

협찬 확정 전이므로 모든 제품은 로고 없는 형태로 작성했습니다. 확정 후 해당 브랜드 제품명으로 교체합니다.

## 고정 규칙 (Identity Lock)

- 얼굴: 부드러운 계란형, 볼 볼륨 유지, 중간 크기 짙은 갈색 눈, 얇은 쌍꺼풀, 살짝 처진 눈꼬리, 작고 곧은 코, 로즈핑크 중간 두께 입술, 시스루 뱅
- 체형: 161cm, 65E, 자연스러운 허리·허벅지 비율. 갸름하게·다리 길게·가슴 강조 금지
- 출력: 한 장만, 세로 4:5, 콜라주·그리드·텍스트·워터마크 금지
