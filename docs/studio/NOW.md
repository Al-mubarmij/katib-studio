# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-24)

- Everything is on `main`, tree clean, full gate green: **1101 core + 1565 studio tests**
  · lint · build · Feature Register · a11y · `git diff --check`. Always read HEAD from
  `git log`, never from this file.
- **The core YouTube-type goal is met end to end** (P13 acceptance, 2026-08-23,
  [`reference/p13-end-to-end-acceptance-2026-08-23.md`](reference/p13-end-to-end-acceptance-2026-08-23.md)):
  idea → script → packaging → deliverables → Hand off, in English AND Arabic, verified in
  a fresh browser. The first real full-featured project (a 16-section Arabic episode with
  two translations) has been through the whole flow including a `.ktb` round trip.

## Stop boundary — live

- **The data-safety readiness phase is COMPLETE (2026-08-26, ADRs 0111–0115)** — all four
  units shipped, gated, and live-verified (the assessment's §11 item 1 is marked done in
  place). Its one residual is owner-only: the provisional letterform app icon
  (OPEN-QUESTIONS §A14). **Two initiatives are authorized and in build:** (1) **the native
  mobile shell** (owner directive 2026-08-25, ADR 0110) — grounded, acceptance criteria in
  `reference/mobile-ux-acceptance-criteria-2026-08-25.md`, each phase a committed, gated,
  desktop-safe unit; the hard rule for every mobile unit: **desktop is untouched** (touch
  behind `pointer: coarse`, layout behind a width breakpoint), and every new mobile surface
  cites a precedent. (2) **The launch-hygiene & deployability phase** (owner directive
  2026-08-26, ADR 0116 — the assessment's §11 item 2): LICENSE + font-license compliance,
  untracking committed junk, the README, static-hosting deploy config, dependency-update
  hygiene — five gated units, ADRs 0117–0121, repo metadata only, no product behavior.
  Everything ELSE below is shipped history — Phases 0–5, N1–N8, N9, N10, the
  de-personalization pass and the finishing batches through P13 — and a NEW phase outside
  these two still needs the owner to adopt it first (ADR 0006).
- **What remains is owner decisions and named polish, tracked in
  [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md)** (raise §A items early in a session, not at
  the end): the P7 rundown view's placement; the Shelf→Panel rename (blocked, §A11); the
  P9 seed shape; native-speaker verification of every first-pass Arabic string (flagged
  in the vocab files themselves); and the RhythmTab placement follow-up (grounded,
  buildable). The Feature Register ([`FEATURE-REGISTER.md`](FEATURE-REGISTER.md)) still
  sequences its own rows — no `FR-U###` row moves until its phase ships.
- **Standing prohibitions that outlive any phase** — each owned by its ADR, details there
  and in `CLAUDE.md`'s working rules: no autosave (0011); packs/formats stay data (0002);
  no scores or verdicts (0004); one word one thing (0039); one pattern one implementation
  (0046); every writer-facing surface cites a real precedent (0046 addendum); visuals are
  static template frames, never files (0025 + owner directive); the studio ends at Hand
  off — pre-production only (owner directive); craft/AI stay pull-only and post-hoc.

## Recent units (the window — full records in their ADRs)

**2026-08-26 — LAUNCH-HYGIENE UNIT 5 SHIPPED: DEPENDENCY-UPDATE HYGIENE (ADR 0121), gate
green.** Fifth and last of the five units (ADR 0116); the orchestrator's closing pass
follows. `.github/dependabot.yml` — npm ecosystem over `/`, `/apps/*`, `/packages/*`
(Dependabot reads `pnpm-lock.yaml`; `directories` globs hand-mirror the workspace),
weekly, `@katib/*` grouped into one PR, plus the `github-actions` ecosystem. No Renovate
(corpus comparison: higher setup cost at this scale). Fresh `pnpm audit` AND
`pnpm audit --prod`: **"No known vulnerabilities found"** — nothing accepted or ignored.
Honest caveat in the ADR: the repo is local-only, so the config is DORMANT-BUT-READY —
it starts working the moment the repo is pushed, and claims nothing before that. No
guard (a dormant YAML has nothing to verify). Full record: ADR 0121.

**2026-08-26 — LAUNCH-HYGIENE UNIT 4 SHIPPED: THE STATIC-HOST DEPLOY CONFIG
(ADR 0120), gate green + live-verified.** Fourth of the five units (ADR 0116).
`apps/studio/public/_headers` + `_redirects` — the host-agnostic pair Netlify and
Cloudflare Pages both read, transcribed comment-free from vite-plugin-pwa's own deploy
docs: `sw.js`/`index.html` never long-cached (a stale SW wedges updates), hashed
`assets/*` immutable, the manifest's content type, and the one-line SPA fallback (shipped
unconditionally by every official example, router or not). No `vercel.json` (no host
chosen), no `vite.config.ts` change (ADRs 0113/0115 own it). Verified live from the BUILT
output: app renders, SW registered → activated → CONTROLLING the page, both files served
beside the bundle. Guard: `deployConfig.test.ts` (+2). Studio tests 1718 → 1720. Full
record: ADR 0120.

