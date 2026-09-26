# 0150 — The public deployment's posture: the phone wall and the unindexed app

**Status:** Accepted, 2026-08-29. The wall was lifted by the owner on 2026-09-26 (ADR 0247 point 10): the app no longer reads `VITE_SMALL_SCREEN_GATE`, and `SmallScreenGate` is gone. The unindexed app stands. **Owner decisions:** 2026-08-28 (the gate; the quiet test channel) and the standing plan rule that the app surface is never search-indexed.

## Context

The studio is about to go live on a public URL as a **quiet test channel** — friends and the owner testing while development continues locally; the announced launch is v1.0, later (owner, 2026-08-28). Two posture decisions gate that first deployment:

1. **Phones get an honest wall, not a half studio.** The owner: the mobile version "needs a lot of work and i haven't actually sat down for it yet and if i do i will keep perfecting and never ship." The mobile build (ADR 0110) continues on its own acceptance bar; until that bar is met *by decision*, the deployed app must not present a half-ready phone experience to strangers.
2. **The app surface is never indexed.** The public site (when it exists) is the indexable surface; the workspace is not a document.

## Decision

**The wall.** `SmallScreenGate` (`apps/studio/src/app/SmallScreenGate.tsx`) wraps `<App/>` in `main.tsx`: on a phone-shaped screen it renders a full-screen bilingual notice instead of the workspace — the real reason stated plainly ("not ready to our standard yet… we'd rather not hand you half a studio"), no fake "coming soon," no URL hardcoded ("open this same address on a bigger screen" stays true on the workers.dev test channel and after the domain cutover alike).

- **Phone-shaped = the studio's one existing meaning of compact:** it reuses `useCompactShell` (ADR 0110 — Material's compact bound, `max-width: 37.5rem`, live via matchMedia). One breakpoint, one meaning; no second width semantics invented.
- **Precedent** (the census line in the component): the *posture* — a serious editor deliberately not shipped on phones — is Descript's desktop-only editor and Figma mobile's scoped-down, honestly-named app (`research/mobile-app-shell-and-navigation.md`, checked 2026-08-25, "As applied" note added this date). The *form* reuses the studio's own full-screen notice shape (ADR 0128's boundary fallback) — per ADR 0046, a shipped pattern beats a transcribed new one.
- **Build-flag scoped, deliberately NOT `import.meta.env.PROD`:** the e2e suite runs the **built bundle** (`playwright.config.ts` webServer: `vite build && vite preview`), so a PROD-keyed gate would wall off the Pixel-7 project and every mobile spec. Only a build that sets **`VITE_SMALL_SCREEN_GATE=1`** gates — the deployment's build command carries the flag; dev, unit tests, e2e and local preview never see the wall. `SmallScreenGate.test.tsx` pins both sides; the load-bearing case is *flag off + narrow screen → the app renders*.
- **Bilingual by exception** to the English-first chrome rule (DEV-D-028): a wall must explain itself to both halves of the audience. Its Arabic is first-pass MSA carrying the same needs-native-verification flag as the catalogs (§A12).

**The unindexed app.** `<meta name="robots" content="noindex">` in `index.html`, plus `X-Robots-Tag: noindex` on `/*` in `public/_headers` — belt and braces, because whether the deploy host honors the `_headers` file is per-host; the meta is unconditional.

## Honest limits

- A landscape phone wider than 600px passes the wall. That is the cost of reusing the one shipped compact bound instead of inventing a second breakpoint semantics; tightening it is a decision, not a drift.
- The Webflow "Designer needs a larger screen" wall — the folklore-famous instance of this form — was searched for and **not cleanly verified** this pass; the grounding rests on the corpus's Descript/Figma citations and the reused in-house form, and says so rather than citing folklore.
- `X-Robots-Tag` via `_headers` on Cloudflare **Workers static assets** is unverified until the first deploy's response headers are read back; the meta tag covers the gap either way.

## Addendum, same day — the deploy config, and `_headers` support confirmed

The test channel's Cloudflare deploy config landed as root `wrangler.jsonc` (assets-only Worker: `assets.directory = ./apps/studio/dist`, SPA fallback per the launch plan; no worker script). The dashboard's build command carries the wall's flag and is documented in the file's own head comment. Naming note: the launch plan names two configs (`wrangler.studio.jsonc` / `wrangler.web.jsonc`); the single root file is the one-surface pragmatic form and renames when the web surface lands. And the honest limit above softens: Cloudflare's own docs confirm `_headers` **is** parsed by Workers static assets (checked 2026-08-29) — the live response-header read on first deploy remains the final proof.

