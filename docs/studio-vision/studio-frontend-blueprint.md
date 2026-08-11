# Deewan Writing Studio — Front-End Blueprint (v1, build-ready)

**Status:** THE authoritative front-end spec. One build team implements this as-is.
**Scope:** Front-end only. Every surface renders from mock data (shapes given in §8). No backend wiring — each surface carries a one-line "prepare the floor" note naming the real endpoint it will bind to later. This describes one *finished, cohesive* product, not spikes, not A/B options.
**Two sources it fuses (owner's instruction):**
- **Design target** = the Drive `script-studio-project` ("Katib") — its sketches, PRODUCT-SHAPE, CHARTER, DECISIONS, and the bidi spike define the *look, product-shape, and studio-feel*.
- **Capabilities underneath** = deewan-local's full capability set across all eras (workbench era + pre-augmentation). Take the *capability*, ignore the *implementation*.
- **Skin** = deewan-local's own visual language (warraq tokens/fonts). The owner liked the current studio's *look*; we keep that language and elevate the *structure and reflexes*.

---

## 0. The governing idea — "cockpit, not stage set"

The current studio has the *furniture* of a pro tool (dark chrome, mode switcher, dockable panels, margin dots) but none of the *reflexes*. It looks like a studio and behaves like a form. This blueprint fixes exactly that. Seven laws govern every screen below; if a surface violates one, it is wrong.

1. **Selection is sovereign.** Selecting a block or a beat retargets *every* panel — the Inspector fills with that object's real parameters, the canvas highlights it, the spine scrolls to it. Nothing is document-scoped when something is selected.
2. **Nothing on screen is decorative.** Every pixel is a control or a live readout. No brochure copy, no paragraph *explaining* a panel instead of *being* it. If a panel has nothing real to show, it shows a working empty state, never marketing text.
3. **The tool volunteers what it knows.** The show's own memory — said-before concordance, coverage-as-usage, entity reference dossiers, jokes/bits, pacing — is reachable *from the writing surface*, at the edge of vision, never blocking the cursor.
4. **Progressive disclosure through a menu bar + submenus.** ~80% of commands must *exist* without *occupying the canvas*. Versions, exports, backups, workspace management, prompts live in menus — never as flat left-side panels. A left-side version list is an anti-pattern.
5. **Direct manipulation.** Drag-and-drop everywhere reordering happens. No arrows. No confirm-modals on reversible moves. Accept/Reject ceremony is reserved for AI-generated or genuinely consequential changes.
6. **Augment, never automate.** AI *proposes* objects that sit outside the manuscript until the writer accepts, edits, or dismisses them; nothing runs unprompted; every AI result is labeled, editable, dismissable, and never resurrected after dismissal.
7. **Arabic is first-class, chrome stays LTR.** Content direction follows the content; the interface frame stays LTR. IDs/numbers/versions stay LTR-isolated inside Arabic sentences.

**Owner exclusion, honored throughout:** no claims ledger, no verification / truth-taxonomy, no fact-checking, no contradiction-detection (including the entity "contradiction strip"), and no number-check-as-accusation. Everything that helps *write* is kept. Where a deewan capability had a truth/accusation framing, this blueprint keeps only its writing-aid half (e.g. research coverage becomes **coverage-as-usage**; entity data becomes **memory-as-reference**). See the coverage matrix (§9) for the full keep/exclude ledger.

---

## 1. One integrated workspace (no modes, no tabs)

There is **no "Write mode" / "Reference mode" / "Arrange mode" / "Audition mode" and no mode switching of any kind.** Like Premiere, Logic, or Photoshop, the studio is **one integrated workspace**: the manuscript is always central and always present, and everything else is an always-available panel or an inline action on the current selection. No capability is ever reached by "switching to a mode" — you glance at a panel or act on what is selected.

The four capabilities the rejected clone expressed as tabs are dissolved into the always-present workspace:

| Former "mode" (deleted) | Now expressed as | Where |
|---|---|---|
| Write | The **manuscript canvas** itself — always central, never hidden | §5.1, center |
| Arrange | **Direct drag in the ever-present Structural Spine** (magnetic-timeline feel), always visible beside the canvas | §5.2, left dock |
| Reference | An **always-available Reference dock** (research reader, said-before, coverage-as-usage, Context Basket, research passes) you glance at while writing | §5.3, right dock |
| Audition | Trying alternates **inline on the currently-selected passage**, surfaced through the selection-driven Inspector | §5.4, Inspector + Split View |

The **selection-driven Inspector** (§4.8) is the spine of the feel: select a block or beat and every panel retargets. Panels dock / show / hide / resize; the writer can save panel **layouts** as convenience arrangements (§4.5) — but a layout is never a mode, must never hide the manuscript, and must never gate a capability behind it. **Every capability is reachable from every layout.**

Default region map (the finished, integrated screen — one screen, all present at once):

```
┌──────────────────────────────────────────────────────────────────────┐
│ HEADER (menu bar · ⌘K · Layout ▾ · Focus · Save Version · panel toggles)│
├─────────────┬───────────────────────────────┬─────────────────────────┤
│ STRUCTURAL  │ MANUSCRIPT CANVAS             │ INSPECTOR (selection)    │
│ SPINE       │ (always central, never hidden,│ ─────────────────────    │
│ (drag beats │  editable, RTL content inside │ REFERENCE DOCK           │
│  & blocks;  │  LTR chrome)                  │ (reader · said-before ·  │
│  Beat Inbox │                               │  coverage-as-usage ·     │
│  docked)    │                               │  Context Basket · passes)│
└─────────────┴───────────────────────────────┴─────────────────────────┘
   (dockable)          (fixed core)                    (dockable)
```

Every side panel is dockable/collapsible; the manuscript center is the one region that can never be collapsed or hidden.

---

## 2. Visual language — the finished skin (warraq tokens)

The studio inherits deewan-local's generated design tokens verbatim (`app/src/tokens/warraq.css`). Do not invent new colors, radii, or type sizes; compose from these. Two themes ship (**Paper** / light, **Ink** / dark) plus `auto`; both must look finished.

**Palette (semantic, theme-aware):**
- Surfaces: `--w-surface-page` (Paper `#F6F3EC` / Ink `#15161A`), `--w-surface-card` (`#FDFBF6` / `#1C1E24`), `--w-surface-sunken`, `--w-surface-overlay`, `--w-surface-scrim`.
- Ink: `--w-ink-primary`, `--w-ink-secondary`, `--w-ink-faint`, `--w-ink-on-accent`.
- Lines: `--w-line-hairline`, `--w-line-strong`.
- Accent: **Nile** `--w-accent-nile` (`#0E5F63` / `#4FB3B8`) + hover. **Law: accent ≤ 10% of any screen; color is never the only carrier of meaning** — pair every color with an icon, label, or shape.
- Status (used for *state*, never for *verdicts*): `--w-status-pass/warn/block/info/hold/neutral` + `-tint` variants. In the studio these encode object *state* (staged, saving, offline, re-anchored) — never truth, never a score.
- Charts / layer bands: `--w-chart-1..6`, `--w-chart-band` — the palette for Vision Layer highlights and pacing.

**Typography:**
- UI: `--w-font-ui` = IBM Plex Sans Arabic (Arabic + metrics-matched Latin).
- Reading (the manuscript, research excerpts): `--w-font-reading` = Noto Naskh Arabic; reading size `--w-reading-size` 18px, leading `--w-reading-leading` 1.95; performance/teleprompter size 22px.
- IDs, versions, hashes, timecodes: `--w-font-mono` = IBM Plex Mono, **always inside an LTR isolate**.
- Scale: caption 12 / meta 13 / body-sm 14 / body 16 / subtitle 18 / title 22 / page 28 / stat 40. Weights 400/500/600.

**Spacing / shape / motion:** space scale `--w-space-0..16`; radii control 6 / card 10 / sheet 14 / full. Motion: overlay 150ms, drawer 240ms, easing `cubic-bezier(0.16,0.84,0.44,1)`, pulse 2400ms; all collapse to 0ms under `prefers-reduced-motion`.

**Layout metrics:** `--w-topbar-height` 56px, `--w-nav-expanded` 232 / `--w-nav-collapsed` 64, `--w-inspector-min` 400 / `--w-inspector-max` 480, `--w-reading-column` 70ch, `--w-max-content` 1440. Touch target min 44px. Z-order: banner 20 < topbar 30 < drawer 40 < modal 50 < popover 60 < toast 70.

**Density:** `comfortable` (default, touch-first) and `compact` (Mac data work). Readers/longform ignore density — reading is always comfortable.

**CSS discipline (already enforced in deewan by `tools/lint-logical-css.mjs`, and load-bearing for Arabic):** **logical properties only** — `margin-inline-*`, `padding-inline`, `text-align: start/end`, `border-inline-*`, `inset-inline-*`. No `left`/`right` anywhere. This is also fix #2 of the bidi model (§3).

---

## 3. Arabic / bidi model (reuse the Drive mechanism, with its two known fixes)

**The mechanism (adopt as the core text model):** the shell frame stays `dir="ltr"` (English chrome). Each content paragraph is its **own direction-aware block** with its own `dir` (`auto`/`rtl`/`ltr`) and `unicode-bidi: isolate`, so one paragraph's bidi context never leaks into its neighbour. Any embedded opposite-direction run inside a paragraph (an English name, a URL, a version string, a number) is wrapped in a native `<bdi>` carrying its own `dir`. Text is **stored and edited in logical order** (the literal typed code points); the browser's native Unicode Bidi Algorithm does all *visual* reordering via `dir` + `isolate` — storage is never reordered. Selection/caret math runs in **code points / graphemes** (`Intl.Segmenter`), not UTF-16 units, because Arabic diacritic clusters are multi-code-point. Numeral/punctuation transforms (e.g. `7,400.50` → `٧٬٤٠٠٫٥٠`) are **explicit, previewed, and require Accept — never silent**. A writer-configurable "language profile" (default = preserve-as-entered) governs paragraph `dir` and embedded-run policy.

**Concrete CSS to reuse:**
```css
.reading, .excerpt-body { unicode-bidi: isolate; white-space: pre-wrap; overflow-wrap: anywhere; }
bdi[data-run] { unicode-bidi: isolate; white-space: nowrap; overflow-wrap: normal; word-break: keep-all; }
```
IDs/versions/timecodes render via a shared `<Ltr>` primitive (mono font, LTR isolate). All Arabic content renders via the existing `<Bidi>` / `<ContentDirection>` primitives.

**The two known fixes (must be applied — the Drive spike shipped without them):**
1. **Identity by canonical equivalence, not exact hash.** Do **not** compare "exact quotation" strings by raw SHA-256 — two canonically-equivalent typing orders of the same diacritic cluster (shadda-first vs kasratan-first) hash differently and would falsely flag a correct quote as changed. Compare under Unicode **NFC canonical equivalence**; when a real difference exists, name the differing cluster. (Note: this concerns quotation/excerpt *identity for reference display*, not any excluded verification feature.)
2. **No hardcoded left/right — logical properties + per-surface `dir`.** Every gutter, dot, action row, and focus order uses CSS logical properties, and any surface touching script content sets `dir` from the *paragraph's own direction*. This is already the warraq law (§2) and the deewan lint enforces it; the studio must not regress it. Symptom to avoid (seen in the Drive prototype): status dots, ordinals, and action rows left-anchored against RTL Arabic text so the "synchronized views" visually disagree about which edge leads.

**Not adopted:** the spike's exact-byte quotation-corruption alarm as a live gate (it belongs to the excluded verification family). Keep only the *reference* use — showing a linked source excerpt beside the passage that cites it.

---

## 4. The shell

### 4.1 Menu bar (progressive-disclosure burial ground)

A compact click-to-open menu row lives in the studio header where a mode switcher would otherwise sprawl. Top level: **File · Edit · Insert · View · Assist · Window · Help.** ⌘K is the fast path to everything below; the menu bar is the discoverable path. Every item is a real command or a submenu — no dead entries.

- **File** — New block · Save Version (⌘S) · **Version History…** (opens the Versions drawer, §6.5 — this is where the version list lives, *not* a left panel) · Restore version… · Backups & Restore… · **Export ▸** (Production sheet · Transcript · English transcript · Quote cards · Reels list · Asset list · End-screen notes · Chapters) · Back to episode.
- **Edit** — Undo · Redo · Cut / Copy / Paste block · Delete block · **Send to Cut Floor** · Find in draft… · **Find in corpus (said-before / Concordance)…**
- **Insert** — **Block ▸** (Scene header · Spoken · Direction · Visual cue · Note) · Beat · Source excerpt / citation · Audition (alternative) · Pin selection to Context Basket.
- **View** — **Layout ▸** (Draft · Research-heavy · Structure-heavy · Focus · *saved layouts…* · Save Layout… · Reset Layout · Manage Layouts — convenience arrangements only, never modes) · Show/Hide Structural Spine · Show/Hide Reference dock · Show/Hide Inspector · Show/Hide Beat Inbox · Split View · Focus · **Vision Layers ▸** (Thesis · Visual · Humour · Delivery) · Show margin markers · Theme ▸ (Paper · Ink · Auto) · Density ▸ (Comfortable · Compact).
- **Assist** (AI, on-demand only — nothing auto-runs) — Register shift · Voice consistency · Sensitivity read · Cold read *(the four writing-surface passes; run against the current selection)*. **Research reading ▸** (Digest · Research-gap audit · Jokes match · Jokes mining · Episode brief). **Coverage (as usage)…** *(what research you've used vs. not-yet-used — feeds Cut Floor / Beat Inbox, never framed as accusation)*. Entity memory (reference)… . **Finishing… ›** (routes to Finish, §6.7).
- **Window** — Command Palette (⌘K) · Show/Hide Structural Spine · Show/Hide Reference dock · Show/Hide Inspector · Show/Hide Beat Inbox · Apply Layout ▸ · Reset Layout.
- **Help** — Keyboard shortcuts (`?`) · About Deewan · Glossary · Bidi & language profile…

**Excluded from every menu (owner):** any "Claims", "Verify", "Fact-check", "Contradictions", "Number-check" entry. If a future need arises they are *not* silently added.

### 4.2 Collapsible left nav + hover submenus (the app rail)

The seven-area rail (`app/src/components/AppShell.tsx` `AREAS`) stays collapsed to icons until its toggle expands it (232px ↔ 64px). **Each item reveals a hover submenu of direct deep links** — never route through a landing page to pick a sub-destination. On touch: first tap expands the rail, second navigates. The flyout mirrors for RTL via logical properties.

| Rail item (icon) | Route | Hover submenu — direct links |
|---|---|---|
| **Today** (LayoutDashboard) | `/today` | Activity (`/activity`) · Search (`/search`) |
| **Episodes** (Clapperboard) | `/episodes` | New episode (`/episodes/new`) · Bulk back-catalogue (`/episodes/bootstrap`) · Board by stage (`/episodes/board`) · *(current →)* Studio (`…/studio`) · Record (`…/$ep`) |
| **Studio** (NotebookPen) | `/studio` → current ep | Open studio · Version history (`#versions`) · Cut Floor (`/library/floor`) · Finish (`#finish`) — *(the studio is one workspace; these deep-link into it or to its peripheral surfaces. Panels like Reference/Spine/Inspector are toggled inside the workspace, not navigated to.)* |
| **Library** (Library) | `/library` | Research (`/library/research`) · Scripts (`/library/scripts`) · Entities *(memory-as-reference)* (`/library/entities`) · Timeline (`/library/timeline`) · Cut Floor (`/library/floor`) · Bits & jokes (`/library/bits`) · Comments (`/library/comments`) · About (`/library/about`) |
| **Audience** (Users) | `/audience` | Videos (`/audience/videos`) · Peer radar (`/audience/sources`) · Comments (`/library/comments`) |
| **Operations** (Activity) | `/ops` | Runs (`/ops/runs`) · Journal (`/ops/journal`) · Health (`/ops/health`) · Costs (`/ops/costs`) · Backups (`/ops/backups`) · Runbook (`/ops/runbook`) |
| **Settings** (Settings2) | `/settings` | Show (`#show`) · Profile (`#profile`) · Appearance (`#appearance`) · Prompts (`#prompts`) · Connections (`/settings/connections`) |

The rail's excluded Library links (Claims, Registry, Snapshots) are dropped from the studio submenu per §9. `/studio` with no episode set redirects to the current episode (`GET /api/workbench` current-ep read) or, if none, shows the Episodes picker with copy "No current episode set — open one below or set one from its record." Never hard-code an episode.

### 4.3 Studio header (fixed, 56px, `dir="ltr"`)

Left → right:
`← Back to episode` · Episode title (`<Bidi>`, Arabic RTL inside LTR chrome) · `v{N}` chip (mono, current doc version; a chip, not a link — the Versions drawer is the link) · **menu bar** (File…Help, §4.1) · **`Layout ▾`** (convenience layout picker, §4.5 — never a mode) · **panel toggles** (Spine · Reference · Inspector · Beat Inbox) · `⌘K` button · `Focus` toggle · `Save Version ▾` (primary; `▾` opens the note popover, §5.1) · `Finish ›`.

**There are no mode tabs** — the four former modes are always-present panels and inline actions (§1). There is **no cost chip, no model-id, no provider status** anywhere in the header or canvas (owner). Those live only in Finish and `/ops/costs`.

### 4.4 Region grid & panels

Three-region CSS grid: `[360px minmax(0,1fr) var(--w-inspector-min)]` when both side docks are open; a toggled-off side panel animates its width to 0 **and unmounts its content** (a closed panel stops fetching). **The center manuscript region is exempt: it is never collapsed, never unmounted, always present** — that is the whole point of a non-modal workspace. Below `lg`, regions stack (header → **manuscript first, always visible** → side panels as collapsible sections/overlay sheets). Panels are full-height, internally scrollable, independent of canvas scroll. Panel open/closed state persists per `(episode, active-layout)` in `localStorage` (`studio:panels:{ep}`); a fresh episode uses the default Draft layout (Spine + Inspector open, Reference collapsed to its edge tab).

### 4.5 Saveable panel layouts (convenience arrangements — the Premiere pattern, NOT modes)

A **layout** is a saved arrangement of the *side* panels (which docks are open, their widths, active Vision Layers, Split View on/off). **Three hard rules:** a layout is never a mode; it never hides the manuscript (the center is always present); and it never gates a capability — every panel and every action is reachable from every layout via a toggle, the menu bar, or ⌘K. Switching layout only re-arranges the docks around the ever-present canvas. Built-in layouts (ship these, let the writer add more):

- **Draft** (default) — Structural Spine open, Inspector open, Reference collapsed to an edge tab you pull open when you want it.
- **Research-heavy** — Reference dock widened, Spine narrowed to a minimap, Inspector open. For sitting with sources.
- **Structure-heavy** — Structural Spine widened for big reorders, Inspector shows the beat instrument, Reference collapsed.
- **Focus** — side docks collapsed, header shrinks to a minimal strip (back-link, `v{N}`, Exit Focus, Save Version), **the manuscript stays fully present and centered** at reading width. ⌘K and ⌘S still fire. Toggle: header `Focus`, `⌘⇧F`, or `Esc`. (Focus hides *panels*, never the manuscript — it is a layout, not a mode.)

Controls: **Save Layout…**, **Duplicate Layout**, **Reset Layout**, **Manage Layouts**. Persist per user in `localStorage` (`studio:layouts`). Callout copy from the Katib sketch, kept as the design promise: *"Defaults are strong, not mandatory. Every element is movable, dockable, resizable or hideable. Flexible layouts. Full control. Always reversible."*

### 4.6 ⌘K command palette

A true modal overlay. Opens on `⌘K`/`Ctrl+K` **globally while Studio is mounted** — including from inside the draft textarea and inside the Focus layout. Closes on `Esc`, on selecting a result, or on outside click. Header: a single search input (`dir` follows input content). Footer: `Esc to close` + the standing ownership sentence as static help text ("The author owns the manuscript; the system proposes.").

Result sections, each independently loading/empty/erroring:
1. **Jump to** — show/hide a panel (Structural Spine · Reference dock · Inspector · Beat Inbox · Cut Floor), apply a saved layout, jump to a section/anchor `#b<K>`, open the Versions drawer or Finish, and the app's top-level routes (episode record, Library sub-pages, Ops…) sourced from the real route table. *(No "switch to mode" entries — there are no modes.)*
2. **Search** — live, debounced query against the app's `/search` objects + ask retrieval; each hit navigates via its own ref href. (Search covers episodes, documents, entities-as-reference, bits — *not* claims.)
3. **Do** — the app's decision verbs, each opening that verb's existing confirm UI (the palette is a launcher, never a second implementation). Only verbs meaningful with the open episode as subject surface here.
4. **Run a pass** — the passes reachable from studio scope: the four writing passes (register / voice / sensitivity / cold-read) and the five research-reading passes (digest / research-gap / jokes-match / jokes-mining / episode-brief). Selecting one runs it as its normal button would (labeled card flow, §5.2).

### 4.7 Keyboard model

Bindings fire from one real `keydown` listener attached per studio mount (not decorative `<kbd>` badges).

| Shortcut | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Toggle palette (works inside the textarea) |
| `Esc` | Close palette → else exit Focus → else close open popover → else no-op |
| `⌘1 / ⌘2 / ⌘3 / ⌘4` | Toggle Structural Spine / Reference dock / Inspector / Beat Inbox *(panel toggles, not mode switches)* |
| `⌘S` | Save Version (same handler as the button; disabled when not dirty) |
| `⌘⇧F` | Toggle Focus layout |
| `⌘Z / ⌘⇧Z` | Undo / Redo (canvas + reversible spine moves) |
| `[` / `]` | Previous / next section in the spine |
| `?` | Keyboard shortcuts sheet |

Global bindings are guarded from firing inside inputs **except** the five a writer needs mid-sentence: `⌘K`, `⌘S`, `⌘⇧F`, and the panel-toggle numbers. Drag operations always keep an arrow/keyboard fallback for a11y (drag primary, keys secondary).

### 4.8 The selection-driven Inspector (right panel — the cockpit reflex)

This is the single highest-value surface. The Inspector **retargets to the current selection** and pulls real object data. It always shows *something useful*; its empty state is a working dashboard, never an italic hint.

**Nothing selected → Document dashboard.**
- Episode brief one-liner (from the `episode_brief` pass result if present; else "Run Episode brief in Reference").
- **Coverage-as-usage** mini-readout: `N sources used · M not yet used` with a link "Review unused → Cut Floor / Beat Inbox." (Usage framing only — never "unsupported claims.")
- Word count · section count · reading-time estimate (pacing, own-corpus WPM).
- Current version `v{N}` + dirty/saving state + last-saved time.
- Context Basket summary (count + "sees all research by default" when empty).
- Vision Layer legend (which layers are on; §6.6).

**Block selected → Block instrument.**
- Kind chip (`scene_header`/`spoken`/`direction`/`visual_cue`/`note`) + speaker (if any) + **anchor id** `#b<K>` (mono, LTR isolate).
- **Linked sources** — the source excerpts this block cites (drag a source onto a block to link; see §5.2). Empty → "No sources linked — drag one here."
- **Alternatives for this block** (audition-in-place, §5.4) — staged alternatives with Apply / Compare inline (Split View) / Dismiss, and a **New alternative** button that opens an inline editable copy right here. No mode switch.
- **Author note** — free text, inline-editable.
- **Assist buttons scoped to this block** — Register · Voice · Sensitivity · Cold read (run against the block's text; result = a labeled dismissable card, no cost/model chip).
- **Find this phrase across the show** — one-tap concordance (said-before) seeded from the selection.
- **Entity mentions in this block** (memory-as-reference) — recognized names, each opening a reference dossier card (§6, "what past episodes said about X"). No contradiction strip.
- Actions: Add to Context Basket · Send to Cut Floor.

**Beat selected → Beat instrument.**
- Beat title (Arabic) + `kind` chip (`hook/setup/climax/payoff/transition`) + `energy` chip (`high/medium/low`). **These chips are preserved as LOOK per the owner steer — plain visual labels, never scores, gates, or ranks.**
- Block list with drag handles (reorder within the beat).
- Move-to-Inbox · beat note.
- Which sources feed this beat (union of its blocks' links).
- Vision Layer tags on this beat (toggle thesis/visual/humour/delivery tags).

**A staged alternative selected → the alternative instrument** — inline, right here in the Inspector (label, origin, target anchor `#b<K>`, live diff summary, Apply / Compare in Split View / Dismiss). This is "Audition" — an inline action on the selection, never a separate tab (§5.4).

The Inspector is width-clamped `--w-inspector-min..max`. Every section has its own loading skeleton, empty state, and error+retry; a slow section never blanks the others.

### 4.9 Shell-level states

| State | Behavior |
|---|---|
| Loading | Header renders with a loading label; canvas shows a skeleton; each panel shows its own independent skeleton once mounted. |
| Empty (no script doc yet) | Canvas shows the "Start the script" CTA; panels still render (Reference's research list is meaningful before a script exists — a research-only episode is a normal state). |
| Error (episode 404 / fetch fail) | 404-vs-error split: a missing episode says so, never spins. |
| Offline | App-wide offline banner; Save Version and every palette Do/Run entry render disabled with the reason ("the button explains" — never accept the click then fail). Crash backup keeps writing to `localStorage` regardless. |

---

## 5. The integrated workspace, in full

There are no modes. The **manuscript canvas is one component instance, always mounted and always central** (§4.4); the Structural Spine, the Reference dock, and the Inspector are always-available panels around it; alternatives happen inline on the selection. Toggling or resizing any panel never unmounts or hides the manuscript — its draft / savedText / baseVersion / dirty state simply persist. `⌘S` saves the one draft, always.

### 5.1 The manuscript canvas (always central)

**Placement.** The center region, fixed and never collapsible — the one thing on screen that can never be hidden. Reading width `--w-reading-column`, full remaining width between whatever docks are open. The Structural Spine (§5.2) sits to its inline-start, the Inspector + Reference dock (§4.8, §5.3) to its inline-end; the canvas neither knows nor cares which docks are open.

**Canvas.** One reading-typography editor over `body_ar`, `dir="rtl"` content inside LTR chrome, min-height ~420px, resizable. Live word count. Dirty indicator when `draft !== savedText`. `Copy all`. Per §3, each paragraph is its own direction-aware block; embedded runs `<bdi>`-wrapped; storage is logical order.

**Selection → Assist toolbar.** Selecting text reveals a small floating toolbar above the selection (or a fixed row above the canvas): **Register · Voice · Sensitivity · Cold read.** Clicking runs that pass against the selection; the result is a small dismissable card anchored near the selection — labeled AI, editable, dismissable, **no cost/model chip**. No auto-run, no ghost text — the toolbar appears only on an active selection and does nothing until clicked. This is the concrete cash-out of "augment whatever is selected."

**Save Version (the one new bit of canvas chrome).** The header `Save Version ▾`: clicking the body saves immediately with the current (possibly empty) note; clicking `▾` opens a small inline popover with a single-line note field ("What changed in this version? (optional)") + Save. Low-ceremony, not a modal. Note clears after each successful save (a stale note must not silently reattach). Disabled when not dirty.

**Crash backup & conflict recovery (carried unchanged).** Every keystroke writes a `localStorage` crash backup (`workbench:draft-backup:{ep}` — keep this exact key); on reopen it is offered only if newer than the last server save, discardable in one click. On a save conflict, a banner names the version that actually landed with a single **"Load latest"** action; the pre-conflict text stays in the editor and the backup is untouched. **No autosave** (a version per keystroke would bury real checkpoints) and **no force-overwrite**.

**Margin markers.** Quiet dots in the gutter (logical inline-start): a source is linked here, an audition exists for this block, a note is pinned. Informational, never warnings, never gates.

**Re-anchor review chip.** After a heavy rewrite, when a block's stable anchor re-attaches via similarity match, its **section chip in the spine** shows a small non-blocking flag: "Re-anchored — check this is still the right passage." Purely informational, per-chip dismissable, opens nothing, gates nothing. Never marks up the body text itself (bidi-safety). Until the anchor signal exists it renders on zero sections — never faked from a weaker heuristic.

**No-script state.** Centered "Start the script" CTA; panels still render.

**States.** Loading (canvas skeleton only) · Empty (CTA) · Error (retry) · Saving (spinner, button disabled) · Conflict (banner) · Offline (save disabled, backup keeps writing).

**Capability exposed:** the drafting surface itself (versioned save, explicit-save discipline, crash safety, conflict recovery); the four writing-surface AI passes at a span; concordance seed from selection; section navigation.

**Renders mock:** `StudioBlock[]`, `StudioBeat[]`, `VersionSnapshot[]`, `PassResultCard[]` (§8).
**Prepare the floor:** save → `POST /api/artifacts {doc_id, base_version, body_ar, note, nonce}`; spine → `GET /api/episodes/{ep}/sections`; versions → `GET /api/docs/{doc_id}/versions`; passes → `POST /api/actions/start-job {kind:workbench-pass}` + poll `GET /api/runs/{id}`.

### 5.2 The Structural Spine (arrange-in-place, always present)

**Placement.** The inline-start dock, **open by default and always visible beside the canvas** — this is where "Arrange" lives: not a mode you enter, but an ever-present, directly-manipulable structure. It can collapse to a thin minimap rail when the writer wants more canvas and re-expand from its edge tab (it is a panel, so it is hideable), but the default is always-on. It hosts, top→bottom: the **spine timeline** of beats, a docked **Beat Inbox** bin (§6.2), and a compact **Versions** convenience list (recent `v{N}` + note, each linking to File ▸ Version History / the Reader — the version *store* is never a flat left list, §6.5).

**The spine timeline (magnetic-timeline feel).** Each beat is a card: title (Arabic), `kind` + `energy` chips (visual labels only), block count, reading-time, its Vision Layer tags as colored ticks, and a drag handle. Beats sit in document order top→bottom; clicking a beat scrolls the canvas to it and retargets the Inspector to that beat (selection is sovereign). **Direct manipulation, no modes, no ceremony:**
- **Drag to reorder** beats — a magnetic timeline that snaps into place. A reorder rebuilds `body_ar` from the new block order and writes through the one save door. **No Accept/Reject, no confirm modal.** Affected blocks get a quiet non-blocking "review" chip (the re-anchor flag), never a blocking dialog.
- **Drag a beat to/from the docked Beat Inbox** to unplace / place it.
- **Drag a block from one beat into another**, or drag a beat onto the Cut Floor to cut it.
- Keyboard fallback: `[`/`]` to move selection, `⌘Z`/`⌘⇧Z` to undo/redo. Undo is always available for any move.

**Invariants (settled).** A pure reorder changes order / section totals / cumulative positions only — never wording, block duration, or total runtime. Derived outputs (chapters, asset list, cue sheets) become visibly **stale** after a relevant reorder, never silently presented as current. Full state recovery via undo/redo/discard.

**Vision Layers bar** (§6.6) sits above the spine: toggle Thesis / Visual / Humour / Delivery to tint each beat card by its tags for that layer — see one creative thread across the whole spine without flattening the manuscript into a spreadsheet.

**Explicitly NOT here:** the Drive prototype's "Impact Preview" confirm modal on reorder (it gates the single most reversible action in the tool — exactly the ceremony the owner rejected). Keep its *sentence* — "prose is never regenerated automatically" — as help copy, and show affected state after the move, non-blocking.

**States.** Loading (timeline skeleton) · Empty (no beats → "Write some sections first — they'll appear here to arrange") · a beat mid-drag shows a drop shadow + insertion line; Inbox empty → "Nothing waiting — unplaced beats and unused research land here."

**Capability exposed:** beats/structure/arrange (reorder, place/unplace) as an ever-present direct-manipulation surface; Vision Layers; the Beat Inbox; drag-to-cut; the Versions convenience list.

**Renders mock:** `StudioBeat[]`, `StudioBlock[]`, `BeatInboxItem[]`, `VersionSnapshot[]`, `VisionLayerState` (§8).
**Prepare the floor:** reorder writes `POST /api/artifacts` (rebuilt `body_ar`); the anchor carry-forward that preserves block identity across the new order is a server concern (`reanchor` inside the save) — the front end only sends the new body.

### 5.3 The Reference dock (always-available, glanceable)

**Placement.** An inline-end dock (beside/below the Inspector), **always available** — you glance at it while writing and collapse it to an edge tab when you don't. It is a panel you consult, never a destination you travel to; the manuscript stays fully present whether it is open, wide, or collapsed. Contents, top→bottom: **Sources** (research doc list, each row an in-panel expandable reader that never navigates away — at most one expanded at a time — plus a secondary link to the full Reader and a **pin** toggle for the Context Basket; empty → attach-document affordance open by default), then the research tools, then the five research-reading passes.

**Research tools:**
1. **Context Basket** (§6.3) — pinned sources list + Clear; empty-state sentence "Nothing pinned — every research pass sees all attached research by default."
2. **Said-before (Concordance) search** — on-submit Arabic-normalized full-text search across every past episode, grouped by episode, each a bidi snippet. The show's memory: "have I said this before?"
3. **Coverage-as-usage** — two buckets only: **research you've used** and **research not yet used**; the unused bucket has a per-item "Send to Beat Inbox / Cut Floor" action. (The old "script-only" bucket is dropped — it carried the accusation framing the owner excluded.)
4. **Entity memory (reference)** — names recognized in the open research doc are clickable; clicking slides in a **dossier card**: "what past episodes said about [name]," with links to the episodes. Reference only — no contradiction strip, no warning, no verdict.
5. **The five research-reading passes** as labeled cards: **Digest · Research-gap audit · Jokes match · Jokes mining · Episode brief.** Each: button → job → labeled, editable, dismissable card; never resurrected after dismiss; **no cost/model chip.** With a non-empty Context Basket, each Run control shows "Using {N} pinned source(s)" vs "Using all attached research."

**In-panel reader → entity linkification hook.** Excerpt body text renders through one shared "excerpt body" component so entity-name linking (memory-as-reference) is a change to that one component, never scattered.

**Cross-panel drag.** Drag a source row (or an excerpt) onto a block in the canvas to **link** it (populating that block's linked-sources in the Inspector and lighting its margin dot). Because the canvas is always present, you drag straight from the dock onto the passage — no mode switch, no losing your place.

**States.** Each region (sources list, basket, concordance, coverage, passes) loads/empties/errors independently; a slow one never blanks the others. Offline: concordance input disabled; already-loaded coverage stays visible (stale-but-honest); pass Run buttons disabled with reason.

**Capability exposed:** read/search research (said-before concordance); coverage-as-usage; digest; jokes match/mining; episode brief; entity memory-as-reference; the Context Basket as the declared boundary for what a pass may see. (Register/voice/sensitivity/cold-read remain selection actions on the canvas, §5.1 — available whether or not this dock is open.)

**Renders mock:** `SourceExcerpt[]`, `ConcordanceHit[]`, `CoverageUsage`, `EntityDossier`, `PassResultCard[]`, `ContextBasket` (§8).
**Prepare the floor:** docs → `GET /api/docs?ep&role=research`; reader → `GET /api/docs/{id}`; concordance → `GET /api/corpus/concordance?q`; coverage → `GET /api/episodes/{ep}/research-vs-script` (render only used/unused); entity dossier → `GET /api/entities/{slug}` + `/mentions` (dossier/mentions only — never the contradiction block); passes as in §5.1.

### 5.4 Inline alternatives (audition-in-place)

**Not a tab, not a mode — an inline action on the current selection.** Select any passage (a block) and the Inspector's **Alternatives for this passage** section (§4.8) is where you try competing wordings, right where the text is. There is nowhere to "go."

**The core loop ("exploration is cheap; commitment is explicit").** From the selected passage: **New alternative** duplicates the canonical text into an inline editable copy → edit it → **Compare** opens Split View (§6.4) with canonical on one side and the alternative on the other (Arabic-normalized word-level diff), or shows a compact inline diff in the Inspector for a quick look → **Apply** or **Dismiss.** Applying archives the outgoing canonical text to the **Cut Floor** before overwriting (nothing consequential happens off-screen). Dismissing sends the alternative to the Cut Floor too (creative memory, not deletion). Human-authored alternatives are first-class; an AI-origin alternative (from an Assist pass, via "Stage as alternative") is the same record shape with `origin: assistive_instrument`, staged the same way — the writer still decides. Nothing here requires leaving the canvas.

**The Alternatives list.** A dockable panel (dock it wherever you like, or open it from Insert ▸ Audition) listing every staged alternative grouped by target block, for reviewing them all at once. A convenience view over the same records — never a mode you switch into.

**The alternative instrument (in the Inspector).** For a selected alternative: label, origin (`author_draft` / `assistive_instrument`), created time, target block anchor `#b<K>`, live diff summary (words added/removed), and Apply / Compare in Split View / Dismiss. No cost/model chip.

**States.** No alternatives on the passage → "Draft an alternative — it won't touch your canonical text"; one selected → inline diff renders; Apply → toast + canonical updates in the canvas + outgoing text visible in Cut Floor; offline → Apply disabled with reason.

**Capability exposed:** auditions / alternatives (version-branching side-by-side, in place); non-destructive comparison; feeds the Cut Floor.

**Renders mock:** `AuditionOption[]`, `DiffResult`, `FloorItem[]` (§8).
**Prepare the floor:** alternatives need their **own** table (not the passes table, which supersedes) — origin, target anchor_ref, text, state, timestamps; Apply is a `POST /api/artifacts` save of the new canonical body plus a Cut Floor write of the outgoing text.

---

## 6. Cross-cutting tools

### 6.1 Cut Floor

**What it is.** The archive of what left the manuscript — creative memory, not deletion. "A good idea from three weeks ago isn't gone for good." Fed from **three sources**: Structural-Spine deletions (a beat/block dragged out or cut), dismissed/replaced alternatives, and dismissed AI items (a dismissal you can no longer see is not memory).

**Where it lives.** A studio drawer (opened from Edit ▸ Send to Cut Floor, the Inspector action, or the Library rail → Cut Floor for the cross-episode archive view). Inside the studio it is a filterable list; `/library/floor` is the same data as a full-page cross-episode browser.

**Each item shows.** The cut text (bidi), a **why-cut** chip (deletion / audition-loser / dismissed-AI / unused-research), the **version pair** it left between (`cut_from_version → cut_to_version`), tags, origin, timestamp, and a **Resurface** action (drag it back into the spine, or "Send to Beat Inbox"). State: `available / resurfaced / discarded / quarantined`; quarantined items stay **visible** as anti-examples, never hidden.

**Capability exposed:** cut floor (KEEP). **Renders mock:** `FloorItem[]` (§8). **Prepare the floor:** `floor_items` (schema already carries `why_cut`, `cut_from_version`, `cut_to_version`, `state`, `tags`, `resurfaced_into_ep`); canonical URL `floor-item → /library/floor#{id}` already reserved.

### 6.2 Beat Inbox

**What it is.** A holding bin for material **not yet placed** — the same object as the Cut Floor in a different tense (*not yet placed* vs *no longer placed*). A union read over three feeds: the "parking-lot" bits kind, unused-research fact-keys from coverage-as-usage, and extracted unkept "promises" from the draft (things the script said it would return to). No new store, no bespoke placement endpoint — "Place in Spine" is a normal save.

**Where it lives.** Docked in the Structural Spine (§5.2) as the bin you drag beats into and out of, and mirrored as a compact section in the Reference dock's coverage-as-usage tool ("Send unused research → Inbox").

**Each item shows.** A short label/excerpt (bidi), its feed origin (parking-lot / unused-research / promise), tags, and drag-to-place. **No Telegram / phone capture** in this blueprint (settled owner decision; see §10 for the one place it could later land).

**Capability exposed:** beat inbox (KEEP). **Renders mock:** `BeatInboxItem[]` (§8). **Prepare the floor:** a read-model union over parking-lot `library_items`, coverage unused-bucket, and a promise extraction — never a fourth store.

### 6.3 Context Basket

**What it is.** A per-episode, ephemeral **narrowing act**: pin research documents (later, excerpts) to declare exactly what an invoked pass is allowed to look at. Its whole value is being the *declared boundary* for a pass's inputs — not just convenience.

**Behavior.** A pin toggle on each Sources row; one summary surface (in the Reference dock) listing pinned docs with unpin ×, plus Clear. **Empty state is load-bearing:** "Nothing pinned — every research pass sees all attached research by default" (so an empty basket never reads as "no research available"). Not cleared on save or panel toggle — only by Clear. Client-side only (`localStorage` `studio:context-basket:{ep}`) for now.

**Capability exposed:** the narrowing boundary that shapes what digest / gap-audit / jokes / brief see. **Renders mock:** `ContextBasket` (§8). **Prepare the floor:** none needed to ship (client state); promote to a server record only if a keep-forever need appears.

### 6.4 Split View

**What it is.** Put two things side by side without mutating either. The container/toggle is generic; what it *points at* must be real: a **past version** (via the Reader's `?v=`), a **pinned source**, or an **audition alternative**. Never "the same manuscript twice" (the prototype's mistake). Toggle from View ▸ Split View; the second pane has a small source picker (Version… / Source… / Audition…). Non-mutating — Split View never writes.

**Capability exposed:** non-destructive comparison. **Renders mock:** picks from `VersionSnapshot[]` / `SourceExcerpt[]` / `AuditionOption[]`. **Prepare the floor:** version content via `GET /api/docs/{id}?v=`.

### 6.5 Versions (in a menu, never a left list)

**What it is.** Explicit checkpoints. Save is a deliberate act with an optional note (§5.1). The version *list* lives in **File ▸ Version History…** as a drawer — a compact list of `v{N}` + note + time, each row **linking to the real Reader** (`/library/doc/{id}?v=`) for actual diff and restore. **Do not reimplement diff or restore inside Studio** — Deewan's Reader already does both correctly; Studio's job is to link to it, not fake a badge-move "restore." The Structural Spine's compact Versions list (§5.2) shows only the most-recent few as a convenience, and they link to the same drawer/Reader.

**Capability exposed:** versions (KEEP). **Renders mock:** `VersionSnapshot[]` (§8). **Prepare the floor:** `GET /api/docs/{id}/versions`; the Reader is the diff/restore surface.

### 6.6 Vision Layers

**What they are.** Optional creative lenses — **Thesis · Visual · Humour · Delivery** — toggled from a bar above the Structural Spine or View ▸ Vision Layers. Turning a layer on tints/annotates each beat card and each block's margin by the owner-defined tags it carries for that layer, so the writer can *see one creative thread across the whole spine* without flattening the script into a scoreboard.

**Hard guards (owner + Katib):** tags are **not scores**. No `energy: high/med/low` ordinal is derived as a Vision Layer, no `hook/setup/climax/payoff` enum is treated as a rank. Layers color by a **tag vocabulary the writer controls**, using `--w-chart-1..6` bands. A layer with no tags on a beat simply shows nothing there — never an empty accusation.

**Capability exposed:** the creative-thread overview (a KEEP-adjacent addition; the "beat.kind/energy" chips remain plain visual labels per the owner steer). **Renders mock:** `VisionLayerState` + `beat.tags` (§8). **Prepare the floor:** a span-role/tag vocabulary on blocks/beats (reserve `segments` for span tags); nothing renders until tags exist.

### 6.7 Finish (peripheral surface — packaging / production / exports)

Not part of the writing workspace; reached via `Finish ›`. Holds everything KEEP-BEHIND so the drafting canvas stays clean: **packaging** (titles & hooks, thumbnail words, description, reels list, episode brief), **production** (asset list, quote cards, pronunciation, end-screen notes, promise tracker, chapters), **exports** (Production sheet `.docx`, Transcript `.txt`, English transcript, quote cards), and the **AI cost/spend** readout. Each pass renders as a labeled card (here the cost/model chip *is* allowed, since we are out of the writing canvas). Export of nothing is refused (honest 404), never silently empty. Copy-to-clipboard on every item ("Word is the escape hatch, never required").

**Capability exposed:** packaging / production / exports / versions-of-record (KEEP). **Renders mock:** `PassResultCard[]`, `ExportLink[]` (§8). **Prepare the floor:** existing passes feed + `GET /api/episodes/{ep}/export/*`.

---

## 7. Today kanban (single-episode content pipeline)

**Why single-episode.** The show ships ~one episode/week, mostly post-research. A board of *episodes* shows ~1 active card — useless as a daily driver. The Today board is a board of **tasks within the episode in flight**.

**Columns (the pipeline the studio implies):**
`Research in → Outline / Beats → Drafting → Passes & reads → Finish (package) → Ready to record`

**Cards = concrete work items for the current episode**, e.g. "Write beat 6 (climax)", "Register-shift the intro", "Sensitivity read on segment 3", "Cold read", "Decide alternative for block 12", "Export production sheet." Each card face shows: title · which beat/block it touches (a deep link into `…/studio#b<K>`, which opens the one workspace scrolled and selected to that block) · column/status · a **source chip** (hand-added vs raised by a check like coverage/sensitivity) · age.

**Drag between columns** updates status. **Auto-seed sparingly** from live studio state so the board is neither empty nor stale — beats with 0 blocks → a Drafting card; open auditions → a Decide card; unused research → a Research card — but only seed cards representing *real* pending work (honor the existing "empty alarm lane is not rendered" discipline). No fake metrics, no vanity tiles.

**Where it lives.** On `/today`, as the primary panel for the current episode (the existing Today card re-points at `/studio`). An optional compact strip of the `/episodes/board` stage view can sit beside it for the portfolio glance, but the daily driver is the task board.

**Capability exposed:** the weekly content pipeline made glanceable. **Renders mock:** `KanbanCard[]` (§8). **Prepare the floor:** cards are a client/read-model projection over studio state + a small `board_card` store for hand-added/moved cards; status moves are decisions.

---

## 8. Mock-data catalogue (the front end builds against these)

All shapes below are the exact studio view-model types (ported faithfully from the design target, kept byte-compatible so the UI renders identically) plus the new records this blueprint introduces. Ship a `studioMockData.ts` that exports one fully-populated episode so every surface renders with no backend. IDs use the real anchor convention `<doc_id>#b<K>`.

```ts
// ——— Core manuscript (existing studio types, kept verbatim) ———
interface StudioBlock {
  id: string; beatId: string;
  kind: 'scene_header' | 'spoken' | 'direction' | 'visual_cue' | 'note';
  speaker?: string; textAr: string;
  sourceRefs: string[];      // SourceExcerpt ids linked to this block
  auditionIds: string[];     // AuditionOption ids targeting this block
  hasNote?: boolean; noteTextAr?: string;
  tags?: string[];           // NEW: Vision Layer tags (writer vocabulary)
}
interface StudioBeat {
  id: string; titleAr: string;
  kind: 'hook' | 'setup' | 'climax' | 'payoff' | 'transition';  // visual label only
  energy: 'high' | 'medium' | 'low';                            // visual label only
  blockIds: string[]; isInbox?: boolean; noteAr?: string;
  tags?: string[];           // NEW: Vision Layer tags per beat
}
interface SourceExcerpt {
  id: string; packetTitle: string; titleAr: string; textAr: string;
  originUrl?: string; usedInBlockIds: string[]; isPinned: boolean;
}
interface AuditionOption {
  id: string; targetBlockId: string; labelAr: string; textAr: string;
  origin: 'author_draft' | 'collaborator' | 'assistive_instrument';
  createdAt: string; state: 'staged' | 'canonical' | 'dismissed' | 'cut_floor';
}
interface VersionSnapshot { version: number; timestamp: string; note: string; blockCount: number }

// ——— New records this blueprint introduces ———
interface FloorItem {                      // Cut Floor
  id: string; textAr: string;
  whyCut: 'deletion' | 'audition_loser' | 'dismissed_ai' | 'unused_research';
  cutFromVersion: number; cutToVersion: number;
  tags: string[]; state: 'available' | 'resurfaced' | 'discarded' | 'quarantined';
  fromMode: 'write' | 'arrange' | 'audition' | 'reference'; createdAt: string;
  resurfacedIntoEp?: string;
}
interface BeatInboxItem {                   // Beat Inbox
  id: string; labelAr: string; excerptAr?: string;
  feed: 'parking_lot' | 'unused_research' | 'promise'; tags: string[]; createdAt: string;
}
interface ContextBasket { pinnedDocIds: string[] }   // ephemeral, client-side
interface ConcordanceHit {                  // said-before search
  ep: string; epTitleAr: string; docId: string; snippetAr: string; anchor?: string;
}
interface CoverageUsage {                    // coverage-as-usage (two buckets only)
  used: Array<{ docId: string; titleAr: string; usedInBlockIds: string[] }>;
  notYetUsed: Array<{ docId: string; titleAr: string; excerptAr: string }>;
}
interface EntityDossier {                    // memory-as-reference (NO contradiction)
  slug: string; nameAr: string; nameEn?: string; kind: 'person' | 'place' | 'org';
  aliases: string[];
  saidBefore: Array<{ ep: string; epTitleAr: string; summaryAr: string; anchor?: string }>;
  mentionCount: number; lastMentionedAt?: string;
}
interface PassResultCard {                   // every AI pass result (studio flavor)
  passId: string; title: string;
  status: 'idle' | 'running' | 'ok' | 'degraded' | 'failed';
  items: Array<{ id: string; textAr: string; note?: string; edited?: boolean }>;
  // NOTE: no cost_usd / model fields rendered inside the studio canvas (owner)
}
interface VisionLayerState { thesis: boolean; visual: boolean; humour: boolean; delivery: boolean }
interface DiffResult { added: string[]; removed: string[]; wordsAdded: number; wordsRemoved: number }
interface KanbanCard {                       // Today board
  id: string; titleAr?: string; titleEn: string;
  column: 'research_in' | 'outline' | 'drafting' | 'passes' | 'finish' | 'ready';
  touches?: { anchor?: string };   // deep-links into the one workspace at #b<K>
  source: 'hand' | 'coverage' | 'sensitivity' | 'audition' | 'empty_beat';
  ageDays: number;
}
interface ExportLink { kind: string; label: string; href: string; available: boolean }
```

**Per-surface backend seam (one line each — the "prepare the floor" list):**

| Surface | Renders | Later binds to |
|---|---|---|
| Write canvas / save | `StudioBlock[]`,`StudioBeat[]` | `POST /api/artifacts`; `GET /api/episodes/{ep}/sections` |
| Versions (Write list + File drawer) | `VersionSnapshot[]` | `GET /api/docs/{id}/versions`; Reader `?v=` for diff/restore |
| Assist cards (register/voice/sensitivity/cold-read) | `PassResultCard[]` | `POST /api/actions/start-job {kind:workbench-pass}` + `GET /api/runs/{id}` |
| Sources + in-panel reader | `SourceExcerpt[]` | `GET /api/docs?ep&role=research`; `GET /api/docs/{id}` |
| Said-before search | `ConcordanceHit[]` | `GET /api/corpus/concordance?q` |
| Coverage-as-usage | `CoverageUsage` | `GET /api/episodes/{ep}/research-vs-script` (render used/unused only) |
| Entity memory (reference) | `EntityDossier` | `GET /api/entities/{slug}` + `/mentions` (dossier/mentions only) |
| Research-reading passes | `PassResultCard[]` | passes feed + start-job/runs |
| Context Basket | `ContextBasket` | client `localStorage` (no server this phase) |
| Arrange spine / reorder | `StudioBeat[]`,`StudioBlock[]` | `POST /api/artifacts` (rebuilt body); server `reanchor` on save |
| Beat Inbox | `BeatInboxItem[]` | read-model union (parking-lot + unused-research + promises) |
| Auditions / diff | `AuditionOption[]`,`DiffResult` | new auditions table; Apply = artifact save + floor write |
| Cut Floor | `FloorItem[]` | `floor_items` (schema already fits); `/library/floor#{id}` |
| Vision Layers | `VisionLayerState`,`block.tags`,`beat.tags` | span-tag vocabulary (reserve `segments`) |
| Finish (packaging/production/exports) | `PassResultCard[]`,`ExportLink[]` | passes feed + `GET /api/episodes/{ep}/export/*` |
| Today kanban | `KanbanCard[]` | read-model projection + small `board_card` store; moves = decisions |

---

## 9. Capability coverage matrix

### Included deewan capabilities → where each lives in the studio front end

| Capability (KEEP) | Lives in |
|---|---|
| Versioned save + explicit-save discipline + crash backup + conflict recovery | Manuscript canvas (§5.1) |
| Sections / spine navigation | Structural Spine (§5.2) |
| Beats / structure / **arrange** (reorder, place/unplace) | Structural Spine — direct drag, always present (§5.2) |
| **Auditions / alternatives** (side-by-side, non-destructive) | Inline alternatives on the selection (§5.4) |
| **Cut Floor** (deletions + audition losers + dismissed AI) | Cut Floor tool (§6.1), Library/floor |
| **Beat Inbox** (parking-lot + unused research + promises) | Beat Inbox (§6.2), docked in the Structural Spine |
| **Context Basket** (pass-input boundary) | Reference dock (§6.3) |
| Read/search research — **said-before concordance** | Reference dock — said-before search (§5.3) |
| **Coverage-as-usage** (used / not-yet-used) | Reference dock + Inspector dashboard (§5.3, §4.8) |
| **Register** fusha↔Sudanese-dialect | Assist toolbar on canvas selection, Assist menu |
| **Voice consistency** | Assist toolbar on canvas selection, Assist menu |
| **Cold read** | Assist toolbar / per-section, Assist menu |
| **Sensitivity read** (vs your curated bits) | Assist toolbar on canvas selection, Assist menu |
| **Digest** (research comprehension) | Reference dock passes (§5.3) |
| **Jokes match / jokes mining / bits / motifs memory** | Reference dock passes + Library ▸ Bits |
| **Episode brief** (said-before / unused / asks / angles) | Reference dock passes + Inspector dashboard |
| **Pacing** (own-corpus WPM → reading-time) | Inspector dashboard + spine beat cards |
| **Entity memory-as-reference** (dossier, *no contradiction*) | Reference dock entity tool + block Inspector (§5.3, §4.8) |
| **Versions** (with note; diff/restore via Reader) | File ▸ Version History drawer (§6.5) + spine convenience list |
| Split View (compare vs version/source/audition) | Split View tool (§6.4) |
| Vision Layers (thesis/visual/humour/delivery, tags-not-scores) | Vision Layers (§6.6) |
| **Packaging / production / exports** | Finish (§6.7) |
| ⌘K command palette (jump/search/do/run) | Shell palette (§4.6) |
| Bits & jokes standing library | Library ▸ Bits (rail submenu) |
| Audience/comments intelligence | Audience area + Finish (kept out of the drafting canvas) |

### Excluded capabilities (owner) — deliberately absent

| Excluded | Why / where it would have been |
|---|---|
| Claims ledger | Removed from studio, rail submenu, palette search, and Library tiles. |
| Verification / truth-taxonomy / confidence scores | Never rendered; no "verify" anywhere. |
| Fact-checking | Not a studio job; the product is reference + citation, not a fact-checker. |
| Contradiction detection — incl. the entity **contradiction strip** | Entity dossier keeps only the memory-as-reference half; no warning strip. |
| **Number-check as accusation** | Dropped from Reference tools and the Inspector; no numeric near-miss alarm. |
| Coverage "script-only / unsupported" bucket | Dropped — kept only the used / not-yet-used *usage* framing. |
| Multi-user editorial ceremony (two-key, cooldowns, authority matrix, decision queue, gate board) | Unusable for a solo owner; not represented. |
| Confirm-modal / Accept-Reject on reversible moves (Arrange "Impact Preview") | Direct manipulation + undo instead (§5.3). |
| Autosave | Explicit save only (would bury real checkpoints). |
| Cost / model-id / provider chrome in the writing canvas | Only in Finish + `/ops/costs`. |
| Telegram / phone quick-capture into Beat Inbox | Settled owner decision; not built (see §10). |

---

## 10. What genuinely needs an owner decision before build

These are real forks where the blueprint picked a default but the owner should confirm. Each names the default taken.

1. **Confirm the non-modal spine.** This blueprint (post owner-correction) has **no modes and no mode switching**: the manuscript is always central; Reference is an always-available dock; Arrange is direct drag in the ever-present Structural Spine; Audition is inline on the selection; layouts are convenience arrangements only and never gate anything. The canvas is therefore always live/editable while consulting research. Confirm this integrated single-workspace structure is what you want (it replaces the rejected Write/Reference/Arrange/Audition tabs).
2. **AI-origin auditions from day one, or human-authored first?** *Default: human-authored alternatives are first-class now; AI-origin auditions use the same record shape but are enabled once the human flow has proven out.*
3. **Which passes may run *inside* the studio vs only from Finish?** *Default: register / voice / sensitivity / cold-read at a span in Write; digest / research-gap / jokes-match / jokes-mining / episode-brief in Reference; all packaging / production / audience passes behind Finish.* Confirm the line.
4. **Do dismissed AI items surface in the Cut Floor, or stay invisible suppressions?** *Default: surface them (a dismissal you can no longer see is not memory).*
5. **Vision Layer tag vocabulary — who defines it and what are the starting tags?** The layers ship inert until a writer-owned tag set exists; needs the owner's starting vocabulary (and confirmation that `beat.kind`/`energy` chips stay as pure visual labels, not promoted to layers).
6. **Entity memory-as-reference scope.** Confirm the dossier card shows only "what past episodes said about X" + mentions, with **no** contradiction/warning surface of any kind — and confirm Entities stays in the Library rail submenu (kept) rather than retired.
7. **Today board seeding.** Auto-seed cards from studio state (empty beats, open auditions, unused research), purely manual, or hybrid? *Default: hybrid, seeding only real pending work.* Also: single-episode task board only, or task board + a compact `/episodes/board` stage strip beside it?
8. **Old `/episodes/$ep/workbench` route during the studio build-out.** *Default: keep it live and linked from the episode record until Finish absorbs packaging/production, to avoid a feature-unreachable window* — then redirect. Confirm.
9. **Backup restore UI** (`/ops/backups` restore is CLI-only today). *Default: build a minimal restore UI* — the one place the safety net has a hole. Front-end shell can be specced now.
10. **Number-check — fully gone, or a quiet non-accusatory "typo helper"?** The owner's exclusion names "number-check-as-accusation." *Default taken: excluded entirely.* If the owner wants a purely gentle, opt-in "these two numbers differ" helper (no verdict, no ledger), it would live as a dismissable Reference chip — but it is **out** unless the owner says otherwise.

---

*End of blueprint. Every surface above is front-end-only against §8 mock data; every "prepare the floor" note is the single backend seam a later phase wires. Build to §1's seven laws; when a surface and a law disagree, the law wins.*