**2026-08-26 — LAUNCH-HYGIENE UNIT 3 SHIPPED: THE ROOT README DESCRIBES THE PRODUCT THAT
LIVES HERE (ADR 0119), gate green.** Third of the five units (ADR 0116). The legacy Deewan
Web README moved VERBATIM to `app/README.md` (`git mv`, history follows); the root
`README.md` is now the studio's own — transcribed from the five-repo survey's common core
(one-line what-it-is, run/build, the full gate stated honestly, a layout table naming the
legacy tree for what it is, the records map, tldraw's "contributions not currently
accepted", and an explicit License section — the survey found exactly the
non-default-license repos give License its own section). No screenshot (owner's to stage);
no second `apps/studio` README (root IS the studio's — drift risk, open to override on a
repo split). Full record: ADR 0119.

**2026-08-26 — LAUNCH-HYGIENE UNIT 2 SHIPPED: THE COMMITTED PLAYWRIGHT JUNK UNTRACKED
(ADR 0118), gate green.** Second of the five units (ADR 0116). `git rm -r --cached` on
`app/e2e/.report` + `app/e2e/.results` (~98 MB, 64 files — the legacy app's Playwright
report/traces, tracked by accident; the sibling `test-results`/`playwright-report` pair
was already ignored) plus the two matching `.gitignore` lines, one commit so a test run
cannot re-add them. Files stay on disk; the root recovery zips were already untracked.
Honest caveat, recorded in the ADR: history still holds the old blobs — a rewrite
(`git filter-repo`) is out of scope with the repo split. Full record: ADR 0118.

**2026-08-26 — LAUNCH-HYGIENE UNIT 1 SHIPPED: THE LICENSE, STATED, AND THE FONTS' OWN
LICENSES SHIPPED (ADR 0117), gate green.** First of the five units (ADR 0116). An explicit
"All Rights Reserved" `LICENSE` at root (the choosealicense.com-recommended upgrade from
silent default copyright; copyright line open to owner override) with a carve-out naming
the fonts' own licensing; `"license": "UNLICENSED"` (npm's own no-rights value) in the
five workspace manifests; and `apps/studio/public/fonts/LICENSES/` — the four families'
verbatim upstream OFL texts (md5-verified against the fetched sources), shipping into
`dist/` beside the woff2 files so the deployed bundle is compliant too. The
source-available group (BUSL/SSPL/Elastic) was surveyed and refuted as the fit — it
grants rights the studio doesn't. Guard: `licensing.test.ts` (+11) — including "no woff2
outside a licensed family", the seam a fifth font must pass through. Studio tests
1707 → 1718; core unchanged. Full record: ADR 0117.

