# DESIGN SYSTEM: Warm and Bold, light mode of asejik.com (adopted 2026-12-03)

> **Project**: Learn with Asejik  
> **Standard**: P05 UI Design Direction  
> **Core Archetype**: The parent site asejik.com turned to light mode: paper and ivory backgrounds, near-black ink, one gold accent, Fraunces headlines, DM Sans text. Things to tap have thick ink outlines and a solid offset shadow, like stickers.  
> **Primary Viewport Target**: 375px Android mobile on metered data  
> **Interactive Payload Ceiling**: < 200 KB per lesson (optional tap-to-load runtimes, e.g. a code runner, are extra and cached after first use)  
> **Replaces**: Warm Editorial Studio (terracotta, adopted 2026-11-25). The three directions the owner chose from are in `docs/design/directions.html` (Direction A chosen).

---

## 1. Brand Personality & Philosophy

- **Personality**: Warm, youthful, confident, practical. Bold like a poster, never like a template.
- **Tone**: Plain words, short sentences. No marketing filler, no invented numbers, no testimonials or logos we do not have.
- **Never**: purple or pink neon gradients, any decorative gradient, glassmorphism, sparkle icons, stock photos, emoji as decoration, centred hero cards with vague or boastful copy ("Excellent job! You successfully..."). These read as AI-made.
- **Core Mantra**: *Bold, not busy.* Ink outlines, one gold accent and strong type carry the design; no other effects.

---

## 2. Color System & Accessibility (WCAG 2.2 AA)

Colours live in `tailwind.config.ts`; that file is the source of truth. The existing class names stay (`slate-*`, `brand-*`, `white`), and the config maps them to the palette:

