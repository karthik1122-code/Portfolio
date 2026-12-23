#!/usr/bin/env python3
"""
Project covers, drawn rather than rendered.

The covers these replace were 3D object renders - a magnifying glass on a
document, a lanyard badge, a receipt, a sticky note, a payment card - each on
its own bright gradient: periwinkle, warm grey, orange, coral, mint. Five
backgrounds, none of them in the site's palette, every one with a soft drop
shadow. AGENTS.md bans both. They were also metaphors rather than information:
a magnifying glass says "search" the way clip art says it.

These say what the thing actually does, in the palette the rest of the page is
set in, flat, with one accent. Every count drawn is a count from the project's
own README or test output; nothing here is rounded up or invented.

    python3 scripts/covers.py
"""

import math
import random
from pathlib import Path

import cairo
from PIL import Image

W, H = 1200, 800
OUT = Path(__file__).resolve().parent.parent / "public" / "art"

CREAM = (0xFD / 255, 0xFC / 255, 0xF8 / 255)
INK = (0x10 / 255, 0x10 / 255, 0x0F / 255)
COBALT = (0x25 / 255, 0x36 / 255, 0xF6 / 255)
COBALT_LIGHT = (0x8E / 255, 0x99 / 255, 0xFF / 255)


def surface(ground):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    c = cairo.Context(s)
    c.set_source_rgb(*ground)
    c.paint()
    c.set_line_cap(cairo.LINE_CAP_BUTT)
    return s, c


