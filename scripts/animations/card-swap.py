# Builds the card-swap Lottie animation used in Spot Scams lesson 5
# (360x262, 30fps, 16s), drawn to match the approved still drawings.
#
#   python scripts/animations/card-swap.py
#
# Writes content/courses/spot-scams/animations/card-swap.json. Edit this
# script, not the JSON. The five markers at the end must match the five
# captions in the lesson (the content schema checks this at build time).
import json
from pathlib import Path

W, H, FR, END = 360, 262, 30, 480

def hexc(h):
    h = h.lstrip("#")
    return [round(int(h[i:i+2], 16) / 255, 4) for i in (0, 2, 4)]

INK, ATM, YOU, HIM, SKIN, CARD, WARN = map(hexc, ["#1b1612", "#4a4037", "#0369a1", "#9a3412", "#8d5a3b", "#0284c7", "#b45309"])
SCREEN, SCREEN_INK, KEY, CHIP, CARD_EDGE = map(hexc, ["#e0f2fe", "#0c4a6e", "#d9cdbb", "#fcd34d", "#0c4a6e"])
BUBBLE, BUBBLE_EDGE, GROUND = map(hexc, ["#fbf7ef", "#c4b6a1", "#c4b6a1"])

def st(v): return {"a": 0, "k": v}

EASE_I, EASE_O = {"x": [0.4], "y": [1]}, {"x": [0.6], "y": [0]}

def anim(keys):
    """keys: list of (frame, value) or (frame, value, 'hold')"""
    out = []
    for n, key in enumerate(keys):
        t, v = key[0], key[1]
        v = v if isinstance(v, list) else [v]
        k = {"t": t, "s": v}
        if n < len(keys) - 1:
            if len(key) > 2: k["h"] = 1
            else: k["i"], k["o"] = EASE_I, EASE_O
        out.append(k)
    return {"a": 1, "k": out}

def tr():
    return {"ty": "tr", "p": st([0, 0]), "a": st([0, 0]), "s": st([100, 100]), "r": st(0), "o": st(100)}

def fill(c): return {"ty": "fl", "c": st(c + [1]), "o": st(100), "r": 1}

def stroke(c, w, dash=None):
    s = {"ty": "st", "c": st(c + [1]), "o": st(100), "w": st(w), "lc": 2, "lj": 2}
    if dash: s["d"] = [{"n": "d", "nm": "dash", "v": st(dash[0])}, {"n": "g", "nm": "gap", "v": st(dash[1])}]
    return s

def group(*items): return {"ty": "gr", "it": list(items) + [tr()]}

def rect(x, y, w, h, r, c, edge=None):
    items = [{"ty": "rc", "p": st([x + w / 2, y + h / 2]), "s": st([w, h]), "r": st(r)}]
    if edge: items.append(stroke(*edge))
    return group(*items, fill(c))

def circle(cx, cy, r, c, pos=None):
    return group({"ty": "el", "p": pos or st([cx, cy]), "s": st([2 * r, 2 * r])}, fill(c))

def line(points, c, w, dash=None, closed=False, c_fill=None):
    n = len(points)
    path = {"ty": "sh", "ks": st({"i": [[0, 0]] * n, "o": [[0, 0]] * n, "v": points, "c": closed})}
    items = [path, stroke(c, w, dash)] + ([fill(c_fill)] if c_fill else [])
    return group(*items)

layers = []
def layer(name, shapes=None, p=None, o=None, parent=None, text=None):
    ind = len(layers) + 1
    L = {"ddd": 0, "ind": ind, "ty": 5 if text else 4, "nm": name, "sr": 1, "ip": 0, "op": END + 1, "st": 0, "bm": 0,
         "ks": {"o": o or st(100), "r": st(0), "p": p or st([0, 0, 0]), "a": st([0, 0, 0]), "s": st([100, 100, 100])}}
    if text: L["t"] = text
    else: L["shapes"] = shapes
    if parent: L["parent"] = parent
    layers.append(L)
    return ind

def text_data(s, color, size=14, bold=True, justify=2):
    return {"d": {"k": [{"s": {"s": size, "f": "Bold" if bold else "Regular", "t": s, "j": justify, "tr": 0,
                                "lh": size * 1.2, "ls": 0, "fc": color}, "t": 0}]},
            "p": {}, "m": {"g": 1, "a": st([0, 0])}, "a": []}