**2026-08-26 — LAUNCH-HYGIENE PHASE ADOPTED + GROUNDED (ADR 0116), docs-only, gate
green.** Owner directive (session goal): make the repository survive a first diligence
glance — the assessment's §11 item 2, answering §8 items 5 and 6. ONE batched grounding
pass (per CLAUDE.md) produced five corpus entries (source-available licensing · OFL font
compliance · static hosting for a Vite PWA · repo hygiene and README shape ·
dependency-update hygiene) and the binding build spec
`reference/launch-hygiene-grounding-2026-08-26.md`. Five units follow, each gated and
committed with its own ADR (0117–0121): license + font-license texts, untracking the
~98 MB of Playwright junk in `app/e2e/.report`/`.results`, the root README (corrected in
scope by ADR 0116 — the grounding spec's "root README out of scope" line was a
misreading), `_headers`/`_redirects` deploy config, and Dependabot. Repo metadata only;
no product behavior changes; the PWA build config stays untouched (ADRs 0113/0115 own
it). Full record: ADR 0116.

**2026-08-26 — DATA-SAFETY PHASE COMPLETE + LIVE-VERIFIED (ADRs 0111–0115), docs-only,
gate green.** The orchestrator's closing pass over the four shipped units. Live, in real
Chromium against the built app: the un-persisted origin honestly shows "Storage at risk"
beside the save state (units 1+3 chained end to end); the PWA's manifest, service worker,
offline reload and writer-clicked update path all verified — including one real defect the
offline walk caught and fixed forward (`a70c5d4`: the self-hosted fonts, Arabic face
included, were not precached); the backup engine wrote real timestamped `.ktb` files into
a chosen folder on every explicit Save, rotated at exactly five, and the bytes parse as
the real bundle format (verified via an OPFS directory handle standing in for the native
picker — the true code path, a real filesystem). The assessment's §11 item 1 is marked
DONE in place; the one owner-only residual is the provisional letterform icon
(OPEN-QUESTIONS §A14). Records: the ADR 0115 verification addendum + this entry.

