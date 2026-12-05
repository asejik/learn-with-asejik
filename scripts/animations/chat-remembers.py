# Builds "the chat remembers" Lottie animation used in Use AI Tools Well
# lesson 4 (360x262, 30fps, 16s), drawn to match the approved stills (B1 to B4).
#
#   python scripts/animations/chat-remembers.py            writes the animation
#   python scripts/animations/chat-remembers.py --poster   prints the poster SVG
#
# Writes content/courses/use-ai-well/animations/chat-remembers.json. Edit this
# script, not the JSON. The four moments at the end must match the four
# captions in the lesson (the content schema checks this at build time).
import sys
from pathlib import Path
from lottie_kit import Doc, anim, circle, est, hexc, rect, st

W, H, FR, END = 360, 262, 30, 480
INK, PHONE, PAPER, SCREEN, SCREEN_INK = "#1b1612", "#4a4037", "#fbf7ef", "#e0f2fe", "#0c4a6e"
BOT_BG, BOT_EDGE, ME_BG, ME_EDGE, ME_INK = "#f1f5f9", "#94a3b8", "#ede9fe", "#a78bfa", "#3b0764"
GREEN, GREEN_BG, RED, RED_BG, MUTED, LINE = "#15803d", "#dcfce7", "#b91c1c", "#fee2e2", "#64748b", "#cbd5e1"

# Four moments of 120 frames each
M1, M2, M3, M4 = (0, 120), (120, 240), (240, 360), (360, END)
SCREEN_L, SCREEN_R = 48, 312  # inside edges of the phone screen


def bubble_box(x, t, me):
    """Left edge and width of a chat bubble: its left edge at x, or its right edge for me=True."""
    w = round(est(t) + 24)
    left = x - w if me else x
    assert SCREEN_L + 4 <= left and left + w <= SCREEN_R - 4, f"bubble does not fit the phone: {t}"
    return left, w


def pill_box(t):
    w = round(est(t) + 24)
    return round(180 - w / 2), w


def poster():
    """Frame 0 as SVG: the phone, Mama Ngozi's first request and the typing dots."""
    left, w = bubble_box(308, max(REQ_1, key=est), True)
    return ("<svg class='w-full h-auto block' viewBox='0 0 360 262' xmlns='http://www.w3.org/2000/svg' role='img'>"
            f"<rect x='40' y='6' width='280' height='250' rx='16' fill='{PHONE}'/>"
            f"<rect x='48' y='16' width='264' height='230' rx='8' fill='{PAPER}'/>"
            f"<rect x='48' y='16' width='264' height='30' rx='8' fill='{SCREEN}'/>"
            f"<text x='180' y='36' font-size='14' text-anchor='middle' fill='{SCREEN_INK}' font-weight='bold'>Chat: my shop</text>"
            f"<rect x='{left}' y='52' width='{w}' height='48' rx='12' fill='{ME_BG}' stroke='{ME_EDGE}' stroke-width='2'/>"
            + "".join(f"<text x='{left + w / 2}' y='{72 + n * 18}' font-size='14' text-anchor='middle' fill='{ME_INK}'>{t}</text>"
                      for n, t in enumerate(REQ_1))
            + f"<rect x='56' y='110' width='60' height='30' rx='12' fill='{BOT_BG}' stroke='{BOT_EDGE}' stroke-width='2'/>"
            + "".join(f"<circle cx='{74 + i * 12}' cy='125' r='4' fill='{MUTED}'/>" for i in range(3))
            + "</svg>")


REQ_1 = ("Write a message", "for my customers.")  # two lines: one line is wider than the phone
REQ_2 = "Shorter and friendlier, please."
REQ_3 = "Help with fractions homework."
REPLY_2, REPLY_3, REPLY_4 = "New Ankara fabrics, Shop 12!", "Half a yard of Ankara plus ...", "1/2 + 1/4 = 3/4"

if "--poster" in sys.argv:
    print(poster())
    sys.exit()

d = Doc("The chat remembers", W, H, FR, END)


