#!/usr/bin/env python3
"""
K:ZIP 숏폼 템플릿 — '리스트형 공감 릴스' (9:16, 1080x1920)

구성: 상단 노란 박스 제목(2줄) + 반투명 다크 박스 번호 리스트 + 하단 CTA 박스
연출: 제목 고정 → 리스트 항목이 하나씩 등장 → 마지막에 CTA 등장 → 홀드

사용법:
  python3 render.py config.json -o out.mp4 [--bg 배경영상.mp4|배경이미지.jpg]
  배경을 지정하지 않으면 그라데이션 플레이스홀더 배경으로 렌더링합니다.
"""
import argparse, json, os, shutil, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))

DEFAULT_STYLE = {
    "font_dir": os.path.join(HERE, "fonts"),
    "title_font": "Pretendard-Black.otf", "title_size": 80,
    "title_bg": "#F7F21B", "title_fg": "#111111", "title_top": 110,
    "title_line_gap": 16, "title_pad_x": 26, "title_pad_y": 8,
    "item_font": "Pretendard-Bold.otf", "item_size": 48, "item_line_h": 66,
    "num_color": "#F7F21B", "item_color": "#FFFFFF",
    "box_rgba": [40, 40, 40, 160], "box_margin_x": 60, "box_pad": 34,
    "box_bottom": 1440,
    "cta_font": "Pretendard-Bold.otf", "cta_size": 42,
    "cta_bg": "#E3F7F4", "cta_fg": "#111111", "cta_gap": 26,
    "bg_dim": 0.12,
}


def font(style, key_font, key_size):
    return ImageFont.truetype(os.path.join(style["font_dir"], style[key_font]), style[key_size])


def text_w(draw, s, f):
    l, _, r, _ = draw.textbbox((0, 0), s, font=f)
    return r - l


def shadowed_text(img, xy, s, f, fill):
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0] + 2, xy[1] + 3), s, font=f, fill=(0, 0, 0, 190))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(2)))
    ImageDraw.Draw(img).text(xy, s, font=f, fill=fill)