**2026-08-26 — DATA-SAFETY UNIT 4 SHIPPED: THE AUTOMATIC `.KTB` SAFETY COPY (ADR 0115),
gate green.** Fourth and LAST of the four data-safety units (ADR 0111) — the orchestrator,
not this unit, closes the phase after live verification. Step 0 confirmed the
orchestrator's own hypothesis: Scrivener's real Backup preferences (checked directly,
two independent sources) already combine a chosen folder, "back up with each manual
save", and a small "keep the most recent N" cap as ONE shipped feature — this unit
transcribes that model onto the File System Access mechanism, corrected from the spec's
"three-part synthesis" framing. `db.ts` v2→v3 (additive: a new `backupHandle` store, one
row, the remembered directory handle) and a new one-concern module,
`backupFolderStore.ts` (permission wrappers, filename/rotation rules reusing
`ktbArchive.ts`'s own sanitizer, the per-project last-backup record). The engine
(`StudioProvider.runBackupAfterSave`) rides `save()`'s SAME success branch ADR 0112's
`persist()` request already uses — cadence = every explicit Save, never a new clock —
and writes through a NEW `writeKtbToDirectory()` beside `saveKtb()` in `ktbArchive.ts`,
the exact bytes `file.exportProject` already produces, rotated to the 5 most recent;
`saveKtb()` itself now returns whether it actually wrote, so a cancelled manual export
is never mistaken for a protective copy. A write failure is caught and recorded —
**never surfaced as a save failure**, proven directly with a rejecting mock. Chromium
only (caniuse-confirmed): Safari/Firefox get an honest, dismissible, once-per-session
reminder toward the existing manual export instead, gated on a real 7-day staleness
check, never a fabricated "backed up" claim. `file.backupNow` (label "Back up now" —
Time Machine's AND, independently confirmed this pass, Scrivener's own label) joins the
File menu in its own group beside Export/Import. Preferences ▸ Backups goes live: the
chooser (`showDirectoryPicker`, no custom widget), and the pane's long-standing "no
backup folder, no backup frequency… deliberately" stance is formally retired — quoted
verbatim and dated in the ADR — with its still-true half (no autosave, ADR 0011
untouched) kept. `vocabulary.test.ts` gains a "backup" row (the automatic copy,
distinct from Save and the manual export; the studio's own pre-existing "crash backup"
phrase is a different, coexisting sense in the same two homed files). Studio tests
1648 → 1707 (+59: `backupFolderStore.test.ts` 36, `StudioProvider.backupEngine.test.tsx`
13, `db.test.ts` 1, `ktbSave.test.ts` +4, `helpContent.test.ts` +3,
`PreferencesWindow.test.tsx` +2 net); core unchanged at 1101. Full record: ADR 0115.

**2026-08-26 — DATA-SAFETY UNIT 3 SHIPPED: THE HONEST STORAGE SURFACE (ADR 0114), gate
green.** Third of the four data-safety units (ADR 0111), read-only — no backup engine
(that is Unit 4, ADR 0115). Three precedents, three already-shipped surfaces extended,
no new surface class: Google Docs' beside-the-title chrome fact → a new status-bar item
beside `saveState` (`EditorPage.tsx`, `ed-statusbar-storage`) reading `storagePersisted`
(ADR 0112) — "Storage protected" / "Storage at risk" / "Storage status unknown", and
nothing at all while `null` (not yet checked), the same discipline `saveState` already
follows. The fuller sentence rides the runtime-target item's own `BasisCard` two items
over — no new tooltip mechanism — and is written ONCE
(`storagePersistedSentence()`, `storagePersistence.ts`) so the status bar and
Preferences cannot say different things about the same fact. Counted WITH save-state,
not as a 7th status-bar slot (ADR 0013 caps it at six) — the same "two facts, one
question" accounting ADR 0015 already used for the two clocks. Excalidraw's help-area
disclaimer → the existing Saving/history/backups Help page gains the Safari nuance by
name (a home-screen install's own seven-day counter, not blanket immunity — the corpus's
verified WebKit wording) and the persistent/best-effort explanation, rather than a new
page. draw.io's at-the-decision-point warning → Preferences ▸ Backups gains three fact
rows in its existing `<dl>` shape: the same persisted-state sentence, a plain
`estimate()` reading ("N MB used, of about M GB available", never a percentage/bar —
ADR 0004), and automatic backups stated as an honest absence (none yet; the manual
`.ktb` export is the protection today). The pane's standing "no backup folder,
deliberately" prose is left untouched on purpose — superseded by ADR 0115, not this
unit — and the resulting tension (two adjacent facts saying almost the same thing for
different reasons) is named in the ADR, not smoothed over. `estimate()` is read locally
in the pane (no new provider state — nothing else consumes it). No vocabulary row
("storage"/"protected"/"used" are ordinary words, not a second meaning of a reserved
one; "backup" stays informal until Unit 4 makes it a real feature); both `EditorPage.tsx`
and `PreferencesWindow.tsx`'s `Precedent:` lines extended to cite the corpus entry.
Studio tests 1620 → 1648 (+10 `storagePersistence.test.ts`, +7
`StorageStatusItem.test.tsx`, +7 `PreferencesWindow.test.tsx`, +4 `helpContent.test.ts`);
core unchanged at 1101. Full record: ADR 0114.

**2026-08-25 — DATA-SAFETY UNIT 2 SHIPPED: PWA INSTALLABILITY (ADR 0113), gate green.**
Second of the four data-safety units (ADR 0111), built on ADR 0112. `vite-plugin-pwa`
(`generateSW`, `registerType: 'prompt'`) ships a manifest (`app/webManifest.ts`: name
"Katib Studio", short_name "Katib" — a technical field, not a branding decision —
standalone display, the Warraq paper token `#F6F3EC` for both colors) and a service
worker precaching the app shell, plus a Google-Fonts runtime-caching recipe with
`CacheableResponsePlugin` restricted to status 200 only (a real Workbox caching bug the
corpus cites). The four PNGs already in `public/` — a Fraunces "K" in the paper ink
token, EXPLICITLY PROVISIONAL, the real mark an owner call — became the manifest's
icons plus `apple-touch-icon.png` (its own `<link>`, since the plugin injects the
manifest link but not that one). A new `shared/pwa/registerStudioSw.ts` isolates the
one `virtual:pwa-register` import; `StudioProvider` registers it on mount (same seam as
ADR 0112's boot check, same testability reason) and posts ONE sticky notice — "A new
version of Katib Studio is ready." / "Reload to update" — when a worker is waiting,
never reloading on its own (ADR 0003/0011). WebKit's 7-day rule is recorded precisely:
an installed app gets its OWN usage counter, reset by use, not blanket immunity.
`workbox-window` needed adding as an explicit devDependency (pnpm's strict linking, a
build-tooling fix, not a design choice). No vocabulary/precedent/pattern row needed
(checked, not assumed). Studio tests 1608 → 1620 (+4 manifest, +3 wrapper, +5 provider
wiring); core unchanged at 1101. Live browser verification (SW registering and
controlling, manifest served, offline reload) follows as a dated ADR addendum — this
unit's own gate proves build + config + wiring only. Full record: ADR 0113.

**2026-08-25 — DATA-SAFETY UNIT 1 SHIPPED: PERSISTENT STORAGE + THE FULL-STORAGE ANSWER
(ADR 0112), gate green.** First of the four data-safety units (ADR 0111). A new
`shared/persistence/storagePersistence.ts` wraps `navigator.storage`'s `persisted()`
(silent) and `persist()` (may prompt, Firefox) behind a `boolean | 'unsupported'` type, so
"the browser has no Storage Manager API" is never confused with "checked and denied".
`StudioProvider` reads it silently on boot (a mount-time effect, chosen over `main.tsx` for
a testable seam) and makes the one possibly-prompting request from `save()`'s success path
— the writer's first explicit Save, a real gesture, per web.dev's/Dexie's own timing
guidance — fire-and-forget so a slow Firefox dialog can never hold up the Save button.
Gated to once per app lifetime by a `katib.storage.persistRequested` localStorage flag
(open to owner override); a fresh `persisted()` re-check answers the boot-race the spec
named; a denial is recorded honestly as `false` and never re-asked. Quota resilience rides
the same save path: `catch {` became `catch (err) {`, and a `DOMException` named
`QuotaExceededError` now gets its own specific notice (storage is full, the save did not
go through, use File > "Copy this project to a file (.ktb)…" to protect the work) while
every other failure keeps the generic text. `indexeddbRepo.ts` needed no change — the
error already propagated untouched. No vocabulary/precedent/pattern row needed (checked,
not assumed). Studio tests 1588 → 1608 (+12 `storagePersistence.test.ts`, +8
`StudioProvider.storagePersistence.test.tsx`); core unchanged at 1101. Full record: ADR
0112.

**Before this window:** MOBILE EDITING PHASE 6a (ADR 0110) ·
MOBILE SHELL PHASES 4a · 5 · 7 (ADR 0110) · MOBILE SHELL PHASES 1–3 (ADR 0110) ·
NATIVE MOBILE SHELL ADOPTED + GROUNDED (ADR 0110) ·
DATA-SAFETY PHASE ADOPTED + GROUNDED (ADR 0111) ·
.KTB EXPORT/IMPORT FIXED AT THE RULE (ADR 0012 addendum) ·
PREVIEW SHOT CUTS ARE PER-PASSAGE (ADR 0076 addendum) · THE `▸` → `>` PATH-SEPARATOR
SWEEP (ADR 0108) · BILINGUAL ARABIC HAND-OFF FILENAMES (ADR 0107) — and everything
older, in
[`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) verbatim.
