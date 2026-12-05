# Draws the still pictures for the Use AI Tools Well animation plan (A to F)
# and writes a preview page plus a JSON file for the label checks.
import json, sys
from pathlib import Path

W, H = 360, 262
INK, PHONE, YOU, HER, SKIN = "#1b1612", "#4a4037", "#0369a1", "#7c3aed", "#8d5a3b"
SCREEN, SCREEN_INK = "#e0f2fe", "#0c4a6e"
PAPER, EDGE, GROUND = "#fbf7ef", "#c4b6a1", "#c4b6a1"
GREEN, GREEN_BG, RED, RED_BG, AMBER, AMBER_BG = "#15803d", "#dcfce7", "#b91c1c", "#fee2e2", "#92400e", "#fef3c7"
BOT_BG, ME_BG = "#f1f5f9", "#ede9fe"
FS = 14

NARROW = set("iljI.,:;'!|() ")
SEMI = set("rtf")
WIDE = set("MWmw")
def est(text, fs=FS):
    e = 0
    for c in text:
        if c in NARROW: e += 0.32
        elif c in SEMI: e += 0.42
        elif c in WIDE: e += 0.95
        elif "A" <= c <= "Z": e += 0.72
        elif ord(c) > 126: e += 1
        else: e += 0.62
    return e * fs

def esc(t): return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def svg(*parts):
    return f"<svg class='w-full h-auto block' viewBox='0 0 {W} {H}' xmlns='http://www.w3.org/2000/svg' role='img'>" + "".join(parts) + "</svg>"

def text(x, y, t, fill=INK, anchor="middle", bold=False, fs=FS):
    b = " font-weight='bold'" if bold else ""
    return f"<text x='{x}' y='{y}' font-size='{fs}' text-anchor='{anchor}' fill='{fill}'{b}>{esc(t)}</text>"

def box(x, y, w, h, fill, stroke=None, rx=10, sw=2):
    s = f" stroke='{stroke}' stroke-width='{sw}'" if stroke else ""
    return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='{rx}' fill='{fill}'{s}/>"

def label(cx, y, t, fill, stroke, ink, bold=False, pad=12, h=28):
    """A rounded box sized to its text, centred on cx; y is the box top."""
    w = round(est(t) + 2 * pad)
    x = round(cx - w / 2)
    return box(x, y, w, h, fill, stroke, rx=8) + text(cx, y + h / 2 + 5, t, ink, bold=bold)

def bubble(x, y, t, me=False, bold=False):
    """A chat bubble with its left edge at x (or right edge for me=True)."""
    w = round(est(t) + 24)
    left = x - w if me else x
    fill, stroke, ink = (ME_BG, "#a78bfa", "#3b0764") if me else (BOT_BG, "#94a3b8", INK)
    return box(left, y, w, 30, fill, stroke, rx=12) + text(left + w / 2, y + 20, t, ink, bold=bold)

def person(cx, colour, name, top=70):
    return (f"<circle cx='{cx}' cy='{top}' r='18' fill='{SKIN}'/>" + box(cx - 25, top + 22, 50, 120, colour, rx=22)
            + box(cx - 20, top + 135, 16, 30, INK, rx=6) + box(cx + 4, top + 135, 16, 30, INK, rx=6)
            + text(cx, 256, name, colour, bold=True))

def ground(): return f"<line x1='0' y1='235' x2='{W}' y2='235' stroke='{GROUND}' stroke-width='2'/>"

def phone(x, y, w, h, header=None):
    out = box(x, y, w, h, PHONE, rx=16) + box(x + 8, y + 10, w - 16, h - 20, PAPER, rx=8)
    if header:
        out += box(x + 8, y + 10, w - 16, 30, SCREEN, rx=8) + text(x + w / 2, y + 30, header, SCREEN_INK, bold=True)
    return out

def bar(x, base, h, word, colour, pct):
    return (box(x, base - h, 60, h, colour, rx=6) + text(x + 30, base + 18, word, INK, bold=True)
            + text(x + 30, base - h - 8, pct, INK))

def cross(cx, cy):
    return f"<path d='M{cx-6} {cy-6} L{cx+6} {cy+6} M{cx+6} {cy-6} L{cx-6} {cy+6}' stroke='{RED}' stroke-width='3' stroke-linecap='round'/>"

