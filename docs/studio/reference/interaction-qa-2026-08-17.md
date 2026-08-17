# Interaction QA — 2026-08-17

**This is evidence, not authority.** It is a fresh-browser QA pass against the owner's 20-item
list of reported interaction problems, run against the working tree as it stood on 2026-08-17
(uncommitted changes on top of `96a6dd7`). It does not decide product direction, does not
override `NOW.md`/the ADRs, and is not itself a plan. Findings are numbered to match the
originating list. Where a finding names a next step, that is a suggestion for a human decision,
not an authorization to build.

## Method

- Dev server: `pnpm --filter @katib/studio dev` on `http://localhost:5175`, driven through the
  in-app browser tool at 1440×900 (some steps used a taller viewport to see clipped panels; noted
  inline).
- A "Long video" project was created via File ▸ New project ▸ Long video. Its seeded Script
  (Hook / Context / Payoff beat / CTA) was written up with real English paragraphs, one section's
  title and body were replaced with real Arabic ("الدعوة إلى العمل" / RTL body), a second section
  was retitled to diverge from its role ("Payoff beat" → "The Reveal") to force the role-marker
  test in #8, comments, a thread, a promise (setup), a reel mark, and a Materials record (one
  short, one ~520-word) were added along the way.
- Known tool limitation: the in-app browser's synthetic `key`/`type` actions frequently do not
  reach the ProseMirror editor. Text entry and selections inside `.pc-editor` were done through
  `javascript_tool`, using `document.execCommand('insertText', …)` on a real focused
  contenteditable, and real `Range`/`Selection` construction (or real mouse drag/double-click,
  confirmed against `window.getSelection()`) for selections — not synthetic `keydown` dispatch.
  This is noted per finding where it affected reproducibility.
- All measurements are computed values read live via `getComputedStyle`/`getBoundingClientRect`
  in the running app, not estimated from screenshots. Console was checked throughout; see #20.
- File:line pointers are to the working tree at QA time; several files carry uncommitted local
  edits per `git status`, so line numbers may drift.

---

## 1. Writing column width

**Confirmed: fixed width, not resizable by the user in any way.**

