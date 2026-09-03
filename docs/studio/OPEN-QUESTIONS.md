# Open questions — what is waiting, and what is deliberately left open

_Last reconciled: **2026-08-21**, after **all Phase-1 owner-decisions were settled** (the owner ruled on every pending row): the DECIDED label-only Tier-1 rows are **built** — **A5** (per-short label renames, ADR 0059 addendum), **A2d** (dead-⌘W drop + forbidden-key guard, ADR 0061), **A2b** (strikethrough ⌘⇧X, ADR 0062) and **A3** (the "Minimal" mode name, records-only) — all in §C. **A2e** is also now **built** (ADR 0063 — keep the "Documents" group, show the "Video script" badge only when the project spans ≥2 formats; in §C). **A4** is also now **built** (2026-08-23, ADR 0077 — CUT BOTH Material fields, Phase 5's first step; in §C). The remaining rows are **DECIDED, pending build in their phase**: **§A6** (all seven ruled: C-072 add a Chapter role → Phase 9; C-083 runtime line only → Phase 8; C-059/C-080/C-084/C-086/C-069/C-088 keep as-is — no build). Every ► line says whether a row is DECIDED-built, DECIDED-pending-build, or still open. No Phase-1 row is waiting on the owner. Earlier the same day: the F7–F11 reconciliation (phased-plan Phase 2) added **§A6** — seven owner-decisions it surfaced, not defects. Earlier the same day: the shorts regrouping shipped (ADR 0059 — the Shorts export view now presents its four per-short fields as their true 3+1 shape; adds A5 above — the two per-short label collisions, raised as owner rename decisions). Earlier: the de-personalization pass's #6 captions-per-language / transcript-cut shipped (ADR 0053, superseding ADR 0036 §3; adds B10 below — the deferred per-language packet files). Earlier the same day: #5 quote card → an outside voice pinned by position (ADR 0052, superseding ADR 0032; opened or closed nothing here). Earlier: #4 shot-list → anchored passages (ADR 0025 addendum; adds B9 below), #3 estimated position (ADR 0051; opened or closed nothing here), strikethrough as the sixth mark (ADR 0035 addendum, which closed A2b — see §C), the colour-picker grid (ADR 0048 addendum) and the timing-pace fix (ADR 0042 addendum)._

**What this file is for.** ADR 0008's rule is that nothing is dropped by omission: a thing
is either built, or refused on purpose with the reason written down. Two kinds of thing
kept falling between those — a decision only the owner can make, and a defect a phase
deliberately did not fix — and they had no home, so they lived in the tail of whichever
ADR happened to mention them and were found again by accident. **This file is that home.**

It **schedules nothing and authorizes nothing.** `roadmap.md` owns sequence and `NOW.md`
owns the live stop boundary; a row here moves only when the owner says so, and it is
deleted only when it is genuinely answered — with the answer recorded in its owning ADR,
not here.

**How to use it:** read it at the start of a session, raise anything under §A early rather
than at the end, and add a row whenever you leave something unfixed on purpose.

---

_Reconciled 2026-08-24 (records pass, ADR 0109 addendum): the fully-resolved rows A9, B7d, B7i, B10, B11 moved to §C, and B2 moved there as MOOT (ADR 0077 cut the field it depends on); C-072's role half is marked shipped (ADR 0097). §A12 (verify the first-pass Arabic strings) was added the same day._

## A. Waiting on the owner — raise these early

### A20. "The copywriters project types" — which cluster, and the order of the road (NEW, 2026-09-03)

The owner opened 2026-09-03 with: start with the copywriters project types, and look
whether they are already researched and grounded. Two clusters in the record answer to
that name, and the answer decides what the next spec page is about:

- **The written formats of the Creator Cluster** (Newsletter, Article, Thread). These are
  the road NOW.md §3 names, Newsletter first (ADR 0154, a recommendation the owner may
  reorder). A copywriter writes all three.
- **The Copywriting family** (naming, ad variants, microcopy, sales page, email sequence,
  brand coherence). `the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md` §1 lists
  it as its own cluster, "Deferred"; the 2026-08-23 assessment
  (`reference/deployment-and-potential-assessment-2026-08-23.md` Part 3) records the owner's
  fact that "copywriting project types are the planned second wedge"; the roadmap's later
  bucket holds it as "the copywriting pack family and coherence graph".

What exists for each, verified in code at HEAD `a43570d`:

| | Newsletter · Article · Thread | Copywriting family |
|---|---|---|
| Format as data | all three (`packages/packs/src/formats.ts`, ADR 0038) | none; core reserves the `grid` and `oneliners` editor surfaces and nothing uses them |
| Project type, deliverable set, packaging / brief / deliverables profile | none; all five formats borrow `publish.long-video` | none |
| Landscape research in the live corpus | Newsletter and Thread: `research/newsletter-and-thread-tools.md` (2026-08-28). Article: only `reference/repurposing-research-2026-08-17.md` §4 (headline, dek, length); no tool survey | none in `research/`; only the archived 2026-08-11 pass (`docs/_archive/2026-08-12/studio-vision/market-research/RESEARCH-copywriting-deliverables.md`, `RESEARCH-copywriting-craft.md`, `COPYWRITING-AND-EXTENSIBILITY-SYNTHESIS.md`) and the 2026-08-23 gap check |
| Implementation grounding (real source to shipped control) | none for any of the three as a project type | none |
| Spec page the owner approved | none | none |
| Preview | `preview.paginated` is declared on Newsletter and Article and no lens implements it (registered lenses: focus, skim, reels, coverage, teleprompter, preview); `previewLenses` is read nowhere | none |
| Export | email HTML and plain text ship (`packages/core/src/export.ts`) | none |
| Video-only tools gated off these formats | ADR 0081 (the packet) done; ADR 0149 phase 2b pieces 1 and 2 done; pieces 3 and 4 (clocks, four lenses, pronunciation, tree rows) not built | not applicable |

So neither cluster is grounded. The Creator Cluster's written formats are researched
(Newsletter and Thread well, Article thinly); the Copywriting family is researched only
in the archive, pre-monorepo, with every claim tagged evidence or inference. Both start
the same way: one discovery-quality research pass, then one spec page the owner
approves, then units. The owner's answer decides which cluster that pass is for.

**Recommendation:** read "the copywriters project types" as the Charter's three written
formats, in the road's order. They are what the destination text (NOW.md §1) names; their
formats, exports and most of their research exist; the Copywriting family needs two
unbuilt editor surfaces and a client/brand object, and its own archived plan puts it after
the Creator Cluster. Until ruled, the road stands as written.

**► DECIDED by the owner, 2026-09-03: the Copywriting family, first.** Recorded the same
day in NOW.md §3 and the roadmap's road (row 0); the written formats follow. The ADR lands
with the family's spec page, after the discovery pass
(`research/copywriting-deliverables-and-tools.md`).

### A18. The File menu's document-scope acts, and the multi-document model — the owner is questioning them (NEW, 2026-08-27)

The owner's live review (register issues 8–10) asked a product question underneath
three menu rows, and the 2026-08-27 naming survey settled only the words, not the model
(`reference/owner-feedback-grounding-2026-08-27.md` §T3;
`research/menu-ordering-and-command-names.md`, second pass §d–§f). The words are all
standard and stay (ADR 0134): "Add document" / "Add document from Script" is Google
Docs' own blank-vs-from-template sibling pair, "Duplicate" is Notion/Apple's own word
for a document-level act, "Move to" is the universal verb. **What the survey cannot
settle is the model half, and that is the owner's decision:**

- **Should a project carry companion documents at all?** The owner: "shouldn't the
  project be like a one unit and doesn't have extra documents." The shipped model is
  ADR 0029 (one project = one video's job, exactly ONE Script) with ADR 0037's
  many-documents build on top. Load-bearing dependents if the answer narrows: promoting
  a marked Short CREATES a Short document (ADR 0037), and Add-document-from-Script
  derives companion documents with provenance (ADR 0037/0038) — neither survives a
  strict one-document model unchanged.
- **Do Duplicate and Move to earn their place in that model?** The owner read Duplicate
  as project-level and called Move to unnecessary. The survey's corroborating (not
  conclusive) finding: in the closest closed-unit precedent, Obsidian ships NO built-in
  cross-vault move at all — users ask for it as a third-party plugin. Against that: the
  studio's shipped Move to has real dependency checking and Undo behind it (ADR 0016,
  ADR 0049 §2), which the Obsidian gap lacks, and Duplicate is greyed at the format
  limit (ADR 0029 addendum A2f), so neither is dead weight today.