def tick(cx, cy):
    return f"<path d='M{cx-7} {cy} L{cx-2} {cy+5} L{cx+7} {cy-6}' stroke='{GREEN}' stroke-width='3' fill='none' stroke-linecap='round'/>"

def wave(x, y, n=9, colour=YOU):
    hs = [8, 16, 24, 12, 28, 18, 10, 22, 14, 20, 8]
    return "".join(box(x + i * 8, y - hs[i % len(hs)] / 2, 4, hs[i % len(hs)], colour, rx=2) for i in range(n))

FRAMES = {}

# A. Guess the next word (Lottie key frames)
FRAMES["A"] = ("Guess the next word", "Lottie, lesson 1", [
    ("It looks at your words.", svg(
        phone(40, 20, 280, 200, "Chatbot"),
        bubble(304, 70, "The capital of Nigeria is ...", me=True),
        box(56, 120, 60, 30, BOT_BG, "#94a3b8", rx=12), "<circle cx='74' cy='135' r='4' fill='#64748b'/><circle cx='86' cy='135' r='4' fill='#64748b'/><circle cx='98' cy='135' r='4' fill='#64748b'/>")),
    ("It scores the words most likely to come next.", svg(
        text(180, 26, "Next word?", INK, bold=True),
        bar(60, 210, 140, "Abuja", GREEN, "92%"), bar(150, 210, 24, "Lagos", "#94a3b8", "6%"), bar(240, 210, 10, "Kano", "#94a3b8", "2%"),
        f"<line x1='40' y1='210' x2='320' y2='210' stroke='{GROUND}' stroke-width='2'/>")),
    ("It picks one, then does the same for the next word.", svg(
        phone(40, 20, 280, 200, "Chatbot"),
        bubble(304, 60, "The capital of Nigeria is ...", me=True),
        bubble(56, 110, "Abuja.", bold=True),
        text(180, 200, "One word at a time", "#64748b"))),
    ("When no word is likely, it still picks one, and sounds just as sure.", svg(
        text(180, 26, "My town's population last year was ...", INK, bold=True),
        bar(60, 210, 30, "51,000", "#94a3b8", "4%"), bar(150, 210, 36, "64,000", AMBER, "5%"), bar(240, 210, 26, "38,000", "#94a3b8", "3%"),
        f"<line x1='40' y1='210' x2='320' y2='210' stroke='{GROUND}' stroke-width='2'/>",
        label(180, 90, "Made up", RED_BG, RED, RED, bold=True))),
])

# B. The chat remembers (Lottie key frames)
FRAMES["B"] = ("The chat remembers", "Lottie, lesson 4", [
    ("A vague request gets a long, formal draft.", svg(
        phone(40, 6, 280, 250, "Chat: my shop"),
        box(304 - round(est("for my customers.") + 24), 52, round(est("for my customers.") + 24), 48, ME_BG, "#a78bfa", rx=12),
        text(304 - round(est("for my customers.") + 24) / 2, 72, "Write a message", "#3b0764"),
        text(304 - round(est("for my customers.") + 24) / 2, 90, "for my customers.", "#3b0764"),
        box(56, 110, 230, 124, BOT_BG, "#94a3b8", rx=12),
        text(171, 134, "Dear Valued Customers,", INK, bold=True),
        *[box(70, 146 + i * 16, 200 - (i % 2) * 40, 8, "#cbd5e1", rx=4) for i in range(5)])),
    ("A clear follow-up changes the draft.", svg(
        phone(40, 6, 280, 250, "Chat: my shop"),
        bubble(304, 52, "Shorter and friendlier, please.", me=True),
        bubble(56, 96, "New Ankara fabrics, Shop 12!", bold=True),
        label(180, 150, "Shorter and friendlier", GREEN_BG, GREEN, GREEN, bold=True))),
    ("A new topic in the same chat picks up old words.", svg(
        phone(40, 6, 280, 250, "Chat: my shop"),
        bubble(304, 52, "Help with fractions homework.", me=True),
        bubble(56, 96, "Half a yard of Ankara plus ..."),
        label(180, 150, "Old topic mixed in", RED_BG, RED, RED, bold=True))),
    ("A new chat starts clean.", svg(
        phone(40, 6, 280, 250, "New chat"),
        bubble(304, 52, "Help with fractions homework.", me=True),
        bubble(56, 96, "1/2 + 1/4 = 3/4", bold=True),
        label(180, 150, "No old words", GREEN_BG, GREEN, GREEN, bold=True))),
])

