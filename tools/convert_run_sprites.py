"""
Convert Gemini 2048x2048 white-bg run_01..06.png into aligned RGBA WebP sprites
matching kael_00~29.webp pixel density, foot grounding, and clean dark-bg edges.
"""
import os
import json
from PIL import Image, ImageDraw, ImageChops, ImageFilter

SRC_DIR = r"C:\Users\250KP\Desktop\달려라카엘"
OUT_DIR = r"C:\Users\250KP\.gemini\antigravity\scratch\kael-scale-engine\assets\sprites"
PREVIEW_PATH = r"C:\Users\250KP\.gemini\antigravity\brain\6217213f-388a-4d3a-b865-48de966e08cd\scratch\run_preview_dark.png"

# Unified scale matching kael_00 (177px standing) & kael_02 (161px running)
SCALE = 161.0 / 1700.0
PELVIS_X = 1120.0  # Common torso/pelvis X on 2048x2048 canvas

# Small natural vertical lift (in final px) for airborne stride frames so footfalls feel weighty
# run_01 (reach/airborne): +2px lift, run_02 (plant): 0, run_03 (push-off): +1px,
# run_04 (plant, naturally lower due to bent knee): 0, run_05 (passing vertical plant): 0, run_06 (push-off): +2px
LIFT_PX = {1: 2, 2: 0, 3: 1, 4: 0, 5: 0, 6: 2}


