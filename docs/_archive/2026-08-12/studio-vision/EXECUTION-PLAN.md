# EXECUTION PLAN — the reconciled creative writing studio

*One integrated, UI-first build plan. The strategy is settled; this is the buildable plan for how every agreed piece fits into one coherent product, and the phased front-end-first sequence that **evolves the existing `app/src/features/tableread/` module** rather than starting over.*

**Authority for scope:** `market-research/SYNTHESIS-the-reconciled-studio.md` (identity, 4 corrections, layered architecture, Creator-Cluster wedge, first slice, cuts). Format tiers from `SYNTHESIS-positioning-and-formats.md`. UI treatments drawn from `feature-audit/FEATURE-FUNCTIONALITY-AND-UI.md`. Craft-drawer contents from `RESEARCH-craft-methods.md` + `RESEARCH-ideation-and-memory.md`. Cold-Read laws from `studio-synthesis-system.md`. Owner rules from `CLAUDE.md` / `docs/DEVIATIONS.md` (D-028/029/030/031). Bidi from `drive-scriptstudio-findings.md`.

**Non-negotiables (held throughout):** front-end-first, mock data, zero backend/AI · studio feel (Final Cut / Premiere / Photoshop / Scrivener conventions) · English-first UI (D-028), EN+AR *content* with a real bidi editor · craft drawer is Layer 3, pull-only, post-hoc, never leads · no stats/analytics/audience dashboard · method frameworks use generic attributed names (never trademarked) · the wedge is the **Creator Cluster** (long video · short-form video · newsletter · social · article).

---

## 0. Two strategy ambiguities, resolved for the build

Before the plan, the two places the settled strategy is genuinely ambiguous *for a builder*, and how this plan resolves each — so no downstream agent has to re-litigate them.

