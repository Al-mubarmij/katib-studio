# TABLEREAD
### One writing studio, built around the Cold Read
*Synthesis of `studio-creative-vision.md` (LONGPLAY), `studio-creative-vision-2-unmapped.md` (LATENT), `studio-creative-vision-3-craft.md` (THE KILN), and `studio-creative-vision-3-feasible-two-versions.md` (THE KILN, BUILDABLE). One system, one instrument, implementable today. "TABLEREAD" is a working title.*

---

## 0. What this document is

The four source documents contain roughly ninety named instruments across three metaphor systems (film/audio/photo tools, screen-latency instruments, ceramics-studio process rooms). This document is not a merger of those lists. It is a single product, designed by asking of every idea: *does it serve one coherent instrument, is it buildable now, and does a familiar desktop convention already exist for it?* Most ideas were combined into fewer, plainer features; many were dropped; the hardest were deferred on purpose. Section 11 is the audit trail.

The result deliberately looks like an app you already know how to use — a Mac-class document window with a sidebar, an editor, an inspector, and a mode switcher — because the sources' genuinely new contributions are not UI paradigms. They are three ideas about *writing*, and those three ideas are the whole product.

---

## 1. The unifying concept: the Cold Read

Every piece of writing gets exactly one true performance: **a stranger reading it cold, once, at their own pace, knowing only what the text has told them so far.** The writer can never attend that performance — they know the ending, they hear their own intended emphasis, they cannot un-know what page 300 reveals. Every tool in this studio exists to let the writer attend the cold read early, and revise against it.

Concretely, the system maintains one model — **the Read** — with three measurable dimensions, each taken from one source document:

1. **Time** (from LONGPLAY): the text has a runtime. The reader moves through it at a pace the prose itself controls. The manuscript is therefore also a *timeline*, and it can be **played**.
2. **Knowledge** (from LATENT): at every point in the timeline, the reader knows some things, has been promised others, and is holding open questions. The text is a series of **promises** — setups, questions, reveals — and every promise has a state: planted, paid, leaking, or orphaned.
3. **Trust in process** (from THE KILN): the writer approaches the Read in three distinct postures — making text, shaping text, witnessing text — and the studio keeps those postures architecturally separate so the critic never ambushes the drafter, and nothing made is ever lost.

Everything in the app is a view of the Read or a discipline around it. The three postures become the app's three modes: **Write, Edit, Play.**

### The three laws (constitution, enforced in architecture)

- **Law 1 — The instrument shows; it never fakes.** Every meter is an honest deterministic measurement or a clearly labeled proxy. Nothing scores "quality." Nothing rewrites silently. (LONGPLAY's ethic + BUILDABLE's honesty rule.)
- **Law 2 — Nothing is lost.** There is no trash. Cutting archives. Every state is recoverable; every draft milestone is immutable. The entire app sits on an append-only operation log. (THE KILN's no-trash policy on BUILDABLE's op-log chassis.)
- **Law 3 — Critique never ambushes.** No ambient red ink, ever — no squiggles, no unsolicited flags while typing. Every evaluation is run by hand, when the writer asks. Write mode contains no evaluation surfaces at all; Play mode permits no editing. In the later AI tier this law extends to: *the machine never moves first* — all AI is pull-only, labeled, and quarantined. (THE KILN's room law + BUILDABLE's control doctrine, translated from "rooms" into modes.)

---

## 2. The product in one paragraph

A **local-first desktop app** (Mac-first, cross-platform capable) for long-form and mid-form writing. Three project templates at launch: **Novel / long prose**, **Screenplay** (Fountain-native), **Short piece** (essay, story, ad, bit — same objects, smaller defaults). One document window per project: binder sidebar on the left, editor center, inspector right, a collapsible timeline shelf on the bottom in Edit mode, and a `Write | Edit | Play` mode switcher in the toolbar — the same mental model as Lightroom's modules or Logic's screensets, populated with writing objects. All data on the user's machine in an open bundle format. Core ships with **zero generative AI**; an optional Powered tier adds it later under Law 3.

---

## 3. The three modes

The mode switcher sits top-center of the toolbar (`⌘1 / ⌘2 / ⌘3`). Modes change tool availability, not the document. Same manuscript, three postures.

### WRITE — make text. (LONGPLAY's Blank Page + THE KILN's Yard and Wet Room)
Clean editor. No meters, no passes, no timeline, no inspector clutter — the only readout permitted is the word/runtime ticker in the toolbar, and even that can be hidden. Three views of the current binder selection, Scrivener-familiar: **Text**, **Cards** (corkboard of scenes/notes), **Outline**. Planning is a Write-mode activity: arranging cards is generative work.

