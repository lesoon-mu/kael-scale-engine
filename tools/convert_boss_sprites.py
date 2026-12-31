"""
Reusable Boss Sprite Converter for KAEL.SCALE (No-Build 2.5D Action RPG).
Converts 2048x2048 (1:1) & 2304x1728 (4:3) pure-white Gemini boss sprites
into silver-hair/bowstring-safe transparent RGBA WebP sprites matched to Kael's
exact in-game rendered proportions, plus a full dark-background QA sheet.
"""
import os
import io
import sys
import json
import shutil
import zipfile
from PIL import Image, ImageDraw, ImageChops, ImageFilter

REF_DIR = r"C:\Users\250KP\Desktop\달려라카엘\보스_초상화_레퍼런스"
BACKUP_DIR = os.path.join(REF_DIR, "_백업")
PROJ_DIR = r"C:\Users\250KP\.gemini\antigravity\scratch\kael-scale-engine"
SPR_DIR = os.path.join(PROJ_DIR, "assets", "sprites")
QA_DIR = r"C:\Users\250KP\.gemini\antigravity\brain\6217213f-388a-4d3a-b865-48de966e08cd\scratch"

BOSS_CONFIGS = {
    "silas": {
        "title": "SILAS MILL 9-FRAME FULL SET QA (Shared Ground Line + Red AnchorX + Kael Reference x1.14 vs Boss x1.22)",
        "qa_out": os.path.join(QA_DIR, "silas_9frames_qa.png"),
        "renames": {
            "Gemini_Generated_Image_fdab6beef3350099.png": "silas_01.png",
            "Gemini_Generated_Image_9a678852f7199632.png": "silas_02.png",
            "Gemini_Generated_Image_c64e995ebbefffc0.png": "silas_03.png",
            "Gemini_Generated_Image_6be3f032efdd0094.png": "silas_04.png",
            "Gemini_Generated_Image_0f5fb9213a79963e.png": "silas_05.png",
            "Gemini_Generated_Image_302851991cc91886.png": "silas_06.png",
            "Gemini_Generated_Image_e138571a2c6f57ef.png": "silas_07.png",
            "Gemini_Generated_Image_067df0de26c4ffd0.png": "silas_08.png",
        },
        "backups": ["Gemini_Generated_Image_64e56979d53afef6.png"],
        "specs": [
            ("silas_00.png", "silas_00.webp", 166, 0.450, "00 idle"),
            ("silas_01.png", "silas_01.webp", 160, 0.560, "01 run_A"),
            ("silas_02.png", "silas_02.webp", 160, 0.540, "02 run_B"),
            ("silas_03.png", "silas_03.webp", 156, 0.480, "03 aim_windup"),
            ("silas_04.png", "silas_04.webp", 160, 0.440, "04 shoot_recoil"),
            ("silas_05.png", "silas_05.webp", 150, 0.470, "05 dagger_lunge"),
            ("silas_06.png", "silas_06.webp", 164, 0.500, "06 air_backshot"),
            ("silas_07.png", "silas_07.webp", 138, 0.520, "07 p2_twin_ambush"),
            ("silas_08.png", "silas_08.webp", 162, 0.500, "08 hurt_groggy"),
        ],
    },
    "rohan": {
        "title": "ROHAN ORR 9-FRAME FULL SET QA (Shared Ground Line + Red AnchorX + Kael Reference x1.14 vs Boss x1.22)",
        "qa_out": os.path.join(QA_DIR, "rohan_9frames_qa.png"),
        "renames": {
            "Gemini_Generated_Image_5756d48ddad2fb72.png": "rohan_01.png",
            "Gemini_Generated_Image_05a176f74f4a3c5d.png": "rohan_02.png",
            "Gemini_Generated_Image_ba3456d96d085e10.png": "rohan_03.png",
            "Gemini_Generated_Image_862e0b3a75564d3c.png": "rohan_04.png",
            "Gemini_Generated_Image_13f02c1d4611132a.png": "rohan_05.png",
            "Gemini_Generated_Image_742c9e94383d114f.png": "rohan_06.png",
            "Gemini_Generated_Image_3cc3d5b4e6addbf7.png": "rohan_07.png",
            "Gemini_Generated_Image_ef29fdf137b7fe75.png": "rohan_08.png",
            "Gemini_Generated_Image_9613ee51f7792a7b.png": "markus_00.png",
        },
        "backups": [],
        "specs": [
            ("rohan_00.png", "rohan_00.webp", 170, 0.490, "00 idle"),
            ("rohan_01.png", "rohan_01.webp", 170, 0.490, "01 march"),
            ("rohan_02.png", "rohan_02.webp", 184, 0.500, "02 shield_guard"),
            ("rohan_03.png", "rohan_03.webp", 160, 0.560, "03 shield_bash"),
            ("rohan_04.png", "rohan_04.webp", 166, 0.365, "04 sword_sweep"),
            ("rohan_05.png", "rohan_05.webp", 164, 0.520, "05 sword_slam"),
            ("rohan_06.png", "rohan_06.webp", 160, 0.380, "06 p2_2h_cleave"),
            ("rohan_07.png", "rohan_07.webp", 204, 0.550, "07 p2_2h_overhead"),
            ("rohan_08.png", "rohan_08.webp", 168, 0.500, "08 guard_broken"),
        ],
    },
    "markus": {
        "title": "MARKUS LARR (DWARF) 7-FRAME FULL SET QA (Shared Ground Line + Red AnchorX + Kael Reference x1.14 vs Boss x1.22)",
        "qa_out": os.path.join(QA_DIR, "markus_7frames_qa.png"),
        "renames": {
            "Gemini_Generated_Image_2530171f3464f272.png": "markus_01.png",
            "Gemini_Generated_Image_7485e1cb669a619e.png": "markus_02.png",
            "Gemini_Generated_Image_8a46cbcfe59bb4d3.png": "markus_03.png",
            "Gemini_Generated_Image_864b253b43a27acc.png": "markus_04.png",
            "Gemini_Generated_Image_9b88a2fd10b407d6.png": "markus_05.png",
            "Gemini_Generated_Image_f526296c5b9255a3.png": "markus_06.png",
        },
        "backups": [],
        "specs": [
            ("markus_00.png", "markus_00.webp", 140, 0.440, "00 idle"),
            ("markus_01.png", "markus_01.webp", 138, 0.460, "01 heavy_march"),
            ("markus_02.png", "markus_02.webp", 186, 0.500, "02 hammer_charge"),
            ("markus_03.png", "markus_03.webp", 134, 0.440, "03 hammer_slam"),
            ("markus_04.png", "markus_04.webp", 136, 0.380, "04 hammer_sweep"),
            ("markus_05.png", "markus_05.webp", 142, 0.440, "05 p2_overheat"),
            ("markus_06.png", "markus_06.webp", 152, 0.610, "06 hurt"),
        ],
    },
    "darius": {
        "title": "DARIUS FARR (DARK ELF) 6-FRAME FULL SET QA (Shared Ground Line + Red AnchorX + Kael Reference x1.14 vs Boss x1.22)",
        "qa_out": os.path.join(QA_DIR, "darius_6frames_qa.png"),
        "renames": {
            "Gemini_Generated_Image_1052ca7f3e604e14.png": "darius_01.png",
            "Gemini_Generated_Image_3f31898855c78d6b.png": "darius_02.png",
            "Gemini_Generated_Image_025eeae9d1476e01.png": "darius_03.png",
            "Gemini_Generated_Image_4e257bd4ab1e46b8.png": "darius_04.png",
            "Gemini_Generated_Image_b1f3c7b56a1fef4a.png": "darius_05.png",
            "Gemini_Generated_Image_91511563d7b25ae6.png": "corbin_00.png",
        },
        "backups": [],
        "erase_rects": {
            # Remove detached floating poison vial in top-right (fingertips end at x=1826, vial at 1865..1968)
            "darius_02.png": [(1845, 0, 2304, 560)],
        },
        "specs": [
            ("darius_00.png", "darius_00.webp", 168, 0.510, "00 idle"),
            ("darius_01.png", "darius_01.webp", 152, 0.530, "01 low_sprint"),
            ("darius_02.png", "darius_02.webp", 166, 0.480, "02 vial_throw"),
            ("darius_03.png", "darius_03.webp", 156, 0.500, "03 twin_slash"),
            ("darius_04.png", "darius_04.webp", 164, 0.520, "04 backflip"),
            ("darius_05.png", "darius_05.webp", 164, 0.510, "05 hurt"),
        ],
    },
    "corbin": {
        "title": "CORBIN NELL (NAVAL ADMIRAL) 6-FRAME FULL SET QA (Shared Ground Line + Red AnchorX + Kael Reference x1.14 vs Boss x1.22)",
        "qa_out": os.path.join(QA_DIR, "corbin_6frames_qa.png"),
        "renames": {
            "Gemini_Generated_Image_16f4938250a50260.png": "corbin_01.png",
            "Gemini_Generated_Image_93f3b8e180355edc.png": "corbin_02.png",
            "Gemini_Generated_Image_1aee9953c2620c97.png": "corbin_03.png",
        },
        "backups": [],
        "specs": [
            ("corbin_00.png", "corbin_00.webp", 168, 0.480, "00 idle"),
            ("corbin_01.png", "corbin_01.webp", 164, 0.500, "01 advance"),
            ("corbin_02.png", "corbin_02.webp", 168, 0.470, "02 pistol_aim"),
            ("corbin_03.png", "corbin_03.webp", 152, 0.490, "03 saber_lunge"),
            ("corbin_04.png", "corbin_04.webp", 204, 0.400, "04 saber_upper"),
            ("corbin_05.png", "corbin_05.webp", 164, 0.460, "05 hurt"),
        ],
    },
    "mobs": {
        "title": "STAGE 1~4 M1~M4 MOBS (baldra_M1-M4) 8-FRAME QA (Shared Ground Line + Red AnchorX + Kael x1.14 vs Mob x1.10)",
        "qa_out": os.path.join(QA_DIR, "mobs_m1m4_qa.png"),
        "zip_src": os.path.join(REF_DIR, "baldra_M1-M4_sprites_8.zip"),
        "disp_scale": 1.10,
        "renames": {},
        "backups": [],
        "specs": [
            ("scout_00.png",    "scout_00.webp",    170, 0.540, "M1 scout_00"),
            ("scout_01.png",    "scout_01.webp",    152, 0.560, "M1 scout_01"),
            ("crossbow_00.png", "crossbow_00.webp", 182, 0.440, "M2 xbow_00"),
            ("crossbow_01.png", "crossbow_01.webp", 176, 0.380, "M2 xbow_01"),
            ("trapper_00.png",  "trapper_00.webp",  195, 0.450, "M3 trapper_00"),
            ("trapper_01.png",  "trapper_01.webp",  172, 0.460, "M3 trapper_01"),
            ("shield_00.png",   "shield_00.webp",   228, 0.500, "M4 shield_00"),
            ("shield_01.png",   "shield_01.webp",   156, 0.400, "M4 shield_01"),
        ],
    },
}


