# Builds the "cram or space it out" Lottie animation used in Learning How to
# Learn in the Age of AI, lesson 3 (360x228, 30fps, 16s).
#
#   python scripts/animations/cram-vs-spaced.py            writes the animation
#   python scripts/animations/cram-vs-spaced.py --poster   prints the poster SVG
#
# Writes content/courses/learning-in-the-age-of-ai/animations/cram-vs-spaced.json.
# Edit this script, not the JSON. The four moments must match the four captions
# in the lesson (the content schema checks this at build time). The memory bar
# shows the idea from the spacing research, not measured scores, and the
# drawing says so.
import sys
from pathlib import Path
from lottie_kit import Doc, anim, est, hexc, rect, st

W, H, FR, END = 360, 228, 30, 480
INK, MUTED, PAPER, EDGE = "#1b1612", "#64748b", "#fbf7ef", "#c4b6a1"
AMBER_BG, AMBER_EDGE, AMBER_INK = "#fef3c7", "#d97706", "#92400e"
GREEN_BG, GREEN_EDGE, GREEN_INK = "#dcfce7", "#16a34a", "#166534"

# Four moments of 120 frames each
M1, M2, M3, M4 = (0, 120), (120, 240), (240, 360), (360, END)
CRAM, SPACED = (0, 240), (240, END)

TITLES = ["Cram: 3 hours on day 1", "After cramming, a week later",
          "Spaced: 1 hour on days 1, 3 and 5", "After spacing, a week later"]
DAY_X = [36 + i * 42 for i in range(7)]  # seven 36-wide day boxes, 36 in from each side
DAY_Y, DAY_S = 46, 36
TRACK = (40, 132, 280, 40)  # memory bar outline
FILL_X, FILL_Y, FILL_W, FILL_H = 48, 140, 264, 24  # the bar inside it, 7 in from the outline (the check needs 6 from its stroke)
NOTE = "A picture of the idea, not real scores"
SUBTITLE = "What she remembers"
assert all(est(t) < W - 24 for t in TITLES + [NOTE])

# Bar length in % of FILL_W: (frame, value). Cram fills once and fades;
# spaced fades between sessions and each recall fills it higher.
CRAM_KEYS = [(0, 0), (60, 90, "hold"), (130, 90), (220, 25, "hold"), (END, 25)]
SPACED_KEYS = [(0, 0, "hold"), (244, 0), (264, 45), (282, 30), (300, 65), (318, 52), (338, 85, "hold"),
               (370, 85), (460, 68, "hold"), (END, 68)]
# When each spaced session's day box turns green (sessions start at 244, 282 and 318)
SESSION_DAY = {0: 244, 2: 282, 4: 318}


def day_box(i, bg, edge):
    return rect(DAY_X[i], DAY_Y, DAY_S, DAY_S, 6, hexc(bg), (hexc(edge), 2))


def poster():
    """Frame 0 as SVG: day 1 marked for cramming, the memory bar still empty."""
    t = lambda x, y, s, c, b=True: (f"<text x='{x}' y='{y}' font-size='14' text-anchor='middle' fill='{c}'"
                                     + (" font-weight='bold'" if b else "") + f">{s}</text>")
    days = ""
    for i, x in enumerate(DAY_X):
        bg, edge, ink = (AMBER_BG, AMBER_EDGE, AMBER_INK) if i == 0 else (PAPER, EDGE, INK)
        days += (f"<rect x='{x}' y='{DAY_Y}' width='{DAY_S}' height='{DAY_S}' rx='6' fill='{bg}' stroke='{edge}' stroke-width='2'/>"
                 + t(x + DAY_S / 2, DAY_Y + 23, i + 1, ink))
    x, y, w, h = TRACK
    return ("<svg aria-label='Cramming: three hours of study on day 1 of a week. A bar shows how much she remembers.' "
            f"class='w-full h-auto block' viewBox='0 0 {W} {H}' xmlns='http://www.w3.org/2000/svg' role='img'>"
            + t(W / 2, 28, TITLES[0], INK) + days + t(W / 2, 118, SUBTITLE, MUTED, False)
            + f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='8' fill='{PAPER}' stroke='{EDGE}' stroke-width='2'/>"
            + t(W / 2, 204, NOTE, MUTED, False) + "</svg>")


if "--poster" in sys.argv:
    print(poster())
    sys.exit()

d = Doc("Cram or space it out", W, H, FR, END)
bar = lambda keys: anim([(k[0], [k[1], 100, 100]) + tuple(k[2:]) for k in keys])
left = st([FILL_X, FILL_Y + FILL_H / 2, 0])  # the bar grows from its left end

# Memory bars (top layers first)
d.layer("spaced bar", [rect(FILL_X, FILL_Y, FILL_W, FILL_H, 6, hexc(GREEN_EDGE))], o=d.shown(SPACED), a=left, p=left,
        s=bar(SPACED_KEYS))
d.layer("cram bar", [rect(FILL_X, FILL_Y, FILL_W, FILL_H, 6, hexc(AMBER_EDGE))], o=d.shown(CRAM), a=left, p=left,
        s=bar(CRAM_KEYS))
x, y, w, h = TRACK
d.layer("memory track", [rect(x, y, w, h, 8, hexc(PAPER), (hexc(EDGE), 2))])
d.label(SUBTITLE, W / 2, 118, hexc(MUTED), bold=False)
d.label(NOTE, W / 2, 204, hexc(MUTED), bold=False)

# Titles, one per moment
for title, span in zip(TITLES, [M1, M2, M3, M4]):
    d.label(title, W / 2, 28, hexc(INK), o=d.shown(span))

# Day boxes: day 1 is a study day in both plans; days 3 and 5 only when spaced
for i, x in enumerate(DAY_X):
    cx = x + DAY_S / 2
    if i == 0:
        d.label("1", cx, DAY_Y + 23, hexc(AMBER_INK), o=d.shown(CRAM))
        d.layer("day 1 cram", [day_box(0, AMBER_BG, AMBER_EDGE)], o=d.shown(CRAM))
        d.label("1", cx, DAY_Y + 23, hexc(GREEN_INK), o=d.shown(SPACED))
        d.layer("day 1 spaced", [day_box(0, GREEN_BG, GREEN_EDGE)], o=d.shown(SPACED))
    elif i in SESSION_DAY:
        on = SESSION_DAY[i]
        d.label(str(i + 1), cx, DAY_Y + 23, hexc(GREEN_INK), o=d.shown((on, END)))
        d.layer(f"day {i + 1} spaced", [day_box(i, GREEN_BG, GREEN_EDGE)], o=d.shown((on, END)))
        d.label(str(i + 1), cx, DAY_Y + 23, hexc(INK), o=d.shown((0, on)))
        d.layer(f"day {i + 1}", [day_box(i, PAPER, EDGE)], o=d.shown((0, on)))
    else:
        d.label(str(i + 1), cx, DAY_Y + 23, hexc(INK))
        d.layer(f"day {i + 1}", [day_box(i, PAPER, EDGE)])

d.write(Path(__file__).resolve().parents[2] / "content/courses/learning-in-the-age-of-ai/animations/cram-vs-spaced.json",
        [M1, M2, M3, M4])
