# Deewan Writing Studio — Feature Functionality & UI Specification
*Re-scoped from TABLEREAD per the feature audit (`SYNTHESIS-union-and-verdict.md` §2.6). Same desktop shell, same Cold Read instruments, same three laws — pointed at the show's real corpus instead of mock novel data. This is the reference doc for deciding whether the studio is worth building; every feature below is described as it will actually look and behave.*

---

## 0. What changed, and why this document exists

The feature audit found that TABLEREAD, as planned, is a genuinely novel fiction-editor feature set (the Cold Read cluster) sitting on a chassis with no socket for Deewan's moat — the grounded, receipted, entity-canonical, audience-aware writing that is the actual reason this project exists. It kept Deewan's *method* (versioning, AI restraint, honest instruments) and dropped Deewan's *matter*. Separately, Katib's greenfield planning project independently arrived at the missing half: source-span lineage, recorded-read as a production spine, and the Arabic machinery a factual Sudanese-Arabic show actually needs.

This document re-scopes the studio: **keep every Cold Read instrument** (Write/Edit/Play, Promises, Threads, the Timeline shelf, Takes, Cuts, Versions, Play mode) and **wire the moat into it** as new binder items and new entries in the existing Passes panel — not a second app bolted alongside. Nothing below is invented from scratch; every feature is either already specced or already built somewhere in Deewan, already designed in Katib, or already in TABLEREAD's own Tier-1 plan. The job here was assembly, not invention.

**57 features**, organized into seven sections that mirror how a writer will actually move through the app: the spine they load into, the mode they draft in, the mode they shape in, the mode they perform in, what they ship, the Arabic layer running underneath all of it, and the cross-cutting plumbing that makes the rest trustworthy.

**How to read each entry:**
> **Feature name** — *ROI: High/Med · Mode/Location · Depends on: …*
> **What it does:** the functional behavior.
> **In the UI:** the panel, the controls, the interaction — what you'd see and click.
> **Conflict resolved / note:** only where relevant.

---

## 1. The spine — Episode model & corpus

Everything else in this document assumes a writer has opened an **Episode**, not a novel manuscript. The binder looks like this the moment a project is an Episode:

```
┌─────────────────────────┐
│ ▾ THIS WEEK'S EPISODE    │
│    Research doc          │
│    Script                │
│ ▾ Reference               │
│    Corpus (Ask · Search) │
│    Claims                │
│    Concordance            │
│ Entity Canon              │
│ Timeline                  │
│ Jokes & Bits               │
│ Inbox                     │
│ Cuts                      │
│ Versions                  │
└─────────────────────────┘
```

Everything under `Reference` and `Entity Canon`/`Timeline`/`Jokes & Bits` is new; everything else is TABLEREAD's binder, renamed and re-pointed.

> **Episode project (primary template)** — *ROI: High · Spine · Depends on: —*
> **What it does:** The project template a writer actually opens every week. An Episode is two first-class, linked documents — the **research doc** (imported or pasted source synthesis) and the **script** — kept distinct but connected, never collapsed into one file and never disconnected copies.
> **In the UI:** New Project offers three templates: **Episode** (top of the list, pre-selected), **Novel**, **Screenplay**. Choosing Episode opens a binder with both documents already present as siblings under the episode node; the toolbar's mode switcher and everything downstream (Timeline, Passes, Reference) operates against whichever document has focus, with the research doc opening read-mostly in the Reference panel and the script in the main editor.
> **Conflict resolved / note:** TABLEREAD's three templates were novel/screenplay/short — "episode," the only thing the owner produces weekly, did not exist. This is corrected per SYNTHESIS §2.6 recommendation 1.

> **Novel & Screenplay templates (secondary)** — *ROI: Med · Spine · Depends on: —*
> **What it does:** The original TABLEREAD templates remain, unchanged, for anyone drafting long-form prose or a Fountain screenplay outside the show.
> **In the UI:** Second and third options in New Project; a screenplay project swaps the editor for the Fountain surface and adds the Unfilmables/Playable-verb sweeps to the Passes panel. Nearly free to keep — same chassis, different defaults.

