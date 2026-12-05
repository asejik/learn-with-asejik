# Builds the "guess the next word" Lottie animation used in Use AI Tools Well
# lesson 1 (360x262, 30fps, 16s), drawn to match the approved stills (A1 to A4).
#
#   python scripts/animations/next-word.py            writes the animation
#   python scripts/animations/next-word.py --poster   prints the poster SVG
#
# Writes content/courses/use-ai-well/animations/next-word.json. Edit this
# script, not the JSON. The four moments at the end must match the four
# captions in the lesson (the content schema checks this at build time).
import sys
from pathlib import Path
from lottie_kit import Doc, anim, circle, est, hexc, rect, st

W, H, FR, END = 360, 262, 30, 480
INK, PHONE, PAPER, SCREEN, SCREEN_INK = "#1b1612", "#4a4037", "#fbf7ef", "#e0f2fe", "#0c4a6e"
BOT_BG, BOT_EDGE, ME_BG, ME_EDGE, ME_INK = "#f1f5f9", "#94a3b8", "#ede9fe", "#a78bfa", "#3b0764"
GREEN, GREY, AMBER, RED, RED_BG, MUTED, GROUND = "#15803d", "#94a3b8", "#b45309", "#b91c1c", "#fee2e2", "#64748b", "#c4b6a1"

# Four moments of 120 frames each
M1, M2, M3, M4 = (0, 120), (120, 240), (240, 360), (360, END)

QUESTION = "The capital of Nigeria is ..."
Q_W = round(est(QUESTION) + 24)
Q_X = 304 - Q_W  # right edge 7 units in from the screen, matching the 56 left edge of replies
ANSWER = "Abuja."
A_W = round(est(ANSWER) + 24)
BASE = 210
TOWN = "My town's population last year was ..."
BARS_1 = [(60, 140, "Abuja", "92%", GREEN), (150, 24, "Lagos", "6%", GREY), (240, 10, "Kano", "2%", GREY)]
BARS_2 = [(60, 30, "51,000", "4%", GREY), (150, 36, "64,000", "5%", AMBER), (240, 26, "38,000", "3%", GREY)]
STAMP = "Made up"
STAMP_W = round(est(STAMP) + 24)


def poster():
    """Frame 0 as SVG: the phone with the typed question and the typing dots."""
    t = lambda x, y, s, c, b=True: (f"<text x='{x}' y='{y}' font-size='14' text-anchor='middle' fill='{c}'"
                                     + (" font-weight='bold'" if b else "") + f">{s}</text>")
    return ("<svg class='w-full h-auto block' viewBox='0 0 360 262' xmlns='http://www.w3.org/2000/svg' role='img'>"
            f"<rect x='40' y='20' width='280' height='200' rx='16' fill='{PHONE}'/>"
            f"<rect x='48' y='30' width='264' height='180' rx='8' fill='{PAPER}'/>"
            f"<rect x='48' y='30' width='264' height='30' rx='8' fill='{SCREEN}'/>" + t(180, 50, "Chatbot", SCREEN_INK)
            + f"<rect x='{Q_X}' y='70' width='{Q_W}' height='30' rx='12' fill='{ME_BG}' stroke='{ME_EDGE}' stroke-width='2'/>"
            + t(Q_X + Q_W / 2, 90, QUESTION, ME_INK, False)
            + f"<rect x='56' y='120' width='60' height='30' rx='12' fill='{BOT_BG}' stroke='{BOT_EDGE}' stroke-width='2'/>"
            + "".join(f"<circle cx='{74 + i * 12}' cy='135' r='4' fill='{MUTED}'/>" for i in range(3))
            + "</svg>")


if "--poster" in sys.argv:
    print(poster())
    sys.exit()

d = Doc("Guess the next word", W, H, FR, END)
grow = lambda a, b: anim([(0, [100, 0, 100], "hold"), (a, [100, 0, 100]), (b, [100, 100, 100], "hold"), (END, [100, 100, 100])])

