"""
Convert 10 new 2048x2048 white-bg combat sprites (5 1H + 3 2H + 2 Hurt)
into aligned RGBA WebP matching kael_00~29 & kael_run_01~06 pixel density.
Also removes tiny stray Gemini star watermark pixels on legacy kael_18 & kael_26.
"""
import os
import json
import math
from PIL import Image, ImageDraw, ImageChops, ImageFilter

SRC_DIR = r"C:\Users\250KP\Desktop\달려라카엘\한손"
OUT_DIR = r"C:\Users\250KP\.gemini\antigravity\scratch\kael-scale-engine\assets\sprites"
PREVIEW_PATH = r"C:\Users\250KP\.gemini\antigravity\brain\6217213f-388a-4d3a-b865-48de966e08cd\scratch\combat_preview_dark.png"
BACKUP_18_PATH = r"C:\Users\250KP\.gemini\antigravity\brain\6217213f-388a-4d3a-b865-48de966e08cd\scratch\kael_18_orig.webp"

# Exact same scale as kael_run_01..06 (1700px tall -> 161px; standing head ~28px)
SCALE = 161.0 / 1700.0

ITEMS = [
    ("atk1h_01.png",    "kael_1h_01.webp", 1.00, None, None),
    ("atk1h_02.png",    "kael_1h_02.webp", 1.00, None, None),
    ("atk1h_03.png",    "kael_1h_03.webp", 1.00, 164.0, None),
    ("atk1h_04.png",    "kael_1h_04.webp", 1.12, None, None),
    ("atk1h_05.png",    "kael_1h_05.webp", 1.00, None, None),
    ("atk2h_01.png",    "kael_2h_01.webp", 1.00, None, None),
    ("atk2h_02.png",    "kael_2h_02.webp", 1.00, None, None),
    ("atk2h_03.png",    "kael_2h_03.webp", 1.04, None, None),
    ("atk2h_04.png",    "kael_2h_04.webp", 1.00, None, None),
    ("atk2h_05.png",    "kael_2h_05.webp", 1.00, 158.0, None),
    ("atk2h_06.png",    "kael_2h_06.webp", 1.00, 164.0, (0.28, 0.52)),
    ("hurt_01.png",     "kael_hurt_01.webp", 1.00, None, None),
    ("hurt_02.png",     "kael_hurt_02.webp", 1.00, None, None),
]

