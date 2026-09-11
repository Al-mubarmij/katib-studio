# Unbuilt inventory — everything not yet made (2026-08-29 snapshot)

_Banner, 2026-09-11 (ADR 0221): history. It is a pointer file and says so itself, so it goes stale by design. The live measure of what is unbuilt is [`../roadmap.md`](../roadmap.md), with the open-questions files for what waits on a decision._

**What this is.** A one-time, dated ROLL-UP of everything relating to Katib Studio and
the YouTube long-video project that is not yet built — gathered from every record that
holds "not made" state so it can be read in one place. It is **not build authority and
not a plan**: the authoritative homes stay `OPEN-QUESTIONS.md` (waiting-on-owner /
left-open), `owner-feedback-2026-08-27.md` (the register), `roadmap.md` (sequence),
the ADRs (decisions), `FEATURE-REGISTER.md` (recovered capabilities), and
`STUDIO-IDEA-ATLAS.md` (candidate memory). This file just points at them, deduplicated
and grouped by area. It will go stale — trust the sources over this snapshot.

Built from a four-way read-only sweep on 2026-08-29 (OPEN-QUESTIONS · the 67-row
register · all ADRs + the multi-phase design docs · roadmap/feature-register/idea-atlas/
NOW). **Scope:** the studio + the YouTube long-video workflow. The separate Deewan
show/audience-intelligence product (ADR 0001, its own repo since 2026-08-20) is out of
scope, as is the archived studio-vision and the far-future `the-studio-tomorrow/`
research.

**Status tags:** 🐞 BUG (open defect) · 👤 OWNER (a decision only the owner can make) ·
🅿 PHASE (planned/sequenced work in an approved thread) · ⏸ DEFERRED (refused on purpose,
with a reason) · 📱 IN-PROGRESS (mobile shell) · 💡 CANDIDATE (named, not sequenced).

---

## 1. The linked/repurposing model (row 50 · ADR 0149) — the biggest active thread

Connecting derived documents (Newsletter/Thread/Article/Short) back to the Script.
**Built:** phase 1 (birth records), phase 2 (`.ktb`/import/duplicate portability),
phase 2b pieces 1–2 (Promises/Threads + Shorts capability gating). **Not built:**

