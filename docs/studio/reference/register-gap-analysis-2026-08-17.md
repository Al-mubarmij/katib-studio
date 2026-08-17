# Register gap analysis — owner-reported needs vs. the record (2026-08-17)

**Status: evidence, not authority.** This is a classification exercise, not a plan or a
decision. Nothing here is scheduled, sequenced, or authorized by being written down —
`docs/README.md` and `HANDOFF.md` are explicit that `reference/` is provenance, not a
second plan. `FEATURE-REGISTER.md`, `roadmap.md`, `NOW.md` and the ADRs remain the only
authority. This document exists so the next planning pass can start from "what did we
actually check" instead of re-deriving it from scratch (ADR 0006).

**Method.** Every claim below was checked directly — against `FEATURE-REGISTER.md`,
`roadmap.md`, `NOW.md`, `HANDOFF.md`, all 27 ADRs (0013 and 0025 read in full, the rest
by status line and relevant section), the two 2026-08-16 reference documents named in
the brief, and the actual source (`packages/core`, `packages/packs`, `apps/studio`) —
not inferred from a feature's name. Every citation is a real file, ADR, or FR-U row; a
claim with no citation below was not verified and is marked as such. No product code
was changed and no browser tool was used for this pass, per the task's constraints —
a small number of "feel"-type owner reports (autofocus, red label color) could not be
fully confirmed or denied by static reading alone, and are marked as such rather than
guessed at.

**Classification key**
- **(a) SHIPPED** — built and in the current source; evidence cited.
- **(b) NAMED** — already a `FR-U###` row or a roadmap/NOW line (candidate, sequenced,
  or an explicit open decision); not yet built.
- **(c) BOUNDARY** — touches a stop boundary or a deliberate exclusion recorded in an
  ADR; changing it needs a new ADR, not a build step.
- **(d) UNNAMED GAP** — genuinely not in any record: no FR-U row, no roadmap line, no
  ADR exclusion. Confirmed absent by reading the source, not assumed.

Several items split across more than one classification because the owner's one
sentence bundles more than one actual request; those are shown as sub-rows.

---

## 1. Classification of the 23 reported items