# C. Cover it first (scene, lesson 5)
def letter(covered=False, framed=False):
    out = box(70, 14, 220, 230, "#ffffff", EDGE, rx=6)
    out += text(180, 40, "COUNCIL NOTICE", INK, bold=True)
    rows = ["Name: Ngozi Okeke", "NIN: 12345 67890", "Phone: 0801 234 5678"]
    for i, r in enumerate(rows):
        out += text(88, 66 + i * 20, r, INK, anchor="start")
    if covered:
        out += box(80, 50, 200, 66, "#e7dcc8", "#a8957a", rx=4) + text(180, 88, "Paper strip", "#6b5a43")
    for i in range(5):
        out += box(88, 134 + i * 18, 184 - (i % 3) * 24, 8, "#cbd5e1", rx=4)
    if framed:
        out += f"<rect x='62' y='120' width='236' height='110' rx='4' fill='none' stroke='{YOU}' stroke-width='3' stroke-dasharray='10 6'/>"
    return out

FRAMES["C"] = ("Cover it first", "Scene, lesson 5", [
    ("Mama Ngozi gets a council letter with her name, NIN and phone number on it.", svg(letter())),
    ("Before the photo, she lays a strip of paper over her details.", svg(letter(covered=True))),
    ("The photo shows the words of the letter, not her details.", svg(letter(covered=True, framed=True))),
    ("The chatbot explains it simply. She confirms with the council office.", svg(
        phone(40, 6, 280, 250, "Chatbot"),
        bubble(304, 52, "What does this letter mean?", me=True),
        bubble(56, 96, "New market fee from March."),
        bubble(56, 136, "Confirm with the council."))),
])

# D. The voice on the phone (scene, lesson 7)
def small_phone(x, y, header, w=190):
    return (box(x, y, w, 200, PHONE, rx=14) + box(x + 8, y + 10, w - 16, 180, PAPER, rx=8)
            + box(x + 8, y + 10, w - 16, 30, SCREEN, rx=8) + text(x + w / 2, y + 30, header, SCREEN_INK, bold=True))

FRAMES["D"] = ("The voice on the phone", "Scene, lesson 7", [
    ("Emeka posts a short voice note online.", svg(
        person(80, YOU, "Emeka"),
        box(150, 70, 190, 60, BOT_BG, "#94a3b8", rx=12), wave(166, 100, 15), ground(),
        text(245, 150, "Posted online", "#64748b"))),
    ("A scammer uses AI to copy the voice from the note.", svg(
        box(70, 50, 220, 130, PHONE, rx=10), box(80, 60, 200, 110, "#1e293b", rx=6),
        wave(110, 100, 18, "#38bdf8"), text(180, 150, "Copying voice ...", "#e2e8f0"),
        box(50, 180, 260, 14, "#6b5a43", rx=4))),
    ("You get a call in Emeka's voice: \"Send 50,000 now!\"", svg(
        person(80, HER, "You"),
        small_phone(160, 25, "Call: Emeka"),
        label(255, 90, "It's me, Emeka!", BOT_BG, "#94a3b8", INK),
        label(255, 130, "Send 50,000 now!", RED_BG, RED, RED, bold=True, pad=8), ground())),
    ("You hang up and call Emeka back on his saved number. He never called.", svg(
        person(80, HER, "You"),
        small_phone(160, 25, "Saved: Emeka"),
        label(255, 90, "I'm fine!", GREEN_BG, GREEN, GREEN, bold=True),
        label(255, 130, "I never called.", BOT_BG, "#94a3b8", INK), ground())),
])

# E. The meal plan that did not fit (scene, lesson 8)
def plan(title, items, good):
    out = box(150, 20, 200, 200, "#ffffff", EDGE, rx=10) + text(250, 46, title, INK, bold=True)
    for i, it in enumerate(items):
        y = 76 + i * 44
        out += text(170, y + 5, it, INK, anchor="start") + (tick(325, y) if good else cross(325, y))
    return out