def extract_clean_rgba(im: Image.Image) -> Image.Image:
    rgb = im.convert("RGB")
    w, h = rgb.size

    # 1) Flood-fill exterior white background from border pixels (protects interior white shirt/eyes)
    work = rgb.copy()
    marker = (255, 0, 255)
    for x in range(0, w, 16):
        if work.getpixel((x, 0)) != marker and sum(work.getpixel((x, 0))) > 720:
            ImageDraw.floodfill(work, (x, 0), marker, thresh=32)
        if work.getpixel((x, h - 1)) != marker and sum(work.getpixel((x, h - 1))) > 720:
            ImageDraw.floodfill(work, (x, h - 1), marker, thresh=32)
    for y in range(0, h, 16):
        if work.getpixel((0, y)) != marker and sum(work.getpixel((0, y))) > 720:
            ImageDraw.floodfill(work, (0, y), marker, thresh=32)
        if work.getpixel((w - 1, y)) != marker and sum(work.getpixel((w - 1, y))) > 720:
            ImageDraw.floodfill(work, (w - 1, y), marker, thresh=32)

    # Also seed trapped exterior pockets (e.g., between legs / coat tails / under arm) by checking pure bright white blobs
    # ONLY if bright near-white >= 248 and touching pure white outside the shirt/eye region:
    # Actually check if there are enclosed white pockets between legs/coat/arm using connected-component via floodfill on bright white
    # First build exterior mask
    ext_diff = ImageChops.difference(work, Image.new("RGB", (w, h), marker)).convert("L")
    fg_mask = ext_diff.point(lambda v: 255 if v > 0 else 0)

    # Detect enclosed pure-white background gaps (R,G,B >= 246) that are NOT inside the torso/shirt/face area
    # On 2048x2048 canvas, face+shirt is strictly within x in [1050..1580], y in [220..920]
    px_rgb = rgb.load()
    px_fg = fg_mask.load()
    # Scan sparse grid for enclosed pure white background holes outside shirt/face box
    hole_seeds = []
    for y in range(400, 1950, 8):
        for x in range(100, 1850, 8):
            if px_fg[x, y] == 0:
                continue
            if 1040 <= x <= 1560 and 220 <= y <= 930:
                continue  # Protect face, eyes, collar, shirt
            r, g, b = px_rgb[x, y]
            if r >= 246 and g >= 246 and b >= 246:
                hole_seeds.append((x, y))

    for sx, sy in hole_seeds:
        if work.getpixel((sx, sy)) != marker:
            ImageDraw.floodfill(work, (sx, sy), marker, thresh=24)

    ext_diff = ImageChops.difference(work, Image.new("RGB", (w, h), marker)).convert("L")
    fg_mask = ext_diff.point(lambda v: 255 if v > 0 else 0)

    # 2) Erode foreground by 2px at 2048px resolution (~0.19px at final scale!) to strip white AA halo cleanly
    fg_clean = fg_mask.filter(ImageFilter.MinFilter(5))
    # Smooth slightly for clean Lanczos downsampling
    fg_clean = fg_clean.filter(ImageFilter.GaussianBlur(radius=0.8))

    rgba = rgb.convert("RGBA")
    rgba.putalpha(fg_clean)
    return rgba


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(PREVIEW_PATH), exist_ok=True)

    meta_list = []
    processed_imgs = []

    for i in range(1, 7):
        src_path = os.path.join(SRC_DIR, f"run_0{i}.png")
        im = Image.open(src_path)
        rgba = extract_clean_rgba(im)

        # Strict bbox on clean alpha > 32
        alpha = rgba.split()[3]
        hard_a = alpha.point(lambda v: 255 if v > 32 else 0)
        bb = hard_a.getbbox()
        x0, y0, x1, y1 = bb

        # Crop tight to foreground
        cropped = rgba.crop((x0, y0, x1, y1))
        cw, ch = cropped.size

        # Downsample with premultiplied alpha so dark-bg edges have ZERO white fringe!
        tw = max(1, int(round(cw * SCALE)))
        th = max(1, int(round(ch * SCALE)))

        # Premultiply RGB by alpha before Lanczos resize, then un-premultiply
        r_ch, g_ch, b_ch, a_ch = cropped.split()
        r_pm = ImageChops.multiply(r_ch, a_ch)
        g_pm = ImageChops.multiply(g_ch, a_ch)
        b_pm = ImageChops.multiply(b_ch, a_ch)

        r_s = r_pm.resize((tw, th), Image.Resampling.LANCZOS)
        g_s = g_pm.resize((tw, th), Image.Resampling.LANCZOS)
        b_s = b_pm.resize((tw, th), Image.Resampling.LANCZOS)
        a_s = a_ch.resize((tw, th), Image.Resampling.LANCZOS)

        out = Image.new("RGBA", (tw, th + LIFT_PX[i]), (0, 0, 0, 0))
        pr, pg, pb, pa = r_s.load(), g_s.load(), b_s.load(), a_s.load()
        pout = out.load()
        for y in range(th):
            for x in range(tw):
                a = pa[x, y]
                if a < 48:
                    continue
                # Crisp pixel-art/sprite alpha matching kael_00..29
                out_a = 255 if a >= 185 else a
                ur = min(255, int(round(pr[x, y] * 255.0 / a)))
                ug = min(255, int(round(pg[x, y] * 255.0 / a)))
                ub = min(255, int(round(pb[x, y] * 255.0 / a)))
                pout[x, y] = (ur, ug, ub, out_a)

        out_name = f"kael_run_0{i}.webp"
        out_path = os.path.join(OUT_DIR, out_name)
        out.save(out_path, "WEBP", lossless=True, quality=100)

        anchor_x = round((PELVIS_X - x0) * SCALE, 1)
        final_w, final_h = out.size
        meta = {
            "w": final_w,
            "h": final_h,
            "anchorX": anchor_x,
            "hurtL": 27.0,
            "hurtR": 24.0,
            "hurtH": float(max(135, final_h - 6)),
            "swMinX": -round(anchor_x - 4, 1),
            "swMaxX": 18.0,
            "swZ": 62.0,
            "src": f"assets/sprites/{out_name}",
        }
        meta_list.append(meta)
        processed_imgs.append((out_name, out, anchor_x))
        print(f"{out_name}: {final_w}x{final_h} anchorX={anchor_x} bbox_src={bb} file_kb={os.path.getsize(out_path)/1024:.1f}KB")

    # Save dark-background visual QA strip alongside kael_00 & kael_02
    ref00 = Image.open(os.path.join(OUT_DIR, "kael_00.webp")).convert("RGBA")
    ref02 = Image.open(os.path.join(OUT_DIR, "kael_02.webp")).convert("RGBA")
    items = [("kael_00", ref00, 42.0), ("kael_02", ref02, 77.0)] + processed_imgs
    cell_w, cell_h = 190, 220
    canvas = Image.new("RGBA", (cell_w * len(items), cell_h), (24, 27, 34, 255))
    draw = ImageDraw.Draw(canvas)
    ground_y = 198
    draw.line([(0, ground_y), (canvas.width, ground_y)], fill=(95, 110, 125, 255), width=1)
    for idx, (label, img, ax) in enumerate(items):
        cx = idx * cell_w + cell_w // 2
        draw.line([(cx, 20), (cx, ground_y + 10)], fill=(55, 65, 80, 255), width=1)
        px = int(round(cx - ax))
        py = ground_y - img.height
        canvas.alpha_composite(img, (px, py))
        draw.text((idx * cell_w + 10, 6), label, fill=(220, 220, 220, 255))
    # Upscale 2x nearest so visual inspection is crystal clear
    canvas.resize((canvas.width * 2, canvas.height * 2), Image.Resampling.NEAREST).save(PREVIEW_PATH)
    print("META_JSON:", json.dumps(meta_list))


if __name__ == "__main__":
    main()