def _premul_channels(rgba: Image.Image):
    r, g, b, a = rgba.split()
    return (ImageChops.multiply(r, a), ImageChops.multiply(g, a), ImageChops.multiply(b, a), a)


def _unpremul_channels(rpm, gpm, bpm, a):
    w, h = a.size
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pr, pg, pb, pa = rpm.load(), gpm.load(), bpm.load(), a.load()
    po = out.load()
    for y in range(h):
        for x in range(w):
            av = pa[x, y]
            if av == 0:
                continue
            po[x, y] = (
                min(255, int(round(pr[x, y] * 255.0 / av))),
                min(255, int(round(pg[x, y] * 255.0 / av))),
                min(255, int(round(pb[x, y] * 255.0 / av))),
                av,
            )
    return out


def premul_resize(rgba: Image.Image, size) -> Image.Image:
    chs = _premul_channels(rgba)
    rs = [c.resize(size, Image.Resampling.LANCZOS) for c in chs]
    return _unpremul_channels(*rs)


def extract_clean_rgba(im: Image.Image):
    """Handle BOTH native transparent RGBA PNGs (e.g. silas_08) and pure-white RGB PNGs cleanly."""
    if im.mode == "RGBA":
        w, h = im.size
        corners = [im.getpixel((0, 0))[3], im.getpixel((w - 1, 0))[3], im.getpixel((0, h - 1))[3], im.getpixel((w - 1, h - 1))[3]]
        if sum(1 for a in corners if a == 0) >= 3:
            rgba = im.copy()
            # Erase isolated Gemini 4-point sparkle watermark in bottom-right corner if present
            px = rgba.load()
            for y in range(max(0, h - 170), h):
                for x in range(max(0, w - 170), w):
                    px[x, y] = (0, 0, 0, 0)
            hard_mask = rgba.split()[3].point(lambda v: 255 if v > 16 else 0)
            return rgba, hard_mask

    rgb = im.convert("RGB")
    w, h = rgb.size
    work = rgb.copy()
    marker = (255, 0, 255)

    for x in range(0, w, 12):
        if work.getpixel((x, 0)) != marker and sum(work.getpixel((x, 0))) > 730:
            ImageDraw.floodfill(work, (x, 0), marker, thresh=26)
        if work.getpixel((x, h - 1)) != marker and sum(work.getpixel((x, h - 1))) > 730:
            ImageDraw.floodfill(work, (x, h - 1), marker, thresh=26)
    for y in range(0, h, 12):
        if work.getpixel((0, y)) != marker and sum(work.getpixel((0, y))) > 730:
            ImageDraw.floodfill(work, (0, y), marker, thresh=26)
        if work.getpixel((w - 1, y)) != marker and sum(work.getpixel((w - 1, y))) > 730:
            ImageDraw.floodfill(work, (w - 1, y), marker, thresh=26)

    ext_diff = ImageChops.difference(work, Image.new("RGB", (w, h), marker)).convert("L")
    fg_mask = ext_diff.point(lambda v: 255 if v > 0 else 0)

    # Clear enclosed pure-white background pockets (between legs, coat, crossbow string/stirrup)
    px_rgb = rgb.load()
    px_fg = fg_mask.load()
    hole_seeds = []
    step = 8
    rad = 4
    y_lo, y_hi = int(h * 0.04), int(h * 0.96)
    x_lo, x_hi = int(w * 0.04), int(w * 0.96)
    for y in range(y_lo, y_hi, step):
        for x in range(x_lo, x_hi, step):
            if px_fg[x, y] == 0:
                continue
            r, g, b = px_rgb[x, y]
            if r >= 251 and g >= 251 and b >= 251:
                ok = True
                for dy in (-rad, 0, rad):
                    for dx in (-rad, 0, rad):
                        rr, gg, bb = px_rgb[x + dx, y + dy]
                        if rr < 249 or gg < 249 or bb < 249:
                            ok = False
                            break
                    if not ok:
                        break
                if ok:
                    hole_seeds.append((x, y))

    for sx, sy in hole_seeds:
        if work.getpixel((sx, sy)) != marker:
            ImageDraw.floodfill(work, (sx, sy), marker, thresh=18)

    ext_diff = ImageChops.difference(work, Image.new("RGB", (w, h), marker)).convert("L")
    fg_mask = ext_diff.point(lambda v: 255 if v > 0 else 0)

    # 3px erosion + subtle feather kills white matte edge without breaking thin bowstrings
    fg_clean = fg_mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(radius=0.6))
    rgba = rgb.convert("RGBA")
    rgba.putalpha(fg_clean)
    return rgba, fg_mask