def bubble(t, x, y, me, spans, bold=False):
    left, w = bubble_box(x, t, me)
    o = d.shown(*spans)
    d.label(t, left + w / 2, y + 20, hexc(ME_INK if me else INK), o=o, bold=bold)
    d.layer(f"bubble {t}", [rect(left, y, w, 30, 12, hexc(ME_BG if me else BOT_BG), (hexc(ME_EDGE if me else BOT_EDGE), 2))],
            o=d.shown(*spans))


def pill(t, colour, bg, spans):
    left, w = pill_box(t)
    d.label(t, 180, 169, hexc(colour), o=d.shown(*spans))
    d.layer(f"pill {t}", [rect(left, 150, w, 28, 8, hexc(bg), (hexc(colour), 2))], o=d.shown(*spans))


# Top layers first. Moment 4: a new chat starts clean
pill("No old words", GREEN, GREEN_BG, [(415, END)])
bubble(REPLY_4, 56, 96, False, [(400, END)], bold=True)
# Moment 3: a new topic in the old chat picks up old words
pill("Old topic mixed in", RED, RED_BG, [(290, 360)])
bubble(REPLY_3, 56, 96, False, [(270, 360)])
bubble(REQ_3, 308, 52, True, [(240, 360), (366, END)])
# Moment 2: a clear follow-up changes the draft
pill("Shorter and friendlier", GREEN, GREEN_BG, [(170, 240)])
bubble(REPLY_2, 56, 96, False, [(150, 240)], bold=True)
bubble(REQ_2, 308, 52, True, [M2])



def typing(y, spans):
    """The typing dots while the chatbot is writing: a bubble with its top at y."""
    for i in range(3):
        blink = [(0, 100, "hold")]
        for f in range(10 + i * 6, END - 20, 30):
            blink += [(f, 100), (f + 8, 30), (f + 16, 100, "hold")]
        blink.append((END, 100))
        d.layer(f"dot {i + 1} at {y}", [circle(74 + i * 12, y + 15, 4, hexc(MUTED))], o=d.shown(*spans))
        d.layers[-1]["shapes"][0]["it"][1]["o"] = anim(blink)  # the dot blinks while the chatbot "types"
    d.layer(f"typing bubble at {y}", [rect(56, y, 60, 30, 12, hexc(BOT_BG), (hexc(BOT_EDGE), 2))], o=d.shown(*spans))


typing(92, [(246, 270), (378, 400)])

# Moment 1: the long, formal draft grows down from its top edge, then shrinks away in moment 2
typing(110, [(0, 30)])
d.label("Dear Valued Customers,", 171, 134, hexc(INK), o=d.shown((50, 128)))
draft = [rect(56, 110, 230, 124, 12, hexc(BOT_BG), (hexc(BOT_EDGE), 2))]
draft = [rect(70, 146 + i * 16, 200 - (i % 2) * 40, 8, 4, hexc(LINE)) for i in range(5)] + draft
d.layer("long draft", draft, o=d.shown((30, 140)), a=st([171, 110, 0]), p=st([171, 110, 0]),
        s=anim([(0, [100, 0, 100], "hold"), (30, [100, 0, 100]), (50, [100, 100, 100], "hold"),
                (126, [100, 100, 100]), (146, [100, 20, 100], "hold"), (END, [100, 20, 100])]))
left, w = bubble_box(308, max(REQ_1, key=est), True)
for n, t in enumerate(REQ_1):
    d.label(t, left + w / 2, 72 + n * 18, hexc(ME_INK), o=d.shown(M1), bold=False)
d.layer("first request", [rect(left, 52, w, 48, 12, hexc(ME_BG), (hexc(ME_EDGE), 2))], o=d.shown(M1))

# The phone, with a header that changes when she opens a new chat
d.label("New chat", 180, 36, hexc(SCREEN_INK), o=d.shown(M4))
d.label("Chat: my shop", 180, 36, hexc(SCREEN_INK), o=d.shown((0, 360)))
d.layer("phone", [rect(48, 16, 264, 30, 8, hexc(SCREEN)), rect(48, 16, 264, 230, 8, hexc(PAPER)),
                  rect(40, 6, 280, 250, 16, hexc(PHONE))])

d.write(Path(__file__).resolve().parents[2] / "content/courses/use-ai-well/animations/chat-remembers.json", [M1, M2, M3, M4])
