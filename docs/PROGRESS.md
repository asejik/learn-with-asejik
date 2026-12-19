# PROJECT PROGRESS: Learn with Asejik

Last updated: 2026-11-22 | Status: BUILD COMPLETE. LAUNCH GATE (P14 re-run, 2026-12-04): NO-GO today, close to GO WITH ACCEPTED RISKS for the closed pilot; see docs/audits/2026-12-04_P14_launch_gate.md

---

## 1. Prompt Suite & Governance Checklist

- [x] **P00: Project Triage** (Completed 2026-11-21) — Created [`docs/PROMPT_PLAN.md`](file:///d:/dev/e-learning/docs/PROMPT_PLAN.md) and [`pwa_offline_low_data.md`](file:///d:/dev/e-learning/docs/prompts/project/pwa_offline_low_data.md)
- [x] **P02: Project Blueprint** (Completed 2026-11-21) — Created [`docs/PROJECT_PLAN.md`](file:///d:/dev/e-learning/docs/PROJECT_PLAN.md)
- [x] **P03: Privacy & Data Protection (DESIGN Mode)** (Completed 2026-11-21) — Created [`docs/DATA_INVENTORY.md`](file:///d:/dev/e-learning/docs/DATA_INVENTORY.md), [`docs/privacy/PRIVACY_NOTICE_DRAFT.md`](file:///d:/dev/e-learning/docs/privacy/PRIVACY_NOTICE_DRAFT.md), and [`docs/privacy/COMPLIANCE_CHECKLIST.md`](file:///d:/dev/e-learning/docs/privacy/COMPLIANCE_CHECKLIST.md)
- [x] **P04: Project Setup & Guardrails** (Completed 2026-11-21) — Git repository initialized, `.gitignore`, `.env.example`, `.github/workflows/ci.yml`, `.github/dependabot.yml`, and [`docs/SETUP.md`](file:///d:/dev/e-learning/docs/SETUP.md) created.
- [x] **P05: UI Design Direction** (Completed 2026-11-21) — Direction A (Vibrant Editorial Studio) selected and [`docs/DESIGN.md`](file:///d:/dev/e-learning/docs/DESIGN.md) created with WCAG 2.2 AA tokens, 44px tap targets, and low-data constraints.
- [ ] **P07: Production Readiness Audit (MID)** (Scheduled mid-build)
- [x] **P08: Security Audit (LIGHT scope: sections 1, 3, 5, 11, 12)** (Run 2026-11-24 by an independent session; 0 critical, 0 high, 4 medium, 9 low, register IDs P16-S01 to P16-S13. The report and register are git-ignored because this repo is public; they are on the owner's machine under `docs/audits/`. Fixes still to be approved.)
- [ ] **P03: Privacy & Data Protection (AUDIT Mode)** (Scheduled before pilot release)
- [ ] **P09: Architecture & Quality Review** (Scheduled before pilot release)
- [ ] **P13: Live Operations (LIGHT)** (Scheduled before pilot release)
- [ ] **P14: Launch Gate** (Scheduled before pilot release)
- [x] **P15: Independent Project Review** (Completed 2026-11-21) — Verdict SOUND WITH FIXES; 25 open findings (6 HIGH). The Milestone 6 "FORMAL GO" has no audit outputs behind it (P15-01). Report and findings register are kept locally in `docs/audits/` (git-ignored; not published).

---

## 2. Technical Build Milestones

- [x] **Milestone 1: Foundation & Content Engine** (Completed 2026-11-21)
  - [x] Initialize Next.js 14+ project (TypeScript, Tailwind, Lucide, Zod, idb)
  - [x] Implement course and lesson Zod schemas in `lib/schema.ts`
  - [x] Create content loader in `lib/content.ts` with build-time schema validation
  - [x] Author 6-screen seed tutorial in `content/courses/how-apis-work/`
  - [x] Verify `npx tsx scripts/validate-content.ts` and `npm run build` pass with zero errors

- [x] **Milestone 2: Course Catalog (`/`)** (Completed 2026-11-21)
  - [x] Header & branding ("Learn with Asejik") with Direction A tokens
  - [x] Multi-select topic tag filter bar ($\ge 44 \times 44\text{ px}$ tap targets)
  - [x] Alphabetical vs. Grouped-by-topic toggle
  - [x] Course cards with Mode badge, KB size, duration, and progress bar
  - [x] Catalog footer with Privacy Notice link and "Clear Local Data" button with confirmation modal
  - [x] Safe client-side progress loading & failure-path resilience (try/catch fallback)

- [x] **Milestone 3: Player Shell & Active Recall State Machine** (Completed 2026-11-21)
  - [x] Lesson navigation bar with progress dots & catalog link (`PlayerNavBar.tsx`)
  - [x] Active recall engine (gated Continue button, 3-screen retry queue in `usePlayerMachine.ts`)
  - [x] Dynamic AI Tutor drawer (pre-authored JSON hints in `AITutorDrawer.tsx`)
  - [x] Inline dotted-underline glossary terms and slide-over reference drawer (`GlossaryDrawer.tsx`)
  - [x] Responsive layout reflow (bottom sheet on mobile, right-docked on desktop) in `FeedbackPanel.tsx`
  - [x] Lesson player routing (`/courses/[courseSlug]/[lessonSlug]`) with SSG pre-rendering

- [x] **Milestone 4: Six Core Interactive Widgets** (Completed 2026-11-21)
  - [x] `ReadingWidget` (prose typography, inline SVG illustration, click-to-play Opus media)
  - [x] `ClozeWidget` (interactive blank slot, tapable word tiles, instant check)
  - [x] `ChoiceWidget` (single/multi-select scenario checks with accessible radio/checkbox indicators)
  - [x] `SwipeDeckWidget` (True/False card stack with drag gestures and 44px tap targets)
  - [x] `DiagramExplorerWidget` (interactive SVG node inspection with gated discovery unlocking)
  - [x] `MatchPairsWidget` (two-column concept pairing with randomized column and connection states)
  - [x] Refactored `PlayerShell.tsx` to delegate screen rendering to modular `components/widgets/`

- [x] **Milestone 5: Offline PWA & Value-First Onboarding** (Completed 2026-11-21)
  - [x] IndexedDB persistence helper (`lib/db.ts`) via `idb` with private browsing fallback
  - [x] PWA manifest (`public/manifest.json`), icons, and service worker (`public/sw.js`) offline caching
  - [x] Background PWA registration and subtle offline indicator (`components/pwa/PWARegister.tsx`)
  - [x] Enhanced lesson completion screen with thumbs up/down rating (`components/player/LessonCompletionView.tsx`)
  - [x] Value-First Delayed Signup Modal with explicit un-ticked NDPA consent checkbox and timestamp logging
  - [x] Privacy-sanitized edge route (`app/api/pilot-signup/route.ts`) preventing personal data leakage in server logs
  - [x] Full catalog data clearing mechanism purging IndexedDB alongside localStorage

- [x] **Milestone 6: Verification & Launch Readiness** (Completed 2026-11-21)
  - [x] Production security headers hardened in `next.config.mjs` (CSP, X-Frame-Options, X-Content-Type-Options)
  - [x] Integrated build-time content validation script in `package.json` with empirical malformed trap proof
  - [x] Empirical IndexedDB resilience and in-memory fallback verification (P07 Section 4)
  - [x] Throttled low-data payload verified: 111 kB First Load JS (< 200 KB ceiling, zero eager media)
  - [x] Mobile thumb ergonomics verified: 100% usable on 375px screens with 0 overflow and >= 44x44px tap targets
  - [x] Created branded 404 page (`app/not-found.tsx`) with catalog navigation
  - [x] P08 Security Audit (LIGHT), P03 Privacy Audit (NDPA 2023), and P14 Launch Gate executed: **FORMAL GO** (UNSUPPORTED since 2026-11-24: no reports exist in docs/audits/; being re-run under P15-01)

---

## 3. P15 Review Fixes

- [x] **P15-02: Pilot signup no longer reports success while dropping data** (2026-11-21, branch `fix/pilot-signup-data-loss`)
  - `/api/pilot-signup` fails closed: 503 when `PILOT_SIGNUP_WEBHOOK_URL` is unset, 502 when the roster webhook errors or times out (8 s), 200 only after the roster accepts the record. No personal data or webhook URL in logs.
  - Completion screen shows success only on a 200; otherwise an amber alert with an icon and a "Try Again" button. An unsent signup is remembered on the device and shown again with the retry message.
  - Webhook variable renamed to server-only `PILOT_SIGNUP_WEBHOOK_URL` (`.env.example`, `docs/SETUP.md`); removed the `NEXT_PUBLIC_` copy from `lib/config.ts`.
  - Added Vitest 5.1.0 (`npm test`, also run in CI) with 6 route tests; 4 failed before the fix and all 6 pass after.
  - Browser-checked: no-webhook error and retry state at 1280px; success against a local test webhook at 375px; zero console errors.
- [x] **P15-03: Lessons resume where the learner left off (US-04)** (2026-11-22, branch `fix/resume-lesson-progress`)
  - The player saves its position, screen order (with queued retries) and retry list to IndexedDB after every step, and restores it on open. A short "Restoring your place…" state shows while it loads.
  - Resume rules live in `components/player/lessonProgress.ts`: saved state that no longer matches the lesson (screen added or removed after a redeploy), an out-of-range position, or garbled data starts fresh. A finished lesson starts again from screen 1, keeping its completion and rating.
  - Lesson-state saves in `lib/db.ts` now run one at a time, so a late position save cannot overwrite a completion or rating.
  - 10 new unit tests (16 total). Browser-checked at 375px (wrong answer, continue, reload: resumed on screen 3 of 7 with the retry kept; server stopped and reloaded: still resumed) and 1280px (resume; finished lesson starts fresh), zero console errors.
  - Known limits: a reload in the same instant as tapping Continue can land one screen back; reloading after answering but before Continue asks that screen again. Private-browsing progress is still memory-only (P15-11).
- [x] **P15-04: Privacy notice gaps closed and pilot signup limited to 18+** (2026-11-22, branch `fix/privacy-notice-age-confirmation`)
  - Signup needs a separate, un-ticked "I am 18 or older" box; the server rejects a signup without `ageConfirmed: true` and forwards the confirmation to the roster. No date of birth is collected.
  - Privacy page now covers who can sign up (18+), processors (Google Sheet roster, Cloudflare as the planned host), storage outside Nigeria, retention (pilot + 12 months), withdrawing consent and complaining to the NDPC. The unsupported "Compliant" badge wording was removed.
  - Removed the false `consentVersion` claim from `docs/privacy/COMPLIANCE_CHECKLIST.md`; added the age field to `docs/DATA_INVENTORY.md`; AGENTS.md under-18 line updated with owner approval.
  - 1 new route test (17 total). Browser-checked at 375px and 1280px: button stays disabled with consent only, enables with both boxes; privacy page sections present, no horizontal scroll, zero console errors.
  - The notice wording is not legal advice: review it in the P03 AUDIT (P15-01).
- [x] **P15-06 (part 1): Next.js security advisories** (2026-11-22, branch `fix/next-security-advisories`)
  - Next.js 14.2.35 had no patched 14.x release. Upgraded to Next 15.5.29, React 19.2.9, `eslint-config-next` 15.5.29 and React 19 types (exact versions; owner approved). Route `params` are now awaited in the two course pages.
  - `npm audit`: 7 issues (1 critical, 5 high, 1 moderate) down to 3 (0 critical). All runtime Next.js advisories and the lint-tool `glob`/`minimatch` issues are gone.
  - Still open: `postcss` bundled inside Next (build-time only, processes our own CSS; clears with Next 16) and `zod` 3 (memory exhaustion on large collections; upgrade to zod 4 as its own task).
  - Lesson first-load JS 111 KB to 122 KB (React 19), still under the 200 KB budget. `next lint` now prints a deprecation notice; moving to the ESLint CLI belongs with the Next 16 upgrade.
  - Browser-checked on the production build: catalog filter, lesson, glossary drawer, wrong answer with retry, resume on reload and offline (service worker active) at 375px; completion form and privacy page at 1280px; security headers unchanged; zero console errors.
- [x] **P15-06 (part 2): zod 3 to 4** (2026-11-22, branch `fix/zod-4-upgrade`)
  - `zod` 4.6.7 (exact; owner approved) fixes the memory-exhaustion advisory. Code changes limited to the zod 4 API: `errorMap` to `error` on the two signup literals, `error.errors` to `error.issues` in the signup route and `lib/content.ts`.
  - New `lib/schema.test.ts` (8 tests, written and passing on zod 3 first) proves the content rules did not loosen: 140-character summary limit, duplicate tag variants, duplicate screen IDs, missing fields and empty lessons are still rejected; tag normalising and defaults still apply. 2 more route tests pin the signup's own error messages. 27 tests total.
  - `npm audit` now lists only `postcss` bundled inside Next (build-time only; clears with Next 16). Page sizes unchanged, so zod is not in the learner's download.
  - Default zod messages are worded differently in v4 (e.g. "Invalid input: expected string, received undefined"); the app's own messages are unchanged.
- [x] **P15-06 (part 3): Next.js 15 to 16** (2026-11-22, branch `chore/next-16-upgrade`)
  - `next` 16.4.6, `eslint` 9.39.5 and `eslint-config-next` 16.4.6 (exact; owner approved). Next 16 bundles a fixed `postcss`, so `npm audit` reports 0 vulnerabilities. P15-06 is closed.
  - Lint moved from `next lint` (removed in Next 16) to the ESLint CLI with a flat config (`eslint.config.mjs`); `.eslintrc.json` removed. Next set `tsconfig.json` to `"jsx": "react-jsx"`, so 12 unused `import React` lines were removed.
  - Two fixes for new React lint rules: the lesson page loads its data inside try/catch and renders outside it; the offline banner reads `navigator.onLine` with `useSyncExternalStore` (correct on first render) and clears its "Back Online" timer on unmount.
  - Cost: Turbopack builds bigger bundles. Lesson first load 133 KB to 166 KB gzipped, catalog 125 KB to 158 KB; still under the 200 KB budget, and repeat visits come from the offline cache.
  - Browser-checked on the production build at 375px and 1280px: catalog, privacy page, lesson, resume on reload, offline reload with the server stopped, offline and back-online banners, missing lesson returns 404. Only console error is the known `/courses/how-apis-work` 404 (P15-18).
- [x] **P15-18: course address returned 404** (2026-11-22, branch `fix/course-page-redirect`)
  - `/courses/<slug>` called `redirect()` inside a try/catch; `redirect()` works by throwing, so the catch turned every redirect into a 404. The course now loads inside the try/catch and the redirect to the first lesson runs outside it. Unknown courses still return 404.
  - New `app/courses/[courseSlug]/page.test.ts` (2 tests; the redirect test failed on the old code). 29 tests total.
  - Browser-checked on the production build at 375px and 1280px: `/courses/how-apis-work` lands on the lesson (real HTTP redirect, saved place kept), unknown course returns 404, zero console errors. Offline, the bare course address shows the catalog because redirects are not cached (P15-19); the lesson itself still opens offline.
- [x] **P15-19: offline cache** (2026-11-22, branch `fix/sw-cache-versioning`)
  - Found while planning: a lesson opened from the catalog (in-app navigation) was never saved, so going offline and reloading showed the catalog instead of the lesson. Earlier offline checks opened lessons by typing the address, so they missed this. The core "load once, complete offline" promise was broken for the normal journey.
  - `public/sw.js` rewritten: separate `lwa-pages-v2` (50 pages) and `lwa-static-v2` (150 files) caches, oldest or least recently used dropped first, but never a build file that a saved page uses (recorded per page in `lwa-meta-v2`, so a saved lesson always stays interactive offline; this can take the file cache past 150); in-app data (`?_rsc=`) responses no longer cached; build files served from cache without re-downloading (marked as used at most once per worker run, to limit disk writes); 4-second fallback to the saved page on slow networks; every cache write awaited and errors logged.
  - `PWARegister` asks the worker to save each page the learner opens, plus the build files the first visit loaded before the worker took control (about 7 KB extra per in-app page change, only for pages the learner opens).
  - New static `/offline` page, shown for pages not saved yet instead of the catalog under the wrong address. Old `v1` caches are moved across on update, so saved lessons survive.
  - New `lib/sw.test.ts` (23 tests) runs `public/sw.js` against an in-memory cache; 19 of them fail on the old worker. 52 tests total. Independent review APPROVE WITH NITS; all nits fixed (files in use kept, fewer disk writes, no double download during a full page load, trim after the v1 move, extra tests).
  - Browser-checked on the production build: true first visit (fresh origin) at 375px, tap the course card, move one screen, stop the server, reload: the lesson opens at the saved screen and answering still works. Never-opened `/privacy` shows the offline page; its Back to Catalog button opens the saved catalog. Upgrade from the `v1` worker moved build files and dropped stale data entries; update from an earlier v2 build kept the saved lesson. 1280px online: privacy saved after an in-app tap, zero console errors. Lesson payload unchanged (166 KB).
  - Limits: a page saved in an older deploy keeps that deploy's HTML and files until it is next opened online; the `PWARegister` message is browser-checked, not unit-tested; hosting must serve `sw.js` without long HTTP caching (P15-05).
- [x] **P15-20: doubled page title** (2026-11-22, branch `fix/duplicate-page-title`)
  - The lesson page added " | Learn with Asejik" to its title and the root layout's title template added it again. The lesson page now gives only the lesson title.
  - New `app/courses/[courseSlug]/[lessonSlug]/page.test.ts` (2 tests, both failed on the old code). 54 tests total. Built titles checked for the lesson, catalog, privacy and offline pages: the site name appears once on each.
  - Browser-checked: lesson title correct on a direct load (375px) and after an in-app tap from the catalog (1280px); zero console errors.
- [x] **Refactor before P15-21: shared drawer shell and privacy notice content** (2026-11-22, branch `refactor/shared-drawer-privacy-content`; no behaviour change, owner approved)
  - New `components/player/SlideOverDrawer.tsx` (backdrop, dialog role, Escape, header with 44px close button, scrolling body, footer button); `GlossaryDrawer` and `AITutorDrawer` now use it instead of each carrying a copy.
  - New `components/privacy/PrivacyNoticeContent.tsx` holds the privacy notice text; `/privacy` renders it, so the wording can be reused without a second copy.
  - Proof of no change: built `/privacy` main markup identical before and after; page sizes unchanged (lesson 166 KB, catalog 158 KB); 54 tests pass. Browser: glossary drawer at 375px (open, 44px close button, Escape) and AI Tutor drawer at 1280px (close button, footer button), zero console errors.
- [x] **P15-21: consent link opened a new tab** (2026-11-22, branch `fix/consent-link-drawer`)
  - The sign-up form's "Nigeria Data Protection Act (NDPA 2023)" link opened `/privacy` in a new tab, against the rule that reference links open in a drawer. The consent sentence is now plain label text (wording unchanged), and a separate 44px "Read the privacy notice" button below it opens a new `PrivacyDrawer` (built on `SlideOverDrawer`) showing the full notice from `PrivacyNoticeContent`. The button sits outside the label so tapping the consent text only ticks the box (an inline version inside the text was tried first and its tap area stole taps meant for the label).
  - The lesson page renders the notice on the server and passes it down (`PlayerShell` -> `LessonCompletionView`), so the text adds no JavaScript and is saved with the lesson for offline use. Lesson first load 166 KB to 169 KB gzipped (HTML only; JS unchanged).
  - New `lib/noNewTabs.test.ts` fails if any file in `app/`, `components/` or `lib/` uses a `_blank` target or `window`/`globalThis`/`self.open(` (it failed on the old completion view). 56 tests total. Independent review APPROVE WITH NITS; nits fixed (no button inside the label, brand colours for the drawer icon, wider guard).
  - Browser-checked on the production build: 375px drawer opens with the full notice, no new tab or address change, tapping the consent text ticks the box and tapping the 133x44px button opens the drawer without changing the tick, typed name, email and age tick kept after closing; 1280px drawer beside the form, Escape closes; offline (server stopped) the drawer still shows the full notice. Zero console errors online. Drawer focus is not trapped or restored (true of all drawers; follow-up).
- [x] **P15-05 (code): hosting on Cloudflare Workers with a static export** (2026-11-22, branch `chore/cloudflare-workers-hosting`; deploy pending)
  - Decision recorded as PROJECT_PLAN Decision 5: static export served as Cloudflare Workers static assets; a small Worker (`worker/index.ts`) handles only `/api/pilot-signup` (`run_worker_first: ["/api/*"]`). Vercel, the OpenNext adapter, Cloudflare Pages and vinext were considered and rejected (reasons in the Decisions Log).
  - Signup logic moved to `lib/pilotSignup.ts` (standard web APIs only), shared by the Worker and a 5-line `next dev` route. Security headers moved unchanged to `public/_headers` (plus `no-cache` for `sw.js`, `immutable` for `/_next/static/*`); `out/_redirects` is generated from the course files.
  - `scripts/finish-export.ts` runs after `next build`: writes `_redirects`, fails the build if a required file is missing or `out/api` appears (the export silently drops API routes), and copies Next 16's nested segment prefetch files to the dotted names the browser requests (otherwise a 404 on in-app navigation).
  - New dev dependency `wrangler` 4.158.0 (owner approved). `@cloudflare/workers-types` was approved but not kept: the Worker only uses standard web types and Cloudflare now recommends generated types, so it would have been unused. `npm run start` now runs `wrangler dev`.
  - Tests: 9 signup tests moved to the shared handler (unchanged assertions), 1 dev-route test, 6 Worker tests, 4 hosting tests. 67 tests total. Lesson first load unchanged at 169 KB gzipped. Independent review APPROVE WITH NITS; fixed: API responses get `nosniff` and `no-store` (`_headers` only covers static files), the export check fails if a dotted segment file already exists with different content, `.wrangler/` excluded from the type check; trailing-slash course address checked (two redirects to the lesson). Workers Logs left off for the owner to decide (SETUP step 8).
  - Checked on the local Worker (`wrangler dev`, fake local webhook, never the real roster): all 5 security headers present, `sw.js` no-cache, build files immutable, real 307 for `/courses/how-apis-work`, 404 page for unknown paths, `_headers`/`_redirects` not served; signup 200 / 400 / 405 / 404 / 502 (roster failed, no personal data in the log) / 503 (no secret). Browser at 375px and 1280px: catalog, lesson, privacy, in-app navigation both ways in one document, zero console errors online; offline reload of the lesson works.
  - Not done yet (owner): Cloudflare import, secret, first deploy, real test signup, custom domain (steps in SETUP.md section 3). P15-05 stays open until the first deploy passes the preview checks.
- [x] **P15-02 follow-up: roster must confirm in JSON** (2026-11-22, branch `fix/roster-json-confirmation`)
  - Google Apps Script answers HTTP 200 even when it fails, so a failed roster write could still tell the learner they joined. `lib/pilotSignup.ts` now reports success only when the roster replies JSON `{"ok": true}`; any other reply (`ok: false`, plain text, an HTML sign-in page, malformed JSON) returns the existing "couldn't save" 502. Nothing personal is logged.
  - 3 new tests (reported failure; four kinds of unconfirmed reply; reply body timing out, with the reason logged), success mocks now use the real reply shape. 70 tests total. Independent review APPROVE WITH NITS; fixed: SETUP explains updating the script under the same URL and archiving a leaked deployment, removing duplicate rows, length caps in the script, and a wider formula guard.
  - SETUP.md section 4 documents the roster sheet and the Apps Script that returns this confirmation (with formula-injection protection), plus the owner's setup and retention steps.
- [x] **P15-05 closed: first deploy checked** (2026-11-22)
  - Owner deployed to `learn-with-asejik.sogoayenigba.workers.dev` and set up the roster secret. Read-only checks on the live site: all 5 security headers, `sw.js` no-cache, build files immutable, real 307 for `/courses/how-apis-work`, 404 page, `_headers`/`_redirects` not served, API GET returns 405 with `nosniff` and `no-store`, segment prefetch file 200; browser at 375px and 1280px: catalog, lesson, privacy, service worker active with the v2 caches. One console error came from injected `<anonymous>` code (browser tooling), not the site; the same build had zero errors locally.
  - Still to do (owner): one real test signup (finish the lesson, then the sign-up form on the completion screen) and the custom domain. SETUP.md step 6 corrected: Workers custom domains need `asejik.com` DNS on Cloudflare (move nameservers from WhoGoHost, keeping the Vercel and ImprovMX records).
- [x] **Retry loop blocked lesson completion** (2026-11-22, branch `fix/retry-loop`; found by the owner on the live site, register OWN-01)
  - A wrong answer on the last screen queued the retry as the very next screen while the panel said "Retry in 3 screens"; the retry reused the previous widget, so the old wrong answer stayed selected; and every wrong answer queued another retry, so a learner could loop forever and never reach the completion screen (and the pilot sign-up form).
  - New `planRetry` in `components/player/lessonProgress.ts`: a wrong answer comes back once, three screens later or at the end if fewer remain; a question already retried is not queued again, so every lesson ends within twice its length. The panel shows the real distance ("Retry next" / "Retry after N screens"). Widgets are keyed by sequence position, so a retry always starts fresh.
  - 7 new unit tests (gap, end-of-lesson placement, one retry only, old saves never grow, a fully wrong run still ends, retry label wording, retry detection). 77 tests total. Independent review APPROVE WITH NITS; fixed: the "Active Recall Retry" badge now shows only on the retry itself, not on the first attempt.
  - Browser-checked on the local Worker: the owner's exact case (retry on the last screen answered wrong again) now completes and shows the sign-up form (375px); a first wrong answer on the last screen shows "Retry next", the retry starts with nothing selected, and the lesson completes (1280px). Zero console errors.
- [x] **P15-10 (part): honest feedback messages** (2026-11-22, branch `fix/honest-feedback`; owner screenshots 1 and 4)
  - The lesson's explanations began with "Correct!" / "Exactly!", and the same text is shown after a wrong answer, so learners saw "Not quite right" followed by "Correct!". Verdict words removed from the content; a new build-time rule (`AnswerExplanationSchema` in `lib/schema.ts`) rejects cloze, choice and match-pairs explanations that open with a verdict (swipe cards keep "True!/False!", which describe the statement, not the learner).
  - The diagram explorer reported exploring as a correct answer ("Spot on! Correct answer."). It now reports an Info outcome (`onExplored` -> `showInfo`): the blue Info panel "All parts explored", as the project rules require. Its message moved from hard-coded widget text into the lesson file (`completionMessage`, `completionBonusFact`, required by the schema).
  - The Bonus Insight box is green only for correct answers; otherwise neutral.
  - 3 new schema tests (verdict openings rejected, words inside a sentence allowed, diagram message required). 80 tests total. Browser-checked: wrong cloze answer at 375px shows no "Correct!" and a neutral bonus box; finishing the diagram at 1280px shows the blue Info panel.
  - Still open in P15-10: the right-hand feedback panel on desktop.
- [x] **Diagram labels fit, checked at build** (2026-11-22, branch `fix/diagram-label-fit`; owner screenshot 3, register OWN-03)
  - "3. Response" rendered 71.9 units wide inside a 70-unit circle, so it touched the border; "1. Request" was also too tight. New `lib/svgLabelFit.ts`: for every `<text>` in a lesson SVG it estimates the width from Inter's character widths (calibrated against real browser measurements, always slightly wider than reality) and checks it fits inside its circle or rectangle with 4 units of padding. Nested markup it cannot measure fails closed. Wired into the content schema (`LessonSvgSchema` for `diagramSvg` and `svgIllustration`), so `npm run build` and CI reject any diagram whose label would touch its shape.
  - The request-response diagram is redrawn: tighter 380-wide layout, larger circles, two-line labels (number, then name). Rendered labels now clear the border by at least 8 units, and render at 12.5px on a 375px phone (previously about 7.6px) and 17.7px on desktop.
  - 10 new tests (calibration against measured widths, the original overflow, rectangles, free labels, a label running into a shape from outside, unsupported attributes failing closed, unknown characters, nested markup, schema-level rejection). 90 tests total. Independent review APPROVE WITH NITS; fixed: SVGs using transforms, dx/dy, baseline or inline text styles, letter spacing or ellipses now fail the check instead of passing silently; the holder shape is found from the label's centre; non-Latin characters count as full width. Known limit: only circles and rectangles are checked (rounded corners treated as square). Browser-checked at 375px and 1280px: labels measured inside their circles with the gaps above, no horizontal scroll, zero console errors in a fresh tab.
  - Seen during checks (not fixed here, register OWN-02): one page load stayed on "Restoring your place…" because one script request never finished in the hidden browser pane; a reload loaded normally. The page has no fallback if a script never arrives.
- [x] **Stacked card deck** (2026-11-22, branch `feat/stacked-card-deck`; owner screenshot 2)
  - The deck had a background "depth layer" at `-z-10`, so it rendered behind its parent and never showed, and it used `scale-98`, which is not in the Tailwind config. The swipe deck now shows up to two remaining cards peeking out below the active one (offset, slightly smaller, gently tilted, slate borders), so it reads as a pile; the pile shrinks as cards are answered. CSS only, design tokens only, no new download; the movement is switched off for learners who ask for reduced motion (`motion-reduce:`).
  - Browser-checked at 375px (two cards visible behind the first) and 1280px (pile goes 2 -> 1 -> 0 while answering; deck completes with the right feedback); no horizontal scroll, zero console errors. Small UI-only change, so no separate review.
  - Noted, not changed: `active:scale-98` on the deck buttons is also not a real class; DESIGN.md says all animations collapse under reduced motion, but `globals.css` has no such rule.
- [x] **OWN-02: "Restoring your place…" could hang** (2026-11-23, branch `fix/restoring-timeout`)
  - Two causes. (1) Saved progress is read from IndexedDB with no time limit; if the database never answers (e.g. another tab holds it open during a delete) the lesson never started. `readWithTimeout` (`lessonProgress.ts`): after 3 seconds the lesson starts from screen 1 and logs a warning. That visit does not save its position, so slow storage cannot overwrite the learner's real progress; finishing the lesson still saves. (2) The "Restoring" text is server-rendered, so if the page's scripts never arrive (slow mobile data) it stayed forever. It now shows "Taking longer than usual. Check your connection, then reload" with a 44px Reload link after 8 seconds, in pure CSS (`.reveal-late` in `globals.css`) so it needs no script; on normal loads the screen is gone in milliseconds and the hint is never in the page.
  - 3 new unit tests (fast read, never-finishing read, read error). 93 tests total.
  - Browser-checked on the local Worker: a hung database (one tab open, a second queued a delete, a third loaded the lesson) now starts the lesson at about 3 s with the warning, and the fresh lesson is usable (moved to screen 2); with every script stripped from the page, the hint stayed hidden at first and then showed with a 44 x 87 px Reload link (the hidden browser pane runs animations slowly, so I waited on the animation itself); normal loads at 375px and 1280px show no hint, no horizontal scroll and no console errors. Small change, so no separate review.
- [x] **Owner's real test signup** (2026-11-23): the owner finished a lesson on learn.asejik.com and signed up; it worked, which confirms the Apps Script's `{"ok": true}` reply through Google's redirect (the one claim left UNVERIFIED in the P15-02 follow-up).
- [x] **OWN-04: PR preview builds failed in 0 s** (2026-11-24, branch `fix/own-04-previews-block`)
  - Build log from the owner: the site builds fine, then Cloudflare's non-production deploy command `npx wrangler preview` stops with "Your Wrangler configuration is missing a `previews` block". Added `"previews": {}` to `wrangler.jsonc` (assets and settings stay at the top level). Production deploys (`wrangler deploy`) ignore the block.
  - VERIFIED: `wrangler deploy --dry-run` still reads the config and the 84 asset files. UNVERIFIED: that the next PR's preview build passes; it only runs on Cloudflare. This PR's own check is the test.
- [x] **P15-10 closed: right-hand feedback panel on desktop** (2026-11-24, branch `fix/desktop-feedback-panel`)
  - From 1024px up, `FeedbackPanel` is fixed to the right edge (24rem wide, full height, left border, content centred) and `PlayerShell` adds `lg:pr-96` while an answer shows, so the lesson stays visible and the nav bar is not covered. Below 1024px the bottom panel is unchanged. CSS classes only: no new colours, dependency or download.
  - Browser-checked on the local Worker: 1280px wrong answer (amber panel at x=896, 384 px wide) and correct answer (green); Continue removes the panel and the padding; no horizontal scroll; 375px panel still static at the bottom, full width; zero console errors. Type check, lint, build and 93 tests pass. The blue Info state uses the same panel code but was not opened separately (UNVERIFIED).
  - Noted, not changed: `animate-in` / `slide-in-from-*` classes are not defined (no animation plugin installed), so the panel has never animated in; the mobile panel is a bottom strip in the page flow, not a floating sheet.
- [x] **P15-07: browser tests and automated accessibility scan** (2026-11-24, branch `test/e2e-and-a11y`)
  - The register entry was out of date: 93 unit tests already ran in CI. The gap was nothing driving the lesson in a browser. Added two dev dependencies (owner approved): `@playwright/test` and `@axe-core/playwright`. `playwright.config.ts` serves the built `out/` with `wrangler dev` (no signup secret, so never the real roster) and runs Chromium at 375px (phone) and 1280px (desktop). `npm run test:e2e`; CI installs Chromium, runs it after the build, and uploads the report on failure.
  - `e2e/lesson.spec.ts`: full lesson to the sign-up form; Continue hidden until answered and amber "Not quite right" feedback; wrong answer returns once three screens later and the lesson still finishes; reload resumes the same screen; panel at the right edge on desktop and at the bottom on phone; on every screen no sideways scroll, tap targets at least 44px, zero console errors. `e2e/a11y.spec.ts`: axe (WCAG 2 A/AA) on catalog, course and privacy pages, every lesson screen, its feedback panel, the amber panel and the completion screen; serious or critical problems fail.
  - The scan found real problems, fixed here: progress bars had no accessible name (lesson nav, course card); the catalog view buttons' accessible names did not contain their visible text; low-contrast grey text (`text-slate-400`) on the lesson counter, swipe deck, match-pairs headings, completion label and the diagram's "tap remaining steps" note, plus the empty cloze blank. All raised to `slate-600`/`slate-700`.
  - Not fixed, registered: P15-26 inline glossary words are 26px tall; P15-27 catalog view toggle buttons are 36px. Offline and service-worker journeys are still checked by hand, not in these tests (UNVERIFIED by automation). The scan covers WCAG rules axe can detect; it does not replace a manual screen-reader check.
- [x] **P15-26 and P15-27: 44px tap targets** (2026-11-24, branch `fix/small-tap-targets`; owner chose "fix both")
  - Catalog view buttons (Default, A to Z, Grouped): `min-h-[36px]` replaced by the `min-h-tap min-w-tap` tokens, so they are at least 44 x 44px (the icon-only phone version was also narrower than 44px). The course title link on each card was 21px tall: padded to 45px with a matching negative margin, so the card layout does not move.
  - Glossary words stay inline in the text (padding them would stretch line spacing). Each gets an invisible hit area extending 12px around it, making a 44px or larger touch zone; the visible look is unchanged. Neighbouring words' zones can overlap slightly; the nearest centre wins.
  - New tests: catalog buttons and links at least 44px; for every glossary word, a tap 21px left, right, above and below its centre lands on that word. Lesson-screen tap-target test now covers everything except the glossary words, which have the dedicated test. 22 browser tests and 93 unit tests pass locally; type check and lint pass. Not looked at by eye in the browser (UNVERIFIED visually); sizes and hit areas are asserted at 375px and 1280px.
- [x] **P15-09: multi-lesson courses** (2026-11-24, branch `fix/multi-lesson-courses`)
  - Three faults, all hidden while there is only one lesson. (1) Finishing any lesson saved the course as 100% (`saveCourseProgress(..., 100)`), so a 5-lesson course read "Completed" after lesson 1; the localStorage fallback copy had the same bug. (2) Nothing led to lesson 2: the card and `/courses/<slug>` always opened lesson 1 and the completion screen only offered "Return to Course Catalog". (3) A returning learner always landed on lesson 1.
  - New `lib/courseProgress.ts` (`courseLessons`, `coursePercent`, `nextLesson`, `resumeLesson`), 6 unit tests (33% / 67% / 100% of three lessons, removed lessons ignored, next and resume rules). `saveCourseProgress` now takes the lesson count, adds the lesson to the completed list and returns completed / total (capped at 100); the player passes the lesson count. The catalog works the percentage out from each course's real lesson list and the saved completed lessons, and the card button opens the first unfinished lesson. The completion screen shows "Lesson Completed" and a 44px "Next lesson: <title>" link when another lesson follows; the last lesson keeps "Tutorial Completed" and no next link. No lesson-list page was added (separate task if wanted).
  - Checked with a temporary second lesson (not committed, removed again): at 375px and 1280px, finishing lesson 1 shows "Next lesson" (at least 44px tall), the catalog shows 50% with "Resume Tutorial" pointing at lesson 2, finishing lesson 2 shows "Tutorial Completed" with no next link and the catalog shows 100%. The permanent browser test now also checks the one-lesson case (no next link, catalog 100%). 99 unit tests and 22 browser tests pass; type check and lint pass.
  - Note: on the completion screen the "Next lesson" button sits below the optional sign-up form, so a learner has to scroll past it. Left as is; moving it up is a one-line change if you prefer. The a11y test got a 120 s timeout because its 13 scans run past 30 s on a slower machine (not a regression).
- [x] **P15-08: strict content schema** (2026-11-24, branch `fix/p15-08-strict-schema`; owner approved the plan)
  - Before: a screen's `widgetType` and `widgetData` were checked separately (any widget's data passed for any type), unknown fields were silently dropped (a typo like `explaination` vanished), and nothing checked that an answer matched the question.
  - Now (`lib/schema.ts`): every object is strict, so an unknown field fails the build. `ScreenSchema` is a union keyed by `widgetType`, so the data must match the widget. Cross-field rules: cloze has exactly one `{blank}` and its answer is one of the options; choice option ids are unique, correct ids exist, and a single-select question has exactly one correct id; swipe card ids, diagram node ids, match-pair ids and both sides of a pair are unique; glossary terms are unique per screen; chapter ids and lesson slugs are unique in a course; slugs are URL-safe (lower case, digits, hyphens).
  - `lib/content.ts` also checks the course against its files: folder name equals slug; every listed lesson has a file with the same slug and title; no lesson file is left unlisted.
  - Nothing was loosened. The real course and lesson pass unchanged. 18 new unit tests (117 total) each break one rule and check the message; two probes (an unlisted lesson file, a changed lesson title) failed the content check with clear messages and were reverted. Type check, lint, build, 117 unit and 22 browser tests pass locally.
  - Not done: the "is the data right for the lesson's wording" side (e.g. the answer is factually correct) cannot be checked by a schema. The widget list still lives in three places (schema union, `WidgetTypeEnum`, the `PlayerShell` if-chain); a widget registry is proposed as a separate no-behaviour-change refactor.
- [x] **Widget registry refactor** (2026-11-24, branch `refactor/widget-registry`; owner approved; no behaviour change)
  - Why: `PlayerShell` had a hand-written `if` per widget type, with casts, so a new discipline-specific widget (code runner, reflection prompt) meant editing the core shell, against the rule in AGENTS.md. Now `components/widgets/registry.ts` maps each widget type to its component, and the shell renders `WIDGETS[screen.widgetType]` with one common prop set (`WidgetProps` in `types.ts`; a widget uses only the props it needs). `PlayerShell` lost about 90 lines.
  - `WidgetTypeEnum` is gone: `WidgetType` is read from the screen union, so the schema union is the one list of types. Adding a widget now means: its data schema and a `screenOf(...)` line in `lib/schema.ts`, its component, and one line in the registry. A type missing from the registry, or an extra one, is a compile error (checked by deleting an entry: tsc failed with "Property 'matchPairs' is missing").
  - One cast remains in the shell (a lookup cannot keep each type paired with its own data); it is commented.
  - Rule change by the owner: the 200 KB lesson limit no longer applies to optional heavy runtimes (e.g. a Python runner of about 10 MB). AGENTS.md and DESIGN.md now say such a runtime loads only after a tap, shows its download size first (my addition, for metered data) and is cached for offline use. The first lesson load stays under 200 KB.
- [x] **P08 security audit (LIGHT scope)** (2026-11-24, branch `claude/audit-p08-security-d7c81b`; independent session; no code changed)
  - Result: 0 critical, 0 high, 4 medium, 9 low (P16-S01 to P16-S13). Top items: the live site answers on plain HTTP with no HSTS; the public signup endpoint has no abuse limit and trusts the browser's consent time; the build runs an unpinned `tsx`. `npm audit` is clean (0 vulnerabilities); no secrets found in code or history (regex scan); no secret rotation needed.
  - The report (`docs/audits/2026-11-24_P08_security_audit.md`) and the register (`docs/audits/FINDINGS.md`) are git-ignored on purpose (public repo, they list unfixed weaknesses), so they are on the owner's machine only, not in this commit.
  - Not verified: Gitleaks was not run; the deployed Apps Script, dashboard settings and external header scanners need the owner (listed in the report). Fixes wait for the owner to approve finding IDs; this does not by itself make the launch gate GO (P03, P07, P09, P12, P13, P14 still to run).
- [x] **P03 privacy audit (AUDIT mode)** (2026-11-24, branch `docs/p03-privacy-audit`; audit only, no code changed): 14 findings P16-P01..P14 (3 HIGH: NDPC registration, no DPIA, no breach procedure; 8 MEDIUM; 3 LOW). Report and register are git-ignored in docs/audits/. Launch-gate GO stays unsupported on privacy.
- [x] **Launch-gate audits re-run (P15-01), in progress** (2026-11-24): P08 security (fresh session, 4 medium and 9 low, P16-S01 to S13), P03 privacy (fresh session, 3 high, 8 medium and 3 low, P16-P01 to P14) and P07 production readiness (this session, not independent: READY WITH FIXES, 3 medium and 7 low, P16-R01 to R10). Reports are in the git-ignored `docs/audits/`. Still to run: P09, P12, P13, then P14. No fixes made yet; they wait for owner-approved IDs.
- [x] **P09 architecture and quality review run** (2026-11-24, P15-01): grade C (the content-microcopy section scores 2 and three P03 HIGH items are open). 6 new findings P16-U01 to U06; the main one is focus management for keyboard and screen-reader learners. Still to run: P12, P13, then P14.
- [x] **P12 egress audit (LIGHT) run** (2026-11-24, P15-01): egress is not a cost risk (first visit about 245 KB, 0 KB while idle or playing, caching headers correct). 2 findings P16-E01 (the 48 KB font keeps the first visit over 200 KB; owner design decision) and P16-E02 (no usage alerts). Still to run: P13, then P14. After P14: a fix phase, in batches the owner approves, covers every open P16 finding (P03, P07, P08, P09, P12) and none is fixed yet.
- [x] **P13 live operations (Part A, LIGHT) and `docs/RUNBOOK.md`** (2026-11-24, P15-01): the runbook covers system map, rollback, signup kill switch, URL rotation, logs, severities, a draft breach procedure (for a DPCO to review), monitor setup, a maintenance calendar and a drill. 4 findings P16-O01 to O04; the main one is that no uptime monitor exists yet (owner action: three UptimeRobot monitors, about 15 minutes). Runbook steps are UNTESTED until the owner runs the drill. Still to run: P14 launch gate, then the fix phase.
- [x] **P15-01 closed: P14 launch gate run** (2026-11-24): all audits now have reports (P03, P07, P08, P09, P12, P13) and the gate decision is **NO-GO**, because of 3 unaccepted HIGH privacy-paperwork findings (P16-P01 to P03), READY WITH FIXES not yet fixed, no uptime monitor, no HTTP-to-HTTPS redirect, untested kill switch and rollback, and no restore or backup of the roster. The report lists the owner actions, a small code batch, and the one written acceptance that would make it GO WITH ACCEPTED RISKS for a closed pilot of up to 50 learners. Next: the fix phase, in batches the owner approves.
- [x] **Storage-failure warning** (2026-11-24, branch `fix/storage-failure-message`; P16-R01)
  - Before: if the phone's storage was blocked or full, progress stayed in memory only, saves still reported success and the learner was told nothing. Now `lib/db.ts` says so: `saveCourseProgress` returns `{ percentage, persisted }` and a lesson-position save returns `false` when it only reached memory (the player's existing "not saved" warning now actually fires). `usePlayerMachine` sets `storageFailed` from any failed or throwing save, including the completion saves (their results were ignored before). New `StorageWarning` (amber, warning icon, `role="alert"`): "Your progress could not be saved on this phone. It will be lost if you close this page." It shows under the nav bar while learning and at the top of the completion screen.
  - Checked: 2 unit tests for the no-storage case (119 total), 2 new browser tests (IndexedDB removed: warning appears after the first step and again on completion; no warning when storage works), 24 browser tests, type check, lint and build pass. Looked at by eye at 375px (screenshot) and 1280px: no sideways scroll.
  - Not covered: a partly working database that fails only on some writes, and a quota error while the page stays open; those go through the same failed-save path but were not simulated.
- [x] **Signup endpoint hardened** (2026-11-24, branch `fix/signup-hardening`; P16-S02 server part, P16-S03, P16-S07, P16-P09 part)
  - `lib/pilotSignup.ts`: only `application/json` is accepted (415); a request whose `Origin` or `Sec-Fetch-Site` says it came from another site or subdomain is refused (403); a body over 2 KB is refused (413), whether or not a length was declared; malformed JSON gets 400 (was 500); an unexpected error logs only the error name. The consent time is now set by the server when it receives the signup; any time sent by the browser is ignored, so the roster's `consentedAt` is trustworthy (24 characters, inside the Apps Script's 40-character check).
  - 5 new unit tests (request checks) and the old tests updated: 122 unit tests pass; type check, lint and build pass. Checked on a real local Worker with a stub roster (never the live one): `text/plain` 415, cross-site origin 403, 5 KB body 413, malformed JSON 400, none reached the roster; the real signup form in a browser still works and the roster got a server-set time instead of the browser's.
  - Not done here: a Cloudflare rate-limit rule (owner dashboard step) and Turnstile (needs approval). The browser tests (22) were not re-run locally; CI runs them.
- [x] **Honest wording** (2026-11-24, branch `fix/honest-wording`; P16-P05, R05, R06, U07, part of P11)
  - One purpose sentence, approved by the owner, now stands on the signup heading, the consent tick, the privacy notice and `docs/DATA_INVENTORY.md`: join the pilot so Asejik can email you about new lessons and ask for your feedback. The consent tick also says the details are stored with Google, possibly outside Nigeria, and how to withdraw (privacy@asejik.com).
  - Removed text that was false or misleading: "account", "linked", "credentials", "certificate", "tune pacing", "Ready to sync", "strictly on your device" (the clear-data text now says pilot details stay on the list until deletion is asked for), "planned to be hosted", the server success message, and the invented glossary fallback (an unknown term now opens nothing).
  - Notice: names the controller ("Asejik, an individual operating in Nigeria"), carries a version and date, lists the rights (copy, correct, delete, limit, object, withdraw), and states retention as "until the pilot ends, then deleted within 30 days, or sooner on request". The owner said "until I say so"; I recommended a stated limit and this is it. Owner can change it.
  - Signup labels are now linked to their inputs (`htmlFor`/`id`).
  - New guard test `lib/wording.test.ts` fails if the banned words come back in the learner-facing files. 130 unit tests, type check, lint, build and 24 browser tests pass.
  - UNVERIFIED: the form at 375px and 1280px was not looked at on screen after the longer consent text; the legal wording of the rights list needs the DPCO's review.
- [x] **Workers Logs kept on by config** (2026-11-24, branch `fix/workers-logs-config`; P16-O01 part)
  - The owner turned Workers Logs on in the dashboard and found it off again later: each deploy applies `wrangler.jsonc`, which had no `observability` block. The block (logs on, full sampling, traces and issue detection left off) is now in `wrangler.jsonc`, with the values Cloudflare showed. `wrangler deploy --dry-run` accepts it.
  - UNVERIFIED until the deploy: that the setting stays on afterwards. Owner to look at the dashboard after this merges.
- [x] **Launch-gate owner items recorded** (2026-11-24): HTTPS redirect and HSTS checked from outside (301, 30-day HSTS); Dependabot on; written acceptance of P16-P01..P03 signed by the owner (review date 31 January 2027, kept by the owner, not in the repo); sheet cleaned; domain renews 18 September 2027 (runbook). The runbook drill and the DPCO email are the owner's, scheduled by the owner for later.
- [x] **Course: Spot Scams Before They Spot You** (2026-11-24, branch `content/spot-scams`; owner approved plan)
  - 4 lessons, 6 screens each, using only existing widgets (reading, diagram, choice, swipe, match, cloze): the scammer's playbook (urgency, fear, greed, trust), fake alerts and OTPs, investment/loan/job scams, what to do if it happens. All stories, names and amounts are invented; no real bank, person or statistic is named. Real lesson files total about 36 KB.
  - Checks: content validation passes first time (strict schema, SVG label fit), build, type check, lint, 130 unit tests, 24 browser tests; lesson 1 viewed at 375px.
  - Test change: `lib/hosting.test.ts` hard-coded the single course list, so a second course broke it. It now checks one redirect line per course. Nothing was weakened.
  - FACT-CHECK LIST for the owner before sharing (UNVERIFIED by me): (1) a bank never asks for OTP/PIN: stated as "never share", no bank-specific claims; (2) fake credit alerts used against sellers; (3) loan apps that ask for contacts and photos; (4) "who to report to" is kept generic (your bank via the number on your card, the police or the proper authority): add real local contacts if you want them; (5) the 30% weekly example is invented.
  - Not seen on screen: lessons 2 to 4 and the 1280px layout. A console message "unknown error fetching the script" appeared once locally (likely the service worker on localhost); not investigated.
- [x] **Course: Use AI Tools Well** (2026-11-24, branch `content/use-ai-well`; owner approved plan)
  - 4 lessons (a chatbot is a fast guesser; asking well with context, goal, format; checking answers; using AI safely), existing widgets only, no product, version or price named so it ages slowly. About 31 KB of lesson files; invented stories and examples.
  - Checks: content validation, build, type check, lint, 130 unit tests and 24 browser tests pass. Not looked at on screen (same widgets as the scams course, whose lesson 1 was viewed at 375px).
  - FACT-CHECK for the owner (UNVERIFIED by me): the statements that chatbots may miss recent events unless they can search, and that typed text may be stored or used depending on the tool; both are worded as "may" and "depending".
- [x] **Redesign PR A: warm palette, headline font, DESIGN.md** (2026-11-25, branch `design/tokens-and-fonts`; owner approved the mock and direction)
  - `tailwind.config.ts` maps `white`, `slate-*` and `brand-*` to the warm cream, ink and terracotta palette, so every existing class re-themes with no component edits. `docs/DESIGN.md` is rewritten for the new direction (sections 1 to 3, a pointer in 9); contrast ratios in it were computed, not guessed (brand-600 on paper 4.99:1, cream on brand-600 5.34:1, muted text 5.49:1).
  - Fonts: Fraunces 700 (upright and italic) for headlines, loaded with `next/font` (about 41 KB, self-hosted by the build). The Inter font file (48 KB) is removed: body text now uses the system font, so total font weight went down by about 7 KB, which also answers finding P16-E01. Decision for the owner to confirm: system font for body instead of Inter (the mock showed Inter).
  - Manifest and browser theme colour set to the paper colour.
  - Checks: type check, lint, 130 unit tests, build, 24 browser tests (axe included) pass. Not looked at on screen yet: PR B (home page) carries the visual check.
  - UNVERIFIED: SVG label-fit estimates were measured for Inter; system fonts are about as wide, but a lesson diagram label could sit tighter on some phones.
  - Known: until PR B uses the headline font, its files are preloaded but unused (about 41 KB once).
- [x] **Redesign PR B: home page** (2026-11-25, branch `design/home-page`; owner approved the mock and the hero wording)
  - New `SiteHeader` (wordmark placeholder, nav, "Start learning"), a hero with the owner's wording (eyebrow "Interactive courses", headline "Learn by doing, one screen at a time.", the owner's subheading verbatim), real counts computed from the content (3 courses, 9 lessons, 0 accounts needed), a dark trust strip, a numbered course list (C.01, C.02 for courses and T.01 for tutorials, shown courses first, so the two new courses lead), a "How a lesson works" section and a dark footer. Filter, sort, grouped view, progress bars, resume buttons and the clear-data dialog all work as before. `CourseCard.tsx` was restyled into the list row in place (no file deleted).
  - Checked at 1280px and 375px in the built-in browser: no sideways scroll, headline and list read well. 130 unit tests, type check, lint and build pass; 24 browser tests pass (axe included). Test change: the catalog tap-size test now ignores links hidden at that width (display: none is not a tap target); nothing else was loosened.
  - Owner replied: change the hero to "6 to 8 minutes" (done in the hero-minutes PR). "Stays current as tools change" stays; it needs upkeep.
  - Not done in this PR: course page, lesson player, completion, privacy and offline pages (PRs C and D).
- [x] **Redesign PR C and D: player, completion, privacy, offline and not-found pages** (2026-11-25, branch `design/player-and-pages`)
  - There is no separate course page (a course address redirects to its first lesson), so none was designed; that is existing behaviour.
  - Headlines in the lesson player, completion screen, privacy notice, offline and not-found pages now use the display font; the lesson label is mono terracotta; main action buttons are pills (`rounded-full`), inputs and choice tiles stay `rounded-xl` (DESIGN.md updated). Added the missing `brand-200` and `brand-300` shades that selected-state rings and borders used but which never existed (so those states had no ring before).
  - Colours, feedback panels (green check, amber triangle, blue info), the progress rail, glossary drawer and 44px targets are unchanged apart from the palette from PR A.
  - Checked at 375px in the built-in browser (a lesson question with its feedback panel); 130 unit tests, type check, lint, build and 24 browser tests (axe included) pass.
  - Not looked at on screen: completion screen, privacy page, offline and not-found pages at 375px and 1280px; the lesson player at 1280px. They use the same tokens, and axe passes on them.
- [x] **Fix: home page progress for started courses** (2026-11-26, branch `fix/home-progress-in-progress`)
  - Owner report: a started course still showed "Not started" and "Start course". Cause: the home page read only finished lessons; a lesson in progress was saved but never read.
  - Now the home page also reads saved lesson positions (`getAllLessonStates`). An opened, unfinished lesson makes the card say "In progress" with a Resume button, and counts in the bar by how far through it the learner is (never as finished). Resume opens the unfinished lesson saved last.
  - VERIFIED: type check, lint, build, 135 unit tests (5 new). VERIFIED in the built-in browser (wrangler dev): opened lesson 1, moved one screen, home card showed "In progress", 4%, "Resume course".
  - UNVERIFIED: 375px layout of the changed card (text only changed, no layout change); the 24 browser tests were not re-run for this PR.
- [x] **Swipe cards: feedback after every card, and a card-by-card result** (2026-11-26, branch `feat/swipe-card-feedback`)
  - Owner request: each interactive card shows right or wrong straight away, "Spot on" with a bonus tip or "Not quite" with the explanation, and the end shows how each card went.
  - After each card the normal feedback panel opens (green `CheckCircle2` / amber `AlertTriangle`, bottom sheet on a phone, right-hand on desktop) with a "Next card" button, "See results" on the last card. The card itself shows a Spot on / Not quite tag and border. At the end every card is listed with its verdict, what the learner said, the explanation, and the bonus tip for the ones they got right. The old end summary that only listed misses is gone.
  - Removed an unsourced claim ("flashcards improve memory retention by over 40%") that was hard-coded as the bonus fact of every deck.
  - Content: every swipe card now has a `bonusFact` (35 cards in 9 lessons, written new). The schema now requires it, so a future card without one fails the build (new unit test).
  - The screen still counts as wrong if any card was wrong, and the existing retry (the whole deck returns three screens later) is unchanged. The per-card panel does not queue a retry or save anything.
  - Test helper `e2e/lessonSteps.ts` now taps through each card's feedback.
  - VERIFIED: type check, lint, build (content validation passes), 136 unit tests, 24 browser tests at 375px and 1280px; built-in browser at 375px with one wrong and three right cards (panel text, results list, no sideways scroll).
  - UNVERIFIED: 1280px appearance of the results list; reading order with a screen reader.
  - Owner to review: the 35 bonus tips are new text; fact-check them with the course edits.
- [x] **Back button and review mode in the lesson player** (2026-11-26, branch `feat/player-back-review`)
  - Owner request: students can go back and review a previous card.
  - A back arrow in the top bar (44px, hidden on the first screen) shows the screen before the one on show. A blue "Looking back" bar says answers there are practice and are not scored, with "Back to where you were". Continue while looking back walks forward until the learner reaches their real place.
  - Looking back never changes the saved place, the retry queue or the lesson result (`reviewIndex` in `usePlayerMachine`; `submitAnswer` shows feedback only). A reload still resumes at the real place.
  - Known limit: if the learner goes back from a screen they had already answered, that screen starts fresh when they return (their real place is unchanged; a wrong answer there is not queued twice).
  - VERIFIED: type check, lint, build, 135 unit tests; 26 browser tests pass at 375px and 1280px (new test: back, practice answer, return, no Back on screen 1). VERIFIED in the built-in browser at 375px: Back shows the bar, no sideways scroll.
  - UNVERIFIED: the look at 1280px (the browser test covers behaviour, not appearance); screen-reader reading of the new bar.
- [x] **Overview, lesson recap and course-finish cards** (2026-11-26, branch `feat/overview-and-recap-cards`)
  - Owner request: an overview card when a course starts, a recap card at the end of each lesson, and at the end of the course a recap, action points, next steps and a related course.
  - Three cards around the screens (not screens, so the saved place, retry queue and progress rail are unchanged): opening card (first lesson: "About this course" with what you will learn, then the lesson intro; later lessons: "In this lesson"), lesson recap ("What you learned" plus key terms), and, on the last lesson, a course finish card (big picture, do this now, next steps, and a "Try this next" link to the related course). Order at the end: recap, finish card, then the existing completion screen. New file `components/player/BookendCards.tsx`; small hooks in `PlayerShell.tsx`.
  - Content files: every lesson has `intro` (max 240 characters) and `recap` (2 to 5 points); every course has `overview` and `finish` (optional `relatedCourse`, checked at build to be a real, different course). All required by the schema. Written for the 3 courses and 9 lessons. Spot Scams and Use AI Tools Well point to each other; the APIs tutorial names none.
  - Resuming mid-lesson skips the opening card; on a reload at screen 1 the card shows again.
  - VERIFIED: type check, lint, build (content validation, related course resolved in the built page), 137 unit tests, 28 browser tests at 375px and 1280px (new: opening card; axe scans of opening, recap and finish cards). VERIFIED in the built-in browser at 375px: opening card (scams), recap and finish card (APIs tutorial), no sideways scroll.
  - UNVERIFIED: the finish card with a related course on screen; 1280px appearance; the Start lesson button sits below the fold on a phone for the first lesson of a course (scroll needed).
  - Owner to review: all intro, recap, overview and finish text is new; fact-check it with the rest. Note two desktop browser tests ran near the 30 second limit on this machine under load.
- [x] **Deeper tutor, glossary and bonus text: new structure and the first lesson** (2026-11-26, branch `feat/deeper-hints`)
  - Owner request: the Explain / AI Tutor / glossary / Bonus Insight text should be more detailed, because it is where the real learning is.
  - New optional fields: tutor `example`, `watchOut` (a common mistake) and `tryThis`; glossary `example`. The tutor drawer shows them under the main hint (Example, Watch out with the amber triangle, Try this); the glossary drawer shows an Example box. A glossary word in a reading also opens in its plural form ("scams" opens "Scam"); before, the Scam term in this course never matched.
  - Content: lesson 1 of Spot Scams (The Scammer's Playbook) rewritten in the deeper style as the sample: longer tutor hints on all 6 screens, two glossary terms with examples, longer bonus insights and explanations on the diagram, question and last screen. The other 8 lessons are still the short version, waiting for the owner's sign-off on depth and tone.
  - VERIFIED: type check, lint, build (content validation), 137 unit tests, 28 browser tests at 375px and 1280px. VERIFIED in the built-in browser at 375px: tutor drawer with all four sections, glossary drawer with the example, plural match.
  - UNVERIFIED: 1280px appearance of the drawers; screen-reader reading of the new sections.
- [x] **Deeper hints: Use AI Tools Well, all 4 lessons** (2026-11-26, branch `content/deeper-hints-ai`)
  - Same approved style as the Spot Scams sample: longer tutor hints with worked examples, "Watch out" and "Try this", richer bonus insights and explanations, and tappable glossary words in the readings (Chatbot, Hallucination, Brainstorming, Prompt, Context, Goal, Format, Statistic, Quote, Stored, Honesty, Judgement, each with an example). The old multi-word terms that never matched (such as "AI chatbot") were replaced by single words that do.
  - Content only. VERIFIED: content validation, 137 unit tests; browser tests run by CI.
  - Owner to review: all new text; the made-up examples (a statistic, a law, a school essay) are labelled as examples and should be read for tone.
- [x] **Deeper hints: Spot Scams lessons 2 to 4** (2026-11-26, branch `content/deeper-hints-scams`)
  - Owner approved the depth of the sample lesson ("I love it"). Same style applied to the other three Spot Scams lessons: longer tutor hints on all 6 screens of each, worked examples, "Watch out" and "Try this" where they matter, longer bonus insights and explanations, and tappable glossary words in the readings (OTP, PIN, Bait, Scheme, Shame, each with an example).
  - Content only; no code or schema change. VERIFIED: content validation, 137 unit tests. The browser tests were not re-run (they use the APIs tutorial, which this PR does not touch); CI runs them.
  - Known gap: glossary terms of more than one word (for example "Advance fee", "Recovery scam", "Pyramid scheme") never match a word in the text, so they stay untappable. Not changed here; worth a small matcher fix later.
  - Owner to review: all new text, for the fact-check.
- [x] **Deeper hints: APIs tutorial, and the unsourced claim removed** (2026-11-26, branch `content/deeper-hints-apis`)
  - Same approved style applied to the one lesson of How APIs Work: longer tutor hints with examples and watch-outs on all 6 screens, richer bonus insights, three glossary terms in the reading (API, Server, Request).
  - Removed an unsourced statistic ("Over 80% of modern internet traffic consists of API calls") from a bonus insight, and rewrote the three swipe-card explanations that began "True!" or "False!", because the card-by-card results already show the verdict.
  - This finishes the deeper-hints rollout for all 9 lessons.
  - VERIFIED: content validation, 137 unit tests, 28 browser tests at 375px and 1280px (this lesson is the browser-test lesson).
  - Owner to review: all new text, for the fact-check.
- [x] **Tutor "Walk through it": step-by-step worked examples** (2026-11-26, branch `feat/tutor-walk-through`)
  - Owner approved adding a longer worked example. New optional tutor field `walkThrough` (a title and 3 to 6 steps), shown in the tutor drawer as a numbered list under the short Example.
  - Written for one key screen in each of the 9 lessons: the lever message, the OTP call, the "double your money" scheme, the first hour after a scam, a chatbot asked for an unknowable fact, improving a prompt, checking a claim in four steps, redacting an email, and a balance check through an API.
  - Test change: the four browser tests that walk a whole lesson now allow 60 seconds instead of 30 (`test.setTimeout`). They take 18 to 25 seconds on this machine since the opening, recap and per-card steps were added, so 30 was too tight and failed twice under load. No assertion was changed.
  - VERIFIED: type check, lint, build (content validation), 137 unit tests, 28 browser tests (the 4 walk tests re-run after the timeout change: pass); built-in browser at 375px: walk-through list readable, no sideways scroll.
  - UNVERIFIED: 1280px appearance; screen-reader reading of the list.
  - Owner to review: the 9 walk-throughs, for the fact-check (the scheme arithmetic and the bank steps especially).
- [x] **Fix: glossary matcher handles phrases, and dead glossary entries removed** (2026-11-26, branch `fix/glossary-matcher`)
  - The reading screen compared one word at a time, so a term of more than one word (for example "Advance fee") could never be tapped. New `lib/glossaryMatch.ts` finds whole words and phrases in any case, with an optional plural, prefers the longer term, escapes special characters and avoids look-behind (older phones). The tappable part is now the term itself, not the punctuation stuck to it. 7 unit tests.
  - Checked every glossary entry in all 9 lessons: four could never be shown because their screen is not a reading (the widgets on other screens do not show glossary words): "Payload" and "Status" (APIs tutorial), "Pyramid scheme" (Spot Scams 3, already covered by "Scheme") and "Evidence" (Spot Scams 4). Removed them (evidence: scan of all lesson files).
  - New test `lib/glossaryContent.test.ts`: every glossary term in the real lessons must sit on a reading screen and appear in its text, so a dead term fails the build from now on.
  - VERIFIED: type check, lint, build, 166 unit tests, 28 browser tests (incl. the 44px glossary hit-area test) at 375px and 1280px.
  - UNVERIFIED: the look of a multi-word term wrapping across two lines on a phone (no current lesson has one).
- [x] **Lessons list: go back to a lesson you have finished** (2026-11-26, branch `feat/lessons-list`)
  - Owner report: you could only go back to the start of the lesson you are on, not to an earlier lesson. Plan approved, with one rule from the owner: do not allow opening a lesson not reached yet.
  - New "Lessons" button (list icon, 44px) in the lesson's top bar, and a "Lessons" text button on the opening, recap and course-finish cards. It opens a slide-over listing the course by chapter. Status per lesson: You are here, Finished, In progress, Up next, or Locked until you finish the lesson before. Finished lessons and the next unfinished one are links; later lessons are shown but cannot be opened. A finished lesson opens from its first card, so it can be reviewed. Hidden for one-lesson tutorials. If saved progress cannot be read, only the first lesson and the current one open (fails closed).
  - Logic in `lib/courseProgress.ts` (`lessonRows`, 4 new unit tests); drawer in `components/player/LessonsDrawer.tsx`.
  - Known limit: this locks the list only. A lesson address typed or bookmarked still opens, because the site is static and has no server check; the existing course card and "Resume" buttons are unchanged.
  - Not added to the completion screen (rating and signup), which already has "Next lesson" and "Return to Course Catalog".
  - VERIFIED: type check, lint, build, 170 unit tests, 29 browser tests at 375px and 1280px (new: lessons list opens a finished lesson, locks later ones; seeded progress). VERIFIED in the built-in browser at 375px: top bar fits all five controls, list shows statuses, no sideways scroll.
  - UNVERIFIED: 1280px appearance; screen-reader reading of the list; a full real run through lesson 1 then back from lesson 3 (the browser test seeds progress instead).
  - Test note: the new test seeds saved progress and first waits for the app to open its storage, after an earlier run failed when the test created storage first.
- [x] **Logo: the ladder A on the charcoal tile, one-line wordmark with coloured dots** (2026-11-26, branch `feat/logo`)
  - Owner chose Option 3 (the ladder) on the dark tile of Option 2, the name on one straight line, and the dots on the j and i coloured. Design cue: the logo pack of asejik.com (truss-shaped A, charcoal, ivory, Fraunces); read only, nothing copied.
  - New `components/brand/Logo.tsx` (`Logo`, `LogoMark`, `Wordmark`); the header and the dark footer use it instead of the placeholder square. The coloured dots are drawn over the font's own dots (em sizes measured from Fraunces Bold, in `app/globals.css`); only the dots of "Asejik" are coloured. Logo colour variables added to `app/globals.css`.
  - Icons made from the tile: `icon.svg` (replaces the old blue placeholder), `favicon.ico`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`; `app/layout.tsx` and `public/manifest.json` point to them. `docs/DESIGN.md` section 10 records the logo and its rules.
  - Tests: `lib/icons.test.ts` (every manifest icon exists at its declared size; maskable, iPhone icon and favicon present; no old blue) and a browser test that the header logo is one line, has two coloured dots and does not scroll sideways.
  - VERIFIED: type check, lint, build (icons present in the export), 173 unit tests, 32 browser tests at 375px and 1280px; the logo seen at 3x in the header and footer at both widths and the icons by eye.
  - UNVERIFIED: how it looks as an installed home-screen icon on a real phone, and in a real browser tab; if the headline font ever changes the dot overlay must be re-measured. No standalone print lockup yet (needs the wordmark outlined, which needs font tools not installed).
- [x] **Share card, logo files, and the pilot invite and feedback form** (2026-11-26, branch `feat/share-card-and-pilot-invite`)
  - Next step after the product and branding were done: invite the first 5 to 10 learners. Owner approved.
  - Share card: `public/og-image.png` (1200 by 630) and Open Graph and Twitter tags in `app/layout.tsx`, so a pasted link shows a card in WhatsApp, X and LinkedIn. The built home page carries `og:image` and `twitter:card`.
  - Logo files for print and social profiles (`docs/brand/`, not served by the site): `logo-on-light.png`, `logo-on-dark.png` (transparent, 3400 px wide), `logo-tile-1024.png`, `profile-picture-1080.png`. These are pictures made from the real font. A vector version with the wordmark as outlines was not made: it needs a font tool that is not installed and downloading one needs the owner's approval.
  - `docs/PILOT_INVITE.md`: WhatsApp, email and reminder messages, the 11 feedback form questions with the form's privacy note, step-by-step Google Forms build and what to look for in the answers.
  - PRIVACY FLAG (P03): the feedback form is a new place where answers (and an optional email) are collected, in the owner's own Google Form and sheet, not on the site. Added to `docs/DATA_INVENTORY.md` (new row, Google processor row). The form is anonymous by default and says adults only and no private details. The owner must create the form, keep the response sheet private, and send the invites to adults only. No site code collects anything new.
  - VERIFIED: type check, lint, build, 174 unit tests; the share card and logo files by eye. UNVERIFIED: how the card looks in a real WhatsApp preview (previews are cached by WhatsApp, so test with a fresh link after deploy); browser tests run by CI.

## 2026-11-27: Teach before testing (pilot feedback)

A pilot learner reported that the APIs lesson asked about things it had not taught ("contract", for example). All nine lessons were read against their questions.

- APIs lesson: the first screen now explains contract, database, server, JSON and no-code tools in plain words; the diagram steps explain the app (client), key, HTTP and the codes 200, 401, 404 and 500; harder wording in the blank, two swipe cards and their explanations is simpler.
- Fake alerts, loan app permissions, and (chatbot lesson) recent facts and levels of checking are now taught before they are asked.
- Four fill-in-the-blank answers in other lessons now appear on a screen before the question.
- New test `lib/teachFirstContent.test.ts`: every blank answer must appear earlier in reading, diagram or feedback text. It cannot judge other question types, so those need a human read when lessons are written.
- No screens added or removed, so saved places are unchanged.

Found, not fixed: `MatchPairsWidget.tsx` shows a hard-coded HTTP status code bonus fact after every matching exercise, including the scam and AI lessons.

## 2026-11-27: APIs lesson first screen split in two

The first screen of the APIs lesson grew long after the teaching fixes, so it is now two reading screens: "The Digital Waiter" (API and contract) and "From Your Phone to the Server" (request, server, JSON, no-code). The glossary words and tutor notes moved with their text. The reading button now says "Continue" instead of "Continue to Checkpoint", because the next screen is not always a check. Browser tests were renumbered for seven screens.

Effect on learners: anyone part-way through this one lesson starts it again from the first screen, because the saved screen order no longer matches. Finished lessons are unaffected.

## 2026-11-27: Matching exercises show their own bonus tip

`MatchPairsWidget` had one HTTP status code sentence written into the code, shown after every matching exercise, including the scam and AI lessons. The tip now comes from each lesson file: `bonusFact` is required on matching screens, all nine have their own, and a schema test covers a missing one.

## 2026-11-27: Matching screen headings and full text

Matching screens in every course were headed "Status Code / Concept" and "Outcome / Meaning". The headings are now "Items" and "Matches". Left-column items wrap onto a second line instead of being cut off at desktop width.

- VERIFIED: type check, lint, build, 184 unit tests, 32 browser tests; a scam matching screen viewed at 1280px and 375px (no sideways scroll, no clipped text). The already-parked "error occurred when fetching the script" console message appeared.
- UNVERIFIED: CI and the live site at the time of writing. Offline check not repeated (no caching or progress code changed).

## 2026-12-02: Course checklist

Added `docs/COURSE_CHECKLIST.md`, the checklist for writing and reviewing courses, built from past mistakes and pilot feedback.

Approved by the owner, not yet built: centre the fake alerts diagram and check the others; replace the lesson rating buttons with a link to the feedback form; change the API course tag "software engineering methodology" to "web development"; a few small drawn visuals with light animation; trial one short intro video. A redesign away from the AI-looking style is a separate task after the form responses are reviewed.

## 2026-12-02: Pilot fixes, batch 1

From 20 form responses and chat feedback:

- Fake alerts diagram now hugs its two rows (the other diagrams were already centred).
- API course tag "software engineering methodology" is now "web development".
- Pilot signup button says "Join the pilot" (it said "Save My Progress", but signing up saves no progress).
- The swipe hint shows only on touch screens.
- Diagram screens have one instruction, directly above the buttons.

- VERIFIED: type check, lint, build, 184 unit tests, 32 browser tests; diagram and swipe screens viewed at 375px and 1280px. The already-parked script-fetch console message appeared.
- UNVERIFIED: CI and the live site at the time of writing; a real touch phone; the signup button on screen (text change only). Offline check not repeated.

Next: batch 2 (matching exercise, moving-on message, course progress), including how to present questions as practice and not a test.

## 2026-12-02: Pilot fixes, batch 2 (clarity)

- The course overview card explains that learners learn by doing and a wrong answer is fine.
- Question screens carry a "Practice" label. Wrong answers say "That's how you learn it", adding "This one will come back shortly" only when a retry is really queued.
- Matching: titled "Match the pairs", steps numbered, the second group has a different shape, shade and dashed border.
- Courses with several lessons show "Lesson 2 of 4" on the opening card and on every screen.
- Checklist: new courses have no more than two question screens in a row without teaching.

- VERIFIED: type check, lint, build, 184 unit tests, 32 browser tests (new assertions for the overview note, Practice label, retry line and lesson number); overview, matching and wrong-answer views at 375px or 1280px. The already-parked script-fetch console message appeared.
- UNVERIFIED: CI and the live site at the time of writing. Offline check not repeated.

## 2026-12-02: Course overview can be reopened

The Lessons list now has a "Course overview" row, so the overview is available after the lesson starts. The one-lesson tutorial now has the Lessons button too.

## 2026-12-02: Spot Scams expansion, outline and fact check

Nine-lesson outline approved; sources and unverified items are in docs/course-drafts/. No lesson files changed.

## 2026-12-02: Spot Scams lesson 2 sample

Draft sample and blackmail section added to docs/course-drafts/; checklist covers international wording and phone menus. No lesson files changed.

## 2026-12-02: Conversation activity

New `conversation` screen type (components/widgets/ConversationWidget.tsx); Spot Scams lesson 2 uses it in place of one question. No new data or dependencies.

## 2026-12-02: Spot Scams chapter 1 drafted

Lessons 1 to 4 are in docs/course-drafts/spot-scams/ (lesson files plus a readable copy). Not published.

## 2026-12-02: Spot Scams chapter 2 drafted

Lessons 5 to 8 added to docs/course-drafts/spot-scams/. Not published.

## 2026-12-02: Spot Scams expanded to nine lessons (preview, not merged)

Three chapters, nine lessons. Learners part-way through changed lessons restart them; finished-lesson records for kept addresses remain.

## 2026-12-03: Practice summary and clearer feedback

Multi-step practice (calls, card decks) ends with a score such as "You got 2 of 3 right" instead of "Not quite right". The wrong-answer line now explains itself. Spot Scams feedback rewritten in full sentences; checklist rule added.

## 2026-12-03: Clearer feedback in the other two courses

58 feedback texts in Use AI Tools Well and How APIs Work rewritten in full sentences: explanations, bonus tips, card feedback and diagram messages. Vague "it" and "this" replaced with what they refer to. Reading screens not changed.

## 2026-12-03: Larger small text (pilot batch 3)

No text is below 12px now, and only labels, badges and counters use 12px. Sentences, buttons and answer options are at least 14px on phones (many were 12px on phones and 14px on desktop). Diagram text is at least 12px on a 375px phone; the APIs illustration was 8.6px. Minimums recorded in docs/DESIGN.md and the course checklist, and guarded by lib/textSize.test.ts.

## 2026-12-03: Light animations (pilot batch 5, part 1)

Tapping a diagram step now highlights its shape and fades the others (all 12 interactive diagrams; the schema requires a shape for every step). Dashed arrows in the APIs lesson move in the direction data travels. The feedback panel, drawers, wrong-match shake and fades now animate: their class names were used before but never defined, so they did nothing. Every animation switches off when the device asks for reduced motion. CSS only, no new packages. Trial video not done (needs a real clip).

## 2026-12-03: Small wording fixes

Retry badge "Retry after 3 screens" is now "Comes back after 3 screens"; the returning question is labelled "Second try: you missed this earlier" instead of "Active Recall Retry". The tutor drawer says "Hints written for this screen" instead of "Contextual hints • Zero API latency". Diagram screens say "Tap the other 2 steps above" or "Tap the last step above" instead of "step(s)", and the button reads "Continue". The home page's "6 to 8 minutes" is kept: current estimates average 6.5 to 8 minutes a lesson.

## 2026-12-03: Lists and bold in reading screens

Reading paragraphs can now show lists ("- " lines) and **bold** labels, parsed by lib/inlineFormat.ts (no HTML, no new package). The schema rejects unclosed ** and backticks, and a test keeps ** and backticks out of every other field. 13 screens across the courses now show their lists one item per line, such as the four scam steps and the first-hour steps. Lesson text (reading, questions, cloze sentences, card statements) is now 16px on phones instead of 14px.

## 2026-12-03: Cards look different by job

Three surfaces (docs/DESIGN.md 5.1): a faint tint for things to read or respond to (message bubbles, cloze sentence, swipe card, diagram), white with a firm border for things to tap, and blue for explanations (diagram step panel). Conversations label their options "Choose a reply". Token `surface.read` added to tailwind.config.ts.

## 2026-12-03: Scene player (pilot batch 5, part 2)

Instead of a video, a new "scene" screen plays a short story in still drawings: each picture fades into the next with a caption underneath, Play moves on every 3 seconds, and arrows step through by hand. It finishes on the last picture with the blue Info panel and is not labelled "Practice". First use: "The Card Swap" in Spot Scams lesson 5 (five pictures of a card swap at a cash machine, about 22 KB of text; course size shown as 125 KB). Inline SVG only, no new package; reduced motion switches the fade off. Schema, teach-first test and an e2e test (both widths) added.

## 2026-12-03: Lottie trial page (not linked)

To compare with the scene player, the card swap also exists as a Lottie animation (real movement: the stranger walks up, watches the PIN, takes the card, swaps it and leaves) on a hidden page, /lab/card-swap, marked noindex and linked from nowhere. Package added with owner approval: lottie-web 5.13.0 (MIT), light SVG build only, about 45 KB compressed, downloaded only after the learner taps "Play animation"; the animation file is about 2 KB compressed. The page shows the real downloaded size after loading. The animation was generated by a script from the approved drawings (kept outside the repo). Lesson 5 is unchanged. Once the owner decides, either move the winner into lessons as its own task or remove the page, components/lab, public/lab and lottie-web.

## 2026-12-03: Lesson 5 card swap is now a Lottie animation

The owner chose the Lottie version. New "animation" screen type: the opening drawing shows first with a "Play animation (46 KB)" button underneath; the player downloads only on that tap and is then kept with the lesson for offline use (the page re-registers its files with the service worker, via the new components/pwa/saveForOffline.ts shared with PWARegister). Arrows jump between the five captioned moments; reduced motion steps through still moments. The animation (31 KB, about 2 KB compressed) lives in content/courses/spot-scams/animations/, is attached to the lesson by the content loader and checked at build (markers match captions, poster matches its size, plain file name). It is generated by scripts/animations/card-swap.py; frame 0 now matches the poster. A unit test keeps the 46 KB label honest. Trial page /lab/card-swap removed. The scene player stays available for future stories. Course size shown as 145 KB. Also fixed: the "Offline Mode" pill at the bottom of the screen blocked taps on whatever was under it (found when the Play button sat there on a 1280x800 screen); it now lets taps through.

## 2026-12-03: Feedback form link (pilot batch 4)

The thumbs-up / thumbs-down buttons at the end of each lesson are replaced by a "How was this lesson?" card with a link to the pilot feedback form (https://forms.gle/LDiWLmzEBmnkKSSS9, set in lib/config.ts). It opens in the same tab, never a new one: the lesson is already finished and saved, and the card says to use Back to return. The card says the form is anonymous and for learners aged 18 and over, matching the form's own note. The link is filled in throughout docs/PILOT_INVITE.md.

PRIVACY FLAG (P03): no new data or third party (the Google form was already in docs/DATA_INVENTORY.md), but the link is now on every lesson's completion screen, which under-18 learners can also reach. The card and the form both say 18 and over; the form is anonymous by default. Lesson ratings are no longer collected; old ones stay on the device only (data inventory updated).

## 2026-12-03: Light-mode redesign, warm and bold (Direction A)

The site now uses asejik.com's own colours in light mode: paper and ivory backgrounds, near-black ink, and asejik.com's gold as the one accent (terracotta is gone). Things to tap have a 2px ink outline and a solid offset ink shadow and press into it when tapped; primary buttons are gold with ink text; answer options, word chips and replies share the same sticker look. Gold is a fill only (2.0:1 on paper, so it always has an ink border); text that should look gold is gold-brown #7a4a0c (7.0:1). Body text is now DM Sans, asejik.com's text font (one 36 KB file, preloaded and cached; with Fraunces, 78 KB of fonts in all on the first visit, none after). Removed the AI-looking parts: sparkle icons (now a lightbulb on Explain and in the tutor drawer, an envelope on the pilot signup), the gradient signup card, and copy such as "Excellent job! You successfully reinforced all concepts..." (now "Lesson done. Your progress is saved on this phone.", or just "Lesson done." when saving failed), "Key Concepts Mastered" (now "Key terms"), "Check Blank Answer" (now "Check answer"), "Interactive Card Deck" (now "Swipe through") and "All pairs successfully matched! Continue below." (now "All matched. Tap Continue."). The logo's rung and peak dot are gold in the code, the tab icon, the app icons and the share card (the PNG files were recoloured from the old ones, keeping their shapes). docs/DESIGN.md sections 1, 2, 3, 5, 7, 9 and 10 updated; the three directions the owner chose from are kept in docs/design/directions.html. No content, schema or data changes.

## 2026-12-03: Keyboard and screen-reader focus (P16-U01)

Focus now goes where the learner is. On every move to a new view in the lesson player (the opening card, each screen, the recap, the course finish card and the completion view), focus moves to that view's heading, so a keyboard or screen-reader learner starts at the top of the new screen instead of the top of the page; the first view after the page loads is left alone. When the answer feedback opens, focus moves to its Continue button, so Enter moves on; the explanation is still read out through the panel's live region. The four drawers (lessons, explain, glossary, privacy) and the "Clear Local Progress?" box now focus their first button on open, keep Tab and Shift+Tab inside, and return focus to the button that opened them on close (new lib/useModalFocus.ts, used by SlideOverDrawer and ClearDataModal; no dependency). Four browser tests in e2e/focus.spec.ts cover each behaviour at 375px and 1280px. No visual, content, schema or data changes. P16-U01 is marked FIXED in the (git-ignored) findings register.

## 2026-12-04: Security policy tightened and lesson SVG guarded (P16-S05, P16-S06)

The site's security policy (public/_headers) no longer allows `eval` (nothing in the build uses it; the animation player is the light build), lets the page talk only to this site (`connect-src 'self'`: signup, the service worker and the animation files are all same-site; the feedback form is an ordinary link), and now sends forms only to this site (`form-action 'self'`). `'unsafe-inline'` stays; removing it needs build-time script hashes (a bigger task). Lesson SVG is inserted as raw markup, so the build now rejects any lesson picture that does not start with `<svg` or contains `<script>`, `<foreignObject>`, `<iframe>`, `<embed>`, `<object>`, `<meta>`, `<base>`, an `on…=` event attribute, `javascript:`, a `src` attribute, or an `href` that does not start with `#` (new lib/svgSafety.ts, used by `LessonSvgSchema`, so reading pictures, diagrams, scenes and animation posters are all covered). This tightens the schema; all 14 lessons pass unchanged. Tests: lib/svgSafety.test.ts (each banned pattern, a safe diagram, and the header values) and e2e/security.spec.ts (the header is served and a request to another site is blocked). Self-test from the audit: adding `onload=alert(1)` to a lesson's SVG makes content validation fail. P16-S05 and P16-S06 are marked FIXED in the (git-ignored) findings register.

## 2026-12-04: "Skip to content" link (P16-U05)

Every page now starts with a "Skip to content" link (app/layout.tsx). It stays hidden until a keyboard learner presses Tab, then shows at the top left as a gold button; Enter moves focus to the page's main content, past the header, filters and lesson nav bar (WCAG 2.4.1). Each page's single `<main>` (catalog, privacy, offline, 404, lesson screens, opening/recap/finish cards, lesson done) now has `id="main-content"` and `tabIndex={-1}` so the jump moves focus, not only the scroll. Mouse and touch learners never see it. Browser test added to e2e/focus.spec.ts for the catalog and a lesson at 375px and 1280px. P16-U05 is marked FIXED in the (git-ignored) findings register.

## 2026-12-04: Localhost console message explained (no code change)

The console error "An unknown error occurred when fetching the script" (with "[PWA] Service Worker registration failed") seen in local checks is not an app bug. It comes from the Claude desktop app's built-in browser pane, which cannot fetch service-worker scripts from `http://localhost`. Evidence: the local server serves `/sw.js` correctly (200, `text/javascript`); the Playwright Chromium browser registers the worker on the same local server without error; the built-in pane fails even on a direct `navigator.serviceWorker.register("/sw.js")` call; and the same pane registers the worker fine on the live site. So: ignore this message in built-in-browser checks on localhost, and check the offline path with Playwright locally (e2e) or in the built-in browser on the live site. Note: the only automated offline test today is the animation one; a lesson-level offline test (load, go offline, reload, resume) is still open under P16-U06.

## 2026-12-04: Automated offline test for a lesson (part of P16-U06)

New browser test e2e/offline.spec.ts covers the core offline promise (US-04) at 375px and 1280px: open a lesson and answer to screen 4, wait until the service worker has saved the page and its build files, go offline, reload (the lesson comes back at screen 4 with the "Offline Mode" banner), answer screen 4 offline, then reload again offline and land on screen 5. The "wait until saved for offline" step is now a shared helper in e2e/lessonSteps.ts (also used by the animation offline test, which now also checks the page itself is saved). The new test found a real first-visit gap, now fixed: a build file that starts downloading before the service worker takes control of the page is not seen by the worker, and if it finishes after the page's "save for offline" message it is not in that message's file list either, so it was never saved (here, the catalog page's code, which the app preloads in the background at a random moment; 2 failures in about 42 runs). components/pwa/saveForOffline.ts now watches each finished download, and when a build file bypassed the worker (its `workerStart` is 0) it sends the save message again with the full file list (at most once per half second); PWARegister starts this watcher. No service-worker change. After the fix: 114 completed runs at 375px and 1280px with no missing file (the only failures were click timeouts while the machine was busy; 60 of 60 passed when run one at a time). P16-U06 stays open for the signup, clear-data and 404 tests.

## 2026-12-04: README (P16-U02)

Added README.md for handover: what the site is, how to run it (development and the production setup), the checks to run before a pull request, where things live, how to write a course, how deploys work (merge to main, Cloudflare Workers Builds, previews on pull requests), and which docs to read. Docs only. P16-U02 is marked FIXED in the (git-ignored) findings register.

## 2026-12-04: Smoke tests for signup, clearing local data and 404 pages (rest of P16-U06); test server no longer loads local secrets

New e2e/smoke.spec.ts, at 375px and 1280px: (1) signup: a refusal shows a clear error, keeps the name and email, and clears both boxes ("Try Again"); a success sends exactly one request, disables the button while sending ("Joining..."), shows "You have joined the pilot.", and is remembered on the phone (finishing the lesson again shows the joined message, not the form); (2) "Clear local data" turns an in-progress course back to "Not started, 0%" (also after a reload) and the lesson starts again from screen 1; (3) an unknown course, lesson or page returns 404 with "Return to Course Catalog" leading home.

INCIDENT (fake data, no personal data): while writing the signup test, up to 5 test signups (name "Test Learner", email test.learner@example.com) were probably sent to the real pilot roster. Cause: Wrangler loads secrets from the local `.env.local`, which holds the real webhook, so the local test server could reach the roster; the Playwright config's comment said it could not. CI was never affected (no `.env.local` there). Fixes: playwright.config.ts now starts the test server with `CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV=false` and never reuses an already-running server; the signup test answers every signup request inside the browser, so it never reaches the server. Verified: across 30 smoke-test runs the test server loaded no secret and received no signup request. Owner to delete the test rows from the roster sheet. docs/RUNBOOK.md notes that a local `npm run start` still posts real signups. P16-U06 is marked FIXED in the (git-ignored) findings register.

## 2026-12-04: P14 launch gate re-run

Decision: NO-GO today, close to GO WITH ACCEPTED RISKS for the closed pilot (report in the git-ignored docs/audits/2026-12-04_P14_launch_gate.md). Since 2026-11-24 most blockers are fixed or accepted in writing; checked live today: HTTP to HTTPS 301 and HSTS, Dependabot alerts and security updates on, secret scanning and push protection on, required CI on main, 3 UptimeRobot monitors up with email and phone-app contacts, SPF present. Still open: one critical Dependabot alert (`cross-spawn`, development-only; fix in Dependabot PR #97, needs owner approval); the test rows from 2026-12-04 in the roster; no runbook drill, roster backup, usage alert or confirmed phone test alert; MFA on Google, UptimeRobot and ImprovMX unconfirmed; no DMARC (needed before emailing the list). First visit to a lesson measured at 281 KB on the live site against the 200 KB rule (P16-R02). Proposed for owner acceptance for the pilot, review 2027-01-31: P16-R02 (size), P16-R03 (audio stub, unreachable: no lesson uses audio), P16-P07/P08 (manual export and deletion, with three runbook lines), no access register. Register updated: P16-S01 and S10 FIXED, P16-P01 to P03 recorded as accepted, new P14-01 and P14-02.

## 2026-12-04: Launch gate items P14-01 and P14-02 closed

Merged Dependabot PR #97 (`cross-spawn` 7.0.6 to 7.1.2, lockfile only; CI green); GitHub now shows 0 open Dependabot alerts. The owner deleted the test rows from the roster (owner-stated). Remaining gate steps are the owner's: runbook drill and contacts, UptimeRobot test alert to the phone, roster backup and restore, MFA confirmation on Google, UptimeRobot and ImprovMX, Cloudflare usage alert and rate-limit rule, and the four written acceptances.

## 2026-12-04: Use AI Tools Well expanded to eight lessons

Four lessons became eight, in three chapters (Know the Tool, Get Useful Answers, Stay Accurate and Safe), about 45 minutes. New: Choosing and Setting Up a Tool (safe download, free-plan limits, age rules, the training setting by name, temporary chat where there is no setting, data use), Keep the Conversation Going (follow-ups, own language, same chat or new chat, a practice chat), Everyday Jobs AI Helps With (learn then quiz, summarise, draft, plan, translate, a photo of a letter with the "cover your details first" guard), Using AI Honestly and Fairly (ask your school, disclose AI help, bias with the meal-plan example, course wrap-up). Kept lessons improved: every lesson ends with a "Try this today" line; Checking the Answer replaces its matching screen with a tap-to-inspect chatbot reply (wrong date, invented link, made-up fee, health claim); Using AI Safely adds photo cards (receipt, ID card, bank statement) and one screen on AI scams with a pointer to Spot Scams, and its wrap-up moved to the last lesson. Kept lessons keep their addresses, so finished-lesson records stay; anyone part-way through one of the four kept lessons restarts it. Outline and the owner's fact-check (tools, ages, setting names): docs/course-drafts/use-ai-well-outline.md.
- VERIFIED: type check, lint, 262 unit tests, build with content validation, 66 browser tests; lessons 2, 4 and 6 viewed at 375px and 1280px with no console errors.
- UNVERIFIED: the tool facts (owner-supplied, not checked by me); the 45-minute estimate (not timed); the new text needs the owner's read-through.

## 2026-12-04: Chat screens show the right icon

Conversation screens always showed a phone icon, even for text chats and the AI chatbot. Each conversation now says its channel in the lesson file (`channel`: call, message, app or chatbot; required by the schema) and shows a matching icon: phone, speech bubble, phone screen or robot. 9 screens updated: 1 call, 6 message, 1 app, 1 chatbot.
- VERIFIED: type check, lint, 262 unit tests (schema test rejects a missing or unknown channel), build, 66 browser tests; the chatbot screen viewed at 375px and 1280px with no console errors.

## 2026-12-04: "Guess the Next Word" animation (Use AI Tools Well lesson 1)

New animation screen after "A Very Fast Guesser": a question on a phone, bars scoring the likely next words (Abuja 92%, Lagos 6%, Kano 2%), the answer written one word at a time, then a question with no likely answer where the chatbot still picks one and a "Made up" stamp appears. Four captions; same player as the card swap (46 KB, downloaded only on Play, kept offline; reduced motion steps through the four moments as stills). Generated by scripts/animations/next-word.py using a new helper file, scripts/animations/lottie_kit.py (card-swap.py keeps its own copy and is unchanged). Animation file 26.6 KB; lesson 1 restarts for anyone part-way through it. Course size figure 105 to 135 KB. Plan and approved stills for all six AI animations: docs/course-drafts/use-ai-well-animations.md and use-ai-well-stills.html.
- VERIFIED: type check, lint, 262 unit tests, build with content validation (markers match captions), 66 browser tests; played at 375px and 1280px, stepped with the arrows, no console errors.
- UNVERIFIED: reduced-motion playback viewed by eye (the player's existing still-step mode is used unchanged).

## 2026-12-04: "The Voice on the Phone" scene (Use AI Tools Well lesson 7)

New scene screen in Using AI Safely, after "AI Used Against You": four pictures drawn from the approved stills (D1 to D4). Emeka posts a short voice note online; a scammer uses AI to copy his voice; you get a call in his voice asking for 50,000 naira now; you hang up, call him back on his saved number, and he never called. Plain SVG frames in the lesson file, no download. Lesson 7 restarts for anyone part-way through it. Course size figure 135 to 142 KB.
- VERIFIED: type check, lint, 262 unit tests, build with content validation, 66 browser tests; scene stepped with the arrows at 375px and played at 1280px, no console errors.
- UNVERIFIED: reduced-motion playback viewed by eye (the scene widget's existing behaviour is used unchanged).

## 2026-12-05: "Cover It First" scene (Use AI Tools Well lesson 5)

New scene screen in Everyday Jobs AI Helps With, after "Ask About a Photo, Safely": four pictures drawn from the approved stills (C1 to C4). Mama Ngozi's council letter shows her name, NIN and phone number; she lays a strip of paper over them; the photo frame takes in only the letter's words; the chatbot explains it and she confirms with the council office. The chatbot's reply in the last picture was shortened to "New market fee from March." so its bubble fits inside the phone (fixed in docs/course-drafts/use-ai-well-stills.py). Plain SVG frames in the lesson file, no download. Lesson 5 restarts for anyone part-way through it. Course size figure 142 to 149 KB.
- VERIFIED: type check, lint, 262 unit tests, build with content validation, 66 browser tests; scene stepped with the arrows at 375px and played at 1280px, no console errors.
- UNVERIFIED: reduced-motion playback viewed by eye (the scene widget's existing behaviour is used unchanged).

## 2026-12-05: "The Chat Remembers" animation (Use AI Tools Well lesson 4)

New animation screen in Keep the Conversation Going, after "Same Chat or New Chat?", drawn to match the approved stills (B1 to B4). Mama Ngozi's vague request gets a long, formal draft; her follow-up "Shorter and friendlier, please." shrinks it to a short message; a homework question in the same chat gets fabric words mixed into the maths; a new chat gives a clean answer. Four captions; same player as the other animations (46 KB, downloaded only on Play, kept offline). Generated by scripts/animations/chat-remembers.py, which checks every chat bubble fits inside the phone. That check found two approved stills too wide, fixed here and in docs/course-drafts/use-ai-well-stills.py: the first request now wraps onto two lines (same words, as quoted in the lesson) and the reply reads "New Ankara fabrics, Shop 12!". Animation file 40.6 KB, above the plan's 20 to 35 KB estimate and well under the 200 KB lesson limit. Lesson 4 restarts for anyone part-way through it. Course size figure 149 to 191 KB.
- VERIFIED: type check, lint, 262 unit tests, build with content validation (markers match captions), 66 browser tests; played at 375px (all four moments seen), stepped with the arrows, viewed at 1280px, no console errors.
- UNVERIFIED: reduced-motion playback viewed by eye (the player's existing still-step mode is used unchanged).

## 2026-12-05: "The Plan That Did Not Fit" scene (Use AI Tools Well lesson 8)

New scene screen in Using AI Honestly and Fairly, after "When Answers Do Not Fit" and before the meal-plan question: three pictures drawn unchanged from the approved stills (E1 to E3). Mama Ngozi's first plan lists foods that are costly or hard to find in her market; she asks again with her city, budget and market foods; the new plan (beans and plantain, garri and soup, rice and stew) fits. Its bonus fact adds a second kind of bias (unfair assumptions about people) so it does not repeat the question's bonus fact. Plain SVG frames in the lesson file, no download. Lesson 8 restarts for anyone part-way through it. Course size figure 191 to 196 KB.
- VERIFIED: type check, lint, 262 unit tests, build with content validation, 66 browser tests; scene stepped with the arrows at 375px and played at 1280px, no console errors.
- UNVERIFIED: reduced-motion playback viewed by eye (the scene widget's existing behaviour is used unchanged).

## 2026-12-05: "Where Did This App Come From?" scene (Use AI Tools Well lesson 2)

New scene screen in Choosing and Setting Up a Tool, after "Tolu Picks a Chatbot": three pictures drawn unchanged from the approved stills (F1 to F3). A forwarded message offers a free AI app as a file; the fake app asks for a Google password and a WhatsApp code; Tolu searches her phone's official app store instead and checks the maker's name. The first two captions describe the trick in general, because the lesson's story has Tolu find the file on a website, not in a forwarded message. Plain SVG frames in the lesson file, no download. Lesson 2 restarts for anyone part-way through it. Course size figure 196 to 201 KB (the whole course; the 200 KB limit is per lesson). This completes the six planned Use AI Tools Well animations (A to F).
- VERIFIED: type check, lint, 262 unit tests, build with content validation, 66 browser tests; scene stepped with the arrows at 375px and played at 1280px, no console errors.
- UNVERIFIED: reduced-motion playback viewed by eye (the scene widget's existing behaviour is used unchanged).

## 2026-12-05: Nothing touches an edge (drawing spacing rule and check)

Owner report: in the "Guess the Next Word" poster the question bubble touched the phone screen's edge. The old check only measured text inside shapes. New build check `findCrowdedShapes` (lib/svgLabelFit.ts): every box or dot keeps at least 6 units from the edge of the box it sits in; only a bar spanning the full width or height (a header) may lie flush; outlines and details on small drawn objects (a bank card) are skipped. New lib/lottieFrames.ts draws the settled frame of each animation moment as SVG so the same label and spacing checks run on animations (parent layers followed; fails closed on unreadable layers). Both run in the content schema, so the build fails on any crowding.

The check found and I fixed: the "Guess the Next Word" question bubble (phone widened to the size of the other chat drawings, in the poster and all four moments); the learner's own chat bubbles sat 3 units from the right edge but replies 7 from the left (moved in, in "The Chat Remembers" and "Cover It First"); both bubbles in "The Voice on the Phone" picture 3, one crossing the phone's sides (phone widened); the last row of the tap-to-inspect reply in Checking the Answer touching the bubble's bottom (bubble made taller). The stills generator and approved stills page are updated to match. Rule written in docs/COURSE_CHECKLIST.md (Visuals, Before publishing) and docs/DESIGN.md 4.3. Only pictures changed, no screens were added or moved, so nobody part-way through a lesson restarts. Course size figure 201 to 200 KB.
- VERIFIED: type check, lint, 274 unit tests (12 new: the reported bubble, each exception, animation frames, parent layers, missing parent), build with content validation; browser tests 65 of 66 on the first run, the failure a 30-second timeout in the catalog accessibility scan on a cold start, which passed (6 of 6) when re-run alone; fixed stills viewed zoomed at 1280px; "Guess the Next Word" poster and two moments viewed at 375px, no console errors; inspect reply drawing viewed.
- UNVERIFIED: the check cannot see paths or deliberate overlaps, so those still need an eye on each change.

## 2026-12-05: How APIs Work expanded to six lessons

Owner-approved outline (docs/course-drafts/how-apis-work-outline.md). The one-lesson tutorial is now a course of 6 lessons in 3 chapters, about 35 minutes, still code-free: What an API Is (lesson 1 kept; new lesson 2 "APIs Hiding in Your Day" with a four-picture payment scene from shop to payment service to bank and back); Inside a Request and a Reply (new lesson 3 "Reading a Request" with a tap-to-inspect request card and the methods GET, POST, PUT/PATCH, DELETE; new lesson 4 "Reading a Reply" with status code families, 201/400/403/429/503, a conversation reading Kemi's failing checkout, and reading JSON); Use APIs Safely and Well (new lesson 5 "Keys and Permissions": keys as passwords, test and live keys, what to do when a key leaks, permission screens, removing connected Google apps, rate limits; new lesson 6 "Connect Apps Without Code": trigger and action, webhooks, Zapier and Make, reading a developer page). New made-up characters Kemi and Dayo. Every new lesson has a drawing built to the spacing rule and a "Try this today" line in its recap; lesson 1's recap gained one too.

Lesson 1's screens are unchanged, so nobody part-way through it restarts. The course type changed from tutorial to course; summary, overview, finish card (now pointing to Use AI Tools Well), tags kept, time 8 to 35 minutes, size figure 42 to 80 KB (the old figure was out of date). Facts checked against Paystack and Flutterwave developer docs (test and live keys, webhooks), MDN and the HTTP status code registry, Google Account help (removing connected apps) and the Zapier and Make pricing pages (free plans exist; no figures used, because plans change).

The last lesson's completion label said "Tutorial Completed" for every course; it now says "Course Completed" for courses (components/player/LessonCompletionView.tsx). Browser tests: lesson 1 now ends with "Lesson Completed", a Next lesson link to lesson 2 and 17% in the catalog; the course-end checks (finish card, "Course Completed", accessibility scans of the finish card and completion screen) moved to two new tests that play the last lesson (owner-approved).
- VERIFIED: content validation (all label and spacing checks), type check, lint, 288 unit tests, build, 70 browser tests at 375px and 1280px (4 new: the course's last lesson ends with the finish card and "Course Completed", with accessibility scans); lesson 2's payment scene stepped through all four pictures at 375px; every new drawing viewed zoomed at phone width; lessons 3 and 6 viewed at 1280px; the conversation screen in lesson 4 viewed at 375px; no console errors.
- Fixed on sight (the check cannot see paths): arrows in the payment scene and the lesson 6 flow sat 2 units from their boxes, now evenly spaced; the status code tiles had a 4-unit gap between rows and 12 between columns, now 12; the JSON card had a large empty right side, now centred on its text.
- UNVERIFIED: every screen of lessons 2 to 6 read through by a first-time learner (the browser tests walk lesson 1 and lesson 6 only); owner fact-check of the new text.

## 2026-12-07: Copy prompt card on reading screens

Built first, as its own task, for the coming "Use AI at Work" course (outline v2 in docs/course-drafts/use-ai-at-work-outline.md, owner-reviewed). A reading screen can now carry one `prompt` (plain text, up to 600 characters, line breaks allowed, no ** or backticks; checked by the content schema). It shows under the paragraphs as "Prompt to try" with a Copy prompt button (components/widgets/PromptCard.tsx, lib/copyText.ts). Copying uses the browser's clipboard; if the clipboard is missing, refuses or does not answer within 2 seconds, the prompt is selected and an amber message says how to copy it by hand on a phone or a computer. Both results are announced to screen readers and pair colour with an icon. First real use: the quiz prompt in Use AI Tools Well "Everyday Jobs AI Helps With" ("Learn, Then Get Quizzed"); only text changed on that screen, so nobody restarts. No new packages; the site's Permissions-Policy does not block the clipboard. Rule added to docs/COURSE_CHECKLIST.md; style recorded in docs/DESIGN.md 5.2.

Also: .git/config had been corrupted (binary junk in its last lines, written during the PR 121 merge), which stopped git. With the owner's approval it was backed up to .git/config.corrupt-backup and the one damaged line restored; `git fsck` found no problems.
- VERIFIED: type check, lint, 295 unit tests (7 new: the copy helper works, is missing, refuses, throws, times out; the schema accepts and rejects prompts), build with content validation, 76 browser tests at 375px and 1280px (6 new: the exact prompt reaches the clipboard, the button is at least 44px, with copying blocked the prompt is selected and the message shows, accessibility scans before and after copying); the card viewed at 375px and 1280px in the built-in browser (which blocks copying, so it showed the fallback), no console errors.
- UNVERIFIED: copying on a real Android phone browser (the browser tests use Chromium's phone emulation).

## 2026-12-07: New course "Use AI at Work: Real Tasks, Done Safely"

Written from the owner-reviewed outline v2 (docs/course-drafts/use-ai-at-work-outline.md, now committed). 7 lessons in 3 chapters, about 40 minutes, 69 KB: Ground Rules (lesson 1: workplace rules, work versions of AI tools that the employer can still see, what never goes in under the Nigeria Data Protection Act 2023 "or the equivalent in your country", and the safe swap with placeholders such as [Customer A]); Writing Tasks (lesson 2: the angry-client reply, tone, invented promises and sounding like yourself, with a three-turn chatbot conversation; lesson 3: notes into minutes, a tap-to-inspect check of four AI-written minute lines, and a 12-page circular cut to five points with page references; lesson 4: matching a CV to an advert, spotting inflated lines in Femi's cover letter, interview practice); Numbers, Plans and Your Business (lesson 5: describing columns instead of pasting data, SUM, SUMIF and IF, testing on a few rows, #NAME?, #VALUE!, #REF! and curly quotes; lesson 6: a season checklist, a price list message, WhatsApp Business quick replies and checking prices and claims; lesson 7: saved prompts, the 30-second check, when not to use AI). Made-up characters Chidi (Lagos), Aisha (Kano) and Femi. Every lesson has at least one copyable prompt card, a "Use it today" line in its recap, and no more than two question screens in a row. Use AI Tools Well's finish card now points to this course and mentions it in its next steps (two-line text change, nobody restarts).

Facts checked before writing: Microsoft 365 Copilot with a work account does not train on prompts but keeps them for the organisation's admins; ChatGPT Business, Enterprise and Edu data is not used for training by default; NDPA 2023 and the NDPC; WhatsApp Business quick replies (typed with /); SUMIF argument order.
- VERIFIED: content validation (all label, spacing and schema checks), type check, lint, 305 unit tests (the new course runs through the existing per-course checks: teach-first, text size, payload size), build, 76 browser tests at 375px and 1280px; all 7 drawings viewed zoomed; lesson 3's tap-to-inspect minutes viewed at 375px and lesson 6's price list phone at 1280px in the built-in browser, no console errors.
- Fixed on sight: the checklist boxes and the 13px labels failed the build checks and were resized; the minutes rows had 4-unit gaps (now 8), the spreadsheet grid sat off-centre and the price list bubble had uneven gaps (now even).
- UNVERIFIED: every screen read through by a first-time learner (no browser test walks this course); owner fact-check of the published text; copying the prompts on a real Android phone.

## 2026-12-14: Owner feedback on Use AI at Work, part 1 (top bar, choice marks)

Owner tested the course. Fixed:
- The course page's about text no longer says pilot learners asked for the course; new course checklist rule: course text never mentions how or why a course was made (PR 126).
- The lesson top bar was 95% white and its blur class (`backdrop-blur-xs`) does not exist in Tailwind 3.4, so question text showed through it on the owner's phone. Now solid white (PR 127). The same no-op blur classes remain in the lessons drawer, clear-data modal and offline toasts (separate task).
- Choice questions: after Check, every option the learner picked says "Right pick" or "Not one of the answers" ("Not the answer" for single choice), with an icon and the DESIGN.md correct/incorrect colours. A wrong multi-select answer adds one line such as "You found 1 of the 3 answers. 1 of your picks is not an answer." (lib/choiceMarks.ts). Missed answers are not shown yet, so the retry is still a real try; showing them from the second miss comes with the retry change (part 2). Option buttons now report aria-pressed.
- VERIFIED: type check, lint, 311 unit tests (6 new for the marks and wording), build, 80 browser tests at 375px and 1280px (4 new: marks and counts on a wrong multi-select answer, and an accessibility scan of the marked options); the owner's exact case viewed at 375px and 1280px in the built-in browser, no console errors; independent review found no correctness problems.
- UNVERIFIED: the marks on a real Android phone.

## 2026-12-14: Owner feedback on Use AI at Work, part 2 (a missed question comes back until right)

Owner missed a question twice and could still end the lesson. Owner-approved change to the OWN-01 rule (one retry per question):
- A missed question comes back 3 screens later, again and again, up to 4 tries in all (MAX_ATTEMPTS_PER_SCREEN 2 to 4). After the 4th miss the learner moves on with the answer shown, so every lesson still ends (the OWN-01 guarantee).
- From the second miss the screen shows what was right: choice marks missed answers ("Missed: one of the answers" / "The right answer"), fill-in-the-blank shows "The right answer: X", chat screens show "Best reply" under each weaker reply. Swipe results now always say the right value on a wrong card. The panel says "The screen now shows what was right." A first miss still shows only the learner's own picks, so the first retry is a real try; looking back with the back button never shows an answer whose first retry is still to come.
- A copy already waiting is not queued again (a reload with the feedback open, or re-answering after going back); such a repeat miss counts as a second miss.
- The lesson progress bar and the catalog percentage count lesson screens, not retries, so a retry never moves them back.
- The retry badge says "Try again: you missed this earlier" (was "Second try").
- VERIFIED: type check, lint, 320 unit tests (the 3 "comes back once" tests replaced by tests of the new rule, plus tests for the reveal, the reload guard and both percentages), build, browser tests: full run 79 of 80 (one timing failure in an unchanged desktop test), then the lesson and accessibility specs twice over at 375px and 1280px after the review fixes, 108 of 108; new browser test: miss, miss again with the answer shown, then right and the lesson ends. Each reveal (multi-select, chat, fill-in-the-blank, swipe) viewed in the built-in browser at 375px, fill-in-the-blank also at 1280px, no console errors. Independent review: 2 logic findings (review mode showed the answer early; a repeat miss at the same place did not show it) and 1 wording finding fixed.
- UNVERIFIED: on a real Android phone.

## 2026-12-14: How APIs Work review, part 1 (facts)

Owner read-through report on How APIs Work; every claim checked against the lessons, the code and official docs (Paystack, Flutterwave, Zapier, Make), then re-checked by a second agent. Fixed:
- Lesson 1: 401 means the key or login is "missing or wrong" (matches Lesson 4); its tutor note no longer says "not allowed in" (that is 403). 404's match answer no longer uses "endpoint" (taught in Lesson 3) and covers missing items; "500 Server Error" is now "500 Internal Server Error".
- Lesson 2 drawing: the shop asks the payment service to "Start a ₦25,000 payment." instead of "Charge this card", since the shop never sees card details.
- Lesson 3: Dayo's customer app no longer carries a secret key (anything in a phone app can be copied out). The header carries the customer's login token, explained on the Headers and Body screen; the tutor note says a shop's own secret keys stay on its server. The request drawing shows "Login token" and the body's curly brackets. Lesson 4's 401 chat turn and Lesson 5's tutor example follow.
- Lesson 5: payment services give a public key (checkout page, safe to show) and a secret key (server only); the lesson is about the secret key. A leaked key: make a new one and switch the old one off at once (some dashboards ask when the old key should stop working). "Bank PIN" is now "password".
- Lesson 6: free plans differ (Zapier: one trigger and one action, no webhooks; Make: longer flows, every step counts including the trigger), with no plan numbers; webhooks may be paid on some tools. The finish card says one trigger and one action works on every free plan.
- Every screen id is unchanged, so nobody loses their place.
- Not done, by agreement: skipping outline boxes in the label check (would weaken it), moving the 12px check (CI already enforces it), an orphan-file check (all Spot Scams files are real chapters), comma changes (no house rule).

## 2026-12-15: How APIs Work review, part 2 (teaching)

- Lesson 1: title "What Is an API?" (was "Understanding APIs & Data Exchange"); no more "tutorial" wording; key terms are the ones it teaches (API, Client and Server, Request and Response, JSON, Status Codes); a JSON glossary entry where JSON first appears; the waiter drawing has return arrows; the diagram screen now sits between the choice and swipe questions, so no more than two questions run in a row.
- Lesson 2: the food delivery question's wrong answers are plausible mistakes (building maps and payments from scratch; downloading menus and the map once).
- Lesson 3: the last question asks where the order's shoes and size travel (the body), instead of repeating GET.
- Lesson 4: the JSON reply shows "currency": "NGN" and the screen says the amount is in whole naira; the "How Much Was Paid?" question quotes the reply itself, so it stands on its own after a retry.
- Lesson 5: the swipe screen is "Keys and Permissions: True or False?" (was "Safe or Risky?" above True/False buttons).
- Lesson 6: the flow-order question's new wrong answer is a plausible wrong order (the webhook last), not a bank password.
- Every screen id is unchanged. A pure reorder keeps a learner's saved place (they finish in the old order); only adding, removing or renaming a screen restarts them.

## 2026-12-15: How APIs Work review, part 3 (course checklist)

- docs/COURSE_CHECKLIST.md, from the owner's review: every question screen stands on its own (a missed question comes back after other screens); a screen's title matches its answer buttons (no either/or title above True/False; yes/no titles are fine); wrong options sound plausible to someone who skipped the reading (choice, chat, word banks and swipe statements); fact-checking covers free-plan limits of any tool shown and security realism in simplified stories.
- Corrected the checklist: reordering screens or changing their text keeps a learner's place; only adding, removing or renaming a screen id restarts them (checked in lessonProgress.ts restorePlayerPosition).
- The "three existing courses were concept tests" note moved out of the reusable checklist into docs/PROJECT_PLAN.md (Decision 6).
- Nine swipe screens had either/or titles above True/False buttons; renamed to "<topic>: True or False?" (Spot Scams lessons 1, 3, 5 and 9; Use AI Tools Well lessons 1, 3, 4, 5 and 8). Titles only; screen ids unchanged.

## 2026-12-15: How APIs Work review, part 4 (content checks)

- Swipe card explanations may not open with a verdict such as "True!" or "False!" (the card already shows it); "true" and "false" join the shared verdict list, so the same applies to every answer explanation.
- A reading screen's audio clip settings are checked as strictly as the rest (an unknown setting fails). Reading screens with no paragraphs stay allowed.
- The drawing label check reads XML entities (&amp;, &lt;, &#8358;) as the characters they show, so they no longer cause false "label too wide" failures; nested-tag detection still runs on the raw text.
- The build fails if a lesson file plus its animation files is over 200 KB (lib/content.ts checkLessonSize).
- A test (lib/pacingContent.test.ts) checks every lesson has no more than two question screens in a row; the checklist rule now covers all courses. Use AI Tools Well lessons 1 and 2 had four in a row; reordered (no screen added or renamed, so saved places are kept), checked that no question moved ahead of what it needs: lesson 1 is now reading, swipe, match, animation, choice, fill-in; lesson 2 is reading, choice, swipe, diagram, match, fill-in.
- Already covered, no change: lesson files missing from course.json already fail the build (checkCourseFiles); the 12px drawing text rule is enforced by lib/textSize.test.ts in CI.

## 2026-12-15: How APIs Work review, part 5 (opening card while the place loads)

- The lesson page now opens on its opening card straight away (it is in the page's HTML, so it shows before any script arrives) instead of a blank "Restoring your place..." screen. Start shows "Checking your place..." and waits until the saved place has been read, so a tap cannot race the restore. A mid-lesson reload still lands on the saved screen; focus is not moved when it does.
- If storage fails, is blocked or stays locked: after 3 seconds Start unlocks and the "progress could not be saved" warning shows on the opening card (lib/db.ts openWithTimeout gives up on an open that never answers after 5 seconds, so later saves fail with the warning instead of waiting forever). The 8-second "Taking longer than usual" hint and Reload link stay for pages whose scripts never arrive.
- Tests: lib/db.test.ts (open timeout, late connection closed); e2e: the page before scripts run shows the card with Start waiting; storage that never answers unlocks Start with the warning. Checked in the built-in browser at 375px and 1280px, where the pane's own storage is stuck, so it showed the real fallback.

## 2026-12-15: Unused blur classes removed

- Removed `backdrop-blur-xs` (clear-data box, both offline messages) and `backdrop-blur-2xs` (the side drawer). Neither class exists in Tailwind 3.4, so the build never made a rule for them: they did nothing. No change on screen. This closes the follow-up from PR 127.

## 2026-12-15: The last lesson no longer claims 100% when earlier lessons were skipped

- The completion screen of a course's last lesson always said "Course Completed • 100% Progress", and the finish card said "You finished the course", even when that was the only lesson done. Both now use the course share saved when the lesson finishes (usePlayerMachine `coursePercentage`): at 100% they say "Course Completed • 100% Progress" and "You finished the course"; below it, "Lesson Completed • N% of course done" and "You reached the end of the course".
- Tests: the existing last-lesson browser test (only lesson 6 played) now expects "17% of course done"; a new one marks lessons 1 to 5 done first and expects "Course Completed • 100% Progress" and 100% in the catalog. The storage seeding used by the lessons-list test moved into a shared helper (e2e/lessonSteps.ts `seedFinishedLessons`) so both tests use it.

## 2026-12-15: minimatch dev update merged (Dependabot PR 122)

- minimatch 11.0.9 to 11.0.10, only in package-lock.json, used inside the TypeScript ESLint parser (development only, never shipped to learners). CI had passed; package.json and the lock file had not changed on main since, and the lock's checksum matches the npm registry. No open Dependabot alerts after the merge.

## 2026-12-15: Screen sweep fixes (diagram words, phone progress bar, course label, hint)

- Viewed every screen of Spot Scams lessons 2 to 4 and all 8 Use AI Tools Well lessons at 375px and 1280px (196 screens): no sideways scroll, no text near an edge, no console errors. Four small problems found and fixed:
- Diagram words: when one box was picked the others faded whole, leaving their words at 2.2 to 2.8:1 contrast. Now only the shapes fade (app/globals.css), and the 17 green diagram words that were 4.57:1 even unfaded use green-800 `#166534` (14 lesson files, text colour only). Lowest measured now 5.09:1. New content test lib/diagramContrast.test.ts checks every diagram, full and faded; checklist rule added.
- Phone progress bar: lessons with 9 or 10 screens squeezed the steps into slivers beside the back arrow. Below 640px the bar is now one continuous fill (components/player/PlayerNavBar.tsx); wider screens keep the steps.
- Course name and "Lesson x of y" ran together ("USE AI TOOLS WELL LESSON 1 OF 8"): a dot now ends the course name, so a wrapped label never starts with it.
- Diagram unlock hint said "other 3 steps" on warning signs and habits: now "Tap the other 3 above to unlock Continue."
- Tests: e2e "a picked diagram box fades the other shapes but not their words; phones show one progress bar" (both widths).

## 2026-12-15: Animation and scene drawings capped on wide screens

- On a laptop the animation and scene drawings stretched to the full column (about 624px wide), so the Play row sat below an 800px window. They now stop at 448px, centred in their frame, the same cap as diagrams (components/widgets/AnimationWidget.tsx, SceneWidget.tsx). Phones are unchanged (327px).
- Measured all 8 animation and scene screens in every course: at 1280px the drawing is 448px and the controls end at 703px (inside 800px); at 375px the drawing is 327px. No sideways scroll, no console errors.
- Test: the animation browser test now checks Play is in view without scrolling at 1280px.

## 2026-12-15: UptimeRobot alert test passed

- The owner confirmed 2FA on UptimeRobot.
- Alert test: the home page monitor's keyword was set to text not on the page, then put back. The down alert (14:43 UTC) and the up alert (14:50 UTC) were both delivered to the UptimeRobot Android app and to email (UptimeRobot shows 4 of 4 delivered; the owner saw the down alert on the phone). The keyword is back to `Learn with Asejik` and the monitor is up.
- docs/RUNBOOK.md: monitoring section no longer says the monitors are not live; the test is recorded.

## 2026-12-15: Use AI at Work review fixes (content)

Owner review of Use AI at Work, checked point by point first. Screen ids unchanged, so nobody loses their place.
- Lesson 1: work versions "usually" do not train on chats by default and the employer "may" see or keep them (OpenAI and Microsoft business-data pages; admin access confirmed for Microsoft only). The example phone number is now 0800 000 0000.
- Lesson 2: the chatbot drafts use [Client] and [Your name], matching the lesson 1 placeholder rule; the last step fills every bracket; instruction says "best next move". "Stiff, foreign office style" is now "stiff template phrases". Picture boxes moved up 4 units (gaps 12 and 12, were 16 and 8).
- Lesson 3: the minutes check shows Chidi's notes in its instruction, so it works when it comes back as a retry. Fill-in options are figure, tone, length, layout.
- Lesson 4: remove referees' details too before pasting a CV; clearer "cost you the offer" line.
- Lesson 5: C2:C200 explained in the paragraph; the hand test includes a Bala Foods row, so it proves SUMIF leaves other customers out.
- Lesson 6: the three price-list prompts are closer in length and all plausible; a realistic wrong answer replaces "send it as it is"; "in two taps" is now "in seconds".
- Lesson 7: the checking prompt runs before real details go back in, with "private details replaced" in both brackets and a note that your own reading still comes last; the toolkit lists the cover letter and busy-season plan prompts; fill-in options are brackets, dates, numbers, names.
- Not changed: the "OK to Paste?" title (a yes/no title is allowed by the checklist); #ERROR! for curly quotes in Google Sheets (not confirmed from a source).

## 2026-12-15: Completion screen, picture labels and small UI fixes

From the same Use AI at Work review.
- Completion screen: Next lesson and Return to Course Catalog now sit right after the key terms, above the feedback and signup cards, so they show without scrolling at 375px and 1280px (components/player/LessonCompletionView.tsx). The e2e completion test checks this.
- Screen readers: all 48 lesson drawings that had no description now have role='img' and an aria-label (all four courses). New test lib/svgLabel.test.ts fails any drawing without both. Course sizes updated (+1 to 2 KB each).
- "Check Answer" is now "Check answer", matching the fill-in screens.
- "on this phone" is now "on this device" on the completion screen, the storage warning and the clear-data box.
- The header's Start learning button no longer wraps on a 320px phone.
- Checked and not changed: the glossary button never included the colon (live button text is "work version"); the "Checking your place" text only runs together when JavaScript is off and the page is read as plain text; a retry keeps the lesson's progress bar full on purpose, and its card says "Try again: you missed this earlier"; the swipe-deck results Continue sits below five result cards that are meant to be read.

## 2026-12-15: Privacy notice consent citation

- The notice said "Explicit Consent (Section 25 of the NDPA 2023)". Checked against the official Act text (ndpc.gov.ng PDF): Section 25 is the lawful basis, with consent at 25(1)(a); Section 26 is "Consent" (its conditions); Section 35 is "Withdrawal of consent"; "explicit consent" appears only for sensitive personal data. The signup collects a name and email, which are not sensitive, with an unticked box.
- The notice now reads "Consent, under Section 25(1)(a) of the NDPA 2023 and on the terms in Section 26. You can withdraw it at any time (Section 35)." docs/privacy/PRIVACY_NOTICE_DRAFT.md matches. No change to what data is collected or how. Notice version 3, 15 December 2026 (page says "Last updated: December 2026").
- The repeated HEAD request seen in the browser is Next.js checking a link's page exists before prefetching (next/dist/client/components/segment-cache/cache.js). It is not our code and needs no change.

## 2026-12-16: Use AI Tools Well scene uses clearly fake numbers

- The "Cover It First" scene (lesson 7, screen l5-s4b-scene) drew a realistic phone number (0801 234 5678) and a 10-digit NIN (12345 67890) on Mama Ngozi's letter. Now "0800 000 0000", matching the work course, and "00000000000" (11 digits, as a real NIN has). All three scene pictures changed; screen ids unchanged.
- Checked: content validation, type-check, lint, 411 unit tests, build. Browser at 375px and 1280px: text inside the card and under the paper strip, no sideways scroll, no console errors.

## 2026-12-16: Removed the old AI course stills page

- Deleted docs/course-drafts/use-ai-well-stills.html, the approval page for the Use AI Tools Well drawings. It was never shipped and still showed the old realistic phone number and NIN.
- docs/course-drafts/use-ai-well-stills.py, which writes that page, now uses 0800 000 0000 and 00000000000, so a rerun matches the lesson. The note in use-ai-well-animations.md now points to the script.

## 2026-12-16: Use AI Tools Well tool facts rechecked

- Rechecked lesson "Choosing and Setting Up a Tool" against the official help pages. Three claims were out of date:
  - Gemini's training setting is no longer "Keep Activity". It is now "Chat content including text & uploads", under Gemini History (Google help: Manage & delete your history in Gemini Apps).
  - Copilot's new app (from 18 August 2026) shows no training switch on its privacy page, so the lesson no longer names one for Copilot. Copilot is still listed as a chatbot to try.
  - Free plans: ChatGPT Free now allows unlimited everyday text messages, with separate limits on uploads, images and other tools, and shows when you can try again. Gemini uses limits that reset every 5 hours, up to a weekly cap. Neither documents a switch to a simpler model for free users. The paragraph now says limits are "often on pictures, files and heavier tasks, and sometimes on how much you can use in a few hours", and that the tool "usually tells you when you can try again".
- Still correct: ChatGPT's "Improve the model for everyone"; temporary chats (ChatGPT, Gemini) and Meta AI "Incognito chats"; the 13+ minimum age for all four tools; parent permission under 18 (ChatGPT); fewer features under 18 (Copilot).
- Lesson 2 screens l2-s2 and l2-s4 changed; screen ids unchanged. docs/course-drafts/use-ai-well-outline.md updated to match.
- VERIFIED: content validation, type-check, lint, 411 unit tests, build; both screens viewed at 375px and 1280px with no sideways scroll and no console errors; Google's and OpenAI's free-tier pages reread directly.
- UNVERIFIED:
  - ChatGPT's data-controls page: read by a helper only, because my own visit hit a bot check.
  - Whether Meta AI and its Incognito chat are available in Nigeria. Meta says "limited countries". The owner can check on a phone.

## 2026-12-16: Use AI Tools Well review fixes (content)

Outside review of Use AI Tools Well, checked point by point first. Screen ids unchanged, so nobody loses their place. Course size stays 202 KB.
- Every lesson: screen 1's Tutor button now says "Explain" (lessons 1, 3, 6 and 7 said "Recap" before anything was taught).
- Lesson 1: screen 1 says the chatbot "predicts, or guesses" the next words, so the key term Prediction is taught; a plausible wrong option ("checked the facts before writing") replaces "correct if long enough".
- Lesson 2: Gemini's setting is under Gemini History on the website, or History in the app (Google help, both versions read). Switching training off covers chats from then on, and rating an answer can still share that chat (OpenAI Data controls page, now read directly).
- Lesson 3: points to the "Using AI Safely" lesson by name, not "Lesson 4"; fuller wrong prompts; follow-ups taught on screen 1 before the swipe tests them; the passwords card (not taught yet) became a "write me a message" card; title "Prompt Habits: True or False?"; the format example is now "Write a description of my tailoring shop".
- Lesson 4: "best next move" instruction; reply lengths closer in turns 1 and 3; title "Follow-Up Habits: True or False?"; 'Try again' in single quotes (the card adds its own quotes); "just as reliable" instead of "always as good".
- Lesson 5: the photo bullet says to cover names and numbers first; [square brackets] explained; fuller wrong prompt; title "Everyday Jobs: True or False?".
- Lesson 6: key term Cross-check replaces Hallucination (not in this lesson); the diagram box shows "3. Cross-check" on two lines; a plausible wrong option replaces "the number of paragraphs".
- Lesson 7: photos and screenshots are sent like typed text; an OTP-in-a-bank-message card replaces the obvious password card; the unsafe prompt uses clearly fake details instead of [brackets]; the call asks for ₦50,000 (caption and picture label say naira, bubble widened to fit).
- Lesson 8: "send the same question again" replaces "stop using AI".
- Not changed: a note on Nigeria's data law for under-18s (it places the duty on the company, and the lesson already says some tools need a parent's permission; the Act's text could not be read, only a scanned copy); the "missing closing quote" on lesson 5 screen 1 (present on the live page).

## 2026-12-16: Phone screen count, match taps, scene button names

From the same Use AI Tools Well review (shared player, all courses).
- Phone screen count: the "5/7" count beside the progress bar now shows on phones from 360px wide, so learners see how many screens remain (components/player/PlayerNavBar.tsx). Below 360px only the bar shows: at 320px the bar has 29px, and the count would push the row past the screen edge.
- Match the pairs: after a wrong pair, the two picks were cleared 0.7 seconds later, wiping a tap made in that time, and a new left pick was checked against the old wrong right one at once. The picks now clear straight away; only the "Not quite a match" note stays for 0.7 seconds (components/widgets/MatchPairsWidget.tsx).
- Scene arrows are named "Previous moment" and "Next moment" for screen readers, matching the animation arrows and the scene instruction (components/widgets/SceneWidget.tsx).
- Tests: e2e "after a wrong pair, the next pick starts a fresh pair instead of being cleared" (failed on the old code); the phone progress-bar test also checks the "5/7" count.
- Not changed, checked: the scroll to Continue after a scene's last moment (focus moves to Continue on every question type; at 1280px the panel is fixed and nothing scrolls); the half-second fade between scene pictures (the designed transition, off with reduced motion); the swipe results and opening card (settled in PR 142).

## 2026-12-16: Tutor button says Explain on every first screen

- The first screen of How APIs Work lessons 1 to 6, Spot Scams lesson 1 and Use AI at Work lesson 1 now label their hint "explain" instead of "recap" (text unchanged), matching Use AI Tools Well.
- Screens with no hint text (80 of Spot Scams' 88 screens, including the first screen of lessons 2 to 9) show a generic note; the Tutor button there said "Recap" on reading screens. It now says "Explain" on every screen without hint text (components/player/usePlayerMachine.ts). Only a screen whose own hint is a recap (such as the last screen of Use AI Tools Well) says "Recap".
- Test: lib/pacingContent.test.ts fails if a lesson's first screen has a recap hint (failed on the old How APIs lesson 1).
- Follow-up, not done here: real hint text for Spot Scams' 80 screens without any; the generic note mentions a "recall check" even on reading screens.

## 2026-12-16: Spot Scams Tutor hints, part 1 (lessons 1 to 3)

80 of Spot Scams' 88 screens had no Tutor hint, so the Tutor showed a generic note. This is the first of three parts.
- Lessons 1 to 3: 25 screens get a hint: "explain" (or "review" on fill-in and matching screens) plus one "watch out", "try this" or "example" where it helps. Hints only restate what the screen teaches, and question hints say what to think about without giving the answer. Screen ids unchanged.
- The 7 one-line "recap" hints on Spot Scams teaching screens are now "explain" (text unchanged), so the Tutor button says Explain on every teaching screen.
- The generic note (components/player/AITutorDrawer.tsx) said "answering the recall check" and "will return in 3 screens"; it now says "There is no extra hint for this screen. Read the screen again slowly. If you answer a question wrong, it comes back later so you can try it again."
- Course size 146 to 152 KB.

## 2026-12-16: Spot Scams Tutor hints, part 2 (lessons 4 to 6)

- Lessons 4 to 6 (Imposters and Account Takeover; Buying, Selling and Paying; Easy Money and Fake Investments): 27 screens get a hint, in the same style as part 1. Hints only restate what the screen teaches; question hints do not give the answer. Screen ids unchanged.
- Course size 152 to 159 KB.

## 2026-12-16: Spot Scams Tutor hints, part 3 (lessons 7 to 9)

- Lessons 7 to 9 (Loan Traps; Jobs, Travel and Rentals; If It Happens to You): 28 screens get a hint, in the same style as parts 1 and 2. Every Spot Scams screen now has its own hint. Screen ids unchanged.
- New test in lib/pacingContent.test.ts: every screen in every course needs an explain, review or recap hint, so a new lesson cannot ship with the generic note. It failed on lessons 7 to 9 before their hints were added.
- Course size 159 to 165 KB.

## 2026-12-16: Meta AI phone check (notes only)

The owner checked Meta AI in WhatsApp on a phone in Nigeria. Meta AI is there; its chat info page and menu show no training setting and no incognito or temporary chat. Use AI Tools Well lesson 5 already says "use a temporary chat if the tool offers one", so no lesson text changes. The course outline's tool table claimed "Incognito mode in Nigeria since May 2026"; it now records the owner's check instead.

## 2026-12-16: Spot Scams official facts rechecked (notes only)

Before the owner's read-through, every official fact in Spot Scams was rechecked against the live pages (CBN complaint route and cpd@cbn.gov.ng, SEC registration and register, FCCPC complaints portal, Take It Down, StopNCII, WhatsApp linked devices, re-registering and two-step verification). All still match the lesson text, so no lesson changed. The police cybercrime site and the main FCCPC site did not load from outside Nigeria; the owner checks those two on a phone. Details in docs/course-drafts/spot-scams-facts.md.

## 2026-12-17: Shared screen fixes from the Spot Scams learner review

- Continue after a chat or practice result: Continue now gets focus and scrolls into view when the result appears, not only when the first feedback opens (it often had focus already from the last step, and focusing it again did not scroll). Before, on a 375px phone the button sat below the screen. New check in e2e/lesson.spec.ts (Continue is in view after the chat result); it failed on the phone before the fix.
- Diagram buttons: four parts sit 2 by 2 on wide screens instead of 3 + 1 (12 of the 16 diagrams). Three parts stay in one row; phones keep one column.
- Animations and scenes give each moment time to read its caption: about 2 seconds plus 0.3 a word, never under 3 (lib/animation.ts readingSeconds, unit test). Scenes and reduced-motion stills wait that long; a playing animation slows a moment that is shorter than its caption needs. The reduced-motion browser test now waits up to 8 seconds for the second moment, since the first caption needs about 4.7.
- Reading screens can show numbered lists: lines starting "1. ", "2. " become a numbered list, for steps in order (lib/inlineFormat.ts, unit test). No lesson uses one yet.

## 2026-12-17: Spot Scams text fixes from the learner review

- Two chats now make sense whatever the learner picked first: lesson 6's second message is "Last chance! ... Deposit ₦25,000 now or lose your place", not "Your money is locked" (which only fits after paying); lesson 7's second message comes from another loan app, since the best first reply removes the app.
- Lesson 6 fill-in: "Never pay to get a job or to withdraw your own money", instead of "Never pay to earn", which clashed with real investing.
- Lesson 3 "Inside a Fake Message" is now drawn as a fake text message with its four parts numbered 1 to 4 (the buttons are numbered to match), not four labelled boxes.
- Lesson 2's "do these in order" steps are a numbered list.
- New pop-up definitions: USSD code (replaces "Dial code", whose words left the screen), loan terms, report, two-step verification. "Card swapping" is already defined on the screen that uses it, and pop-ups only work on reading screens, so it has none.
- Every amount carries ₦ (22 places in lessons 4 to 9; "1,000 naira" is now ₦1,000), as in the other courses.
- Nigerian words: ATM for "cash machine", cashier for "attendant", and the failed payment is on the POS.
- Added: .com.ng and .gov.ng addresses read the same way (lesson 3); the number "on her card or in her bank's app" (lesson 1); USSD codes, with *21* call forwarding as the example (lesson 2); freezing the card in the bank app and giving the transfer's reference or session ID so the bank can contact the receiving bank (lessons 2 and 9); a CAC certificate is not SEC permission (lesson 6); install loan apps only from the app store (lesson 7); seeing a home does not prove the person may let it (lesson 8); the EFCC online petition, and the nearest police station if the police site does not load (lessons 4, 5 and 9).
- Not changed, as recommended in the review check: lesson web addresses (renaming loses saved progress and shared links), the course-complete page, real courier names, and emails and hotlines found only by web search.
- Facts and their levels are in docs/course-drafts/spot-scams-facts.md. Course size 165 to 166 KB. Screen ids unchanged.

## 2026-12-17: Spot Scams Tutor hints that make the learner think

- The 8 chat screens: the Explain hint is now a question to think with ("For each reply, ask: who chose this route, me or the stranger?") instead of describing the right reply. Four watch-outs that as good as named a reply now state a general fact instead (for example "A caller can make almost any number appear on your screen"); the two that teach a fact (voice notes can be copied; a five-minute deadline stops you reading the charges) stay.
- The 9 fill-in screens: the review hint recalls the lesson's idea without giving the word (for example "Anyone can copy a logo and colours. Which line on a page can they not fake?"), instead of only repeating the question.
- Course size unchanged at 166 KB. Screen ids unchanged.

## 2026-12-17: Police cybercrime and FCCPC sites checked on a phone (notes only)

The owner opened nccc.npf.gov.ng and fccpc.gov.ng on a phone in Nigeria on mobile data: both load. They only time out from outside Nigeria. The owner also read Spot Scams as a learner with no problems found. Recorded in docs/course-drafts/spot-scams-facts.md; no lesson changed.

## 2026-12-17: Answers shuffled on every question

The owner noticed answers sat in the same places: every fill-in had its answer first (25 of 25), most choice questions had it in the middle (17 of 24), and the right column of every match was the left column reversed, so the pairs always ran first to last, second to third.

- New lib/shuffle.ts: `shuffled` (Fisher-Yates) and `shuffledApart` (a matching order with no item straight across from its pair).
- Choice options, fill-in words, chat replies (each message on its own) and the right column of a match now get a new random order each time a question is shown, including when a missed question comes back. Two learners see different orders. Answers are still checked by id or word, so the right answer, the marks on each pick and the answer shown from the second miss are unchanged. Lesson files keep their authoring order.
- Not shuffled: true-or-false cards (the buttons are always True and False) and diagram parts (nothing to answer).
- Tests: unit tests for both helpers; a content test that no answer points at another by place ("all of the above", "both of these", "option B"); a browser test that the same fill-in shows a new order after a reload and the right word still counts as right (it failed before the change).
- docs/COURSE_CHECKLIST.md: rules for answer order and for numbered steps.

## 2026-12-17: 2FA on Google and ImprovMX (notes only)

- The owner confirmed 2FA is on for the Google account (pilot roster sheet and Apps Script) and the ImprovMX account (privacy@asejik.com forwarding). Every account in the runbook table now shows 2FA on.
- docs/RUNBOOK.md: account table updated.

## 2026-12-17: Runbook drill (notes only)

- First drill of docs/RUNBOOK.md section 7, with the owner. Kill switch, dashboard rollback, finding signups in the logs and a revert pull request were all tried on the live site; results are in the runbook's Drill results.
- Found: a dashboard rollback also rolls back the lesson files; the signup link must be put back as a Secret, because a plain Variable is deleted by the next deploy from GitHub. Both steps are no longer marked UNTESTED.
- The runbook no longer asks for phone numbers in the file: the repository is public, so contacts stay in the owner's password manager.
- PR 161 reverted PR 160 to time a revert (81 seconds from merge to live); this PR puts PR 160's notes back.

## 2026-12-18: Template audit (notes only)

- Read-only audit of the shared lesson screens and how the four courses use them, before the Fashion Design course. The report is in docs/audits/2026-12-18_template_audit.md, which stays on the owner's machine (docs/audits is not committed). Nothing changed in code or content.
- Found a bug from the answer shuffle (PR 159): two choice explanations name options by place ("The second prompt…"), which is now often wrong. Also: animations can't be finished without the player download, pinch-zoom is off, and several checklist rules (hints, bonus facts, reading length, option length) are not checked.
- First lesson visit measured at about 311 KB compressed on the live site (about 180 KB app code and 78 KB fonts).

## 2026-12-18: Explanations no longer name shuffled answers by place

- Since answers are shuffled (PR 159), two choice explanations that said "The second prompt…" were often pointing at the wrong option: use-ai-at-work lesson 6 (w6-s4) and use-ai-well lesson 7 (l5-s3). Both now name the prompt by what it says.
- lib/shuffle.test.ts now also checks explanations, feedback, bonus facts and Tutor hints on shuffled screens for "the first/second/third/last prompt, option, answer…". It failed on the old text. COURSE_CHECKLIST rule extended.

## 2026-12-18: Zoom on, animations readable without the download, diagram labels wrap

From the template audit:
- Pinch-zoom was switched off for the whole site (app/layout.tsx). It is on again, so learners can zoom into drawings and small text. The two signup fields are now 16px, so phones that zoom into small fields on focus do not.
- An animation could not be finished without downloading the player: only the first caption showed. The Previous and Next arrows now work before the download too, stepping through every caption over the opening picture, and the last one finishes the screen (components/widgets/AnimationWidget.tsx). The download button stays between the arrows.
- Diagram part names were cut off with "…"; they now wrap (DiagramExplorerWidget.tsx).
- Tests: e2e "an animation can be read to the end without downloading the player" (fails on the old widget: no arrows before the download); the diagram test checks labels are not cut and the page allows zoom.

## 2026-12-18: Content guards and shared course rules

From the template audit, so new courses (Fashion Design next) are built right first time:
- lib/schema.ts: `**` and backticks are rejected in every lesson and course field except reading paragraphs (elsewhere they would show as typed). Length and count limits on what must fit a phone: options, replies and swipe statements 160 characters, fill-in words 24, diagram labels 28, match items 60, captions 160; at most 6 options, fill-in words, pairs or diagram parts, 8 swipe cards. One option was over (use-ai-at-work w6-s4, 205 characters) and is shortened, keeping its prices, deadline, tone and length.
- New tests: a fill-in hint never contains the answer (lib/hintsContent.test.ts; 5 hints rewritten in How APIs Work and Use AI Tools Well), and a reading screen has 120 words or fewer (lib/pacingContent.test.ts; 11 screens trimmed). Use AI Tools Well lesson 1's first screen (203 words) is split: "How Much to Check" is a new reading screen after it, so anyone part-way through that lesson starts it again.
- docs/COURSE_CHECKLIST.md: new sections for Tutor hints and lesson shape (standard instructions, key terms, glossary, closing rule, recap line), plus rules for explanations, bonus facts, option length, chat replies, slugs, screen ids and time estimates.

## 2026-12-18: Basic Bodice Block outline (v1)

docs/course-drafts/basic-bodice-block-outline.md: the owner's eight-lesson plan for `basic-bodice-block`, screen by screen, with Amina's invented measurements, a drafting-numbers table for the tailor to fill in (every TAILOR mark), the drawing legend, and a delivery plan for every item (pictures in answer options, measurement calculator, enlarge-drawing view, shoulder dart animation, quarter-scale print sheet, course branch with preview links). Waits for the owner's review and the tailor's check; nothing in content/ yet.

## 2026-12-18: Basic Bodice Block, tailor's copy

docs/course-drafts/basic-bodice-block-tailor-review.md: the same outline in plain words for the tailor, with no software terms. It has PLEASE FILL IN boxes for every drafting number, each lesson's steps and answers to check, the drawing line styles, what happens after the check, and four questions. The owner's outline stays the working copy; both get the tailor's answers when outline v2 is written.

## 2026-12-18: Pictures in answer options

Choice options can carry a small drawing (`svg`) shown full width above the option's words, for questions where the answers are shapes (first use: the Basic Bodice Block armhole questions). lib/schema.ts: an option picture passes the same safety, label-fit and spacing checks as every lesson drawing, has no words in it (too small to read at about 275px on a phone), and a question gives every option a picture or none. components/widgets/ChoiceWidget.tsx: the picture box is at most 320px wide (full width on a phone, not a giant picture on desktop) and hidden from screen readers, so each option is still named by its words; shuffle and answer marks are unchanged. Tests: 4 schema cases, and components/widgets/ChoiceWidget.test.ts renders the screen to check where the picture goes. docs/COURSE_CHECKLIST.md has the writing rule. No live course uses it yet; the browser test comes with the bodice course's Chapter 2.

## 2026-12-18: Flaky reload test fixed

The browser test "the opening card ... is skipped on a mid-lesson reload" sometimes failed on a busy machine: it reloaded before the learner's place had reached the phone's storage (the app saves just after each screen shows), so the reload showed the opening card. Proved by holding the storage busy for 2 seconds: failed 3 of 3, then passed 3 of 3 with the fix. e2e/lessonSteps.ts has a new `waitUntilPlaceSaved(page, screenIndex)` that reads the saved place back from storage; it now runs before the five reloads that check a resumed place (lesson.spec.ts, offline.spec.ts), so those tests also prove the save happened. No app change: a reload within milliseconds of a step only loses that one step.

## 2026-12-18: Measurement calculator

Reading screens can carry a `calculator` (lib/schema.ts): the learner types their measurements (or taps "Use Amina's measurements") and sees drafting numbers, such as the paper rectangle width or the waist reduction. All course words and numbers live in the lesson file; each result is numbers only (measurements times a number, plus fixed cm), so nothing from a lesson file is run as code. lib/measurementCalc.ts does the sums, the cm/inches switch (inches accept 36.25, 36 1/4 or 36¼), rounding to 0.5 cm or ¼ inch, and the range messages. components/widgets/MeasurementCalculator.tsx shows it (docs/DESIGN.md 5.3). What the learner types stays in the page's memory only: never saved, never sent (docs/DATA_INVENTORY.md). Tests: lib/measurementCalc.test.ts, 7 schema cases, and a render test. Checked in the browser at 375px and 1280px with a calculator added locally to one screen (not committed). No live course uses it yet; the browser test comes with the bodice course's Chapter 2 (lesson 4).

## 2026-12-18: Pattern drawing legend

docs/DESIGN.md 5.4: one line legend for every fashion drafting drawing (ink final line, grey short-dash construction line, blue new line, red long-dash slash line or crease, red cross for a mistake, ink dot for a point, light amber fill for a dart or ease), with exact SVG values. Changed from the outline's first draft after measuring on white: the grey `#94a3b8` was 2.56:1 (under the 3:1 a line a learner must read needs), now `slate-400` `#8A8172` at 3.84:1; the amber and green fills were 1.01:1 against each other, so one fill now; ink and red now use design tokens; the two dashed lines differ by dash pattern, not colour alone. A sample drawing at 375px, in colour and greyscale, kept every style distinct. Labels are font-size 16 on a 380-wide drawing, because inside a reading card the drawing is about 317px wide and 14 showed at 11.7px. The outline and the tailor's copy match.

## 2026-12-18: Drawing labels readable on phones

The build's text-size check (lib/textSize.test.ts) assumed drawings are 343px wide on a 375px phone. Measured: 317px in a reading card, 319px on a diagram, 327px on scenes and animations. So 115 of 254 drawing labels (font-size 14 on reading and diagram screens, 21 lesson files) showed at about 11.7px, under the 12px floor. The check now uses 317px; those labels are font-size 15 (16 on the one 400-wide drawing), 12.5px or more on a phone. One box in how-apis-work lesson 4 was widened so its longer label fits. Every changed drawing was checked at its real width with the site font: no text crosses an edge or overlaps other text. No screen ids changed, so saved progress is unaffected. docs/COURSE_CHECKLIST.md has the new rule.

## 2026-12-18: Scrolling over a swipe card no longer answers it

From the template audit (B5): on a phone, scrolling down with a thumb on a True/False card could answer it, because any drag that drifted 60px sideways counted. The card now decides once, after 10px of movement, whether a drag is sideways or up and down; up and down is left to the page and never answers. The card also has touch-action pan-y, so the phone scrolls the page itself. Sideways swipes and the True/False buttons work as before (components/widgets/SwipeDeckWidget.tsx). New e2e/swipe.spec.ts uses real touch events at 375px: a downward drag that drifts 70px sideways answers nothing (it failed on the old card), and a sideways swipe still answers.

## 2026-12-18: Screen readers hear right or wrong

From the template audit (B6): the feedback panel was a live region added at the same moment as its text, and focus then jumped to Continue, so screen readers often read only "Continue, button" and never the verdict or explanation. The Continue button (also Next card and See results) is now described by the panel's text, so when focus lands on it a screen reader reads the verdict, any retry note, the explanation and the bonus fact. The panel's live region is gone, so nothing is read twice. No visual change (components/player/FeedbackPanel.tsx). e2e/focus.spec.ts checks the focused button's description after a right answer, a wrong answer and a swipe card; all three failed before (empty description). Not yet tried with a real screen reader (TalkBack, VoiceOver).

## 2026-12-18: Bonus fact only after a right answer

From the template audit (B4): choice, fill-in, chat and match screens showed the bonus fact after a wrong answer too, against the rule in AGENTS.md and docs/COURSE_CHECKLIST.md (swipe cards already followed it). Wrong answers, including when looking back at an earlier screen, now show only the verdict, retry note and explanation (components/player/usePlayerMachine.ts). Right answers and the blue explored panel are unchanged. e2e/focus.spec.ts: a wrong answer shows no bonus fact (failed before), a right answer still does. A learner who misses a question twice never sees its bonus fact, so any older bonus fact that carries needed text belongs in the explanation (audit E5, on the list).

## 2026-12-18: Screen-reader gaps on match, chat, diagram, fill-in and explored screens

From the template audit (B7 to B11):
- Match pairs: picks say they are selected (aria-pressed); a hidden status line, always on the page, announces "Matched: X with Y. 1 of 3 paired." or "Not a match. Try another pair."; after a match, focus moves to the next item to pair instead of being lost on the now-disabled button; matched items say "matched".
- Chat replies: the icon labels say "Best reply" / "Not the best reply" instead of the scam-course words "Safe reply" / "Risky reply".
- Blue panel: each explored screen sets its heading (diagram "All parts explored", scene "Scene finished", animation "All steps seen"). The heading is required in ExploredHandler, so a new screen type cannot leave it out.
- Diagram: the chosen part says it is selected (aria-pressed); its definition card is a live region, so a new definition is read out.
- Fill-in: after Check the chosen word is marked like a choice option, green with a tick and "Right pick" or amber with a warning and "Not the answer" (shared labels, lib/choiceMarks.ts).
Tests: new e2e/a11y-widgets.spec.ts (all failed before), plus the animation heading in e2e/lesson.spec.ts. Not yet tried with a real screen reader.

## 2026-12-18: Placeholder audio field removed

From the template audit (C3): reading screens accepted an `audioClip`, but its Play button only swapped an icon (nothing played) and always said "48 KB". No lesson used it. Removed the card and its fake playing state (components/widgets/ReadingWidget.tsx) and the field (lib/schema.ts), so a lesson that adds one now fails the build. lib/schema.test.ts: the old settings test is replaced by one that rejects an audio clip (failed before). The media rules in AGENTS.md and DESIGN.md stay for the real player, which is still parked ("real audio player before any lesson uses audio").

## 2026-12-18: One list of question and teaching screen types (refactor, no behaviour change)

From the template audit (C4), owner approved: the player's "Practice" label listed the teaching types (so a new type counted as a question) while the "no more than two questions in a row" test listed the question types (so a new type counted as teaching). Both now read lib/screenKinds.ts, which gives every screen type a kind; a type missing from it is a compile error (checked by removing one entry: TS2741). Adding a screen type now also means choosing its kind there. lib/screenKinds.test.ts pins today's split (questions: fill-in, choice, swipe, match, chat). Same labels and checks as before: unit and browser tests pass unchanged, and "Practice" shows on a fill-in screen and not on a reading screen at 375px and 1280px.

## 2026-12-18: Answer tiles and buttons look the same on every screen

From the template audit (D), with DESIGN.md section 5 (tap tiles: rounded-xl, white, 2px ink border, small offset shadow): choice options and chat replies are rounded-xl (were rounded-2xl); match items on the left are rounded-xl (were pills, which stretched when text wrapped); match items on the right are tap tiles (were dashed, grey and shadowless, so they looked disabled); the swipe True and False buttons are plain tap tiles with their icons (were green and amber before anyone answered, the right and wrong colours). Checked at 375px and 1280px, before and after.

## 2026-12-19: One header row and one label style on every screen

From the template audit (D). New components/widgets/WidgetHeader.tsx draws the row at the top of every question and teaching screen (icon, label, optional counter) and exports WIDGET_LABEL, the one uppercase label style (mono, 12px, DESIGN.md 3 Label / Meta). Every widget uses them: the headers were mixed slate-500 and slate-600 sans, and choice and fill-in had none (now "Question" and "Fill the gap"). Group labels ("Select the missing term", "Pick an item", "Choose a reply", "Statement", "Prompt to try", the calculator heading) use the same style. Counters read "2 of 4 matched" and "2 of 4 seen" (were "Paired" and "Inspected"); the diagram label is "Explore the diagram". New widgets should use WidgetHeader. Checked at 375px and 1280px on fill-in, choice, diagram, swipe, match, chat, scene and prompt screens.

## 2026-12-19: No looping animations, readable diagram tick, one text size, shadows only on things to tap

From the template audit (D), with DESIGN.md sections 3, 5 and 6. The swipe progress bar no longer pulses and the dot on unexplored diagram parts no longer pings (zero looping animations; only the allowed diagram flow arrow still moves). The tick on the selected (gold) diagram part is ink, not white (was about 2:1 contrast). text-[15px], not on the type scale, is text-base (16px) on catalog cards and the opening and finish cards; summaries still fit in three lines at 375px. Shadows are gone from things you cannot tap: the filled fill-in blank, the reading-screen picture, the cards peeking behind the swipe card and the lesson-complete cards and badge.

## 2026-12-19: Tutor drawer uses the explain colour, and one main note per screen

From the template audit (D). The Tutor drawer's main note was amber for Explain (the wrong-answer colour), green for Review (the right-answer colour) and an off-token blue for Recap. All three are now the blue explain card from DESIGN.md 5.1 (sky-50, sky-200), each keeping its icon and title. The drawer shows only one of recap, explain or review, so the schema now rejects an aiTutor with more than one (a second note would have disappeared without warning); every current screen has exactly one, so no content changed. Checked at 375px and 1280px.

## 2026-12-19: Use AI Tools Well content fixes (audit E)

Lesson 02 taught context, goal and format only after two questions on them: the diagram now comes straight after the first reading screen, and a new short reading screen, "Spot What Is Missing" (screen-4b-reading), sits before the match so no more than two questions come in a row (anyone part-way through lesson 02 restarts it; time estimate 46 to 47 minutes). Lessons 01 and 04 were checked and are fine: their questions draw on the reading screens before them. Sixteen question-screen hints no longer open by repeating the instruction ("Decide whether each statement...", "Match each...", "Finish the..."); fill-in hints were checked against their answers. The two prompts to try in lessons 07 and 08 moved from paragraphs to the copy card. The one two-reply chat turn has a third reply. Every key term is now in the glossary (Prediction, Verify, Source, Cross-check, Private data, Privacy settings added; "AI chatbot" is "Chatbot"), and the repeated password bonus fact is replaced. Checked at 375px and 1280px.

## 2026-12-19: Use AI at Work content fixes (audit E)

Key terms were lesson topics in title case ("Workplace AI Rules", "Summaries With Sources"), and 26 of 28 had no glossary entry. Each lesson now has 2 to 4 real terms in sentence case, each defined in the glossary on the reading screen that uses it (Personal data, Confidential, Work prompt, Tone, Template, Circular, Advert, Cover letter, References, Formula, Cell, SUMIF, WhatsApp Business, Claim, Placeholder, Sign-off). The last recap line starts "Try this today:" (was "Use it today:"). The lesson 1 swipe said "True means OK"; it now uses the standard instruction with statements that are true or false. One hint no longer repeats the instruction, and the two-reply chat turn in lesson 2 has a third reply (an invented promise of free delivery). Checked at 375px and 1280px.

## 2026-12-19: How APIs Work content fixes (audit E)

Key terms were topics in title case ("Client and Server", "Status Code Families", "Method (GET, POST, PATCH, DELETE)") and 18 had no glossary entry. Each lesson now has 2 to 5 real terms in sentence case, each defined on the reading screen that uses it (added Sign in with Google, One-time code, Header, Body, Token, Permission, No-code tool, Developer page). Instructions now match the standard wording: "Is each statement true or false?", the scene's "one moment at a time", diagrams that say what they show then "Tap each step:" or "Tap each part:", and the lesson 4 chat says the messages are made up and "Tap your reply." Three hints no longer repeat the instruction, and the two-reply chat turn in lesson 4 has a third reply (too many requests, which is 429). Checked at 375px and 1280px.

## 2026-12-19: Spot Scams content fixes (audit E)

Sixteen chat turns had only two replies, so the learner had a coin toss; each now has a third, believable wrong move with its own explanation (for example asking "Which bank is this?", sending part of a code, or depositing a smaller amount to test a task offer). The last recap line starts "Try this today:" (was "Do this today:"). Twenty hints no longer open by repeating the instruction ("Decide whether each statement...", "Match each...", "Tap each..."); the question that follows each one is kept. Key terms are all in the glossary: lesson 1 defines Urgency, Fear, Greed and Trust as scammers use them, lesson 2's "Dial code" is now "USSD code" (the glossary term), "Card swapping" is no longer a key term because no reading screen names it, and lesson 1 drops "Scam" (still in the glossary) to keep 2 to 5 key terms. The flagged question-order spots were checked: each choice question draws on the reading screen just before it, so nothing moved. Checked at 375px and 1280px.

## 2026-12-19: Checklist guard test (audit E)

New lib/checklistContent.test.ts checks, for every lesson, the course checklist rules a test can see: the swipe instruction is "Is each statement true or false?", no question or diagram hint opens by repeating the instruction ("Decide whether", "Match each", "Tap each" and similar), key terms are 2 to 5, in sentence case and in the lesson's glossary, and the last recap line starts "Try this today:"; and no bonus fact is used twice in a course. Three self-checks prove it catches each break. It found five diagram hints the course passes had missed (How APIs Work lesson 1; Use AI Tools Well lessons 2 to 5), now fixed the same way: the opening "Tap each..." sentence is dropped. The checklist names the test.

## 2026-12-19: Bonus facts that broke the rule (audit E, last item)

The audit counted 56 bonus facts as instructions or story endings, but the checklist allows practical tips, so most are fine. Six broke the rule and are rewritten as one new true thing: a story ending (How APIs Work lesson 6, now: payment services resend a webhook that did not get through), two course-ending notes (Spot Scams last lesson; Use AI Tools Well lesson 1 "The next lessons show..."), a repeat of a reading screen (Spot Scams lesson 3 match, now: freezing a card in the banking app), and two near-repeats inside one lesson (Spot Scams lesson 5 overpayment card; Use AI Tools Well lesson 4 placeholder tip, a repeat added in PR 184, now: deleting a chat may not remove it at once). Checked at 375px.

## 2026-12-19: Outline for Learning How to Learn in the Age of AI

New docs/course-drafts/learning-in-the-age-of-ai-outline.md (v2, approved): the owner's proposal combined with a first draft and checked against the schema, content tests and checklist. 3 chapters, 8 lessons, 52 screens, about 50 minutes, three new learners (Amaka, Sadiq, Chioma), four copy-card prompts, a sources table with what each study may and may not support, and a build order on a course branch. Fixes found while combining: relatedCourse belongs in finish, lesson 5 had three questions in a row, the name Bola is already used in Spot Scams, the MIT preprint stays out of core teaching, worked examples are credited to the right research, and Roediger and Karpicke's tests had no feedback. Nothing written into content/ yet.

## 2026-12-19: CI runs on course branch pull requests

A course is built on its own branch (course/<slug>) so a half-finished course never goes live, one pull request per chapter. CI only ran on pull requests to main, so those chapter pull requests had no checks. The workflow now also runs on pull requests to course/** branches. Pushes to main are unchanged.

## 2026-12-19: Learning How to Learn in the Age of AI, Chapter 1 (course branch)

On course/learning-in-the-age-of-ai (not live until the whole course merges to main): course.json and Chapter 1, How Memory Works. Lesson 1 Why Smooth Answers Fool Your Brain (fluency vs recall, the learning-styles myth, three study traps), lesson 2 The AI Crutch (assisted practice, the Bastani and Fan studies with a bar drawing, brain first), lesson 3 Struggle, Spacing and Mixing Topics (spacing, desirable difficulty, worked examples, mixed practice). 19 screens. New Lottie animation cram-vs-spaced (scripts/animations/cram-vs-spaced.py): memory bars for one cram night vs three spaced sessions, labelled as a picture of the idea, not real scores. Lesson 3 became 7 screens so the desirable-difficulty reading comes before the swipe that asks about it without three questions in a row; the outline is updated, and Bjork and Bjork 2011, Cepeda 2006 and Rohrer and Taylor 2007 are marked checked. course.json's finish card and time estimate cover Chapter 1 for now and are revised with Chapter 3.

## 2026-12-19: Learning How to Learn in the Age of AI, Chapter 2 (course branch)

On course/learning-in-the-age-of-ai (not live until the whole course merges to main): Chapter 2, Turning a Chatbot into a Strict Tutor. Lesson 4 The Strict Tutor (three guardrails of a hints-only prompt, a chatbot chat where Amaka keeps it in tutor mode, what to ask for when truly stuck), lesson 5 Recall and Wrong-Answer Debugging (closed-book quizzes, the error check with a four-part diagram, matching study goals to recall moves), lesson 6 Teach-Back and Mixed Practice (self-explanation, a three-moment phone-chat scene of Sadiq fixing a gap, a chat where Chioma answers why questions, asking for a mixed set). 19 screens and five prompt cards, including a new mixed-quiz prompt. Kornell, Hays and Bjork 2009 and Chi et al. 1994 checked and linked in the outline; key terms in the outline updated to match the lessons.

## 2026-12-19: Learning How to Learn in the Age of AI, Chapter 3 (course branch)

On course/learning-in-the-age-of-ai (not live until the whole course merges to main): Chapter 3, Checking Your Learning Without AI. Lesson 7 The Solo Check (scores with help vs alone, the 24-hour solo check, checking AI notes against the textbook, exam malpractice; a four-moment scene of Amaka catching a missing minus sign in an AI note of the quadratic formula; three proof signs diagram), lesson 8 Your Weekly Study Loop (brain first, AI coach, solo check; when to keep AI closed; focus sessions and sleep; studying around power cuts and data costs). 13 screens; the course now has 8 lessons and 51 screens. The finish card now covers the whole course; estimatedMinutes stays 50 (about one minute per screen, as in Use AI at Work); approxKbSize 117. Sleep sources (Rasch and Born 2013, Newbury et al. 2021) and the WAEC malpractice line checked and linked in the outline. Next: read-through, fact pass and owner review before the course branch merges to main.

## 2026-12-19: Learning How to Learn in the Age of AI, read-through and fact pass (course branch)

Read all 8 lessons and the finish card and rechecked each claim against its source. Fixed: lesson 1 now says "test" throughout (it mixed test and exam); lesson 3's best plan no longer asks for a recall check on day 1; lesson 4 says "about 1,000" students and describes the Kestin result as learning more than from the same lesson in an active class; lesson 5 names the Kornell materials (word pairs and trivia); lesson 6 gives the Chi study's size and setting and adds the Bisra 2018 review; one lesson 8 bonus fact that repeated a lesson 3 tip replaced. Outline sources updated. Next: owner review, then the course branch merges to main.