**Live-verified on the first real deploy (same day, `katib-studio-app.monzirbashir.workers.dev`, version `5d3f0ed8`):** `x-robots-tag: noindex` returned on the wire — the `_headers` question closed by measurement, not docs; meta robots served in the HTML; `sw.js`/`index.html` `must-revalidate` and hashed assets `immutable` confirmed live (ADR 0120's rules in production); a bogus path returns 200 + the app (the SPA fallback working); both languages' wall text present in the served bundle (the flag baked); and the wall rendered correctly at 375px in a real Chromium pane — flipping live on resize via the matchMedia listener — while desktop width boots the library normally. Remaining on-device checks (real phone, PWA install, offline relaunch) are the owner's acceptance pass. One deploy-time finding recorded in ADR 0120's addendum: `_redirects` was refused by the platform and deleted; the fallback's one home is `wrangler.jsonc`.

## Addendum 2 (2026-08-29, owner look-pass) — one line, one language, the ruled name

The owner saw the deployed wall and ruled four corrections, all shipped the same day:

1. **The copy read as AI-written** — the owner pointed at Wikipedia's "Signs of AI writing" catalog, and the shipped text was guilty as charged: the em-dash tic ("— for now"), the confiding direct address ("we'd rather not hand you half a studio"), and an explanation the reader never asked for. The full 60-sign catalog is kept as the standing copy checklist (the launch folder's `14-AI-WRITING-SIGNS.md`); the replacement standard is the owner's: say the one thing, once, plainly.
2. **No excuse text.** Why the phone version isn't ready is not the visitor's business. The wall is now ONE centered line: "Katib Studio needs a bigger screen." / «استديو الكاتب يحتاج شاشة أكبر.»
3. **Never both languages on one screen.** One language at a time: first visit follows the browser's language, a button (each language named in itself — the switcher convention) switches, and the choice is remembered (`localStorage`, storage failures falling back gracefully). This supersedes Addendum-0's "bilingual by exception" reasoning — the exception now covers only the switcher's own label.
4. **The Arabic name is استديو الكاتب** (owner ruling — settling the launch folder's D5 with a form none of its candidates had). The wall carries it; every launch-folder surface was updated to match.

The test file pins all four: the exact one-line strings, single-language rendering, the switch with `lang`/`dir` and persistence, and the unchanged load-bearing flag-off case (7 tests).

## Addendum 3 (2026-08-31, owner flag) — the in-app explainers pass the same gate

The owner flagged live screenshots of the Brief view, the Packaging view and Preferences ▸ Saving and backups as AI-written, and ordered the class fixed, not the instances. The class is the app's explainer sublabels: the field helps, section metas and standing notes under labels. The gate is the same catalog Addendum 2 set for the wall (`reference/ai-writing-signs.md`); the operative signs found were em-dash spliced asides, "not X and not Y" negation chains, appositive re-explanations, reassurance address ("so you know exactly what is protecting your work", "does not save behind your back"), and labels re-explained to the writer who just read them.

The sweep rewrote or cut those strings across the class: the Brief field helps (ADR 0026 — the trade terms stay, per that ADR's own rule and `BriefView.test.tsx`'s pin), the Packaging metas and notes (ADR 0024; the "You write it" openers are gone, and the ADR 0004 hedges stay said once — "an estimate", "the convention"), the Preferences panes (ADR 0034, with the backups facts of ADR 0114/0115 kept whole in plain sentences — the intro is now "The studio saves only when you save."), the write-back hints (ADR 0079), the materials stamps and their Help glossary twin (ADR 0040), the shorts plan helps and screen-note notes (ADR 0082 era), the tension strip and preview captions (ADR 0004's hedges kept without their negation tails), and the pack helps in `packagingProfiles.ts` and `formats.ts` (ADR 0002 data). Tests pinning changed strings had their quotes updated and nothing else; `standingProse.test.ts` rows moved with their lines. Two scope notes: the packet generator's files were left untouched on purpose (a parallel pass owns them tonight), and the app's explainer catalogs carry no Arabic mirrors — the in-scope Arabic (the wall, the tutorial script) was read and needed no change.

## The lift

The wall comes down when the mobile build reaches its acceptance bar (`reference/mobile-ux-acceptance-criteria-2026-08-25.md`, ADR 0110 — including the standing real-Android-keyboard obligation) **and the owner says so** — by removing the flag from the deployment build command, with an addendum here. Never by drift.