- **Focus Draft** (⇧⌘F): full-screen typewriter scroll, all checkers dead, deletions optionally rationed (off by default), and everything produced is stamped `rough` in the version log. This is the Wet Room reduced to a familiar "composition mode" with one honest twist: the stamp. The app gently asks before compiling rough-stamped text: *"This section was drafted rough and never revised. Include anyway?"*
- **Quick Capture** (global hotkey + share sheet): a mini-window from anywhere in the OS; text/image/audio lands in the project's **Inbox** with timestamp and source metadata. This is the Flintbox with honest telemetry only.
- **Constraints** (optional, off by default): a session target and a banned-word list, enforced softly (glow) or hard (refuse keystroke). The Corset Rack reduced to its two cheapest, most-used corsets.

### EDIT — shape text. (LONGPLAY's Edit Bay + Board + Darkroom, and THE KILN's Bench, collapsed into one room)
The full workbench: inspector, timeline shelf, panels. This is the only mode where evaluation instruments exist, and per Law 3 even here they only run on demand.

### PLAY — witness text. (LONGPLAY's Reading Room + Reader, THE KILN's Booth, LATENT's audience orientation)
The keystone mode. The manuscript is taken away and given back as an experience. **No editing is possible.** Play is described fully in §6.4.

---

## 4. Information architecture & navigation

```
┌────────────────────────────────────────────────────────────────────┐
│ ⏺ Toolbar: [sidebar] [Write|Edit|Play] [▶ Play] [ticker] [Compile] │
├──────────┬────────────────────────────────────────┬────────────────┤
│ BINDER   │                                        │ INSPECTOR      │
│          │                                        │ (Edit mode)    │
│ Manuscript│              EDITOR                   │  · Scene       │
│  Part I  │   (Text / Cards / Outline views)       │  · Texture     │
│   Ch 1   │                                        │  · Takes       │
│    Scene │                                        │  · Promises    │
│ Inbox    │                                        │  · Notes       │
│ Notes    │                                        │                │
│ Story    │                                        │                │
│  Bible   ├────────────────────────────────────────┤                │
│ Cuts     │ TIMELINE SHELF (Edit mode, collapsible)│                │
│ Versions │ scenes · threads · promises · curves   │                │
└──────────┴────────────────────────────────────────┴────────────────┘
```

- **Binder (left sidebar):** the project tree — `Manuscript` (parts → chapters → scenes), `Inbox` (quick captures), `Notes & Research`, `Story Bible` (entities), `Cuts` (outtakes), `Versions` (drafts & branches). Standard drag-reorder, disclosure triangles, multi-select.
- **Editor (center):** rich-text (prose) or Fountain (screenplay) editing surface. In Edit mode an optional **Rhythm strip** renders under the text (§6.3).
- **Inspector (right, Edit mode):** context panel that reshapes per selection — LONGPLAY's Inspector, unchanged in spirit.
- **Timeline shelf (bottom, Edit mode):** the manuscript as a horizontal strip. Collapsed by default; one click or `⌘T` expands. This is the Readline domesticated into a Premiere-style shelf rather than a whole room.
- **Command palette (⌘K):** search + commands, familiar from every modern app. (The Murmur reduced to its buildable core.)
- **Menus, shortcuts, tabs, split editor:** entirely conventional. Nothing to learn.

Navigation rule: the binder selects *what*, the mode selects *how you relate to it*, the timeline selects *where in the read*.

---

## 5. Core objects & data model

The chassis is adopted wholesale from THE KILN, BUILDABLE: **append-only operation log + content-addressed snapshot DAG** under every project. This one decision makes Versions, Cuts, Takes, provenance, and the session Journal nearly free. It is git-class technology; boring and proven.

