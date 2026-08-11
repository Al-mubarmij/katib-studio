# 04 · Studio UI Spec — Write & Reference (Phases 2–3)

Status: design/spec only. No code, config, `var/`, or git touched while writing
this. Screen-level zoom of `docs/studio-merge/02-studio-build-spec.md` §3
Phases 2–3, grounded in `docs/studio-merge/01-anchor-model-design.md`,
`docs/DEVIATIONS.md` D-029/D-030, and direct read-only inspection of the
running app at `http://localhost:5174` (the Episode Workbench —
`app/src/routes/workbench/*`) and the external Studio clone (via
`studio-source-inventory.md`, design reference only, never copied verbatim).

Every binding named below (`GET`/`POST /api/...`) is restated from the build
spec for convenience; this document does not introduce new endpoints beyond
what that spec already flags as implementation prerequisites (none needed for
Phases 2–3 — see §5).

---

## 0 · Owner summary (plain language)

Studio replaces the Workbench's draft pane with a proper writing screen, built
in two steps.

**Write mode** looks almost exactly like today's draft pane — a big RTL
textarea, a word count, a Save button — with three things added: a small note
field next to Save ("what changed in this version?"), a **Focus mode** that
hides everything except the page you're writing, and a real **⌘K** command
box that can jump anywhere, search anything, or run any of the app's 18
decision verbs without touching the mouse. Saving, the crash-safety net that
already protects your words if the app closes unexpectedly, and what happens
if two tabs save at once — none of that changes. It's the same safety net,
just with a proper home. Cost numbers and the AI spend meter are gone from
this screen entirely; they move to a separate area later (Finish, Phase 7).

**Reference mode** is the same screen with research docs opened beside the
draft instead of research panels stacked below it — click a source, read it
in place, keep typing. Beside it: "have I said this before?" search across
every past episode, a check for numbers that don't match your research, a
read-out of what research never made it into the script (and vice versa),
and a **Context Basket** — a pin button on each source that narrows what an
AI pass is allowed to look at when you ask it to read the research for you.
Five AI helpers that read research rather than the draft (a digest, a
research-gap check, joke-matching, joke-mining, an episode brief) live here,
each behind its own button — nothing runs on its own, ever.

**What doesn't change under the hood.** Every save, every AI run, every pin
is one of three things Deewan already has: a save, a decision, or an action
verb. Nothing in this spec asks for a new save mechanism, a new AI pipeline,
or a new kind of confirm dialog. The two genuinely new pieces of UI are the
four/five-mode shell itself and a Context Basket that lives in the browser
(not the server) for now.

**What you'll notice missing, on purpose.** No cost chip anywhere near the
draft. No AI text appearing while you type — every AI result is something you
asked for, labeled, and sitting in its own card until you decide what to do
with it. No block-by-block "quick actions" yet (that needs the anchor model,
which is a separate, concurrent piece of work) — Write mode edits the whole
document as one piece of text, exactly like today.

---

## 1 · Studio shell

### 1.1 Regions

```
┌───────────────────────────────────────────────────────────────────────┐
│ HEADER  (fixed, 56px)                                                 │
│  ← Back to episode   Episode title (bidi)   v{N}  [Write|Reference|   │
│  Arrange*|Audition*]         [⌘K] [Focus] [Save Version ▾] [◧][◨] [Finish›]│
├───────────┬───────────────────────────────────────┬───────────────────┤
│ LEFT      │ CENTER — the manuscript canvas         │ RIGHT             │
│ PANEL     │ (persistent across Write ⇄ Reference,  │ PANEL             │
│ (toggle)  │  see §1.3)                              │ (toggle,          │
│           │                                         │  Reference only  │
│           │                                         │  in this scope)  │
└───────────┴───────────────────────────────────────┴───────────────────┘
```

Three-region CSS grid, matching the Workbench's existing
`grid-cols-[380px_minmax(0,1fr)]` idiom (`WorkbenchPage.tsx:124`) extended to
three columns: `[360px_minmax(0,1fr)_380px]` when both panels are open,
collapsing the relevant column to `0` (not `display:none` — panels animate
open/closed, content unmounts on collapse to stop needless fetches) when a
panel is toggled off. Below the `lg` breakpoint (matching the Workbench's
existing `lg:grid-cols-[...]` responsive rule), panels stack: header → active
panel content (if open) → canvas, single column, panel toggles become an
overlay/sheet rather than a persistent column. This spec does not introduce a
new breakpoint scheme — reuse the Workbench's existing one.

`Arrange*`/`Audition*` mode tabs render **now** (Phase 2 ships the four/five-
mode header even though only Write and Reference are wired) so ⌘1–⌘4 have
somewhere real to land, but their tab bodies are the app's existing
`NotBuiltYet` pattern (same "honest placeholder, never fake success" idiom
already used elsewhere — see `studio-source-inventory.md` §5's citation of
`components/NotBuiltYet.tsx`), not a stub of clone UI. Clicking `Arrange` or
`Audition`, or pressing ⌘2/⌘4, switches the mode indicator and center-canvas
surroundings honestly say "Arrange isn't built yet — reorder your draft by
editing it directly for now," with a link back to Write. This keeps the
shell's mode-switcher truthful from day one instead of silently omitting two
tabs and then inserting them later.