This is the evidence, not a recommendation — the answer decides the menu, not the other
way around (register issue 8's own framing). Until ruled, all three rows stay as
shipped.

**► DECIDED by the owner, 2026-08-27 — built the same day as ADR 0135 (the answer's
home).** The ruling: a project holds the script and the documents RELATED to it, and a
Short is related BOTH ways — derived from the script (promotion, untouched) AND added
from scratch (an original Short planned alongside the episode and shot with the video —
related by production, not derivation). Built as: from-scratch creation became per-Format
pack DATA (`standaloneCreation`, only the Short declares it); the generic
"Add document ▸ <any format>" list is gone and the one surviving row is the direct
"Add a Short"; **Duplicate and Move to are CUT — the acts, every route** (rows, ⌘D, the
tree right-click, the palette, the provider functions), with the deletions on record in
the ADR. Existing projects holding any document mix keep opening, editing and exporting
forever — only creation routes changed. ADR 0029/0037 stand, refined not reversed.

### A17. The word "Promise" means two things, and the promise marks' canvas trace waits on the split (NEW, 2026-08-27)

The owner's live review (register issue 6) found the promise marks gave no visible
feedback; ADR 0133 shipped the confirmation notice on every route. The SECOND half —
a persistent badge on the marked section's own heading, plus a pressed/count state on
the "Mark as setup" control — is deliberately not built, because it would print a word
the studio has not yet settled. The collision, found by the grounding pass
(`reference/owner-feedback-grounding-2026-08-27.md` §T4;
`research/annotated-text-interaction.md`, "Extended 2026-08-27"): `PromiseStrip.tsx`
in the project bar is labelled `aria-label="Promise"` and holds the video's idea/
title/hook — ADR 0024's sense, "what the video promises the viewer" — while the
setup/payoff marks feature (ADR 0015) uses "promise" for a section-level narrative
marker. Two genuinely different meanings share one writer-facing word — the exact
shape ADR 0039 polices, and its rule requires a `vocabulary.test.ts` `word:
'promise'` row naming which sense keeps the bare word and what the other is renamed
to. **Owner decision needed, two candidates from the corpus:** (a) keep "Promise" for
the strip (the older, more prominent surface) and let the marks feature live by its
own button words — Setup / Payoff, already the labels on its buttons; or (b) rename
the marks feature "Story thread," Scrivener's own term reused sense-for-sense. Once
ruled, the badge builds from already-named shipped precedents (grounding §T4): the
`.pc-marker` role-marker family (`canvas.css` — a real button in the section heading,
small-caps accent word, click-through to the card that set it, recoloured heading
hairline), decoration wired in `chrome.ts` beside the existing role-marker handler,
in its own accent colour (`--w-accent-nile` is claimed by the role marker).

**2026-08-27, later — the badge itself shipped (ADR 0133 addendum) without waiting on
the split:** the owner asked for the visible mark, and the badge prints the feature's
own collision-free button words, Setup and Payoff, never the bare word. What stays
open here is unchanged and still the owner's call: the bare-word "Promise" split for
the strip's and the marks feature's NAMES, with its `vocabulary.test.ts`
`word: 'promise'` row.

**► REFRAMED by the owner, 2026-08-28 (register row 57):** the split flips — the STRIP
(the one-time video promise, the less-used surface by the owner's own read) renames to
whatever the craft actually calls that thing (discovery research dispatched, question
open — no candidates pre-loaded), and the marks feature is then the natural holder of
the bare word. The `vocabulary.test.ts` row lands with the ruling. Ruled the same day:
the promise ledger is NESTED — a big promise can hold smaller ones (register rows 41
and 57).

**► 2026-08-29 — the owner CONFIRMED the rename direction, over the launcher's competing
lean.** Asked directly (the launcher had drifted to "keep 'Promise' on the strip"), the
owner ruled the 2026-08-28 reframe stands: rename the STRIP to a craft term and let the
section marks become the bare "Promise." Discovery research for the strip's new name is
dispatched this session — no candidates pre-loaded, per the discovery-research rule. The
`vocabulary.test.ts` `word: 'promise'` row and the strip rename land as their own unit
once the name is in hand; it is NOT part of the row-50 build queue.

### A15. The license posture and the copyright name — decided from research, open to owner override (NEW, 2026-08-26)

The launch-hygiene phase (ADR 0116) had a directive to decide from research without
prompting, so ADR 0117 shipped the researched fit for "closed-but-showable": an explicit
"All Rights Reserved" `LICENSE` + `"license": "UNLICENSED"` in the five workspace
manifests. **(a) ANSWERED 2026-08-26:** the owner supplied both names (formal: Monzir
Zaroug; known as: Monzir Bashir) and the line now reads "Copyright (c) 2026 Monzir
Zaroug (Monzir Bashir)" — formal name anchors the legal notice, known-as in parentheses
(ADR 0117, dated note). Still open: **(b)** the whole
posture is swappable in one commit if the owner ever wants to grant something
(evaluation-use, source-available, open-core) — the landscape is already mapped in
`research/source-available-licensing.md`, so that decision needs no new research.
Related but SEPARATE and older: the product NAME collision ("Katib كاتب" on the Mac App
Store; assessment §8 item 2, §11 item 3) — a trademark check and likely rename, owner-only,
untouched by this phase on purpose.

**► 2026-08-29 — the product NAME collision is RESOLVED by the owner.** The owner
confirmed the Arabic name **استديو الكاتب** (§A14) and ruled the "Katib كاتب" Mac App
Store collision moot for the studio's identity — the distinct bilingual name
distinguishes it; the English "Katib Studio" and the technical `short_name: "Katib"`
(ADR 0113) stand. Assessment §8 item 2 / §11 item 3 is closed. Part (b) above — whether
to ever grant a different license posture — stays open and unaffected.

### A14. The app icon is a provisional letterform — the real identity mark is an owner decision (NEW, 2026-08-26)

The data-safety phase (ADR 0111) made the studio installable as a PWA, which requires
real icon files. No mark of any kind existed in the repo, so ADR 0113 shipped a
deliberately plain PLACEHOLDER transcribed from already-shipped identity only: the
title's initial "K" in Fraunces 600 (the shipped display face) in ink `#1C1B1A` on
paper `#F6F3EC` (the Warraq tokens) — the letter-mark convention, chosen so nothing
about the app's identity was invented. It works, installs, and reads serious — but it
is a stand-in, not a designed mark. **Owner decision needed:** keep the letterform, or
commission/design a real identity mark (which then replaces four PNGs in
`apps/studio/public/` and nothing else — the manifest points at fixed filenames).
Related: ADR 0113 also notes `short_name: "Katib"` is a technical home-screen label,
not a branding decision — the name-collision question (assessment §8 item 2) is still
open and separate.

**► 2026-08-28 — the owner supplied the CONCEPT.** A fused bilingual glyph: the
Arabic ك (kaf) and the Latin K sharing one structure — "one form, two scripts,"
neither language secondary (the kaf supplies the gesture/bowl, the K the spine).
This narrows `reference/visual-identity-concepts-2026-08-27.md` to a B+C blend and
supersedes its five-way fork: the direction is chosen; what remains is EXECUTION.
The owner had ChatGPT draw a concept board and rejected the execution ("it didn't
do it well"); a Claude Design pass is the next step. The board also carried the
Arabic name **استديو الكاتب** labelled "owner-confirmed" — that label is the
board's own claim, NOT yet confirmed by the owner in this repo's record; §A15's
naming question stays open until the owner says it plainly.

**► 2026-08-29 — the owner CONFIRMED the Arabic name in this repo's record.** Asked
directly, the owner confirmed **استديو الكاتب** as the studio's Arabic name and ruled
the "Katib" Mac App Store collision moot for the identity (§A15). The identity
EXECUTION is deferred by the owner's own choice ("name yes, canvas later") — the fused
kaf/K concept and the drafted Claude Design canvas brief wait for a later "go." So the
DIRECTION and the NAME are both settled; only the drawing remains.

**► 2026-08-31 — CLOSED. The owner delivered the drawing.** The finished identity
package (release 1.2, the fused kaf/K symbol with wordmarks, lockups and platform
templates) arrived with the instruction "see where they should be used and don't
patch." It was verified value-by-value against the studio's shipped palette and type
system BEFORE application and passed exactly
(`reference/identity-application-grounding-2026-08-31.md` §1). The masters live at
`brand/identity/` with provenance; the owning record for the delivery and every
application surface is **ADR 0152**. This row is done.

### A13. The Inspector tab in the Properties panel — the owner is QUESTIONING it (NEW, 2026-08-24; raise FIRST next session)

The owner said, verbatim intent: *"I need to discuss the Inspector tab in the Properties
panel next session — I'm questioning it."* The scope of the doubt is deliberately NOT
guessed at here — whether it is the tab's existence, its name, its density, or what it
holds is the discussion itself. This row is the handoff: the facts to bring, so the
session opens with evidence instead of a scramble.

**What the Inspector is today.** Container 4 of ADR 0013's workspace law — the right
dock, PROPERTIES: "properties of what is selected, plus time." Three tabs — **Inspector ·
History · Craft** — and the tab budget is FULL by its own header comment
(`apps/studio/src/pages/editor/PropertiesPanel.tsx`: "Anything after this replaces
something here or needs its own ADR"). The standing rule (ADR 0013:16): **every new
selection-driven capability arrives as a collapsible GROUP inside Inspector, never as a
new tab** — which is what stopped this dock being the old 6-tab junk drawer. Inspector
(`InspectorTab.tsx`, ~1,580 lines) currently holds the groups: **Section** (role ·
words · runtime · Short mark · status) · **Document** · **Keywords** · **Comments** ·
**Sources** · **Takes** · **Promises**, plus Held beats — it has absorbed a group per
phase since Phase 2, which may itself be what the owner is reacting to.

**The cited precedent.** `research/inspector-and-properties-panels.md` — After Effects'
Properties panel and Premiere's Effect Controls, the docked tab-strip-over-one-panel
form. If the question is about FORM, that entry is the corpus-first starting point
(extend it, don't re-buy it); if it's about CONTENT, the one-fact-one-home map (ADR
0013) decides where anything removed would go.

**Adjacent open rows that touch the same dock:** §A1 (the Properties dock material
pass, still open) and §A11 (the Shelf→Panel rename — "Panel" already means any docked
pane). If the Inspector discussion moves anything, settle it BEFORE those, not after.

**How the discussion lands, per the working rules:** the owner's live decision outranks
the record; a change to what the dock is or holds revises ADR 0013's container 4 and
needs its own ADR; the judge is the standard and the broad creator audience, not any
one workflow — including the owner's own, by their own rule.

### A12. Verify the first-pass Arabic strings — one pass, three catalogs (NEW, 2026-08-24)

Every writer-facing Arabic string shipped by the hand-off localization work (ADRs 0101/0102/0104/0106/0107) is a first-pass professional-MSA translation that needs a native speaker's read before a real Arabic delivery goes out. The flag was durable but SCATTERED — header comments in three code files and per-ADR notes — with no single owner-facing row, which is exactly the drop-failure this file exists to stop (found by the 2026-08-24 records audit, ADR 0109 session). The one pass covers: `packages/packs/src/publishChrome.ts` (chrome catalog), `packages/packs/src/deliverablesVocab.ts` (deliverables vocabulary), `packages/packs/src/publishRecipeVocab.ts` (recipe labels + `filenameTerms`), plus the Arabic Gregorian month forms (ADR 0104). Each file's header says which ADR shipped it. Corrections are label-only data edits — ids never move (ADR 0039). **The review sheet exists (2026-08-24): [`reference/arabic-strings-review-2026-08-24.md`](reference/arabic-strings-review-2026-08-24.md) — all 183 strings in one table (Arabic · English · surface · file:line), transcribed verbatim, ready for the one sitting.**

### A8. Teleprompter view options — BUILT 2026-08-23 (ADR 0083). Three follow-ups tracked below.

The previously-dropped options are now restated. The owner's words: **the teleprompter should
have options "like Elgato" — change the SIZE, the VIEW, the SPEED, and the like — "not
necessarily all the option, just enough, or all the high-ROI that fits the studio."** So: a
curated, high-ROI subset of teleprompter view controls modelled on Elgato Prompter, not a
kitchen sink.

Recorded here so it cannot drop again (the prior loss was the exact drop-failure this file
exists to stop). **Baseline the lens already has (N7, ADR 0035/0036):** text SIZE steps at
48 / 60 / 72pt, playback at the labelled speaking clock, a `ch`-based measure — and explicitly
**no mirror mode**, no manual scroll-speed control. So the likely additions are a **mirror/flip
VIEW** (absent today) and an adjustable **SPEED**, with size already partly covered.

**Grounded (2026-08-23, `reference/teleprompter-options-grounding-2026-08-23.md`, corpus
`research/teleprompter-apps-and-view-controls.md`).** Four real apps checked (Elgato Prompter,
PromptSmart, Parrot, Teleprompter Pro). Findings:
- **Size** — already covered (48/60/72pt); no 4th step warranted. **Superseded 2026-08-23
  (research, ADR 0084):** a follow-up DISCOVERY pass focused only on font-size controls
  (`research/shot-type-depiction-and-prompter-font-size.md`, Q2) found every real
  prompter app ships a CONTINUOUS size control (a slider or a ± stepper), never a closed
  named set — this call was too narrow. Built as a `− 48 pt +` stepper, 24–120pt, in
  ADR 0084.
- **Speed** — BUILD it, as a bounded practice **multiplier** (e.g. 0.75×/1×/1.25×/1.5×) over the
  honest speaking clock, NOT a raw number (a second absolute "speed" would fight the measured
  pace — the "two clocks disagree" failure ADR 0015 exists to prevent). Same shape as YouTube's
  named playback-speed steps, already shipped one lens over.
- **Mirror/"view"** — the grounding recommends **NOT building it**: all four apps tie mirror
  solely to physical beam-splitter/glass-rig hardware, and the studio *already* deliberately
  excluded mirror mode (code `TeleprompterLens.tsx:34-36`, ADR 0036, a published Help entry). This
  is a real tension with the owner's Elgato analogy — flagged, not silently resolved.

**► BUILT 2026-08-23 (ADR 0083).** The owner chose "recommend and do," and an OPEN discovery pass
(14 real apps, not the narrow first pass's 5) found a whole class of standard reading aids the
first pass missed — so **12 of 13** features shipped: speed multiplier, cue line, focus/dim,
countdown, live clocks, keyboard control, auto-hide, **mirror/flip** (the owner decided it IN with
the evidence in hand — ADR 0036 amended, not reverted), line spacing, column width, reading theme,
alignment, section jump. Browser-verified (gear, mirror flip, live clocks, section jump, cue line).
**Three follow-ups, tracked not dropped:** (a) the **accessibility font** (OpenDyslexic/Lexend) is
DEFERRED — needs a font-vendoring pass (`tools/fetch-fonts.sh` needs network + a path fix to
`apps/studio/public/fonts`); (b) the **gear menu clips** against the navigator at narrow width — a
small positioning fix; (c) confirm the **reading-theme default = Dark** (prompter standard, ADR
0083 §12a) rather than the app's light paper look.

### A11. "Panel" is not free — the Shelf → Panel rename needs an owner naming decision (NEW, 2026-08-23)

`reference/p10-grounding-2026-08-23.md` item 1 said renaming "Shelf" to "Panel" (VS Code's
own name for its bottom container) had no collision to resolve. Re-checking that claim
before touching any file — this build's own first step — found it was wrong.

**"Panel" is already the studio's ordinary, everyday word for "a docked pane," used in
real writer-facing sentences today, not only in code comments:**
- A right-click context menu shown on ANY container's title bar is titled `'Panel'`
  (`apps/studio/src/app/contextMenus.ts:210`, its accessible name, confirmed rendered via
  `aria-label` in `ContextMenu.tsx`) — predates this phase by weeks (`0e43d9b`,
  2026-08-17).
- A View-menu row reads `'Hide panels'` (`apps/studio/src/app/commands.ts:1778`, id
  `view.hidePanels`) — predates this phase further still (`ea7eb11`, 2026-08-12).
- Preferences prose: "Panels, tree rows and the project bar always show the studio's
  menu…" (`PreferencesWindow.tsx:396`).
- Two published Help entries and a UI tooltip: "…open Materials as a panel in the
  dock…", "The Materials panel filters to what you have drawn on…"
  (`helpContent.ts:161,309`, `MaterialReader.tsx:790`).
- **The seeded tutorial project's own body text — what every new writer reads on first
  open:** "A composer opens in the panel on the right…" and "…the Materials panel will
  say '1 used · 0 unused'…" (`packages/packs/src/tutorialProject.ts:52,111`).

Proven, not just grepped: a probe `word: 'panel'` row was added to `vocabulary.test.ts`
with the spec's own suggested minimal exceptions, run, and reverted. It failed with 19
offences — the guard working exactly as ADR 0039 designed it to.

**Why this matters and is not pedantry.** The two senses would sit in the same
neighbourhood of prose the moment the rename shipped: "open Materials as a panel"
beside "the Panel" (one specific container, formerly Shelf) is precisely the kind of
confusion ADR 0039 exists to prevent. VS Code itself does not have this problem — it
calls its sidebar "the Side Bar" and its docked regions "views" in ordinary prose, never
"a panel," which is exactly why "Panel" is free there for its one specific bottom region.
This studio's own code reached for "panel" as ordinary language independently, before
this rename was proposed.

**The forks, not resolved here — an owner naming call:**
1. **Keep "Shelf."** No rename; item 1 stays closed as "not needed."
2. **Pick a different, non-colliding name** for the bottom container (VS Code's own name
   does not transplant cleanly here; a substitute needs its own check against the same
   pervasive vocabulary before it ships).
3. **Move the older, generic sense first, in its own larger pass**, then do the rename.
   The studio's own architecture term "container" is one candidate — already used this
   way in code comments (e.g. `commands.ts:1365-1367`, "ADR 0013's containers") but never
   yet writer-facing — not a decision made here. This touches `contextMenus.ts`,
   `commands.ts`, `PreferencesWindow.tsx`, `helpContent.ts`, `MaterialReader.tsx` and
   `tutorialProject.ts` — a materially bigger unit than a label-only rename.

Full evidence and the reverted probe's exact failure list: ADR 0098.

**Widened 2026-08-27 (owner live review, register issue 5).** The owner re-opened this
with wider scope: "Shelf" AND "Findings" both need standard names — the tab, not just
the container. The discovery pass reports the open landscape with no winner picked
(`reference/owner-feedback-grounding-2026-08-27.md` §T2; corpus
`research/bottom-panels-across-studios.md`, eighth pass). **For the container:** Panel
(VS Code — still blocked by the proven collision above), Debug Area (Xcode — carries a
live-debugger meaning this container doesn't have), Tool window (JetBrains — no fixed
"bottom" sense), Bottom sheet (Material 3's own component name), Status bar (what every
surveyed prose tool earns at its own bottom edge), and "Container" (the studio's own
architecture term, fork 3 above). **For the checks panel:** Problems (VS Code/
JetBrains), Issues (Xcode/GitHub) and Suggestions (Ulysses' own Dashboard tab) — all
three checked collision-free against `vocabulary.test.ts` on 2026-08-27; Error List
(Visual Studio); Word's own "Editor" pane (collides hard with the studio's manuscript
canvas). **A second fork the owner may rule on with the name:** the prose tools (Word,
Ulysses) dock their checks RIGHT, not bottom — so the Findings surface's HOME is
arguably a right-dock question, while the Timeline is the studio's only true
bottom-panel claim. Whichever word wins needs its `vocabulary.test.ts` row before it
ships (ADR 0039).

### A10. Two DEFERRED build items — each needs an owner decision, then its own unit (NEW, 2026-08-23)

- **P4 item 4 — effect labels** (ADR 0079): a per-command "what this changes" label. No real
  precedent was found anywhere, so it was NOT built (don't-invent-UI). Needs the owner to point at
  a real precedent, or to drop it.
- **P5 element 2 — claim + disclosure** (ADR 0080): a factual claim paired with its disclosure. It
  is a SEVENTH anchored-record family (mirroring do-not-translate), with Fork A — bake the caveat
  into copied text at N9 derive-time, or warn-but-don't-carry. An owner decision, then its own
  grounded build.

### A1. The Properties dock does not wear its panel material

**Deferred by the owner to after F4, on 2026-08-20. F4 has shipped, so this is due.**

`.ed-tabpanel` paints canvas tone over roughly 85% of the Properties dock while the
Navigator beside it wears panel tone, so two docks made of the same thing read as two
different materials. Named in **ADR 0045** and deliberately not fixed there.

**It is COUPLED, and the order matters.** ADR 0045 recorded that at its shipped step the
Inspector's cards sit only 1.7 L\* below the panel on paper and read mushy against it.
Fixing the dock's tone FIRST is what would create that mushiness. IBM Carbon's own
layering rule (a card steps back toward the content tone, not further from it) is the
cited answer for the card half. **So this is one pass over both, not two changes.**

Everything needed to do it is already sourced: ADR 0045 measured ten published systems
(VS Code, IntelliJ, GitHub Primer, Zed, Fluent 2, Material 3, Adobe Spectrum, IBM Carbon,
Atlassian) and `reference/panel-depth-mockup-2026-08-19.html` draws both treatments in the
studio's own tokens, in both themes.

### A2. Should Skim and Coverage become one columned overview?

Proposed in `roadmap.md`'s later bucket with its **Scrivener Outliner** precedent. Not
sequenced, and it is a product question rather than a fix: two lenses that answer related
questions might read better as one table with columns, or might be two things a writer
genuinely wants separately. **Nobody has asked a writer.** No work should start on it
without the owner adopting it.

The rest of the owner's materials report shipped 2026-08-21 (ADR 0040 addendum).

### A6. Owner-decisions surfaced by the F7–F11 reconciliation (2026-08-21)

The phased-plan Phase 2 reconciliation of the F7–F11 fix cuts against HEAD found seven items
that are **owner-decisions, not defects** — a shipped behaviour a later ADR chose, or a call the
old fix plan itself parked for the owner. They are raised here so a decision session can settle
them; the full evidence is the [Reconciliation section of
`FIX-PHASES.md`](../reference/production-run-2026-08-18-review/FIX-PHASES.md#reconciliation-of-f7f11-against-head--2026-08-21-phased-plan-phase-2).

**► DECIDED by the owner 2026-08-21 (accepted every recommendation).** Two of the seven add
or change something and land in a later phase; the other five keep the current behaviour, so
they are settled with no build:
- **C-072 — ADD a neutral "Chapter"/"Section" role** → **Phase 9** (pack-data, feeds the
  seed-structure work). Its ADR is written with the Phase 9 build. **UPDATE 2026-08-24: the role half SHIPPED as ADR 0097 (the neutral "Section" role, Phase 9 half 1); what remains of Phase 9 is the SEED-SHAPE owner decision (blank/opt-in vs the guided skeleton), tracked in NOW.md's stop boundary.**
- **C-083 — the package index states the RUNTIME line ONLY** (skip roles, keywords, and the
  verbatim promise) → **BUILT 2026-08-23 (ADR 0105).** The index states each SPOKEN
  document's own runtime line, computed from the same speaking clock the chapters file uses
  so the two cannot disagree (ADR 0042); roles/keywords/verbatim-promise stay out as decided.
- **C-059 — KEEP** tick-dirtiness (a beat mark IS document state; no change).
- **C-080 — KEEP** the held-back-by-default Hand off posture (no change).
- **C-084 — KEEP** Shorts in/out + safe-area EXCLUDED (pre-production; no change).
- **C-086 — KEEP** verbatim (no digit-to-words in derived documents; no change).
- **C-069/C-088 — KEEP** the derived-doc "Script —"/`project-` naming, and KEEP the
  verbatim-copy notice as a transient toast (no persistent on-page line; no change).

The five "keep" calls need no build and are closed here. The remaining build-item (C-072) stays
listed until Phase 9 ships; **C-083 shipped 2026-08-23 (ADR 0105)**.

- **C-059 — do craft beat-ticks mark the document "Unsaved"?** Toggling a 15-beat tick runs an
  `applyEdit`, so it dirties the document. That is coherent (a beat mark IS document state) and
  predates the finding, but F7 named it a fork: keep it, park the record outside the dirty flag,
  or drop the ticks. Owner's call; no silent change.
- **C-072 — a neutral "Chapter"/"Section" role.** The Video-script structure is hook/context/
  payoff/sponsor/cta only, so a long script's middle sections sit at "No role". A pack-data
  addition, and it overlaps the **Phase 9 seed-structure** work — decide there or before it.
- **C-080 — Hand-off default for brief/research/rights:** included by default, or held back by
  default (the current posture, with a per-item "tick it to send it" report)?
- **C-083.1–.4 — metadata inside the recipient package:** should the package state the runtime,
  the roles, the keywords, and ADR 0038's verbatim promise, or stay silent on them?
- **C-084 — Shorts geometry:** in/out points and aspect/safe-area are currently a deliberate
  pre-production exclusion (the studio ends at Hand off). Confirm that stands, or scope it in.
- **C-086 — digit-to-words in derived documents:** normalising numerals would rewrite the writer's
  own words, against ADR 0038's no-rewrite promise. Keep verbatim (current), or normalise?
- **C-069 — derived-doc "Script —" titles and the "project-" empty-slug filename** are by-design
  ADR 0037/0038 output the original QA disliked. Reopen only if the owner wants the shared "Script
  —" prefix or the empty-slug fallback changed. (**C-088** carries a minor sub-decision: the
  verbatim-copy statement ships as a transient toast — add a *persistent* on-page line, or not?)

**To close each:** the owner rules; the label-only / pack-data ones can then land in their owning
phase (Phase 8 for the package items, Phase 9 for the Chapter role) with an ADR.

---

## B. Deliberately left open, with the reason

These are **not** forgotten and **not** backlog. Each was refused by a named phase for a
stated reason, and each names what closing it would take.

### B19. Two bounded churn sites the memory phase measured, named, and left (NEW, 2026-08-31)

The memory phase (ADR 0153) fixed the three MEASURED roots and deliberately left two
smaller churn sites the grounding pass found and classified as bounded (garbage every
keystroke, but never RETAINED — nothing round-trips them through state, so they cannot
chain):

- **`buildMenus`/`buildShortcutRows` re-allocate one `run` closure per registry
  command (~100+) on every keystroke** (`AppShell.tsx:350,355` → `commands.ts:2162`),
  because `ctx`'s identity churns with `activeDocument` by design. The fix shape is
  already specced — mirror Unit 2's Edge B exactly: keep each row's labels/disabled
  state recomputed per render, stabilise the `run` closures via the same
  `ctxRef` read-at-call-time pattern (`reference/memory-fix-grounding-2026-08-31.md`
  §2.4). Left because it is churn, not retention, and the phase's acceptance probes
  did not need it.
- **`ProseCanvas.onChange` runs `sameTextMarks` for every section unconditionally**,
  not gated on `old.body !== section.body` first (`ProseCanvas.tsx:376`) — a
  comparison pass already cheapened by Unit 1's cache, not removed
  (grounding spec §3.2 point 3).

Closing either is a small, independent unit; both should re-run the constant-content
probe as their acceptance so the "bounded, not retained" classification is re-proven
rather than trusted.

### B18. Motion polish: two pieces deliberately not built at row 60's close (NEW, 2026-08-29)

Register row 60 closed as substantially shipped (its ► stamp carries the full
per-dimension evidence). Two real conventions were found and deliberately NOT built,
plus one named blind spot:

1. **The enter/exit easing-curve split.** Fluent's decelerate-in `cubic-bezier(0,0,0,1)`
   / accelerate-out `cubic-bezier(1,0,1,1)` and Material's emphasized/standard split
   converge on the same two-curves idea (`research/interaction-craft-and-polish.md`,
   native-desktop extension). The app's only animations today are ENTRANCES (tooltip,
   toast, teleprompter fades), and the shipped single curve is already a decelerate —
   the convention's actionable half. An exit token minted now would have zero
   consumers: exactly the dead-token defect row 60's own close removed
   (`--w-motion-pulse`). **To close:** the first feature that ships a real exit
   animation adds `--w-motion-easing-enter`/`-exit` beside the existing token and
   migrates its consumers, with a stylesheet-as-text guard in the
   `pressStates.test.ts` shape.
2. **View Transitions (B6).** A new mechanism (`document.startViewTransition`), not a
   token-family extension — and the research's own honest negative stands: no
   first-party evidence that professional desktop tools animate workspace switches,
   and Apple HIG's frequency-based restraint argues against animating high-frequency
   switches. **To close:** its own adoption decision (ADR 0006 applies), never a
   ride-along.
3. **The press-states census blind spot, named:** `pressStates.test.ts` catches a
   WRONG `:active` rule, not a MISSING one on a brand-new hover-only control. A
   person's sweep remains the check when new controls ship.

### B17. What the inline layer's unit 1 left for later — ADR 0145 addendum 2 (NEW, 2026-08-28)

Unit 1 of the inline-syntax design shipped (register row 67): the wrap rule, the
double-tap literal, the scoped `/`. Three things it deliberately did not do.

1. **The inline annotation ENTRY flow is unit 2, not built here** — filter to "Comment",
   press Tab, type the comment's words right in the line, Enter lifts them out into the
   record. It is the design's own part 1.2 and its own gated unit. **To close it:** build
   unit 2. **► CLOSED 2026-08-28 — unit 2 BUILT (ADR 0145 addendum 3):** Tab-entry for
   the design's four text-carrying acts, red-first, gate green, three engines green.
   Its own honest limits (screen-reader silence while typing, IME unproven) are recorded
   in the addendum; item 2 below still stands.
2. **A trigger character that arrives over a selection WITHOUT being a keystroke** — an
   IME commit, a paste — still replaces the words rather than holding them. The wrap is
   claimed on `handleKeyDown` because that is the last moment the browser's own
   replacement can be stopped (measured, ADR 0145 addendum 2 §2). The keyboard is the
   route this feature is for, so this is stated rather than pretended covered. **To close
   it:** a mechanism that can hold a range through a composition event, if anyone wants
   one.
3. **The design's small look question is unanswered on purpose** (its part 6: the ghost
   at reduced ink opacity, or the accent?). Unit 1 invented no colour — the held range
   wears the tint `::selection` already paints and the trigger keeps its shipped quiet
   treatment. **To close it:** the owner picks, in a look pass.

### B16. Three icon-control follow-ups named by the Held Beats build, not built there — ADR 0017 addendum (NEW, 2026-08-28)

Row 49's own words state the rule at pattern level: "this is pattern-level: any other
card still wearing worded control buttons follows the same rule." The Held Beats card
converted (ADR 0017 addendum); three related gaps were found in the same pass and are
named here rather than folded in, because none is this row's own scope:

1. **Other Inspector cards still wear worded control buttons.** `SourcesGroup` ("Go to
   passage", "Go to source", "Reattach manuscript", "Unlink"), `CommentCard`
   ("Resolve"/"Reopen", "Remove"), `PromisesGroup` ("Reopen" on a paid-off promise) —
   all plain text, all the SAME fix Held Beats just took. `ThreadsCard` (Keywords) is a
   genuine carve-out (a bare "×" glyph and a "+ keyword" chip already, the Gmail/Notion
   shape), not part of this list.
2. **`ProjectTree.tsx`'s and `Binder.tsx`'s existing Move-up/down icon pair carries no
   Tooltip.** Both are `aria-label`-only today — no VISIBLE hover name, the exact gap
   row 49 was about — even though they are the cited PRECEDENT for Held Beats' own
   Earlier/Later icons. A low-cost, well-scoped follow-up: wrap both in the shared
   `Tooltip` the way Held Beats' own pair now is.
3. **"Go to passage"/"Go to source" has no obvious glyph in `icons.tsx` yet.** A
   jump-to-location action needs its own quick precedent check before it can convert —
   not guessed at build time, per the grounding spec's own honesty about the gap.

**To close each:** pick the card, transcribe its buttons the same way this ADR's
addendum did (`icons.tsx` glyph + `Tooltip`, `aria-label` unchanged), red-first test
(no visible text node, `aria-label`, the shared `.w-tooltip` bubble on focus) exactly
as `InspectorTab.test.tsx`'s new suite already does for Held Beats.

### B1. `openDocument` has no pending affordance (C-029) — ADR 0047 §7

The wiring is correct and code-confirmed; the path is genuinely async over IndexedDB and
shows nothing while it works. **Whether a writer can perceive that cannot be measured in
this project's browser pane**, which has no animation clock (working constraint 7). F4's
own environment finding says in terms that a pending-state feature must not be built on an
unmeasured lag, and F4 did not build one.

**To close it:** size the delay on a real browser with a running clock, on a project big
enough to matter. If it is imperceptible, close the row as not-a-defect. If it is not,
a pending affordance is then a real, measured requirement.

### B3. "Lock draft" commits on Enter — unverified in this environment — ADR 0047 §7

**► CLOSED 2026-08-26 (ADR 0126).** The one real Enter this row asked for was pressed —
by the real-browser suite, in Chromium AND Firefox AND WebKit: Enter in the Lock-draft
field performs HTML implicit submission and the named draft appears, now pinned per-run
by `apps/studio/e2e/keyboard.spec.ts`. Original finding kept below for provenance.

"Lock draft" is a real `<form>` with a real `type="submit"` button, which is HTML's own
implicit submission. **This project's browser harness cannot perform implicit submission
at all** — established with a positive control: a bare `<form><input></form>` AND a form
with a real submit button both record ZERO `submit` events on a synthetic Enter. jsdom
cannot either. The structural conditions the spec attaches implicit submission to are
pinned by tests instead.

**To close it:** press Enter in that field on a real keyboard, once. This is the single
smallest open item in the studio and it wants a human.

### B4. No download can honestly say "Saved" — ADR 0047 §3

A page cannot know what a browser did with a file: `<a download>` fires no completion
event and exposes no error. The studio says what is true instead.

**To close it:** the File System Access API (`showSaveFilePicker`) gives a real completion
signal and would allow a truthful "Saved" — but it changes how every download in the
studio behaves (a save dialog instead of the download shelf), so it is a product decision
needing its own ADR.

### B5. The two floating-menu positioners are still separate — ADR 0047

`MenuBar`'s own `useFloatStyle` and `shared/floatingMenu.ts`'s `useFloatingMenuStyle` are
two implementations of "measure and place a floating menu". They align differently
(below/beside versus below/end-aligned), and unifying them risks the carefully-measured
work in the ADR 0044 addendum.

**To close it:** a refactor an ADR should call for, not a fix pass taking it on. Note that
the *hazard* they share — the hidden-until-measured frame — IS already unified and guarded
by `patterns.test.ts`.

### B6. Accessibility guarding stops short in three named places — ADR 0046

**► The a11y-hardening phase (ADRs 0122–0126, 2026-08-26) closed this row's substance;
what stays open is one deliberately-kept design decision, restated below.**

- **No runtime accessibility testing** (`axe-core` / `jest-axe`). **► CLOSED 2026-08-26
  (ADR 0123 + addendum):** direct `axe.run()` calls run inside the per-commit `studio
  test` step across the dialog/menu/page surfaces, and full-page real-browser
  `AxeBuilder` scans (computed contrast included) run in the per-phase suite (ADR 0126);
  every verified-real violation was fixed.
- **No CSS accessibility linting.** **► CLOSED 2026-08-26 (ADR 0125), for the RTL/logical-
  property class specifically:** Stylelint's own built-in `property-layout-mappings` rule
  now enforces flow-relative CSS in the per-commit gate.
- **No `patterns.test.ts` rows** for `role="tree"`, `role="menu"`, `role="dialog"` or the
  live regions, because the census found several independent implementations of each and
  deciding which is canonical is a design decision rather than a guard one. **► PARTLY
  CLOSED 2026-08-26: the focus-trap row shipped (ADR 0124 — `useFocusTrap` is the one
  home, a second hand-rolled Tab-wrap fails the build).** The tree/menu/dialog/
  live-region rows stay open ON PURPOSE, for ADR 0046's own stated reason —
  canonicalizing several correct implementations is a design call, not a guard call.

### B15. Directional glyphs in a future RTL UI — deliberately not built — ADR 0147 (NEW, 2026-08-27)

The convention is decided and recorded; only the code is deliberately absent. Material
and Apple state the same first-party rule — icons that show direction of movement
(back/forward arrows) mirror under an RTL layout direction; clocks, physical objects
and media-transport glyphs do not — and `←`/`→` are NOT Bidi_Mirrored characters, so
nothing happens for free (unlike the path separator's `>`). The studio's UI chrome is
English-only today: no `document.dir` toggle exists anywhere, only CONTENT goes RTL
via `<Bidi>`. So there is no live RTL state to build a mirror rule against, and
building one now would be unverifiable motion. The one place the fix lands is already
prepared: BOTH back arrows now come from one shared control
(`shared/BackControl.tsx`, ADR 0147), whose head comment carries the convention.

**To close it, when an RTL UI chrome ships:** a shared transform rule keyed to the
resolved UI direction (the `scaleX(-1)` mechanism `teleprompter.css`'s
`.tp-scroll--mirrored` already uses), applied in `BackControl` and to whichever
`shared/icons.tsx` glyphs are genuinely directional; a real-browser test forcing the
RTL chrome and asserting the computed transform, with the un-mirrored glyph as the
failing positive control; and a `patterns.test.ts` classes row naming the mirror
rule's one home.

**On the flip list so far (each added when its control shipped):** `BackControl`'s
`←` (ADR 0147), and the Takes switcher's Previous/Next chevron pair
(`InspectorTab.tsx` `TakesGroup`, ADR 0140 addendum 2026-08-28 — its grounding spec
§P2 said "do not ship without the mirror"; shipped on THIS row's wait-for-a-real-RTL-
chrome posture instead, the divergence recorded in the ADR).

### B14. Two members of the inline-affordance family left unbuilt ON PURPOSE — ADR 0145 (NEW, 2026-08-27)

The `@` menu shipped (register issue 18). Two neighbours did not, each for a stated
reason rather than by omission — and one of them is genuinely an OWNER call, not a
closed question.

1. **► CLOSED 2026-08-28: the owner overruled it on the corrected axis (register row
   51), and the build SHIPPED (ADR 0145 addendum)** — the same caret plugin, a second
   trigger character, the command registry as its contents, exactly the scope this row
   predicted. The original reasoning is kept below for provenance.
   **`/` was WEIGHED AND NOT TAKEN, and the owner may still overrule it.** The evidence
   is one-sided for a prose tool: every pure writing tool checked — Scrivener, Ulysses,
   iA Writer, Final Draft — ships neither trigger, and the one comparator that shares
   this studio's document shape, **Google Docs, ships `@` and has never shipped `/`**.
   `/` is a block-editor convention with no prose-tool precedent found anywhere. But the
   owner asked for "inline commands like notion" by name, and Notion is where `/` comes
   from, so this is recorded as a live choice rather than a settled one. **To close it:**
   the owner says yes or no. If yes, it is a small unit — the same plugin, a second
   trigger character, and the command registry rather than the sources as its contents.
2. **The silent input-rule half of the family** (`**bold**` becoming bold as you type,
   `--` becoming an em dash) is a structurally DIFFERENT mechanism —
   `prosemirror-inputrules`, first-party, no popup, nothing to navigate or dismiss — and
   §T6b found it maps
   cleanly onto the studio's existing five inline marks with no new data model at all. It
   is the one family member that adds convenience without adding a concept. Bundling it
   into the `@` unit would have made one unit two. **To close it:** its own unit, if the
   owner wants it. **Still open on 2026-08-28** — it is unit 3 of the inline-layer
   design (`reference/inline-syntax-design-2026-08-28.md`), and unit 1 shipped without
   it (ADR 0145 addendum 2).

**And one honest limit of what DID ship**, so it is not rediscovered as a bug: after
Escape the typed `@name` is ordinary text the writer chose to keep, and it then obeys the
document's ordinary bidi rules — a Latin word at the start of an Arabic paragraph reads
left-to-right there, exactly as any other Latin word typed in that position would. The
`<bdi>` isolate covers text the studio put there transiently while its own menu was open;
it is not a rewrite of how typed text behaves.

### B13. Four things the PDF/Word export left open ON PURPOSE — ADR 0143 (NEW, 2026-08-27)

The export half of register issue 19 shipped; four named things did not, each for a
stated reason rather than by omission.

1. **The two-column AV script** (video/visual beside audio/narration, one row per
   synchronized moment — Celtx's own words, in `research/shot-lists-av-scripts-and-
   paper-edits.md`) is a real, different SHAPE of the same script. The manuscript form
   shipped; the AV form is a later destination OPTION, not a replacement. The build
   spec warned this fork must be decided deliberately — it was.
2. **PDF and Word on the written Formats** (Newsletter, Thread, Article). Withheld not
   because they should never have them but because "add it everywhere since the studio
   only really has one project type today" is the hardcoding ADR 0002 forbids. **To
   close it:** add the two ids to those Formats' `shipPresets`. One data edit, no code.
3. **DOCX IMPORT stays its own roadmap row.** Every source the corpus found addresses
   generating OOXML; none addresses parsing an arbitrary incoming `.docx` back into
   editable structure, and no browser-side library surfaced that claims to. Bundling it
   with a shipped export would hide a materially larger problem inside a finished one.
4. **Two human looks nothing automated can replace.** The print DIALOG belongs to the
   operating system — Playwright cannot open or read it, so everything up to the call is
   proven in three engines and the printed page itself is unproven. And no Arabic
   `.docx` has been opened in real Microsoft Word: the XML is asserted to carry exactly
   what Word writes for an RTL paragraph (`w:bidi` + `w:jc w:val="right"`, against the
   open upstream bug `dolanmiu/docx#3419`), which is a strong check but not the same as
   a person opening the file.

### B12. Firefox scatters per-key Arabic typing in the canvas — found by ADR 0126's real-browser run (NEW, 2026-08-26)

**► 2026-08-31 — the class gained a second member.** The identity phase's full e2e
re-run: `teleprompter.spec.ts` "Play really scrolls the prompter at reading pace" times
out on Firefox at its SETUP `page.keyboard.type` call (60s), twice, while 187/190 pass
and the co-failing test flips between runs — the same synthetic-typing-into-ProseMirror
signature this row records, unrelated to the night's changes (icons/strings). Same
verdict: upstream-suspected, real-device/manual check when B12 itself is taken up.

In Firefox only, typing Arabic WITH SPACES into the ProseMirror canvas scatters the
words: after a space in an RTL run the caret jumps past the next section heading, so
words land in different sections and characters drop. Isolated with positive controls
(ADR 0126): a plain `<input>` types Arabic intact; no-space Arabic intact; English-with-
spaces intact; one-shot `insertText` intact; Chromium and WebKit clean. Only
ProseMirror + Firefox + Arabic-with-spaces fails — the known ProseMirror/Firefox
bidi-caret family (the mobile corpus entry documents the sibling Android/IME family).
`apps/studio/e2e/rtl.spec.ts` carries a `test.fixme(firefox)` so an upstream fix flags
itself. **Honest limits:** whether a physical Arabic keyboard layout reproduces it is
UNVERIFIED (the harness has no real Arabic layout), and no precedented in-app fix
exists — an invented selection-correction is what the no-inventing rule refuses. **To
close it:** reproduce (or fail to) on real Firefox with a real Arabic layout; if real,
chase upstream (prosemirror-view's Firefox bidi issues) or adopt a fix a real editor
ships — never a guess.

### B7. Two `patterns.test.ts` exceptions are live — ADR 0046

Preferences' vertical tab rail (needs an orientation prop on `TabStrip` before it can
reuse it) and CraftTab's hand-written panel div (already half-reusing `TabStrip`). Both
are checked to STILL carry the pattern, so neither excuse can outlive the code it
excuses.

### B7c. The session-recovery banner overlays the formatting toolbar — pre-existing banner, new occupant beneath it

`.ed-banner` (z-index 20) draws over the top of the manuscript pane; since F5 the first
thing under it is the formatting toolbar, fully covered while the banner shows. The banner
is dismissible, so nothing is unreachable for long, but a notice that hides a control
surface it is not about needs its own small design decision (push-down versus overlay).
Not decided in passing during F5.

**Owner-confirmed 2026-08-27:** the owner flagged this bar directly — it covers the
toolbar and does not look like anything a real app ships. The direction is now set:
ground the real form (push-down, not overlay — verify against the actual recovery-bar
precedents before building) and fix. Queued as follow-up issue 40 in
[`reference/owner-feedback-2026-08-27.md`](reference/owner-feedback-2026-08-27.md).

**► CLOSED, 2026-08-27 (G20,
[`reference/build-wave-grounding-2026-08-27.md`](reference/build-wave-grounding-2026-08-27.md)
§G20).** Built per the survey against Word/Excel's AutoRecover yellow bar and Chrome's
restore infobar — both reserve the notice its own slot BELOW the toolbar in normal flow,
never an overlay on top of it. `.ed-banner` is now that reserved slot: `ProseCanvas.tsx`
renders it as a normal-flow row directly below `FormattingToolbar` and above the find bar
and manuscript body, so the toolbar (and the project bar, Navigator, Properties above it)
never moves and is never covered — only the find bar and the writing shift when the banner
mounts or unmounts. This does not reopen C-021 (ADR 0041 rule 7's original push-down bug,
where the WHOLE body shifted): the toolbar's own position is unaffected either way. Pinned
by `editorBanner.test.ts` (CSS mechanism) and `e2e/recoveryBanner.spec.ts` (real-Chromium
proof, verified to fail against the pre-fix overlay as a positive control). Dated addendum
in ADR 0041. Owner register row 40 stamped FIXED.

### B7e. The `▸` path separator has no published backing — found by F6 step 8's research

**CLOSED for the label-only pass, 2026-08-23 (ADR 0108).** Every RENDERED writer-facing
`▸` path separator across the studio (62 occurrences, 11 files — the command palette's
computed path, Preferences prose and Shortcuts rows, Help content, greyed "why this is
disabled" reasons, Deliverables notices, the runtime-target pointer, and two surfaces
found beyond this row's own named list: the tutorial project's own seeded script text
and one Hand-off screen reason) now reads `>` spaced and unbolded, the form Microsoft,
Google and Apple all independently specify. Code comments and test labels using `▸` as
internal shorthand were left untouched on purpose, and so was `MenuBar.tsx`'s submenu
disclosure chevron (confirmed a chevron, not a path separator).

**Still open — the one thing this pass deliberately did not build:** Google's
accessible form, `<span aria-label="and then">></span>`, so a screen reader does not
read "Menu > Go To > Folders" as "Menu Go To Folders" (Microsoft's own named risk). That
is a rendering refactor, not a label change, and needs its own unit.
**► CLOSED 2026-08-27 (ADR 0147).** The accessible form is built:
`shared/PathSeparator.tsx` renders Google's exact span, six render sites adopt it
(49 of ADR 0108's 62 occurrences — Help, Preferences prose and Shortcuts headings,
notices, the runtime-target pointer, the tree's empty rows, the Hand-off reasons),
and a new `patterns.test.ts` row fails a twelfth hand-rolled copy. Proven in all
three real engines with the raw-`>` positive control kept in
`e2e/pathSeparator.spec.ts`. The named exclusions (the palette's `role="listbox"`
composite — a named span there is an axe-critical invalid child, measured; the
landmark `aria-label`; the tutorial's own document text) are in the ADR with their
reasons.

**A related finding, flagged not fixed:** an Arabic string
(`packages/packs/src/publishRecipeVocab.ts:176`) uses a different, RTL-mirrored glyph
(`◀`) for the identical job. No source read for ADR 0108 addresses RTL/Arabic breadcrumb
convention, so it was left alone rather than guessed at, and spawned as its own research
task. **The research is DONE (2026-08-24,
[`research/rtl-path-separator-conventions.md`](research/rtl-path-separator-conventions.md)):
the plain `>` is a registered Unicode Bidi_Mirrored character (UAX #9 L4) and flips
itself automatically inside RTL-resolved text — confirmed from the primary source, an
original screenshotted browser test, and Microsoft's own Arabic support prose, which
writes paths as literal `>`. The hand-mirrored `◀` solves by hand what `>` already does
alone. The one-line string fix is a separate small unit, still not made here.**
**► The string fix landed 2026-08-27 (ADR 0147):** the Arabic reason now uses the
plain spaced `>`, matching its English sibling exactly, pinned by a
`PublishView.test.tsx` assertion. Its stale WORDING stays with the §A12 Arabic
sitting (register found-item F8).

_(B7f — the three reveal copies — closed 2026-08-21 by ADR 0054: the fourth caller
arrived exactly as the row predicted, and `revealInProperties` now carries all four.
See §C.)_

### B7g. Should the runtime target get a third pointer? — F6 step 8, deliberately not decided

The status bar still reads `Target 8 min · …` (its slot measured 303px in F5 — "Runtime
target" costs 8 more characters), and Preferences' Speaking-pace note names the runtime
target without saying where it lives. Both are candidate pointer sites; a third pointer
is a product decision, not a tidy-up, so step 8 shipped two and stopped.

### B7h. Two small "which surface is showing" disagreements — found by F6's acceptance walkthrough, deliberately not fixed in F6

Both are stated in ADR 0050's Consequences as known limits. **(1)** A deliverable's own
page exposes the landmark name of its PARENT ("Deliverables") while its heading says
"On-screen text" — `projectViewTitle()` has one entry per `ProjectViewId` and the child
page is not a `ProjectViewId`; the back control already tells the two levels apart, the
landmark does not. **To close it:** append the child's own name at the landmark seam.
**(2)** With the Hand off surface up, the Navigator still shows the PREVIOUS row (e.g.
Packaging) as selected, because Hand off has no tree row to take the selection — two
homes for "where am I" that can now disagree routinely, since step 4's button made Hand
off a standing route (ADR 0013 tension). **To close it:** clear the tree selection when
the shown surface has no row, or give Hand off a row — a small design decision, not a
patch.

### B8. Whether an Arabic UI localizes the B/I/U letterforms — ADR 0048

Microsoft localizes the three letterform icons per UI language (German F/K/U, French
G/I/S, Spanish N/K/S); Google ships one glyph set worldwide. **What an Arabic-locale
editor shows on those buttons could not be verified from any authoritative source** —
Arabic help pages name the commands (غامق / مائل / تسطير) but never show the glyph
(`research/icon-systems.md`). The studio's UI is English today, so F5 ships B/I/U and
nothing is wrong yet.

**To close it:** check a real Arabic build of Word or Docs before the studio ever ships
an Arabic UI locale, and record the answer in the corpus entry.

## C. Answered — kept briefly so a closed question is not reopened

- **A19 — the teaser in the hand-off packet** — DECIDED YES by the owner 2026-08-28
  (register row 58) and BUILT the same day (ADR 0144 addendum, `f10e665`): the frame
  corrected to the Community post's own 1:1, the packet item + serializer + round-trip
  test landed together. Full history in the ADR.
- **A16 — the crash "clear local data" escape hatch** — RULED NO by the owner
  2026-08-28 (register row 61). Not built; Reload + the durable save + the per-edit
  crash backup remain the whole story. Revisit only if a real crash-loop is ever hit
  (ADR 0128's posture stands).

- **The Hand-off packet's localization filename call (ASCII-slug default vs. Arabic)** —
  named as remaining/open in `HANDOFF.md`'s ★ block after ADR 0104 (which left it
  untouched) and in ADR 0104's own "what remains" prose, though it was never logged as
  its own numbered row here. **DECIDED 2026-08-23 (owner directive, ADR 0107): bilingual**
  — Arabic term first, then a hyphen, then the English word
  (`قائمة-اللقطات-shot-list.csv`), for an Arabic delivery only; English deliveries stay the
  plain ASCII names ADR 0030/0086 always produced. Overrides the ASCII-only entry-name
  rule those two ADRs shipped — recorded as the owner's own decision, not a reversion of
  it. Full record: ADR 0107.
- **A4 — the two Material fields, Direct quotation and Rights** — decided 2026-08-21 (CUT
  BOTH) and BUILT 2026-08-23 (ADR 0077), Phase 5's first step. Both fields removed from
  `MaterialItem`/`DocumentSeedContent`/`ProjectTypeSeedContent`. The ADR 0052 quote-card
  "pull the source's exact words" button was RE-POINTED, not removed, per the P5 grounding's
  own finding: it now reads the passage link's own captured quote
  (`MaterialPassageLink.material.quote`, set once by "Link selection") instead of the cut
  `Material.quotation` field — the same words "In this source" already showed. Same button
  copy, same three-state shape (`available`/`no-quotation`/`no-link`). `.ktb` tolerant-reads
  a pre-A4 material with the two keys dropped. `publish.internal.research` no longer prints
  a "Direct quotation:"/"Rights:" line or the rights caveat, so `PUBLISH_BUILDER_REVISION`
  moved `2026-08-22c` → `2026-08-23`. Three `FR-U###` rows (`FR-U166`, `FR-U250`,
  `FR-U251`) move to `cut/out-of-scope`, citing ADR 0077. Full record in ADR 0077.
- **A7 — Preview lens UX v2, the three pending calls** — all decided by the owner and BUILT
  2026-08-22 (ADR 0076, branch `preview-v2`). **The default frame:** Talking-head, but AUTO
  with a manual override — the frame follows each section's own `ShotRow.footageType` as the
  clock plays (new `frameCutList`/`activeFrameKindAt`, mirroring the camera cuts), falling
  back to `Format.defaultFrameKind` (Talking head), with a gear `Frame` `<select>` that pins
  the whole preview to one type. **The size set:** FOUR named steps, Small/Medium/Theater/Full
  — Small/Medium/Theater one `ChipRadioGroup` (a CSS stage-size swap), Full its own bar icon
  calling the real Fullscreen API. **Captions placement:** stays on the bar (YouTube's own
  split). The clear-to-build items shipped too: the "Open in the script" bar button is gone
  (the `.pv-cue` label is the jump link), a flat settings gear, the subtitle-language
  `<select>`, and `Format.aspectRatio` DATA so a 9:16 Short previews vertical. Full record in
  ADR 0076; the honest limits (chosen Small/Medium pixel budgets, unchanged within-section
  timing granularity) are named there.
- **A5 — the two per-short label collisions** — both renamed and built 2026-08-21 (ADR
  0059 addendum). Per-short **"Caption" → "Description"** (YouTube Shorts' own word for the
  post text; kills the clash with the Captions subtitle deliverable) and **"Hook" →
  "Opening line"** (a line of the short's script; kills the clash with the Video-script
  Hook section role). Label-only: the `hook`/`caption` field keys, classes and the
  handed-off CSV columns never moved — the exported `shorts.csv` and its publish-recipe
  manifest note still read "Hook"/"Caption" as a named Batch-B divergence (the studio's UI
  reads the new words). No vocabulary row needed ("Description" reuses the video-Packaging
  meaning, like "Title"). Full record in the ADR 0059 addendum.
- **A2d — File ▸ Close printed a dead ⌘W** — closed 2026-08-21 (ADR 0061). The owner's call:
  the dead ⌘W is dropped (Close shows no shortcut, stays reachable from the menu), and a
  **forbidden-key guard** now sits beside F5's duplicate-shortcut check in
  `shortcuts.test.ts` — no command may advertise `Mod`(+`Shift`)+W/T/N (the browser's
  un-dispatchable tab/window chords; `Option` lifts the ban). **Preferences ⌘, is kept**
  (contested, not dead), and the guard asserts it passes. Full record in ADR 0061.
- **A2e — a one-Script project's tree qualifiers** — decided and built 2026-08-21 (ADR 0063).
  The owner accepted the recommendation: **keep the "Documents" group always** (a structural
  container, already how the model behaved), and **show a document's format badge only when the
  project spans ≥2 distinct formats** (a qualifier tells nothing apart with one format). One
  line in `projectTreeModel.ts`; the format is still stated in the Inspector's Document card and
  the status bar (ADR 0013). The persistent-icon alternative was offered by the corpus and not
  taken. Fresh-tab verified: a one-Script project reads `Documents ▸ Script` with no badge. Full
  record in ADR 0063.
- **A3 — the dock-clearing mode's name** — decided 2026-08-21 (owner, "go with all five"):
  the name is **"Minimal"** (Ulysses' own shipped name for exactly this chrome-hiding job;
  "Focus" was unavailable — it is already the paragraph dimmer). **Records-only** — the mode
  itself is UNBUILT (C-048), so nothing is reserved yet; when the mode is built it must add a
  `Minimal` row to `apps/studio/src/app/vocabulary.test.ts` (ADR 0039). The choice is recorded
  in the corpus at `research/focus-and-distraction-free-modes.md` (the five-candidate survey).
- **B9 — the anchored shot list's two deferred halves** — both closed 2026-08-21. The
  canvas voice by ADR 0054 (the dashed `--w-chart-3` rung, the View ▸ Marks row,
  detached-draws-nothing, the click-through). Per-passage delivery by ADR 0058 (the
  trade's per-row grain restored to `ShotRow` with a read-time fold, the gutter marker
  moved to each passage's own line, the empty groups dead, `FR-U264`'s text true
  again). What ADR 0058 left open is B11 above.
- **B7f — three copies of "reveal a Properties row"** — closed 2026-08-21 (ADR 0054):
  the fourth caller arrived (the comment/source-link click reveals), which was the row's
  own stated trigger, and one `revealInProperties` now carries all four with the three
  originals' behavior preserved.

- **C-019 and C-020 needed a home.** The owner gave them one in F4 on 2026-08-20; both
  closed as not-a-defect (ADR 0047 §6).
- **Should F4 be built as re-scoped, or re-cut?** Built as re-scoped, on the owner's word,
  2026-08-20.
- **The project type's label — "YouTube" or "YouTube video"?** Settled by the studio's own
  law, not by taste (2026-08-20): bare "YouTube" already means the Packaging DESTINATION,
  ADR 0039 refuses a second meaning, no surveyed tool ships a bare-platform project type,
  and Google's rule wants the adjective. Shipped as **"YouTube video"** (ADR 0049 §4), with
  the `youtube` vocabulary row enforcing the split. If the owner still wants the bare word,
  the collision has to be resolved first — that is the table doing its job.
- **B7b — the Materials pane below the fold at a narrow stage** — closed by F6 (ADR 0050,
  2026-08-20) by the first of its own two named options: the narrow stage now **stacks as a
  column** (pane capped at 60% of the stage, `flex-wrap` retired), so the pane can no longer
  land below the viewport. The bug was wider than the row said — every project at a narrow
  stage, not just the 1280px two-docks case.
- **A2f — `File ▸ Duplicate` breached the one-Script rule** — closed 2026-08-20 by
  enforcing the rule ADR 0029 already made at the surface N3 missed. Duplicate now greys
  when the open document's Format is at its project's limit, reading the same
  `formatsAtLimit` seam Add-document and Move-to read (against a new `formatId` companion
  on the command context) and showing the Add row's own sentence; every route to it — menu,
  ⌘D, palette, tree right-click — runs the guarded registry command. Recorded in the
  **ADR 0029 addendum**; proved by `oneScript.test.ts`. The stray documents on disk are
  the owner's to delete. No new decision was needed.
- **A2b — should strikethrough become a sixth formatting mark?** — answered **yes** and
  shipped 2026-08-20 (ADR 0035 addendum), the third build of the de-personalization pass.
  The original ADR 0035 excluded it on the studio's own reading ("struck = cut"); the pass's
  design-for-the-standard rule surfaced that a Cut REMOVES words while a strikethrough mark
  removes nothing (the struck words stay counted, clocked and spoken), so the two are
  different operations — and every surveyed editor, including the genre peer Final Draft,
  ships strikethrough as an ordinary mark. It is a value-less span like B/I/U, rendered as
  the semantic `<s>`. **Its keyboard shortcut is now decided too** — the owner chose **⌘⇧X**
  (`Mod+Shift+X`, the majority chord in the modern web-editor cohort) and it is wired
  (2026-08-21, ADR 0062), checked against both the one-key-one-command guard and the A2d
  forbidden-key guard. A2b is fully closed.
- **The Phase 5 questions** — the action is named **Hand off**; no-break spaces in pasted
  writing are deferred without their own ADR; one project = one video's job with exactly
  one Script (D1, ADR 0029). All three settled; see `NOW.md`.

### Moved from §A/§B on 2026-08-24 (records reconciliation, ADR 0109 addendum)

These rows were fully resolved but still sitting in the open queues; each keeps its own text and evidence.

### A9. P7 — does a pause/breath mark inject real clock silence? (NEW, 2026-08-23)

The time-model root fix (ADR 0078) shipped Phase 7's foundation. Building **P7 Feature C**
(delivery/breath/emphasis/cue marks) needs one owner call the grounding surfaced: **does a
pause/breath mark inject real silence into the clock — like a Held beat, becoming a timed
interval — or is it display-only on the teleprompter?** This decides whether the pause mark is a
point-with-duration or pure decoration. Gates P7 Feature C only. Raise before P7 starts.

**RESOLVED — display-only, no clock injection (2026-08-23, ADR 0091 piece 2).** Built
per the corpus's own recommendation (the grounding's medium-high-confidence default,
`reference/p7-grounding-2026-08-23.md` §A9): a breath mark touches none of `preview.ts`'s
clock derivation, `previewChapters`/`derivedChapters`, or `targets.ts`'s word-budget
arithmetic. If this reads wrong to the owner, it is a small, isolated reversal — the
mark's whole model (`packages/core/src/breathMarks.ts`) carries no duration field to
retrofit one onto.

### B7d. The File menu is taller than a 720px viewport, and cannot scroll — ALREADY FIXED (ADR 0096); this row was stale

**RESOLVED — the fix already shipped; this row was never updated.** Verified at HEAD `fb0f9b3`
(2026-08-23): `menubar.css`'s `.ed-menu-drop` carries `max-block-size: calc(100vh - 16px)`
and `overflow-y: auto` (lines 84–85), and `MenuBar.tsx` calls `scrollIntoView({ block:
'nearest' })` on the roving keyboard focus — **exactly this row's own "to close it."** It
landed in **ADR 0096** (P10 chrome honesty, commit `b5d0fe7`, "File-menu scroll"), and this
entry simply was not moved when it did. No code action; kept here as a record of the stale
finding until it is moved to §C. The original finding, for provenance:

At 1280×720 the File dropdown measures 773px: clamped to the top it covers the menu bar
including its own trigger, `Preferences… ⌘,` renders entirely below the fold and
`Close ⌘W` is clipped — and the drop has no `max-block-size` and no scroll, so nothing
below the fold is reachable by mouse at that height. Pre-existing (19 rows at the prior
HEAD, 18 now — ADR 0049 made it slightly better, not worse). Every OS menu scrolls when
it exceeds the screen; this one needs that behaviour, which is a `MenuBar`/portal change
with its own keyboard implications (scroll-into-view for the roving focus), so it is not
patched in passing. **To close it:** give the portalled drop a viewport-bounded
`max-block-size` and overflow scrolling with focused-row reveal, in its own pass.
**Re-measured by F6's acceptance walkthrough (2026-08-20), and F6 made it slightly
worse, honestly recorded:** the File menu is now **791px** (+18px from step 7's two new
separators; `Close` and `Preferences…` both entirely below a 720px fold), and the View
menu is **785px** — F6's own `view.back` row plus its separator (47px) is what pushed
"Save current layout" off-screen at 720p. Keyboard consequence measured: `End` focuses a
row no pointer can reach and no scroll exists. The urgency of this row went up.

### B7i. "Open" on a zero-document project — NOT a no-op at HEAD; the finding was the harness's toast blindness

**RESOLVED — the code already says something; F6's "says nothing" was almost certainly a
harness artifact.** Verified at HEAD `fb0f9b3` (2026-08-23): `openProject`
(`StudioProvider.tsx:2301`) reads `documentsInProjectOrder(projectId)[0]`, and when there
is none it `setNotice(infoNotice('That project has no documents yet. Add one to start
writing.'))` and returns — a plain spoken reason, not a silent no-op. This has been the
behaviour since Phase 1 (`0969ee0`, 8 days ago), which PREDATES F6's finding — so F6's
"does nothing and says nothing" is the exact toast-auto-dismiss blindness HANDOFF constraint
7 records (a short-lived notice is gone before the browser pane observes it), not a real
defect. The "say why" resolution the row itself offered is already how it behaves, done as
the front door's own info notice rather than a greyed button. No code action; kept here
until moved to §C. Original finding, for provenance:

In the Library, `Open` on a blank project with no documents does nothing and says
nothing (positive control: the identical click on a one-document project opened it).
Exactly the control-does-nothing family F4/F6 exist to close, but it lives in ADR
0049's front-door code, not F6's scope. **To close it:** open the project to its empty
state (or grey the button with the reason), decided against the front-door research.

### B11. The packet ships a headed, row-less shot-list CSV for an unmarked script — ADR 0058

**► CLOSED 2026-08-23 (ADR 0105), by Batch B's own choice (option (a)):** the shot-list
CSV/HTML now ship only when the script has real shot ROWS (`shotListRows(...).length > 0`),
so an unmarked video script omits the files entirely rather than handing over an empty,
headed CSV. `PUBLISH_BUILDER_REVISION` bumped `2026-08-23k` → `2026-08-23l`.

The publish recipe's "shot list ships whenever the script has sections" gate survives
ADR 0058, but its recorded reason (one row per section, so always a real list) died
with the per-row grain — an unmarked script now hands off an empty-but-headed CSV, the
exact "empty file ambiguity" the surrounding comment warns about. The comment was
corrected to the truth; the behavior was left as shipped. **To close it:** decide in
Batch B's packet-revision pass whether the packet omits the file when no rows exist —
a packet decision with a builder-revision bump, not a patch.

### B10. The Hand off packet has no per-language caption files yet — ADR 0053 — CLOSED (ADR 0106)

Captions per language (de-personalization #6) ship on the Captions deliverable, with a
language switcher and a per-language download. The **Hand off packet** does not carry them:
its recipe is a static registry of serializers keyed by artifact id, so a folder of N
per-language caption files needs dynamic per-translation file generation — a
`PUBLISH_BUILDER_REVISION` change, exactly the packet-revision shape #3's deferred
shorts-CSV column has. The old `05-transcripts/` folder was removed, not replaced, so a
translation reaches a recipient today only through the in-app per-language caption download.

**Closed 2026-08-23 (ADR 0106):** a new `publishItemsForArchive` expands the ticked
`captions` item with one `publish.deliverables.captions#<translation.id>` file per
translation, dynamically, at archive-build time; `buildPublishRegistry`'s serializer
lookup resolves each one through the already-shipped `translationCaptionsText`.
`selectedPublishItems` itself stays unchanged (its other callers — the preflight report,
the size/file-count preview — must not gain a runtime-variable file count as a side
effect). `PUBLISH_BUILDER_REVISION` → `2026-08-23m`; byte-identical for a project with no
translations.

---

### B2. A passage link cannot point at a Direct quotation (C-073) — ADR 0047 §7

_MOOT since 2026-08-24: ADR 0077 cut the `Direct quotation` field this row wants to point a passage link at — the question has nothing left to attach to. Recorded here rather than deleted, per this file's own rule._

`MaterialRangeAnchor` carries offsets into `material.body` and **has no field naming which
of a material's strings it means**. So the Direct quotation field is structurally
incapable of arming "Link selection", and wiring an `onSelect` there would produce a link
pointing into the body at the quotation's offsets — silently wrong. F4 made the control
honest instead: the greyed command names which text to select, and the field says so
beside itself.

**To close it:** a data-model change (a field on the anchor saying which string it means,
and migration for existing links), which needs its own ADR.
