# Open questions §A — waiting on the owner

_Part of [Open questions](../OPEN-QUESTIONS.md), which says what this registry is for and
how to use it. This half holds only what is **waiting on a decision only the owner can
make**. Raise these EARLY in a session, not at the end. An answered row leaves this file in
the commit that answers it and lands verbatim in
[`open-questions-archive-2026-09.md`](../reference/open-questions-archive-2026-09.md); the
answer's home is the ADR the row names. The other half is
[§B, left open on purpose](B-left-open-on-purpose.md). Split from one file 2026-09-04 (ADR
0168) — the row ids and the `§A`/`§B` names are unchanged, so every citation elsewhere in
the repo still reads true._

## A. Waiting on the owner — raise these early

### A30. A line for an empty Home Screen library (ADR 0247; NEW, 2026-09-26)

An iPhone's Home Screen app keeps its own storage, so it opens empty though Safari holds the projects. Say so? Draft: "Projects made in Safari stay there. Download a copy (.ktb) there, then add it here."

### A29. One alert only you can turn on (ADR 0240; NEW, 2026-09-25)

Everything else went live on 2026-09-25. Left: Incident Alerts to hello@ in the Cloudflare dashboard, a setting on your account.

### A27. Two things only you can do before anyone can sign in (ADR 0236 S-2; NEW, 2026-09-23)

The accounts server is built and deployed, and sign-in is open to everyone (ADR 0236 §5). For
the sign-in code to reach an inbox and for "Continue with Google" to appear, two things need
your Cloudflare and Google accounts:

1. **Email, done by the owner on 2026-09-23** (Sending status Enabled, DNS records Configured): Cloudflare dashboard → Email Service → Email Sending → Onboard Domain →
   `katibstudio.com`. It adds the SPF, DKIM and DMARC records itself. The sender is
   `no-reply@katibstudio.com`.
2. **Google:** Google Cloud console → APIs & Services → create an OAuth client of type "Web
   application"; authorised redirect URI `https://share.katibstudio.com/api/auth/callback/google`;
   on the consent screen, the app name Katib Studio, the home page `https://katibstudio.com`,
   the privacy page `https://katibstudio.com/en/privacy`, and the scopes for email and profile
   only. Then, in the repository: `cd apps/share && npx wrangler secret put GOOGLE_CLIENT_ID`
   and the same for `GOOGLE_CLIENT_SECRET`.

Until then the session keeps building; the walk (S-11) needs both.

### A26. CLAUDE.md's agent line still names Opus 4.8 (ADR 0222 §9; NEW, 2026-09-23)

Your latest word, the night of 2026-09-25: no new Fable agents; every task Fable would take
goes to Opus 5.5, and Fable agents already running finish. The harness refused the session's edit to CLAUDE.md as an instruction
change, so CLAUDE.md's "Agents:" line and ADR 0222 §9 still say "Opus 4.8 (never Opus 5)".
The session works to your word meanwhile. Proposed line: **"Agents: Opus 5.5 takes the hard
units, Sonnet the easier ones and the muscle, each from a pinned brief; the main session
orchestrates, writes law and ADRs, runs the gate, commits, deploys."** Paste it, or allow the edit. The same file's Deploy line still calls share.katibstudio.com "the relay for the two links"; since 2026-09-24 it is the project server and the reader's link (ADR 0236), and `smoke.mjs` smokes the project server. And its working rule "One surface, one named precedent (ADR 0046 addendum, `precedents.test.ts`)" should read **"One surface, one established pattern, its layout and words copied word for word from published UI and UX sources (ADR 0237, `precedents.test.ts`)."** Its gate line lacks `pnpm --filter @katib/monitor test` after the share test (ADR 0240 G-3), and its Deploy section ADR 0240 §1's order: a unit that raises the protocol deploys the server first. Its line "No browser, no dev server, no commit inside an agent (ADR 0222 §9)" should read **"No Browser pane, no dev server, no commit inside an agent; a builder runs its unit's real-browser checks until they pass (ADR 0246)."**

### A21. One sentence in NOW §1 waits on the owner's wording (ADR 0234, ADR 0235, ADR 0236)

The owner ordered co-writing and the reader's link built on 2026-09-17, so the work can now
leave the writer's machine when the writer shares it. NOW §1 still says "The work stays on the
writer's own machine", and only the owner changes that text. Proposed: **"The work stays on
the writer's own machine unless the writer chooses to share it."** Accept it or correct it.
Nothing waits on it. Decided unless a line overturns it: the privacy page names **Monzir
Zaroug (Monzir Bashir)** as the one who holds the data, the name given for the copyright line
(A15).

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

### A23. Three copywriting calls DECIDED, not left waiting — one line overturns each (NEW, 2026-09-05)

