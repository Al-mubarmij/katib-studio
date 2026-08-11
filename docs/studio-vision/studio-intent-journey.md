# Deewan Writing Studio — The Intended Journey (synthesis, not a status report)

**Purpose of this document.** This is not a description of what the prototype currently does. It is a
reconstruction of what the writing studio is *for* — synthesized from Deewan's own augmentation-era
design intent, the Studio prototype's governing brief, and the merge-planning work already done —
contrasted deliberately against what the prototype actually executes today. Every claim below is
labeled so INTENT and AS-BUILT never get silently blended.

## Source legend (read this first)

| Label | What it means | Primary sources |
|---|---|---|
| **INTENT** | Founding design philosophy — why the product exists, what job it does, what it must never become | `deewan-local/docs/phase-evidence/AUDIT-augmentation-2026-07-30.md`, `DESIGN-workbench-20260731.md`, `HANDOFF-NEXT.md`, `HANDOFF-WORKBENCH-ERA.md`, `reconstruction-plan/00-EXECUTIVE-BRIEF.md`, `02-PRODUCT-MODEL-AND-PRINCIPLES.md`; and, for the four-mode/tool vocabulary specifically, `deewan-writing-studio-ref/docs/igris-writing-studio-brief-v2.md` ("Brief v2" below) |
| **MERGE-PLAN** | The decision layer that already reconciled INTENT with the prototype's UI shape — the closest thing that exists today to "the plan," ratified by the owner | `deewan-local/docs/studio-merge/01-anchor-model-design.md`, `02-studio-build-spec.md`, scratchpad `03-entity-system-plan.md`, `04-studio-ui-spec.md`, `05-page-cull-audit.md`, and `deewan-local/docs/DEVIATIONS.md` D-024–D-030 |
| **AS-BUILT** | What the prototype's actual code does, confirmed by reading the components directly, not by reading its own docs | `deewan-writing-studio-ref/app/src/features/studio/*.tsx`, `studioSeedData.ts` |

Where AS-BUILT is quoted, it has been verified against the running component code, not against the
prototype's own README/gap-analysis docs (those describe a plan too, written *before* the build —
several of their claims about "existing assets to reuse" turned out not to be wired in).

---

## 1. The intended journey — research to finished script

The founding diagnosis (INTENT, `AUDIT-augmentation-2026-07-30.md`) is stated in one sentence and
everything below is downstream of it:

> "Deewan was designed as an **automation** — inferring, guessing, gatekeeping actions behind
> ceremony, acting on the owner's behalf — when the owner wants **augmentation**: a system that
> surfaces information, reduces toil, deeply understands and organizes what exists, and helps the
> owner think and write while the owner decides and acts."

Brief v2 — the document that actually coined the Write / Reference / Arrange / Audition vocabulary —
states the same thesis for the writing surface specifically: **"The author owns the manuscript. The
system expands perception and creative control."** And its constitution (§3) is the augmentation
contract in eight rules: the author writes the canonical script, the author controls context, AI
proposes and never decides/publishes/deletes, every suggestion is an object outside the manuscript
until accepted, exploration is cheap but commitment is explicit, source material is reference not a
compliance regime, voice outranks fluency, and nothing consequential happens off-screen.

So the "journey" below is not a pipeline the tool runs — it is what the writer is doing at each stage,
and the specific way each stage is meant to be **augmented**, not replaced.

### Stage 0 — Declare the episode
The writer says "this is what I'm working on now," explicitly (INTENT, `REDESIGN-declared-intake.md`
— this is the founding case-study for the whole philosophy: the owner rejected an inference-heavy bulk
import in favor of one deterministic declaration screen — *"declaration replaces inference"*). Nothing
downstream infers which episode is active; the writer states it. This single act scopes every panel
that follows.