**Finish** (top-right, `Finish ›`) is a **reserved slot, not a route, in
Phases 2–3.** Render the button disabled with a tooltip "Coming in a later
phase" rather than linking anywhere — do not point it at the current
Workbench's Packaging/Production panels as a stopgap; that would relocate
D-029 #1/#2-violating chrome (audience stats, cost) into Studio's peripheral
vision the moment the button is clickable, precisely what D-029 forbids. See
§6 for the explicit owner call this implies about the old Workbench route.

### 1.2 Header bar, left to right

| Element | Behavior |
|---|---|
| `← Back to episode` | `AppLink` to `/episodes/{ep}`, same as today's `workbench.backToEpisode` |
| Episode title | `<Bidi>` wrapped, Arabic title RTL inside the LTR-chrome header, exactly as `WorkbenchPage.tsx`'s `dir="ltr"` outer frame today |
| `v{N}` chip | Current doc version number, read from the same `docQuery` that backs the canvas; a plain chip, not a link (the Versions panel, §2.7, is the link) |
| Mode tabs | `Write` / `Reference` live; `Arrange` / `Audition` present but honest-placeholder (§1.1). Active tab underlined/filled per existing tab styling conventions elsewhere in the app (reuse, don't invent a new tab component if one exists) |
| `⌘K` button | Opens the command palette (§1.6); shows the literal glyph `⌘K` as a hint, same convention as `KeyboardSheet.tsx`'s `<kbd>` |
| `Focus` toggle | Enters/exits Focus mode (§1.5) |
| `Save Version ▾` | Primary button; the `▾` opens the note-field popover inline (§2.3) rather than a separate dialog — clicking the button body with no note saves with an empty note, exactly as today's Save has no note at all |
| Panel toggles `◧ ◨` | Show/hide left/right panel; both default **open** on first visit to a mode that has content for them (Write: left open, right absent per §1.1; Reference: both open), matching the Workbench panels' `defaultOpen = true` convention (`Panel.tsx`) |
| `Finish ›` | Disabled/reserved, §1.1 |

### 1.3 Mode switching and the persistent canvas

**Load-bearing decision:** the center draft canvas is **one component
instance owned by the Studio shell**, not remounted per mode. Write and
Reference differ only in which panels surround the canvas — the canvas
itself (its `draft`/`savedText`/`baseVersion`/dirty state, exactly
`DraftPane.tsx`'s `ScriptEditor` state today) survives a mode switch
untouched. Consequences, all intentional:

- Switching Write → Reference → Write mid-edit loses nothing; there is
  nothing to lose, because nothing unmounted.
- `⌘S` / "Save Version" work identically regardless of active mode, since
  there is exactly one draft to save at any time, not one per mode.
- Reference mode's draft view is **not read-only**. The writer can keep
  typing while a research doc is open beside it; Reference only changes what
  surrounds the canvas, it does not lock it. (If the owner wants Reference to
  be read-only-while-consulting, that is an explicit scope call to make
  before implementation — flagged in §6, not assumed here.)
- Arrange/Audition (out of scope) will, when built, *replace* the center
  region instead of merely surrounding it (Arrange shows the spine list,
  Audition shows a split diff) — that is a Phase 4/6 concern and does not
  affect this spec's canvas persistence rule for Write/Reference.

### 1.4 Panel docking, general rules

- A panel is a full-height column, internally scrollable, independent of the
  canvas's own scroll position (same "never let a child stretch the page"
  rule `ResearchPanel.tsx`'s in-panel reader already enforces — see §3.2).
- Toggling a panel closed animates its width to 0 and **unmounts its
  content** (not just visually hides it) — a closed Reference-mode right
  panel stops polling number-check/coverage/concordance entirely, matching
  the app's existing discipline of not fetching what nothing on screen needs.
- Panel open/closed state persists per-mode in the same client-side pattern
  as everything else ephemeral in Studio (§3.6's Context Basket uses the same
  idiom) — `localStorage`, keyed `studio:panels:{ep}:{mode}`, not a server
  preference. Reload restores the last panel layout for that episode+mode;
  a fresh episode defaults to both-open.

### 1.5 Focus mode

Pure chrome, no new data model — the Workbench "has no single-pane state
today," per the build spec's own framing of this as "the cheapest win in the
whole graft." Entering Focus mode:

- Collapses left and right panels (both, regardless of mode).
- Shrinks the header to a minimal strip: back-link, `v{N}` chip, a small
  "Exit Focus" control, and Save Version — mode tabs, ⌘K badge, and panel
  toggles hide (⌘K itself still works via keyboard even though its header
  button is hidden, see §1.6's "always-on" note).
- Canvas takes full viewport width, same textarea, same save/dirty/crash-
  backup behavior — nothing about the writing mechanics changes, only what's
  visible around it.
- Toggle: header `Focus` button, `⌘Shift+F`, or `Esc` to exit (not to close
  anything else — inside Focus mode, `Esc`'s only job is "leave Focus," it
  does not also try to close a palette that isn't open).

### 1.6 ⌘K command palette

A modal overlay (not a drawer — matches the clone's `StudioCommandPalette`
being a true modal, one of its better-built pieces per the source inventory,
though every data binding here is rebuilt against real endpoints, never the
clone's in-memory `StudioContext`). Opens on `⌘K`/`Ctrl+K` **globally while
Studio is mounted**, including while focus is inside the draft textarea
(browsers do not reserve this combo) and while Focus mode is active. Closes
on `Esc`, on selecting a result, or on an outside click.

**Layout:** search input at top (placeholder `"Search…"`, `dir` follows
input content per the app's bidi rules, not fixed RTL/LTR), a scrollable
result list below grouped into labeled sections, footer bar showing
`Esc to close` and the standing ownership sentence from D-029/the clone's
`ownershipNotice` copy, kept as static help text per the build spec §3
Phase 2(e)'s "keep its *sentence* as help copy, not persistent chrome."

**Result sections, in order, each independently loading/empty/erroring:**

1. **Jump to** — mode switches (Write/Reference/Arrange*/Audition* — the
   starred two still navigate, to the honest placeholder), Versions panel,
   Finish (disabled entry, same reserved-slot treatment as §1.2), and a
   route-table-driven list of the app's other top-level pages (episode
   record, Library, Ops, etc.) bound to `router.tsx`'s real route table —
   not a hand-maintained duplicate list.
2. **Search** — live query against `/search`'s existing objects+ask
   retrieval (`SearchPage.tsx`'s `apiGet<SearchPayload>('/search', {params:
   {q}})` pattern, reused verbatim) as the user types, debounced; each hit
   navigates via its own `ref.href` exactly as `SearchPage` does today.
3. **Do** — the 18 decision verbs (`episode-intake`, `re-pair`,
   `source-lost`, `claim-correction`, `episode-create`, `episode-edit`,
   `episode-archive`, `episode-restore`, `run-rerun`, `run-cancel`,
   `job-start`, `comment-hide`, `connection-change`, `workbench-current`,
   `library-item`, `source-declare`, `ai-feedback`, `prompt-edit`), each
   entry opening that verb's existing ceremony/ confirm UI exactly as if
   triggered from its normal location elsewhere in the app — the palette is
   a launcher, not a second implementation of any verb's UI. Only verbs
   meaningful with no extra context preselected should surface here without
   a subject (e.g. `workbench-current` against the open episode); a verb
   that fundamentally needs a picked subject the palette doesn't have yet
   (e.g. `re-pair` needs a specific pairing candidate) is a candidate to omit
   from this list rather than open a half-context dialog — implementer's
   judgment per verb, not mandated case-by-case here.
4. **Run a pass** — the pass registry (`GET /api/episodes/{ep}/passes`),
   filtered to the passes actually reachable from Studio's current scope:
   the four in-Write span passes (`register_translate`, `voice_consistency`,
   `sensitivity_read`, `cold_read`) and the five Reference passes (`digest`,
   `research_gap_audit`, `jokes_match`, `jokes_mining`, `episode_brief`).
   Selecting one runs it exactly as its normal button would (§2.8/§3.7) —
   the palette does not bypass the "labeled + editable + dismissable" card
   flow, it only saves the trip to find the button.

**Always-bound shortcuts** (fired by a real `keydown` listener attached once
per Studio mount — the clone's decorative-only `<kbd>` badges are explicitly
what this must not be, per the build spec's "unlike the clone, its
shortcuts... must actually fire"):

| Shortcut | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Toggle palette |
| `Esc` | Close palette (if open) → else exit Focus mode (if active) → else no-op |
| `⌘1` | Write mode |
| `⌘2` | Arrange mode (placeholder) |
| `⌘3` | Reference mode |
| `⌘4` | Audition mode (placeholder) |
| `⌘S` | Save Version (same handler as the header button; still respects "disabled while not dirty" — see §2.3) |
| `⌘Shift+F` | Toggle Focus mode |

All bindings must be guarded the same way the app's existing global `?`
shortcut already is (`KeyboardSheet.tsx`): never fire while focus is in an
`input`/`textarea`/`select`/`contenteditable` **except** the ones that must
still work from inside the draft textarea (`⌘K`, `⌘S`, `⌘Shift+F`, and the
mode-switch numbers) — these five are deliberately exempted from that guard
because a writer mid-sentence is the primary user of all five. This exemption
list is the one piece of `KeyboardSheet.tsx`-adjacent logic this spec asks to
diverge on, and should be documented there when built (§1.10's "shrinking
the Specified-not-built section" also touches this file).

### 1.7 Routing

- `/episodes/$ep/studio` — the primary route, registered with the same
  exact-segment-priority care the existing comment in `router.tsx` already
  calls out for `/episodes/bootstrap` vs. `/episodes/$ep` (build spec §3
  Phase 2(b) names this explicitly).
- `/studio` (top-level) — **do not hard-code an episode** the way the clone
  does (`ep="san3"`, flagged in the source inventory §9 as a real limitation,
  not a feature to imitate). Instead: reuse `WorkbenchPage.tsx`'s existing
  `GET /api/workbench` current-episode read (`CurrentEpisodeIndicator`'s
  query, `qk.workbench()`) — if `current_ep` is set, redirect to
  `/episodes/{current_ep}/studio`; if not, render an episode picker (the
  existing Episodes list/board, reused, not rebuilt) with the empty-state
  copy "No current episode set — open one below or set one from its record."
  This is a genuinely better behavior than the source it's modeled on, not a
  gap being carried forward.

### 1.8 Shell-level states

| State | Behavior |
|---|---|
| Loading (episode/doc not yet fetched) | Same `ObjectPage`/`AsyncRegion` skeleton idiom the Workbench uses today (`WorkbenchPage`'s `ObjectPage` wrapper) — header renders with a loading label, canvas area shows the existing loading placeholder, panels show their own independent loading skeletons once mounted |
| Empty (episode has no script doc yet) | Canvas shows the same "Start the script" CTA as today's `StartScriptPrompt` (§2.10) — panels still render (Reference's research list is meaningful even before a script exists) |
| Error (episode 404 / fetch failure) | Same `ObjectPage` 404-vs-error split already used app-wide — "an episode id that does not exist must say so, not spin" |
| Offline | Existing app-wide offline banner (`offline.ts`/`useConnectivity`) applies unchanged; additionally, Save Version and every palette "Do"/"Run a pass" entry must show as disabled with the existing `errors.offlineWrite` reasoning, matching `useAction.ts`'s "the button explains" rule — never accept the click and fail after |

### 1.9 Reuse vs. new (shell)

**Reuse as-is:** the entire save contract (§2.3–2.5); the Reader as the
Versions panel's backing (§2.7); the SSE stream (`app/src/lib/sse.ts`, one
connection); `router.tsx`'s registration pattern; `/search`'s retrieval;
`ObjectPage`'s loading/404/error split; `AsyncRegion`/`ErrorState`/
`DegradedNotice`; the offline banner and `useAction`'s offline refusal;
`Panel.tsx`'s accordion a11y pattern where a panel needs internal sections
(e.g. Reference's stacked sub-sections, §3).

**Genuinely new:** the shell's three-region grid and mode-tab bar; the
persistent-canvas-across-modes architecture (§1.3); Focus mode's chrome
collapse; the real ⌘K palette and its always-on keydown listener; the
`/studio` current-episode redirect (§1.7, an improvement on the clone, not a
port of it); the reserved/disabled Finish slot; the honest-placeholder
Arrange/Audition tabs.

---

## 2 · Write mode

### 2.1 Layout

Left panel (open by default): **Navigator** — Sections rail + Versions
(§2.6–2.7), 360px. No right panel in Write mode for this scope (the toggle
exists in the header per §1.2 but Write mode has nothing to put there without
a block/Inspector model, which is explicitly deferred past the anchor model
per build spec Phase 2(d) — render the right-panel toggle disabled while in
Write mode, tooltip "Nothing to show here yet"). Center: the draft canvas,
full remaining width.

### 2.2 Draft canvas

Functionally identical to today's `ScriptEditor` (`DraftPane.tsx:156-439`) —
this is the one piece of Write mode this spec asks to carry forward almost
unchanged, not redesign:

- One `<textarea dir="rtl">` over `body_ar`, `reading` typography class, min
  height ~420px, resizable vertically.
- Live word count (`counts.words`), computed client-side, same trim/split
  logic as today.
- Dirty indicator (`workbench.draft.dirty`) when `draft !== savedText`.
- `Copy all` button, clipboard write with graceful denial handling.
- `Ctrl/Cmd+S` inside the textarea saves (existing binding), unchanged.

### 2.3 Save Version — button + note field

**This is the one new piece of Write-mode UI**, and it is UI-only: the
backend field (`ArtifactCreate.note`) and its persistence
(`busclient/artifacts.py:112-115`) already exist and need no schema work.

- The header's `Save Version ▾` button, clicked on its `▾`, opens a small
  inline popover (anchored to the button, not a full modal — this must stay
  low-ceremony, consistent with D-029's no-ceremony stance) containing a
  single-line text input, placeholder `"What changed in this version?
  (optional)"`, and a `Save` button inside the popover.
- Clicking the button body (not the `▾`) saves immediately with whatever
  note text is currently in the (possibly empty) field — the popover does
  not have to be open for a save to fire; it only has to have been filled in
  at some point before this save if the writer wants a note on it.
- The note field's content is **not** persisted across saves — after a
  successful save it clears, so the next save starts blank (a stale note
  from three saves ago silently reappearing on this one would misattribute
  it).
- Disabled state: identical to today's `disabled={!dirty}` rule — an
  unchanged draft has nothing to save, note or not.
- On success: same `workbench.draft.saved`-style toast as today, `baseVersion`
  advances, `savedText` syncs, crash backup clears (§2.4).
- The note is plain text, no markdown, no length limit beyond what the
  underlying field already enforces server-side (not itself designed here —
  read `ArtifactCreate.note`'s existing constraint, don't invent a new one).

### 2.4 Crash backup (localStorage)

**Reuse as-is, unchanged**, exactly `DraftPane.tsx:39-78` and the init effect
at `:194-209`:

- Key: `workbench:draft-backup:{ep}` — **keep this exact key**, do not
  rename it to a `studio:`-prefixed one; Studio is replacing the surface
  that reads/writes it, not the storage contract, and a rename would orphan
  any backup sitting in a writer's browser from a session that started
  before the cutover.
- Write on every keystroke (`onChange`), never debounced.
- Restore only if `backup.saved_at > doc.updated_at` — strictly newer than
  the server, never blindly preferred.
- Clear on successful save; **never** clear on a 409 (§2.5).
- The `restored` banner (`workbench.draft.restoredFromBackup` +
  `Discard backup` button) renders identically in Write mode.

### 2.5 409 conflict recovery

**Reuse as-is, unchanged**, exactly `DraftPane.tsx:243-280`:

- On a 409 from `POST /api/artifacts`, show the conflict banner naming the
  version that actually landed (`workbench.draft.conflictVersion`) when the
  problem carries one, else the generic conflict copy.
- Single recovery action: **"Load latest"** — refetches the doc, replaces
  the on-screen draft and `baseVersion` with the server's current state.
  **No force-overwrite option** — `ArtifactCreate` has no such field, and
  this spec does not ask for one; a client-side fake would silently no-op or
  worse, per the existing code comment this carries forward verbatim.
- The localStorage backup is left untouched by "Load latest" — the
  pre-conflict draft that gets discarded from the textarea stays recoverable
  from the backup if the writer reloads, exactly as today.

### 2.6 Sections rail

Reuse `SectionsRail.tsx` verbatim, relocated from "a compact strip over the
draft pane" to the Navigator panel's top section. Same behavior: sections are
a pure function of the text (`split_sections`), clicking jumps the textarea
selection to a heading or opening words, best-effort with a quiet
`section-jump-miss` note on failure — none of this changes.

**Forward hook for D-030's review chip** (see §2.9): once the anchor model
lands, each section chip in this rail gains a small non-blocking indicator
when its underlying anchor was re-attached via the similarity matcher rather
than an exact match (a heavily-edited block). Design the chip's markup now
with room for this addition — a small dot/flag in the chip's corner — so
wiring it later is additive, not a rail redesign.

### 2.7 Versions panel

Not a new panel — a link. The Navigator's second section is a compact list
(reusing the Reader's `GET /api/docs/{doc_id}/versions` data) of recent
versions with their note (if any), each linking to the real Reader
(`/library/doc/{doc_id}?v=`) for the full snapshot/diff view. **Do not**
reimplement snapshot/restore/diff inside Studio — the build spec is explicit
that the clone's "Version Snapshots" panel fakes restore (only moves a UI
badge) and Studio must not repeat that; every version link here opens the
real Reader, which already does diffing and full-text display correctly.

### 2.8 Per-span Assists (register / voice / sensitivity / cold-read)

Genuinely new UI, gated as optional for this phase per build spec §3 Phase
2(e) — flag explicitly if descoped, but design it now so it's ready:

- Selecting text in the draft textarea reveals a small floating toolbar
  above the selection (or a fixed toolbar row above the canvas if a floating
  one is judged too fiddly against a `<textarea>`'s native selection API —
  implementer's call, not mandated) with four buttons: **Register**,
  **Voice**, **Sensitivity**, **Cold read** — mapping 1:1 to
  `register_translate`, `voice_consistency`, `sensitivity_read`, `cold_read`.
- Clicking one runs that pass with the **current selection** as ephemeral
  input (not persisted as a new "needs" concept — the existing
  `run_workbench_pass`/`needs` mechanism already resolves `draft` input; this
  just means the trigger passes the selection text as an override rather
  than the whole document, mirroring the existing per-section chunk-override
  pattern `engine/workbench_passes.py` already uses for long-output chunking,
  §Phase 3 wording).
- Result renders as a small dismissable card anchored near the selection —
  same "labeled + editable + dismissable" rigor as every other pass card
  (`workbench.assists.aiChip`, model/cost/time row — **minus the cost/time
  chip**, since D-029 #2 forbids cost display in the writing surface even at
  this granularity; keep model name only if that reads as useful, drop
  `cost_usd` from this specific card's rendering).
- No auto-run, no ghost text, no ambient suggestion — the toolbar only
  appears on an active selection, and even then does nothing until clicked.
- If descoped for Phase 2: the toolbar simply does not ship, and this
  section is the ready-to-build spec for whenever it does — no shell change
  needed to add it later, since it's scoped entirely inside the canvas
  component.

### 2.9 Review chip (D-030)

D-030: "On a heavy rewrite, anchors re-attach automatically and the affected
blocks get a non-blocking 'review' chip — no confirm-modal." This is an
**anchor-model-dependent** feature (hard dependency on
`01-anchor-model-design.md` §5's matcher landing) and cannot render real data
until then. Design now, wire later:

- Surface: a small chip on the affected section's entry in the Sections rail
  (§2.6), not inline in the textarea body (never mark up the body text
  itself — the anchor model's §8 bidi-safety rule is explicit that no marker
  ever gets embedded in the stored/rendered text).
- Copy: `"Re-anchored — check this is still the right passage"` (working
  copy, not final), with a tooltip explaining why (favor-continuity policy
  matched this block to its pre-edit anchor via similarity, not exact
  content match).
- Interaction: purely informational. Clicking it does **not** undo anything,
  open a diff, or gate any action — it is dismissible per-chip (clears the
  flag client-side for that session; the underlying anchor's re-attachment
  already happened server-side regardless of whether anyone looks at the
  chip). No confirm modal anywhere in this flow, matching the no-ceremony
  stance restated throughout D-029/D-030.
- Until the anchor model ships, this chip renders for **zero** sections,
  always — it is not simulated or faked from a weaker signal (e.g. "text
  changed a lot since last save" heuristic) in the interim; an honest absence
  beats a fake presence, per the app's own standing "never fabricate" rule.

### 2.10 No-script-yet state

Reuse `StartScriptPrompt` verbatim (`DraftPane.tsx:126-150`): centered empty
state, `workbench.draft.emptyTitle`/`emptyBody` copy, a single "Start the
script" primary button that fires `episode-edit`/`start-script`
(creates the doc + its v1 artifact). Panels (Navigator, and in Reference
mode, the research list) still render normally even in this state — a
research-only episode with no script yet is explicitly a normal state (D-029
framing), not degraded.

### 2.11 Write-mode states

| State | Behavior |
|---|---|
| Loading | Skeleton in canvas region only; header/panels render independently once their own data arrives |
| Empty (no script doc) | §2.10 |
| Error (doc fetch fails) | `ErrorState` with retry, same as today's `docQuery.error` branch |
| Degraded (doc marked degraded) | `DegradedNotice`, same as today |
| Saving | Save button shows loading spinner, stays disabled to double-submission (existing `saving` guard) |
| Conflict (409) | §2.5's banner replaces the generic error banner |
| Offline | Save button disabled with offline reasoning (§1.8); crash backup keeps writing locally regardless — offline is exactly when it matters most |

### 2.12 Write-mode keyboard

Beyond the shell-wide bindings (§1.6): `Ctrl/Cmd+S` inside the textarea
(existing, unchanged); no other Write-specific bindings introduced.

### 2.13 Reuse vs. new (Write mode)

**Reuse as-is:** the entire `ScriptEditor` save/dirty/backup/conflict
mechanics (§2.2–2.5); `SectionsRail` (§2.6, relocated only); `StartScriptPrompt`
(§2.10); the Reader as Versions' backing (§2.7).

**Genuinely new:** the note-field popover on Save Version (§2.3, UI only);
the per-span Assists toolbar (§2.8, optional-this-phase); the review-chip
surface on section chips (§2.9, renders nothing until the anchor model
ships).

---

## 3 · Reference mode

### 3.1 Layout

Left panel (open by default): **Sources** — research doc list + in-panel
reader, 380px (matches the Workbench's existing left-column width). Center:
the same persistent draft canvas as Write mode (§1.3), unchanged, still
editable. Right panel (open by default): **Research tools** — Context
Basket summary at top, then three stacked sub-sections (Number check,
Coverage, Concordance search) below it, then the five Reference-mode pass
cards at the bottom, 380px.

```
┌───────────────┬─────────────────────────┬───────────────────┐
│ Sources        │ Draft canvas (same      │ Context Basket     │
│ (doc list +    │ instance as Write mode) │ ─────────────────  │
│ in-panel       │                         │ Number check        │
│ reader)        │                         │ Coverage            │
│                │                         │ Concordance search   │
│                │                         │ ─────────────────  │
│                │                         │ digest               │
│                │                         │ research_gap_audit   │
│                │                         │ jokes_match           │
│                │                         │ jokes_mining          │
│                │                         │ episode_brief          │
└───────────────┴─────────────────────────┴───────────────────┘
```

### 3.2 Research doc list + in-panel reader

Reuse `ResearchPanel.tsx`'s in-panel expandable reader **as-is** — this is
called out explicitly in the build spec as "a deliberate fix after a
walkthrough found that clicking out broke flow: do not regress this."

- `GET /api/docs?ep=&role=research` backs the list.
- Each row: title (bidi-wrapped), word count, a "Read here" toggle that
  expands an internally-scrolling reader (`max-h-[360px] overflow-y-auto`,
  fetches `GET /docs/{doc_id}` only once expanded) — never navigates away.
  At most one doc expanded at a time (existing rule, carried forward).
  A secondary link still opens the real Reader page for jumping to a
  specific segment/version.
- Empty state: same attach-affordance-open-by-default pattern as today
  (`AttachDocumentForm ep={ep} startOpen`), so a writer mid-session in
  Reference never has to leave to attach the research they meant to consult.
- **New here, additive:** a pin toggle on each row — see §3.6.

### 3.3 Context Basket

**Genuinely new.** Ships as ephemeral, per-episode client state (same
pattern as the crash-backup localStorage key, §2.4) — `localStorage`, key
`studio:context-basket:{ep}`, value a set of pinned doc ids (and, once the
anchor model's soft dependency lands, optionally excerpt-level ids — not in
this scope). **Not a new server table in this phase** — promote to
persistence only if a later "keep-forever" need demands it.

- **Pin affordance:** each Sources row (§3.2) gets a pin toggle button —
  `Pin to Context Basket` / `Remove from Basket` (copy lifted from the
  clone's `actions.pinToContext`/`unpinFromContext`, which reads cleanly and
  needs no rewrite).
- **Basket summary:** the right panel's top section shows a compact list of
  currently pinned docs (title + a small × to unpin) and a `Clear basket`
  action. Empty state: `"Nothing pinned — every research pass sees all
  attached research by default."` This sentence is load-bearing: it tells
  the writer the *default* behavior (unrestricted) so an empty basket never
  reads as "no research available."
- **Declared-boundary behavior:** when a Reference-mode pass (§3.7) is run
  with a non-empty basket, the Run control shows a small inline note —
  `"Using {N} pinned source(s)"` — versus `"Using all attached research"`
  when the basket is empty. This is UX only: it narrows which already-
  fetched documents get passed as the pass's `research`/`library` `needs`
  inputs; it does **not** change `run_workbench_pass`'s `needs` mechanism
  itself, per the build spec's explicit framing.
- Basket state is **not** cleared on save, mode switch, or panel toggle —
  only by the explicit `Clear basket` action or a fresh browser profile.

### 3.4 Number check

Reuse `CorpusMemoryPanel.tsx`'s number-check block verbatim, relocated:
`GET /episodes/{ep}/number-check`, near-miss rows with per-item Dismiss
(routes through `ai-feedback`/`content_hash`, same suppression mechanism as
every other dismissable AI-adjacent item), matched/research-only/script-only
counts. Independent fetch — a slow/failed number-check must never block
Coverage or Concordance below it (existing "three independent calls, not one
merged endpoint" rule, restated because it directly shapes this panel's
loading-state design: three separate skeletons, not one).

### 3.5 Research-vs-script coverage

Reuse verbatim: `GET /episodes/{ep}/research-vs-script`, carried/research-
only/script-only counts, single-source collapse state
(`coverage-single-source` copy when the episode has only one research doc,
making the comparison meaningless).

### 3.6 Concordance ("said-before") search

Reuse `ConcordanceSearch` verbatim: on-submit (not live-as-you-type) query
against `GET /corpus/concordance?q=`, results grouped by episode, each hit a
bidi-wrapped snippet. No behavior change, only relocation into the Research
tools panel.

### 3.7 The five Reference-mode passes

`digest`, `research_gap_audit`, `jokes_match`, `jokes_mining`, `episode_brief`
— each rendered as a standard `PassCard` (reused component, unchanged
run/poll/dismiss/edit contract), stacked at the bottom of the right panel.
`digest` was already living in `ResearchPanel` today; the other four move
here from wherever they currently render (Assists panel) per D-030's
resolution of the build spec's §6 open item 1 ("owner: research-comprehension
passes live in Reference mode... they read research, not the packaging
chores Finish owns").

- Trigger/poll/result pattern: identical to every other pass in the app —
  `POST /api/actions/start-job` (`kind: workbench-pass`), poll
  `GET /api/runs/{run_id}`, shared `GET /api/episodes/{ep}/passes` feed
  refetch on landing. No new job kind, no new polling mechanism.
- Basket-boundary note (§3.3) renders above each of these five cards' Run
  button specifically — the four in-Write span passes (§2.8) do not need it,
  since they operate on a text selection, not a research-document set.
- Same rigor rules as everywhere: AI-chip label, editable, dismissable,
  never resurrected on re-run, **no cost/model chip** (D-029 #2).

### 3.8 Entity hyperlink hook (future, not built)

Per build spec §3 Phase 3(e): Entities/Timeline are RESERVED, not this
phase's job, but Reference must not be built in a way that precludes the
later plug-in. Concretely, for whoever implements this phase:

- The in-panel reader (§3.2) and any future excerpt-level rendering inside
  the Context Basket should route excerpt body text through a single
  rendering boundary/component (not inline `<p>{text}</p>` scattered across
  the panel) — call it something like an "excerpt body" renderer — so that
  when `entity_dossier`/`entity_mentions`/`entity_relations` ship, adding
  entity-name linkification becomes a change to that one component (wrapping
  recognized spans in a clickable element that opens a left-panel card),
  not a Reference-mode rewrite.
- **Do not build any entity detection, linking, or card UI now** — this is
  purely an architectural note to keep the excerpt-rendering path
  single-owned, so the future hook is cheap, not a partial feature to ship
  today.

### 3.9 Reference-mode states

| State | Behavior |
|---|---|
| Loading | Each of the four right-panel sub-fetches (number-check, coverage, concordance-on-submit, passes feed) and the left-panel doc list load independently, each with its own skeleton — a slow one must never blank the others (existing rule, restated because Reference is where it's most visible: four independent regions now, not three) |
| Empty — no research docs attached | Left panel shows the attach-affordance empty state (§3.2); right panel's number-check/coverage still render (their own empty states — `numberCheckEmpty`, etc. — apply independently, since "no research yet" and "research present but nothing numeric to check" are different empty states, not one collapsed message) |
| Empty — basket has nothing pinned | §3.3's "sees all attached research by default" sentence, never a bare empty box |
| Error — any one of the four right-panel fetches fails | That one section shows `ErrorState` + retry; the other three keep working (existing three-independent-calls discipline) |
| Offline | Concordance search input disabled (cannot submit a query with no connectivity); already-loaded number-check/coverage data stays visible (read-only, stale-but-honest) rather than blanking; pass Run buttons disabled with offline reasoning, same as §1.8 |

### 3.10 Reference-mode keyboard

Beyond shell-wide bindings: none specific to this mode in this scope — the
concordance search input is a normal form (`Enter` submits, matching the
existing `<form onSubmit>` today), and the in-panel reader's expand/collapse
toggle is a normal button (`Enter`/`Space` per native button semantics, no
custom handling needed).

### 3.11 Reuse vs. new (Reference mode)

**Reuse as-is:** `ResearchPanel`'s in-panel reader (§3.2);
`CorpusMemoryPanel`'s three independent fetches — number-check, coverage,
concordance (§3.4–3.6); `PassCard` for all five passes (§3.7); the Reader's
document/segment endpoints for the "open full source" secondary link.

**Genuinely new:** the Context Basket itself (§3.3, client-side only this
phase); the pin toggle on Sources rows; the basket-boundary note on the five
passes' Run controls; the excerpt-body rendering boundary as a future entity
hook (§3.8, architecture only, no visible feature).

---

## 4 · Cross-cutting rules, restated at screen level

These apply to every surface above; not repeated per-section to avoid
padding this document, but load-bearing everywhere:

- **No cost, model-id, or provider chrome in the writing canvas or its
  panels** (D-029 #2). This spans Write's canvas and Assists cards (§2.8),
  and Reference's five pass cards (§3.7) — strip `cost_usd`/model-name
  display from every card rendered inside Studio, even though the same
  `PassCard` component shows them elsewhere (Finish, once it exists). If
  `PassCard` is reused verbatim rather than forked, it needs a prop to
  suppress that row when rendered inside Studio — flag this as an
  implementation note, not a redesign of `PassCard`.
- **AI is button → job → labeled card, always, everywhere in this spec.** No
  surface in Phases 2–3 auto-runs a pass, pre-fills a suggestion, or shows
  ghost text. Every trigger is an explicit click.
- **Two rigor rules, unchanged:** every AI output is labeled, editable, and
  dismissable end-to-end; a re-run never resurrects what was dismissed.
- **Arabic-first, bidi-correct, chrome stays LTR.** The Studio outer frame
  is `dir="ltr"` exactly like today's Workbench (`WorkbenchPage.tsx`'s own
  comment: "map on the left, draft on the right never flips under Arabic
  chrome"). Every piece of Arabic content — the draft textarea, research
  excerpts, concordance snippets, section headings — renders inside its own
  RTL island via the existing `<Bidi>`/`<ContentDirection>` primitives, never
  by flipping the outer chrome. IDs, version numbers, and doc ids stay
  LTR-isolated inside any Arabic sentence they appear in (existing `<Ltr>`
  usage, e.g. `CorpusMemoryPanel`'s near-miss row).
- **One write door.** Every mutating action in both modes above is
  `POST /api/artifacts` (saves), `POST /api/decisions` (verbs with no action
  behind them), or `POST /api/actions/{verb}` (verbs with a real effect) —
  nothing in this spec introduces a bespoke endpoint.

---

## 5 · Anchor-model dependencies (from `01-anchor-model-design.md`)

Restated compactly for Phases 2–3 specifically (full table:
`02-studio-build-spec.md` §2):

| This spec's feature | Dependency | Hard/soft | Status if anchor model slips |
|---|---|---|---|
| Write mode itself (§2) | None | — | Ships regardless — whole-textarea model matches today's real backend |
| Per-span Assists (§2.8) | None | — | Operates on a live selection, not a stored id; ships regardless |
| Review chip (§2.9) | The matcher (`01-...md` §5) + its confidence signal | **Hard** | Chip surface exists in code but renders for zero sections until the anchor model ships (§2.9's explicit "no fake interim signal" rule) |
| Sections rail relocation (§2.6) | None | — | Pure UI move of an existing pure-function-backed component |
| Reference mode itself (§3) | None | — | Full-text pin/unpin and all five passes ship regardless |
| Context Basket, doc-level pin (§3.3) | None | — | Ships regardless — pins whole documents, not blocks |
| "Used in manuscript: block chips" (clone idea, **not** in this spec's Phase 3 scope) | The id scheme + a link-table pattern (build spec §2 row 2) | Soft | Explicitly deferred past this spec — not designed here, listed only for traceability |
| Entity hyperlink hook (§3.8) | Entity Canon (RESERVED, separate build), which itself needs stable segment ids | Soft (architectural readiness only) | Nothing visible ships either way; the rendering boundary just needs to exist so the future hook is cheap |

**Net effect for implementers:** everything in this document except §2.9's
review chip and §3.8's architectural note can be built and shipped without
waiting on the anchor-model lane. §2.9 should be built as inert (the chip's
markup/CSS exist, the data source does not) so wiring it later is a one-line
data-binding change, not a UI change.

---

## 6 · Open items needing an owner decision

1. **Does the old `/episodes/$ep/workbench` route stay live in parallel
   during Phases 2–6?** This spec's Finish slot (§1.1) is reserved/disabled
   rather than pointing at today's Workbench panels, which means Packaging,
   Production, Audience, and the non-Reference Assists passes have **no
   Studio-reachable home** until Phase 7 ships. Two options, neither designed
   here: (a) keep `/episodes/$ep/workbench` live and linked from the episode
   record as today, letting Studio and Workbench coexist until Finish
   absorbs the rest; (b) redirect `/episodes/$ep/workbench` to
   `/episodes/$ep/studio` the moment Write ships, accepting that those
   panels' features go temporarily unreachable from the UI until Phase 7.
   Recommend (a) — it costs nothing extra to build and avoids a UI regression
   window — but this is the build spec's call to make, not this document's.
2. **Is Reference mode's draft canvas editable, or read-only-while-
   consulting?** §1.3 assumes editable (consistent with "modes change
   surroundings, not the canvas"), but an owner walkthrough could reasonably
   prefer Reference to feel like a dedicated reading mode. Flagging because
   it changes §1.3's architecture, not just a copy tweak.
3. **Per-span Assists toolbar (§2.8) — in Phase 2 scope or deferred?** The
   build spec hedges this itself ("if/when... wired"). This document designs
   it fully so the answer is a scope toggle, not a redesign, either way.
4. **Review-chip copy (§2.9)** is placeholder English, not final; needs a
   pass alongside the rest of Studio's copy once the anchor model's actual
   confidence semantics are locked.
