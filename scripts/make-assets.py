#!/usr/bin/env python3
"""Generate premium preview images with Pillow.
Developer: Abdalmahmoud Adil Alnoor Suliman / عبدالمحمود عادل النور سليمان."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
ASSETS.mkdir(exist_ok=True)
W, H = 1600, 1000
INK = (18, 33, 29); MUTED = (93, 111, 104); BRAND = (12, 90, 76); DEEP = (8, 48, 43)
GOLD = (217, 154, 61); GOLD_LIGHT = (242, 200, 121); PAPER = (255, 253, 248)
BG = (244, 241, 234); LINE = (226, 218, 201); WHITE = (255, 255, 255)

def font(size, bold=False, arabic=False):
    if arabic:
        path = "/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf" if bold else \
               "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf"
    else:
        path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else \
               "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(path, size)

def rounded(d, box, radius, fill, outline=None, width=1):
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

def skyline(d, x, y, w, h, hue_shift=0):
    """Draw a stylised Saudi skyline card."""
    rounded(d, (x, y, x + w, y + h), 24, DEEP)
    # gradient bands
    for i in range(h):
        t = i / h
        color = (int(DEEP[0] + 20 * t), int(DEEP[1] + 64 * t), int(DEEP[2] + 52 * t))
        d.line([(x + 4, y + i), (x + w - 4, y + i)], fill=color)
    rounded(d, (x, y, x + w, y + h), 24, None, outline=DEEP, width=3)
    sun_x, sun_y, sun_r = x + w - 90, y + 78, 38
    d.ellipse((sun_x - sun_r, sun_y - sun_r, sun_x + sun_r, sun_y + sun_r), fill=GOLD_LIGHT)
    base = y + h - 46
    buildings = [(0.06, 0.42, 0.16), (0.25, 0.66, 0.20), (0.49, 0.50, 0.17), (0.70, 0.36, 0.24)]
    for i, (fx, fh, fw) in enumerate(buildings):
        bx, bw, bh = x + w * fx, w * fw, h * fh
        color = [(14, 79, 69), (10, 66, 59), (17, 99, 85), (232, 220, 195)][i]
        if i == 3:  # villa
            d.polygon([(bx, base), (bx, base - bh * 0.55), (bx + bw / 2, base - bh),
                       (bx + bw, base - bh * 0.55), (bx + bw, base)], fill=color)
            d.line([(bx - 8, base - bh * 0.55), (bx + bw / 2, base - bh - 6),
                    (bx + bw + 8, base - bh * 0.55)], fill=GOLD, width=10)
            d.rectangle((bx + bw * 0.38, base - bh * 0.42, bx + bw * 0.62, base), fill=DEEP)
        else:
            rounded(d, (bx, base - bh, bx + bw, base), 10, color)
            if i == 1:
                d.polygon([(bx + bw * 0.38, base - bh), (bx + bw * 0.5, base - bh - 52),
                           (bx + bw * 0.62, base - bh)], fill=color)
            for row in range(4):
                for col in range(3):
                    wx = bx + 14 + col * (bw - 28) / 3
                    wy = base - bh + 22 + row * (bh - 40) / 4
                    lit = (row + col + i) % 3 != 1
                    d.rounded_rectangle((wx, wy, wx + 20, wy + 26), 4,
                                        fill=(255, 217, 138) if lit else (210, 225, 215))
    d.rectangle((x, base, x + w, y + h - 4), fill=(6, 38, 33))
    for px in (x + 52, x + w - 52):
        for dx, dy in ((-26, -44), (0, -56), (26, -44)):
            d.line([(px, base + 8), (px + dx, base + dy)], fill=(47, 174, 143), width=6)

def chip(d, x, y, text, fill, color=WHITE):
    f = font(21, bold=True)
    tw = d.textlength(text, font=f)
    rounded(d, (x, y, x + tw + 34, y + 40), 20, fill)
    d.text((x + 17, y + 7), text, font=f, fill=color)
    return x + tw + 46

def credit(d, y=H - 64):
    d.text((70, y), "Developer: Abdalmahmoud Adil Alnoor Suliman", font=font(25, bold=True), fill=INK)
    arabic = "المطور: عبدالمحمود عادل النور سليمان"
    f = font(27, bold=True, arabic=True)
    d.text((W - 70 - d.textlength(arabic, font=f), y - 4), arabic, font=f, fill=BRAND)

def preview():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    # header bar
    d.rectangle((0, 0, W, 92), fill=PAPER)
    d.line([(0, 92), (W, 92)], fill=LINE, width=2)
    rounded(d, (60, 20, 112, 72), 14, BRAND)
    d.polygon([(70, 62), (70, 42), (86, 30), (102, 42), (102, 62), (94, 62), (94, 48), (78, 48), (78, 62)], fill=WHITE)
    d.text((128, 24), "Dar Visit", font=font(34, bold=True), fill=INK)
    d.text((128, 60), "Saudi homes, visits made simple", font=font(19), fill=MUTED)
    for x, label in [(700, "Listings"), (835, "Price analytics"), (1085, "Calculator"), (1265, "My space")]:
        d.text((x, 34), label, font=font(23, bold=True), fill=INK)
    # hero copy
    d.text((70, 150), "RIYADH · JEDDAH · AL KHOBAR · DAMMAM", font=font(21, bold=True), fill=GOLD)
    d.text((70, 192), "Find a home you love.", font=font(50, bold=True), fill=INK)
    d.text((70, 256), "Book the visit", font=font(50, bold=True), fill=BRAND)
    d.text((70, 318), "in minutes.", font=font(50, bold=True), fill=BRAND)
    d.text((70, 392), "Apartments, villas, duplexes, penthouses and offices", font=font(27), fill=MUTED)
    d.text((70, 430), "with comparison, calculators and agent visit booking.", font=font(27), fill=MUTED)
    rounded(d, (70, 480, 700, 552), 36, PAPER, outline=LINE, width=2)
    d.text((105, 502), "Search district, city or keyword", font=font(25), fill=MUTED)
    rounded(d, (520, 490, 688, 542), 26, BRAND)
    d.text((565, 503), "Search", font=font(25, bold=True), fill=WHITE)
    stats = [("17", "listings"), ("6", "cities"), ("2", "agents"), ("8", "daily slots")]
    for i, (num, label) in enumerate(stats):
        x = 70 + i * 165
        d.text((x, 585), num, font=font(44, bold=True), fill=BRAND)
        d.text((x, 637), label, font=font(22), fill=MUTED)
    x = chip(d, 70, 675, "Demo listing", GOLD, color=(43, 29, 5))
    x = chip(d, x, 675, "Arabic RTL + English", BRAND)
    chip(d, x, 675, "Fictional data in SAR", DEEP)
    # skyline and floating visit card
    skyline(d, 800, 140, 730, 520)
    rounded(d, (830, 565, 1270, 675), 20, PAPER, outline=LINE, width=2)
    d.text((862, 588), "Next available visit", font=font(27, bold=True), fill=INK)
    d.text((862, 628), "Tomorrow · 10:30 · Al Olaya, Riyadh", font=font(24), fill=MUTED)
    # listing cards strip
    cards = [("Sunlit Corner Apartment", "Al Olaya, Riyadh", "1,450,000 SAR", "4 rooms · 168 sqm"),
             ("Sea View Apartment", "Ash Shati, Jeddah", "2,100,000 SAR", "4 rooms · 215 sqm"),
             ("Modern Family Villa", "Al Narjis, Riyadh", "3,200,000 SAR", "7 rooms · 420 sqm")]
    for i, (title, loc, price, specs) in enumerate(cards):
        x = 70 + i * 505
        rounded(d, (x, 745, x + 465, 905), 20, PAPER, outline=LINE, width=2)
        d.rectangle((x, 745, x + 465, 755), fill=[BRAND, GOLD, (32, 120, 140)][i])
        d.text((x + 28, 772), title, font=font(27, bold=True), fill=INK)
        d.text((x + 28, 812), loc + "  ·  " + specs, font=font(22), fill=MUTED)
        d.text((x + 28, 850), price, font=font(30, bold=True), fill=BRAND)
    credit(d)
    img.save(ASSETS / "premium-preview.png")

def features():
    img = Image.new("RGB", (W, H), DEEP)
    d = ImageDraw.Draw(img)
    d.text((70, 58), "Real Estate and Property Visit", font=font(54, bold=True), fill=WHITE)
    d.text((70, 126), "Booking Platform", font=font(54, bold=True), fill=GOLD_LIGHT)
    d.text((70, 202), "A premium Saudi platform with a Python and SQLite backend and a self contained live demo.",
           font=font(26), fill=(199, 222, 212))
    items = [
        ("Smart search", "City, district, type, price,\nrooms, area and sorting"),
        ("Visit booking", "14 day calendar, 8 daily slots,\nconflict prevention"),
        ("Compare homes", "Up to four properties with\nbest value highlights"),
        ("Calculators", "Mortgage, rent affordability\nand rental yield with charts"),
        ("Price analytics", "District and city charts\ncomputed from listings"),
        ("Roles and moderation", "Buyer, agent and admin with\nlisting approval flow"),
        ("Messages and reviews", "Inquiry threads, replies,\nratings and notifications"),
        ("Arabic and English", "Full RTL toggle, dark theme\nand responsive premium UI"),
        ("Honest demo data", "18 fictional listings in SAR,\nclearly labelled as demo"),
    ]
    for i, (title, body) in enumerate(items):
        col, row = i % 3, i // 3
        x, y = 70 + col * 505, 285 + row * 185
        rounded(d, (x, y, x + 465, y + 158), 20, (14, 66, 59), outline=(36, 98, 86), width=2)
        d.ellipse((x + 26, y + 26, x + 78, y + 78), fill=GOLD)
        d.text((x + 41, y + 38), str(i + 1), font=font(28, bold=True), fill=(43, 29, 5))
        d.text((x + 96, y + 30), title, font=font(27, bold=True), fill=WHITE)
        for j, line in enumerate(body.split("\n")):
            d.text((x + 96, y + 78 + j * 34), line, font=font(23), fill=(199, 222, 212))
    d.text((70, H - 64), "Developer: Abdalmahmoud Adil Alnoor Suliman", font=font(25, bold=True), fill=WHITE)
    arabic = "المطور: عبدالمحمود عادل النور سليمان"
    f = font(27, bold=True, arabic=True)
    d.text((W - 70 - d.textlength(arabic, font=f), H - 68), arabic, font=f, fill=GOLD_LIGHT)
    img.save(ASSETS / "premium-features.png")

if __name__ == "__main__":
    preview()
    features()
    print("Wrote assets/premium-preview.png and assets/premium-features.png")
    print("Developer: Abdalmahmoud Adil Alnoor Suliman")