| # | Owner-reported need | Class | Evidence |
|---|---|---|---|
| 1a | Researched default width for the writing column | **(a)** SHIPPED | `--w-reading-column: 70ch` (`packages/ui/src/tokens/warraq.css:59`), applied at `apps/studio/src/pages/editor/editor.css:739`. The 2026-08-12 craft audit confirms this is a deliberate typographic choice, not an accident: "the reading column is typographically correct (64ch · 1.6 · 18px serif)" (`reference/ui-craft-audit-2026-08-12.md:11`). |
| 1b | Resizable / wider writing column | **(d)** UNNAMED GAP | The column width is a fixed CSS token with no writer-facing control anywhere. Docks (Navigator/Properties/Shelf) genuinely ARE drag-resizable (`.ed-resizer`, `editor.css:512-565`), but that resizes the *side panels*, not the manuscript's own cap — the column still centers at ≤70ch regardless. Not in FEATURE-REGISTER, roadmap, or any ADR. |
| 2a | Navigator not collapsible | **(a)** SHIPPED (premise is wrong) | `View ▸ Show navigator` toggles the whole dock (`commands.ts:554`, `EditorPage.tsx` `showNavigator` state, persisted in layout); the dock is also drag-resizable. |
| 2b | Materials/Cuts panels not closable | **(d)** UNNAMED GAP, independently reconfirmed | `NavigatorDock.tsx:164-166`: `<section className="ed-nav-panel"><h3 ...>{PANEL_LABELS[panel]}</h3>...` — no close/back control exists today. This exact absence was *observed* in the 2026-08-16 walkthrough's Finding 3 ("There is no close/back control on the Materials panel itself... a bare `<h3>Materials</h3>` with no dismiss affordance"), but the 2026-08-17 fix for Finding 3 only corrected the flex-layout collapse-to-0px bug — it did not add a dismiss control. Not a named FR row. |
| 3 | Basic text formatting (bold/highlight/color) | **(c)** BOUNDARY | Architectural, not a missing feature. `apps/studio/src/pages/editor/canvas/schema.ts`'s schema is literally `Schema<CanvasNodeName, never>` — zero marks — with the comment: *"No marks at all in stage 1: the manuscript model stores plain strings, so bold/italic would have nowhere to be saved (Charter — never offer something the file cannot keep)."* `NOW.md:120` lists "formatting marks" explicitly among things "deliberately not built by this phase, and still deferred." Nearest register row is `FR-U023` "Block kinds, statistics, and highlights" — bucket D, `owner-decision`, "Decision gate — format semantics." Adding marks means changing `Section.body` from a plain string to a rich model — a real ADR-level decision, not a UI add. |
| 4 | Settings/Preferences window (incl. default wpm; right-click control) | **(b)** NAMED | `FR-U066` "Settings for reading tempo, appearance, shortcuts, and backups" — `candidate`, "Future — unsequenced." Confirmed: no Settings/Preferences component exists anywhere (exhaustive filename search returned nothing). "Default wpm" maps to FR-U066's own "reading tempo" wording; the wpm primitives already exist (`DEFAULT_WPM=240`, `SPEAKING_WPM=150` in `document.ts:1459-1466`; target's `MIN/MAX_TARGET_WPM` bounds in `targets.ts:57-58`) but nothing surfaces them as a global, editable default. Right-click behavior control is a related but separately-tracked question — see item 6. |
| 5 | In-app help/documentation/tutorial | **(b)** NAMED | `FR-U229` "In-product help" — `candidate`, "Future — unsequenced." Confirmed: no Help menu, no Tutorial/HelpPanel/onboarding component anywhere in the app. |
| 6 | Real right-click context menus; desktop depth for chrome | **(b)**-adjacent, evidenced but not registered | Fully scoped in `reference/ui-depth-and-context-menu-probe-2026-08-16.md`, which is explicit that nothing is scheduled: *"Not decided here. The depth direction, the context-menu option (A/B/C), and whether either is worth a phase at all are owner calls. Nothing has been scheduled and no code from this probe survives."* Re-confirmed unchanged by the 2026-08-16 walkthrough: *"Right-click is native browser behaviour everywhere... not a defect... just unchanged since that probe."* This is neither in FEATURE-REGISTER/roadmap nor an ADR exclusion — it is a live, well-researched, owner-decision-pending item that happens to live only in `reference/`. The probe itself states the depth change "touches no ADR," so it could proceed on an owner's go-ahead without a new ADR; the context-menu choice (options A/B/C) is a genuine open design decision. |
| 7a | Manual linking from script to research | **(a)** SHIPPED | ADR 0020 exact Material-passage↔manuscript-range links (`Edit ▸ Link source passage` / `Link to source`) plus coarse Material↔Section links; both independently confirmed working end-to-end, including auto-detach/reattach, in the 2026-08-16 walkthrough's checkpoint section. |
| 7b | A long (~10k word) research document held in the project, viewed side-by-side with the script | **(b)** closest-named, not built | `MaterialItem.body` is an unconstrained string (`packages/core/src/document.ts:107-113`) — it can technically *hold* 10k words — but the Materials UI is a small sidebar list of short `autoGrow`-textarea cards, not a reading surface. Closest named capabilities: `FR-U173` "Corpus memory panel beside the draft" (`candidate`, unsequenced) and `FR-U008` "Split editor / side-by-side view" (`candidate`, unsequenced); `FR-U094` "Live transcluded snippets" is adjacent. None built. |
| 8 | Quote cards: displayed text is the SOURCE's exact words while the script paraphrases (name/role/source/book) | **(b)** NAMED as a stated refusal in the register itself | Today a quote card's quote is always `anchor.quote` — the exact words the writer selected **in the script**, never the source's original words — with fields Speaker/Source only (`packages/packs/src/deliverableSpecs.ts:288-300`). FEATURE-REGISTER's own ADR 0025 callout states this precisely: *"FR-U166 ... / FR-U251 ... both still candidate. A quote card carries the exact quote from the script... It does NOT retain what the source said... The card's own text says as much."* `FR-U166` (a Material's own "Direct quotation" field) is separately `shipped` at the Material level (ADR 0026) but is not wired to the quote card. A "book" field does not exist on either screen-note kind — that specific sub-gap isn't separately named but sits inside the FR-U166/FR-U251 gap already on record. |
| 9 | Camera cues (e.g. "camera 2") kept separate from prose | **(b)** NAMED | `FR-U264` "Delivery marks kept separate from prose" — `candidate`, "Future — unsequenced." Confirmed: no "camera" concept exists anywhere in `packages/core/src` or `apps/studio/src`. |
| 10 | Teleprompter/autocue output — what exists, where | **(a)** SHIPPED | `packages/core/src/export.ts:105-141` (`toAutocue`), registered as File ▸ Export preset `export.autocue` ("Teleprompter script (.txt)", `export.ts:280-284`), and also bundled inside File ▸ Hand off's `01-script/teleprompter.txt` (`packages/packs/src/publishRecipes.ts:65`). Its sentence-splitting was hardened in the 2026-08-17 walkthrough fix (Finding 5) so it no longer breaks a URL/domain mid-word. |
| 11a | As-recorded transcript home | **(b)** NAMED | `FR-U267` "As-recorded text object" — `candidate`, "Future — unsequenced." Nothing named "as-recorded" exists in the codebase. |
| 11b | Translated transcript home | **(b)** NAMED | Roadmap's unchecked "Translation / localization (ADR 0009)" section: *"Dubbing-script export (timed speaker/source/translation table, toward the DAPT standard) + a protected-original + attested-translation object."* Not built. |
| 12 | Per-short estimated duration from word count; configurable wpm with a default | **(d)** UNNAMED GAP | The Shorts export table (`deliverableExports.ts:392-405`) has columns `#, Section, Hook, Caption, Script` — no duration or word-count column. `reelRuntimeMinutes()` (`document.ts:1674`) computes only ONE combined total across every reel-marked section, surfaced once in the Reels lens header (`ReelsLens.tsx:58`) — never a per-short figure. The wpm primitives exist and are reusable (`DEFAULT_WPM`, `SPEAKING_WPM`, target's `MIN/MAX_TARGET_WPM`), but nothing surfaces a per-short estimate or a configurable-wpm control at the Shorts view/export. No FR row names this. |
| 13 | Rename Reel → Short everywhere (label-only) | **(b)** NAMED and decided, but only partly executed | This exact decision already exists on record: `reference/long-video-project-buildplan-WORKING-2026-08-16.md:38-39`: *"Reel = Short. Unified... UI word is 'Short'; the internal code id stays `reel` (don't rename symbols)."* Much of the product follows it (tree rows "Shorts to cut"/"Shorts export"). But several writer-facing surfaces still say "Reel": the Inspector's "Mark for reel"/"Remove mark" (`InspectorTab.tsx:642-645`), the Edit-menu's dynamic "Mark for reel" / `Mark "X" for reel` labels (`commands.ts:441-446`), and the "Reels lens" itself (`ReelsLens.tsx`: "Nothing marked for reels yet..."). Same shape as the walkthrough's Finding 2 (Lower third vs. On-screen text), just not yet caught. |
| 14 | One script document per video project | **(b)** NAMED — the open decision itself | This is `NOW.md`'s own explicitly OPEN question: *"does a project hold one script or several?"* — with a full researched recommendation already written (one project = one video's job; a follow-up video is a new project) but stated plainly: *"Not built. Not authorized... needs its own ADR."* |
| 15 | Findings/review panel reachable from a bottom status-bar button | **(d)** UNNAMED GAP, and it runs against an explicit in-code convention | Findings is reachable today only via `Tools ▸ Review writing` and the Shelf ▸ Findings tab (`commands.ts:682`, `EditorPage.tsx`). The status bar (`EditorPage.tsx:1933-1949`, `ed-statusbar`) carries format/save-state/two-clocks/length/target, and its own code comment states: *"No buttons. The Save action stays in the toolbar (explicit-save model, ADR 0011)."* ADR 0013 caps "status bar ≤6 slots" but does not itself forbid buttons — the "no buttons" line is a narrower, code-level convention, not an ADR rule. Not named in FEATURE-REGISTER or roadmap as a planned entry point. |
| 16a | Standard menu structure (a Help menu) | **(b)** NAMED | Covered by `FR-U229` (see item 5). |
| 16b | Standard menu structure otherwise (e.g. a Window menu); less jargon in labels | **(d)** UNNAMED GAP | Exhaustive scan of every `menu: [...]` in `commands.ts` returns exactly four top-level menus: File, Edit, View, Tools — no Window, no Help. On jargon: the craft vocabulary (Held Beat, Takes, Coverage, Shelf, Rhythm, Skim) is deliberate product language grounded in real trade terms (ADR 0004/Charter), not accidental — and the 2026-08-16 walkthrough's Part D explicitly praised the menu bar's honesty ("every dynamic label told the truth about what it was about to do"). No record names a "reduce jargon" pass as planned work. |
| 17 | Files inside the Hand off zip carrying the project name | **(d)** UNNAMED GAP, confirmed by direct code read | `packages/packs/src/publishRecipes.ts` filenames (lines 65-186) are all generic — `teleprompter.txt`, `shot-list.csv`, `chapters.txt`, `brief.txt`, etc. — none incorporate the project's name. Only the containing top-level folder (`{project}/`, ASCII-slugged) and the outer `.zip`'s own filename (the writer's real words, Arabic included) carry the project name (ADR 0027). Not named anywhere as planned; ADR 0027's own "Not included" list doesn't mention it either. |
| 18a | Section-title/role-label size and RTL collision | **(a)** SHIPPED/FIXED | Walkthrough Finding 1, closed 2026-08-17: `.pt-move` is now `position: absolute` (reserves no width while hidden); `.pt-note` now shrinks and truncates before the writer's title does (`projectTree.css:111-133`); regression-guarded by `projectTreeLayout.test.ts`. |
| 18b | The role label is small and "red" | **not independently confirmed** | Direct code read found no red anywhere near a role label. The canvas heading marker (`.pc-marker`, `canvas/canvas.css:84-96`) is teal (`--w-accent-nile: #0E5F63`); the tree's `.pt-note` carries no color rule of its own (it inherits the faint-ink typographic role, not red). This can't be confirmed or denied from source alone — worth a live look before assuming a code fix is needed. |
| 18c | The role label is editable in place | **(d)** UNNAMED GAP | A section's role is only settable via the Inspector's `<select>`; neither the canvas marker nor the tree's note is directly clickable/editable. Not named anywhere. |
| 19a | Add-section flow: insert anywhere; a bottom Add-section button | **(a)** SHIPPED | A persistent "+ Add section" button already sits at the foot of the manuscript (`ProseCanvas.tsx:383-387`, `.ed-add-section`), and the Edit menu / per-section "+" insert after any selected section, not just at the end (`commands.ts:338-350`; `addSection(afterId)` in `StudioProvider.tsx:2128-2138` inserts at any index). |
| 19b | Focus/reveal the newly added section | **(d)** UNNAMED GAP | `addSection()` (`StudioProvider.tsx:2128`) only calls `applyEdit`; nothing calls `focusSection`/`focusTitle` afterward, and `ProseCanvas.tsx` has no effect that detects a freshly-added section id to focus or scroll to it. A writer has to find and click into the new section by hand. Not named anywhere. |
| 20 | Discoverability of per-section records (Takes/Held Beats/Promises/Threads) without opening every section | **(b)**/**(d)** split | ADR 0013 designed the Shelf's Timeline lanes for exactly this ("Timeline lanes: threads/promises/reels — Premiere/Logic grammar"), and Shelf ▸ Rhythm's Timeline (shipped, roadmap Phase 2) shows Sections/Threads/Promises/Held Beats/Curves/Reels together in one strip — so "see this without visiting every section" is served **(b)/(a)**. But confirmed by direct code read: the canvas itself shows no per-section badge/chip for Takes count, Held Beat count, or Promise state — only a reel-mark hover chip and a Materials source-count marker exist inline (`ProseCanvas.tsx`, `chrome.ts`). If the ask is specifically an inline per-section badge on the canvas, that is a genuine **(d)** unnamed gap. |
| 21 | Comment underline appearance | **(d)** UNNAMED GAP | Confirmed styling: `.pc-comment { text-decoration-line: underline; text-decoration-style: wavy; ...; text-decoration-color: var(--w-accent-nile); }`, `.pc-comment--resolved { text-decoration-style: dotted; }` (`canvas/canvas.css:205-214`). ADR 0019 (read in full) never discusses or justifies this visual choice, and no other record addresses it. A wavy underline is also the same visual language browsers use for spelling/grammar squiggles, which is a plausible source of confusion — not confirmed without seeing it rendered. |
| 22 | Autofocus + canvas continuity feel | **(a)** largely SHIPPED, a core tested principle | The manuscript never unmounts across lenses/project views (ADR 0003/0023), directly DOM-verified per the walkthrough: *"The manuscript staying mounted under every other view (verified directly in the DOM, not just claimed) is exactly the non-modal promise ADR 0003 makes, kept."* `view.focus()` is called at several points in `useProseCanvas.ts` (lines 157, 570, 585, 608) to return keyboard focus to the canvas after jumps/selections, and a new "Long video" project drops the writer straight into typing (ADR 0023). Finer-grained autofocus complaints (e.g., caret placement after one specific action) couldn't be checked without a live browser session, which this task excludes. |
| 23 | "Writing" (standalone documents) outside projects — conflicts with "a document always lives in a project"? | **(a)** SHIPPED — not actually a conflict, by design | `packages/core/src/project.ts:116-149`: `DEFAULT_PROJECT_ID = 'default'`, `DEFAULT_PROJECT_TITLE = 'Writing'`; `projectIdOf()` resolves *any* document with no explicit project to this default project. ADR 0023 states it outright: *"because `projectIdOf` resolves an unfiled document to the default project, that name is always real ('Writing'), never a blank."* There is no state of being outside a project — "Writing" **is** a project (the default one), not an exception to the rule. |

---

## 2. Unsequenced FR-U rows that clearly serve the video-script use case

All bucket-B rows below are `candidate` unless noted; none are scheduled. The
brief's own list is covered first, then a few more I found while checking the above.

| FR-U row | Capability | Relevance to the video-script job |
|---|---|---|
| `FR-U008` | Split editor / side-by-side view | Item 7 — reading research beside the script; also useful for comparing two sections. |
| `FR-U264` | Delivery marks kept separate from prose | Item 9 — camera cues, stage directions, anything spoken *about* the read rather than *in* it. |
| `FR-U267` | As-recorded text object | Item 11 — a home for what was actually said on camera, distinct from the script. |
| `FR-U246` | Deterministic spoken-form checks | Would check a written word against its Pronunciation-list respelling (already shipped) — currently the list is a record, never a check. |
| `FR-U229` | In-product help | Item 5. |
| `FR-U066` | Settings (tempo, appearance, shortcuts, backups) | Item 4. |
| `FR-U059` | Export preflight report | `sequenced`, not `candidate` — the writer-facing "what would go wrong" report read *before* Hand off. Central to trusting a real production handoff; explicitly still unbuilt (NOW.md, ADR 0027). |
| `FR-U011` | Quick Capture into a Project inbox | Deferred by ADR 0023, still `candidate`. Capturing a stray idea while deep in a script without derailing the writing. |
| `FR-U050` | Playback grease-pencil flags and short voice notes | Marking a line to re-record or reshoot while reading it back. |
| `FR-U090` | Cut-ability marks | Trimming an over-long video for time — flagging what could go first. |
| `FR-U192` | Dialect lexicon and spelling-consistency ledger | A spoken Arabic script needs one consistent dialect/spelling choice across a whole channel's back-catalogue. |
| `FR-U248` | Arabic reading-aid overlay (tashkeel, non-destructive) | Directly relevant to a presenter reading Arabic prose aloud — teleprompter-adjacent. |
| `FR-U271` | Digit and date/calendar convention profiles | Western vs. Eastern Arabic numerals in a spoken script; currently no profile exists. |
| `FR-U272` | Invisible-character inspector and join-safe styling | **Directly relevant to the deferred no-break-space finding** (`NOW.md`, 2026-08-16): this is the tool that would let a writer *see* the 1,296 U+00A0 characters causing the line-break bug, without the studio silently normalising them (which NOW.md explicitly refuses to do without its own ADR). |
| `FR-U173` | Corpus memory panel beside the draft | Item 7, alternate framing. |
| `FR-U094` | Live transcluded snippets | Item 7, adjacent — pulling a research excerpt inline without leaving the script. |
| `FR-U175` | Object search and typed omnisearch | Finding anything (a section, a Material, a comment) across a long project without walking the tree. |
| `FR-U010` | Rough-draft stamp and export warning | Marking a script as not-yet-final before it can be accidentally handed off. |

Two bucket-D (`owner-decision`) rows worth flagging even though they're gated, not
sequenced: `FR-U216` (bilingual chrome i18n — relevant if the *chrome*, not just the
content, should mirror for an Arabic-first writer) and the source-provenance family
`FR-U253`/`FR-U257`/`FR-U258`/`FR-U260` (drift, link-rot, similarity, cross-piece
register — relevant to a channel that reuses sources across many scripts over time).

---

## 3. Conflicts and boundaries a next-phase plan must respect or supersede

| Boundary | What it blocks | Where it's recorded |
|---|---|---|
| **ADR 0011 — no autosave** | Any feature that would need to silently save in the background (a "reveal new section" convenience, a background-synced research doc, etc.) must still route through explicit `⌘S`/Save plus the existing crash-backup. | ADR 0011; restated as a stop-boundary line in `NOW.md`. |
| **ADR 0025 exclusions** | Timed captions/WebVTT/SRT, music/SFX cues, the asset checklist/BOM, and any visual output (images, fonts, colours, safe-area guides) are deliberately out. Relevant if "teleprompter"/"camera cues" work drifts toward timing or visuals. | ADR 0025 "Not included"; restated in `NOW.md`'s stop boundary. |
| **ADR 0024 exclusions** | Thumbnail images, A/B testing, fake neighbour tiles, safe-area guides, a Home preview surface, hashtags, playlists, and publishing to YouTube are deliberately out of Packaging. | ADR 0024 "Not included"; restated in `NOW.md`. |
| **One-script-or-several — OPEN, not decided** | Blocks item 14 outright, and touches items 1, 8, 13, 17 indirectly: if a project ever holds several scripts, "the writing column," "the quote card," "the Reel/Short rename," and "files carrying the project name" all need to say *which* document, not just the project. | `NOW.md`, "OPEN, with a recommendation." |
| **ADR 0006 — no new planning doc until the existing record is checked against working software** | This document itself follows that rule (it is evidence, checked against real source, not a new plan); any build plan that follows it must do the same rather than starting from the owner's raw list. | ADR 0006. |
| **ADR 0013 — status bar ≤6 slots** | Item 15's status-bar Findings button is *legal* under this budget (roughly 5 of 6 slots are currently used: format, save-state, two clocks, length, target) but would need to reconcile with the status bar's own in-code "No buttons" comment (`EditorPage.tsx`), which is a convention, not an ADR rule — worth resolving explicitly rather than silently overriding. | ADR 0013 cross-cutting law; `EditorPage.tsx` status-bar comment. |
| **ADR 0013 — Centre is "Manuscript + Lenses," 0 tabs, ≤10 lenses** | A true second canvas pane (item 7 / `FR-U008` split editor) is arguably outside "lenses" as defined — a lens is a non-destructive way of seeing *the same text*, not an independent second surface. A literal split view would need a new ADR to extend the Centre container; a widened Materials/Navigator panel (already a legal container) is the lower-risk path to the same need. | ADR 0013 §2. |
| **Materials/Cuts close affordance (item 2b)** | No conflict — legal within the existing Navigator container, simply unbuilt. | ADR 0013 §1; `NavigatorDock.tsx`. |
| **Right-click chrome + elevation/depth (item 6)** | No ADR conflict — the probe states outright "it touches no ADR" — but the context-menu direction (A/B/C) is a real open design decision, and overriding right-click over the manuscript would cost the browser's native spellcheck menu unless option C (selection-only) is chosen. | `reference/ui-depth-and-context-menu-probe-2026-08-16.md`. |
| **Formatting marks (item 3)** | Needs a real ADR: `Section.body` is currently a plain string; marks require a storage-model change, not just a schema tweak. | ADR 0014; `canvas/schema.ts`. |
| **The blanket stop boundary** | Overrides everything above. `NOW.md`: *"Phase 5 ... is the LAST phase in the build-plan ledger — Phases 0–5 are all shipped. Stop here. Nothing further is authorized."* Even a small, clearly-legal fix (a Materials close button, finishing the Reel→Short rename) should be explicitly confirmed as the next authorized item, per the working rule to follow the written plan rather than silently adding features. | `NOW.md` stop boundary; `CLAUDE.md` working rules. |

---

## 4. Walkthrough Part D — what's still open, beyond the five closed findings

The five numbered findings in `reference/long-video-walkthrough-2026-08-16.md` are all
closed as of 2026-08-17. Part D and the findings' own text name several things that are
**not** closed and aren't captured by "five findings closed":

- **Untested, not necessarily broken — named as coverage gaps, not passes:** Lock
  draft, Compare-selected-versions' diff view, permanent erase from Trash, and a fully
  clean Arabic pass through Packaging and Hand off. The walkthrough states plainly:
  *"were not completed this session... an honest gap, not a 'passed.'"* Nothing found
  in this pass suggests these have been exercised since.
- **A residual left for the owner, not fixed:** Finding 3's own outcome note flags that
  at the 700px stacked layout, the whole Navigator dock only has a fixed 12rem to
  divide between the tree and whichever panel (Materials/Cuts) is open — "cramped, but
  navigation is never lost." The note explicitly calls this "a responsive-layout
  decision rather than a bug fix — left for the owner." Still unaddressed.
- **The Materials/Cuts panel's missing close/dismiss control** — observed in Finding 3's
  description of what happened, but the fix that shipped for Finding 3 addressed only
  the flex-sizing collapse-to-0px bug, not the missing dismiss affordance itself. Now
  cross-referenced as item 2b above, and reconfirmed still absent by direct code read
  in this pass (`NavigatorDock.tsx:164-166`).
- **Context menus and chrome depth** — Part C explicitly re-confirms the probe's finding
  "still holds," and Part D's own words are that this is "a defensible, deliberate
  non-choice for now... not a gap this walkthrough needed to re-litigate" — i.e., still
  fully open, not quietly resolved.
- **For contrast, one thing Part D raised that *is* now closed:** the Library naming
  collision (Finding 4 — several same-named "Long video" projects) was fixed on
  2026-08-17 by the ask-at-first-save behaviour. It's listed here only so it isn't
  mistaken for still-open alongside the items above.

None of these were flagged in the walkthrough as "should this feature exist at all" —
Part D's own overall verdict was that everything tested earns its place against the
Charter. The gaps above are about finish and reach, not about wrong design.