- `white` = card white `#FFFFFF`.
- `slate-*` = the warm neutral scale below (asejik.com's ink and ivory).
- `brand-*` = gold.

### 2.1 Surfaces & Ink (measured contrast against page paper `#FBF8F2`)
| Token | Hex | Use | Contrast on paper |
| :--- | :--- | :--- | :--- |
| `slate-50` | `#FBF8F2` | Page paper | Base |
| `white` | `#FFFFFF` | Cards, drawers, sheets | Lighter than paper |
| `slate-100` | `#F4EFE6` | Ivory: muted fills, inactive chips | Subtle |
| `surface-read` | `#F2EBDD` | Things to read (see 5.1) | Subtle |
| `slate-200` | `#E2D8C6` | Hairline borders and dividers | Structural |
| `slate-300` | `#C9BDA8` | Disabled borders | Structural |
| `slate-400` | `#8A8172` | Icons only, never text | 3.63:1 |
| `slate-500` | `#5E574B` | Muted text, metadata | 6.74:1 |
| `slate-700` | `#3D372E` | Body text | 11.1:1 |
| `slate-900` | `#16140F` | Ink: headings, outlines, offset shadows, dark bands | 17.4:1 |

### 2.2 Accent: Gold (asejik.com's gold)
| Token | Hex | Use | Contrast |
| :--- | :--- | :--- | :--- |
| `brand-50` | `#FDF3E1` | Hover fill on things to tap | ink on it 16+:1 |
| `brand-100` | `#FBE3B8` | Selected answer fill | ink on it 14.7:1 |
| `brand-300` | `#F0B75A` | Gold button hover | |
| `brand-400` | `#E8A33D` | Gold fills: primary buttons, selected chips, progress | ink text on it 8.5:1; 2.0:1 on paper, so always with a 2px ink border |
| `brand-500` | `#9A5F12` | Large display words (the italic headline word) | 4.9:1 on paper |
| `brand-600` | `#7A4A0C` | Gold-brown: links, icons, eyebrow labels, any small "gold" text | 7.0:1 on paper |
| `brand-700` | `#643C09` | Link hover | |

Rule: gold is the only accent. Gold itself is a fill, never text: text on gold is ink (`slate-900`), and text that should look gold is `brand-600` or darker.

### 2.3 Semantic Feedback & Status (Always Paired with Icons)
Unchanged and kept apart from the accent so correct, wrong and info never look like branding. Color is never the only signal. Amber (wrong) sits near gold, so the amber panel always carries its `AlertTriangle` badge and its own orange-brown button; checked at 375px and 1280px on 2026-12-03.

| State | Background | Border / Accent | Icon | Text |
| :--- | :--- | :--- | :--- | :--- |
| **Correct** | `emerald-50` | `emerald-600` | `CheckCircle2` | `emerald-800` |
| **Incorrect** | `amber-50` | `amber-600` | `AlertTriangle` | `amber-800` |
| **Discovery / Info** | `sky-50` | `sky-600` | `Info` | `sky-800` |
| **Danger / Error** | `rose-50` | `rose-600` | `XCircle` | `rose-800` |

---

## 3. Typography Hierarchy & Weight Budget

Weight budget: **two downloaded families, the parent site's**. Headlines use Fraunces Bold 700, upright and italic (two latin files, 41 KB). Body and controls use DM Sans (one variable latin file, 36 KB, covers every weight). Both are preloaded and cached after the first visit, so later pages and lessons download no fonts (measured from the build on 2026-12-03: 78 KB in all). Labels use the system monospace; JetBrains Mono is not worth a download for 12px labels.

- **Display & Headings**: `font-display` (Fraunces 700). One word of a headline may be italic and gold-brown (`brand-500` at display sizes only).
- **Body & Controls**: `font-sans` (DM Sans, `--font-sans`, falls back to system UI). Regular 400, Medium 500, Semibold 600, Bold 700.
- **Labels & Metadata**: `font-mono` (system mono), small, uppercase, wide tracking. Used for eyebrows, lesson counts and times.

### Type Scale
| Level | Mobile (375px) | Desktop (1280px) | Font | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `Display / H1` | `40px` | `64px` | display | `leading-[1.04] tracking-tight` |
| `H2 (Section)` | `30px` | `42px` | display | `leading-tight tracking-tight` |
| `H3 (Card/Title)` | `22px` | `26px` | display | `leading-snug` |
| `Body Standard` | `16px` | `18px` | sans | `leading-relaxed` |
| `Body Compact` | `14px` | `15px` | sans | |
| `Label / Meta` | `12px` | `12px` | mono | `uppercase tracking-[0.12em]` |

Lesson text (reading paragraphs, questions, sentences to complete, statements to judge) is Body Standard: 16px on phones. Reading paragraphs can hold lists ("- " lines, gold-brown bullets) and **bold** labels in ink; see `lib/inlineFormat.ts`.

Minimums: no text below 12px (`text-xs`), and only labels, badges, chips and counters use 12px. Sentences, buttons and answer options are at least 14px (`text-sm`) on phones too: never make the phone size smaller than the desktop size.

---

## 4. Spacing, Ergonomics & Touch Targets

### 4.1 The 44px Thumb-First Rule
Every interactive touch target (buttons, choice options, tag pills, drawer toggles, pagination dots) has a **minimum hit area of $44 \times 44\text{ px}$**.

```css
/* Tailwind touch utility */
.touch-target {
  min-height: 44px;
  min-width: 44px;
}
```

### 4.2 Spacing Scale
- `space-1` = `4px` (micro gaps, icon-to-label)
- `space-2` = `8px` (button internal padding, pill gaps)
- `space-3` = `12px` (card content separation, compact rows)
- `space-4` = `16px` (standard container mobile padding)
- `space-6` = `24px` (major section gaps, desktop padding)
- `space-8` = `32px` (screen top/bottom margins)

### 4.3 Breathing Room (no element touches an edge)
Nothing touches or crosses the edge of the container it sits in: a chat bubble keeps space from the phone screen, a row keeps space from its card, a label keeps space from its shape. In lesson drawings (SVG units) the minimum is 6 between a box and its container and 4 between a label and its shape; the build fails below that. Matching items line up and keep equal space on both sides. The only exception is a full-width header or footer bar lying flush along its container's edge.

---

## 5. Shape, Depth & Elevation

- **Borders**: things to tap have a 2px ink border (`border-2 border-slate-900`). Surfaces to read or look at (stat boxes, info cards, the pilot form card) keep a 1px hairline (`border border-slate-200`) or a 2px ink border with no shadow.
- **Offset shadows** (`tailwind.config.ts`, `boxShadow`): `shadow-pop` (4px solid ink) on primary buttons and the selected answer, `shadow-pop-sm` (2px) on other things to tap. Pressing a button moves it into its shadow: `active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm`. A shadow means "tap me"; never put one on something that is not tappable.
- **Buttons**: primary = `bg-brand-400 text-slate-900 border-2 border-slate-900 shadow-pop`, hover `bg-brand-300`. Secondary = white with the same border and `shadow-pop-sm`. Dark = `bg-slate-900 text-white` (leave the lesson, close a drawer). Disabled = `bg-slate-200 text-slate-500 border-2 border-slate-300`, no shadow.
- **Radii**:
  - `rounded-lg` (`8px`): Small badges, code chips, tag buttons.
  - `rounded-xl` (`12px`): All action buttons, primary, secondary and dark.
  - `rounded-full`: Tag filter pills, small round step arrows.
  - `rounded-xl` (`12px`): Interactive choice tiles and text inputs.
  - `rounded-2xl` (`16px`): Catalog cards, lesson content containers, bottom sheets.
  - `rounded-full`: Stepper indicator dots, avatar badges.
- **Shadows**:
  - Things to tap: `shadow-pop` and `shadow-pop-sm` (above).
  - Floating sheets/drawers: `shadow-xl` (`0 20px 25px -5px rgb(0 0 0 / 0.1)`).

---

### 5.1 Cards by job
Cards that do different jobs never look the same. Three surfaces, used the same way in every widget:

| Job | Look | Examples |
| :--- | :--- | :--- |
| Read or respond to | `bg-surface-read` (faint tint), no border | an incoming message bubble, the sentence to complete, the card to judge, the diagram |
| Tap | `bg-white`, `border-2 border-slate-900`, `shadow-pop-sm`; hover `bg-brand-50`; selected `bg-brand-100` (options) or `bg-brand-400` (chips) | answer options, replies, word choices, diagram step buttons |
| Explain | blue `bg-sky-50 border-sky-200` with an `Info` icon; green or amber for feedback | diagram step explanations, the feedback panel |

A short uppercase label names a group of tap cards when it follows something to read ("Choose a reply", "Select the missing term").

### 5.2 Prompt card
A prompt for the learner to try in a chatbot (reading screens, `prompt` field; components/widgets/PromptCard.tsx). The uppercase label "Prompt to try", then the prompt on a read surface (`bg-surface-read rounded-2xl`, line breaks kept, always selectable), then a secondary "Copy prompt" button (white, `border-2 border-slate-900 shadow-pop-sm rounded-xl`, at least 44px). The result shows below it in a status line, colour always paired with an icon: green `CheckCircle2` "Copied. Paste it into your chatbot.", or amber `AlertTriangle` when the browser blocks copying, which also selects the prompt so the learner can copy it by hand.

### 5.3 Measurement calculator
Measurements in, drafting numbers out (reading screens, `calculator` field; components/widgets/MeasurementCalculator.tsx, sums in lib/measurementCalc.ts). A white box (`border border-slate-200 rounded-2xl`) with the uppercase label "Your numbers". Under it, a two-button unit switch (cm / inches; `border-2 border-slate-900 rounded-xl`, the chosen one ink-filled with `aria-pressed`) and the secondary "Use [sample]'s measurements" button. Each measurement is a labelled text box (`rounded-xl`, 16px text so phones do not zoom, at least 44px) with its sensible range in the label; one column on phones, two from `sm`. A problem shows under its box in `amber-800` with an `AlertTriangle` icon, and the box border turns `amber-600`; an empty box only asks for a number once the learner leaves it. Results sit on a read surface (`bg-surface-read rounded-2xl`), label left and value right in bold, rounded to 0.5 cm or ¼ inch; "Enter the numbers above" until every measurement a result uses is in. A `Lock` line closes the box: "Your numbers stay on this page. They are not saved or sent."

### 5.4 Pattern drawings (fashion courses)
One legend for every drafting drawing (pattern blocks, darts, fittings), so a line always means the same thing. Drawings sit on a white card; every line a learner must read is at least 3:1 on white (WCAG 1.4.11). Colour is never the only signal: the two dashed lines differ in dash pattern and width, and the cross and the fill are always named in a label or caption.

| Line or mark | SVG | Contrast on white | Meaning |
| :--- | :--- | :--- | :--- |
| Ink line | `stroke='#16140F' stroke-width='2.5'` (`slate-900`) | 18.4:1 | Final pattern line, or cutting line |
| Grey short dashes | `stroke='#8A8172' stroke-width='1.5' stroke-dasharray='4 4'` (`slate-400`) | 3.84:1 | Construction line (CB, CF, bust, waist, hip) |
| Blue line | `stroke='#0284c7' stroke-width='2.5'` (`sky-600`) | 4.10:1 | The line added in this step |
| Red long dashes | `stroke='#e11d48' stroke-width='2' stroke-dasharray='10 5'` (`rose-600`) | 4.70:1 | Slash line, or a crease at a fitting |
| Red cross | two crossed strokes, `stroke='#e11d48' stroke-width='3'`, about 12 units across | 4.70:1 | A common mistake, named in the caption |
| Ink dot | `circle r='3' fill='#16140F'` | 18.4:1 | A point (NP, SP, UP), with its label |
| Light amber fill | `fill='#fef3c7'` (`amber-100`) inside the lines that bound it | fill only; its lines carry the contrast | The part that changes (a dart wedge being closed, or ease), always labelled |

Labels are ink (`#16140F`), font-size 16 or more on a drawing about 380 wide: inside a reading card on a 375px phone the drawing is about 317px wide, so 16 shows at about 13px (14 would show at 11.7px, under the 12px floor), at most 4 or 5 per drawing, using the short forms the lesson has already spelled out. Every drawing has `role='img'` and an `aria-label`. A draft with several steps is split over 3 to 5 scene pictures, one new blue line per picture. The build checks text size, edge space and label fit (lib/textSize.test.ts, lib/schema.ts).

---

## 6. Motion Philosophy & Durations

- **Constraint**: Zero ambient or looping animations. One exception: a dashed diagram arrow marked `class='flow'` moves slowly to show which way data travels; use it only where direction is what the diagram teaches. Scrolling must maintain 60fps on low-end Mali/Adreno GPUs.
- **Defined motions** (`tailwind.config.ts`): `animate-fadeIn` (200ms), `animate-slideUp` (feedback panel, 220ms), `animate-slideInRight` (drawers, 220ms), `animate-shake` (wrong match, 240ms). Do not use class names that are not defined there.
- **Diagrams**: each step's shape is wrapped in `<g data-node='node-id'>`. Tapping the step highlights that shape and fades the others (`.diagram-canvas` in `app/globals.css`). The schema rejects a diagram step without a shape.
- **Animations** (`widgetType: "animation"`): a Lottie animation with captions, for a story that unfolds over time (first use: The Card Swap, Spot Scams lesson 5). The opening picture (`poster`, the animation's frame 0) shows first; the player (lottie-web light, 46 KB compressed) downloads only when the learner taps "Play animation (46 KB)" and is then kept for offline use. Arrows jump between the captioned moments (Lottie markers, one per caption). With reduced motion, Play steps through the moments as stills. Each animation is generated by a script in `scripts/animations/`; edit the script, not the JSON.
- **Scenes** (`widgetType: "scene"`), the cheaper option (no player download): 2 to 8 still SVG pictures, each with a caption, that cross-fade (500ms) like a short silent film. Play moves on every 3 seconds; arrows step by hand. The screen finishes (blue Info panel) on the last picture. Use for a scam or process that unfolds over time, instead of video. Scene SVGs follow the diagram rules and the label check; draw no `transform`.
- **Transitions**: Pure CSS hardware-accelerated transforms (`transform: translateY(...)`, `opacity`).
- **Scale**:
  - `duration-150` (`150ms`, `ease-out`): Button taps, radio option selection, checkbox ticks.
  - `duration-250` (`250ms`, `ease-out`): Bottom-sheet slide-up, glossary drawer expansion.
  - `duration-300` (`300ms`, `ease-in-out`): Horizontal progress bar width fill.
- **Accessibility**: All animations and transitions switch off when `prefers-reduced-motion: reduce` is detected (rule at the end of `app/globals.css`). Nothing may depend on an animation finishing.

---

## 7. Signature Moments (The 3 Defining Details)

1. **Segmented Progress Rail**:  
   At the top of the lesson player, a segmented rail of pill dashes represents each screen in the lesson. Done and current dashes fill with gold (`brand-400`) outlined in ink (1px done, 2px current) in a crisp 250ms transition.
2. **Immediate Slide-Up Feedback Bottom Sheet**:  
   Upon submitting an active recall check, an immediate bottom sheet emerges from the bottom on mobile (or right-hand panel on desktop). It pairs a prominent colored icon badge (`CheckCircle2` or `AlertTriangle`) with a crisp verdict and an indented, high-retention "Bonus Fact" or corrective explanation.
3. **Inline Dotted Glossary Drawer**:  
   Technical terms within lesson prose have a subtle dotted underline (`border-b border-dotted border-slate-400`). Tapping the term turns it gold-brown and slides open a compact definition drawer without ever opening a new browser tab.

---

## 8. Compliance, Trust & Data Protection Components

1. **Explicit Consent Checkbox (NDPA 2023 / GAID 2025)**:  
   - Never pre-ticked.
   - Checkbox hit target: minimum $44 \times 44\text{ px}$.
   - Accompanied by a clean direct link: `"I consent to the processing of my email under the [Privacy Notice](/privacy)"`.
2. **Clear Local Data Button**:  
   - Located in the catalog footer and lesson drawer.
   - Clear warning modal before clearing IndexedDB progress.
3. **Click-to-Play Media Gate**:  
   - Any audio/video placeholder renders a crisp poster card with a prominent play icon and exact file size badge (e.g. `▶ Play audio clip (48 KB)`).
   - Zero preload or autoplay under any circumstances.

---

## 9. Tailwind CSS Configuration

The palette, font family and tap-size tokens are defined in `tailwind.config.ts`, which is the source of truth (a copy here would drift). The fonts are loaded in `app/layout.tsx` with `next/font` and exposed as the `--font-display` (Fraunces) and `--font-sans` (DM Sans) variables.

---

## 10. Logo (adopted 2026-11-26, gold since 2026-12-03)

**The mark**: a ladder-shaped A on a charcoal rounded tile. It is a nod to the truss-shaped A of asejik.com (the parent brand) and means learning one step at a time. Ivory legs and upper rung, with the lower rung and the peak dot in gold.

**The wordmark**: "Learn with Asejik" on one line, Fraunces Bold (the headline font). The dots of the j and i in "Asejik" are gold-brown on light and gold on dark. Never let it wrap.

**Code**: `components/brand/Logo.tsx` (`Logo`, `LogoMark`, `Wordmark`). The coloured dots are drawn over the letters' own dots, sized in em from Fraunces Bold, so they follow the font size. If the headline font ever changes, re-measure them (`.logo-dot::after` in `app/globals.css`).

| Token (`app/globals.css`) | Value | Use |
| :--- | :--- | :--- |
| `--logo-charcoal` | `#16140F` | Tile (the parent brand's charcoal) |
| `--logo-ivory` | `#F4EFE6` | Ladder, and wordmark on dark |
| `--logo-accent` | `#E8A33D` | Lower rung and peak dot (brand-400) |
| `--logo-dot` | `#7A4A0C` on light, `#F0B75A` on dark | Dots of the j and i |

**Files** (`public/`): `icon.svg` (tab icon), `favicon.ico`, `icon-192.png` and `icon-512.png` (rounded tile), `icon-maskable-512.png` and `apple-touch-icon.png` (full square, mark kept inside the safe zone so phone masks do not cut it).

**Rules**: keep clear space around the logo of at least the width of the peak dot. Do not stretch, rotate, recolour or add effects. On a dark background use the light wordmark (`tone="dark"`); the tile keeps its own shape. Minimum size: tile 24px.