### Stage 1 — Arrive with research, get oriented (Reference mode)
The writer has already gathered research outside the tool (Brief v2 §0: *"Research is prepared outside
Deewan... Deewan must not position itself as a research engine"*). What Deewan/Studio adds is not more
research — it's **situational memory the writer cannot hold in their own head**: has the show said this
before (corpus/concordance search), what did the audience ask or say about this topic last time
(audience memory), what research got gathered but never used on a related past episode, and — new,
MERGE-PLAN — does a person/place/org mentioned here contradict something the show said in an earlier
episode (entity dossier + contradiction strip). None of this generates script text. It surfaces what
already exists so the writer decides what to do with it. This is the literal meaning of "augment": the
system does retrieval and bookkeeping the writer can't do by hand across 40+ episodes; the writer does
the judgment.

### Stage 2 — Write (Write mode)
The manuscript is the canonical object; there is no hidden co-author. The writer types. Two forms of
augmentation are available **only on request**, never ambient: (a) an AI-drafted section, invoked and
clearly labeled as AI-origin, never silently proposed; (b) a per-selection assist — highlight a passage,
run register-shift / voice-consistency / sensitivity / cold-read against just that selection, get a
small dismissable card back. Quiet margin markers (a source is attached here, an audition exists for
this block, a note is pinned) are informational dots, not warnings or gates — the augmentation shows up
at the edge of vision, never blocks the cursor.

### Stage 3 — Arrange the spine (Arrange mode)
Once there's enough material, the writer reorders it. INTENT is explicit that **reordering must never
silently rewrite prose** (Brief v2 §2) and that this operation gets **no ceremony** — direct move,
non-blocking undo, no confirm modal (MERGE-PLAN, D-029/D-030's "no-ceremony stance," explicitly
naming the prototype's own "Impact Preview" confirm dialog as exactly the kind of gate the product
already rejected once, now reapplied to the single most reversible action in the tool). Vision
Layers — thesis, visual intent, humour, delivery — let the writer see one creative thread across the
whole spine without flattening the manuscript into a spreadsheet of scores. Anything not yet placed
lives in the Beat Inbox, not lost, not forced into position before it's ready.

### Stage 4 — Try alternatives (Audition mode)
For any passage, the writer can draft a competing version without touching the canonical text, see a
live word-level diff against what's currently there, and explicitly Apply or Dismiss. "Exploration is
cheap; commitment is explicit" (Brief v2 §3.5) is the whole mode in one sentence. Nothing here is
AI-only — human-authored alternatives are the first-class case (MERGE-PLAN D-029 #3: AI-origin
auditions are deliberately deferred until the human-authored shape has survived real use).

### Stage 5 — Nothing is silently lost (Cut Floor, cross-cutting)
Whatever gets cut from Arrange, whatever research went unused, whatever AI suggestion got dismissed —
all of it lands in the Cut Floor as **visible, revisitable creative memory**, not deletion (MERGE-PLAN
D-029 #5 explicitly overrides "just suppress it" in favor of "also surface it as cut material"). This
is augmentation applied to forgetting: the tool remembers what the writer chose not to use, so a good
idea from three weeks ago isn't gone for good.

### Stage 6 — Checkpoint deliberately (Versions)
Saving is an explicit act (Save / Ctrl-S), never autosave, because autosave would bury the writer's own
meaningful checkpoints ("what did I have before lunch") under machine-made noise (INTENT, D-025). Each
save can carry a note. Every version is really diffable and really restorable — this is one place
where INTENT is unambiguous and strict.

### Stage 7 — Package, separately (out of the writing surface)
Titles, thumbnail words, descriptions, reels, the production sheet, cost — none of this lives beside
the draft. MERGE-PLAN D-029 #1/#2/#4 moved audience stats, the AI cost meter, and all packaging/
production/audience passes out of the writing canvas entirely, leaving only four passes
(register-shift, voice-consistency, sensitivity, cold-read) inside the writing surface as the default
line. The writing surface's job is writing; Finish's job is finishing.

### Stage 8 — Post-air, the loop closes
The video airs, comments and reactions get harvested (manually triggered — MERGE-PLAN D-026, no
scheduler runs unprompted), and that audience memory feeds Stage 1 of the *next* episode. This is not a
one-shot pipeline; it's a weekly loop where each episode makes the next one's Reference stage richer.

**The connective tissue across all eight stages is the same rule stated eight different ways in the
source docs: the system's job is to make more of the show's own memory visible and reachable at the
moment the writer needs it, and to make trying things reversible — never to decide, generate, or commit
on the writer's behalf.**

---

## 2. Per-mode and per-tool: INTENDED capability vs. AS-BUILT

For each mode/tool: what it's *for* (INTENT + MERGE-PLAN), then what the prototype's actual code does
(AS-BUILT, verified by direct code read), then the specific gap.

### 2.1 Write mode

**INTENDED**
- The manuscript, full document, `dir="rtl"` textarea over the real save model (not per-block —
  MERGE-PLAN deliberately does NOT adopt the prototype's per-block data model for this phase, to avoid
  a hidden dependency on the not-yet-shipped anchor model).
- Select text → floating Assists toolbar (Register / Voice / Sensitivity / Cold read), runs against the
  selection only, returns a small dismissable card. No cost/model chrome anywhere in Write.
  *(this is the closest concrete match to "panels augment whatever is selected" — it is
  selection-scoped, not document- or episode-scoped, unlike almost everything else in Deewan's own
  augmentation-era docs, where reactivity tops out at the section or episode level — flagged explicitly
  as a genuine gap in Deewan's pre-Studio design; the Studio merge is what actually closes it)*.
- A version-note field on save; a real ⌘K palette; Focus mode.
- A non-blocking "review" chip when a section's anchor was re-attached via similarity match after a
  heavy edit (MERGE-PLAN D-030) — renders on **zero** sections until the anchor model ships;
  deliberately not faked from a weaker heuristic in the meantime.

**AS-BUILT**
- Renders all 10 hardcoded blocks in one scrollable column. Double-click opens a real inline textarea
  wired to `updateBlockText` — this part is genuinely live-editing.
- Selecting a block opens a popover with real actions (edit, create alternative → audition, insert
  block, delete) — all wired to real state mutators, not decorative.
- Split view's second column renders `blocks.slice(0, 4)` — **the first four blocks of the same current
  manuscript**, not a prior version, not a source, not any kind of comparison target, despite UI copy
  describing it as "keep an earlier version beside the current work."
- Margin dots (source/audition/note present) are real, data-driven, and quiet — this one matches intent
  closely.

**Gap → what should fill it:** the per-selection Assists toolbar (Register/Voice/Sensitivity/Cold-read)
does not exist at all in the prototype — there is no AI-assist path of any kind in Write mode as built
(the only way to get an "alternative" is the manual create-audition form). This is the single largest
missing piece of "augment whatever is selected" in the whole surface.

### 2.2 Reference mode

**INTENDED**
- Research beside the draft, editable canvas stays live (not read-only) while consulting it.
- Number-check: research-vs-draft numeric near-miss detector, dismissable, deterministic (not a truth
  verdict — a consistency check).
- Research-vs-script coverage: carried / research-only / script-only counts — what got used, what
  didn't.
- Concordance ("said-before") search, grouped by episode.
- Context Basket: pin sources to narrow what an invoked pass may see.
- Five on-demand passes: digest, research-gap-audit, jokes-match, jokes-mining, episode-brief.
- Entity contradiction strip (MERGE-PLAN, entity-system-plan): surfaces when a person/place/org
  mentioned here conflicts with what an earlier episode said, opening a card with the specifics.
- Explicit boundary: this is **reference and citation**, not verification. Brief v2 §9 explicitly
  prohibits describing the product as "a fact-checking system," "a claim-scoring system," or "a
  research agent or research source of truth." Number-check and coverage are safe under this rule
  because they don't grade truth — they flag mechanical mismatches and surface what's unused, leaving
  judgment to the writer.

**AS-BUILT**
- Lists exactly 3 hardcoded sources with pin/unpin (real) and "used in" chips that jump to a block
  (real).
- **No search box, no filter, no query input anywhere in this component.** The entire "library" a
  writer can ever see is the fixed 3-item seed array.
- No number-check, no coverage, no concordance, no entity linking, no passes of any kind.
- Left panel is the same generic `StudioLibraryPanel` used in every other mode — not a
  Reference-specific browser.

**Gap → what should fill it:** this is the mode the owner's "useless panels" complaint is most exactly
about. Every one of the six INTENDED capabilities above (search, number-check, coverage, concordance,
passes, contradiction strip) is entirely absent from the as-built panel — it isn't a thin version of
Reference mode, it's a source list with a pin button.

### 2.3 Arrange mode

**INTENDED**
- Reorder the spine directly, undo two ways (client-side pre-commit, version history post-commit), **no
  confirm modal, no ceremony**.
- Vision Layers toggle bar over section/beat cards, bound to an owner-defined tag vocabulary —
  explicitly guarded against importing an ordinal "energy: high/med/low" score or a
  hook/setup/climax/payoff enum. Tags never scores.
- A reorder is just a normal artifact save (reassembled `body_ar`), same wire contract as Write.

**AS-BUILT**
- Reordering is up/down arrow buttons that open a real confirm modal ("Impact Preview") before
  committing — the exact ceremony MERGE-PLAN explicitly rejects, applied to the most reversible
  operation in the product. The modal's body text is static/generic, not computed from what will
  actually shift.
- Creative-layer toggle bar is real for thesis/visual/humour (renders a chip), but **delivery has no
  chip-rendering branch at all** — a dead toggle.
- No freeform story canvas (mentioned in the brief as a "supports spatial thinking" capability) —
  linear list only.
- Beat Inbox is duplicated: once inside the center Arrange panel, again in the left Library panel.

**Gap → what should fill it:** remove the confirm-modal ceremony (INTENDED explicitly forbids it here);
fix the dead `delivery` layer; and the "Impact Preview" idea, if the owner still wants a
what-will-change indicator, should compute a real affected-blocks list rather than static copy.

### 2.4 Audition mode

**INTENDED**
- Draft an alternative for any passage, see a real word-level diff against canonical text, Apply or
  Dismiss explicitly. Dismissed items also become Cut Floor entries.
- Human-authored alternatives are the primary case this phase; AI-origin auditions come later,
  deliberately.
- Backed by a real table keyed on the anchor model (`target` = `anchor_ref`), not by
  `wb_pass_results` (which has no alternatives history).

**AS-BUILT**
- This is the most faithfully built mode. Real word-diff (`diffLine`) computed live, not canned. Manual
  create-audition form is real and functional. Apply genuinely archives the outgoing text to Cut Floor
  before overwriting — matches "nothing consequential happens off-screen" correctly.
- No AI generation path exists anywhere (the one seeded "assistive_instrument"-origin audition is a
  static string, not a live generator) — consistent with INTENT's "human-authored first" sequencing,
  though that's coincidence, not evidence the prototype was built to that rule.

**Gap → what should fill it:** relatively small — mainly the anchor-model backing (`target` needs a
durable id surviving unrelated edits, not yet built anywhere) and, later, an AI-origin path once the
human-authored shape has proven itself, per the owner's own sequencing decision.

### 2.5 Cut Floor

**INTENDED**
- Archive of what's removed — creative memory, not deletion. Fed from three sources: Arrange deletions,
  the research-vs-script coverage's unused bucket, and dismissed AI suggestions (all three, not just
  one).
- `available` / `resurfaced` / `discarded` / `quarantined` states; quarantined items stay **visible** as
  anti-examples, never hidden.

**AS-BUILT**
- Real and functional as far as it goes: populated automatically when an audition is applied (archives
  the overwritten text) or dismissed. Displayed as a flat list in Audition mode's bottom section.
- No search/filter over the Cut Floor. Only fed by the Audition flow — not by Arrange deletions or by
  unused research, because neither of those source flows has real data behind them yet (§2.3, §2.2).

**Gap → what should fill it:** the mechanism is sound; it's simply only receiving one of its three
intended feeds. Wiring Arrange deletions and the coverage "research-only" bucket into it (once those
exist) completes it — this is a genuinely low-risk gap, not a redesign.

### 2.6 Beat Inbox

**INTENDED**
- Not a new data store — a read-model union of three existing feeds: extracted "unkept promises" from
  scripts, the parking-lot library-item kind, and unused-research coverage. "Place in Spine" is just a
  normal save through Write or Arrange, not a bespoke endpoint.
- Telegram quick-capture into it is explicitly **cut entirely** (owner ruling, D-029 #10) — this is
  meant to stay a professional desktop/web surface, not grow an ad hoc capture channel.

**AS-BUILT**
- Real move-between-spine-and-inbox mechanics (`moveBeatToInbox`/`placeBeatFromInbox`), genuinely
  functional. Present in two places (duplicated between the Arrange panel and the Library panel).
- Not backed by any of the three intended feeds — it's a plain array in seed data, not a union read of
  promise-tracker output, parking-lot items, or unused research.

**Gap → what should fill it:** the placement mechanics are already correct and reusable; what's missing
is the data union behind it. No Telegram capture should be added — that's a settled owner decision, not
an open gap.

### 2.7 Context Basket

**INTENDED**
- Pin research documents to narrow what an invoked pass may see — UX narrowing only, ephemeral
  per-episode client-side state (not a new server table), default state is "everything visible" (the
  empty state must say so explicitly — a load-bearing sentence, since an unlabeled empty basket must
  never be mistaken for "nothing available").
- One summary location, not duplicated.

**AS-BUILT**
- Pin/unpin toggle is real. But the basket is rendered redundantly in three places (Inspector panel —
  count + static description only, no item list; Reference mode's own right column — full list; and
  implicitly via highlighting in the Library panel's source list) with no single source of truth for
  the user to look at.
- No "scope" or "author instructions" fields, despite being called for in the governing spec.

**Gap → what should fill it:** consolidate to one basket surface; add the empty-state sentence that
tells the writer nothing is restricted by default; this is a UI-cleanup-sized gap, not a rebuild.

### 2.8 Focus

**INTENDED**
- Pure chrome: collapse both side panels, shrink the header to a minimal strip, canvas takes full
  width. Nothing about writing mechanics changes. "The cheapest win in the whole graft."

**AS-BUILT**
- Fully real and correctly scoped — genuinely collapses both panels regardless of mode. This is the one
  tool where AS-BUILT matches INTENT with no material gap. Its documented keyboard shortcut
  (⌘Shift+F) is reachable via header button and command palette, but the direct global keydown binding
  for that specific combo was not found in the code read.

**Gap → what should fill it:** essentially none functionally; only the direct keyboard shortcut binding
is unconfirmed.

### 2.9 Split View

**INTENDED**
- Compare the current draft against a reference document or a past version, non-mutating (never
  writes) — binds to the real version reader and to Auditions.

**AS-BUILT**
- The toggle and two-column layout mechanics are real and reflow correctly. The *content* placed in the
  second column is the fake part: it's `blocks.slice(0, 4)` of the same live manuscript, not a version,
  not a source, not an audition target.

**Gap → what should fill it:** keep the container and toggle as-is; replace the second-pane content
source with a real target (a past version via the Reader, a pinned source, or an audition). This is a
data-wiring fix, not a UI rebuild — the execution shell is sound.

### 2.10 Versions

**INTENDED**
- Explicit save with an optional note; every version really diffable and really restorable via the
  existing Reader (`/library/doc/{id}?v=`), not reimplemented inside Studio. Studio's Versions panel
  should be a compact list that *links to* the real Reader for the actual snapshot/diff/restore.

**AS-BUILT**
- This is the single most misleading part of the prototype. `saveVersionSnapshot` records only a block
  **count**, not actual content. `restoreVersion(n)` is literally `setCurrentVersion(n)` — it changes
  the displayed version-number badge and nothing else. **Clicking a past version does not restore the
  manuscript to that version's content**, even though the row is styled exactly like a working restore
  action.
- Deewan's own Reader, separately, already does real version diff/restore correctly — this capability
  already exists in the real app; the prototype just doesn't call it.

**Gap → what should fill it:** do not build restore inside Studio at all — link the Versions panel to
the Reader that already works. This is explicitly called out as the "don't repeat the clone's mistake"
example in the merge planning, and code inspection confirms the mistake is real, not hypothetical.

### 2.11 Command Palette (cross-cutting, came up in every mode)

**INTENDED**
- Real ⌘K modal: Jump to / Search / Do (18 decision verbs) / Run a pass. Must **actually fire** from a
  real keydown listener, including 5 exempted shortcuts that work even inside the draft textarea — this
  is stated as a specific requirement precisely because the prototype does not do this.

**AS-BUILT**
- ⌘K opens the modal and Escape closes it — real. Mode-switch and save-snapshot actions inside the
  palette work — real. But the palette's search input captures `query` in state and **never uses it to
  filter the command list below** — it looks like a search box and behaves like a static button list.
  The individually-displayed keyboard hints (⌘1–⌘4, ⌘S, ⌘Shift+F) are shown as `<kbd>` badges but are
  not bound to actual global keydown listeners outside the palette itself.

**Gap → what should fill it:** wire the existing `query` state into an actual filter (small fix); bind
the individually-hinted shortcuts globally, matching what the merge spec already calls for.

---

## 3. "Different execution, same capability" — same target, different roads

Four places where Deewan's own augmentation-era design and the Studio prototype aim at the identical
capability but take a different road — with a recommendation on which to keep.

1. **Version restore.** Both systems want "see and return to a past version." Deewan's real Reader does
   this correctly today (real diff, real content restore). The prototype's Versions panel *looks*
   identical but only moves a badge. **Recommendation: Deewan's existing execution wins outright — link
   to it, don't rebuild it.**

2. **Keyboard-driven command access.** Both want a fast, keyboard-first way to jump/search/act without
   leaving the manuscript. The prototype's palette *looks* fully keyboard-driven (kbd badges
   everywhere) but only two bindings (⌘K, Escape) actually work, and its own search box is decorative.
   **Recommendation: keep the prototype's modal/UX pattern (it's good), but the actual binding and
   filtering logic needs to be built for real — this was already the explicit build requirement before
   this audit, and code inspection confirms why it matters.**

3. **Non-destructive structural changes.** Both want "reordering never silently rewrites prose, and the
   writer can see what's affected." Deewan's ruling is direct-move + non-blocking undo, no gate. The
   prototype re-imposes a confirm-modal ceremony — the exact multi-user-era pattern Deewan already
   rejected once (two-key/cooldown ceremony, unusable with one owner) — now reapplied to the single most
   reversible action in the tool. **Recommendation: Deewan's no-ceremony execution wins; if the writer
   wants a "what will this touch" indicator, make it a real computed, non-blocking annotation, not a
   blocking dialog.**

4. **Comparing text side-by-side.** Both want "let the writer put two things next to each other without
   mutating either." The prototype's Split View toggle/layout mechanics are genuinely good, reusable
   execution — but currently point at nothing meaningful (same manuscript twice). Deewan's plan already
   has real comparison targets (past versions, pinned sources, audition alternatives) that simply
   haven't been plugged into this container yet. **Recommendation: keep the prototype's container/toggle
   execution, replace what it points at.**

A structural instance worth naming even though it isn't mode/tool-scoped: **Workbench vs. Studio
themselves.** Deewan already has a fully-built writing surface (the Episode Workbench — accordion MAP +
draft pane) with more of its AI-pass wiring actually connected to real data than Studio currently has.
Studio is the newer, more structured shell (four modes, dockable panels, command palette) but is
presently thinner. The page-cull audit flags this explicitly as the single highest-impact open
structural question (see §4 below) — not a clone-vs-Deewan question, but an old-Deewan-vs-new-Deewan
one, and it's the frame the whole rest of this document sits inside.

---

## 4. Open questions the owner needs to answer to finalize the intended journey

Ordered roughly by how much downstream work depends on the answer.

1. **What does "claims/coverage/number-check" mean, precisely?** Brief v2 — the Studio's own governing
   document — explicitly prohibits describing or building the product as "a fact-checking system," "a
   claim-scoring system," or "a research agent or research source of truth" (§9). Deewan's own
   augmentation-era design has number-check and research-vs-script coverage, but both are framed as
   *deterministic, non-judgmental* checks (numeric near-misses, used-vs-unused counts) — never a truth
   verdict. Before this gets built, the owner should confirm: is the intent strictly "surface mechanical
   mismatches and unused material, human judges everything" (compatible with both source docs), or does
   the owner now actually want something closer to claim verification (which would mean formally
   revising Brief v2's prohibition, not just filling a gap)?

2. **Workbench or Studio — one surface or two, going forward?** Two entire, fully-built writing screens
   exist for the same job today, not cross-linked in navigation. A prior ruling kept both; the page-cull
   audit's own recommendation leans toward Studio as the eventual single surface but explicitly frames
   this as worth re-litigating now that the owner is the one feeling the "too many hop-through screens"
   problem directly. This is the highest-leverage open question in the whole plan — most of §2 above is
   moot if Workbench stays canonical instead.

3. **Does the draft canvas stay live/editable while Reference mode is open, or does opening Reference
   make it read-only-while-consulting?** The build spec assumes editable (same canvas instance, not
   remounted) but flags this explicitly as a real architecture-level call, not a settled default.

4. **Is the per-span Assists toolbar (Register/Voice/Sensitivity/Cold-read) in the next build phase, or
   deferred?** This is the mechanism that makes Write mode actually "augment whatever is selected" —
   without it, Write mode has no AI-assist path at all (§2.1). The build spec itself hedges on timing.

5. **Should the deterministic entity-mention scan (NLP-09) run automatically on every save, or stay
   strictly button-triggered?** It's cheap enough that the spec flags this as worth reconsidering even
   though "nothing runs unprompted" is otherwise a hard rule — worth an explicit exception ruling rather
   than defaulting silently either way.

6. **Timeline explorer — still wanted?** Reserved by owner ruling (D-029 #7) alongside Entities, but
   unlike Entities, no build plan exists for it yet. Worth confirming it's still a live ambition before
   more Entity-system work locks in schema decisions that a timeline feature might also want to share.

7. **Telegram's remaining touchpoints.** Quick-capture into the Beat Inbox is cut entirely (settled,
   D-029 #10) — but whether Telegram keeps its other roles (notifications, quick-approve, file-drop
   fallback) is explicitly still parked, not decided either way.

8. **Old Workbench route: stay live during the Studio build-out, or redirect once Write ships?** A
   narrower, more immediate version of question 2 — needs an answer before Phase 2 (Write) ships,
   regardless of how question 2 eventually resolves.

---

## Appendix: mapping note on where the Write/Reference/Arrange/Audition vocabulary comes from

Deewan's own augmentation-era documents (`AUDIT-augmentation-2026-07-30.md`,
`DESIGN-workbench-20260731.md`, etc.) do **not** use these four mode names — they describe a single
persistent two-column Workbench (MAP panels + draft pane), not a mode-switcher. The four-mode
vocabulary, along with Cut Floor / Beat Inbox / Context Basket / Focus / Split View / Versions as named
concepts, originates in `igris-writing-studio-brief-v2.md` — the brief written specifically to correct
an earlier, more "operational" prototype attempt, and adopted into Deewan by the studio-merge planning.
This matters for the owner to know because it means the mode/tool *names and shapes* are themselves
already a synthesis step someone did deliberately (bringing in a Final-Cut-Pro/Scrivener-style creative
app model) — not a feature of Deewan's original augmentation redesign, and not an invention of the
prototype's build process either. Treat Brief v2 as a third INTENT source alongside Deewan's own
augmentation docs, not as prototype documentation.
