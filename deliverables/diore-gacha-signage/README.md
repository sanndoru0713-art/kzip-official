# 디오레의원 SNS LUCKY DRAW 가챠 안내판 (시안 v1)

| 파일 | 용도 |
|---|---|
| `output/DIORE_SNS_LuckyDraw_A4_300dpi.png` | 최종 안내판 이미지 (210×297mm, 300dpi) |
| `output/DIORE_SNS_LuckyDraw_PRINT_bleed3mm.pdf` | 인쇄용 벡터 PDF (216×303mm = A4 + 도련 3mm, 폰트 임베드) |
| `output/*_QR.*` | 이벤트 안내 QR 삽입 위치를 잡아 둔 버전 |
| `poster.html` | 원본(수정용). `✎ 수정 가능 영역 ①②③` 주석 위치만 고치면 문구 교체 |
| `build.js` | `npm install && node build.js` → output 재생성 |

## 확정 전 확인 사항
- 아크릴 실측 사이즈: A4(210×297mm)로 가정. 다르면 `poster.html`의 규격 값 조정 후 재출력.
- 경품명·수량은 기존 안내판 사진에서 판독. 원본 파일과 대조 필요(특히 일본어·중국어 표기).
- 토끼·가챠 일러스트는 기존 안내판을 참고해 다시 그린 벡터. 원본 AI/PSD가 있으면 교체.
- 허용 SNS 플랫폼, 참여 조건, 경품 지급 조건, "100% WIN" 표기는 운영 정책·의료광고 법무 검토 후 확정.
- 기존 안내판의 번체 중국어(CHT)는 이번 시안 범위(한·영·일·중 간체)에서 제외.

## 폰트 (모두 SIL OFL, 상업 인쇄 가능)
Poppins / Noto Sans KR / Noto Sans JP / Noto Sans SC. SNS 아이콘: simple-icons (CC0, 각 상표는 해당 사 소유).