# Option B: Programmatic blade-only extension on remaining 1H outstretched frames (1h_03_v2 is now native 4:3!)
BLADE_EXT_SPECS = {
    # src_name: (guard_cut_pt, tip_pt, shaft_frac, shaft_scale, tip_scale, w_end_scale, v_half)
    "atk1h_04.png": ((1474.0, 727.0), (2002.0, 709.0), 0.82, 1.50, 1.10, 1.14, 62),
    "atk1h_05.png": ((1510.0, 589.0), (1954.0, 128.0), 0.79, 1.38, 1.10, 1.14, 64),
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


def _premul_rotate(rgba: Image.Image, angle_deg: float) -> Image.Image:
    chs = _premul_channels(rgba)
    rot = [c.rotate(angle_deg, resample=Image.Resampling.BICUBIC, expand=False) for c in chs]
    return _unpremul_channels(*rot)


def _premul_resize(rgba: Image.Image, size) -> Image.Image:
    chs = _premul_channels(rgba)
    rs = [c.resize(size, Image.Resampling.LANCZOS) for c in chs]
    return _unpremul_channels(*rs)


def _premul_mesh(rgba: Image.Image, out_size, mesh) -> Image.Image:
    chs = _premul_channels(rgba)
    ms = [c.transform(out_size, Image.Transform.MESH, mesh, resample=Image.Resampling.BICUBIC) for c in chs]
    return _unpremul_channels(*ms)


def extend_sword_blade(rgba: Image.Image, spec) -> Image.Image:
    """Extend ONLY the steel sword blade past the crossguard diamond tip, keeping body/hand/guard 100% untouched."""
    (gx0, gy0), (tx0, ty0), shaft_frac, shaft_scale, tip_scale, w_end_scale, v_half = spec
    dx, dy = tx0 - gx0, ty0 - gy0
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    ang_deg = math.degrees(math.atan2(dy, dx))

    pad = 720
    w0, h0 = rgba.size
    padded = Image.new("RGBA", (w0 + pad * 2, h0 + pad * 2), (0, 0, 0, 0))
    padded.paste(rgba, (pad, pad))
    gx, gy = gx0 + pad, gy0 + pad

    # Square patch centered strictly on guard_cut_pt so rotation keeps pivot exact
    r_out = int(math.ceil(L * shaft_scale + 180))
    cx0, cy0 = int(round(gx)) - r_out, int(round(gy)) - r_out
    patch = padded.crop((cx0, cy0, cx0 + r_out * 2, cy0 + r_out * 2))

    # Rotate blade to horizontal (+X right) around center (r_out, r_out)
    horiz = _premul_rotate(patch, ang_deg)
    src_x0 = r_out - 2
    src_x1 = r_out + int(math.ceil(L)) + 28
    src_y0 = r_out - v_half
    src_y1 = r_out + v_half
    blade_strip = horiz.crop((src_x0, src_y0, src_x1, src_y1))
    sw, sh = blade_strip.size
    x_split = max(12, int(round(L * shaft_frac)) + 2)

    # Part 1: Straight fuller shaft — stretch length by shaft_scale, taper width smoothly 1.0 -> w_end_scale
    shaft_src = blade_strip.crop((0, 0, x_split, sh))
    w_shaft_out = int(round(x_split * shaft_scale))
    h_out = int(math.ceil(sh * w_end_scale)) + 16
    if h_out % 2 == 1:
        h_out += 1
    mid_y = h_out * 0.5
    half_in = sh * 0.5
    half_end = half_in * w_end_scale

    # Subdivide shaft into 16 horizontal strips for smooth trapezoidal width scaling (zero curve/seam)
    n_seg = 16
    mesh = []
    for i in range(n_seg):
        t0, t1 = i / n_seg, (i + 1) / n_seg
        dx0 = int(round(t0 * w_shaft_out))
        dx1 = int(round(t1 * w_shaft_out))
        if dx1 <= dx0:
            continue
        sx0, sx1 = t0 * x_split, t1 * x_split
        # Map full output column [0, h_out] so inverse height scaling smoothly widens from 1.0 -> w_end_scale
        s_scale0 = 1.0 + (w_end_scale - 1.0) * t0
        s_scale1 = 1.0 + (w_end_scale - 1.0) * t1
        sy_top0 = half_in - mid_y / s_scale0
        sy_bot0 = half_in + mid_y / s_scale0
        sy_top1 = half_in - mid_y / s_scale1
        sy_bot1 = half_in + mid_y / s_scale1
        # PIL MESH quad order: NW, SW, SE, NE
        mesh.append(((dx0, 0, dx1, h_out), (sx0, sy_top0, sx0, sy_bot0, sx1, sy_bot1, sx1, sy_top1)))

    shaft_ext = _premul_mesh(shaft_src, (w_shaft_out, h_out), mesh)

    # Part 2: Tapered spear point — preserve crisp point silhouette (tip_scale length, w_end_scale height)
    tip_src = blade_strip.crop((x_split, 0, sw, sh))
    w_tip_out = max(4, int(round((sw - x_split) * tip_scale)))
    h_tip_out = max(4, int(round(sh * w_end_scale)))
    tip_ext = _premul_resize(tip_src, (w_tip_out, h_tip_out))

    # Assemble extended horizontal blade & gently sharpen RGB steel edge
    full_blade = Image.new("RGBA", (w_shaft_out + w_tip_out, h_out), (0, 0, 0, 0))
    full_blade.paste(shaft_ext, (0, 0))
    full_blade.paste(tip_ext, (w_shaft_out, int(round(mid_y - h_tip_out * 0.5))))
    br, bg, bb, ba = full_blade.split()
    rgb_sharp = Image.merge("RGB", (br, bg, bb)).filter(ImageFilter.UnsharpMask(radius=1.1, percent=50, threshold=2))
    sr, sg, sb = rgb_sharp.split()
    full_blade = Image.merge("RGBA", (sr, sg, sb, ba))

    # Place back on pivot canvas & rotate back to original blade angle
    blade_canvas = Image.new("RGBA", (r_out * 2, r_out * 2), (0, 0, 0, 0))
    blade_canvas.paste(full_blade, (r_out - 2, int(round(r_out - mid_y))))
    blade_rot = _premul_rotate(blade_canvas, -ang_deg)

    # Cleanly erase ONLY the old short blade region (u > 0, |v| < v_half) on padded base
    px = padded.load()
    min_x = max(0, int(min(gx, tx0 + pad) - v_half - 16))
    max_x = min(padded.width, int(max(gx, tx0 + pad) + v_half + 40))
    min_y = max(0, int(min(gy, ty0 + pad) - v_half - 16))
    max_y = min(padded.height, int(max(gy, ty0 + pad) + v_half + 40))
    for y in range(min_y, max_y):
        ry = y - gy
        for x in range(min_x, max_x):
            rx = x - gx
            u = rx * ux + ry * uy
            if u <= -1.0:
                continue
            v = abs(-rx * uy + ry * ux)
            if v <= v_half + 2:
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                if u >= 2.0:
                    px[x, y] = (0, 0, 0, 0)
                else:
                    # 3px feather fade across splice seam u in [-1, 2]
                    keep = max(0.0, min(1.0, (2.0 - u) / 3.0))
                    px[x, y] = (r, g, b, int(round(a * keep)))

    # Feather first 3px of rotated extended blade for invisible seam join
    bpx = blade_rot.load()
    for y in range(max(0, r_out - v_half - 20), min(r_out * 2, r_out + v_half + 20)):
        ry = y - r_out
        for x in range(max(0, r_out - v_half - 20), min(r_out * 2, r_out + v_half + 20)):
            rx = x - r_out
            u = rx * ux + ry * uy
            if u < 2.0:
                r, g, b, a = bpx[x, y]
                if a == 0:
                    continue
                if u <= -1.0:
                    bpx[x, y] = (0, 0, 0, 0)
                else:
                    wgt = max(0.0, min(1.0, (u + 1.0) / 3.0))
                    bpx[x, y] = (r, g, b, int(round(a * wgt)))

    padded.alpha_composite(blade_rot, (cx0, cy0))
    return padded


def extract_clean_rgba(im: Image.Image) -> Image.Image:
    rgb = im.convert("RGB")
    w, h = rgb.size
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

    ext_diff = ImageChops.difference(work, Image.new("RGB", (w, h), marker)).convert("L")
    fg_mask = ext_diff.point(lambda v: 255 if v > 0 else 0)

    # Clear ONLY large enclosed pure-white background pockets (e.g. between boots/coat/arms),
    # NEVER touch thin bright specular highlights on steel sword blades or warm-beige shirt/eyes!
    # Resolution-independent so 2048x2048, 2304x1728, and any 4:3 image work identically.
    px_rgb = rgb.load()
    px_fg = fg_mask.load()
    hole_seeds = []
    step = max(6, int(round(min(w, h) * 0.0055)))
    rad = max(3, int(round(min(w, h) * 0.0030)))
    y_lo, y_hi = int(h * 0.06), int(h * 0.96)
    x_lo, x_hi = int(w * 0.05), int(w * 0.95)
    for y in range(y_lo, y_hi, step):
        for x in range(x_lo, x_hi, step):
            if px_fg[x, y] == 0:
                continue
            r, g, b = px_rgb[x, y]
            # Strict pure-white threshold (>=250) cleanly excludes Kael's warm-beige shirt (~215,205,188) & eyes
            if r >= 250 and g >= 250 and b >= 250:
                ok = True
                for dy in (-rad, 0, rad):
                    for dx in (-rad, 0, rad):
                        nx, ny = x + dx, y + dy
                        if nx < 0 or nx >= w or ny < 0 or ny >= h:
                            ok = False
                            break
                        rr, gg, bb = px_rgb[nx, ny]
                        if rr < 248 or gg < 248 or bb < 248:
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
    min_k = 5 if min(w, h) >= 1400 else 3
    fg_clean = fg_mask.filter(ImageFilter.MinFilter(min_k)).filter(ImageFilter.GaussianBlur(radius=0.8 if min_k == 5 else 0.5))

    rgba = rgb.convert("RGBA")
    rgba.putalpha(fg_clean)
    return rgba


def find_torso_anchor_x(hard_a: Image.Image, bb):
    """Estimate pelvis/foot-stance horizontal center in source 2048 coords for jitter-free grounding."""
    x0, y0, x1, y1 = bb
    h = y1 - y0
    # Lower 25% (boots/legs stance) center blended with upper torso center (top 18%..55%)
    foot_crop = hard_a.crop((x0, y0 + int(h * 0.78), x1, y1))
    fbb = foot_crop.getbbox()
    if fbb:
        foot_cx = x0 + (fbb[0] + fbb[2]) * 0.5
    else:
        foot_cx = (x0 + x1) * 0.5
    return foot_cx


def clean_legacy_star_marks():
    # 1) Clean stray small bright-gray diamond star artifact in kael_26 (bottom-right foot gap)
    p26 = os.path.join(OUT_DIR, "kael_26.webp")
    if os.path.exists(p26):
        im = Image.open(p26).convert("RGBA")
        w, h = im.size
        px = im.load()
        for y in range(max(0, h - 22), h):
            for x in range(max(0, w - 22), w):
                r, g, b, a = px[x, y]
                if a > 0 and r > 125 and g > 125 and b > 125 and abs(r - g) < 16 and abs(g - b) < 16:
                    px[x, y] = (0, 0, 0, 0)
        im.save(p26, "WEBP", lossless=True, quality=100)

    # 2) Mathematically invert the Gemini 4-point sparkle watermark (white, alpha=85/255) on kael_18 knee
    p18 = os.path.join(OUT_DIR, "kael_18.webp")
    if os.path.exists(p18):
        os.makedirs(os.path.dirname(BACKUP_18_PATH), exist_ok=True)
        if not os.path.exists(BACKUP_18_PATH):
            Image.open(p18).save(BACKUP_18_PATH, "WEBP", lossless=True, quality=100)
        im = Image.open(BACKUP_18_PATH).convert("RGBA")
        px = im.load()
        cx, cy = 110.5, 152.3
        # Wider Gemini sparkle envelope (p_exp=0.66 matches actual concave arc contour)
        rx, ry, p_exp = 13.8, 14.2, 0.66
        a_star = 85.0 / 255.0
        for y in range(138, 168):
            for x in range(96, 126):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                dx = abs(x - cx) / rx
                dy = abs(y - cy) / ry
                dist = (dx ** p_exp) + (dy ** p_exp)
                if dist > 1.18:
                    continue
                # Wings poking outside the leg silhouette over transparent bg
                if a < 195 and (r + g + b) > 280:
                    px[x, y] = (0, 0, 0, 0)
                    continue
                # On opaque leg/boot pixels: estimate exact per-pixel star blend factor
                # Clean pants (y <= 156) have lum ~32..48; clean boot cuff (y >= 157) has lum ~48..70 (warm brown r > b+14)
                lum = (r + g + b) / 3.0
                if y <= 156:
                    base_lum = 35.0
                    excess = lum - base_lum
                    if excess > 14.0:
                        # Infer actual local alpha from brightness jump (handles anti-aliased 1px star edge cleanly!)
                        aw = min(a_star, max(0.0, (lum - base_lum) / (255.0 - base_lum)))
                        inv = 1.0 / max(0.25, 1.0 - aw)
                        nr = max(0, min(255, int(round((r - 255.0 * aw) * inv))))
                        ng = max(0, min(255, int(round((g - 255.0 * aw) * inv))))
                        nb = max(0, min(255, int(round((b - 255.0 * aw) * inv))))
                        px[x, y] = (nr, ng, nb, 255 if a > 220 else a)
                else:
                    # Boot leather region (y=157..167): clean brown has b <= 46; star lifts b cleanly
                    base_b = 34.0
                    if b > base_b + 12.0:
                        aw = min(a_star, max(0.0, (b - base_b) / (255.0 - base_b)))
                        inv = 1.0 / max(0.25, 1.0 - aw)
                        nr = max(0, min(255, int(round((r - 255.0 * aw) * inv))))
                        ng = max(0, min(255, int(round((g - 255.0 * aw) * inv))))
                        nb = max(0, min(255, int(round((b - 255.0 * aw) * inv))))
                        px[x, y] = (nr, ng, nb, 255 if a > 220 else a)
        im.save(p18, "WEBP", lossless=True, quality=100)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(PREVIEW_PATH), exist_ok=True)
    clean_legacy_star_marks()

    meta_out = {}
    preview_items = []

    for src_name, out_name, scale_mul, target_h, body_x_frac in ITEMS:
        src_path = os.path.join(SRC_DIR, src_name)
        im = Image.open(src_path)
        rgba = extract_clean_rgba(im)
        if src_name in BLADE_EXT_SPECS:
            rgba = extend_sword_blade(rgba, BLADE_EXT_SPECS[src_name])

        alpha = rgba.split()[3]
        hard_a = alpha.point(lambda v: 255 if v > 32 else 0)
        bb = hard_a.getbbox()
        x0, y0, x1, y1 = bb
        torso_cx = find_torso_anchor_x(hard_a, bb)

        cropped = rgba.crop((x0, y0, x1, y1))
        cw, ch = cropped.size
        if target_h:
            body_top = y0
            if body_x_frac:
                bx0 = x0 + int((x1 - x0) * body_x_frac[0])
                bx1 = x0 + int((x1 - x0) * body_x_frac[1])
                bbb = hard_a.crop((bx0, y0, bx1, y1)).getbbox()
                if bbb:
                    body_top = y0 + bbb[1]
            eff_scale = target_h / float(max(1, y1 - body_top))
        else:
            eff_scale = SCALE * scale_mul
        tw = max(1, int(round(cw * eff_scale)))
        th = max(1, int(round(ch * eff_scale)))

        r_ch, g_ch, b_ch, a_ch = cropped.split()
        r_pm = ImageChops.multiply(r_ch, a_ch)
        g_pm = ImageChops.multiply(g_ch, a_ch)
        b_pm = ImageChops.multiply(b_ch, a_ch)

        r_s = r_pm.resize((tw, th), Image.Resampling.LANCZOS)
        g_s = g_pm.resize((tw, th), Image.Resampling.LANCZOS)
        b_s = b_pm.resize((tw, th), Image.Resampling.LANCZOS)
        a_s = a_ch.resize((tw, th), Image.Resampling.LANCZOS)

        out = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        pr, pg, pb, pa = r_s.load(), g_s.load(), b_s.load(), a_s.load()
        pout = out.load()
        for y in range(th):
            for x in range(tw):
                a = pa[x, y]
                if a < 48:
                    continue
                out_a = 255 if a >= 185 else a
                ur = min(255, int(round(pr[x, y] * 255.0 / a)))
                ug = min(255, int(round(pg[x, y] * 255.0 / a)))
                ub = min(255, int(round(pb[x, y] * 255.0 / a)))
                pout[x, y] = (ur, ug, ub, out_a)

        out_path = os.path.join(OUT_DIR, out_name)
        out.save(out_path, "WEBP", lossless=True, quality=100)

        ax = round((torso_cx - x0) * eff_scale, 1)
        meta = {
            "w": tw,
            "h": th,
            "anchorX": ax,
            "hurtL": 27.0,
            "hurtR": 24.0,
            "hurtH": float(min(172, max(136, th - 6))),
            "swMinX": -round(ax - 8, 1),
            "swMaxX": round(tw - ax, 1),
            "swZ": 96.0,
            "src": f"assets/sprites/{out_name}",
        }
        meta_out[out_name] = meta
        preview_items.append((out_name, out, ax))
        print(f"{out_name}: {tw}x{th} anchorX={ax} src_bb={bb} kb={os.path.getsize(out_path)/1024:.1f}")

    # Build 2x dark-bg QA contact sheet alongside kael_00 & kael_run_01
    ref00 = Image.open(os.path.join(OUT_DIR, "kael_00.webp")).convert("RGBA")
    refR1 = Image.open(os.path.join(OUT_DIR, "kael_run_01.webp")).convert("RGBA")
    all_items = [("kael_00", ref00, 42.0), ("run_01", refR1, 94.9)] + preview_items
    cols, rows = 6, 2
    cell_w, cell_h = 220, 225
    canvas = Image.new("RGBA", (cols * cell_w, rows * cell_h), (24, 27, 34, 255))
    draw = ImageDraw.Draw(canvas)
    for idx, (label, img, ax) in enumerate(all_items):
        c, r = idx % cols, idx // cols
        ox, oy = c * cell_w, r * cell_h
        gy = oy + cell_h - 20
        cx = ox + cell_w // 2
        draw.rectangle([ox + 1, oy + 1, ox + cell_w - 2, oy + cell_h - 2], outline=(50, 56, 68, 255))
        draw.line([(ox + 6, gy), (ox + cell_w - 6, gy)], fill=(95, 110, 125, 255), width=1)
        draw.line([(cx, oy + 20), (cx, gy + 8)], fill=(55, 65, 80, 255), width=1)
        canvas.alpha_composite(img, (int(round(cx - ax)), gy - img.height))
        draw.text((ox + 8, oy + 5), label, fill=(225, 225, 225, 255))

    canvas.resize((canvas.width * 2, canvas.height * 2), Image.Resampling.NEAREST).save(PREVIEW_PATH)
    print("META_JSON:", json.dumps(meta_out))


if __name__ == "__main__":
    main()