def label(s, x, y, color=INK, o=None, parent=None, bold=True, justify=2):
    return layer(f"label {s}", p=st([x, y, 0]), o=o, parent=parent, text=text_data(s, color, bold=bold, justify=justify))

def shown(*spans):
    """Opacity that is 100 inside each (start, end) frame span, 0 outside, with 6-frame fades."""
    keys = [(0, 0, "hold")] if spans[0][0] > 0 else [(0, 100, "hold")]
    for a, b in spans:
        if a > 0: keys += [(a, 0), (a + 6, 100, "hold")]
        if b < END: keys += [(b, 100), (b + 6, 0, "hold")]
    keys.append((END, keys[-1][1]))
    return anim(keys)

def est(t, fs=14):
    e = 0
    for ch in t:
        e += 0.32 if ch in "iljI.,:;'!|() " else 0.42 if ch in "rtf" else 0.95 if ch in "MWmw" else 0.72 if "A" <= ch <= "Z" else 0.62
    return e * fs

def bubble(name, x, y, w, tail, o, parent=None, extra=()):
    shapes = list(extra) + [rect(x, y, w, 30, 12, BUBBLE, (BUBBLE_EDGE, 1)),
              line([[tail - 6, y + 29], [tail, y + 42], [tail + 6, y + 29]], BUBBLE_EDGE, 1, closed=True, c_fill=BUBBLE)]
    ind = layer(name, shapes, o=o, parent=parent)
    return ind

def arm_shapes(shoulder, hand_keys, color):
    """Arm from a fixed shoulder to an animated hand. hand_keys: [(frame, [x, y])...] in the person's own coordinates."""
    path_keys = []
    for n, key in enumerate(hand_keys):
        t, (hx, hy) = key[0], key[1]
        k = {"t": t, "s": [{"i": [[0, 0], [0, 0]], "o": [[0, 0], [0, 0]], "v": [shoulder, [hx, hy]], "c": False}]}
        if n < len(hand_keys) - 1: k["i"], k["o"] = EASE_I, EASE_O
        path_keys.append(k)
    arm = group({"ty": "sh", "ks": {"a": 1, "k": path_keys}}, stroke(color, 12))
    hand = circle(0, 0, 8, SKIN, pos=anim([(t, list(v)) for t, v in hand_keys]))
    return [hand, arm]

# ---- timeline (frames) -------------------------------------------------
# 0-90 offer of help | 90-180 PIN watched | 180-270 "stuck" | 270-360 swap | 360-480 he leaves
you_x = anim([(0, [175, 0, 0]), (180, [175, 0, 0]), (196, [165, 0, 0]), (END, [165, 0, 0])])
# Frame 0 matches the lesson's poster picture: he is already there, offering help
him_x = anim([(0, [60, 0, 0]), (95, [60, 0, 0]), (125, [100, 0, 0]), (180, [100, 0, 0]),
              (192, [110, 0, 0]), (415, [110, 0, 0]), (470, [-150, 0, 0]), (END, [-150, 0, 0])])

def card_pos(keys): return anim([(t, [x, y, 0]) for t, (x, y) in keys])
real_card = [(0, (193, 118)), (95, (193, 118)), (110, (264, 92)), (275, (264, 92)), (290, (232, 104)),
             (315, (92, 150)), (415, (92, 150)), (470, (-168, 150)), (END, (-168, 150))]
fake_card = [(0, (264, 92)), (380, (264, 92)), (395, (264, 92)), (420, (177, 29)), (END, (177, 29))]
card_shapes = lambda: [rect(5, 7, 8, 7, 1, CHIP), rect(0, 0, 36, 23, 3, CARD, (CARD_EDGE, 1.5))]

# Layers are listed top first.
# Card labels ride on their cards

# Bubbles (text first so it sits above the bubble shape)
t1 = "Need help? I can show you"; w1 = round(est(t1) + 16)
label(t1, 4 + w1 / 2, 26, o=shown((0, 85)), bold=False)
bubble("bubble help", 4, 6, w1, 60, shown((0, 85)))
t3 = "It's stuck. Let me try"; w3 = round(est(t3) + 16)
label(t3, 5 + w3 / 2, 26, o=shown((192, 262)), bold=False)
bubble("bubble stuck", 5, 6, w3, 110, shown((192, 262)))

# Sight line from his eye to the keypad while you type
layer("sight line", [circle(116, 66, 4, WARN), line([[116, 66], [252, 140]], WARN, 2.5, dash=(6, 5))], o=shown((125, 172)))