def render_overlay(cfg, style, n_items, show_cta):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # 1) 제목 — 줄마다 개별 노란 박스
    tf = font(style, "title_font", "title_size")
    asc, desc = tf.getmetrics()
    y = style["title_top"]
    for line in cfg["title"]:
        tw = text_w(d, line, tf)
        bw, bh = tw + style["title_pad_x"] * 2, asc + desc + style["title_pad_y"] * 2
        x0 = (W - bw) // 2
        d.rectangle([x0, y, x0 + bw, y + bh], fill=style["title_bg"])
        d.text((x0 + style["title_pad_x"], y + style["title_pad_y"]), line, font=tf, fill=style["title_fg"])
        y += bh + style["title_line_gap"]

    # 2) 리스트 박스 — 전체 항목 기준으로 크기 고정(등장 시 박스가 흔들리지 않도록)
    items = cfg["items"]
    itf = font(style, "item_font", "item_size")
    lh, pad = style["item_line_h"], style["box_pad"]
    box_h = pad * 2 + lh * len(items)
    bx0, bx1 = style["box_margin_x"], W - style["box_margin_x"]
    by1 = style["box_bottom"]
    by0 = by1 - box_h
    box = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(box).rectangle([bx0, by0, bx1, by1], fill=tuple(style["box_rgba"]))
    img.alpha_composite(box)
    for i, it in enumerate(items[:n_items]):
        ty = by0 + pad + i * lh
        num = f"{i + 1}. "
        shadowed_text(img, (bx0 + pad, ty), num, itf, style["num_color"])
        shadowed_text(img, (bx0 + pad + text_w(d, num, itf), ty), it, itf, style["item_color"])

    # 3) CTA 박스
    if show_cta and cfg.get("cta"):
        cf = font(style, "cta_font", "cta_size")
        ca, cd = cf.getmetrics()
        cw = text_w(d, cfg["cta"], cf) + 60
        ch = ca + cd + 22
        cx0, cy0 = (W - cw) // 2, by1 + style["cta_gap"]
        d.rectangle([cx0, cy0, cx0 + cw, cy0 + ch], fill=style["cta_bg"])
        d.text((cx0 + 30, cy0 + 11), cfg["cta"], font=cf, fill=style["cta_fg"])
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("config")
    ap.add_argument("-o", "--out", default="out.mp4")
    ap.add_argument("--bg", help="배경 영상 또는 이미지 (없으면 플레이스홀더)")
    ap.add_argument("--audio", help="배경 음악 파일 (선택)")
    ap.add_argument("--static", action="store_true", help="모든 문구를 처음부터 고정 노출(순차 등장 없음)")
    ap.add_argument("--start", type=float, default=0, help="배경 영상 시작 지점(초)")
    ap.add_argument("--duration", type=float, help="출력 길이(초). --static일 때 기본값은 배경 영상 전체")
    a = ap.parse_args()

    cfg = json.load(open(a.config, encoding="utf-8"))
    style = {**DEFAULT_STYLE, **cfg.get("style", {})}
    t = cfg.get("timing", {})
    intro = t.get("intro", 1.2)          # 제목만 보이는 시간
    step = t.get("item_interval", 1.1)   # 항목 간 간격
    cta_hold = t.get("cta_hold", 3.0)    # CTA 등장 후 유지 시간
    n = len(cfg["items"])

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    tmp = tempfile.mkdtemp(dir=os.path.dirname(os.path.abspath(a.out)))
    try:
        # 상태별 오버레이 PNG + concat 목록
        if a.static:
            dur = a.duration
            if dur is None:
                dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                                     "-of", "default=nw=1:nk=1", a.bg]).decode()) - a.start
            states = [(n, True, dur)]
        else:
            states = [(k, False, intro if k == 0 else step) for k in range(n + 1)]
            states[-1] = (n, False, step)
            states.append((n, True, cta_hold))
        lst = []
        for idx, (k, cta, dur) in enumerate(states):
            p = os.path.join(tmp, f"ov_{idx:02d}.png")
            render_overlay(cfg, style, k, cta).save(p)
            lst += [f"file '{p}'", f"duration {dur}"]
        lst.append(f"file '{p}'")
        open(os.path.join(tmp, "list.txt"), "w").write("\n".join(lst) + "\n")
        total = sum(s[2] for s in states)
        render_overlay(cfg, style, n, True).save(os.path.splitext(a.out)[0] + "_cover.png")

        # 배경 입력
        fit = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1"
        if a.bg and os.path.splitext(a.bg)[1].lower() in (".jpg", ".jpeg", ".png", ".webp"):
            bg_in = ["-loop", "1", "-framerate", "30", "-t", str(total), "-i", a.bg]
            bg_f = f"[0:v]{fit},zoompan=z='min(1+0.0004*on,1.06)':d=1:s={W}x{H}:fps=30"
        elif a.bg:
            bg_in = ["-ss", str(a.start), "-stream_loop", "-1", "-i", a.bg]
            bg_f = f"[0:v]{fit},fps=30"
        else:
            bg_in = ["-f", "lavfi", "-i",
                     f"gradients=s={W}x{H}:c0=0x8E7FA8:c1=0x3F4A7A:c2=0xC9A9B8:n=3:speed=0.01:r=30:d={total}"]
            bg_f = "[0:v]setsar=1"
        dim = style["bg_dim"]
        fc = (f"{bg_f},eq=brightness=-{dim}:saturation=0.95,format=yuv420p[bg];"
              f"[1:v]format=rgba[ov];[bg][ov]overlay=0:0:shortest=1,format=yuv420p[v]")
        cmd = ["ffmpeg", "-y", "-loglevel", "error", *bg_in,
               "-f", "concat", "-safe", "0", "-i", os.path.join(tmp, "list.txt")]
        maps = ["-map", "[v]"]
        if a.audio:
            cmd += ["-i", a.audio]
            maps += ["-map", "2:a", "-c:a", "aac", "-b:a", "192k", "-af", f"afade=t=out:st={total-1}:d=1"]
        elif a.bg and not os.path.splitext(a.bg)[1].lower() in (".jpg", ".jpeg", ".png", ".webp"):
            maps += ["-map", "0:a?", "-c:a", "aac", "-b:a", "192k"]
        cmd += ["-filter_complex", fc, *maps, "-t", str(total),
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", "30",
                "-movflags", "+faststart", a.out]
        subprocess.run(cmd, check=True)
        print(f"완료: {a.out} ({total:.1f}s)")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