def organize_boss_files(cfg):
    os.makedirs(BACKUP_DIR, exist_ok=True)
    for old_name, new_name in cfg["renames"].items():
        old_p = os.path.join(REF_DIR, old_name)
        new_p = os.path.join(REF_DIR, new_name)
        if os.path.exists(old_p) and not os.path.exists(new_p):
            os.rename(old_p, new_p)
            print(f"RENAMED: {old_name} -> {new_name}")
    for bk_name in cfg["backups"]:
        src_p = os.path.join(REF_DIR, bk_name)
        dst_p = os.path.join(BACKUP_DIR, bk_name)
        if os.path.exists(src_p) and not os.path.exists(dst_p):
            shutil.move(src_p, dst_p)
            print(f"MOVED_BACKUP: {bk_name} -> _백업\\{bk_name}")


def convert_boss(boss_key: str):
    cfg = BOSS_CONFIGS[boss_key]
    organize_boss_files(cfg)
    results = []
    sprites = []

    erase_map = cfg.get("erase_rects", {})
    zip_src = cfg.get("zip_src")
    zf = zipfile.ZipFile(zip_src, "r") if zip_src else None
    try:
        for src_name, out_name, target_h, anchor_frac, label in cfg["specs"]:
            if zf is not None:
                im = Image.open(io.BytesIO(zf.read(src_name)))
            else:
                src_p = os.path.join(REF_DIR, src_name)
                im = Image.open(src_p)
            rgba, hard_mask = extract_clean_rgba(im)
            if src_name in erase_map:
                px_r = rgba.load()
                px_m = hard_mask.load()
                for (ex0, ey0, ex1, ey1) in erase_map[src_name]:
                    for yy in range(max(0, ey0), min(rgba.height, ey1)):
                        for xx in range(max(0, ex0), min(rgba.width, ex1)):
                            px_r[xx, yy] = (0, 0, 0, 0)
                            px_m[xx, yy] = 0
            bb = hard_mask.getbbox()
            x0, y0, x1, y1 = bb
            crop_w, crop_h = x1 - x0, y1 - y0
            cropped = rgba.crop(bb)

            scale = target_h / crop_h
            target_w = int(round(crop_w * scale))
            small = premul_resize(cropped, (target_w, target_h))

            anchor_x = round(target_w * anchor_frac, 1)

            out_p = os.path.join(SPR_DIR, out_name)
            small.save(out_p, "WEBP", lossless=True, quality=100)

            meta = {
                "w": target_w,
                "h": target_h,
                "anchorX": anchor_x,
                "hurtL": 26.0,
                "hurtR": 26.0,
                "hurtH": round(min(175.0, target_h * 0.94), 1),
                "swMinX": round(-anchor_x + 8.0, 1),
                "swMaxX": round(target_w - anchor_x - 4.0, 1),
                "swZ": round(target_h * 0.94, 1),
                "src": f"assets/sprites/{out_name}",
                "label": label,
                "srcSize": im.size,
                "cropSize": (crop_w, crop_h),
            }
            results.append(meta)
            sprites.append((small, meta))
            print(f"CONVERTED {out_name}: src={im.size} crop={crop_w}x{crop_h} -> {target_w}x{target_h} ax={anchor_x} ({os.path.getsize(out_p)}B)")
    finally:
        if zf is not None:
            zf.close()

    W, H = 1480, 920
    qa = Image.new("RGB", (W, H), (22, 26, 35))
    draw = ImageDraw.Draw(qa)
    draw.text((24, 14), cfg["title"], fill=(235, 226, 205))

    kael0 = Image.open(os.path.join(SPR_DIR, "kael_00.webp")).convert("RGBA")
    k_sc = 1.14
    k_rs = premul_resize(kael0, (int(round(kael0.width * k_sc)), int(round(kael0.height * k_sc))))
    d_sc = cfg.get("disp_scale", 1.22)

    rows = [
        [("KAEL REF", k_rs, round(42.0 * k_sc, 1), 1.0)] + [(m["label"], s, m["anchorX"], d_sc) for s, m in sprites[:4]],
        [(m["label"], s, m["anchorX"], d_sc) for s, m in sprites[4:]],
    ]

    for r_idx, row in enumerate(rows):
        base_y = 415 if r_idx == 0 else 865
        draw.line((20, base_y, W - 20, base_y), fill=(105, 118, 138), width=2)
        draw.line((20, base_y - 202, W - 20, base_y - 202), fill=(62, 84, 78), width=1)
        col_w = (W - 40) // 5
        for c_idx, (lbl, img, ax, sc) in enumerate(row):
            cx = 20 + c_idx * col_w + col_w // 2
            if sc != 1.0:
                disp = premul_resize(img, (int(round(img.width * sc)), int(round(img.height * sc))))
                ax_s = int(round(ax * sc))
            else:
                disp = img
                ax_s = int(round(ax))
            px = cx - ax_s
            py = base_y - disp.height
            qa.paste(disp, (px, py), disp)
            draw.line((cx, base_y - 245, cx, base_y + 10), fill=(255, 115, 115), width=1)
            draw.text((cx - 72, base_y + 14), f"{lbl} ({img.width}x{img.height} ax={ax})", fill=(215, 222, 232))

    qa.save(cfg["qa_out"])
    print(f"QA_SAVED: {cfg['qa_out']}")
    print("JSON_META=" + json.dumps(results, ensure_ascii=False))


if __name__ == "__main__":
    boss = sys.argv[1] if len(sys.argv) > 1 else "silas"
    convert_boss(boss)