At a 1440px window: the manuscript column (`.ed-column`) computes to **672px wide** (`max-inline-size: 672px`, i.e. 70ch at the chrome's 16px base font), with 32px padding on each side. Inside it, the paragraph text itself (`.pc-para`) is capped tighter, at **608px** rendered width (`max-inline-size: 652.6px` computed for 64ch at 18px reading size, but the 672px column plus its padding is the binding constraint, not the 64ch cap).

Measured live against real prose (double paragraph, English, Newsreader serif @18px): lines run **~76–82 characters** per full line (sampled line lengths: 77, 78, 68, 82, 81, 82, 76, 76). That is inside Butterick's 45–90 acceptable range but near the wide end — not the "~66 ideal" the code comment in `packages/ui/src/base.css:95` claims, because a "ch" unit (the zero-glyph width) undercounts a proportional serif's average character width; 64ch does not mean 64 visible characters.

**CSS responsible:**
- `apps/studio/src/pages/editor/editor.css:739` — `.ed-column { max-inline-size: var(--w-reading-column); … }`
- `apps/studio/src/pages/editor/canvas/canvas.css:119` — `.pc-para { max-inline-size: var(--w-reading-measure); … }`
- Token values: `packages/ui/src/tokens/warraq.css:59` (`--w-reading-column: 70ch`), `packages/ui/src/base.css:99` (`--w-reading-measure: 64ch`, with the "ideal ~66" comment at line 95).

**Resizability:** grepped the whole editor/canvas source for a resize handle, setting, or menu item touching column/reading width — none exists. The Navigator and Properties docks have drag-resize handles (`onResizeStart`, `--ed-left-w`/`--ed-right-w` in `EditorPage.tsx:1554`) and the Shelf has a height drag, but the manuscript column width is a hard-coded token with no user control at all — no drag, no View-menu entry, no per-user setting.

**Severity: hurts daily.** Not a blocker (the text is readable), but a fixed 70ch/64ch pair with no user control means a writer who wants a narrower or wider column (a common preference in Scrivener/Ulysses/iA Writer, all of which expose this) has no path to it.

---

## 2. Materials and Cuts panels

**Confirmed exactly as reported: once opened, neither panel can be closed again. No close affordance exists, and clicking the row a second time is a no-op.**

Live test: clicking "Materials" in the tree opens a sub-panel below the tree (`MATERIALS` header, empty-state copy, "Add material"). Clicking "Materials" again leaves it open — no toggle. Clicking "Cuts" **replaces** the Materials panel with the Cuts panel (single-slot: only one of the two can show at a time), but there is no way to get back to "neither." Searched the DOM under the panel (buttons within `y > 400`, `x < 240`) for any close/collapse control — the only button present is "Add material"; no `×`, no "Hide", nothing with `aria-label` containing "close" or "collapse".

**Root cause (confirmed by reading the code, not just observation):** the panel is one piece of state, `navigatorPanel: 'materials' | 'cuts' | null` (`apps/studio/src/pages/editor/EditorPage.tsx:593`). Every tree row with an `open-panel` action calls `setNavigatorPanel(action.panel)` unconditionally (`EditorPage.tsx:1031-1033`) — there is no toggle-to-null branch anywhere. Grepping every `setNavigatorPanel(` call site in the file (`EditorPage.tsx:740, 1032, 1365, 1807, 1864`) shows the **only** place it is ever set back to `null` is restoring a previously saved layout (line 740, and only if that saved layout itself had it `null`). Neither "Default layout" nor "Hide panels" (`applyDefaultLayout`/`applyFocusLayout`, `EditorPage.tsx:689-706`) touches `navigatorPanel` — "Hide panels" just collapses the whole Navigator dock, and re-showing it (⌘B) brings the stuck panel right back.

The only real workaround today is collapsing the entire Navigator (see #3) and reopening it — that doesn't clear the panel state either, it's just visually gone until you show Navigator again.

**Severity: hurts daily.** This is a genuine missing affordance, not a discoverability problem — the code has no path to `null` outside of layout restore. Once a writer looks at Materials or Cuts even once, that panel is permanently glued under the tree for the rest of the session (eating vertical space the tree needs — see #16 for how bad this gets with one long Material).

---

## 3. Navigator collapse

**Refuted as reported — collapse exists and works, three ways.** The owner's report implies no such affordance exists; live testing found it does, though it is easy to miss.

1. **Header button:** a 24×24 icon button, `aria-label="Hide navigator"`, sits in the dock's own header (`.ed-dock-head`) — small, unlabeled by visible text, easy to overlook next to the "NAVIGATOR" caption. Clicking it collapsed the dock correctly in testing.
2. **View menu:** View ▸ **Show navigator** (checkbox item, unchecked/checked in sync with the button).
3. **Shortcut: ⌘B** (`Mod+B`), wired to the same command.

Source: `apps/studio/src/app/commands.ts:552-559` (`view.toggleSections`, label "Show navigator", shortcut `Mod+B`); the header button and its `onCollapse` wiring: `apps/studio/src/pages/editor/NavigatorDock.tsx:35-41` and `EditorPage.tsx:588, 1630-1632`.

**Severity: cosmetic** (as a bug) but worth a UX note: the collapse control exists and works, but a 24px icon-only button with no visible label, sitting to the right of a caption most people read as a section header rather than a toolbar, is genuinely easy to miss — which likely explains why the owner believed it didn't exist. The three-times-redundant discoverability (button + menu + shortcut) is good; the button's own visibility is the weak link.

---

## 4. Selection-driven features

**The floating selection bar works reliably for the core cases, with one real staleness bug and one real gap at section boundaries.**

- **English selection:** real mouse drag-select over "I quit my job on a Tuesday, and the" raised the bar (`Add comment` / `On-screen text` / `Quote card`) positioned directly above the selection, no flicker.
- **Arabic RTL selection:** selecting a run of "إذا كنت قد وصلت إلى" (constructed via a real `Range`/`Selection`, confirmed with `window.getSelection().toString()`) raised the same bar, correctly anchored near the RTL selection's start (right edge). No mirroring or mispositioning observed.
- **Add comment:** worked end-to-end — composer opens in the Inspector's Comments card pre-filled with the quoted selection, typing and submitting attaches a real open comment with Resolve/Remove actions (see #6 for its canvas decoration).
- **On-screen text:** worked end-to-end over the Arabic selection — routes straight to Deliverables ▸ On-screen text, adds a Name/Role card anchored to the quoted Arabic passage, with a toast ("On-screen text added.").
- **Cross-section selection:** selecting from mid-"Context" through the "Payoff beat" heading into the CTA section (a real double-click + shift-click drag spanning three section boundaries) produced **no floating bar at all** — `Add comment`/`On-screen text`/`Quote card` simply do not appear once the selection crosses a section boundary. This is presumably intentional (comments/on-screen text are single-Section per ADR 0019/the Deliverables model) but it is silent: no bar, no disabled state, no message explaining why — the writer just gets nothing.
- **Staleness bug:** after moving focus away from a live manuscript selection (e.g., into the Materials Notes textarea) while leaving the ProseMirror selection technically un-collapsed-but-effectively-abandoned, the floating bar was observed still rendered in its old position even after `window.getSelection().toString()` had gone empty. Reproduced twice. This reads as `canAddComment`/`liveBodySelection` React state not being torn down in lockstep with the native selection in every code path — worth a closer look, but low-frequency and cosmetic in impact (the bar's own buttons still worked or failed gracefully when clicked stale).

**Severity: hurts daily** for the silent cross-section gap (a writer selecting a moment that happens to span a section break gets no feedback that the action isn't available), **cosmetic** for the staleness flicker.

Source: `apps/studio/src/pages/editor/canvas/SelectionCommentBar.tsx` (positions via `view.coordsAtPos`, per its own header comment).

---

## 5. Instruction labels

**Counted 60+ distinct hardcoded instructional/help sentences across the surfaces walked**, heavily concentrated in three views. Method: `document.body.innerText` captured per view, instructional/help sentences counted (definitional or how-to-use prose, not labels/values/placeholders).

**The worst three surfaces, by volume:**

1. **Packaging — ~18 explanatory paragraphs**, one full view. Sample quotes: *"Around 60 characters usually show before a title is cut off. An estimate from creator tooling, not a YouTube number — YouTube only says viewers may see part of your title."*; *"Nothing here is deleted. Add as many as you like; the one marked "Chosen" is what the promise strip and the preview show."* (appears twice — once for titles, once for thumbnail text); *"224 characters, 365 bytes. YouTube states this limit as characters in its help pages and as bytes in its API…"*; *"YouTube says tags "play a minimal role in your video's discovery", and that the title, thumbnail and description matter more."*; *"A drawing, not the real thing. Real YouTube surfaces change with the screen, the account and whatever is being tested that week."* Every one of Title, Thumbnail text, Description, sponsor line, Chapters, Tags, Pinned comment and Preview carries its own 1-3 sentence footnote.
2. **Deliverables ▸ Captions — ~8 paragraphs**, including a full citation chain: *"Netflix's Timed Text Style Guide: 42 characters a line, for English and for Arabic. The BBC's broadcast figure is 37, because Teletext only has 40 bytes a line and some are control codes."*; *"The BBC's subtitle guidelines say line breaks are better inserted by hand and that 'implementers should avoid automatic line breaking'."*
3. **Deliverables ▸ On-screen text — ~6 paragraphs**, e.g. *"Vizrt's lower-third template fields are literally 'name' and 'role'."*; *"About 30–40 characters fit on a line. A working default, not a broadcast standard. The only published number found is CBC/Radio-Canada's…"*

Other surfaces carry 1-4 each: Shot list ("Footage type", not "shot type": in a shot list "shot type" means the camera angle…"), Quote cards, Pronunciation, Editor handoff ("Nothing on this page can be edited…"), Brief ("The few lines this video is decided by. Every one is optional and nothing here is ever required to write, package or hand off the script — it is a note to yourself, not a form."), and the Inspector's own DOCUMENT card (*"Counted from your words: reading at 240 words a minute, speaking at 150; no held silence is counted."*, *"No target set. Enter the runtime you are aiming at and this says how many words that is — a guide, never a limit."*, *"Measured silence associated with this Section. It does not claim an inline position."*).

**Severity: hurts daily.** Individually each note is well-written and factual (no marketing fluff, always sourced), consistent with the "honest labeled values" law — but the sheer density on Packaging and Captions means a returning writer re-reads paragraphs of citation-backed footnotes every time they open those views, none of which is collapsible, dismissible, or "seen it, hide it"-able.

---

## 6. Comment underline

Added a comment on "I quit my job on a Tuesday, and the " (English, Hook section). Computed style read directly off the live `.pc-comment.pc-comment--open` span:

```
text-decoration: underline 1px wavy rgb(162, 59, 36)
text-decoration-line: underline
text-decoration-style: wavy
text-decoration-color: rgb(162, 59, 36)   ← --w-accent-nile (terracotta)
background-color: transparent
border-bottom: 0px (unused)
color: rgb(28, 27, 26)                    ← unchanged ink-primary
```

A 1px wavy underline in the terracotta accent color, no background tint, no border — reads like a spell-check squiggle in the app's accent color rather than a highlight. Resolved comments get a separate rule (`.pc-comment--resolved`, `canvas.css:213`) not tested here.

Source: `apps/studio/src/pages/editor/canvas/canvas.css:205-211`.

**Severity: cosmetic.** Functions correctly and is visible in both LTR and RTL text; a matter of taste whether wavy-underline reads as "comment" vs. "typo" to a new user.

---

## 7. Right-click

**Confirmed: native browser context menu everywhere, no custom app menu anywhere.** Grepped the entire `apps/studio/src` tree for `contextmenu`/`onContextMenu` — zero matches. Live-dispatched a `contextmenu` event at a tree row and confirmed `dispatchEvent(...)` returned `true` (i.e. nothing called `preventDefault()`), meaning the browser's own menu is free to show. Manuscript text, tree rows, and Materials cards all behave identically: whatever the browser's native right-click menu offers (Copy, Inspect, etc.), and nothing app-specific (no "Add comment", "Delete section", "Duplicate" from a right-click anywhere).

**Severity: hurts daily.** Every comparable app in this category (Scrivener, Word, Google Docs, Final Cut's project panel) offers a contextual right-click menu on manuscript text and list rows; its total absence here means every action has to go through the menu bar, a hover-revealed button, or the command palette.

---

## 8. Section titles: font, and the small red-ish label

**Heading vs. body, computed live:**

| | font-size | weight | family |
|---|---|---|---|
| Section title (`.pc-heading-text`) | 22px | 600 | Fraunces, Newsreader, Noto Naskh Arabic, Georgia, serif |
| Body paragraph (`.pc-para`) | 18px | 400 | Newsreader, Noto Naskh Arabic, Georgia, serif |

**The small red-ish label is the section's ROLE marker** (`.pc-marker`), e.g. "PAYOFF BEAT" or "CTA" printed before a heading. Computed style: `color: rgb(162, 59, 36)` (the same `--w-accent-nile` terracotta as the comment underline in #6 — not true red, but reads reddish), `font-size: 12px`, `font-weight: 500`, `letter-spacing: 1.68px`, `text-transform: uppercase`, `contenteditable="false"`.

**It is not directly editable in the canvas** — it's a static, non-editable ornament (`contenteditable="false"`) rendered from the section's `role` attribute, changeable only via the Inspector's **Role** dropdown for that section. It also does not always show: it's suppressed whenever the role's label would just echo the title text (case-insensitively) — so a section literally titled "Hook" with role `hook` shows no marker, but a section with role `payoff` retitled "The Reveal" shows "— PAYOFF BEAT" before the heading. This "echo guard" is deliberate (`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:167-176`, comment: *"It earns its place only when the writer's own title says something different"*) — confirmed live by renaming a section and reloading (the marker only recomputes on a full document rebuild, not on every keystroke, since it's baked into the ProseMirror doc's `marker` attribute at sync time, not derived live per render).

Source: `apps/studio/src/pages/editor/canvas/schema.ts:79-90` (marker rendering), `apps/studio/src/pages/editor/canvas/canvas.css` (`.pc-marker` styling, ~line 100), `packages/ui/src/base.css:26` (`--w-accent-nile: #a23b24`).

**Severity: cosmetic** — the marker is legible, intentional, and consistent with the changed-title-marker theory the owner raised, but it is not editable inline (only via Inspector ▸ Role), which is worth stating plainly since a writer might reasonably try to click/edit it directly and find nothing happens.

---

## 9. Autofocus + continuity

**Confirmed: no autofocus anywhere, and clicking in a gap does nothing.**

- **On opening a project or document** (tested twice — once fresh from Library, once via full page reload + reopen): `document.activeElement` is `<body>`. No caret, no focus ring, nowhere. A writer has to click into the text before they can type.
- **Clicking in the gap between two sections** (real click, well clear of both paragraphs): `document.activeElement` stays `<body>`; `window.getSelection()` is left pointing at unrelated stray content (leftover from the status bar), not a manuscript position. The click is simply swallowed by the page background — it does not fall through to the nearest paragraph the way most editors (Google Docs, Word) do.
- **Clicking below the last section's text**, in the remaining whitespace before the "+ Add section" button: same result — `<body>` stays focused, no caret lands in the CTA paragraph above it.
- **Section spacing:** `.pc-section { margin-block-end: 32px }` (`apps/studio/src/pages/editor/canvas/canvas.css:57-61`, `--w-space-8` token) is the only spacing between section blocks — no visible rule/divider, just whitespace. Combined with the click-does-nothing behavior above, sections do read as separate, inert blocks rather than one continuous flow — which cuts against ADR 0003's "one continuous editable page" principle in a small but real way.

**Severity: hurts daily.** No autofocus means an extra click every time a project is opened before typing can start; the dead gaps between/below sections will read as broken to anyone used to click-anywhere-in-a-document editors.

---

## 10. Arabic title + section tools

**Confirmed: the RTL fix holds.** Renamed a section's title to Arabic ("الدعوة إلى العمل") and measured live:

- Heading box: `direction: rtl`, right edge at `x=811.5px`.
- Hover section-tools ("Add section after…" / "Remove…"): both 24×24 buttons, left edge at `x=914.5px`.
- **Gap: 103px** — no overlap, no visual collision, at any point during testing (screenshot + computed rects both agree).

This matches NOW.md's claim that the "RTL heading no longer sits behind the section tools" fix (from the Phase 4 walkthrough) is real and holds in the current working tree — confirmed independently here, not just taken on faith from the changelog.

**Severity: n/a (verified fix holding), cosmetic at most** — no action needed.

---

## 11. Add section

**"+" on a section (insert between two sections):** clicking "Add section after Hook" inserts a new **"Untitled section"** directly after Hook, both in the tree (row count 4→5) and in the canvas (an empty heading with a "Write…" placeholder appears in place, between Hook and Context). Confirmed this is a true mid-document insert, not append-only.

What it does **not** do: no scroll (the view stays exactly where it was), no focus change (`document.activeElement` stayed `<body>` after the insert — the new section's title is not focused for immediate typing), and the Inspector does not switch to show the new section (it kept showing whatever was selected before). The only confirmation is the new "Write…" placeholder appearing silently in the flow and the tree's count changing — both easy to miss if the insertion point is off-screen.

**Standing "Add section" button** (bottom of the document, below the last section): appends a new "Untitled section" at the very **end** of the document. Same lack of feedback — no scroll, no focus, no toast. If the document is longer than one screen (ours wasn't, but the pattern is visible even here), a writer clicking this button gets **zero visible evidence anything happened** unless they scroll down or notice the tree's section count tick up.

**Severity: hurts daily.** The insert-between-sections capability itself is a real, useful feature (many script tools don't support it), but the complete absence of scroll-to-new-section or focus-into-new-title undermines it — a writer who clicks "Add section" or "+" and sees no change may reasonably click again, producing duplicate empty sections (observed once during testing).

---

## 12. Inspector discoverability

**Partially confirmed, with an important correction.** With no section actively selected/clicked (e.g., viewing the Brief page, which has no section context at all), the Inspector does **not** show an empty state — it keeps showing the **last section that was ever selected**, stale, indefinitely, regardless of what's on screen. Live test: selected the CTA section, then navigated to Brief (a totally different view) — the Inspector's right panel still showed "SECTION: الدعوة إلى العمل" with its Role/Words/Runtime/Threads/Comments/Sources/Takes, all completely unrelated to the Brief page being viewed. So the owner's core complaint holds: you cannot see a section's Takes/Threads/Promise/Held-Beats without having clicked that specific section at some point, and the panel gives no indication that what it's showing is stale/unrelated to the current view.

**However:** there **is** a cross-section overview, refuting the "no overview list anywhere" half of the claim — **Shelf ▸ Rhythm** (View ▸ Show shelf, ⌘J; hidden by default). Once opened, its Rhythm tab lists, across every section in the document at once: SECTIONS (with opening-line preview), THREADS (with each thread's originating section), PROMISES (setup/payoff pairing, e.g. "Setup — Hook / No payoff marked"), HELD BEATS ("No Held Beats added yet" when empty), CURVES (a rough drift-from-opening percentage per section), and REELS (every section currently marked, with its text). Confirmed live by adding a thread, a promise, and a reel mark, then reading this panel's full text — all three showed up correctly, unprompted, with no per-section clicking required.

**What genuinely has no overview: Takes.** Neither the Rhythm panel nor Findings nor anywhere else lists Takes across sections — Takes really are Inspector-only, one section at a time, as the owner described.

**Severity: hurts daily**, but the fix is smaller than "build an overview" — Threads/Promises/Held Beats/Reels already have one (Shelf ▸ Rhythm), it's just off by default and not obviously the place to look for this; Takes is the one true gap; and the Inspector showing stale cross-page data with no "nothing selected" state is its own separate, real bug.

---

## 13. "Reel"/"Short" wording

Confirmed a genuine, systematic split: the **marking** UI says "Reel" everywhere; the **consuming/output** UI says "Short(s)" everywhere. A writer marks a moment via a control that says "reel" in every one of its four entry points, then has to go find it under a completely different word.

**Says "Reel"/"Reels":**
- Canvas lens toggle chip — `ManuscriptMasthead.tsx:238` ("Reels")
- View menu / command palette — `commands.ts:609` (`label: 'Reels'`)
- Edit menu mark toggle — `commands.ts:435-446` ("Mark for reel" / `Mark "{name}" for reel` / "Remove reel mark" / `Remove reel mark from "{name}"`)
- Inspector row — `InspectorTab.tsx:635-645` ("Reel", "Marked"/"Not marked", "Mark for reel"/"Remove mark")
- Canvas per-section chip — `canvas/sectionTools.ts:100-104` ("Reel", title `"{label} is marked for reel — show it in the Inspector"`)
- Reels lens itself — `ReelsLens.tsx:48-49` (empty state: *"Nothing marked for reels yet…"*)
- Shelf ▸ Rhythm lane label — `TimelineLanes.tsx:17` ("Reels")
- An unused/orphaned `ClipsTab.tsx:60` ("Nothing marked for reels yet…") — this component isn't imported anywhere in the app per a source grep; dead code, not user-reachable, but still says "reels" if it's ever wired back in

**Says "Short"/"Shorts":**
- Navigator tree group row — `projectTreeModel.ts:160` ("Shorts to cut")
- Editor handoff heading — `HandoffView.tsx:180` ("Shorts to cut")
- Deliverables node — `packages/packs/src/deliverableSpecs.ts:198` (label "Shorts export")
- Deliverables empty state — `DeliverablesView.tsx:469` (*"Mark a section for a Short in the manuscript…"*)
- Library "New project" tile — `packages/packs/src/formats.ts:63` renders as a tile literally labeled **"Short"** (a whole project *type*, distinct from the reel-marking feature, which adds a third, unrelated sense of the word)

Internal code identifiers (`section.reel`, `edit.toggleReel`, `reelSections`, etc.) stay "reel" throughout, by design, per the Phase 1 ADR 0023 note that the id was deliberately kept while the display word changed in some places — the finding is that it wasn't changed in **all** of them.

**Severity: hurts daily.** This is a real, sourced inconsistency: the verb ("Mark for reel") and the noun for the same object ("Shorts to cut") disagree everywhere the writer would look to find what they just marked.

---

## 14. Findings/Review panel access

**Findings has no dedicated menu item, shortcut, or status-bar button of its own** — it's reachable only as one of two tabs (**Findings** / **Rhythm**) inside the Shelf, and the Shelf itself is off by default. Path: View ▸ **Show shelf** (⌘J), which opens with the Findings tab already selected, showing "Not run yet. Run the writing checks to see what to look at." and a "Run" button. No standing status-bar affordance surfaces it — the bottom status bar shows Reading/Speaking/word-count/save-state only, nothing clickable that opens Findings.

**Severity: hurts daily.** A whole class of writing checks is gated behind knowing that "Shelf" (a word that appears nowhere in the feature's own name) is the container, then that Findings is a tab inside it rather than its own panel.

---

## 15. Mid bar

One single horizontal row sits between the menu bar and the canvas, combining two things that read as separate concerns:

1. **Project chrome:** "← Library" back button + the project's name ("Long video").
2. **The Promise strip** (`.promise-strip`): a "PROMISE" caption, then the Packaging title (`promise-strip__title` — currently the Arabic chosen title, "لماذا تركت وظيفة الأحلام — القصة الكاملة") and the Hook section's opening text verbatim (`promise-strip__hook` — "I quit my job on a Tuesday, and the reason had nothing to do with the money. Here is…"), truncated to fit.

**Duplication confirmed:** the strip's title is a live mirror of Packaging's own "Chosen" title field, and the strip's hook is a live mirror of the Hook section's actual body text, both already visible/editable elsewhere (Packaging view; the canvas itself, a few lines below the strip). Per Phase 4 (ADR 0026), the strip is meant to show "idea · title · hook" — the Brief's "one idea" field is empty in this test project, so only title and hook currently render; filling the Brief would add a third mirrored value.

A **Find bar** can also appear here, but only conditionally (View ▸ Find, ⌘F) and only spanning the manuscript column, not the full width — it pins to the top of the canvas pane, above the first visible section, and disappears when closed. It does not duplicate anything (it's a live query, not a static mirror).

**Severity: cosmetic.** The duplication is intentional per ADR 0026 ("the one idea pins to the promise strip") and reads as a deliberate glanceable summary rather than an accident — worth noting as duplication for completeness, not necessarily a defect.

---

## 16. Materials cards

Created two materials: one short (title/source/notes filled normally), one with a **522-word** note pasted via `execCommand('insertText', …)` into the Notes field.

**Card height behavior — confirmed severe and unbounded.** The Notes field (`.ed-material-body`) is a deliberately auto-growing `<textarea>` with **no scroll, no max-height, and no manual resize**: `overflow: hidden` (with the code comment *"it grows to fit — no inner scrollbar"*), `resize: none`. Measured live: with the 522-word note, the textarea's own rendered height was **3024px**, `scrollHeight` also 3024 (i.e., truly that tall, not clipped). This single card was tall enough to push the entire rest of the Navigator — the project tree (Sections, Comments, Cuts, Versions), the other Material, the "Add material" button — thousands of pixels below the fold. Confirmed this persists across navigating to other views (Editor handoff, Script) since the panel state doesn't reset (see #2) — the giant card followed the writer around the whole session until removed.

Source: `apps/studio/src/shared/autoGrow.ts` (shared ResizeObserver-driven auto-fit, by design, for "textarea that must always show their full content"); `apps/studio/src/pages/editor/properties.css:319-328` (`.ed-material-body`, `overflow: hidden`, `resize: none`).

**Editing:** straightforward — Title/Source/Notes/Direct quotation/Rights are all plain inputs/textareas, editable in place, no separate edit mode.

**Linking flow (material passage ↔ manuscript range), tried end-to-end:**
1. Select a phrase in the manuscript (real double-click + shift-click drag; synthetic `Range`-based selection was flaky here — see note below).
2. Edit menu ▸ **"Link source passage"**. Note: the Edit menu also has a **"Link to source ▸"** submenu, listing each Material by name — a *different*, coarser feature (links the whole current *section* to a Material for Coverage/attribution, `commands.ts:456-482`) that a first-time user could easily reach for by mistake given the near-identical name sitting right next to it.
3. A banner appears at the top of the Materials panel: *"Manuscript: '{quote}' / Select words in one Material's Notes, then use that Material's link action. / Cancel"* — but the panel may already be scrolled far down (see the 3024px card above), so this banner can be scrolled off-screen and easy to miss.
4. Select words inside the *target* Material's own Notes field (real mouse drag; this is what actually arms the per-material "Link selection from {title}" button — it listens to the textarea's native `select` event, `MaterialsTab.tsx:221`).
5. Click that Material's **"Link selection from {title}"** button — small, plain text, positioned below the Rights field, with no visual distinction from ordinary body text until hovered/enabled.
6. On success: a "1 source" badge appears on the section heading, the Inspector's Sources card shows the attached pair with "Go to passage"/"Go to source" jump buttons, and the Materials card shows the same pair with "Go to manuscript"/"Unlink passage".

**Confirmed this succeeds** — but also confirmed it **fails completely silently** in at least one reproducible case: if the pending manuscript target (`passageTarget`) has gone stale by the time "Link selection from…" is clicked, `onLinkPassage` (`EditorPage.tsx:1655-1662`) calls `isCurrentPassageTarget()` (`EditorPage.tsx:164-174`, an exact-substring re-match against the section's current body), and on a mismatch it silently clears the pending state and returns `null` — **no toast, no error, no visual feedback at all**; the UI just reverts to "not linked" as if nothing had been attempted. This was reproduced during testing (the same steps that worked cleanly once failed silently on an earlier attempt, with no discernible difference from the user's side).

**Severity: hurts daily** for the auto-grow card height (a genuinely bad interaction the moment any research note runs past a couple of paragraphs — very likely for real research material) and for the silent-failure path in linking; **blocks writing** is too strong (there's no hard stop, and short notes / careful re-tries work), but a writer pasting a real ~500-word source excerpt will hit the giant-card problem immediately and may not realize the rest of their project tree hasn't disappeared, just been pushed 3000px down.

---

## 17. Shorts estimated time

Marked two sections for reel/short (Hook, CTA). Checked every surface that could plausibly show a duration:

- **Reels lens** (canvas ▸ Reels toggle): shows one **aggregate** figure at the top — *"2 marked moments · 78 words · 1 min run"* — summed across all marked shorts, not broken out per clip. Each individual marked section below it shows its label and full text, but **no individual word count or runtime** next to it.
- **Deliverables ▸ Shorts export**: lists each marked section with Hook/Caption fields to fill in — **no duration figure anywhere on this view**, individual or aggregate.
- **"Shorts to cut" tree rows**: pure locator rows (click to jump to the section) — no duration shown.
- **Per-section Runtime** (Inspector, when that section is selected) exists and is accurate (e.g. "Runtime ≈ 0 min" for a 41-word Hook) — but it's the section's runtime as part of the whole script, never framed as "this Short's length," and requires clicking into that specific section to see it at all.

**Missing:** a per-clip duration on the one surface built for reviewing marked shorts together (the Reels lens) or on the export/deliverable list — a writer with several marked shorts of different lengths has no way to compare their estimated runtimes side by side; they'd have to click each section individually and read its general Runtime figure, then remember it.

**Severity: hurts daily.**

---

## 18. Teleprompter/autocue

**Confirmed shipped and reachable, in two places** — contradicts the assumption that it isn't built anywhere:

1. **File ▸ Export ▸ "Teleprompter script (.txt)"** — a direct export preset, confirmed live in the File menu's Export submenu alongside "Captions (.srt) — needs scene timings (coming later)", "Plain text (.txt)", "Markdown (.md)", "Script + sources (.md)".
2. **File ▸ Hand off** — the exported `.zip` bundles the same teleprompter text as `01-script/teleprompter.txt` automatically.

Both point at the same generator, `toAutocue()` in `packages/core/src/export.ts:105-141`, registered as `export.autocue` (`export.ts:280-284`) and reused by the Hand-off packet recipe (`packages/packs/src/publishRecipes.ts:65`). Its sentence-splitting was independently hardened in an earlier walkthrough (per `docs/studio/reference/long-video-walkthrough-2026-08-16.md`) so it no longer breaks a URL across two lines.

**Severity: n/a (feature exists and is reachable)** — if the owner's original concern was "does this exist," the answer is yes, from a discoverable File-menu location; if the concern is deeper (e.g. Export vs. Hand-off producing it in two different files/flows, or discoverability of "Export" as the place to look), that's a separate, narrower question not raised by the original list.

---

## 19. "Writing" outside projects

**Confirmed: yes, standalone documents exist alongside typed projects, and the Library actively encourages creating them.**

The Library's "NEW" row offers three tiles — **Video script**, **Short**, **Newsletter** — each a `+` tile with a one-line description ("Measured in minutes of runtime", "Up to 45 seconds", "Measured in minutes to read"). Clicking one of these creates a document **immediately**, with no project-type prompt, no naming step — it drops straight into the editor. That document lands in a special catch-all bucket that the Library displays exactly like a project group (a "**Writing**" heading, "N document(s)", an "Open" button) — but inside the editor, its Navigator root is shown as a real project node named "Writing" with type **"Blank project"** (`Project.metadata.projectTypeId`), holding whatever number of these standalone documents have been created (grew from 1 to 2 during testing, just by clicking the tile twice).

This is a **second, separate path** from **"+ New project"**, which prompts File ▸ New project ▸ **Long video** / **Blank project** and creates an explicitly named, typed project container up front (its own row in the Library, distinct from "Writing").

So: standalone "writing" that isn't inside any (explicitly-created) project absolutely still exists and is the *first* thing offered on the Library's home screen — a writer's very first action, following the most prominent UI on the page, produces a document with no real project identity, sitting in an implicitly-created "Writing" pseudo-project that behaves like a project (has its own Materials, tree, etc.) but was never named or chosen as one.

**Severity: hurts daily** as a conceptual/discoverability issue (two different "start writing" paths that produce structurally different results, the more prominent one being the less intentional one) rather than a functional bug — both paths work correctly on their own terms.

---

## 20. General smoothness

- **Console errors:** **zero**, across the entire session (project creation, English + Arabic writing, comments, threads, promises, held-beat UI, materials, linking, Reels lens, Packaging, Captions, Deliverables, Hand-off menu, Library navigation, multiple full reloads). Only benign dev-mode noise (`[vite] connecting/connected`, the React DevTools info banner).
- **Typing lag:** no perceptible lag observed at any point typing real paragraphs (English or Arabic) via `execCommand('insertText', …)` against a focused live editor. A synthetic per-character timing loop (207 chars, single-character `insertText` calls) measured **~0.025ms/char** of synchronous JS time — this is a weak proxy (it doesn't capture paint/layout cost the way a real keystroke-by-keystroke measurement would) but is at least consistent with "no observed jank" throughout extensive manual use.
- **Layout shift / flicker:** none observed from the app itself under normal use. The one reproducible layout disruption is #16's Materials auto-grow card (a legitimate, if extreme, *content-driven* height change, not jank) and the stale-selection-bar flicker noted in #4.

**Severity: cosmetic / not applicable** — this surface is clean.

---

## Summary table

| # | Confirmed / Refuted | Severity |
|---|---|---|
| 1 | Confirmed — fixed 70ch/64ch column, no resize path | hurts daily |
| 2 | Confirmed — no close affordance, code has no path to null | hurts daily |
| 3 | Refuted — collapses via header button, View menu, ⌘B | cosmetic (discoverability) |
| 4 | Confirmed reliable for same-section EN/AR; cross-section silently drops the bar; stale-bar flicker found | hurts daily / cosmetic |
| 5 | Confirmed — 60+ instructional sentences, worst on Packaging/Captions/On-screen text | hurts daily |
| 6 | Confirmed — 1px wavy terracotta underline | cosmetic |
| 7 | Confirmed — native browser menu only, zero custom app menus anywhere | hurts daily |
| 8 | Confirmed — 22px/600 heading vs 18px/400 body; red-ish label is the non-editable Role marker | cosmetic |
| 9 | Confirmed — no autofocus on open; clicking gaps/below-text does nothing | hurts daily |
| 10 | Confirmed — RTL/section-tools fix holds, 103px clearance | verified, no action needed |
| 11 | Confirmed — insert-between works but zero scroll/focus/confirmation feedback | hurts daily |
| 12 | Partially confirmed — Inspector is stale/single-section; Threads/Promises/Held Beats/Reels DO have an overview (Shelf ▸ Rhythm, off by default); Takes has none | hurts daily |
| 13 | Confirmed — marking UI says "Reel", consuming UI says "Short", systematically | hurts daily |
| 14 | Confirmed — Findings is a tab inside the off-by-default Shelf, no menu/shortcut/status-bar entry of its own | hurts daily |
| 15 | Confirmed — one bar, project chrome + Promise strip (title/hook mirrored from Packaging/canvas) | cosmetic |
| 16 | Confirmed — unbounded 3024px auto-grow card; linking flow works but fails silently on stale state | hurts daily |
| 17 | Confirmed — only an aggregate total exists (Reels lens); no per-clip duration anywhere | hurts daily |
| 18 | Confirmed shipped — File ▸ Export ▸ Teleprompter script (.txt), also in Hand-off zip | verified, exists |
| 19 | Confirmed — Library's most prominent tiles create untyped "Writing" pseudo-project documents, separate from "+ New project" | hurts daily |
| 20 | Confirmed clean — zero console errors, no observed lag or layout shift from the app | cosmetic / n/a |

## The three worst problems overall

1. **#16 — Materials Notes field auto-grows without bound (3024px for a 522-word note) with no scroll, no collapse, no max-height**, and it drags the entire Navigator (project tree included) thousands of pixels down with it, compounded by **#2** (that panel then can never be closed again). Any writer who pastes a real research excerpt hits this on the first try.
2. **#9 — no autofocus on opening a document, and clicking anywhere between or below sections does nothing** — every session starts with a wasted click, and the canvas does not behave like the "one continuous editable page" it's supposed to be (ADR 0003) the moment the cursor leaves a paragraph's own text.
3. **#13 — the Reel/Short naming split is systematic, not a typo**: every entry point for marking a moment (canvas chip, Inspector, Edit menu, View menu, command palette) says "Reel," while every place that moment then shows up (tree row, Deliverables node, Editor Handoff heading) says "Short" — a writer has to learn that these are the same feature under two different words.