> **Anchor model — durable span identity** — *ROI: High · Spine (invisible infra, visible chip) · Depends on: —*
> **What it does:** Every block of text gets a stable, text-fingerprint anchor that survives edits, so anything attached to a passage (a claim, a Take, a Promise, an entity mention, a Cut's origin pointer) keeps pointing at the right place even after a heavy rewrite. On a heavy edit the anchor re-attaches automatically favoring continuity, never blocking the writer with a confirm modal.
> **In the UI:** Invisible in normal use. After a heavy rewrite touches an anchored span, a small amber **review chip** appears in the margin next to the affected block — click it to see what re-attached and confirm or re-pin by hand. This is the one piece of plumbing every other feature in this document quietly depends on.

> **Reference panel** — *ROI: High · Edit mode (toggle `⌥⌘R`) · Depends on: Anchor model*
> **What it does:** The corpus, beside the draft. A persistent, collapsible right-dock panel with three tabs — **Research** (the episode's research doc, aligned to the script), **Claims** (this episode's claim ledger, filtered), **Corpus** (Ask + Concordance across the whole archive) — replacing TABLEREAD's generic, corpus-blind Notes container.
> **In the UI:** A toolbar icon toggles the panel open/closed, Photoshop-palette style; each tab is a sub-panel with its own scroll. Selecting a span in the script highlights any linked research passage in the Research tab (see the lineage feature below); nothing in the panel writes to the draft — it is read-and-reference only, the corpus-panel discipline already live in Deewan's Workbench.
> **Conflict resolved / note:** This is the re-wiring SYNTHESIS §2.6 recommendation 2 calls for — the superseded `/studio` graft already did this; it's restoration, not invention.

> **The Reader — layered corpus document view** — *ROI: Med · Reference panel → Research tab · Depends on: Reference panel*
> **What it does:** An Arabic-first reading view of a research document with toggleable annotation layers (claim spans, entity mentions, prior annotations) and a version-compare mode.
> **In the UI:** Opens full-pane from the Research tab (double-click a source doc, or `⌘\` for the split view). A layer switcher along the top toggles claim highlights / entity highlights / annotation pins on and off, Lightroom-develop-module style; clicking a highlighted span jumps the Claims tab to that claim.

> **Ask mode — deterministic corpus Q&A** — *ROI: Med · Reference panel → Corpus tab · Depends on: Claims ledger, Concordance*
> **What it does:** A cited-answer search across the whole corpus, with an honest "not in the corpus" result when nothing supports the question — never a fabricated answer.
> **In the UI:** A search field at the top of the Corpus tab with a scope selector (this episode / whole archive / comments). Results render as short cited passages with a source chip per line, click-through to the originating document; an empty match state reads plainly *"Nothing in the corpus answers this — here's the closest related material"* rather than going silent.

> **Concordance — Arabic-normalized "said-before" search** — *ROI: High · Reference panel → Corpus tab, also invoked as a Pass (see §3) · Depends on: —*
> **What it does:** Full-text search across every document in the archive, tolerant of hamza/alef/tashkeel variation so a naive string match doesn't miss a real repeat. This is Deewan's single most load-bearing corpus feature and it is deterministic — it satisfies the studio's own Law 1 (honest instruments) as-is.
> **In the UI:** A search box in the Corpus tab, grouped results by episode with the matching line highlighted in context. The same engine also powers the on-demand "Said-before" Pass described in §3 — search it directly here, or run it against the whole current draft from the Passes panel.

---

## 2. Write mode — make text

Write mode's feature is absence: no meters, no passes, no timeline. This section is short by design, unchanged from TABLEREAD except that Quick Capture now files into an Episode's Inbox and the corpus never appears here — that discipline is what makes Edit mode's Passes trustworthy rather than naggy.

> **Text / Cards / Outline views** — *ROI: High · Write mode · Depends on: —*
> **What it does:** Three Scrivener-familiar views of the current binder selection — continuous prose (Text), a corkboard of scenes/sections (Cards), and a collapsible indented outline (Outline).
> **In the UI:** A three-way segmented control top-left of the editor. Cards renders each section as a draggable index card with a synopsis field; dragging reorders the script directly (text reflows, no NLE-style ripple ceremony) — a direct manipulation, not an Accept/Reject flow, per the owner's own D-031 ruling against gating reversible moves behind ceremony.

> **Focus Draft** — *ROI: Med · Write mode (`⇧⌘F`) · Depends on: —*
> **What it does:** Full-screen typewriter scroll with every checker dead and, optionally, deletions rationed. Everything produced here is stamped `rough` in the version log; compiling later asks *"This section was drafted rough and never revised. Include anyway?"*
> **In the UI:** One keystroke fills the screen with nothing but the cursor line centered; Escape returns to the normal window. A small grey `rough` tag sits in the section's margin afterward, visible only in Edit mode.

> **Quick Capture → Inbox** — *ROI: Med · Global hotkey + share sheet · Depends on: —*
> **What it does:** A mini capture window from anywhere in the OS; text, image, or a voice memo lands in the current episode's Inbox with an honest timestamp and source note — nothing more is inferred about it.
> **In the UI:** Global hotkey opens a small always-on-top capture bar. Captured items appear as cards in the binder's Inbox node; drag one onto a section to file it, or right-click → Shelve to snooze it (see §3).

> **Constraints** — *ROI: Low · Write mode, off by default · Depends on: —*
> **What it does:** A session word/runtime target and a banned-word list, enforced softly (a glow) or hard (the keystroke is refused).
> **In the UI:** A small popover from the runtime ticker; toggling "hard" changes the glow to an actual typing block, with a one-line reason shown on refusal.

---

## 3. Edit mode — shaping, grounded passes, Entity Canon, promises

Edit mode is the only place evaluation instruments exist, and even here nothing runs unbidden (Law 3). This is also where the moat lives: the deterministic Deewan passes join TABLEREAD's craft sweeps as more rows in the same Passes panel, and the Story Bible is replaced outright by the Entity Canon.

### 3.1 Structure & timeline

> **Timeline shelf — Threads as lanes** — *ROI: High · Edit mode, bottom shelf (`⌘T`) · Depends on: Anchor model*
> **What it does:** The manuscript as a horizontal strip, zoomable whole-episode to section. A **thread** is a saved filter (a tag, an entity, a recurring bit); scenes/sections containing it light up in that lane, and gaps are visible at a glance rather than flagged. Soloing a thread generates a filtered reading order, playable straight through in Play mode.
> **In the UI:** Collapsed by default; click or `⌘T` expands a Premiere-style shelf below the editor with toggleable lane rows. Right-click a tag/entity anywhere → "Add as thread lane." A solo button on each lane header dims everything else in the timeline and, if pressed again in Play mode, plays only that thread.

> **Promises — setup/payoff, open questions, withhold-the-reveal** — *ROI: High · Edit mode, Timeline lane + Inspector tab · Depends on: Anchor model*
> **What it does:** A typed link anchored to text ranges: **Setup→Payoff**, **Question→Answer**, **Reveal** (the audience learns X), **Withhold** (the audience must not learn X before point P). States: open / paid / slack / orphaned / leaking. A deterministic **leak check** scans the text before a reveal point for stems of the withheld fact.
> **In the UI:** A dedicated lane on the timeline shelf — arcs from plant to payoff, taut when paid, grey and slack when never paid, dangling when a payoff has no plant, a red tick where the leak scan finds a hit. Creating one: select a span, `⌘⌥P`, choose the type; the Inspector's Promises tab lists every promise touching the current selection.
> **Conflict resolved / note:** Generalized from TABLEREAD's fiction-only Chekhov-pin framing to an explainer show's actual shape — a teased statistic paid off two minutes later, a "we'll come back to why this matters" open question, a reveal the show deliberately withholds until the right beat. The cross-episode version (a promise made in one episode, paid in a later one — U151) is the same object with a wider scope selector, described under Timeline/date registry (§3.4).

> **Intent vs proxy curves** — *ROI: Med · Edit mode, Timeline lane · Depends on: —*
> **What it does:** The writer drags per-section intent handles (intended pacing/weight, 0–10) into a curve; a second, honestly-labeled proxy curve computed from sentence rhythm and information density overlays it. Divergence shades amber — somewhere to look, not a verdict.
> **In the UI:** A curve lane on the timeline shelf; drag a handle up or down on any section to set intent, the proxy line redraws underneath automatically after any edit. Hovering either line shows its exact value in a small tooltip.

> **Rhythm strip** — *ROI: Med · Edit mode, under the editor · Depends on: —*
> **What it does:** One vertical bar per sentence, sized by length. Monotony reads as a picket fence; a wall of long sentences reads as a wall — purely visual, no scoring.
> **In the UI:** A toggleable thin band directly under the editor text. Hover a bar to jump the caret to that sentence.

### 3.2 Entity Canon (replaces the Story Bible)

> **Entity Canon + per-episode dossier** — *ROI: High · Binder item, own page · Depends on: Anchor model, Concordance*
> **What it does:** A canonical page per real-world entity (person, place, institution, event) — canonical spelling, aliases, a mention index built from the whole archive, and a per-episode dossier of "what the show has already said about this entity."
> **In the UI:** `Entity Canon` in the binder opens a searchable table (type, mention count, episode count, sensitivity, curation state). Opening an entity shows its dossier: a chronological list of every past mention with episode/date/link, editable canonical fields at the top. While writing, typing a known entity name underlines it lightly (never red-inked); clicking the underline opens the dossier in a side sheet without leaving the draft.
> **Conflict resolved / note:** Replaces TABLEREAD's generic fiction Story Bible outright — one canon table, not two competing entity systems. Reserved by owner decision D-029 #6 as a named high-value build; the sharpest single loss the audit found.

> **Cross-episode contradiction strip** — *ROI: High · Draft canvas, top strip · Depends on: Entity Canon*
> **What it does:** On new research or a new draft, the show's own past statements about a mentioned entity are checked against what's being written now; contradictions surface as a strip on the current draft, machine-proposed and human-confirmed — never auto-adopted.
> **In the UI:** A thin strip above the editor appears only when a contradiction is detected (`Ep. 14 said the treaty was signed in 1972 — this draft says 1971`); click to see both passages side by side and either confirm the correction, dismiss with a reason, or open the entity dossier. Silent and absent when there's nothing to flag — never ambient noise.
> **Conflict resolved / note:** This is the studio's provenance-first, not verification-first line drawn explicitly: it flags *the show contradicting itself*, which is checkable and deterministic, and never adjudicates whether either statement is objectively true. `CLAUDE.md`'s prior note that "studio scope excludes contradiction-detection" mis-cited D-029 — the decision reserves exactly this feature; what's actually excluded is truth-verification (see §7).

> **Entity curation bench** — *ROI: Med · Entity Canon page · Depends on: Entity Canon*
> **What it does:** Merge two entities with a blast-radius preview, split one entity into two, deprecate-and-redirect a stale entry, or mark an entity sensitive.
> **In the UI:** Select two rows in the Entity Canon table → "Merge" opens a side-by-side compare sheet (pick which fields win per field, a reversal record is kept automatically); "Split" and "Deprecate" are per-row context-menu actions with a confirm sheet showing exactly what re-points where.

### 3.3 Passes panel — craft sweeps and the grounded moat

The Passes panel is TABLEREAD's single evaluation surface, unchanged in mechanism: every hit is *edit / flag / dismiss*, nothing runs unbidden, a dismissal never resurfaces on re-run. The moat is admitted here as more rows in the same panel — SYNTHESIS §2.6 recommendation 4's point that these deterministic, local, on-demand checks satisfy Tier-1's own admission rule as well as anything already in it.

> **Craft sweeps — Filler / Echoes / Clichés / Filter-words** — *ROI: Med · Passes panel · Depends on: —*
> **What it does:** Four built-in deterministic sweeps kept from TABLEREAD: crutch-word matches, repeated words/phrases ranked by burstiness, corpus-matched clichés, and the saw/felt/realized filter-word residue.
> **In the UI:** Each is a button in the Passes panel; running one paints a temporary highlight layer over the draft plus a worklist in the panel with one row per hit, each row *edit / flag / dismiss*.

> **Leak check** — *ROI: Med · Passes panel · Depends on: Promises*
> **What it does:** Scans the text before every Reveal/Withhold point for stems of the withheld fact.
> **In the UI:** A Passes panel button; results land as red ticks directly on the Promises lane (§3.1) as well as a worklist entry naming the exact stray line.

> **Said-before pass** — *ROI: High · Passes panel · Depends on: Concordance*
> **What it does:** Runs the whole draft against the Arabic-normalized concordance and flags any line the show has already said, near-verbatim, in a past episode — repetition as something to see and choose, not an error.
> **In the UI:** A Passes panel button; each hit shows the draft line beside the matching past line with the episode/date, and *edit / flag / dismiss* — dismissing a genuinely intentional callback keeps it from resurfacing.

> **Number-check pass** — *ROI: High · Passes panel · Depends on: Reference panel (research doc)*
> **What it does:** A numeric near-miss detector comparing every number in the draft against the research doc — "typo insurance, not a verification bureaucracy" (6,870 vs 6,780 flagged; genuinely different numbers left alone).
> **In the UI:** Passes panel button; each hit shows the draft's number and the research doc's number side by side with a jump-to-source link, dismissable per item.

> **Coverage & unused-research pass** — *ROI: High · Passes panel · Depends on: Reference panel (research doc)*
> **What it does:** Two readings of the same alignment: which research points made it into the script (coverage), and a corpus-wide ranked backlog of research that never aired on any episode — a ready-made ideas backlog, not just a warning.
> **In the UI:** Passes panel button opens a split worklist — "Used" and "Unused" — each research point as a row with a jump-to-source and jump-to-script link where applicable; the Unused list is separately reachable from the Reference panel's Corpus tab as a standing backlog view, sortable by age and topic.

> **Sourcing-status pass** — *ROI: High · Passes panel · Depends on: Claims ledger*
> **What it does:** Flags every claim in the draft by its sourcing status — "rests on an opinion source," "no source yet," "single-source" — distinct from adjudicating whether the claim is true. This is the reconcilable middle the studio commits to: provenance visible, verdicts refused.
> **In the UI:** Passes panel button; hits render as a small colored dot in the margin next to the sentence (not a red squiggle), with a status label on hover; clicking opens the claim's Why panel (see Claims ledger, §3.4) to see the actual source.
> **Conflict resolved / note:** This is the line the studio holds explicitly: sourcing-*status* ships, truth-*verification* stays excluded (see §7 Deferred/excluded).

> **Entity contradiction pass** — *ROI: High · Passes panel · Depends on: Entity Canon*
> **What it does:** The on-demand version of the contradiction strip (§3.2) — run it deliberately across the whole draft rather than waiting for the ambient strip to fire.
> **In the UI:** Passes panel button; results feed the same worklist pattern, each hit linking to the entity dossier.

> **Audience passes (comment-driven)** — *ROI: High · Passes panel / Reference panel · Depends on: Comment ingestion (episode record)*
> **What it does:** Five deterministic-and-AI comment-mining passes — theme clustering, mailbag (best unanswered questions), audience corner (comments worth addressing on air), a misunderstanding detector, and a debate map of the real argument positions in the comments — run against the draft in progress.
> **In the UI:** Grouped under one "Audience" disclosure row in the Passes panel; running any one opens a worklist card per finding with the comment quoted, jump-to-comment-thread, and *use this / dismiss*.
> **Conflict resolved / note:** D-029 #1 kept audience memory *out* of the writing surface as an ambient sidebar (stats + passes lived only on the episode record). The audit found these "directly feed writing" and worth reinstating. The resolution: they're admitted strictly as on-demand Passes-panel entries, never an always-visible widget — satisfying both the no-ambient-clutter rule and the finding that they belong within reach while drafting.

> **Jokes/bits match pass** — *ROI: Med · Passes panel · Depends on: Jokes & bits registry*
> **What it does:** Matches the current research against the standing jokes/bits library, surfacing recurring bits or callbacks the research makes newly relevant.
> **In the UI:** Passes panel button; hits show the bit text and its last-used episode with a cooldown indicator (see §3.4), one click inserts it as a Take at the cursor rather than directly into the draft.

### 3.4 Claims, lineage & registries

> **Claims ledger + receipt chain** — *ROI: High · Reference panel → Claims tab, also a standalone Library page · Depends on: Reference panel*
> **What it does:** Every factual statement the show has made, provenance-tagged: type, sourcing status, source, and a receipt chain — Line → Claim → Source segment → archived snapshot — with every hop a live link and broken hops shown honestly rather than hidden.
> **In the UI:** The Claims tab lists this episode's claims as rows (statement, status chip, source); clicking a row opens a **Why panel** — a drawer showing the full chain with each hop clickable, a broken hop rendered in grey with the plain-language reason it broke ("source URL no longer resolves") rather than silently omitted. A full-screen Claims library (all episodes) is reachable from the binder for cross-episode browsing.
> **Conflict resolved / note:** Provenance, not verification — the ledger records what a claim rests on and whether the chain holds, never a truth verdict.

> **Source-span → script-span lineage (drawn connector)** — *ROI: High · Reference panel + editor, split view · Depends on: Reference panel, Anchor model*
> **What it does:** An explicit, inspectable link from a research passage to the exact sentence or paragraph it produced — created as a byproduct of using the passage, never a separate administrative step.
> **In the UI:** With the Reference panel's Research tab open beside the editor, highlighting a passage in the research doc and dragging it onto a script span (or selecting a script span and clicking "Link source" in the floating selection toolbar) draws a visible curved connector line between the two panes — independently named the single best idea in the Katib corpus. Selecting either end highlights the other; a small chain-link icon sits in the script's margin wherever a link exists, clicking it re-draws the connector.

> **Jokes & bits registry** — *ROI: High · Binder item, own page · Depends on: —*
> **What it does:** An owner-curated flat store of jokes, catchphrases, sensitivities, personas, and visual gags with fast capture, plus a fresh/active/resting/retired state machine, per-episode and per-entry cooldown rules, and an audience-quoted-back sparkline showing when a bit actually landed.
> **In the UI:** `Jokes & Bits` in the binder opens a card grid (Photoshop-swatches style), one card per entry with its kind icon, last-used episode, and a small sparkline of comment mentions since it aired. A cooldown-active entry shows a greyed countdown badge; fast-capture is a single hotkey from anywhere that adds a new card without leaving the draft.

> **Timeline / date registry (explorer)** — *ROI: High · Binder item, own page · Depends on: Entity Canon*
> **What it does:** Every dated event across the whole show's history merged into one chronology, with a normalization trace showing how a raw date string («١٩٦٤») resolved to a normalized value (`1964-10, precision: month`) and conflicts surfaced when two episodes disagree.
> **In the UI:** `Timeline` in the binder opens a horizontal era-banded chronology (swimlanes by decade/era); each event is a card with its normalization trace on hover, a precision chip (year/month/day), and links to every episode that mentions it. Filterable by entity, era, or "disputed only."
> **Conflict resolved / note:** High-ROI specifically for a history show; TABLEREAD's own "Timeline" is a playback ruler (§4), a different object entirely — no naming collision in the shipped product since one lives in the binder and the other is the Play-mode scrubber.

### 3.5 Takes, Cuts & Annotations

> **Takes** — *ROI: Med · Editor margin (`⌘⌥T`) · Depends on: Anchor model*
> **What it does:** Alternate versions of a span stacked per anchor; exactly one is active at a time, cycled in place to preview in context.
> **In the UI:** `⌘⌥T` on a selection starts a new take; a small margin chevron marks a stacked paragraph, clicking cycles through alternates live in the draft. The inactive ones wait forever — nothing is lost by trying a line four ways.

> **Cuts tray** — *ROI: Med · Binder item + `⌘⌫` · Depends on: Anchor model*
> **What it does:** Text removed to a no-trash tray, carrying its origin pointer, timestamp, and tags — searchable and draggable back into any draft.
> **In the UI:** `⌘⌫` on a selection cuts-to-tray with a fast slide animation; the tray itself is a searchable/filterable list in the binder, drag any row back into the editor at the cursor.

> **Annotations & flags** — *ROI: Med · Editor margin + filterable list · Depends on: —*
> **What it does:** Colored flags (`fix / fact-check / keep / kill?`) and margin notes, plus Play-mode grease-pencil notes, in one global filterable list — the revision to-do list.
> **In the UI:** Right-click a selection → flag type, or type a margin note directly; a dedicated Annotations panel lists every open flag across the episode, click-to-jump, filterable by type.

> **Shelve** — *ROI: Low · Binder context menu · Depends on: —*
> **What it does:** Snooze a piece of material until a wake date; it leaves every list and returns to the Inbox on schedule, carrying anything clipped to it meanwhile.
> **In the UI:** Right-click any binder item → "Shelve until —", a date picker sheet. Shelved items are greyed in place until their wake date, then reappear in the Inbox with a small "welcome back" badge.

---

## 4. Play mode — performing: runtime, record-a-read, the announcer

The keystone mode, unchanged in spirit from TABLEREAD, extended so a recorded read produces the timing/pronunciation/caption spine the show's real production needs — not just a coarse waveform.

> **The Read — auto-scroll playback + lenses** — *ROI: High · Play mode (`Space`) · Depends on: —*
> **What it does:** Auto-scrolling playback at a chosen tempo, current line gently highlighted; optional narrator voice (OS/neural TTS), including a "stranger voice" mode that randomizes voice and emphasis so the writer hears the words, not their own intended delivery. Typeset lenses (Manuscript/Paperback/Phone/Magazine) re-render the text as the world will actually meet it before playing.
> **In the UI:** Press Play to enter a pre-roll sheet (lens + tempo + voice chooser), then the manuscript scrolls itself with J/K/L shuttle and loop-a-selection to replay a troublesome passage. No editing exists in this mode — witnessing only.

> **The Skim lens** — *ROI: Med · Play mode, lens chooser · Depends on: —*
> **What it does:** Renders only what a tired reader/viewer's eyes actually land on — first lines, bolded spans, the ending — kept at full strength because it's deterministic and cheap.
> **In the UI:** One lens option in the pre-roll sheet; the draft re-renders showing only the skim path, everything else greyed to near-invisibility — the writer's actual labor exposure, made visible in one click.

> **Grease pencil** — *ROI: Low · Play mode, one key · Depends on: —*
> **What it does:** Drops a flag at the playhead without stopping playback; a second key records a five-second voice note.
> **In the UI:** One keystroke during playback; the flag lands in the global Annotations list, waiting in Edit mode when the read ends.

> **Record-a-read → timing/pronunciation/caption spine** — *ROI: High · Play mode · Depends on: Publish pack (§5)*
> **What it does:** Record yourself reading the script aloud; the waveform sits under the text afterward, aligned per paragraph, with silence/stumble detection marking trouble spots. Upgraded past TABLEREAD's coarse capture: the recorded read becomes the base for measured segment duration, a pronunciation capture per foreign name, and the caption timing base — one recording, three downstream production uses.
> **In the UI:** A record button in the Play-mode toolbar; after recording, the waveform renders under each paragraph with amber stumble bumps at detected trip points. A "Use as timing base" action in the recording's context menu feeds the measured durations into the Publish pack's caption/autocue timing (§5) instead of the estimated tempo model.
> **Conflict resolved / note:** TABLEREAD ships only coarse alignment; Katib's audit named this the highest value-to-cost idea in its whole corpus, so the studio ships the upgraded version directly rather than deferring the timing/caption half.

> **Thread solo playback** — *ROI: Low · Play mode · Depends on: Timeline shelf threads*
> **What it does:** Plays one thread straight through — every section tagged to a given entity or motif, in order, nothing else.
> **In the UI:** The solo button on a Timeline-shelf lane (§3.1), pressed while in Play mode, filters playback to that thread only; a small lane-name badge stays visible in the Play-mode toolbar for the duration.

> **End-of-read report** — *ROI: Low · Play mode, on stop · Depends on: —*
> **What it does:** Time taken, where you paused or looped, flags dropped — saved to a private session Journal. Deliberately not a simulated boredom meter; the honest instrument is the writer's own captured attention.
> **In the UI:** A summary sheet appears when playback ends or is stopped early, with a one-line runtime/flags/loops readout and a link into the Journal (a private, local-only stats page, never leaving the machine).

---

## 5. Publish — the show's real outputs

TABLEREAD's Compile sheet, re-pointed at what the show actually ships every week instead of Shunn-manuscript formatting.

> **Compile + Preflight** — *ROI: Med · Toolbar, Compile sheet · Depends on: —*
> **What it does:** Export presets picker; Preflight optionally runs chosen Passes before export and shows the report, including a warning if any section is still `rough`-stamped.
> **In the UI:** A standard sheet, Scrivener-familiar — preset list on the left, live preview on the right, "Run preflight" checkbox at the bottom that expands into a pass-selection list.

> **Publish pack — autocue, captions, chapters, description block** — *ROI: High · Compile sheet, new preset group · Depends on: Bidi content engine (§6), Record-a-read timing*
> **What it does:** One derived bundle no competitor tool produces: RTL teleprompter/autocue copy with glyph-width-limited line breaks and bidi isolates around embedded Latin runs; Arabic-constrained timed captions (cps/cpl limits respected); platform-rule-compliant chapters (first at 00:00, minimum count and duration); and a description source block — the ~20 published sources derived straight from the script's own source links.
> **In the UI:** A dedicated "Publish pack" entry in the Compile sheet's preset list; selecting it shows four sub-toggles (Autocue / Captions / Chapters / Description sources), each with its own live preview pane, generated together in one export pass and packaged into one folder.

> **Production sheet & deliverables** — *ROI: High · Compile sheet · Depends on: —*
> **What it does:** The weekly outputs the show already uses: a production-sheet `.docx` (sections + delivery directions, quote cards, pronunciation guide, asset list, chapters, packaging notes), plus plain transcript exports in Arabic and English.
> **In the UI:** Another Compile preset; generates a formatted `.docx` and `.txt`/`.txt?lang=en` pair in one action. Every pass result that feeds it (pronunciation guide, quote cards, asset list) is copy-to-clipboard from its own Passes-panel worklist as well, so nothing is locked behind a full export.

> **Quote/evidence sheet** — *ROI: Med · Compile sheet · Depends on: Claims ledger, source lineage*
> **What it does:** A fact-checker-style annotated export where every statement is tied to its backing source — derived entirely from links the writer already made while drafting, no extra work.
> **In the UI:** A Compile preset that walks the receipt chain (§3.4) for every claim in the script and lays it out as a two-column sheet: statement / source-and-locator.

> **Stale-output tracking & guard** — *ROI: Med · Compile sheet, badge on derived files · Depends on: —*
> **What it does:** Any derived output (autocue, captions, production sheet) visibly goes stale the moment the underlying script changes — it is never silently presented as current.
> **In the UI:** A small amber "stale since [edit]" badge appears on a previously-exported item in the Compile sheet's history list; re-running the export clears it. Exporting a deliberately older revision is allowed but requires an explicit "export this stale version anyway" confirmation, never a silent default.

---

## 6. Arabic/dialect layer

English-first UI chrome (D-028) throughout — every menu, button, and panel label in this document is English. What runs underneath is a full Arabic-content and bidi engine, because the editor, the Reader, and the autocue all have to actually handle Sudanese-dialect Arabic prose correctly, not just display it.

> **Bidi content engine** — *ROI: High · Everywhere content is edited or read · Depends on: —*
> **What it does:** Each content block is independently directioned — its own `dir` attribute and an isolated bidi context — so one paragraph's direction never leaks into its neighbor; embedded opposite-direction runs (an English name inside Arabic prose) are wrapped and isolated individually. Text is always stored and edited in logical order; nothing is silently reordered. All layout uses CSS logical properties (`margin-inline-start`, `text-align: start`) rather than hardcoded left/right, so a status dot, an ordinal, or an action row never disagrees about which edge leads between two views of the same content.
> **In the UI:** Invisible when it's working — Arabic paragraphs simply read right-to-left with English names/URLs sitting correctly embedded and un-mangled inside them, in the editor, the Reader, the Reference panel, and the autocue alike. A configurable **language profile** (preserve-as-entered by default) governs paragraph direction and embedded-run policy, reachable from Settings.

> **Formal-quotation exact-string protection** — *ROI: Med · Editor, on any marked quotation · Depends on: Bidi content engine*
> **What it does:** A protected quotation survives edits, moves, undo, clipboard, and export byte/codepoint-exact, compared under Unicode **canonical equivalence** (not a raw hash) so two legitimately different typing orders of the same diacritic cluster are correctly recognized as identical rather than falsely flagged as corrupted.
> **In the UI:** Selecting a passage and marking it "Exact quotation" locks it visually (a subtle border) and tracks it; if a paste or an outside edit genuinely changes it, a small warning names the specific character cluster that changed rather than a blanket "quote corrupted" flag.

> **Dialect / register / numeral / calendar profiles** — *ROI: Med · Settings → Show profile · Depends on: Bidi content engine*
> **What it does:** Labelled, writer-chosen profiles for register (fusha ↔ Sudanese dialect), numeral family (Arabic-Indic / Eastern / preserve-as-entered), and date/calendar convention (Hijri-secondary, regional month names) — never a hardcoded product default, and model output can never itself claim dialect authenticity.
> **In the UI:** A Show Profile settings page with a dropdown per axis; changing a profile always previews the affected paragraphs and requires explicit accept, never a silent rewrite on switch.

> **Per-show lexicon & transliteration ledger** — *ROI: High · Settings / Reference panel · Depends on: —*
> **What it does:** Grows from the writer's own accepted spellings — a consistency (not correctness) check for foreign-name transliteration across the whole series, and a place that suppresses "corrections" toward Modern Standard Arabic on legitimate dialect spellings.
> **In the UI:** A searchable ledger table (foreign name → accepted transliteration → episodes used); typing a name the ledger recognizes with a different spelling than before shows a gentle inline suggestion, never a red underline, with "use ledger spelling" / "add this as a new accepted spelling" as the only two options.

> **Arabic-correct duration estimation** — *ROI: Med · Runtime ticker, everywhere runtime is shown · Depends on: —*
> **What it does:** Estimates reading/speaking duration from characters and syllables rather than whitespace-token word count (which under-counts Arabic, where clitics inflate the token/word ratio), calibrated against the show's own aired episode durations.
> **In the UI:** No separate UI — the runtime ticker (`14,200 words · 59 min`) simply reads correctly for Arabic content everywhere it appears (Write-mode toolbar, Timeline shelf, Compile preflight).

---

## 7. Cross-cutting — versions, cuts, takes, command palette

The plumbing that makes every claim above credible: nothing above is worth building without an honest, recoverable history underneath it.

> **Versions graph** — *ROI: High · Binder item · Depends on: Anchor model*
> **What it does:** The whole project sits on an append-only operation log + content-addressed snapshot DAG — the same chassis that makes Versions, Cuts, Takes, and every provenance link in this document nearly free. A **Locked Draft** is a named immutable milestone with a stored report card (runtime, promise states, pass summaries — a record, never a grade); branch from any node, compare with inline diff or an onion-skin ghost overlay.
> **In the UI:** `Versions` in the binder opens a graph view — nodes are snapshots, branches fork visually. "Lock Draft" prompts for a name and freezes a report card beside it; selecting any two nodes offers Compare (inline diff) or Onion-skin (ghost overlay in the editor itself).

> **Command palette** — *ROI: Med · `⌘K`, anywhere · Depends on: —*
> **What it does:** Search plus commands across the whole app — objects, routes, pass invocations — in one box.
> **In the UI:** `⌘K` from anywhere opens a centered palette; typing filters live across a typed/grouped result list (episodes, entities, claims, commands), Enter jumps or executes.

> **Aired-revision anchor (`published_as`)** — *ROI: Med · Versions graph, per-node badge · Depends on: Versions graph*
> **What it does:** Records which exact stored version actually went to air — platform, URL, datetime — the basis for any later correction or post-air comparison.
> **In the UI:** A small "Aired" badge on the relevant node in the Versions graph, set via a right-click action once a video URL exists on the episode record; hovering shows the platform link and air date.

> **AI doctrine — pull-only, labeled, dismissable** — *ROI: High (governs everything) · Cross-cutting posture, Settings pane · Depends on: —*
> **What it does:** Every AI-touched surface in this document — the audience passes, the leak check's grounded variants, any future Tier-2 layer — follows one rule: AI never moves first, every output is labeled and editable, every dismissal is remembered and never resurrected on re-run.
> **In the UI:** One Settings pane prints the doctrine in plain language; every AI-produced card anywhere in the app carries a small "AI" chip with model/cost metadata and an "Edited" chip once touched by hand — the same enforcement point Deewan already ships, extended to the whole studio rather than reinvented per feature.

> **Audit trail — journal & decision records** — *ROI: Med · `/ops`-style panel, reachable from Settings · Depends on: —*
> **What it does:** Every state change in the app — a save, a merge, a dismissal, a lock — is one auditable decision record in an append-only journal; nothing is silently mutated.
> **In the UI:** A low-traffic Activity panel (human-readable "what happened" feed) plus a raw Journal view for anyone who wants the underlying event log; neither is in the writer's daily path, both are one click away from Settings.

> **Settings — tempo calibration, backups, show profile** — *ROI: Low · Settings window · Depends on: —*
> **What it does:** Reading-tempo calibration from the writer's own Play sessions, appearance, shortcuts, and backups with verify-by-rehash and a one-click restore.
> **In the UI:** A standard tabbed Settings window; the Backups tab lists snapshots with a "Verify" action (re-hashes against the manifest) and a "Restore" action gated behind a one-click confirm-and-warn sheet, closing the one safety-net gap the audit flagged (D-029 #9).

---

## Conflicts resolved

1. **Provenance-first, not verification-first.** Sourcing-status (§3.3), receipts (§3.4), and lineage (§3.4) all ship; the truth-adjudication epistemology (evidence-state chips like "established/contested," a verification-state taxonomy) stays excluded — it was ruled dead before the studio existed, separately from and earlier than the Entity Canon decision. `CLAUDE.md`'s prior note conflating the two is corrected: D-029 #6 *reserves* entity-contradiction catching (§3.2); it does not exclude it.
2. **One entity system, not two.** The Entity Canon (§3.2) replaces TABLEREAD's fiction Story Bible outright — same mention-index mechanic, pointed at the show's real people and places instead of invented characters.
3. **Promises generalized.** Setup→Payoff / Question→Answer / Reveal / Withhold (§3.1) is reframed from a fiction-craft primitive to an explainer show's actual shape: a teased number paid off later, an open thread carried across episodes, a reveal deliberately withheld until the right beat.
4. **Episode is primary; Novel/Screenplay are secondary.** Both remain (§1) — nearly free once the chassis exists — but the template a writer opens by default is the one they actually use every week.
5. **English-first chrome, Arabic content.** Every UI label in this document is English (D-028); §6 describes, concretely, how the editor, the Reader, and the autocue still handle Arabic and bidi correctly underneath that chrome.
6. **Audience passes reconciled with D-029 #1.** The prior ruling kept audience memory out of the writing surface as an *ambient* sidebar; this spec keeps that letter — no always-visible widget — while admitting the five comment-driven passes as strictly on-demand Passes-panel entries (§3.3), honoring the audit's finding that they directly feed writing.

## Deferred / excluded (and why)

- **AI-heavy T2/T3 gimmicks** — the Obvious Draft/Doppelgänger, The House, the Reader-Drift boredom simulator, the Recast Test, Blueprint Mirror, Geography Keeper, Angles multicam, Darkroom layers/masks, the Collider/Prism/Ferryman/Mutation Deck, Hypnagogic Port, Sacrificial Draft, Laugh Organ, Ouija Compile, Quantize, Weathervane, the full per-character Knowing matrix. None are deterministic/local/buildable-now by the studio's own Tier-1 rule, several are gimmick-prone, and most are fiction-specific with low relevance to a factual explainer show.
- **English-only craft lexicons** — Brysbaert concreteness norms, an English cliché corpus. Ship the sweep *architecture* now; an Arabic-equivalent word-list is a follow-up, not a blocker, and these sweeps remain usable as-is for the secondary Novel/Screenplay templates.
- **Verification-state epistemology** — a truth taxonomy, evidence-state grading ("established/contested"), correction-propagation-as-verdict. Ruled dead before the studio existed; reintroducing it would violate the provenance-not-verification line drawn in Conflict 1 above.
- **Full multi-user editorial ceremony** — the Gate Board, two-key lock, override ceremony, Decision Queue, role/authority map. Already cut in Deewan as over-built for a one-to-two-person show; excluded here for the same reason.
- **The Bible curation shrine** — the full twelve-asset compounding Bible (Voice Fingerprint, Avoidance Register, Craft Priors, quarterly bundles, curation rituals). Cut in Deewan as a "curation shrine" that competed for attention without paying for itself; its genuinely useful pieces (jokes/bits, Entity Canon, timeline, lexicon) are included individually above.
- **The Planning engine** — topic-pool scoring, Coverage Map treemap, demand-aware planning. Cut in Deewan as "theater"; this is upstream of the writing surface (what to write about, not how) and out of scope for a *writing* studio spec.
- **Pure-fiction-only instruments** — Unfilmables/Playable-verb sweeps and Held Beats remain, but only as Screenplay-template extras (§1), never primary-path features for the Episode template.
- **Telegram capture, multi-show tenancy, WebAuthn/public exposure** — real Deewan roadmap items, but orthogonal to "what does the writing studio look like" and excluded from this spec on scope grounds, not merit grounds.
