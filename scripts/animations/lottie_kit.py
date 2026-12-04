# Small helpers for writing Lottie animations by hand in Python.
# Used by the animation scripts in this folder (card-swap.py keeps its own
# copy of the same helpers; it predates this file).
import json
from pathlib import Path

EASE_I, EASE_O = {"x": [0.4], "y": [1]}, {"x": [0.6], "y": [0]}
FADE = 6  # frames for a fade in or out


def hexc(h):
    h = h.lstrip("#")
    return [round(int(h[i:i + 2], 16) / 255, 4) for i in (0, 2, 4)]


def st(v):
    return {"a": 0, "k": v}


def anim(keys):
    """keys: list of (frame, value) or (frame, value, 'hold')"""
    out = []
    for n, key in enumerate(keys):
        t, v = key[0], key[1]
        v = v if isinstance(v, list) else [v]
        k = {"t": t, "s": v}
        if n < len(keys) - 1:
            if len(key) > 2:
                k["h"] = 1
            else:
                k["i"], k["o"] = EASE_I, EASE_O
        out.append(k)
    return {"a": 1, "k": out}


def tr():
    return {"ty": "tr", "p": st([0, 0]), "a": st([0, 0]), "s": st([100, 100]), "r": st(0), "o": st(100)}


def fill(c):
    return {"ty": "fl", "c": st(c + [1]), "o": st(100), "r": 1}


def stroke(c, w):
    return {"ty": "st", "c": st(c + [1]), "o": st(100), "w": st(w), "lc": 2, "lj": 2}


def group(*items):
    return {"ty": "gr", "it": list(items) + [tr()]}


def rect(x, y, w, h, r, c, edge=None):
    items = [{"ty": "rc", "p": st([x + w / 2, y + h / 2]), "s": st([w, h]), "r": st(r)}]
    if edge:
        items.append(stroke(*edge))
    return group(*items, fill(c))


def circle(cx, cy, r, c):
    return group({"ty": "el", "p": st([cx, cy]), "s": st([2 * r, 2 * r])}, fill(c))


def est(t, fs=14):
    """Text width estimate, the same factors as lib/svgLabelFit.ts"""
    e = 0
    for ch in t:
        e += 0.32 if ch in "iljI.,:;'!|() " else 0.42 if ch in "rtf" else 0.95 if ch in "MWmw" else 0.72 if "A" <= ch <= "Z" else 0.62
    return e * fs


class Doc:
    """One animation: add layers top first, then write()."""

    def __init__(self, name, w, h, fr, end):
        self.name, self.w, self.h, self.fr, self.end = name, w, h, fr, end
        self.layers = []

    def layer(self, name, shapes=None, p=None, o=None, s=None, a=None, text=None):
        L = {"ddd": 0, "ind": len(self.layers) + 1, "ty": 5 if text else 4, "nm": name, "sr": 1,
             "ip": 0, "op": self.end + 1, "st": 0, "bm": 0,
             "ks": {"o": o or st(100), "r": st(0), "p": p or st([0, 0, 0]), "a": a or st([0, 0, 0]),
                    "s": s or st([100, 100, 100])}}
        if text:
            L["t"] = text
        else:
            L["shapes"] = shapes
        self.layers.append(L)

    def label(self, s, x, y, color, o=None, bold=True, size=14):
        text = {"d": {"k": [{"s": {"s": size, "f": "Bold" if bold else "Regular", "t": s, "j": 2, "tr": 0,
                                   "lh": size * 1.2, "ls": 0, "fc": color}, "t": 0}]},
                "p": {}, "m": {"g": 1, "a": st([0, 0])}, "a": []}
        self.layer(f"label {s}", p=st([x, y, 0]), o=o, text=text)

    def shown(self, *spans):
        """Opacity 100 inside each (start, end) frame span, 0 outside, with short fades."""
        keys = [(0, 0, "hold")] if spans[0][0] > 0 else [(0, 100, "hold")]
        for a, b in spans:
            if a > 0:
                keys += [(a, 0), (a + FADE, 100, "hold")]
            if b < self.end:
                keys += [(b, 100), (b + FADE, 0, "hold")]
        keys.append((self.end, keys[-1][1]))
        return anim(keys)

    def write(self, out: Path, moments):
        """moments: one (start, end) frame span per caption, in order"""
        doc = {"v": "5.7.4", "fr": self.fr, "ip": 0, "op": self.end, "w": self.w, "h": self.h, "nm": self.name,
               "ddd": 0, "assets": [],
               "fonts": {"list": [
                   {"fName": "Bold", "fFamily": "system-ui", "fStyle": "Bold", "fWeight": "700", "ascent": 75, "origin": 0},
                   {"fName": "Regular", "fFamily": "system-ui", "fStyle": "Regular", "fWeight": "400", "ascent": 75, "origin": 0}]},
               "layers": self.layers,
               "markers": [{"tm": a, "cm": f"scene-{n + 1}", "dr": b - a} for n, (a, b) in enumerate(moments)]}
        data = json.dumps(doc, separators=(",", ":"))
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(data, encoding="utf-8")
        print(out, len(data), "bytes,", len(self.layers), "layers")