# Moment 4: the made-up answer (top layers first)
d.label(STAMP, 180, 110, hexc(RED), o=d.shown((412, END)))
d.layer("stamp", [rect(180 - STAMP_W / 2, 90, STAMP_W, 28, 8, hexc(RED_BG), (hexc(RED), 2))], o=d.shown((412, END)))
for i, (x, h, word, pct, colour) in enumerate(BARS_2):
    d.label(pct, x + 30, BASE - h - 8, hexc(INK), o=d.shown((398, END)), bold=False)
    d.label(word, x + 30, BASE + 18, hexc(INK), o=d.shown(M4))
    d.layer(f"town bar {word}", [rect(x, BASE - h, 60, h, 6, hexc(colour))], o=d.shown(M4),
            a=st([x + 30, BASE, 0]), p=st([x + 30, BASE, 0]), s=grow(368 + i * 6, 392 + i * 6))
d.label(TOWN, 180, 26, hexc(INK), o=d.shown(M4))

# Moment 2: scoring the next word
for i, (x, h, word, pct, colour) in enumerate(BARS_1):
    d.label(pct, x + 30, BASE - h - 8, hexc(INK), o=d.shown((164, 240)), bold=False)
    d.label(word, x + 30, BASE + 18, hexc(INK), o=d.shown(M2))
    d.layer(f"bar {word}", [rect(x, BASE - h, 60, h, 6, hexc(colour))], o=d.shown(M2),
            a=st([x + 30, BASE, 0]), p=st([x + 30, BASE, 0]), s=grow(128 + i * 8, 158 + i * 8))
d.label("Next word?", 180, 26, hexc(INK), o=d.shown(M2))
d.layer("baseline", [rect(40, BASE - 1, 280, 2, 0, hexc(GROUND))], o=d.shown(M2, M4))

# Moments 1 and 3: the chat on the phone
d.label("One word at a time", 180, 200, hexc(MUTED), o=d.shown((285, 360)), bold=False)
d.label(ANSWER, 56 + A_W / 2, 140, hexc(INK), o=d.shown((262, 360)))
d.layer("answer bubble", [rect(56, 120, A_W, 30, 12, hexc(BOT_BG), (hexc(BOT_EDGE), 2))], o=d.shown((262, 360)))
for i in range(3):
    blink = [(0, 100, "hold")]
    for f in range(10 + i * 6, 110, 30):
        blink += [(f, 100), (f + 8, 30), (f + 16, 100, "hold")]
    blink.append((END, 100))
    d.layer(f"dot {i + 1}", [circle(74 + i * 12, 135, 4, hexc(MUTED))], o=d.shown((0, 120), (240, 256)))
    d.layers[-1]["shapes"][0]["it"][1]["o"] = anim(blink)  # the dot blinks while the chatbot "types"
d.layer("typing bubble", [rect(56, 120, 60, 30, 12, hexc(BOT_BG), (hexc(BOT_EDGE), 2))], o=d.shown((0, 120), (240, 256)))
d.label(QUESTION, Q_X + Q_W / 2, 90, hexc(ME_INK), o=d.shown(M1, M3), bold=False)
d.layer("question bubble", [rect(Q_X, 70, Q_W, 30, 12, hexc(ME_BG), (hexc(ME_EDGE), 2))], o=d.shown(M1, M3))
d.label("Chatbot", 180, 50, hexc(SCREEN_INK), o=d.shown(M1, M3))
d.layer("phone", [rect(48, 30, 264, 30, 8, hexc(SCREEN)), rect(48, 30, 264, 180, 8, hexc(PAPER)),
                  rect(40, 20, 280, 200, 16, hexc(PHONE))], o=d.shown(M1, M3))

d.write(Path(__file__).resolve().parents[2] / "content/courses/use-ai-well/animations/next-word.json", [M1, M2, M3, M4])