- 🅿 **Phase 2b piece 3** — gate the "Speaking ≈" clock, the Teleprompter/Preview/Shorts/
  Coverage lenses, and the Pronunciation guide on `editorSurface`/`previewLenses` (leaks #4,5,6,7,8,11).
- 🅿 **Phase 2b piece 4** — the Packaging & Deliverables **tree rows** read the document's own
  format, not the project type, so a Newsletter stops showing YouTube packaging rows (leaks #3,#12).
- 🅿 **Phase 2c** — the Short gets its OWN slice preview instead of reusing the long-video lens (row 55b).
- 🅿 **Phase 3** — the visible payoff: the per-section **staleness marker** + the Inspector **Script card**
  (source name, then-vs-now compare, Show in Script, Mark as caught up, verbatim replace greyed-with-reason).
- 🅿 **Phase 4** — the script's side: **"Used in: Newsletter, Thread"** on the script section + a quiet Navigator mark.
- 🅿 **Phase 5** — exact **passage links** across documents (a stat/quote in the newsletter tied to the script's words); its own ADR.
- 🅿 **Phase 6** — records reconciliation (ADR 0038's dated supersession, rows 32/50 stamps, Help copy).
- 🅿 **Phase 7** — per-written-format **instrument sets** (Newsletter subject/preheader/slug/social-image; Thread length limits; each format's own preview); its own ADR.
- ⏸ The **Cuts tray** doesn't carry a section's link (restore returns words without the birth record).

## 2. Colour / theme

- 👤 **The whole palette is rejected — three times** (warm near-black, neutral-cool + teal,
  neutral-cool + indigo). Owner ruled "keep building, settle colour later"; the next pass
  must start from the owner's own concrete references/admired apps, not a fourth Claude-picked
  colour. Floor to clear: darker/higher-contrast, an accent that isn't indigo, a base that isn't
  cream, a premium read. (row 65 · ADR 0148)

## 3. Visual identity & branding

- 👤🅿 **The real identity mark** — execute the owner's fused **kaf/K** concept ("one form, two
  scripts") on a Claude Design canvas; owner said "name yes, canvas later" (Arabic name استديو الكاتب confirmed). (§A14)
- 🅿 **The app icon** — the 4 provisional letterform PNGs get replaced once the mark exists (ADR 0113).
- 🅿 **The full brand presence** — favicon, GitHub/LinkedIn/YouTube/X avatars + banners, OG/social image,
  a short brand-guideline note; all follow the mark (identity research surface inventory). (row 43)

## 4. Naming & vocabulary decisions

- 👤 **"Promise" split** — rename the top-bar strip to a craft term (naming research done — "Promise" is the
  convergent trade term; owner picks), land the `vocabulary.test.ts` row, then build the deferred **setup/payoff
  canvas badge** and the owner-ruled **nested promise ledger**. (§A17 · rows 6/41/57 · ADR 0133)
- 👤 **"Shelf" → a non-colliding name** (Panel collides — 19 offences) + name the **"Findings"** tab + decide
  bottom- vs right-dock for Findings. (§A11 · row 5 · ADR 0098)
- 👤 **Per-short label collisions** — "Caption" vs the Captions deliverable, "Hook" vs the video Hook role (§A5 · ADR 0059).
- 🅿 **"Minimal" mode** — the NAME is decided but the dock-clearing MODE itself is unbuilt (C-048, buried in a resolved entry).

## 5. Inspector / Properties dock

- 👤 **The Inspector tab** — owner is questioning it (existence/name/density/contents); flagged "raise FIRST." (§A13)
- 👤 **The Properties dock material** — `.ed-tabpanel` wears canvas tone not panel tone; one coupled pass over dock
  tone + Inspector card contrast (mockup + 10-system survey ready). (§A1 · ADR 0045)
- ⏸ **Icon-control follow-ups** — SourcesGroup/CommentCard/PromisesGroup still wear worded buttons; ProjectTree/Binder
  move-up/down have no visible tooltip; "Go to passage/source" has no glyph. (§B16 · ADR 0017)
- 👤 **Whole-document comments review surface** (Docs/Word Review pane) — parked pending the dock decisions above. (row 38 · ADR 0054)
- 👤 **Selection-time comment affordance** (margin/gutter icons) — no replacement built when the floating bar was removed (ADR 0055).

## 6. Teleprompter

- 🐞 **Play still doesn't scroll in real Safari** — reopened after the sub-pixel `scrollTop` fix didn't hold; no new diagnosis. **The one open defect.** (rows 20/62)
- 🅿 Accessibility reading font (OpenDyslexic/Lexend) — needs a font-vendoring pass (broken path). (§A8a)
- 🅿 Gear menu clips against the navigator at narrow width. (§A8b)
- 🅿 Confirm the reading-theme default = Dark (prompter standard). (§A8c)
- ⏸ Cue-indicator style picker; tunable countdown, paging/tap-to-scroll, voice-follow, bionic reading, per-document settings; editable numeric size field; size slider — all deliberately out. (ADR 0083/0084)
- ⏸ Voice Sync (live-mic follow) — out; needs a recording-time signal the pre-production studio has no access to. (ADR 0074)

## 7. Export & deliverables

- 🅿 **Export submenu** (pick the document → then the file type) — grounding dispatched, nothing built. (row 64)
- ⏸ **Two-column AV script** export (video/visual beside audio/narration, Celtx shape). (§B13 · ADR 0143)
- ⏸ **PDF/Word on the written formats** (Newsletter/Thread/Article) — one data edit (`shipPresets`), withheld to avoid hardcoding. (§B13)
- 🅿 **DOCX import** — its own roadmap row (no browser-side `.docx` parser found). (§B13 · roadmap)
- ⏸ Timed captions (real WebVTT/SRT), music/SFX cues, an asset checklist/BOM — deferred/out (pre-production scope). (ADR 0025)
- 🅿 Real shot-coverage numbers in the exported shot-list CSV/HTML (blank today). (ADR 0089)
- 🅿 Dubbing-script export (timed speaker/source/translation table, DAPT). (roadmap)
- 👤 Two human checks nothing automates: the OS print dialog, and an Arabic `.docx` opened in real Microsoft Word. (§B13)

## 8. Translations · localization · Arabic

- 👤 **Verify the 183 first-pass Arabic strings** — one native-speaker sitting; review sheet ready. (§A12)
- 🅿 Sentence-level translation pairing (CAT-tool default; today section/paragraph grain). (ADR 0053/0069)
- 🅿 Paragraph-grain identity for marks/staleness inside translations. (ADR 0070)
- 👤 Language picker as a real pack-data list, not free-typed text. (ADR 0053)
- 🅿 Translation staleness flag surfaced in the Hand-off pre-flight report. (ADR 0069)
- 🅿 A fuller Arabic vocabulary pass + two flagged term splits (الترجمة vs التسميات التوضيحية; الثلث السفلي). (ADR 0107)
- ⏸ Arabic date-time control human look (teaser). (row 16)
- 👤 Hand-off Arabic decisions: sponsorship carry-over; localize the shared paceBasis/chapter-times sentence (packet-only vs shared); the packet-language trigger; ASCII-only filenames; the path-separator "and then" Arabic wording. (ADR 0101/0080/0147)
- ⏸ Whether an Arabic UI localizes the B/I/U icon letterforms — check real Arabic Word/Docs first. (§B8)
- 🅿 Bilingual chrome — the UI itself (not just content) mirrored for Arabic (FR-U216); Arabic depth bundle: lexicon (FR-U192), tashkeel overlay (FR-U248), digit/date profiles (FR-U271), dialect/register. (roadmap)

## 9. Shelf · lenses · overviews

- 👤🅿 **P7 rundown** lane/view — grounded; placement (a read lens vs the Shelf) is the owner's call. (roadmap · ADR 0089)
- 🅿 The **exposure bar** (coverage over runtime) + footage-type colour/lanes. (ADR 0089/0095)
- 🅿 Synced horizontal scroll across Shelf lanes. (ADR 0033)
- 👤 Skim + Coverage → one columned overview (Scrivener Outliner)? (§A2)
- 🅿 Typeset lenses (paperback/phone previews) — the "seeing" half of the cold-read pair. (roadmap)
- 🅿 RhythmTab placement follow-up (ProWritingAid precedent; grounded). (roadmap)

## 10. Read-aloud & preview

- 🅿 **Read-aloud preview ("the cold read")** — stranger-voice record-a-read for timing/pronunciation/captions. (roadmap)
- 🅿 True multicam "always on some camera" persistence in Preview (per-video toggle). (ADR 0076)
- 👤 "A-roll / not specified" labelling for an unmarked preview moment (honesty question). (ADR 0076)

## 11. Materials & sources

- 🅿 A real reading surface for long Materials notes (a 10k-word pasted source) — 70ch measure/text-size. (ADR 0028/0040)
- 👤 The Materials Direct-quotation & Rights fields — keep, change, or remove. (§A4 · ADR 0040)
- 👤 Project-shared vs document-private Materials. (ADR 0033)
- ⏸ Rights travel with a quote / the retained source copy attached to the quote card (FR-U251). (ADR 0026)
- 🅿 Cross-panel drag-to-link (drop a source onto a line, no mode switch). (roadmap)
- 👤 Let a passage-link point at a Direct-quotation field's specific text (data-model change). (ADR 0047)

## 12. Library & project lifecycle

- 🅿 Archive UI (distinct from Trash). (ADR 0016)
- 🅿 Whole-library backup (today's auto safety-copy is per-project only). (ADR 0016/0115)
- 🅿 Identity-aware update/merge `.ktb` import (today import only ever adds a copy). (ADR 0016)
- 🅿 Nested projects. (ADR 0016)
- 🅿 Shared-dependency promotion rules when moving/splitting documents. (ADR 0016)
- 💡 Idea inbox / quick-capture into a project inbox (FR-U011). (ADR 0023)
- 💡 Saved library searches + recent documents (FR-U180). Series/episode management across projects. (roadmap)

## 13. Data & file format

- 🅿 `.ktb` v2 ZIP bundle for binary assets (ships "when assets arrive"). (ADR 0012)
- ⏸ Chromium "keep writing to this handle" save polish (non-portable). (ADR 0012)
- 🅿 Version history fully behind a port abstraction. (ADR 0012)
- 👤 File System Access API for downloads → a truthful "Saved" (changes every download; own ADR). (§B4 · ADR 0047)
- (✔ "clear local data" escape hatch — **RULED NO** by the owner 2026-08-28; not being built.)

## 14. Seed structure / new-document shape

- 👤 **Seed-shape fork** — blank/opt-in vs the guided Hook/Context/Payoff/CTA skeleton (P9). (§A6 · roadmap · ADR 0097)
- 👤 Starting-skeleton fork — at project creation vs a separate "insert structure" action. (ADR 0097)
- 🅿 The Chapter/Section role seed structure (the role half shipped; the seed work is Phase 9). (§A6 · ADR 0097)

## 15. Accessibility residuals

- 🅿 `patterns.test.ts` guard rows for `role="tree"`/`menu"`/`dialog"`/live-regions (a canonicalization design call). (§B6 · ADR 0125)
- 🅿 An RTL screenshot-diff visual-regression layer. (ADR 0125/0126)
- ⏸ RTL directional-glyph mirroring (back/forward arrows) — when an RTL UI chrome ships. (§B15 · ADR 0147)
- 🅿 A TeleprompterLens component-render test (deferred to the real-browser layer). (ADR 0123)
- 👤 The standing human look-pass — a real VoiceOver/NVDA session + a real visual RTL read (no automation replaces it). (NOW)

## 16. Motion, chrome & small polish

- ⏸ Enter/exit easing-curve split (mint the tokens when a real exit animation first needs them). (§B18)
- 👤 View Transitions adoption decision (its own ADR). (§B18)
- 🅿 No-break-space normalization + an invisible-character inspector (FR-U272). (ADR 0028)
- ⏸ A third pointer to where the runtime target lives (product decision). (§B7g)
- ⏸ Two "where am I" disagreements — a deliverable page's landmark name; Hand-off's tree selection. (§B7h · ADR 0050)
- 🅿 Unify the two floating-menu positioners (own refactor ADR). (§B5)
- 🅿 A pending affordance for `openDocument` — needs a real-clock lag measurement first. (§B1)

## 17. Mobile shell (📱 IN PROGRESS · ADR 0110 — desktop stays untouched)

- 📱 Phase 4b — a drag-detent "peek sheet" for Inspector/Shelf on mobile.
- 📱 A mobile home for the status-bar readouts (hidden at phone width today).
- 📱 Phase 6b — the keyboard accessory bar (toolbar above the on-screen keyboard) + the standing **real Android marks/IME test** (real device).
- 📱 Phase 8 — the tablet/medium tier (own grounding pass).

## 18. Craft instruments (recovered, unsequenced — no work without adoption)

- 💡 The named-but-unstarted craft family: Spark, Worry Ledger, the widened constraint/corset family, Obvious List; a motif/callback tracker with rest rules; light sourcing-status labels; a piece-prep brief. (roadmap)
- 🅿 A title/hook + thumbnail-text pack (candidates + a length meter). (roadmap)
- 💡 A sensitivity / voice-guide check against your own banned-terms/tone list. (roadmap)
- 🅿 **Names/terms index** (FR-U184/U185) — one page per person/place/thing, agreed spelling, mention list; the only rows the register marks **sequenced** ("Next 3 if capacity").

## 19. Other named owner-decisions & deferred items

- 👤 Effect labels on commands ("what this changes") — no real precedent found; owner points at one or drops it. (§A10 · ADR 0079)
- 👤 Claim + disclosure pairing (Fork A: bake the caveat into copied text, or warn-but-don't-carry). (§A10 · ADR 0080)
- ⏸ Read-aloud, persisted reader state, stored formatting marks; session/day/project writing targets; sponsor-read placement vocabulary + disclosure text. (ADR 0026)
- 👤 The license-grant posture — swappable in one commit if the owner ever wants to grant something. (§A15b · ADR 0117)
- ⏸ ADR-recorded owner-overridables — `manualChunks` skipped, `PreferencesWindow` kept eager. (NOW)

## 20. The candidate pool — named, but NOT planned (a memory, not a queue)

Two records deliberately hold far more than the studio will build, so nothing drops by
omission. These are **not** the concrete work above — treat them as a library to pull from:

- **Feature Register** — ~49 pending recovered-capability rows (candidate / owner-decision,
  none cut, none shipped): e.g. Story Bible entity pages, a private writing journal, an
  end-of-read report, told-vs-shown sweep, sentence genealogy, cut-ability marks, an argument
  map, a timeline explorer, deterministic date/number/quote extraction, a cross-piece source
  register, source-link rot detection. Most are `Future/unsequenced`.
- **STUDIO-IDEA-ATLAS** — ~**900** candidate ideas across 32 discipline domains + 39 "Rooms" +
  89 compound systems, explicitly **"candidate memory, not build authority," UNDECIDED by
  default**, mostly aimed at a hypothetical mature semantic-production studio far beyond today's
  one-YouTube-video tool. It also holds **130 explicit REJECT guardrails** (things NOT to build —
  quality/engagement/credibility scores, covert recording, turning Katib into a DAW/CAD/photo
  editor, silent Arabic mirroring, etc.). Read the file to pull from it; it is not a backlog.

---

## Out of scope (named so it's clear they were considered and excluded)

- The separate **Deewan** show/audience-intelligence product (ADR 0001) — its own repo since 2026-08-20.
- `docs/studio/the-studio-tomorrow/` — far-future writer-cluster & bottom-panel research, not authorized.
- `docs/_archive/2026-08-12/studio-vision/` — the superseded former vision material.

---

*Snapshot only. Live homes: OPEN-QUESTIONS.md · owner-feedback-2026-08-27.md · roadmap.md ·
the ADRs · FEATURE-REGISTER.md · STUDIO-IDEA-ATLAS.md. Regenerate rather than trusting this
once dates have moved.*