| Object | What it is | Implementation ground |
|---|---|---|
| **Project** | Bundle: template (novel/screenplay/short), targets, settings, the Spark | Directory bundle: SQLite catalog + content-addressed text blobs; open format |
| **Spark** | The project's founding note, pinned at the top of the binder, **immutable** | A blob written once at creation; UI refuses edits. THE KILN's reactor core, kept because it costs nothing |
| **Section / Scene** | Tree nodes; a scene holds text blocks + metadata: POV, location, status, tags, **intended intensity** (0–10), synopsis | Ordinary tree table; metadata drives timeline lanes and curves |
| **Block** | Paragraph/element with a computed **kind** (dialogue, action, interiority, description — regex/POS heuristics) and a computed **runtime** | Kind powers highlights, stats, stems export. Runtime = tempo model (§6.1) |
| **Take** | Alternate version of a span/paragraph; stack per anchor; exactly one active | Spans anchored via op-log provenance; switcher chevron in margin. LONGPLAY's Takes/Auditions unified |
| **Cut** | Text removed to the Cuts tray, never deleted; carries origin pointer, timestamp, tags | An op-log event + archive row. Outtakes + Morgue + Cutting Garden, minus the magic |
| **Promise** | The load-bearing new primitive. Typed link anchored to text ranges: **Setup→Payoff**, **Question→Answer**, **Reveal** (reader learns fact X), **Withhold** (reader must NOT learn X before point P). States: `open / paid / slack / orphaned / leaking` | Anchors survive edits via span provenance. Leak detection = stem/synonym scan of text before the reveal point (deterministic, from BUILDABLE's premature-detonation scan). Merges LONGPLAY's Chekhov Pins with LATENT's Open-Loop Ledger, Knowing (reader-level), and Withhold into ONE object |
| **Entity** | Story Bible page: character/place/thing; canonical fields (eye color, layout, spelling); auto-built mention index | Name/alias string matching + FTS index. Smart Objects demoted from live transclusion to indexed canon |
| **Note / Scrap** | Captured material; list + corkboard views | Rows with metadata; corkboard is a standard grid view |
| **Annotation** | Colored flags (`fix / fact-check / keep / kill?`) and margin notes; includes Play-mode grease-pencil notes | Anchored ranges; global filterable list. Merges LONGPLAY Flags + KILN grease pencil |
| **Pass** | A named evaluation: either a **sweep** (deterministic matcher set) or a **guided pass** (question checklist stepped through by hand). Results are ephemeral highlight layers | Matchers: word lists, POS patterns, n-gram echo detection, cliché corpus, concreteness lexicon (Brysbaert norms). Guided passes: JSON question sets, user-editable. Absorbs Filler Gate, Spectral Repair, Masks, Gauntlet, Rack |
| **Version / Draft** | Any snapshot; a **Locked Draft** is a named immutable milestone with a stored report card | Snapshot DAG; branch-from-any-node; visual diff + onion-skin overlay. Merges Snapshots, History Reel, Loom, Firing |
| **Journal** | Local session stats: words, time per mode, plays completed | Aggregated from op-log; private, never leaves the machine. Glassworks-lite |

---

## 6. The instruments

Each feature: what it does, and its one-line implementation ground. Origins in brackets.

### 6.1 Everywhere

- **Runtime ticker.** Words AND minutes, always both (`14,200 words · 59 min`). Runtime computed from an adjustable reading tempo (default 240 wpm) with per-block modifiers: dialogue and short lines faster, dense Latinate blocks slower. Change the tempo and everything reflows. *Word count is not retired* — publishers ask for it; runtime rides alongside. [LONGPLAY Runtime, humbled]
  *Ground: tokenizer + syllable/complexity weighting; calibratable per user from Play-mode data.*
- **Targets.** Project word/runtime target with delta readout; session target in Write. [LONGPLAY target runtime; standard convention]
- **No ambient linting anywhere.** Law 3. Spellcheck itself is opt-in per mode.

### 6.2 Write-mode instruments

Covered in §3: Text/Cards/Outline views, Focus Draft, Quick Capture → Inbox, Constraints. Deliberately short list — Write mode's feature is absence.

### 6.3 Edit-mode instruments

- **The Timeline shelf.** Scenes as blocks on a horizontal strip, ruler in minutes and pages. Zoom whole-book → chapter. Rows, each toggleable:
  - **Chapters lane** with break markers; each break shows time-since-last-break (`no break for 84 min`) as a passive readout, not a nag. [Breath Marks]
  - **Threads lanes.** A thread = a saved filter (a tag, a POV entity, a motif entity). Scenes containing it light up in that lane; gaps are visible at a glance (`B-plot dark for 40 min` becomes something you *see*, not an alert). **Solo a thread** to generate a filtered reading order — readable in the editor or playable in Play mode. [Braids + Theme Bus, merged into tags]
  - **Promises lane.** Arcs from plant to payoff. Taut = paid; grey/slack = planted, never paid; dangling = payoff with no plant; red tick = leak detected. [Chekhov Pins + Open-Loop Ledger + Withhold, one lane]
  - **Curves lane.** The author drags per-scene **Intent** handles (intended intensity, stored on the scene) into a curve; a second, honestly-labeled **proxy curve** (computed from pace, dialogue density, sentence rhythm) overlays it. Divergence shades amber — a place to *look*, not a verdict. [Tension Automation + Pulse Line, deterministic core]
  - Drag scenes to reorder (text reflows — prose has no gaps, so the NLE trim family dissolves into ordinary editing); split/merge scenes at cursor. Structural template guides (Three-Act etc.) are an optional overlay ruler. [Readline, Caesura, Structure Grid]
- **The Inspector.** Reshapes per selection. Scene tab: metadata, synopsis, promises touching this scene. Texture tab: sentence-length histogram, concreteness/altitude score, top repeated words, block-kind balance (the chapter that is 80% interiority becomes visible). Selection tab: takes stack, echo count for the selected word. [Inspector + Diction Histogram + Altitude meter + Roles, collapsed into stats]
- **The Rhythm strip.** Toggleable band under the editor: one vertical bar per sentence, sized by length. Monotony is visible as a picket fence; a swamp of long sentences as a wall. Hover to jump. [Rhythm Waveform, kept nearly verbatim — cheap and unique to writing]
- **Passes panel.** The single evaluation surface. Built-in sweeps: **Filler** (crutch words), **Echoes** (repeated words/phrases ranked by burstiness, with instance list), **Clichés** (corpus match), **Filter-words** (saw/felt/realized — the useful residue of Distance Pan), **Leak check** (scans text before each Reveal/Withhold for stems of the secret), **Continuity** (entity mentions that contradict canon fields — surfaced as a review list, not auto-judged), and in screenplay projects **Unfilmables** (interiority verbs, unplayable abstractions — lexicon-based). Built-in guided passes: question checklists stepped through against the text (a fact pass, a danger pass, an "exact noun" pass), fully user-editable — the Masks reduced to their buildable V1 form. Running a pass paints a temporary highlight layer + a worklist; every hit is *edit / flag / dismiss*. Nothing runs unbidden. [Filler Gate, Spectral Repair, Gauntlet, Masks, Rack, Unfilmable Detector, Playable Verb — one panel]
- **Takes.** `⌘⌥T` on a selection starts an alternate take; a margin chevron marks stacked paragraphs; cycle takes **in place** to preview in context; the inactive takes wait forever. [Takes + Auditions + comping, simplified: comping is just editing while the stack is visible]
- **Cuts tray.** `⌘⌫` on a selection cuts-to-tray (with a small, fast animation — worth it). Tray is searchable/filterable; drag back into any draft. [Outtakes/Morgue/Cutting Garden]
- **Versions.** History graph of snapshots and branches (the Loom as a conventional version graph). **Lock Draft** creates a named immutable milestone and stores its report card (runtime, promise states, pass summaries — a record, not a grade). **Compare** shows inline diff or **onion-skin** ghost overlay of any two versions. Branch from any node ("tearing," as a button). [Loom + Snapshots + Onion Skin + Firing]
- **Annotations list.** All flags and notes, filterable, click-to-jump — the revision to-do list. [Flags]
- **Shelve.** Right-click a project or piece: "Shelve until —" with a wake date. It leaves all lists and returns to the Inbox on the date, carrying anything you clipped to it meanwhile. [The Cellar, reduced to a snooze plus a pocket]

### 6.4 Play-mode instruments (the keystone)

Press `▶` (or Space from anywhere in Play). The manuscript plays.

- **The Read.** Auto-scrolling playback at the chosen tempo, current sentence gently highlighted, optional word-karaoke. Optional **voice** via OS/neural TTS — including a "stranger voice" that randomizes voice and emphasis so you hear the words, not your intention. J/K/L shuttle; loop a selection to replay a troublesome passage. [The Reader + Loop; Stranger Machine's read-aloud lens]
- **Lenses.** Before playing, choose the typeset: *Manuscript*, *Paperback page*, *Phone screen*, *Magazine column* — the text re-typeset as the world will actually meet it. And the cruelest lens, kept from THE KILN at full strength because it is deterministic and priceless for any form: **the Skim** — renders only what a tired reader's eyes land on: first lines, bolded spans, the ending. Your labor's actual exposure, visible. [Stranger Machine + Skim]
- **Grease pencil.** One key drops a flag at the playhead without stopping; a second key records a 5-second voice note. No text editing exists in this mode. Flags land in the Annotations list, waiting in Edit mode. [Booth witnessing rule + Red Chair essence]
- **Record a read.** Record yourself reading aloud; afterwards your waveform sits under the text, aligned per paragraph (silence/pause detection marks stumbles; word-level alignment is a fast-follow via local ASR). Every place you tripped is a bump under the sentence. The mouth doesn't lie. [The Booth wild card, shipped at coarse alignment]
- **Thread solo playback.** Play one thread straight through — the whole romance subplot in one sitting. [Braid solo]
- **End-of-read report.** Time taken, where you paused or looped, flags dropped. Saved to the Journal. Deliberately *not* a simulated boredom meter — the Drift simulator is deferred; in core, the honest instrument is *your own* attention, captured.

### 6.5 Compile (export)

Standard sheet, Scrivener-familiar: presets for Shunn manuscript, EPUB, PDF, Fountain/FDX, Markdown, plain text. **Preflight** optionally runs chosen sweeps and shows the report before export. **Stems** (fast-follow): export dialogue-only, one POV's scenes, or synopsis-only, driven by block kinds and threads. Locked Drafts are the natural export source. [Mastering, minus the mastering metaphor]

---

## 7. Screen inventory with states

| # | Screen | Key states |
|---|---|---|
| 1 | **Launcher** | recent projects · new-from-template (Novel / Screenplay / Short) · import (docx, Fountain, Markdown, Scrivener) · restore |
| 2 | **Main window — Write** | Text view · Cards view · Outline view · Focus Draft (full-screen) · empty/first-run ("Start with the Spark: what struck you?") · constraint-active |
| 3 | **Main window — Edit** | default (shelf collapsed) · timeline expanded · pass running (highlight layer + worklist) · take-stack open · compare/onion-skin · promise creation flow (select → plant → later: pay) |
| 4 | **Main window — Play** | pre-roll (lens + tempo + voice chooser) · playing · paused-with-note · Skim lens · thread-solo · recording · end-of-read report |
| 5 | **Versions** | history graph · two-version compare · Lock Draft sheet (name + report card) · branch confirmation |
| 6 | **Story Bible** | entity list · entity page (fields + mention index) · new-entity from selection |
| 7 | **Cuts tray** | list/grid · filtered · drag-back preview · empty ("Nothing cut yet. Cuts live here forever.") |
| 8 | **Notes & Inbox** | list · corkboard · capture detail (with source metadata) · Inbox triage (file to Notes / to a scene / shelve) |
| 9 | **Quick Capture** (global mini-window) | text · paste/image · audio memo · saved-toast |
| 10 | **Compile sheet** | preset picker · preflight report · rough-text warning · progress/done |
| 11 | **Passes manager** (settings-level) | built-in list · edit word lists · edit guided question sets · import/export pass |
| 12 | **Settings** | tempo & calibration · appearance/lenses · shortcuts · backups · (Powered tier: AI provider, off by default, with the doctrine printed in the pane) |

Panels (not screens): Inspector tabs, Timeline shelf, Rhythm strip, Annotations list, Journal.

Keyboard spine: `⌘1/2/3` modes · `Space` play (in Play) · `⌘T` timeline · `⌘K` palette · `⌘⌥T` new take · `⌘⌫` cut-to-tray · `⇧⌘F` Focus Draft · global capture hotkey.

---

## 8. The full user journey

*Nadia is 60,000 words into a novel. Tuesday.*

1. **Capture.** On the bus she overhears a line; global hotkey, four seconds, into the Inbox with timestamp. (Quick Capture)
2. **Triage.** That evening she opens the project. The Spark — the three sentences that started the book — sits pinned and untouchable at the top of the binder, and she rereads it the way you check a compass. She drags the bus line from the Inbox onto chapter nine's notes.
3. **Draft.** `⌘1`, Focus Draft. No meters, no red ink; the ticker says `+1,140 words · 4:45`. The scene comes out rough and is stamped `rough`. She doesn't care; that's the point.
4. **See the book.** `⌘2`, `⌘T`. The timeline spreads out: chapters, the *Mara POV* and *inheritance* thread lanes, the promises lane. Two things are visible in ten seconds: the inheritance thread goes dark for 38 minutes in Act II, and one promise arc hangs slack and grey — a locket planted in chapter two, never paid. She drags chapter nine's new scene earlier by two scenes; the text reflows; the arc from the locket now reaches it. She marks the payoff. Taut.
5. **Leak check.** The book's twist is a Reveal promise anchored to chapter eleven. She runs the Leak sweep: one hit — a stray line in chapter four names the secret's stem. She rewrites the line, dismisses the rest.
6. **Texture.** The Rhythm strip under chapter nine shows a picket fence — eleven same-length sentences. She breaks two, joins one. The Inspector's Texture tab shows the chapter is 70% interiority; she flags it rather than fixing it tonight.
7. **Sweeps.** She runs Filler (61 hits, accepts most deletions in the worklist) and Echoes — "shimmered" six times in Act I, instances listed; she varies four by hand. No tool wrote a word.
8. **Takes.** The chapter's last line won't land. `⌘⌥T` — she writes it four ways; the stack sits under a margin chevron. She cycles them in place, keeps the third. The others wait forever.
9. **Play.** `⌘3`. Paperback lens, 240 wpm, stranger voice on. She sits on her hands for nineteen minutes. Twice she taps the grease-pencil key — once at a paragraph that plays flat, once at a joke that lands better than she remembered. Then she runs the Skim lens on chapter one and discovers her best sentence isn't in the skim path. She will move it.
10. **Record.** She records herself reading the flat paragraph aloud. The waveform shows a stumble in the same clause every time. The mouth doesn't lie. Flag dropped.
11. **Revise & lock.** `⌘2`. The Annotations list holds tonight's five flags; she clears three, cuts a darling to the Cuts tray (it survives there, searchable, forever), and **Locks a Draft**: *"Before the agent letter."* The report card freezes with it: 4h 12m runtime, 9 promises paid, 1 open on purpose.
12. **Branch.** Thursday she wonders if Act III works better with chapters swapped. She branches from the locked draft, tries it on the timeline, plays the seam in Play mode, hates it, and abandons the branch — which remains in the Versions graph as a scar, three minutes total, no archaeology.
13. **Compile.** Sunday: Compile → Shunn manuscript. Preflight runs her chosen sweeps, warns that one section is still stamped `rough`; she revises it, re-runs, exports. The ticker's last line: `Locked: Agent draft · 98,400 words · 6h 51m`.

*Screenplay variant, one paragraph:* same journey with Fountain elements; page-count rides beside runtime; the Unfilmables sweep underlines "he remembers the summer his father left" and asks how the audience gets it; Withhold promises guard the killer's face across 110 pages; a **timed beat** element (`HELD — 4 sec — she decides not to tell him`) occupies real runtime. [Held Beats, kept as a cheap element type]

---

## 9. Tiering

### Tier 1 — the Core (build first; everything above; zero AI)
The op-log chassis; three modes; binder/editor/inspector/timeline; runtime model; Promises with leak check; Threads; Intent-vs-proxy curves; Rhythm strip; Passes (sweeps + guided); Takes; Cuts; Versions with Lock/branch/onion-skin; Story Bible with mention index; Notes/Inbox/Quick Capture; Annotations; Play mode with lenses, Skim, grease pencil, coarse record-a-read, thread solo, end-of-read report; Compile with preflight. *Every item is deterministic, local, and buildable with ordinary desktop engineering.*

### Tier 1.5 — fast follows (still no AI)
Word-level read-recording alignment (local ASR); Stems export; structural template overlays; custom timeline lanes; per-sentence genealogy view in Versions (span provenance is already in the op-log); tempo calibration from the user's own Play sessions.

### Tier 2 — the Powered layer (optional, off by default, under Law 3's doctrine: pull-only, labeled, quarantined, provenance-marked in the Versions graph)
Grounded guided passes (questions about *your actual text*, question-mark-terminal enforced); quarantined Takes-on-demand and gap-fill drafts (land as inactive takes, sterile until edited); semantic Echoes/cliché (idea-level repetition); semantic cut-resurfacing (the two-year-old line held up against today's gap); the **Obvious Draft** (the Doppelgänger — the model's median take pinned `TAKEN`; the one feature where LLM central tendency is the point); the Reads divergence map; directional persona read-throughs (banner: *directional, not predictive*); whole-book adjustment previews (tense/POV/register) as non-destructive overlays; conversational palette.

### Tier 3 — parked on purpose (the hardest, boldest, or most gimmick-prone)
The full per-character knowledge matrix (LATENT's Knowing, complete — the deepest idea in all four documents, and precisely why it must wait for the Promise primitive to prove itself); the Drift boredom simulator; The House crowd model; Production Entropy; Blueprint Mirror; Geography Keeper; felt screen-time estimation; Eye/Ear counterpoint; Angles multicam POV; live transcluded snippets; Darkroom layers/masks/blend modes; Recast Test; Collider/Prism/Ferryman/Mutation Deck as a "Workshop drawer"; Hypnagogic Port; Sacrificial Draft; Laugh Organ; Ouija Compile; Quantize; Weathervane; flinch-log/deletion-escrow telemetry (opt-in only, if ever).

---

## 10. Why this shape (the synthesis argument, briefly)

- All three visions independently converged on **three rooms**: LONGPLAY's draft/arrange-mix-develop/playback, THE KILN's Yard/Bench/Booth. That convergence *is* the product's skeleton — but as toolbar **modes** in one familiar window, not as invented architecture, per the familiar-UI rule.
- The two deepest single ideas — LONGPLAY's *playback* and LATENT's *reader-knowledge* — are two dimensions of one object (the Read), so they unify rather than compete: the Promises lane sits on the same timeline the playhead traverses.
- THE KILN contributes almost no core *surfaces* but nearly all core *law*: mode separation, no-trash, lineage, rough-stamping, pull-only critique. BUILDABLE contributes the entire chassis and the AI constitution. This is why the result feels like one instrument: two documents supplied the physics, two supplied the strings.
- The metaphor vocabularies (faders, EQ, corsets, kilns, vines) were dropped wholesale. Where a metaphor concealed a real operation, the operation was kept under a plain name: the Filler Gate is a sweep; Firing is Lock Draft; the Loom is a version graph; the Booth is Play mode. A writer should never need the manual to name what they're looking at.

---

## 11. The ledger — combined, dropped, deferred

**Fate key:** CORE (ships in Tier 1) · MERGED→x (absorbed into a core feature) · T2/T3 (deferred tier) · DROP (out, with reason).

### From LONGPLAY
| Idea | Fate | Note |
|---|---|---|
| Runtime as the clock | CORE, humbled | Rides beside word count, doesn't replace it |
| The Reader (playhead) | CORE keystone | Play mode |
| Reader-Drift simulator | T3 | Foot-gun + modeling claim; core keeps honest self-attention capture instead |
| Readline | MERGED→Timeline shelf | A shelf, not a room |
| Braids / Theme Bus | MERGED→Threads | One mechanism: saved filters as lanes; solo = filtered play |
| Trim family (ripple/roll/slip/slide) | DROP | Text reflows natively; slip survives as Takes |
| Caesura, Passages | MERGED→scene split/merge, Scenes | Plain names |
| Magnetic Throughline | MERGED→Promises | Orphaned-payoff flag is the useful residue |
| Chekhov Pins | MERGED→Promises | Founding member of the primitive |
| Segues, Pace Ramp, Angles | DROP / DROP / T3 | Generative drafting or niche |
| Flags, Breath Marks | MERGED→Annotations, chapter-gap readout | |
| Roles | MERGED→block kinds | Stats + highlights, no tint console |
| Whole Board metaphor (faders, pan, EQ, compressor, reverb, patches, meters bridge) | DROP as metaphor | Useful residues kept as: Texture stats, Filler sweep, filter-word sweep, Intent/proxy curves |
| Spectral Repair | MERGED→Echoes sweep | List + highlights instead of spectrogram |
| Rhythm Waveform | CORE | Kept nearly verbatim; uniquely writing-native |
| Tension Automation | CORE (curves lane) | Intent author-set; measured curve labeled proxy |
| Takes / Comp / Auditions | CORE (Takes) | One feature |
| Loop / Metronome / Quantize | MERGED→replay selection / DROP / T3 | |
| Voice Patches | DROP | Console preset for a console we dropped |
| Inspector | CORE | |
| Library / Morgue / Outtakes | MERGED→Notes + Cuts | |
| History Reel / Snapshots / Onion Skin | MERGED→Versions | |
| The Booth (record yourself) | CORE at coarse alignment | Word-level = Tier 1.5 |
| The Rack | MERGED→Passes | |
| Rooms/screensets | MERGED→3 modes | |
| Mastering / stems / lock | MERGED→Compile + preflight / T1.5 / Lock Draft | |

### From LATENT
| Idea | Fate | Note |
|---|---|---|
| The Knowing (full knowledge matrix) | T3; reader-level subset CORE | Reveal promises + leak check ship now; per-character states wait |
| Open-Loop Ledger | MERGED→Promises (Question type, with age) | |
| Delivery Channels | MERGED→told-vs-shown sweep (lite) | Deterministic approximation |
| The Withhold | MERGED→Promises (Withhold type) | Same leak-scan machinery |
| Two Clocks | Page+read time CORE; felt screen-time T3 | Honest about what's estimable |
| Variance Field, The Frame, Eye/Ear, Cut-Ability, Geography Keeper | T3 / T3 / T3 / DROP / T3 | Screen-deep; wrong for the core's center of gravity |
| Unfilmable Detector, Playable Verb | CORE-lite (screenplay sweep) | Lexicon/POS versions |
| The Reads, Recast Test, Underline | T2 | Need models; quarantined tier |
| Held Beats | CORE (screenplay element) | Cheap, feeds runtime |
| Rhyme Radar | Partially MERGED→Echoes; semantic version T2 | |
| The House, Production Entropy, Blueprint Mirror | T3 | The boldest, parked with respect |

### From THE KILN (+ BUILDABLE)
| Idea | Fate | Note |
|---|---|---|
| Workpiece (Spark/Spine/Flesh/Marginalia) | Spark CORE immutable; Spine→outline/synopsis+Intent; Flesh→drafts; Marginalia→Notes/Annotations | Familiar containers |
| Yard / Bench / Booth + room law | MERGED→Write/Edit/Play + Law 3 | The law survives; the architecture becomes modes |
| Depth axis, Weathervane, Round Table furniture | DROP | Novel-paradigm or theater; essences live in modes and annotation types |
| Murmur | MERGED→⌘K palette; conversational T2 | |
| Flintbox | CORE (Quick Capture) | Honest metadata only |
| The Loom | MERGED→Versions graph; sentence genealogy T1.5 | BUILDABLE called it the highest-value feasible feature; the chassis delivers it |
| Collider / Prism / Ferryman / Mutation Deck | T2/T3 Workshop drawer | Generative aids; core stays lean |
| Corset Rack | CORE-lite (Constraints) | Two cheapest corsets only |
| Masks / Gauntlet | MERGED→Passes (guided/sweeps); grounded versions T2 | |
| Wet Room | MERGED→Focus Draft + rough stamp | Improved by restraint |
| Cellar | MERGED→Shelve (snooze + pocket); semantic fermentation T2 | |
| Pulse Line | MERGED→curves + rhythm strip + leak scan | |
| Stranger Machine / Skim | CORE (Play lenses; Skim at full strength) | |
| Glassworks | CORE-lite (Journal); flinch/escrow T3 opt-in | Candor without surveillance-creep |
| Cutting Garden | MERGED→Cuts; semantic grafts T2 | |
| Firing / Glaze | MERGED→Lock Draft + Compile | |
| Altitude Dial | MERGED→concreteness stat; ladder worksheet T2 | |
| Sacrificial Draft, Hypnagogic Port, Laugh Organ, Ouija, Doppelgänger | DROP / DROP / T3 / T3 / T2 (Obvious Draft) | Novelties except the Doppelgänger, whose logic is genuinely sound |
| Op-log + snapshot DAG chassis | CORE, wholesale | The system's spine |
| V1/V2 split + control doctrine | ADOPTED as Tier 1 vs Tier 2 + Law 3 | The tiering *is* the feasibility doc's structure |

---

## 12. Implementation footing & risks

**Stack (recommendation, high level):** native-feel shell (Swift/AppKit Mac-first, or Tauri for cross-platform); piece-table text engine emitting op-log events; SQLite catalog + content-addressed blobs in an open bundle; local FTS index; NLP layer = tokenizer + lightweight POS tagger + published lexicons (concreteness norms, cliché corpus, filler/filter-word lists) + n-gram echo detection — all local, all deterministic; OS/neural TTS for playback; GPU-canvas timeline (virtualized); local ASR (whisper-class) deferred to Tier 1.5; AI strictly behind a provider interface, absent from the Tier 1 binary's UI except one settings pane.

**Top risks and their mitigations:**
1. *Timeline scope creep* — it is a shelf with five lane types, not an NLE. The ledger is the contract.
2. *Promise anchors drifting through heavy edits* — anchor via op-log span provenance (same bookkeeping as blame); degrade gracefully to "re-pin me" prompts.
3. *Runtime credibility* — always display as estimate; calibrate from the user's own Play sessions (Tier 1.5).
4. *Mode law friction* — some users will want squiggles; Law 3 is the product's identity, so hold the line but make sweeps one keystroke away.
5. *The Promise primitive failing to earn adoption* — it is the one novel interaction users must learn; onboarding plants the first promise for them in the template ("your opening line is a promise — what pays it off?").

---

## 13. What the studio refuses

- It never writes for you in Tier 1, and in Tier 2 it never moves first, never lands in the text, and never hides its rings.
- It never scores quality. Meters measure; proxies say so on the label.
- It never shows red ink you didn't ask for.
- It never deletes. Cuts, takes, and abandoned branches are permanent citizens.
- It has no streaks, badges, or points. The Journal states; it does not gamify.
- It invents no UI you haven't used for twenty years — except the three things only a writing studio can have: a manuscript you can **play**, a ledger of **promises** to the reader, and a version history that remembers **everything**.

*The blank page asks "what have you got?" The stranger on the bus with your book asks a harder question: "what happens next, and was it worth my hour?" TABLEREAD is the room where you get to hear their answer before they do.*