Part 1's four calls had one answer and three open (part 4 §8). Under "you recommend and
continue" the three were decided rather than queued. The evidence for each is
[ADR 0202](../decisions/0202-the-copywriting-surfaces-road.md) §3.

1. **All fourteen mechanisms are IN, none as a road row.** Nine are the shared core every
   surface gets; five belong to one surface each. The road is the eight surfaces (C1–C8).
2. **The Email surface absorbs the Newsletter road row.** `format.newsletter` is untouched and
   a writer still starts a newsletter; the ROW folds, not the format.
3. **Cross-project reuse is NOT decided now.** It becomes C5's own first question: C5 is the
   only surface that reads it, and nothing shipped can test an answer yet (ADR 0006).

None is built on. Overturning 1 or 2 rewrites `roadmap.md`'s section; overturning 3 means
deciding reuse before C5 has a spec.

### A22. A Short says "Appears at"; every other timed file says "Start" (NEW, 2026-09-03)

ADR 0172 gave the on-screen text, the quote cards and the hand-off page the shot list's own
two column words, so four of the five timed files now read **Start** and **End**. The Shorts
file reads **Appears at** and **Ends at**, because "Appears at" is already the studio's own
shipped phrase for a Short's position — the Inspector's row on a marked Short
(`InspectorTab.tsx`), the Reels lens, and `deliverableSpecs.ts`'s own recorded reasoning —
and pairing it with a bare "End" reads as two grammars in one row. One meaning, two labels.
Renaming "Appears at" to "Start" is label-only (no id, field or class moves) but it is
writer-facing, so ADR 0039 D8 asks for broader-than-one-user evidence, which this unit does
not have. **Owner decision needed:** leave the two pairs as they are, or rename the
Inspector, the Reels lens and the Shorts file together to Start/End in one unit.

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

### A12. Verify the first-pass Arabic strings — one pass, three catalogs (NEW, 2026-08-24)

Every writer-facing Arabic string shipped by the hand-off localization work (ADRs 0101/0102/0104/0106/0107) is a first-pass professional-MSA translation that needs a native speaker's read before a real Arabic delivery goes out. The flag was durable but SCATTERED — header comments in three code files and per-ADR notes — with no single owner-facing row, which is exactly the drop-failure this file exists to stop (found by the 2026-08-24 records audit, ADR 0109 session). The one pass covers: `packages/packs/src/publishChrome.ts` (chrome catalog), `packages/packs/src/deliverablesVocab.ts` (deliverables vocabulary), `packages/packs/src/publishRecipeVocab.ts` (recipe labels + `filenameTerms`), plus the Arabic Gregorian month forms (ADR 0104). Each file's header says which ADR shipped it. Corrections are label-only data edits — ids never move (ADR 0039). **The review sheet exists (2026-08-24): [`reference/arabic-strings-review-2026-08-24.md`](reference/arabic-strings-review-2026-08-24.md) — all 183 strings in one table (Arabic · English · surface · file:line), transcribed verbatim, ready for the one sitting.**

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
  (`helpContent.ts:161,309`, `MaterialReader.tsx:790`). Gone with ADR 0244.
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

### A8. Teleprompter view options — BUILT (ADR 0083/0084). Three follow-ups still live.

The question itself is answered and its row is archived verbatim in
[`open-questions-archive-2026-09.md`](../reference/open-questions-archive-2026-09.md)
(moved 2026-09-03 under §C's own rule: a §A row whose decision line says built is answered).
Twelve of thirteen features shipped, browser-verified. **What is still open, tracked not
dropped:** (a) the **accessibility font** (OpenDyslexic/Lexend) is DEFERRED — it needs a
font-vendoring pass (`tools/fetch-fonts.sh` needs network and a path fix to
`apps/studio/public/fonts`); (b) the **gear menu clips** against the navigator at narrow width,
a small positioning fix; (c) confirm the **reading-theme default = Dark** (prompter standard,
ADR 0083 §12a) rather than the app's light paper look.

**Restored 2026-09-05 (ADR 0202).** `ecee457` wrote this pointer and moved the full row to the
archive on 2026-09-03; the §A/§B split (`2e6c74a`, ADR 0168) carried the pre-`ecee457` body into
this file instead, so the archived text stood in both places. This is that merge accident undone,
not a new decision.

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

### A2. Should Skim and Coverage become one columned overview?

Proposed in `roadmap.md`'s later bucket with its **Scrivener Outliner** precedent. Not
sequenced, and it is a product question rather than a fix: two lenses that answer related
questions might read better as one table with columns, or might be two things a writer
genuinely wants separately. **Nobody has asked a writer.** No work should start on it
without the owner adopting it.

The rest of the owner's materials report shipped 2026-08-21 (ADR 0040 addendum).
