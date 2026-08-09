# Deewan Web

An English-first, bilingual-capable, accessible **web command centre** over the Deewan
spine (artifact bus, event journal, gates, passes). It replaces Telegram as the primary
surface; Telegram stays for notifications, quick-approve, file drop and fallback.

Built to the specification set `spec/01`–`spec/16`. Where this code and the spec
disagree, the spec wins — and the disagreement is either a bug or an entry in
[`docs/DEVIATIONS.md`](docs/DEVIATIONS.md).

> **Direction (2026-08-09):** the product is English-first now — the UI chrome is built
> and finished in English only for the current build; a full Arabic UI is deferred,
> optional future work, not a required build target. This supersedes every earlier
> "Arabic-first" / "English-only is not valid" statement in `spec/` and `docs/`. Writing
> and editing episode content in **either** Arabic or English remains fully supported —
> this direction change is about UI chrome language and build priority, not about content
> authoring. See [`docs/DEVIATIONS.md`](docs/DEVIATIONS.md) (2026-08-09 entry) for the
> full record.

## What this is not

- Not a chatbot. There is no chat window as a primary surface; question mode lives
  inside search and answers are ref-backed and read-only (02 §9).
- Not a dashboard that invents numbers. The UI renders **stored** metrics only.
- Not Arabic-first with English bolted on, and not the reverse either. The UI chrome
  ships in **English only** for now, by current owner direction (2026-08-09); an
  English-only build **is** a valid, current, intended state. Arabic UI is a deferred,
  optional enhancement — the underlying bilingual/RTL/bidi infrastructure stays in
  place, dormant, for whenever it's picked back up.

## Layout

```
deewan-web/
├── app/          Vite + React 19 + TypeScript SPA (routes, components, features, lib, styles, locales)
│   ├── src/tokens/     warraq.json (source) → warraq.css (generated)
│   └── e2e/            Playwright: acceptance, a11y (axe), visual baselines
├── api/          FastAPI service — read models over SQLite, the write door, SSE
├── fixtures/     Deterministic corpus generator (100 episodes, 5k claims, 50k comments)
├── stories/      Component catalogue + visual baselines
├── contracts/    vocabulary.json · decision-types.json · event-map.json · read-models.json · openapi.json
├── tools/        Generators and the invariant gates
└── docs/         ADRs, deviations, per-phase evidence
```

## What's built

Six nav areas, plus two pages reachable from every screen.

- **Today** — the day's attention list and the current episode.
- **Episodes** — the list/board, each episode's record, and its **Workbench**
  (`/episodes/:ep/workbench`) — the weekly writing screen: research alongside a
  draft pane, AI assists as labeled result cards, packaging (titles/thumbnail
  words/description/reels), and downloads (production sheet, transcript).
  Back-catalog bulk declaration is `/episodes/bootstrap`.
- **Library** — claims, entities, the registry, timeline, floor, snapshots,
  comments, documents, and the owner-curated **Jokes & bits** (`/library/bits`).
- **Audience** — channel/video overview, comments, and declared **Sources**
  (`/audience/sources`) — peer channels, playlists, videos and searches,
  approved individually before anything is ever harvested from them.
- **Operations** — runs, the journal, health, costs, and backups.
- **Settings** — connections, the show, profile, appearance, and the
  owner-editable **Prompts** (`/settings/prompts`) behind every AI pass.

`/help` and `/ops/runbook` sit outside the six areas and are reachable from
anywhere.

## The four laws this codebase enforces mechanically

Running `npm run lint` fails the build on any of these — they are gates, not guidance.

1. **One write door** (`tools/check-invariants.mjs`). Every mutation goes through
   `POST /api/decisions`, `/api/artifacts` or `/api/actions/*`, each resolving to a bus
   submission or decision record with `actor: human:<user>`, `surface: web`. The read
   store is opened read-only, so a stray write raises rather than corrupts.
2. **Logical CSS only** (`tools/lint-logical-css.mjs`). No `margin-left`, no `pl-4`,
   no `text-right`. This is what makes the Arabic build a mirror rather than a
   translation.
3. **Strings live in tables** (`tools/lint-strings.mjs`). No user-facing literal in a
   component; every string originates in the spec-13 tables. Banned metric words
   (`significant`, `proves`, `insight`, `smart`, `magic`, bare `Confidence: 78%`) fail
   the build.
4. **Contrast** (`tools/check-contrast.mjs`). Every text-on-surface pairing in both
   themes is verified against WCAG 2.2 AA before a pixel ships.

## Getting started

```bash
# 1. Generate everything derived from the contracts
npm run generate          # tokens, vocabulary TS, locale bundles, font faces

# 2. Build the fixture corpus (deterministic; same seed → same bytes)
npm run fixtures

# 3. Run the API (port 8787) and the SPA (port 5173, proxying /api)
npm run api &
npm run dev
```

Then sign in as `monzir` — the product's single owner, who holds every
authority (lock/publish/curate/ops/owner). `mustafa` also exists in the seeded
fixtures and remains loginable for testing, but is historical multi-signer
data from before the 2026-07-30 single-owner redesign, not a second operator
in the real product — see `fixtures/` for every seeded user. There is no
self-signup by design (14 §8).

## Verifying

```bash
bash tools/ci.sh --fast   # the CI gate minus the production build and e2e:
                          # generated-artifact sync, contrast/logical-CSS/string
                          # lint, contract invariants, typecheck, eslint, unit,
                          # fixture determinism, API pytest
bash tools/ci.sh          # the full gate: adds a production build and e2e
```

`npm run verify` and `npm run e2e` are the finer-grained commands `tools/ci.sh`
wraps — reach for them directly while iterating on one thing.

**Before `npm run e2e`: stop `npm run dev` and `npm run api`.** Playwright's
config reuses an already-running server on the same port instead of starting
its own, so a dev server still pointed at the real store (`var/`) makes the
suite run against live data instead of the fixture corpus it expects — a false
result and a risk to the real store in one mistake. E2E always serves
`fixtures/out`; never run it alongside a hand-driven session on the same ports.

`npm run e2e:update` re-baselines screenshots. Review the diff before committing one —
a changed baseline is a design change.

Changed `contracts/*.json`? Regenerate before verifying: `npm run generate` →
(if a router/schema moved) `cd api && .venv/bin/python export_openapi.py` →
`npm run fixtures` → `bash tools/ci.sh --fast`.

## Where the vocabulary lives

`contracts/vocabulary.json` is the single source of truth for every status, severity,
confidence band, evidence state, stage, gate station and tier. The TypeScript enums
(`app/src/lib/vocabulary.gen.ts`) and the locale keys (`app/src/locales/generated/`)
are both generated from it; the API reads the same file. Renaming a value there is a
spec change, not a refactor (16 §7).

## Phase status

See `docs/phase-evidence/` for what each work package actually demonstrated, with
test output and screenshots. A phase is not done until its evidence file exists.
Evidence in English is sufficient; Arabic-locale screenshots are a bonus, not a
requirement, while Arabic UI remains deferred (2026-08-09).