def label(c, text, ground, x=72, y=H - 56):
    """One mono line, bottom left, the way the page sets its captions."""
    c.select_font_face("monospace", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(21)
    c.set_source_rgba(*(CREAM if ground is INK else INK), 0.55)
    c.move_to(x, y)
    c.show_text(text)


def documind():
    """A page of passages; three ranked, one answer bracketed.

    35 questions, the right passage in the top three for 30 of them.
    """
    s, c = surface(INK)
    rng = random.Random(7)
    x0, y0, gap = 150, 120, 26
    rows = 22
    hits = {6, 7, 8}
    for i in range(rows):
        y = y0 + i * gap
        width = rng.randint(380, 760)
        if i in hits:
            c.set_source_rgb(*COBALT_LIGHT)
            c.set_line_width(7)
        else:
            c.set_source_rgba(*CREAM, 0.17)
            c.set_line_width(5)
        c.move_to(x0, y)
        c.line_to(x0 + width, y)
        c.stroke()
    # the answer: a bracket around the passage that was returned first
    top, bottom = y0 + 6 * gap - 17, y0 + 6 * gap + 11
    c.set_source_rgb(*COBALT)
    c.set_line_width(4)
    for bx, direction in ((x0 - 34, 1), (x0 + 800, -1)):
        c.move_to(bx + 16 * direction, top)
        c.line_to(bx, top)
        c.line_to(bx, bottom)
        c.line_to(bx + 16 * direction, bottom)
        c.stroke()
    label(c, "recall@3  30 of 35", INK)
    return s


def agentgate():
    """44 scripted attacks at a policy boundary: 37 refused, 7 held."""
    s, c = surface(CREAM)
    rng = random.Random(11)
    gate_x = 690
    for i in range(44):
        y = 92 + i * 14.3
        held = i % 6 == 2 and i < 42
        if held:
            c.set_source_rgb(*COBALT)
            c.set_line_width(5)
            c.move_to(190, y)
            c.line_to(gate_x, y)
            c.stroke()
            # held for review, parked to the right of the line
            c.rectangle(gate_x + 34, y - 4, 128, 8)
            c.fill()
        else:
            c.set_source_rgba(*INK, 0.3)
            c.set_line_width(3)
            c.move_to(190 + rng.randint(0, 40), y)
            c.line_to(gate_x - 46, y)
            # refused: the stroke turns back on itself
            c.line_to(gate_x - 96, y + 9)
            c.stroke()
    c.set_source_rgb(*INK)
    c.set_line_width(5)
    c.move_to(gate_x, 60)
    c.line_to(gate_x, H - 104)
    c.stroke()
    label(c, "0 of 44 executed   37 refused   7 held", CREAM)
    return s


def recoverflow():
    """200 concurrent deliveries of one webhook, one row written."""
    s, c = surface(INK)
    waist_x, out_x = 760, 1040
    mid = 372
    # All 200 are drawn, but they converge into a narrow band rather than a
    # single point: at one point the overlap fills in and the fan reads as a
    # solid horn instead of as two hundred separate deliveries.
    for i in range(200):
        t = i / 199
        y = 96 + t * 560
        band = mid + (t - 0.5) * 34
        c.set_source_rgba(*CREAM, 0.3)
        c.set_line_width(1.1)
        c.move_to(150, y)
        c.curve_to(470, y, 560, band, waist_x, band)
        c.stroke()
    # the funnel mouth, so the count is legible as a count
    c.set_source_rgba(*CREAM, 0.45)
    c.set_line_width(2)
    c.move_to(150, 80)
    c.line_to(150, 672)
    c.stroke()
    c.set_source_rgb(*COBALT_LIGHT)
    c.set_line_width(9)
    c.move_to(waist_x, mid)
    c.line_to(out_x, mid)
    c.stroke()
    c.set_source_rgb(*COBALT)
    c.rectangle(out_x, mid - 26, 52, 52)
    c.fill()
    label(c, "200 deliveries  1 record", INK)
    return s


def cognispace():
    """Two writers, one block, a version check rather than a lost edit."""
    s, c = surface(CREAM)
    block_x, block_w = 230, 520
    for i in range(7):
        y = 150 + i * 72
        c.set_source_rgba(*INK, 0.13)
        c.set_line_width(6)
        c.move_to(block_x, y)
        c.line_to(block_x + (block_w if i % 3 else block_w * 0.62), y)
        c.stroke()
    # the contested block, forking into two versions
    y = 150 + 3 * 72
    c.set_source_rgb(*COBALT)
    c.set_line_width(6)
    c.move_to(block_x, y)
    c.line_to(block_x + block_w, y)
    c.stroke()
    for dy in (-54, 54):
        c.set_source_rgb(*COBALT)
        c.set_line_width(3)
        c.move_to(block_x + block_w + 24, y)
        c.curve_to(block_x + block_w + 90, y, block_x + block_w + 90, y + dy, block_x + block_w + 156, y + dy)
        c.stroke()
        c.rectangle(block_x + block_w + 156, y + dy - 15, 150, 30)
        c.set_source_rgba(*COBALT, 0.18 if dy > 0 else 1)
        c.fill()
    # the caret, where the edit is
    c.set_source_rgb(*INK)
    c.rectangle(block_x + block_w + 2, y - 22, 5, 44)
    c.fill()
    label(c, "keep mine / load theirs", CREAM)
    return s


def spendlog():
    """A ledger that adds up: entries, then one rule and a total."""
    s, c = surface(INK)
    rng = random.Random(3)
    x0, x1 = 210, 900
    for i in range(14):
        y = 130 + i * 38
        c.set_source_rgba(*CREAM, 0.16)
        c.set_line_width(4)
        c.move_to(x0, y)
        c.line_to(x0 + rng.randint(150, 340), y)
        c.stroke()
        amount = rng.randint(40, 150)
        c.move_to(x1 - amount, y)
        c.line_to(x1, y)
        c.stroke()
    y = 130 + 14 * 38 + 22
    c.set_source_rgb(*COBALT_LIGHT)
    c.set_line_width(3)
    c.move_to(x0, y)
    c.line_to(x1, y)
    c.stroke()
    c.set_line_width(9)
    c.move_to(x1 - 232, y + 40)
    c.line_to(x1, y + 40)
    c.stroke()
    label(c, "every entry, then the total", INK)
    return s


def kvstore():
    """An append-only log, killed mid-write; the acknowledged prefix survives."""
    s, c = surface(CREAM)
    rng = random.Random(23)
    kill_x = 830
    y0 = 118
    for row in range(16):
        y = y0 + row * 38
        x = 170
        while x < 1060:
            w = rng.randint(14, 46)
            if x + w > 1060:
                break
            if x + w < kill_x:
                c.set_source_rgba(*INK, 0.72)
                c.rectangle(x, y, w, 12)
                c.fill()
            else:
                c.set_source_rgba(*INK, 0.16)
                c.rectangle(x + 0.5, y + 0.5, w - 1, 11)
                c.set_line_width(1)
                c.stroke()
            x += w + 7
    c.set_source_rgb(*COBALT)
    c.set_line_width(5)
    c.move_to(kill_x, 84)
    c.line_to(kill_x, y0 + 16 * 38 + 10)
    c.stroke()
    c.select_font_face("monospace", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(22)
    c.move_to(kill_x + 16, 76)
    c.show_text("SIGKILL")
    label(c, "3,530 acknowledged writes survived", CREAM)
    return s


def nanoscope():
    """Sparse features: 3,872 directions, a few carrying most of the variance."""
    s, c = surface(INK)
    rng = random.Random(41)
    cx, cy = 600, 380
    bright = {int(i * 3872 / 26) for i in range(26)}
    for i in range(3872):
        a = i * 2.399963
        r = 60 + (i / 3872) ** 0.5 * 300
        x, y = cx + math.cos(a) * r * 1.65, cy + math.sin(a) * r
        if i in bright:
            c.set_source_rgb(*COBALT_LIGHT)
            c.set_line_width(3)
            c.move_to(cx + math.cos(a) * 54 * 1.65, cy + math.sin(a) * 54)
            c.line_to(x, y)
            c.stroke()
        else:
            c.set_source_rgba(*CREAM, 0.1 + rng.random() * 0.1)
            c.rectangle(x, y, 2.4, 2.4)
            c.fill()
    c.set_source_rgb(*COBALT)
    c.arc(cx, cy, 11, 0, math.tau)
    c.fill()
    label(c, "3,872 features  0 dead  76.8% explained", INK)
    return s


def tinygpt():
    """Causal attention: every token sees the ones before it and no others."""
    s, c = surface(CREAM)
    n = 16
    x0, y0, cell = 300, 130, 32
    for r in range(n):
        for col in range(n):
            x, y = x0 + col * cell, y0 + r * cell
            if col <= r:
                # weight falls away with distance, the way a trained head looks
                w = 0.14 + 0.72 * (1 - (r - col) / max(1, n - 1)) ** 2.2
                c.set_source_rgba(*COBALT, w * 0.9)
                c.rectangle(x, y, cell - 5, cell - 5)
                c.fill()
            else:
                c.set_source_rgba(*INK, 0.07)
                c.rectangle(x + 0.5, y + 0.5, cell - 6, cell - 6)
                c.set_line_width(1)
                c.stroke()
    c.set_source_rgba(*INK, 0.5)
    c.set_line_width(2)
    c.move_to(x0 - 16, y0 - 16)
    c.line_to(x0 + n * cell - 5, y0 + n * cell - 21)
    c.stroke()
    label(c, "a token attends only backwards", CREAM)
    return s


def evalkit():
    """Two runs and the interval between them: a gain, or noise."""
    s, c = surface(INK)
    rng = random.Random(17)
    base_y, lift_y = 470, 300
    for i, (y, colour, alpha) in enumerate(
        ((base_y, CREAM, 0.3), (lift_y, COBALT_LIGHT, 1.0))
    ):
        # the run's samples
        for k in range(104):
            jitter = rng.gauss(0, 30)
            c.set_source_rgba(*colour, alpha * 0.8)
            c.rectangle(222 + k * 7.1, y + jitter, 4, 4)
            c.fill()
        # the mean, and the interval around it
        c.set_source_rgba(*colour, alpha)
        c.set_line_width(4)
        c.move_to(210, y)
        c.line_to(960, y)
        c.stroke()
        c.set_line_width(2)
        for bx in (210, 960):
            c.move_to(bx, y - 44)
            c.line_to(bx, y + 44)
            c.stroke()
    # the gap the harness reports
    c.set_source_rgb(*COBALT)
    c.set_line_width(3)
    c.move_to(1010, base_y)
    c.line_to(1010, lift_y)
    c.stroke()
    for ey, d in ((base_y, -1), (lift_y, 1)):
        c.move_to(1000, ey + 13 * d)
        c.line_to(1010, ey)
        c.line_to(1020, ey + 13 * d)
        c.stroke()
    label(c, "+34.6 pts, outside the interval", INK)
    return s


COVERS = {
    "documind": documind,
    "agentgate": agentgate,
    "recoverflow": recoverflow,
    "cognispace": cognispace,
    "spendlog": spendlog,
    "kvstore": kvstore,
    "nanoscope": nanoscope,
    "tinygpt": tinygpt,
    "evalkit": evalkit,
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, draw in COVERS.items():
        png = OUT / f"{name}.png"
        draw().write_to_png(str(png))
        full = Image.open(png).convert("RGB")
        # Same three widths the markup already asks for in srcset.
        for width in (1200, 800, 480):
            target = OUT / (f"{name}.webp" if width == 1200 else f"{name}-{width}.webp")
            img = full if width == W else full.resize((width, round(H * width / W)), Image.LANCZOS)
            img.save(target, "WEBP", quality=88, method=6)
        png.unlink()
        sizes = " ".join(
            f"{(OUT / (f'{name}.webp' if w == 1200 else f'{name}-{w}.webp')).stat().st_size // 1024}KB"
            for w in (1200, 800, 480)
        )
        print(f"{name}: {sizes}")


if __name__ == "__main__":
    main()