# Cards and their labels
real = len(layers) + 3  # index the real card will get (two labels come first)
label("Your", -34, 16, o=shown((305, END)), parent=real)
label("card", -34, 32, o=shown((305, END)), parent=real)
assert layer("real card", card_shapes(), p=card_pos(real_card)) == real
fake = len(layers) + 2
label("Look-alike", -6, 16, o=shown((425, END)), parent=fake, justify=1)
assert layer("look-alike card", card_shapes(), p=card_pos(fake_card), o=shown((284, END))) == fake

# People: arms, bodies, names
him = len(layers) + 4
label("PIN:", -46, 20, parent=him, o=shown((365, END)), justify=0)
layer("bubble pin", [circle(-46 + 36 + i * 14, 15, 5, INK) for i in range(4)]
      + [rect(-54, 0, 112, 30, 12, BUBBLE, (BUBBLE_EDGE, 1)),
         line([[-6, 29], [0, 42], [6, 29]], BUBBLE_EDGE, 1, closed=True, c_fill=BUBBLE)], o=shown((365, END)), parent=him)
layer("his arm", arm_shapes([15, 118], [(0, [30, 130]), (200, [30, 130]), (225, [170, 108]), (275, [172, 103]),
                                       (290, [140, 115]), (315, [0, 161]), (END, [0, 161])], HIM),
      o=shown((200, END)), parent=him)
assert layer("stranger", [
    circle(0, 70, 18, SKIN), rect(-20, 205, 16, 30, 6, INK), rect(4, 205, 16, 30, 6, INK), rect(-25, 92, 50, 120, 22, HIM)],
    p=him_x) == him
label("Stranger", 0, 256, color=HIM, parent=him)

you = len(layers) + 2
layer("your arm", arm_shapes([15, 118], [(0, [30, 130]), (95, [30, 130]), (110, [107, 104]), (118, [83, 140]),
                                        (126, [95, 150]), (134, [83, 140]), (142, [95, 150]), (150, [83, 140]),
                                        (165, [30, 130]), (380, [30, 130]), (395, [117, 103]), (420, [30, 40]),
                                        (END, [30, 40])], YOU),
      o=shown((0, 165), (380, END)), parent=you)
assert layer("you", [
    circle(0, 70, 18, SKIN), rect(-20, 205, 16, 30, 6, INK), rect(4, 205, 16, 30, 6, INK), rect(-25, 92, 50, 120, 22, YOU)],
    p=you_x) == you
label("You", 0, 256, color=YOU, parent=you)

# Cash machine: screen text and PIN dots, then the machine itself
label("Enter PIN", 282, 67, color=SCREEN_INK, o=shown((0, 112), (400, END)), bold=False)
for i in range(4):
    layer(f"pin dot {i+1}", [circle(282 - 27 + i * 18, 62, 5, SCREEN_INK)], o=shown((118 + i * 8, 394)))
layer("cash machine", [rect(252, 104, 60, 7, 2, INK), rect(238, 36, 88, 52, 4, SCREEN)]
      + [rect(246 + c * 24, 128 + r * 22, 18, 16, 3, KEY) for r in range(4) for c in range(3)]
      + [rect(225, 20, 115, 215, 10, ATM)])
layer("ground", [rect(0, 234, 360, 2, 0, GROUND)])

doc = {"v": "5.7.4", "fr": FR, "ip": 0, "op": END, "w": W, "h": H, "nm": "Card swap", "ddd": 0, "assets": [],
       "fonts": {"list": [{"fName": "Bold", "fFamily": "system-ui", "fStyle": "Bold", "fWeight": "700", "ascent": 75, "origin": 0},
                          {"fName": "Regular", "fFamily": "system-ui", "fStyle": "Regular", "fWeight": "400", "ascent": 75, "origin": 0}]},
       "layers": layers,
       # One marker per caption: the page switches captions on these frames
       "markers": [{"tm": a, "cm": f"scene-{n+1}", "dr": b - a} for n, (a, b) in enumerate([(0, 90), (90, 180), (180, 270), (270, 360), (360, END)])]}
out = Path(__file__).resolve().parents[2] / "content/courses/spot-scams/animations/card-swap.json"
out.write_text(json.dumps(doc, separators=(",", ":")), encoding="utf-8")
print(out, len(json.dumps(doc, separators=(",", ":"))), "bytes,", len(layers), "layers")