1. **Which scope is Phase 1 — the generic Creator Cluster, or the owner's specific explainer show?** `SYNTHESIS-the-reconciled-studio.md` (the authority) points at the **generic multi-format Creator Cluster**. `FEATURE-FUNCTIONALITY-AND-UI.md` points at the owner's **Sudanese-Arabic factual explainer show** (Episode template, Claims ledger, receipt chains, Entity Canon, contradiction strip, audience passes). These are two different "next steps."
   **Resolution:** Follow the authority. **Phase 1 is the generic Creator-Cluster studio.** The show-specific corpus apparatus becomes a **later-phase "Corpus / Explainer pack"** — a *Format family* + a *Reference/Claims layer* that plugs into the same shell (§4, Phase 3). Rationale: it is the owner's dogfood niche, not the wedge; the wedge is where demand, underserved-ness, and cross-format repurposing all peak (`SYNTHESIS-positioning §4`). The feature-audit's *general* UI treatments are still harvested now (corpus-beside-draft split → the Material Shelf's "linked source" affordance; the drawn source→span connector; number-check pass; the `dir`-per-block bidi engine; stale-output badges); its *verification/canon* machinery waits. This keeps D-029 #6/#7 (Entity Canon + Timeline "RESERVED") alive as scheduled builds without letting them dominate the first slice.

2. **Mode names — "Write / Shape / Read" (synthesis §1) vs "Write / Shape / Preview" (this brief).** **Resolution:** **Write / Shape / Preview**, with "the Cold Read" retained as the *concept* Preview embodies. "Read" is prose-centric; "Preview" is the studio-standard verb for *see it as the world will meet it*, and it must be **format-native** — a feed-scroll for social, a teleprompter for video, a paginated column for article/newsletter, a card-stack for a thread. Preview subsumes the existing `Play` mode's TTS / stranger-voice / record-a-read as the *spoken-format* variant of the same posture. (Full justification in §1.2.)

A third, smaller call: **continuity/entity systems.** `SYNTHESIS-positioning §5` says "light optional helper, or defer." This plan **defers** — Phase 1 ships no Entity Canon; the existing fiction `Story Bible` degrades to an optional light **Cast/Glossary** that only appears for Formats that ask for it (fiction/screen, Tier B). The full canon + contradiction system lands with the Corpus pack (Phase 3).

---

## 1. Product architecture & information architecture

### 1.0 The shell (one document window, unchanged in bones)

The existing shell (`TableReadApp.tsx`) is already the right skeleton and is **kept**: a Mac-class document window — `Toolbar` (top) · `Binder` (left) · mode workspace (center) · `Inspector` (right, in Shape) · bottom shelf (Timeline, in Shape) · overlays (Focus Draft, Command Palette, and the sheet formerly called Compile). It renders at `/tableread`, outside the Deewan app shell, forced `dir="ltr"` for the English chrome (D-028). This plan **reshapes what the panels contain per Format** and **adds two things** — a first-class Format object and a Ship/Repurpose surface — without inventing a new paradigm (owner rule; `drive-findings §3` studio-feel checklist).

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Toolbar: [binder] Piece · FORMAT ▾ · Spark │ Write | Shape | Preview │ ticker* │
│                                             │  ▷ Preview   ⤳ Ship   ⌘K  drawer │
├───────────┬──────────────────────────────────────────────────┬───────────────┤
│ BINDER    │                                                  │ INSPECTOR      │
│ Spark     │                    WORKSPACE                      │ (Shape only)   │
│ Piece ▾   │   Write:  editor (Text/Cards/Outline)             │  reshapes per  │
│  §sections│   Shape:  editor + passes + timeline shelf        │  selection &   │
│ Material  │   Preview: format-native Cold Read (no tools)     │  Format        │
│ Cuts      │                                                  │                │
│ Versions  ├──────────────────────────────────────────────────┤  CRAFT DRAWER  │
│ Derived   │  TIMELINE SHELF (Shape) — lanes reshape per Format │  overlay,      │
│           │  sections · threads · promises · curves           │  Write+Shape,  │
└───────────┴──────────────────────────────────────────────────┴───────────────┘
   *ticker unit is Format-driven: words·min (video) / chars (social) / issues (nl)
```

### 1.1 Format is the first-class object that reshapes every panel

`Format` is the spine (Layer 0). Selecting/knowing a Piece's Format reshapes, deterministically:

| Panel / surface | How Format reshapes it |
|---|---|
| **Toolbar ticker** | The *length unit*: long-video = `words · run-min` at speaking tempo; short-video = `words · sec` + a hard cap; social thread = `chars/post · post-count`; newsletter/article = `words · read-min`. (evolves `RuntimeTicker` + `runtime.ts`) |
| **Binder** | Group labels + which groups show: video shows `Script · Material · Cuts · Versions · Derived`; a thread shows `Posts · Material · Versions`; a newsletter shows `Issue · Sections · Material · Versions · Derived`. (evolves `Binder.tsx` groups) |
| **Editor surface** | Prose column (article/newsletter/long-video narration) vs. **teleprompter-blocked** script (video) vs. **post-composer** cards with per-post char meters (thread) vs. Fountain (screenplay, Tier B). |
| **Structure template** | The empty section/beat scaffold: long-video = Hook / Context / Payoff-beats / CTA; thread = Hook-post / Body / Button post; newsletter = Subject / Dek / Sections / PS. |
| **Shape instruments** | Which passes appear (hook-strength everywhere; thread-splitter for social; read-time vs run-time curve); which timeline lanes make sense. |
| **Preview lens set** | feed-scroll · teleprompter/autocue · paginated · thread-cards · Skim (universal). Default lens is Format's native one. |
| **Ship targets + Repurpose targets** | Export shapes (autocue+captions for video; .md/email-HTML for newsletter; numbered thread text for social) **and** the offered repurpose derivations (§1.4). |
| **Craft-drawer method set** | Format-aware filtering of the ~15 methods (thread → joke-anatomy/rule-of-three/hook; long-video → beat sheets/story circle; article → nut-graf/braided-essay). |

Format is *data*, not code branches scattered across components — one `Format` record drives everything above, so adding a Format is adding a record, not editing ten files (mirrors `06-workspace-customization.png`'s "defaults are strong, not mandatory").

### 1.2 The three postures (Write / Shape / Preview) + two non-mode surfaces

**Modes change tool availability, not the document** (Cold-Read Law: critique never ambushes). Same Piece, three postures. Justified from UX + objective, no arbitrary choices:

- **WRITE — make text.** *Kept from the existing `WriteMode`.* No meters, no passes, no inspector; the only readout is the Format-aware ticker. Text / Cards / Outline views (Scrivener-familiar). Focus Draft (⇧⌘F) stamps `rough`. **Why a distinct mode:** defer-judgment is the foundational generative rule (Osborn; `RESEARCH-ideation §Part 1`); the medium's default pull toward the template flattens voice (`reconciled §2`), so drafting must have zero evaluation surfaces. This is the one place the Craft Drawer may offer *generative* nudges (warm-ups, oblique cards) — pull-only.
- **SHAPE — shape text.** *Rename of `EditMode`.* The full workbench: Inspector (right), Passes panel, Timeline shelf (bottom), Rhythm strip, Takes, Cuts, Versions. **Why "Shape" not "Edit":** "Edit" is generic and collides with the menu verb; "Shape" names the actual posture (structure, rhythm, promises, takes) and reads as a distinct act from Write. It is where Format matters most — a thread's shape (hook-post → body → button) is not a video's shape (hook → context → payoff → CTA). Every instrument here runs **on demand only** (Law 3). Craft Drawer here offers *diagnostic* lenses over the existing draft (beat-sheet overlay, Chekhov/promise tracker, psychic-distance) — post-hoc, never blank-canvas.
- **PREVIEW — witness text (the format-native Cold Read).** *Rename + generalization of `PlayMode`.* The Piece is taken away and given back as its audience meets it. **No editing, no drawer, no tools** — witnessing only (Law 3). Lens set is Format-native (feed-scroll / teleprompter / paginated / thread-cards / Skim). Spoken formats (video) keep Play's TTS, stranger-voice, and **record-a-read**; text formats add scroll-pace and the Skim lens. Grease-pencil flags drop into Annotations for Shape. **Why "Preview":** the Cold Read's whole point is *the piece as the world will actually meet it* — which is format-specific; "Preview" is the desktop-standard name for that and unifies Read/Play/Cold-Read into one posture.

**SHIP / REPURPOSE — an action-surface, not a mode.** *Generalizes the existing `CompileSheet`.* A sheet (⌘E) with two tabs: **Export** (Format-native presets + Preflight + the honest rough-text warning, all already stubbed) and **Repurpose** (source Piece → format-correct derivative Pieces; §1.4). **Why a surface, not a fourth mode:** shipping is a *punctuated action*, not a sustained posture; a fourth mode would dilute the three-posture clarity the whole architecture rests on. It matches the existing Compile-as-sheet and Scrivener's Compile.

**CRAFT DRAWER — an overlay, not a mode.** A right-side (or ⌘J) slide-over available **only in Write and Shape**, never Preview. Three tabs: **Method** · **Ideate** · **Memory** (Layer 3, §4 Phase 2). Pull-only, dismissible, seeded from the Piece's own material; it starts closed and never opens itself (`reconciled §2` "craft on tap"; `RESEARCH-ideation` invitational mechanics).

### 1.3 Every panel defined

- **Binder (left).** Spark (pinned, immutable) · the Piece tree (Format-labelled) · Material shelf · Cuts · Versions · Derived (Pieces repurposed from/to this one). Selection drives the workspace; disclosure + drag-reorder are direct manipulation (D-031 — no Accept/Reject on a reversible move). Evolves `Binder.tsx`.
- **Editor (center, Write/Shape).** Format-specific surface (§1.1). The **bidi content engine** lives here from Phase 1: each block its own `dir` (`auto`/`rtl`/`ltr`) + `unicode-bidi: isolate`, embedded opposite-direction runs in `<bdi>`, logical-order storage, code-point/grapheme-aware selection (`drive-findings §1`). Uses CSS logical properties throughout (already the codebase norm — `ps-`/`pe-`/`ms-`/`text-align:start`).
- **Inspector (right, Shape).** Context panel reshaping per selection *and* Format: a video beat shows Purpose / duration / promises touching it; a thread post shows char-count / hook-strength / callbacks; a prose scene shows POV / texture / takes. Evolves the current `Inspector`.
- **Timeline shelf (bottom, Shape, ⌘T).** Premiere-style strip. Lanes: **Sections** (with runtime/gap readouts) · **Threads** (saved filters as lanes; solo → filtered read) · **Promises** (setup→payoff arcs, leak ticks) · **Curves** (author Intent vs. labelled proxy). Lanes reshape per Format (a thread has no "curves" lane; a newsletter's "sections" are issue blocks). Evolves the EditMode preview strip.
- **Preview surface (center, Preview).** Full-bleed, chrome-minimal; a pre-roll chooser (lens · tempo · voice) then the read. Evolves `PlayMode`.
- **Ship surface (sheet).** Export + Repurpose tabs (§1.2/1.4).
- **Craft Drawer (overlay).** Method / Ideate / Memory (§4 Phase 2).

### 1.4 Repurposing — the differentiator (Layer 2)

The moat nobody has (`SYNTHESIS-positioning §2`): **one source → many format-correct outputs, structure & voice preserved.** Modeled as a **Derivation**: a typed link `source Piece → derived Piece` created from the Ship→Repurpose tab. In the UI: pick a target Format card ("→ 3 Shorts", "→ Newsletter issue", "→ Thread"), the studio proposes a derived Piece pre-populated by **structure mapping** (long-video Hook → Short's cold-open; payoff beats → thread posts; narration → newsletter prose) — as a **proposal you inspect before it becomes a real Piece** (D-031: consequential, so preview+accept is warranted, unlike a reversible drag). The derived Piece opens in its own Format with the source visible in a split, and a **provenance chip** links back; edits to the source mark the derivative **stale** (the `drive-findings §4` stale-output rule). Phase 1 ships **one genuinely good repurpose** end-to-end (long-video → Short) to prove the mechanic; more targets are data (§4).

### 1.5 The integration — one Piece's whole flow

Traced concretely over the Phase-1 mock (§3), to show the panels are one system:

1. **Material.** In the **Material Shelf**, "Weekend Deep Dive" (long-video, EN with AR pull-quotes) holds a pasted transcript scrap, two linked source URLs, and an overheard line captured via Quick Capture. *(shelf = generalized Inbox/Notes)*
2. **Draft.** **Write** mode, Text view, drafts the narration from the shelf; the ticker reads `words · run-min` at 150 wpm speaking tempo (Format-driven). Focus Draft for the messy middle; the hook is stamped `rough`. The **Craft Drawer → Ideate** offers an object-writing warm-up (pull-only) when reached for.
3. **Shape.** **Shape** mode. The Timeline shelf shows Hook/Context/Payoff sections; a **Promise** ("teased stat paid at 6:10") sits taut on the promises lane; the hook line carries a **Take** stack (four openers). Runs the **Hook-strength** and **Filler** passes on demand. The **Craft Drawer → Method** overlays a generic **15-beat sheet (after Snyder)** and a **Story Circle** as *diagnostic lenses over the existing draft*; **Memory** quietly surfaces an unused analogy tagged `water` relevant to the debt passage — dragged in or ignored.
4. **Preview.** **Preview** mode, **teleprompter** lens at speaking tempo, stranger-voice on; **record-a-read** captures a stumble bump on one clause → a grease-pencil flag lands in Annotations.
5. **Ship / Repurpose.** **Ship** sheet → **Export** produces autocue + captions (stub). → **Repurpose** proposes **a 45-sec Short** ("The one stat that…") and **a newsletter issue**; accepting mints two **derived Pieces** (already in the mock, §3), each with a provenance chip; editing the source later flags them stale.

The Craft Drawer is reachable in steps 2–3 (Write, Shape) and nowhere in 4 (Preview) — exactly the pull-only, never-in-the-witnessing-room boundary.

---

## 2. Screen & state inventory (Scrivener-familiar)

Panels (Inspector tabs, Timeline shelf, Rhythm strip, Annotations, Craft Drawer) are noted as panels, not screens. New/changed vs. milestone-1 marked **[NEW]** / **[EVOLVE]**.

| # | Screen / surface | Key states |
|---|---|---|
| 1 | **Launcher** [NEW, Phase 1.5] | recent Pieces · new-from-Format (Creator Cluster tiles + Novel/Screenplay/Short secondary) · import · restore |
| 2 | **Main — Write** [EVOLVE] | Text · Cards · Outline · Focus Draft · first-run ("Start with the Spark") · constraint-active · **Format-specific editor** (prose / teleprompter / post-composer) · **drawer open (Ideate)** |
| 3 | **Main — Shape** [EVOLVE from EditMode] | default (shelf collapsed) · timeline expanded · **pass running** (highlight layer + worklist) · take-stack open · promise create (select→plant→pay) · compare/onion-skin · **drawer open (Method/Memory)** · **contradiction/lint strip absent unless a pass is run** |
| 4 | **Main — Preview** [EVOLVE from PlayMode] | pre-roll (lens+tempo+voice) · playing · paused-with-note · **feed-scroll** · **teleprompter/autocue** · **paginated** · **thread-cards** · Skim · recording · end-of-read report |
| 5 | **Ship sheet** [EVOLVE from CompileSheet] | **Export** tab (preset picker · preflight · rough-warning · stale badges) · **Repurpose** tab (target-Format cards · structure-map proposal · accept→derived Piece · provenance) |
| 6 | **Material Shelf** [EVOLVE from Inbox/Notes] | list · board · capture detail (source metadata) · **linked-source** item (URL/quote) · triage (file to section / shelve) · empty |
| 7 | **Quick Capture** (global mini-window) [EVOLVE] | text · paste/image · audio memo · saved-toast |
| 8 | **Versions** [EVOLVE, Phase 2] | history graph · two-version compare · Lock Draft sheet (name + report card) · branch · abandoned-branch scar |
| 9 | **Craft Drawer** [NEW, Phase 2] | **Method** (structure gallery · beat-sheet overlay · scene card · Chekhov/promise tracker · form scaffolds) · **Ideate** (draw-a-card · SCAMPER deck · combinator grid · object-writing timer) · **Memory** (atomic-card list · spark file · ambient resurfacing rail · board view) · empty/first-run |
| 10 | **Cast / Glossary** [EVOLVE from Story Bible, optional per Format] | entity list · entity page (fields + mention index) · new-from-selection — *only for fiction/screen Formats* |
| 11 | **Command palette** (⌘K) [EVOLVE] | search + commands (Pieces, sections, pass invocations, mode switches, drawer methods) |
| 12 | **Settings** [NEW, later] | tempo & calibration · appearance/lenses · **Language profile** (bidi: preserve-as-entered default; numerals; per-run policy) · shortcuts · backups |

Keyboard spine (kept + extended): `⌘1/2/3` Write/Shape/Preview · `Space` play (Preview) · `⌘T` timeline · `⌘K` palette · `⌘E` Ship · `⌘J` Craft Drawer · `⌘⌥T` new Take · `⌘⌫` cut-to-tray · `⇧⌘F` Focus Draft · global capture hotkey.

---

## 3. Mock data model

### 3.1 Objects (evolving `tableread/model/types.ts`)

The existing model is close; the changes are **renames + three new objects + Format-as-data**. Keep the op-log/anchor discipline in the field shapes even though Phase-1 state is in-memory.

| Object | Status | Definition (Phase-1 fields that matter) |
|---|---|---|
| **Piece** | [EVOLVE `Project`→`Piece`] | `id, title, formatId, spark, lengthTarget, tempo, binder, blocks, sections, takes, cuts, promises, threads, materials, versions, derivations`. (Rename is mechanical; every consumer reads `useTableRead().piece`.) |
| **Format** | **[NEW — the spine]** | `id, family ('long-video'|'short-video'|'newsletter'|'social'|'article'|'novel'|'screenplay'|'short'), label, lengthUnit ('run-min'|'sec'|'read-min'|'chars'|'posts'), tempoWpm, editorSurface ('prose'|'teleprompter'|'post-composer'|'fountain'), structureTemplate (named section slots), timelineLanes[], previewLenses[], shipPresets[], repurposeTargets[] (formatIds), methodTags[]`. Pure data; drives §1.1. |
| **Material** | [EVOLVE `Note`→`Material`] | `id, kind ('scrap'|'link'|'quote'|'image'|'audio'|'comment'), title, body, sourceUrl?, capturedAt, inbox, tags`. The **Material Shelf**; no verification, no canon (`SYNTHESIS-positioning §5`). A captured comment enters only as raw fuel (fuel-vs-analytics line, `RESEARCH-ideation §boundary`). |
| **Section** | [EVOLVE] | Container node; add `role?` (maps to Format's structureTemplate slot, e.g. `hook`/`payoff`/`cta`). |
| **Block** | [KEEP] | `id, sectionId, kind, text, dir?` — add per-block `dir` for the bidi engine. |
| **Take** | [KEEP] | alternate span; stack per anchor; one active. |
| **Cut** | [KEEP] | text to tray, origin pointer, never deleted. |
| **Promise** | [KEEP, generalize labels] | setup→payoff / question→answer / reveal / withhold + state. (Fiction "Chekhov pin" → explainer "teased stat paid later" is the same object — `feature-audit §3.1`.) |
| **Thread** | [KEEP] | saved filter → timeline lane; solo → filtered read. |
| **Version** | [KEEP] | snapshot / locked (report card) / branch (abandoned scar). Phase-2 UI. |
| **Derivation** | **[NEW — the repurpose link]** | `id, sourcePieceId, derivedPieceId, targetFormatId, structureMap[] (sourceSectionId→derivedSectionId), createdAt, stale`. Powers §1.4. |
| **RepurposeTarget** | **[NEW, on Format]** | the offered derivations for a Format (data on `Format.repurposeTargets`). |
| **CraftMethod / Lens** | **[NEW, Phase 2]** | `id, name (generic, attributed), kind ('beat-sheet'|'lens'|'scaffold'|'card-deck'|'combinator'|'timed-flow'), formatTags[], slots?/questions?, source (attribution line)`. The ~15 methods as data (`RESEARCH-craft-methods §~15`). |
| **IdeaCard** | **[NEW, Phase 2]** | `id, text, tags[], source, capturedAt` — atomic memory card (Diller/Zettelkasten discipline). Spark-file entries are IdeaCards with `sparkFile:true`. |
| **Entity** | [KEEP, optional] | Cast/Glossary; only surfaced for fiction/screen Formats. |
| **Spark / Annotation** | [KEEP] | unchanged in spirit. |

### 3.2 The concrete Phase-1 dataset (`mock/creatorCluster.ts` [NEW])

Three linked Pieces + Formats, demonstrating format-awareness **and** repurposing:

- **Formats seeded:** `long-video`, `short-video`, `newsletter` (Phase 1); `social-thread`, `article` (data present, surfaced Phase 3); the existing `novel` kept as a secondary sample (proves the shell isn't Cluster-only).
- **Piece A — "Weekend Deep Dive"** (`long-video`, EN narration with two AR pull-quotes to exercise bidi). Spark; sections Hook / Context / Three payoff beats / CTA; blocks of real scripted narration (not lorem); a Promise ("the 40% stat, teased in Hook, paid in beat 2"); a Take stack of four hook openers; two Cuts; three Materials (transcript scrap, two linked source URLs, one overheard line); one AR-content block with an embedded English name to prove `<bdi>` isolation.
- **Piece B — "The one stat that changes how you budget"** (`short-video`, derived). 45-sec cap; Hook/Turn/CTA; **Derivation A→B** with a structure map (Hook→cold-open, payoff-beat-2→body). Demonstrates the repurpose result already exists.
- **Piece C — "This week: the 40% nobody mentions"** (`newsletter`, derived). Subject/Dek/Two sections/PS; **Derivation A→C**. One section edited so it reads as adapted prose, not a transcript dump — proving *narrative-aware*, not file-conversion, repurposing.
- Phase-2 adds `IdeaCard`s (an unused `water` analogy, a joke, a spark-file line) and `CraftMethod` records; Phase-3 adds a `social-thread` derivation D.

This **evolves** `mock/novel.ts` (which stays as the novel sample) — the provider seeds from a `Piece` list and defaults to Piece A.

### 3.3 State provider evolution (`state/TableReadProvider.tsx`)

Mechanical: `project`→`piece`; add `formatFor(piece)`, `activeFormat`, and Format-derived selectors (`lengthUnit`, `tempo`, `binderGroups`, `previewLenses`, `shipPresets`). Runtime selectors read `activeFormat.tempoWpm` instead of the hardcoded `wpm`. Everything else (buffers, selection, disclosure, overlays) stays. No backend, no react-query (in-memory only, as today).

---

## 4. Phased build sequence (UI-first)

Each phase: what's built · mock data · "done"/acceptance · deferred. Every phase evolves the module — no rewrites.

### Phase 1 — The First Slice (core surface + format-awareness + ONE repurpose + EN/AR bidi + material shelf)

**Goal (`reconciled §6`):** earn "studio" — the format-aware Write/Shape/Preview surface for the Creator Cluster, format-native Preview, one genuinely good repurpose, the Material Shelf, and a real bidi editor. In front of ~5 real creators.

**Concretely, what to add/rename/refactor in `tableread/`:**
1. **Model:** rename `Project`→`Piece`; add `Format`, `Material` (rename from `Note`), `Derivation`; add `Block.dir`, `Section.role`. (§3.1)
2. **Mock:** add `mock/creatorCluster.ts` (§3.2); keep `mock/novel.ts` as secondary; provider seeds a `Piece[]`.
3. **Provider:** `project`→`piece`; add Format selectors; ticker/tempo read Format. (§3.3)
4. **Toolbar:** modes → **Write | Shape | Preview** (rename `edit`→`shape`, `play`→`preview` in `Mode` type, `TableReadApp`, `Toolbar`, palette); title subtitle reads the Format (not "Novel · in progress"); add a **Format** menu; `Compile` button → **Ship** (⌘E). (`Toolbar.tsx`, `TableReadApp.tsx` keymap)
5. **Binder:** Format-driven group labels; add **Material Shelf** (evolve Inbox/Notes) and **Derived** group. (`Binder.tsx`)
6. **Write mode:** make the editor surface Format-aware (prose vs. teleprompter-blocked vs. post-composer); wire the **bidi content engine** (per-block `dir` + `isolate` + `<bdi>` runs + logical-order storage + grapheme-aware selection) using the codebase's existing `<Bidi>`/`<Ltr>` primitives + logical CSS (`drive-findings §1`, D-028). (`WriteMode.tsx`)
7. **Preview mode:** generalize `PlayMode` lenses to the Format-native set (feed-scroll / teleprompter / paginated / thread-cards / Skim); default lens from Format. (`PlayMode.tsx`)
8. **Ship surface:** generalize `CompileSheet` into Export + **Repurpose** tabs; build the **long-video → Short** repurpose end-to-end (structure-map proposal → inspect → accept → the already-seeded derived Piece opens with a provenance chip; source edit → stale badge). (`CompileSheet.tsx` → `ShipSheet.tsx`)
9. **Shape mode:** stays a legible scaffold *except* it must render the Format-correct timeline lanes and host the Passes panel shell; heavy instrument wiring (live passes, curves, takes) is Phase 2 — but the **hook-strength** + **filler** passes ship real (deterministic, cheap) so Shape isn't inert.

**Mock data:** Pieces A/B/C + the three Formats + Derivations A→B, A→C (§3.2).

**Done / acceptance:**
- Switching Format visibly reshapes ticker unit, binder labels, editor surface, Preview lenses, and Ship presets — driven by one `Format` record.
- A creator can go material → draft → shape (2 real passes) → preview (format-native lens) → ship, on Piece A, without a dead end.
- **One repurpose works**: long-video → Short produces an inspectable, editable derived Piece with provenance + staleness.
- Arabic content in Piece A's AR block reads RTL with the embedded English name un-mangled; caret/selection are grapheme-correct; no hardcoded left/right in touched chrome.
- Zero AI, zero backend; all in-memory.

**Deferred to later phases:** the Craft Drawer (Phase 2), Versions graph UI, live curves/takes wiring, the Corpus/Explainer pack, additional formats.

### Phase 2 — The Craft Drawer (Layer 3: method + ideation + memory) + Shape depth

**Goal:** the compounding moat, correctly bounded — pull-only, post-hoc, never leads (`reconciled §3 Layer 3`).

**What's built:**
- **Craft Drawer overlay** (⌘J), Write+Shape only, three tabs:
  - **Method** — the ~15 methods as data (`RESEARCH-craft-methods §~15`), all **generic attributed names** (never trademarked): structure gallery (3/4/5-act rulers) · 15-beat sheet (after Snyder) · Story Circle (Harmon) · Hero's Journey (Vogler) · scene intention/obstacle card · Chekhov setup/payoff tracker (wired to the existing Promise object) · fixed-form poetry scaffolds · joke-anatomy + rule-of-three + callback board · song section blocks · psychic-distance lens · hermit-crab/braided essay gallery · nut-graf pin · draft-mode. Each is a **post-hoc lens or empty-slot template over the existing draft**, Format-filtered via `Format.methodTags`.
  - **Ideate** — the ONE small engine, three primitives (`RESEARCH-ideation §cross-cutting`): **random-draw** (oblique-strategy card, random word) · **lens-over-selection** (SCAMPER 7-card deck, crucible/kishōtenketsu reframe) · **combinator** (morphological grid, premise combinator) — **seeded from the Piece's own Material** where possible, plus the object-writing timed freewrite → scraps.
  - **Memory** — atomic **IdeaCards** + a frictionless **spark file** + **ambient timed resurfacing** (1–3 tag/theme-adjacent cards on a quiet, dismissible rail beside the passage; pull-only, never auto-inserted). Tag-filtered list *and* a spatial board over the same atoms (`RESEARCH-ideation §Part 2`). **No counts, no charts, no streaks** (fuel-vs-analytics line).
- **Shape depth:** wire the deferred instruments — live Passes (echoes, clichés, filter-words on top of hook/filler), Intent-vs-proxy curves, Takes cycling in place, Cuts tray, Rhythm strip, Annotations list, and the **Versions graph** (lock/branch/onion-skin).

**Mock data:** add `CraftMethod[]`, `IdeaCard[]` (incl. spark-file entries + the `water` analogy that resurfaces on Piece A's debt passage), a Take stack + curves on Piece A.

**Done / acceptance:** the drawer starts closed and never opens itself; every method is offered post-hoc over an existing draft (no blank-canvas slot-filler); ideation and memory both draw from the writer's own material; resurfacing is pull-only and shows no metric; Shape's passes/takes/curves/versions all run on demand only (Law 3).

**Deferred:** AI-powered method/memory variants (Tier-2), semantic resurfacing, cross-Piece memory graph.

### Phase 3 — More formats + the Corpus/Explainer niche + Tier-B

**What's built (incremental, all data-first where possible):**
- **Finish the Creator Cluster:** surface `social-thread` (post-composer + thread-splitter + thread-cards Preview) and `article` (nut-graf, read-time) as full Formats; add the remaining repurpose targets (long-video → thread; article → newsletter) — mostly `Format` + `Derivation` records + a per-surface tweak.
- **Corpus / Explainer pack** (the owner's dogfood niche, from `FEATURE-FUNCTIONALITY-AND-UI.md`): a **Reference panel** (corpus beside the draft — Research/Claims/Corpus tabs), the **source-span→script-span drawn connector**, deterministic **number-check** and **said-before** passes, **sourcing-status** margin dots, and — honoring D-029 #6/#7 — the **Entity Canon** + **Timeline/date registry** + **contradiction pass** (provenance-first, never truth-verification; `feature-audit §Conflicts`). Ships as an *Episode Format family* that plugs into the same shell.
- **Tier-B formats:** prose fiction / screenplay (Fountain surface + Unfilmables/Held-Beats as screenplay-only extras) / podcast — differentiated on multi-format + RTL + repurposing.
- **Publish pack** (video): RTL autocue + Arabic-constrained captions + chapters + description-sources, fed by record-a-read timing (`feature-audit §5`).

**Done / acceptance:** a creator can carry one idea across ≥4 Cluster formats with narrative-aware (not file-format) repurposing; the owner can run a real explainer episode end-to-end on the Corpus Format without leaving the studio.

**Deferred (Tier-C / later):** poetry/comics/interactive-fiction niches, deeper RTL polish (the AEQ qualification gate, `drive-findings §1`), collaboration, and all Tier-2 AI (`studio-synthesis §9` — pull-only, labeled, quarantined when it comes).

---

## 5. Feature-to-phase map

Mapping the 281-feature union (`union.json`: 67 T1 · 14 T2 · 21 T3 · 166 absent) + the new moat features onto phases/layers. IDs are illustrative anchors, not exhaustive.

| Phase / Layer | Union categories & representative features | New (mostly absent-from-union) features |
|---|---|---|
| **P1 · Layer 0 spine** | Shell & chrome (U001–U007: window, binder, modes, palette) · Drafting & capture (U003 editor, Quick Capture) · Arabic & multilingual (bidi engine, logical CSS, exact-quote *via NFC*) · Versions field shapes | **Format as a first-class object** · **Material Shelf** (fuel, no verification) · per-block `dir` bidi editor |
| **P1 · Layer 1 surface** | Structure & timeline (sections, threads-as-lanes) · Playback & reading-time (Preview lenses, Skim, record-a-read, runtime ticker) · a first 2 Craft passes (hook-strength, filler) | **Write/Shape/Preview** rename+generalize · **format-native Preview** (feed-scroll/teleprompter/paginated/thread-cards) |
| **P1 · Layer 2 ship** | Production & outputs (Compile/preflight, rough-warning) | **Narrative-aware repurposing** (Derivation, structure-map, provenance, staleness) — long-video→Short |
| **P2 · Layer 1 depth** | Craft instruments & passes (echoes/clichés/filter-words) · Promises & reader-knowledge (setup/payoff/reveal/withhold, leak-check) · Structure (Intent-vs-proxy curves, rhythm strip) · Versions & lineage (lock/branch/onion-skin) · Takes/Cuts/Annotations | — |
| **P2 · Layer 3 drawer** | Ideation & incubation (SCAMPER, oblique, combinator, object-writing) · Corpus memory & search (atomic cards, spark file, resurfacing) · Craft research method (the ~15 frameworks) | **One ideation engine** (3 primitives, own-material-seeded) · **Memory** (cards+spark+ambient pull-only resurfacing) · **Method lenses** (generic attributed names) |
| **P3 · formats + niche** | Research & provenance (Reference panel, lineage, claims, receipts) · Entities & continuity (Entity Canon) · Registries (timeline/date, jokes&bits) · AI passes/audience (as on-demand Passes only) · Production (Publish pack, captions, chapters) | **Corpus/Explainer Format family** · additional Cluster formats + repurpose targets · Tier-B (fiction/screen/podcast) |
| **Deferred (T2/T3)** | AI doctrine & framework (18) · AI passes (16) · Audience simulation & metacognition (10) · Governance & ops (16) · Platform & NFR (11) | Tier-2 AI (pull-only/labeled/quarantined), Tier-3 parked instruments, collaboration, deep-RTL AEQ gate |

Explicit **cuts** (never built): stats/analytics dashboard · audience/comment loop as metrics · any "leads-you" wizard / blank-canvas slot-filler · branded method names · truth-verification/evidence-state epistemology · "everything at once" launch (`reconciled §5`, `feature-audit §Deferred/excluded`).

---

## 6. The exact next increment

The first concrete buildable step from milestone-1 toward the reconciled first slice — small, visible, and unblocking, done entirely inside `app/src/features/tableread/`:

**Make the shell Format-driven, and stop hardcoding a novel.**

1. **Add `Format` to `model/types.ts`** (§3.1) and change `Project.template: ProjectTemplate` → `Piece.formatId: string` (keep a `Project` type alias temporarily so nothing else breaks in one commit).
2. **Add `mock/creatorCluster.ts`** with the `long-video` Format record and **Piece A ("Weekend Deep Dive")** only — real scripted narration, its sections with `role`s, one AR block with an embedded English name, and three Materials. (Pieces B/C + Derivations come in the following increment with the repurpose surface.)
3. **Provider (`TableReadProvider.tsx`):** rename `project`→`piece`; add `activeFormat` + `lengthUnit`/`tempo` selectors; point `runtimeMinutesForText` at `activeFormat.tempoWpm`. Seed from Piece A.
4. **Toolbar (`Toolbar.tsx`) + keymap (`TableReadApp.tsx`):** rename the mode switcher to **Write | Shape | Preview** (update the `Mode` union `'edit'→'shape'`, `'play'→'preview'` and the three mode files' imports); replace the hardcoded `"Novel · in progress"` subtitle with `activeFormat.label`; make the ticker read the Format's length unit.

**Why this first:** Format-as-data is the spine every other Phase-1 task hangs on (§1.1) — the binder, editor surface, Preview lenses, and Ship presets all read it. It is a pure, low-risk refactor of already-working milestone-1 code (no new UX paradigm, no backend), it makes the Creator-Cluster direction *visible* in one run, and it leaves the deferred Shape/Preview internals untouched. The next increment after it is the **long-video → Short repurpose** surface (Pieces B/C + `Derivation` + the Ship→Repurpose tab), which is the differentiator and the thing to put in front of real creators.