FRAMES["E"] = ("The meal plan that did not fit", "Scene, lesson 8", [
    ("The first plan is full of foods that are costly or hard to find in her market.", svg(
        person(70, HER, "Mama Ngozi"), plan("Cheap meal plan", ["Salmon", "Quinoa", "Avocado toast"], False), ground())),
    ("She asks again with her city, her budget and market foods.", svg(
        person(70, HER, "Mama Ngozi"),
        bubble(350, 40, "I live in Onitsha.", me=True), bubble(350, 80, "My budget is [amount].", me=True),
        bubble(350, 120, "Use market foods.", me=True), ground())),
    ("The new plan fits her family and her market.", svg(
        person(70, HER, "Mama Ngozi"), plan("Meal plan", ["Beans and plantain", "Garri and soup", "Rice and stew"], True), ground())),
])

# F. Where did this app come from? (scene, lesson 2)
FRAMES["F"] = ("Where did this app come from?", "Scene, lesson 2", [
    ("A forwarded message offers a free AI app as a file.", svg(
        phone(40, 6, 280, 250, "Class group"),
        text(66, 64, "Forwarded", "#64748b", anchor="start"),
        bubble(56, 72, "Free AI for exams! Install:"),
        bubble(56, 112, "AIChatProFree.apk", bold=True))),
    ("The fake app asks for her Google and WhatsApp details.", svg(
        phone(40, 6, 280, 250, "AI Chat Pro Free"),
        text(180, 76, "Log in to continue", INK, bold=True),
        box(70, 92, 220, 32, "#ffffff", "#94a3b8", rx=6), text(82, 113, "Google password", "#64748b", anchor="start"),
        box(70, 134, 220, 32, "#ffffff", "#94a3b8", rx=6), text(82, 155, "WhatsApp code", "#64748b", anchor="start"),
        label(180, 190, "Fake app", RED_BG, RED, RED, bold=True))),
    ("Tolu searches the official app store and checks the maker's name.", svg(
        phone(40, 6, 280, 250, "App store"),
        box(56, 52, 248, 30, "#ffffff", "#94a3b8", rx=15), text(72, 72, "ChatGPT", INK, anchor="start"),
        box(56, 96, 248, 64, "#ffffff", GREEN, rx=10),
        text(72, 122, "ChatGPT", INK, anchor="start", bold=True), text(72, 144, "Maker: OpenAI", GREEN, anchor="start"),
        tick(284, 128))),
])

out_dir = Path(sys.argv[1])
check = {f"{k}{i+1}": s for k, (_, _, fr) in FRAMES.items() for i, (_, s) in enumerate(fr)}
(out_dir / "stills.json").write_text(json.dumps(check))
html = ["<!doctype html><meta charset='utf-8'><title>Use AI Tools Well: animation stills</title>",
        "<style>body{font-family:system-ui,sans-serif;background:#faf6ee;color:#1b1612;margin:0 auto;padding:16px;max-width:1200px}"
        "h1{font-size:22px}h2{font-size:18px;margin:28px 0 4px}p.kind{margin:0 0 10px;color:#6b5a43;font-size:14px}"
        ".row{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}"
        "figure{margin:0;background:#fff;border:2px solid #1b1612;border-radius:12px;padding:8px}"
        "figcaption{font-size:14px;margin-top:6px}b{color:#6b5a43}</style>",
        "<h1>Use AI Tools Well: still pictures for approval</h1>",
        "<p>A and B are the key moments of two Lottie animations (the movement happens between them). C to F are scenes: the learner sees these pictures fade from one to the next, with the captions.</p>"]
for k, (title, kind, fr) in FRAMES.items():
    html.append(f"<h2>{k}. {esc(title)}</h2><p class='kind'>{esc(kind)}</p><div class='row'>")
    for i, (cap, s) in enumerate(fr):
        html.append(f"<figure>{s}<figcaption><b>{k}{i+1}.</b> {esc(cap)}</figcaption></figure>")
    html.append("</div>")
(out_dir / "use-ai-well-stills.html").write_text("".join(html), encoding="utf-8")
print(len(check), "pictures")
