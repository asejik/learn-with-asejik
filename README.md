# Learn with Asejik

Short interactive lessons and courses, built for phones and metered data. Live at **https://learn.asejik.com**.

- Mobile first, low data: a lesson is under 200 KB; pictures are inline SVG; no video is needed to learn.
- Works offline: a lesson opened once keeps working without a connection.
- Progress stays on the learner's phone (IndexedDB). There are no learner accounts.
- Courses are text files, separate from the app, so a lesson can be edited and redeployed in about a minute.

## Run it

Needs Node 22.

```bash
npm ci
npm run dev        # development server with hot reload, http://localhost:3000
```

To run the production setup (static export served by the Cloudflare Worker, as on the live site):

```bash
npm run build      # checks every course file, then builds into out/
npm run start      # wrangler dev
```

Pilot signup needs the `PILOT_SIGNUP_WEBHOOK_URL` secret. Without it, signup fails closed (503); everything else works.

## Checks

Run all of these before opening a pull request. CI runs them on every pull request.

```bash
npm run type-check
npm run lint
npm test           # unit tests (Vitest)
npm run build      # includes content validation
npm run test:e2e   # browser tests at 375px and 1280px (Playwright; run npm run build first)
```

## Where things live

| Path | What |
|---|---|
| `content/courses/<course-slug>/` | Course content: `course.json` plus one JSON file per lesson in `lessons/` |
| `lib/schema.ts` | The strict Zod schema every course and lesson must pass at build time |
| `app/` | Pages (Next.js App Router, static export) |
| `components/player/` | The lesson player: screens, feedback panel, drawers |
| `components/widgets/` | One component per activity type, found through `registry.ts` |
| `components/pwa/` and `public/sw.js` | Offline saving (service worker) |
| `worker/index.ts` | The Cloudflare Worker; only `/api/*` runs it (pilot signup) |
| `public/_headers` | Security headers and caching rules |
| `e2e/` | Browser tests |
| `docs/` | Plans, design system, runbook and progress log (see below) |

## Writing a course

Read `docs/COURSE_CHECKLIST.md` first. Add or edit files under `content/courses/`, then run `npm run build` and `npm test`. The build refuses any file that breaks the schema, such as a summary over 140 characters or an unsafe SVG; the unit tests add content rules such as "teach a term before a question uses it".

## Deploying

Merging to `main` deploys automatically through Cloudflare Workers Builds (build command `npm run build`). Every pull request also gets a preview build. Configuration is in `wrangler.jsonc`. Secrets are set in the Cloudflare dashboard, never in code.

## Docs

- `AGENTS.md`: the rules for anyone (person or AI) changing this code
- `docs/PROJECT_PLAN.md`: what is being built and why
- `docs/DESIGN.md`: colours, type, spacing and components
- `docs/RUNBOOK.md`: what runs where, and what to do when something breaks
- `docs/DATA_INVENTORY.md`: what personal data exists and where it goes
- `docs/PROGRESS.md`: a dated log of every change
