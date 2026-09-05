# Handoff — read this first

Katib Studio is a local-first, multi-format writing studio for English and Arabic. The separate Deewan show/analytics product is later and remains out of scope (ADR 0001).

Read [`NOW.md`](NOW.md) first — the destination, the gap, the next unit (ADR 0154) — then this file (ADR 0109). The Charter and ADRs own product and decisions; [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) owns recovered-capability identity/disposition (open it before touching any recovered feature); the roadmap owns sequence; NOW owns the current state and the live stop boundary; [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md) owns what is waiting on the owner and what was left open on purpose (raise its §A items early). `reference/` is supporting provenance/history, not a second plan.

## Non-negotiable working constraints

1. Follow the written roadmap. Do not turn a plausible idea into an unscheduled feature.
2. Research familiar patterns before any design work. Use established writer/studio conventions (for example Word, Scrivener, Premiere, Final Cut, and Apple HIG); do not invent a UI pattern or hardcode format/product configuration.
3. ADR 0013 is the workspace law: Navigator lists, Canvas/Lenses, Inspector for current-selection facts, Shelf for time/sequence instruments, and Deliverables for export. One fact gets one home. Respect the container budgets and use the command registry as the single wiring seam.
4. The canvas is always one continuous editable page and all panels remain reachable; no capability-gating modes or overlays over writing (ADR 0003).
5. Use honest labeled values, not fake scores or color verdicts (ADR 0004). Craft/AI stay pull-only and post-hoc.
6. When a live browser is available, verify behavior in a fresh tab and make a functional check before any owner-led visual pass.
7. **Know what each verification surface is blind to, and never make a claim it cannot support.**
   The Browser pane and jsdom have a measured list of blind spots (scaled coordinates after a
   resize, key names that are not DOM key names, no `event.code`, no form submission, no
   animation clock, `innerText` on hidden subtrees, and more), and F4 found that six of its
   fifteen reported defects were this list rather than the studio (ADR 0047 §6). Read
   [`reference/browser-harness-blindness.md`](reference/browser-harness-blindness.md) before
   driving the pane or calling anything broken from it. The rule that survives every item:
   evidence is a state check, never "it took too long" or "nothing happened yet", and a
   positive control sits beside every negative one or the finding is not a finding.

## Current state — read NOW.md

Per-unit state lives in [`NOW.md`](NOW.md) (the window) and each unit's ADR — not here (ADR 0109; this section once duplicated ~8 KB of it). Two standing notes that belong to THIS file because they are operational, not state:

- **★ INFRA-STALL MITIGATION — apply to EVERY future build agent.** Delegated build agents hang on (a) starting a browser / dev server to "verify," and (b) very large monolithic edits. The proven fix: **brief each agent to NOT start a browser and to COMMIT the instant the gate is green, and DECOMPOSE broad features into narrow pieces.** When an agent does hang, its worktree WIP is often complete — SALVAGE it (`git -C <worktree> status`; finish records + gate + commit) rather than rebuild. macOS has no `timeout` — use `gtimeout` or none.
- **⚠ Every writer-facing Arabic string in the packs/chrome catalogs is a first-pass professional-MSA translation that NEEDS OWNER (native-speaker) VERIFICATION** — flagged in each catalog file's header and in ADRs 0101/0102; several code comments cite this file for that flag.
- **★ MOBILE BUILD IS IN PROGRESS (ADR 0110).** The binding acceptance bar is `reference/mobile-ux-acceptance-criteria-2026-08-25.md`; grounding is the three `research/mobile-*` corpus entries. Two operational rules for every mobile unit: **(1) desktop must stay untouched** — gate touch behaviour behind `@media (pointer: coarse)` and layout behind a width breakpoint (neither can match a full-width mouse desktop); touch handling is ADDITIVE, never removing the mouse/keyboard path; verify at a real 375px coarse-pointer viewport in a fresh tab, minding the harness blindness list (constraint 7). **(2) The mobile editing unit (accessory bar + typing) carries a STANDING REAL-DEVICE OBLIGATION**: ProseMirror has documented Android software-keyboard/composition bugs tied specifically to MARKS (bold/italic/highlight) — the studio's own model — so it is not "done" until typing with a mark toggled on is verified on a real Android device with the stock keyboard; DevTools device emulation does not reproduce IME timing and is insufficient.

## Stop boundary — lives in NOW.md

The LIVE stop boundary is [`NOW.md`](NOW.md)'s "Stop boundary" section — one fact, one home (ADR 0109). The boundary prose that used to sit here (the N7/N8-era detail) is preserved verbatim in `reference/now-archive-2026-08.md`; the standing prohibitions that outlive any phase are listed in NOW.md and owned by their ADRs.

## Library redesign acceptance

ADR 0199 replaces the Library presentation. Its PR stays draft until desktop/mobile,
both themes, Arabic names and project-action hit targets have been checked in a real
browser. The current browser policy check is unavailable; do not bypass it.

## Run and verify

- Studio: `pnpm --filter @katib/studio dev` → `http://localhost:5175`.
- Public site (ADR 0151, `apps/web`): `pnpm --filter @katib/web dev`. Its own gate is `pnpm --filter @katib/web run gate` (fourteen steps; every one must stay green). The browser suite is `pnpm --filter @katib/web run test:a11y` and the vitals budget `… run cwv` — both start browsers, so they are per-phase/pre-release like the app's own e2e, never per-commit. `… run shots` and `… run og` produce the real assets — both RUN GREEN as of addendum 10g (the shots drive the app's ⌘K palette; re-capture triggers are in the script header). Do not start a browser to "verify" this package in a delegated agent (infra-stall rule).
- Production bundle: `pnpm --filter @katib/studio build` → `apps/studio/dist/` (static; the PWA files plus the `_headers`/`_redirects` deploy config, ADR 0120); serve it locally with `pnpm --filter @katib/studio preview`.
- Targeted checks: `pnpm --filter @katib/studio typecheck`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio test`; core: `pnpm --filter @katib/core test`.
- Before writing an ADR: `pnpm run studio:adr-claim <kebab-slug>` claims its number on the `adr-numbers` branch and prints the filename and Numbering line (ADR 0185). `pnpm run studio:adr-numbers` is the gate's ninth step; `node tools/adr-number.mjs list` prints the ledger.
- Real-browser acceptance (per-phase / pre-release, NOT the per-commit gate): `pnpm run studio:e2e` — Playwright over Chromium/Firefox/WebKit + a Pixel-7 profile (ADR 0126). This suite, not the browser pane, is where timing/real-key/focus claims get proven — constraint 7 still binds the pane.
- PWA-only acceptance: `pnpm --filter @katib/studio exec playwright test e2e/pwa.spec.ts` checks service-worker activation, the manifest, and the real persistence answer in Preferences ▸ Backups (ADR 0162), across the three desktop engines.
- Do not use root `npm install`; Studio uses pnpm. When browser access is available, verify in a fresh tab.

## Ad-Variant Matrix acceptance

ADR 0200 requires real-browser typing, save/reopen, both themes, small-screen and
Arabic verification. Browser policy verification is unavailable; do not bypass it.
The [grounding spec](reference/ad-variant-matrix-grounding-2026-09-05.md) is the reviewer’s entry.
