# 리스트형 공감 릴스 템플릿 (9:16)

제목(노란 박스 2줄) → 번호 리스트가 하나씩 등장 → CTA 박스 → 홀드.

```bash
python3 render.py sample_kzip.json -o out.mp4                    # 플레이스홀더 배경
python3 render.py sample_kzip.json -o out.mp4 --bg clip.mp4      # 촬영 영상 배경(원본 오디오 유지)
python3 render.py sample_kzip.json -o out.mp4 --bg clip.mp4 --audio bgm.mp3
```

- 문구 교체: JSON의 `title`(2줄), `items`(권장 7~9개, 항목당 16자 내외), `cta`
- 속도 조절: `timing.intro / item_interval / cta_hold` (초)
- 색·크기 조절: JSON에 `style` 키로 `render.py`의 `DEFAULT_STYLE` 값 덮어쓰기
- 출력: `out.mp4` + 커버용 `out_cover.png`(전체 문구 오버레이 PNG)
- 폰트: Pretendard (SIL OFL 1.1)

### 고정 노출 모드 (문구를 처음부터 끝까지 표시)
```bash
python3 render.py wedding_changes.json --static --bg 원본.mp4 -o out.mp4               # 원본 전체 길이
python3 render.py wedding_changes.json --static --bg 원본.mp4 --start 5 --duration 15 -o out.mp4  # 구간 컷
```
