# Long-video (YouTube) project — end-to-end build plan (WORKING)

**Status: WORKING DRAFT — not authority.** The coherent design + coverage ledger + phase prompts for making a
complete long-video (YouTube) project inside Katib Studio, end to end, as ONE environment. `roadmap.md`/ADRs/
`FEATURE-REGISTER.md` remain authority; this is a grounded proposal. Rewritten 2026-08-16 (v3) to the
**project-tree environment** and reconciled with the **shipped rooms work** (see §0b).

---

## 0. The laws this must obey (non-negotiable)

- **No AI, no text generation, no judgment.** The studio HOLDS what the writer writes and DERIVES structure
  mechanically. Never generates, scores, judges, or checks whether things "match." (Charter anti-goals; ADR 0004.)
- **Honest, plainly-labeled values only.** Counts/durations are neutral facts, never verdicts.
- **One continuous page; non-modal; nothing lost; reversible.** (ADR 0003.)
- **Data-driven.** Project types, document formats, structure templates, preview frames, deliverable specs,
  platform limits, publish recipes are DATA (packs), never hardcoded. (ADR 0002.)
- **English + Arabic content with real bidi; output to ANY language** (target is the writer's choice, RTL correct).
- **ONE environment, not patches.** Every capability is a node in one project tree that opens into a view — one
  interaction model, one type system, one publish. No bolted-on panels, **no top mode-tabs.**
- **Desktop-app chrome conventions.** Actions (New · Open · Save a version · Export · Publish) live in the **File
  menu**, not as prominent buttons. **Autosave** is continuous (the studio already persists + crash-backs-up); a
  quiet "Saved" in the status bar is the only save affordance; explicit checkpoints = "Save a version."
- **Researched before designed.** Every UI choice cites a real tool (§4) or a verified code fact (§4f).
- **Studio makes words/data/specs, NOT visual designs.** It previews thumbnails/cards/lower-thirds; it never
  designs or exports the image.
- **Reuse; retire deliberately.** Reuse the editor, anchors, marks, links, versions, export, `.ktb`. The one thing
  this plan RETIRES is the shipped rooms bar (§0b) — done by an explicit superseding ADR, coordinated, never a
  silent overwrite.

## 0a. Locked decisions (owner, 2026-08-16)

- A long-video is a **PROJECT you open and work inside**; the **script is one document inside it**.
- Projects have a **type** (data; "Long video" is one) that seeds documents, nodes, deliverables, publish recipe.
- Navigation = a **left collapsible project tree**. Clicking a node opens its view; clicking a leaf (comment,
  short-candidate, cut) **jumps + pulses** it in place. **No top room/tab bar.**
- **Save/Export/Publish are File-menu items; work autosaves.** No Save/Publish buttons in the chrome.
- **Reel = Short.** Unified: **marked candidates in the script ("Shorts to cut") → a Short document.** UI word is
  "Short"; the internal code id stays `reel` (don't rename symbols). "Reel" is only an Instagram alias.
- **Rename the `long-video` document Format → "Video script"** so "Long video" cleanly means the *project*.
- Title/thumbnail options: **unlimited, default 3, mark your pick, nothing deleted.** Live counts + color at limits.
- **Preview** = fixed realistic destination frame with slots for your text; a mirror that **never exports**.
- **Publish** = a File-menu action producing a clean ZIP of the OUT nodes; internal nodes stay internal; per-node
  toggle.
- Built for **you + maybe one trusted person** — no collaboration/rights/multi-user machinery.
- **Resolved as recommended (flagged, not silently assumed):** per-document nesting of Comments/Shorts-to-cut/
  Cuts/Versions under each document; the "Video script" rename; the OUT/INTERNAL publish split.

## 0b. Reconciliation with the SHIPPED rooms work (verified 2026-08-16 — this supersedes the earlier framing)

An earlier answer in this ledger (rooms model, "A1 = YES") was **built and accepted while this conversation
evolved past it.** Verified ground truth:
- **ADR 0022 "A rooms layer over the workspace" is Accepted (2026-08-16)** and cites *this file* as its basis.
- Code is in the working tree (uncommitted): `apps/studio/src/app/RoomBar.tsx`, `RoomScaffold.tsx`, `RoomShell.tsx`,
  `PromiseStrip.tsx`, `rooms.ts`, `rooms.css`; `AppShell.tsx` wires `RoomScaffold` into the editor branch.
- `roadmap.md` marks "Phase 1 — Rooms shell [x] done"; `NOW.md` names "Package room" as next.

The owner has since chosen the **project-tree** over the **top room bar** (2026-08-16: "a row under the menu bar…
vibe code… the project tree is how you move"). Therefore this plan **supersedes ADR 0022** and replaces the room
bar with the project-tree navigator.

**Two consequences, both handled in Phase 1 (§7):**
1. This is **not** "one narrow ADR." It is **two contracts:** (a) supersede ADR 0012/0016's "a project is a library
   shelf, never something you are inside" rule → "a workspace you open"; and (b) **supersede ADR 0022** and rework
   the room-bar code out (retiring `RoomBar`/`rooms.ts`/`RoomScaffold`/`RoomShell`, reverting the `AppShell` swap;
   the shipped `PromiseStrip` is KEPT and reused for the pinned promise).
2. **Retirement cleared** (owner, 2026-08-16: "i don't care about room"). Retire the room-bar work freely in
   Phase 1; keep `PromiseStrip`. If a concurrent session's edits collide in those files, resolve toward retiring
   the bar.

**Phase-numbering:** `roadmap.md`'s "Phase 1 — Rooms shell" is superseded. This plan's Phase 1 (§7) REPLACES it and
must update `roadmap.md`/`NOW.md`/ADR 0022 in the same commit.

---

## 1. THE ENVIRONMENT (the one coherent whole)

**A long-video project is a typed PROJECT you open and work inside.** One steady screen; the left tree is the
navigation; the middle shows whatever you clicked; the right Inspector shows its details. No top tabs.

### 1.1 First-use flow
1. Open Katib → **Library** → **New project** (File ▸ New), choose a **type** ("Long video"; data-driven).
2. The project opens; you land on its **Script** in the existing editor. Work **autosaves**. No setup form.
3. The left **project tree** is how you move around the whole video.
4. **File ▸ Publish** exports a clean ZIP of the output nodes.

### 1.2 The project tree (per-document things nest under their document)
```
PROJECT  "Why Chernobyl Exploded"            type: Long video (YouTube)
├─ Brief                                      → Brief view
├─ Documents
│   ├─ Script            (format: Video script)                  → editor  [default landing]
│   │   ├─ Comments      → list; click one = jump + pulse in the script
│   │   ├─ Shorts to cut → marked short-candidates; click = jump + pulse   (code id: reel)
│   │   ├─ Cuts          → removed sections, restorable
│   │   └─ Versions      → saved snapshots / compare
│   ├─ Short "2 a.m. test"  (format: Short)                      → editor   (promoted from a candidate, later)
│   └─ Newsletter          (format: Newsletter)                  → editor
├─ Materials                                  → research & sources (shared); shows used-vs-unused
├─ Packaging                                  → Package view (title/thumbnail/description/chapters/tags/pinned)
└─ Deliverables                               → derived from the Script
    ├─ Shot list · On-screen text · Quote cards · Captions · Pronunciation
    ├─ Shorts export        (the "Shorts to cut" candidates, as a list to hand off)
    └─ Editor handoff view  (read-only script + all deliverables)
```
`Publish` is a **File-menu action** on the project, not a tree node (§1.7). Save-a-version, Export, New, Open are
also File-menu items. The chrome shows only the menu bar + project name; a quiet "Saved" sits in the status bar.

### 1.3 Two click behaviors ("opens in place / pulses")
- **Primary node** (a document, Brief, Packaging, a Deliverable): the **middle swaps** to its view. Left tree +
  right Inspector persist; the Shelf/timeline shows only for the Script.
- **Leaf locator** (a comment, a short-candidate, a cut): **jump + pulse** it where it lives (usually the Script);
  it does not take over the middle. (Reuses the existing jump/anchor machinery.)

### 1.4 Type vs. format (three clean levels)
- **Project type** = the production kind ("Long video"): a data template declaring starting document(s) + formats,
  root nodes, the deliverable set, and the publish recipe.
- **Document format** = a document's writing surface: **"Video script"** (renamed from `long-video`), "Short",
  "Newsletter".
- A *Long video project* contains a *Script document* in the *Video-script format*.

### 1.5 Reel = Short, unified (two stages, one name)
- In the Script you **mark clip-candidates** ("→ Short") → the **"Shorts to cut"** list. (Internal code id stays
  `reel`; only the UI label changes.)
- Later you may **promote a candidate into a Short document** (own tight script + hook/caption). *(Auto-promote is
  a later phase; adding a blank Short works now.)*

### 1.6 Adding documents & empty state
- **File ▸ Add document** (or a "+" by Documents) adds a blank Script/Short/Newsletter (pick format). Auto-derive
  (repurpose) is deferred.
- New "Long video" project: tree shows Brief (empty), Script (seeded with the Hook/Context/Payoff/CTA skeleton),
  Materials/Packaging/Deliverables (present, fill as you write). You land in the Script writing immediately.

### 1.7 Publish (File ▸ Publish) = the tree's OUT nodes → a clean ZIP
```
Why-Chernobyl-Exploded/
├─ 00-START-HERE.html
├─ 01-script/          teleprompter.txt · master.md
├─ 02-packaging/       title-options.txt · description.txt · chapters.txt · tags.txt · pinned-comment.txt
└─ 03-deliverables/    shot-list.csv · captions.txt(untimed) · pronunciation.csv · shorts.csv · on-screen-text.csv
```
- **OUT by default:** Script exports, Packaging text, Deliverables. **INTERNAL by default:** Brief, Materials,
  Comments, Cuts, Versions. Nature comes from the type (data), toggleable before publishing.
- Builds on the shipped packet engine (ADR 0021 — fail-closed assembly, safe filenames, manifest); no rebuild.

### 1.8 What this reuses, changes, and RETIRES
- **Reuse, unchanged:** the editor + all craft tools; anchors (comments/links); reel marks; cuts; versions;
  materials + source links; export serializers; `.ktb`; projectId membership & lifecycle (ADR 0012/0016); the
  shipped `PromiseStrip` (reused for the pinned promise).
- **Change (supersede):** ADR 0012/0016's "a project is a library shelf, never something you are inside while
  working" ([commands.ts:159](../../../apps/studio/src/app/commands.ts)) → "a project is a workspace you open."
  (Note: `StudioProvider.tsx:318` is the *never-nested* rule, a different one — do not cite it for this.)
- **Retire (supersede ADR 0022):** the top room bar and its shells — `RoomBar`, `rooms.ts`, `RoomScaffold`,
  `RoomShell`, the `AppShell` `RoomScaffold` wiring — replaced by the project-tree navigator. Coordinated (§0b).
- Existing documents migrate losslessly (they already carry projectId/default; nothing on disk is rewritten).

---

## 2. Coverage checklist (every feature → a node/action in the environment)

Legend: DONE = shipped/committed · BUILD = build now · DEFER = later (logged) · CUT = out for local 1–2 users ·
EXISTS = shipped, re-presented.

| Feature | Home in the environment | Status |
|---|---|---|
| Return-in-body fix; comment discoverability fix | editor | **DONE** (committed `28044c3`; verify-only) |
| Rooms shell (top bar) | — | **DONE but SUPERSEDED** (retired in Phase 1, §0b) |
| Typed project + tree + open-into-it + click/pulse; File-menu actions + autosave | the environment | BUILD (Phase 1) |
| Rename long-video Format → "Video script" | document format | BUILD (Phase 1) |
| Retire ADR 0022 room bar code | app shell | BUILD (Phase 1, coordinated) |
| Editor, bidi, Takes, Held Beats, Two Clocks, threads, Focus, Skim, checks, PromiseStrip | Script | EXISTS |
| Comments / Cuts / Versions / Shorts-to-cut(reel) / Materials / links | tree nodes over existing data | EXISTS |
| + Add document (manual Script/Short/Newsletter) | Documents | BUILD (Phase 1) |
| Title · Thumbnail text · Description · Chapters · Tags · Pinned comment · previews | Packaging | BUILD (Phase 2) |
| Fill the EXISTING PromiseStrip with the primary title/hook | Script | BUILD (Phase 2) |
| Shot list · On-screen text · Quote cards · Captions · Pronunciation · Shorts export · Editor handoff view | Deliverables | **DONE** (Phase 3, ADR 0025) |
| Brief · Targets · Outline=sections · Sponsor type · Used/unused research · Retained source copy+rights | Brief/Script/Materials | BUILD (Phase 4) |
| Publish = ZIP of OUT nodes (+ existing exports, CSV) | File ▸ Publish | **DONE** (Phase 5, ADR 0027) |
| Idea inbox+swipe file · read-aloud+delivery marks · formatting marks · reader-state · fake tiles/Home/safe-area · music cues · asset checklist · auto-promote/repurpose · translate/dub · DOCX/PDF · full archive | (their nodes, later) | DEFER |
| Deadline mode (FR-U262) · settings (FR-U066) · as-recorded (FR-U267) | (future) | DEFER |
| Collaboration / rights / multi-user / heavy packet ceremony | — | CUT |

*(Every DEFER/CUT keeps a row here or in §5 — none erased.)*

## 3. Cross-cutting mechanisms (ONE system reused — the anti-patch spine)
- **M1 Preview** (vidIQ/Buffer/Mailchimp/Figma): fixed destination mock-frame + slots for the writer's fields;
  surface selector; labeled "preview, not the real file"; frames are data; never exported.
- **M2 Options** (WriterDuet/YouTube): unlimited, default 3, mark your pick, nothing deleted; flip to compare.
- **M3 Derived-from-script**: chapters, sources block, caption transcript, shorts list, quote-card text.
- **M4 Anchored locators** (existing substrate): comments, on-screen-text notes; the click→pulse jump.
- **M5 Marked candidates** (existing reel-mark pattern): "Shorts to cut", quote cards.
- **M6 Counts**: live count + color at real platform limits; neutral fact.
- **M7 The project environment**: one typed project tree; nodes open into views; click-to-open / click-to-pulse;
  File-menu actions; autosave. (Replaces the retired room bar.)
- **M8 Data packs**: project types, document formats, templates, preview frames, deliverable specs, limits, publish
  recipes.

## 4. Research log (VERIFIED)

### 4a. Packaging
- Title: 100-char cap; ~50–70 visible; creator-written. **Title A/B testing** exists (separate feature).
- Thumbnail: image 1280×720; on-image text 3–5 words. **"Test & Compare" tests up to 3 thumbnails** (thumbnail
  feature; title testing is its own thing — do not conflate).
- Description: 5000-char cap; first ~150 visible before "Show more"; ≤15 hashtags.
- Chapters: **first 00:00; ≥3; ≥10s each** (hard YouTube rules).
- Tags: 500-char cap; YouTube: tags "play a minimal role."
- Pinned comment: normal comment; a planned, pre-written deliverable.

### 4b. Script + handoff
- Shot list: standardized-by-practice columns; delivered as spreadsheet/CSV.
- On-screen text: screenplay notation (LOWER THIRD: "Name — Role"); exact words quoted; 2 lines.
- Captions: WebVTT (W3C) / SRT (de-facto; comma-vs-period ms); reading-speed = house standards (~20 CPS, 42
  chars/line, 2 lines); **untimed transcript → auto-sync is a real pipeline.**
- Quote cards: exact quote + speaker + source; per-aspect variants; permission for private individuals.
- Pronunciation: respelling (talent) + IPA (reference).
- Editor handoff: script + assets + brief + notes, organized; versioned cuts.

### 4c. UI patterns
- Project workspace = **left tree of the project's contents; clicking swaps the editor; side rails persist, canvas
  never hides** (Scrivener Binder + IDE explorer). Actions in the **File menu**; **autosave** (VS Code/Scrivener).
- Variants: attached to a host; inline-collapsible / candidate set / side-panel list; one marked active; reversible.
- "Many of a kind": a typed table (row=item) → detail. Selection = a status column.

### 4d. Front-of-pipeline
- Packaging-first (Galloway/MrBeast): title+thumbnail set early; script "delivers the promise"; promise pinned.
- Research org — unmet need: no tool tracks used-vs-unused research; the studio's links make it a novel, honest win.
- Outline: Hook → body beats → Payoff → CTA. Targets: `minutes × WPM × 0.85`, WPM default ~150 (Two Clocks).

### 4e. Environment structure + previews
- Project-as-workspace-you-open (tree navigator), NOT a room/tab bar — grounded in Scrivener/IDE/DaVinci projects.
- Preview = fixed destination frame + slots; a simulation, separate from the deliverable.

### 4f. Verified code facts (2026-08-16)
- Formats: `long-video`, `short-video`, `newsletter` ([packs/src/formats.ts](../../../packages/packs/src/formats.ts)); rename `long-video` → "Video script."
- Projects shipped (ADR 0012/0016): `projectId`, `DEFAULT_PROJECT_ID`, `createProject`, `.ktb`, lifecycle. The
  "shelf, never inside" rule is at `commands.ts:159` (NOT `StudioProvider.tsx:318`, which is "never nested").
- **Rooms shipped (ADR 0022, Accepted):** `RoomBar/RoomScaffold/RoomShell/PromiseStrip/rooms.ts/rooms.css`,
  `AppShell` wiring — all uncommitted in the tree. This plan retires the bar, keeps `PromiseStrip`.
- Phase 0 committed at `28044c3` (Return + comments); `NOW.md` records both settled.
- Deliverable-set registry + packet engine exist but empty (ADR 0021) — the publish recipe fills them.
- Reels/comments/cuts/versions/materials/links/export exist; re-presented as tree nodes, not rebuilt.

## 5. Atlas + Feature-Register cross-check (nothing already named for YouTube is dropped)
✔ covered · ➕ added · ⏳ later · ✋ excluded (no-judgment).
- CMP-001 Output Theatre → ✔ preview. CMP-007 Publishing Family → ✔ Packaging+Deliverables+Publish (shorts/
  translate ⏳). CMP-004/FILM-001 Lined Work → ✔ links+shot list+quote cards+on-screen text. ARC-004 → ✔ Packaging.
- IDE-022 → ✔ outline + ➕ sponsor. IDE-017 reader-state → ➕ DEFER. FILM-012 → ✔ on-screen text; ➕ music cues
  (DEFER)+FTC. LEX-027/LANG-007 → ✔ pronunciation. FILM-021/022 → ✔ shot list (shoot-order ⏳). CRAFT-014/ENG-007
  → ➕ asset checklist (DEFER). PRESS-004 safe-area → ➕ DEFER. PERF-028 breath marks → ➕ DEFER.
- TRUST-005/LIB-026 → ✔ captions+sources. CMP-009/LEX-031/CMP-018 Arabic/translate → ⏳.
- FR-U011 idea (DEFER)·FR-U015 targets·FR-U143/179 used-research·FR-U166 retained copy·FR-U233 purpose·FR-U250/251
  rights → ✔ (Phase 4). FR-U142/FILM-011/CRAFT-024 score → ✋. FR-U059 preflight → Publish. FR-U262/066/267 → DEFER.

## 6. Effort ÷ value triage
- **BUILD NOW:** project environment + tree + File-menu/autosave + rename + retire room bar; Packaging; Deliverables;
  Brief/targets/outline/sponsor + used/unused + retained copy; Publish.
- **DEFER:** idea inbox+swipe; read-aloud+delivery marks; formatting marks (schema has no marks — moderate core
  work, low value for a teleprompter script); reader-state; fake tiles/Home/safe-area; music cues; asset checklist;
  auto-promote/repurpose; translate/dub; DOCX/PDF; full archive; FR-U262/066/267.
- **CUT (local, 1–2 users):** collaboration/multi-user/rights/public-ops/preservation; heavy packet ceremony.

---

## 7. Phase prompts (each a self-contained `/goal` for a fresh Katib Studio session)

**These supersede `roadmap.md`'s "Phase 1 — Rooms shell" sequencing (§0b).** Phase 0 is already DONE (verify-only).
**Shared contract (every phase):** read `CLAUDE.md` → `HANDOFF.md` → `NOW.md` → `FEATURE-REGISTER.md` → this file;
confirm branch/HEAD **and note the uncommitted rooms files** in the tree; research familiar patterns with subagents
before designing UI; **reuse existing machinery, do not rebuild**; obey §0 laws (no AI/no judgment, honest labels,
data-driven, non-modal, EN+AR, nothing lost, File-menu actions + autosave, no mode-tabs); verify in a fresh browser
(EN and AR) and keep `@katib/studio` + `@katib/core` checks green — **worth considering, not required:** the
check-suite run is deterministic and needs no interaction judgment, so it's a candidate to hand to a cheaper
subagent model that reports pass/fail + failures only; keep the live EN/AR walkthrough itself in the main session,
since interaction findings don't survive delegation (`ui-audit-prompt-v2.md`) — this is a cost/latency trade-off
for the session to weigh, not a rule; update the owning roadmap/NOW/ADR/register rows **in the same commit** and
run `pnpm run studio:feature-register`. Build only the stated scope; log deferred items.

### Phase 0 — Writing-surface blockers  ✅ DONE (verify-only)
```
/goal Phase 0 — Verify the writing-surface blockers are fixed (no build)

Phase 0 is committed at 28044c3 ("make the writing surface trustworthy") and NOW.md records the Return finding
closed and comment discoverability settled. Do NOT rebuild. Verify only: in a fresh browser (EN and AR), confirm
Return starts a new paragraph in a section body and a selection shows a discoverable Add-comment entry that hits
the existing edit.addComment command. If either regressed, open a scoped fix; otherwise record the verification in
NOW.md and stop.
```

### Phase 1 — The project environment (replaces the shipped rooms bar)
```
/goal Phase 1 — The project environment: a typed project you open, with a navigator tree (retire the rooms bar)

ROOMS RETIREMENT CLEARED (owner 2026-08-16): retire the room-bar work freely — remove RoomBar.tsx, RoomScaffold.tsx,
RoomShell.tsx, rooms.ts, rooms.css and the AppShell RoomScaffold wiring; KEEP PromiseStrip.tsx (reused for the
pinned promise). If concurrent edits collide in those files, resolve toward retiring the bar.

Scope: replace the shipped top room bar with a LEFT PROJECT-TREE navigator, and turn the project from a "library
shelf" into a workspace you open and work inside. Read the ledger §0b, §1, and reference/project-first-workspace-
and-export-contract-proposal-2026-08-13.md. This is an EVOLUTION of the shipped project system (projectId, default
project, .ktb, lifecycle already exist — ADR 0012/0016) plus a RETIREMENT of ADR 0022's room bar.

Write TWO ADR actions (one commit):
- A narrow ADR superseding ONLY the rule "a project is a library shelf, never something you are inside"
  (commands.ts:159) → "a project is a workspace you open and work inside." Keep all lifecycle/.ktb/persistence/
  membership contracts; do not touch ADR 0013's containers or ADR 0016's safety.
- Supersede ADR 0022: mark it Superseded, and rework the room-bar code out (remove/retire RoomBar, rooms.ts,
  RoomScaffold, RoomShell and the AppShell RoomScaffold wiring). KEEP PromiseStrip.tsx — it is reused for the
  pinned promise. Update roadmap.md ("Phase 1 — Rooms shell" → superseded) and NOW.md in the same commit.

Build:
- Library: File ▸ New project chooses a data-driven project TYPE (a pack; "Long video" is one) declaring its
  starting document(s)+formats, root nodes, deliverable set, and publish recipe. Existing projects/documents appear
  unchanged, migrated losslessly (nothing on disk rewritten).
- Rename the `long-video` document Format → "Video script" (data-only; migrate ids safely). "Long video" is the
  PROJECT type; "Video script" is the Script DOCUMENT's format.
- Opening a project enters INSIDE it and lands on the Script in the EXISTING editor (no regression).
- The left Navigator is the PROJECT TREE over the SAME data, consolidating today's Navigator tabs: Brief · Documents
  (each document nests its own Comments / Shorts-to-cut / Cuts / Versions) · Materials · Packaging · Deliverables.
  Packaging/Deliverables/Brief render as labeled nodes now; their views come in Phases 2–4. UI label for reels =
  "Shorts to cut" (code id stays `reel`).
- Two click behaviors: primary node → the middle swaps to its view; leaf locator (comment/short-candidate/cut) →
  jump + PULSE where it lives (reuse existing jump/anchor). Left tree + Inspector persist; Shelf shows for the
  Script only.
- Chrome: menu bar + project name only. Move any Save/Publish/Export affordances into the File menu; keep AUTOSAVE
  (the studio already persists + crash-backs-up) with a quiet "Saved" in the status bar and an explicit "Save a
  version." No top mode-tabs.
- File ▸ Add document adds a blank Script/Short/Newsletter. New "Long video" project seeds a Script with the
  Hook/Context/Payoff/CTA skeleton; land in it writing immediately.

Out of scope (log only): auto-promote candidate → Short; Packaging/Deliverables/Brief view CONTENTS (later phases);
idea inbox.

Research first (subagents): (a) IDE explorer / Scrivener Binder / DaVinci project tree UX + click-to-open + pulse;
(b) the safest seam to retire the room layer and evolve Library/StudioProvider/projects without regressing the
editor or persistence.

Done when: from the Library you create a "Long video" project, open it, land on the Script, and navigate the tree;
the room bar is gone and superseded; existing documents migrate with NO data loss and NO writing-surface regression;
the rename is clean; click-to-open + pulse work; File-menu actions + autosave; fresh-browser verified EN and AR, no
layout/overflow regression; all checks green; the two ADR actions + roadmap + NOW + FEATURE-REGISTER updated in one
commit; guard run.
```

### Phase 2 — Packaging (the video's first impression)
```
/goal Phase 2 — The Packaging node (title / thumbnail / description / chapters / tags / pinned comment)

Scope: fill the Packaging node's view (opened from the project tree). Requires Phase 1. NO AI, NO generation, NO
judgment/"match" checks. Ground in §4a, §4e.

Build (each field: who writes / format / options / preview / count):
- Title + Thumbnail-text: each an OPTIONS list — unlimited, DEFAULT 3, mark one "primary," nothing deleted. Live
  count, warning color at the real limit (title ~60 visible/100 max; thumbnail 3–5 words).
- Description: one field ≤5000; mark the "show more" fold at ~150 chars; a button to drop in DERIVED chapters + the
  sources block (existing links); an FTC/sponsored disclosure line.
- Chapters: DERIVED from the Script's sections + speaking clock (labels editable); enforce first line 00:00, ≥3,
  ≥10s; order-only until real audio.
- Tags: one field ≤500; live count; plain "tags play a minimal role" note.
- Pinned comment: one text field.
- PREVIEW (M1): FIXED realistic YouTube mock-frame with slots for your fields; surface selector Search + Suggested
  + Mobile + Thumbnail-only. Labeled "preview, not the real file"; frames are DATA and NEVER export. Flip options
  to compare in-frame.
- Fill the EXISTING PromiseStrip (kept from the retired rooms work) with the primary title + hook — do not build a
  new strip.

Out of scope (log only): fake neighbor tiles; safe-area guides; the Home preview surface.
Research first (subagents): YouTube Studio upload fields + vidIQ/Buffer preview UX.

Done when: from the tree, Packaging produces title options, a description with chapters+sources, chapters that
satisfy first-line-00:00/≥3/≥10s, tags, and a pinned comment; the title-count field shows red past 100 chars; the
PromiseStrip shows the primary title/hook; frames produce no file on export; fresh-browser verified EN and AR;
checks green; register/roadmap/NOW updated; guard run.
```

### Phase 3 — Deliverables (for the edit)  ✅ DONE (ADR 0025, 2026-08-16)

Built as written, with three deliberate deviations, all recorded in ADR 0025:
- the shorts node is labelled **"Shorts export"**, not "Shorts to cut" — the document tree already has a
  "Shorts to cut" locator group and two identically-named rows cannot be navigated (§1.2's own word);
- the shot list's type column is **"Footage type"**, because "Shot type" already means CAMERA ANGLE in the
  trade and would have misled;
- on-screen text and quote cards share ONE anchored record family (two kinds), rather than two — same fields,
  views and frames as specified, one anchor lifecycle underneath (§3 M4, "one system reused").
```
/goal Phase 3 — Deliverables nodes (shot list · on-screen text · quote cards · captions · pronunciation · shorts export · handoff view)

Scope: fill each Deliverable node's view (from the tree), derived from the Script. Requires Phase 1. Reuse the
anchor substrate (comments/links), the reel/short-mark pattern, source links. NO AI, NO judgment. The studio makes
WORDS/DATA/SPECS, never visual designs. Ground in §4b.

Build (each a node under Deliverables):
- Shot / B-roll list: typed table, ONE ROW PER SECTION to start, trimmed columns (what to show · type · source ·
  notes); export CSV (UTF-8, RFC-4180 quoting, formula-injection-safe) + a readable HTML view.
- On-screen text / lower-thirds: notes ANCHORED to a line (reuse substrate); 2-line name/role; preview frame.
- Quote cards (TEXT only): mark a line → exact quote + speaker + source from the existing link; card-frame preview;
  export the text list.
- Captions: DERIVED transcript, chunked at sentence/space boundaries, UNTIMED and labeled untimed; real WebVTT/SRT
  only after real audio timing (never invent timecodes).
- Pronunciation / terms: a list {term, respelling, optional IPA}.
- Shorts export: serialize the Script's "Shorts to cut" candidates (+ hook/caption) to CSV/text.
- Editor read-only handoff view: assembled Script + all the above; never mutates the draft.

Out of scope (log only): music/SFX cues; asset checklist/BOM; timed captions.
Research first (subagents): shot-list columns; WebVTT/SRT + reading-speed norms; lower-third conventions.

Done when: each node opens from the tree and produces its output; the caption node's header text reads "Untimed
draft"; the shot-list CSV opens in a spreadsheet with quoted fields; fresh-browser verified EN and AR; checks
green; register/roadmap/NOW updated; guard run.
```

### Phase 4 — Brief · Targets · Outline · Sponsor · Materials additions  ✅ DONE (ADR 0026, 2026-08-16)
```
/goal Phase 4 — Brief, targets, outline, sponsor type, and used-vs-unused research

Scope: front-of-video setup + research discipline, inside the environment. Requires Phase 1. NO AI, NO judgment.
Reuse the section structure, Two Clocks, material links. Ground in §4d.

Build:
- Brief (the Brief node): a small card, optional plain fields — the one idea/promise · who it's for · desired
  action · angle. Never a gate. "The one idea" feeds the pinned promise.
- Targets (in the Script): pick a runtime goal; live "words vs. budget" = minutes × WPM × 0.85, WPM settable
  (default 150), reusing the speaking clock. Pure arithmetic.
- Outline = the Script's sections: a light outline view over the EXISTING structure; add/reorder beats = add/
  reorder sections (reuse drag-reorder). The outline IS the sections.
- Sponsor / ad-read section type: add "Sponsor read" as a role in the DATA-DRIVEN Video-script format; small label;
  pairs with the Phase 2 FTC line.
- Used-vs-unused research (Materials): from the EXISTING Material↔Section links, show used vs. unused.
- Retained source copy + rights note: light fields on a Material {what the source said, usage/rights}.

Out of scope (log only): idea inbox + swipe file; read-aloud; reader-state; formatting marks.
Research first (subagents): Scrivener outline/synopsis + video-brief field templates.

Done when: a writer sets a Brief + target, outlines into sections, marks a sponsor read, and the Materials node
shows a used/unused split; the target readout updates as words change; nothing gates writing; fresh-browser
verified EN and AR; checks green; FR-U011 stays DEFERRED while FR-U015/143/166/233 update; roadmap + NOW updated;
guard run.
```

### Phase 5 — Publish (File ▸ Publish → a clean ZIP)  ✅ DONE (2026-08-16; ADR 0027)
```
/goal Phase 5 — Publish the project (a clean, named ZIP of the OUT nodes)

Scope: a File ▸ Publish action exporting the OUTPUT nodes as a clean ZIP; internal nodes never leak. Requires
Phases 1–3. Build on the EXISTING packet engine (ADR 0021 — fail-closed assembly, safe filenames, manifest); do
NOT rebuild it or add ceremony beyond it. Keep the four export promises distinct (project copy .ktb / single-doc
export / this Publish packet / full archive). Ground §1.7, §4f, and the export-contract proposal.

Build:
- File ▸ Publish assembles {project-name}/ with a readable hierarchy and clear names: 00-START-HERE.html ·
  01-script/ · 02-packaging/ · 03-deliverables/. OUT by default: Script exports, Packaging text, Deliverables.
  INTERNAL by default (never in the ZIP): Brief, Materials, Comments, Cuts, Versions. Each node's in/out comes from
  the project type (data), toggleable before publishing.
- CSV (UTF-8, RFC-4180, formula-injection-safe) + HTML for the list deliverables; keep the EXISTING exports
  (plaintext, markdown, teleprompter/autocue, script-with-sources).
- The Phase 3 editor read-only handoff view is reachable from Publish as the "hand to my editor" output.

Out of scope (log only): DOCX + PDF; the full human-readable archive; recipient-specific packet recipes.
Research first (subagents): CSV-injection safety; the four-promises export contract.

Done when: File ▸ Publish produces a project-named ZIP with the OUT files in a clean hierarchy and Brief/Materials/
Comments/Cuts/Versions excluded by default; a filename with Arabic text stays valid; fresh-browser verified; checks
green; FR-U059 stays foundation-only; roadmap + NOW updated; guard run.
```

## 8. Verification pass (the "verify after") — findings resolved

An adversarial review (2026-08-16) checked coherence, drops, grounding, and prompt quality against the live repo.
Resolutions:
- **[was BLOCKER] Rooms is Accepted+shipped (ADR 0022), not stale framing** → §0b added; the plan now explicitly
  SUPERSEDES ADR 0022 and retires the room-bar code (Phase 1); "one narrow ADR" → two contracts.
- **[was BLOCKER] Phase 1 mis-described the codebase** → Phase 1 rewritten to the true starting point (shipped rooms
  shell), with a coordination gate and the retire-and-revert steps.
- **[was BLOCKER] Phase-number clash with roadmap** → §0b + §7 header state supersession; Phase 1 updates roadmap/NOW.
- **[was BLOCKER] Dangling ADR 0022 ↔ ledger cross-refs** → Phase 1 must repair ADR 0022's and roadmap's stale
  §-citations when it supersedes them.
- **[was SHOULD-FIX] Phase 0 already shipped** → marked DONE (verify-only), build prompt removed.
- **[was SHOULD-FIX] tree missing Shorts export / handoff view** → added under Deliverables (§1.2).
- **[was SHOULD-FIX] Publish had no home** → Publish is a File-menu action (§1.7), consistent with the chrome rule.
- **[was SHOULD-FIX] "nothing dropped" contradiction** → FR-U262/066/267 now carry a DEFER row (§2/§5).
- **[was SHOULD-FIX] Phase 2 would rebuild PromiseStrip** → Phase 2 says fill the EXISTING PromiseStrip.
- **[was SHOULD-FIX] shared contract omitted the rooms reconciliation** → added to the §7 shared contract.
- **[was NIT] reel/Short inconsistency** → §0a fixes it: UI label "Short", code id stays `reel`.
- **[was NIT] StudioProvider:318 mis-cite** → corrected (that line is "never nested"; the rule is commands.ts:159).
- **[was NIT] Test & Compare = thumbnails, not titles** → §4a separates the two features.
- **[was NIT] demo-narrative acceptance criteria** → Phase 2/3/4/5 "done when" now use checkable assertions.

**Coherence self-check:** every §2 feature maps to one node/action in §1; §7 phases build them in dependency order
(0 done → 1 environment/retire-rooms → 2 Packaging → 3 Deliverables → 4 setup → 5 Publish); §3 mechanisms are reused,
not re-invented; no "room bar/mode-tabs" survive except where §0b/§1.8/Phase 1 explicitly retire them.
**Remaining external dependency:** none — owner cleared retiring the rooms work (2026-08-16, "i don't care about
room"). The plan is coherent and buildable as written.
