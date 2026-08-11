# Deewan Studio — Source Inventory

Reconstructed read-only from the Vite dev server at `http://100.91.137.50:5200` on 2026-08-09.
Method: fetched `/studio`'s HTML shell, then breadth-first-walked the ES module import graph from
`/src/main.tsx` (150 first-party modules, all HTTP 200 — the graph terminated naturally, well under
the 250-module cap). Vite serves TSX transformed for the browser, but 139 of the 150 modules carried
an inline base64 source map with the **original, untransformed source** in `sourcesContent`; that was
decoded and used as the primary transcription source, so line numbers below refer to the original
`.tsx`/`.ts` files, not the dev-server-transformed output. All work was GET-only; nothing was executed
except local static analysis (regex import-extraction, base64/JSON decoding) on the fetched text.

Per the owner constraint, English strings/labels are transcribed as the primary record; Arabic is
noted only where no English string exists for a given surface.

---

## 1. What the app is, and what `/studio` is

The served app is **Deewan · ديوان** ("Deewan" = a collection of poems/writings in Arabic; the
internal component-library name that appears in code comments is **"Warraq"**, Arabic for
papermaker/stationer/scribe). Per its own manifest description, Deewan is *"the command centre for
the show: what ran, what is waiting on you, and why every number on the screen says what it says."*
It is a full production-management system for what looks like an Arabic-language TV/video comedy or
commentary show, covering intake of raw footage/research, a fact/claim library, narrative planning,
audience analytics, a "Show Bible" (canon/voice/lexicon registry), operations (runs, health, costs,
backups), and a decision/approval queue with two-key "ceremonies." It is Arabic-first and bidirectional
by design (`<html lang="ar" dir="rtl">` by default; an English build is explicitly asserted elsewhere
in code to not be a fallback: *"An English-only build is not a valid state"* — `src/lib/i18n.ts`).

**`/studio`** (and its per-episode twin `/episodes/$ep/studio`) is the **Writing Studio** — labeled in
the primary navigation as *"Writing Studio"* (`nav.studio`) and internally, in its own route-table
comment, **"Deewan Writing Studio v2."** It is a single-page, four-mode creative editor for a comedy/
commentary episode script: **Write, Arrange, Reference, Audition.** It is explicitly the *interactive*
successor to an older, *read-only* "writing room" surface (`/episodes/$ep/workspace`, labeled
"Writing room" — see WorkspacePage.tsx), which itself links directly to Studio via a
"Script Studio v2" button. Studio's own copy repeatedly asserts a design thesis: the human author
owns the manuscript; nothing the tool proposes is ever applied without an explicit act
(`studio.ownershipNotice`: *"Notice: The writer always owns the manuscript. Deewan is an exploratory
and enrichment instrument."*).

Unlike the rest of the app (which reads from a real `/api/*` backend over `fetch` + React Query, with
SSE-driven cache invalidation), **the Studio surface in this build is entirely self-contained**: its
state lives in a single React context (`StudioContext.tsx`) seeded from a static, hard-coded fixture
file (`studioSeedData.ts`). It makes zero network calls, uses zero `localStorage`/`sessionStorage`,
and its edits vanish on reload. See §9.

---

## 2. Full route table

Extracted from `src/routes/router.tsx` (comment there: *"The route map (spec 03)."*). 87 `path:`
route definitions total; all but `/login` render inside the authenticated shell (`AppLayout` — session
gate + nav chrome + one shared SSE connection).

| Path | Notes |
|---|---|
| `/login` | Outside the shell — sign-in / first-install front door |
| `/` | Redirects (`beforeLoad`) — likely to `/today` |
| `/today` | Operational front page |
| `/settings/appearance` | Language/theme/density |
| `/settings/profile` | |
| `/settings/people` | Authority-gated (`RequireAuthority`) |
| `/dev/stories` | Component story harness (dev/test surface) |
| `/episodes` | List/board |
| `/episodes/board` | |
| `/activity` | Global activity feed |
| `/setup` | First-run checklist |
| `/search` | Search & "Ask" |
| `/intake` | Overview |
| `/intake/upload` | |
| `/intake/batches`, `/intake/batches/$batchId` | |
| `/intake/pairing` | "Pairing Bench" |
| `/intake/quarantine`, `/intake/quarantine/$itemId` | |
| `/ops`, `/ops/runs`, `/ops/runs/$runId`, `/ops/passes`, `/ops/passes/$passId`, `/ops/journal`, `/ops/health`, `/ops/costs`, `/ops/backups`, `/ops/runbook` | Operations surfaces |
| `/help` | In-app help |
| `/settings/notifications`, `/settings`, `/settings/routing`, `/settings/show`, `/settings/connections`, `/settings/feeds` | Settings index + sub-pages |
| `/decisions`, `/decisions/$decisionId` | Decision Queue |
| `/episodes/$ep/gates` | Gate Board (12-station QA/checkpoint board) |
| `/episodes/$ep/workspace` | **"Writing room"** — read-only district viewer (brief/treatments/draft/beats/research/jokes/cover/pack/orders/retro), `?tab=` selects district |
| **`/studio`** | **Top-level Writing Studio — hard-coded to episode `ep="san3"`** |
| **`/episodes/$ep/studio`** | **Writing Studio for a specific episode** |
| `/episodes/$ep/draft` | Alias into the Workspace with `forceTab="draft"` — target of the Gate Board's "fix it" link |
| `/episodes/$ep` | Episode identity page |
| `/library`, `/library/about`, `/library/claims(+$claimId)`, `/library/entities(+$slug)`, `/library/registry(+$entryId)`, `/library/timeline(+$eventId)`, `/library/floor`, `/library/snapshots(+$snapshotId)`, `/library/comments`, `/library/doc/$docId`, `/library/scripts`, `/library/sources`, `/library/transcripts` | Library (documents, claims ledger, entity canon, jokes/motifs registry, timeline, cutting-room floor, snapshots, cross-video comments, the "Reader") |
| `/audience`, `/audience/videos(+$videoId)`, `/audience/comments`, `/audience/insights` | Audience analytics |
| `/planning`, `/planning/pool(+$candId)`, `/planning/coverage`, `/planning/signals` | Topic planning pipeline |
| `/bible`, `/bible/dna`, `/bible/fingerprint`, `/bible/lexicon`, `/bible/audience`, `/bible/avoidance`, `/bible/craft`, `/bible/preferences`, `/bible/bundles`, `/bible/coverage`, `/bible/ledger`, `/bible/entities`, `/bible/registry`, `/bible/floor` | Show Bible (voice, lexicon, avoidance register, craft weights, DNA cards) |

`/studio`'s route component (verbatim, decoded source):
```
/** Deewan Writing Studio v2 — top-level and episode creative studio routes. */
const topLevelStudioRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/studio',
  component: function TopLevelStudioRouteComponent() {
    return <StudioPage ep="san3" />
  },
})
```
(`src/routes/router.tsx`, ~line 489)

---

## 3. The Studio: views, panels, components (English labels/copy)

Shell: `StudioShell.tsx` lays out **Header (top) → [Library panel (left, dockable) | Workspace (center, mode-switched) | Inspector (right, dockable)] → Command Palette (modal)**.

### 3.1 Studio Header (`StudioHeader.tsx`)
- Back link: **"Back to the episode"**
- Version chip: `v{n}`
- Title: **"Episode Writing Studio"**, episode id shown LTR-isolated
- Mode switcher (center): **Write / Arrange / Reference / Audition** (icons: PenTool, Layers, BookOpen, GitCompare)
- Right controls: **"Split View"**, **"Focus Mode"**, **"Save Version"**, Command Palette button (⌘K badge), panel toggles ("Toggle Library Panel", "Toggle Inspector Panel")

### 3.2 Left panel — Library & Spine (`StudioLibraryPanel.tsx`)
Four stacked sections:
1. **Rhythmic Spine** — ordered beat list, each showing index, title, block count, energy badge (`high/medium/low`)
2. **Beat Inbox** — unplaced beat ideas; empty state: *"Inbox is currently empty."*; **"Place in Spine"** button per item
3. **External Source Material** — source packets, pinned ones flagged **"Pinned in Basket"**
4. **Version Snapshots** — clickable version history list, restores a version on click

### 3.3 Center — four Workspace modes
- **Write** (`WriteWorkspace.tsx`) — "Write — Canonical Manuscript (Human-Owned)"; scrollable manuscript of typed blocks (scene header / spoken / direction / visual cue / note), speaker name, per-block margin dots (source-linked / has-audition / has-note), inline double-click-to-edit textarea, per-block quick actions on select: **"Edit prose"**, **"Create alternative"** (Sparkles icon), **"Insert next block"**, delete (trash icon). Header action: **"Add Block."** Optional right-hand **"Split Column (Reference or Past Draft)"** pane when Split View is on, subtitled *"Compare current draft side by side with an external reference or archived draft without mutating canonical text."*
- **Arrange** (`ArrangeWorkspace.tsx`) — "Arrange — Rhythmic Spine"; a **"Vision Layers:"** toggle bar (**Thesis & Argument / Visual Intent & B-Roll / Humour & Callbacks / Performance & Pace**) that overlays tag chips on beat cards; two-column layout: **"Canonical Narrative Spine"** (beat cards with move-up/move-down/move-to-inbox, and a nested list of the beat's manuscript blocks) beside the **Beat Inbox** column. Reordering opens an **"Impact Preview"** confirmation modal: *"Reordering this beat updates the narrative composition. Prose will NOT be regenerated automatically."* with **Cancel / "Confirm Reordering."**
- **Reference** (`ReferenceWorkspace.tsx`) — "Reference — External Source Material"; a literacy banner: *"Source material is imported reference for the writer — Deewan does not fact-check or judge truth."*; left column lists **"Imported Excerpts & Research Material"** (packet title, excerpt text, origin URL or "Local integrated material", "Used in manuscript:" block-id chips, **"Pin to Context Basket"/"Remove from Basket"**); right column is the **Context Basket** summary, subtitled *"Pinned material here forms the active context basket available for creative reference during writing."*
- **Audition** (`AuditionWorkspace.tsx`) — "Audition — Non-Destructive Alternative"; **"Create Proposed Alternative"** opens a form (title + text placeholders: *"Title or concept for alternative (e.g., punchier opening)..."* / *"Enter alternative draft text..."*) with **Cancel / "Stage Audition."** Each active audition renders as a card with a **word-level diff** (see §4/`worddiff.ts`) side-by-side: left = **"Canonical Manuscript (Human-Owned)"**, right = **"Non-Destructive Alternative"**, footer shows **"Word Differences: N"** and *"Commitment updates canonical prose by explicit human decision only."* Actions: **"Dismiss"** / **"Apply to Manuscript."** Empty state: *"No active alternative auditions" / "Select a manuscript block and click 'Create Proposed Alternative' to compare different draft variations side by side."* Below, a **"Cut Floor / Memory"** section — *"Dismissed ideas and past draft alternatives are archived in the cut floor as creative memory that can be revisited at any time."*; empty state *"No archived material in cut floor currently."*

### 3.4 Right panel — Context Inspector (`StudioInspector.tsx`)
Five stacked sections keyed to the selected manuscript block:
1. Selected-block header (block id, kind chip, parent beat title) or hint *"Select a manuscript block or beat to inspect details and context."*
2. **"Imported Excerpts & Research Material"** linked to this block — empty: *"No external excerpts linked directly to this block."*
3. **Audition** mini-list for this block, or a dashed **"Create New Test Alternative"** button — empty: *"No alternative drafts registered for this block currently."*
4. **Context Basket** live summary
5. **"Author & Performance Notes"** — shown only when the block `hasNote`

### 3.5 Command Palette (`StudioCommandPalette.tsx`, ⌘K)
Search input (placeholder **"Search…"**), mode jump list (Write ⌘1 / Arrange ⌘2 / Reference ⌘3 / Audition ⌘4 — display-only, see §8), **"Save Version"** ⌘S (opens an inline note field, placeholder *"Enter a note for this version snapshot..."*), **"Focus Mode"** ⌘Shift+F, **"Split View."** Footer bar: *"Notice: The writer always owns the manuscript. Deewan is an exploratory and enrichment instrument."* / **"ESC to close."**

---

## 4. Domain model (verbatim, `src/features/studio/studioSeedData.ts`)

```ts
export interface StudioBlock {
  id: string
  beatId: string
  kind: 'scene_header' | 'spoken' | 'direction' | 'visual_cue' | 'note'
  speaker?: string
  textAr: string
  sourceRefs: string[] // Excerpt IDs
  auditionIds: string[] // Audition IDs
  hasNote?: boolean
  noteTextAr?: string
}

export interface StudioBeat {
  id: string
  titleAr: string
  kind: 'hook' | 'setup' | 'climax' | 'payoff' | 'transition'
  energy: 'high' | 'medium' | 'low'
  blockIds: string[]
  isInbox?: boolean
  noteAr?: string
}

export interface SourceExcerpt {
  id: string
  packetTitle: string
  titleAr: string
  textAr: string
  originUrl?: string
  usedInBlockIds: string[]
  isPinned: boolean
}

export interface AuditionOption {
  id: string
  targetBlockId: string
  labelAr: string
  textAr: string
  origin: 'author_draft' | 'collaborator' | 'assistive_instrument'
  createdAt: string
  state: 'staged' | 'canonical' | 'dismissed' | 'cut_floor'
}

export interface VersionSnapshot {
  version: number
  timestamp: string
  note: string
  blockCount: number
}
```
File header comment (verbatim): *"Studio Seed Data & Types — Baseline fixture for Deewan Writing
Studio v1 (English UI). Human-owned manuscript, external source material, beat spine, and
auditions."* (Note the "v1" here vs. "v2" in the router comment — the fixture/type module appears to
predate a UI revision.)

Note the field-naming convention: every free-text field is suffixed `Ar` (`textAr`, `titleAr`,
`labelAr`, `noteAr`) as if Arabic-only, but the actual seed content shipped in this build is English
prose throughout (e.g. `blk_02.textAr = "When you look at what machines produce today, you might
think human authorship is a thing of the past."`) — a naming/content mismatch, stated here as an
observed fact, not a judgment.

`StudioContext.tsx` (`StudioContextValue` interface) is the single source of app state for the whole
surface: `mode`, four `selected*Id` cursors (block/beat/source/audition), panel-visibility flags
(`isLeftPanelOpen`, `isRightPanelOpen`, `isFocusMode`, `isSplitView`), `activeLayers: Set<CreativeLayer>`
(`CreativeLayer = 'thesis' | 'visual' | 'humour' | 'delivery'`), the five data arrays
(`blocks`, `beats`, `sources`, `auditions`, `cutFloor`, `versions`), `currentVersion`, and a derived
`contextBasketIds` (pinned source ids). All mutation is through in-memory `useState` setters exposed
on the context — no persistence layer.

---

## 5. Design-intent comments and spec references (verbatim)

The HTML shell (`/studio`, served index.html) carries two top-level spec references:
```html
<!--
  dir and lang are set from the persisted user preference before first paint so the
  Arabic build never flashes LTR. The inline script is the only script permitted
  before the bundle (spec 12 §8: Arabic chrome is a first-class equal build target).
-->
```
```html
<!--
  Install (spec 14 §9). The manifest and the icons are generated from
  warraq.json by tools/build-pwa-assets.mjs, so an installed home-screen icon
  can never drift from the running theme.
  ...
-->
```
(Note: `warraq.json`, requested directly, did not serve as JSON — the dev server returned the SPA's
`index.html` fallback for that path, i.e. no such static asset is being served in this dev instance.)

Studio-adjacent, directly relevant design-intent comments (verbatim), with file paths:

- `src/routes/router.tsx`: `/** Deewan Writing Studio v2 — top-level and episode creative studio routes. */`
- `src/routes/router.tsx`: `/** \`/episodes/:ep/draft\` — the target the Gate Board's "fix it" link points at. */`
- `src/routes/WorkspacePage.tsx`: *"The Episode Workspace — the writing room (spec 08, 03 §2). The backend for every district (brief, treatments, draft, beats, research, jokes, cover, pack, orders, retro) has existed since WP4; only this surface was missing, rendered as a not-built-yet block inside the episode page. This is the room those endpoints describe... It is a READ surface. Generating a treatment, saving a draft, committing an order — those are writes through the one door and belong to the composer; this shows the room's current state and reads its lineage."*
- `src/lib/worddiff.ts` (the diff engine behind Audition mode): *"Word-level diff, tuned for Arabic. ... A grapheme cluster is never split. ... Direction is never inferred from content... See worddiff.test.ts for the 6k-word budget (spec 15 WP4.2 / 14 §10)."*
- `src/components/Bidi.tsx`: *"Content direction follows the CONTENT, not the chrome (spec 12 §8.1): an Arabic draft stays RTL inside English chrome, and an English source excerpt stays LTR inside Arabic chrome. Wrap every rendered artifact body in this."* — and *"IDs, numbers, URLs and Latin names inside Arabic text render inside isolates so the bidi algorithm cannot reorder them into nonsense... WP0 acceptance 4: 'Bidi fixture strings render correctly in chips/tables (IDs LTR-isolated inside Arabic sentences).'"*
- `src/lib/appearance.ts`: `lang: 'ar', // Arabic-first (spec 01)`; *"only, never to IDs (spec 02 §7, 13 §2)."*
- `src/lib/i18n.ts`: *"Arabic-first (spec 01). An English-only build is not a valid state (16 §7)."*
- `src/components/NotBuiltYet.tsx`: *"Honest placeholder for a route whose phase has not shipped. Spec 16 §6: 'never stub with fake success.' Spec 03 §12: 'No dead-end empty pages anywhere: every empty state names the pipeline that fills it.'"* and *"The phase code is builder vocabulary ('WP5'), which the charter keeps off the surface entirely (spec 13: Mustafa must never meet it)."* (a named persona standing in for the end reader/owner, kept away from internal jargon)
- `src/components/AppShell.tsx`: *"The app shell (spec 12 §6, 02 §4). ... RTL mirrors the entire shell. That mirroring is achieved with logical properties only — grep this file for left/right and you will find none (WP0 acceptance 2)."* Also: `{navExpanded && <span>Deewan</span>} {/* i18n-exempt: product name, never translated (13 §1.3) */}`

Full set of every `spec NN §M`-style reference found across the 150-module crawl (file : verbatim
fragment), for completeness since the instruction asked to collect all such references seen anywhere.
Grouped by file, in crawl order:

- `src/lib/appearance.ts` — "Settings → Appearance (spec 03 §9) writes through here."; "only, never to IDs (spec 02 §7, 13 §2)."; "Arabic-first (spec 01)"; "The locale tag used for Intl formatting. `ar-SD` with an `ar` fallback (spec 14 §9)."
- `src/routes/library/LibraryFrontPage.tsx` — "Library front page (spec 07 §1, 03 §4)."; "sub-counts are the part that carries weight: spec 07 §1 calls them 'the *health...'"
- `src/routes/EpisodePage.tsx` — "One episode (spec 03 §2, 06)."
- `src/routes/ActivityPage.tsx` — "The global activity feed (spec 06 §7, 03 §1)."
- `src/routes/settings/ProfilePage.tsx` — "Settings → Profile (spec 03 §9)."
- `src/components/Section.tsx` — "A titled region with an optional trailing link (spec 06 §2, 12 §6)."
- `src/components/Bidi.tsx` — "(spec 13 §2: 'Arabic-Indic digits opt-in for content, never IDs')."; "(spec 12 §8.1)"
- `src/routes/settings/ShowPage.tsx` — "Settings → Show profile (spec 03 §9, 02 §8)."
- `src/routes/RunbookPage.tsx` — "The operator runbook (spec 15 WP8, 16 §10)."
- `src/routes/StoryHarnessPage.tsx` — "The story harness (spec 16 §3, 12 §13; WP0 acceptance 3)."
- `src/features/decisions/DecisionCard.tsx` — "The Decision Card (spec 04 §8, 09 §8) — one component for all 31 types."
- `src/routes/gates/GateBoardPage.tsx` — "`/episodes/$ep/gates` — the Gate Board (spec 09 §5–§8)."; "flag, and the copy must not let them feel the same (spec 09 §8)."
- `src/components/AppShell.tsx` — "The app shell (spec 12 §6, 02 §4)."
- `src/components/Chip.tsx` — "The chip families (spec 12 §5, §9)."
- `src/components/DataTable.tsx` — "The workhorse table (spec 12 §5, §6; 13 §4)."
- `src/routes/settings/ConnectionsPage.tsx` — "Settings → Connections (spec 03 §9, 14 §115)."
- `src/routes/TodayPage.tsx` — "Today — the operational front page (spec 06 §2)."; "The steady-state intake tile (spec 05 §8)."
- `src/routes/intake/BatchesPage.tsx` — "Batch history (`/intake/batches`, spec 05 §7, 03 §3)."
- `src/lib/useAction.ts` — "error prose — spec 14 §3, 13 §7"; "Offline writes are refused here rather than queued (spec 14 §9)."
- `src/routes/ops/RunPage.tsx` — "One run (spec 06 §5)."
- `src/lib/icu-post-processor.ts` — "ICU message formatting for i18next (spec 14 §1: 'i18next with ICU messages')."
- `src/routes/library/SnapshotsPage.tsx` — "Snapshots — the archive of captures (spec 07 §4)."
- `src/routes/library/ObjectPage.tsx` — "spec 13 §6 wants the empty state to say..."
- `src/components/StageRail.tsx` — "The Stage Rail (spec 06 §2.2, 08)."
- `src/features/decisions/BlastRadius.tsx` — "Blast Radius (spec 04 §8, 09 §8): what else moves if this act goes through."
- `src/components/Toast.tsx` — "Toasts (spec 12 §5, 13 §8)."
- `src/routes/WorkspacePage.tsx` — "The Episode Workspace — the writing room (spec 08, 03 §2)."
- `src/features/appearance/AppearanceControls.tsx` — "Appearance controls (spec 03 §9 `/settings/appearance`)."
- `src/routes/library/AboutPage.tsx` — "'What is Deewan?' — the plain-language product explainer (spec 01; 03 §4)."
- `src/routes/audience/AudiencePages.tsx` — "The Audience surfaces (spec 10 §1, 03 §5)."
- `src/lib/api.ts` — "verbatim — the client never invents error prose (spec 14 §3, 13 §7)."; "(spec 14 §3). The write door is /api/decisions, /api/artifacts, /api/actions/*"; "records it (spec 14 §9)."; "THE write verb (spec 14 §3)."; "Editor saves become bus submissions, never direct file writes (spec 14 §1)."
- `src/features/gates/StationPanel.tsx` — "Station detail (spec 09 §6) and the warn disposition list (spec 09 §7)."; "The override ledger (spec 09 doctrine: overrides are permanently visible)."
- `src/routes/SetupPage.tsx` — "First-run Setup checklist (spec 06 §10, 03 §12)."
- `src/components/Button.tsx` — "Buttons (spec 12 §5)."
- `src/components/QueueCard.tsx` — "The 'waiting on you' queue slice (spec 06 §2.1)."; "see is a decision you cannot make (spec 15 WP3: 'unknown types render...'"
- `src/routes/PeoplePage.tsx` — "Settings → People (spec 03 §9)."
- `src/features/decisions/Ceremony.tsx` — "The ceremony dialogs (spec 09 §8, 04 §8)."; "Both signatures on a completed two-key record (spec 09 §8)."
- `src/components/ActivityList.tsx` — "The activity feed (spec 06 §7)."
- `src/routes/library/ClaimsPage.tsx` — "Claim Ledger (spec 03 §4, 09 §1, 07 §2)."; "spec 09 §1's problem views as filters."
- `src/components/Glyph.tsx` — "The meaning-bearing glyph set (spec 12 §4, §9 — frozen)."; "the accessible name comes from the label beside them (spec 12 §7)."; "applies the `.mirror-rtl` utility (spec 12 §4)."
- `src/features/intake/Evidence.tsx` — "Evidence rendering (spec 05 §3)."
- `src/components/Tile.tsx` — "Stat tile (spec 12 §5, 02 §6)."
- `src/routes/ops/PassPage.tsx` — "One pass (`/ops/passes/{id}`, spec 03 §8)."; "through the one write door (spec 04), not a button on this page."
- `src/routes/intake/BatchPage.tsx` — "The batch manifest (`/intake/batches/:id`, spec 05 §7)."; "Expected-vs-landed (spec 05 §7)."; "Export the manifest as CSV or Markdown (spec 05 §7)"
- `src/main.tsx` — "The offline shell (spec 14 §9)."
- `src/features/system/connectivityBanner.ts` — "The stale-snapshot banner (spec 14 §9, 06 §10)."
- `src/routes/settings/config.ts` — "The shapes behind every Settings config surface (spec 03 §9, 04 §9)."
- `src/routes/intake/QuarantineItemPage.tsx` — "One quarantined item (`/intake/quarantine/{id}`, spec 05 §6, 03 §3)."
- `src/routes/library/CommentsPage.tsx` — "Cross-video comments (spec 07 §6, 10 §3)."
- `src/routes/intake/QuarantinePage.tsx` — "Quarantine (`/intake/quarantine`, spec 05 §6)."
- `src/routes/library/EntityPage.tsx` — "One entity (spec 11 §1.2, 03 §4) — B12, the Entity Canon."
- `src/routes/settings/RoutingPage.tsx` — "Settings → Routing & residency (spec 03 §9)."
- `src/features/auth/RequireAuthority.tsx` — "Route- and region-level authority gating (spec 14 §8, WP0 acceptance 1)."; "defence in depth (spec 15 WP3 accept 3)."
- `src/routes/ops/PassesPage.tsx` — "The pass catalog (`/ops/passes`, spec 03 §8, 02 §3.1)."; "The 104 analysis units, grouped under the seven human categories spec 02 §3.1..."
- `src/routes/audience/VideoPage.tsx` — "One video (`/audience/videos/{id}`, spec 03 §5)."
- `src/routes/library/ReaderPage.tsx` — "The Reader (`/library/doc/$docId`, spec 07 §10, 03 §4)."
- `src/features/gates/GateBoard.tsx` — "The Gate Board (spec 09 §5): twelve station tiles, a checkpoint legend..."; "The hard-set strip (spec 09 §5)."
- `src/routes/HelpPage.tsx` — "In-app help (spec 15 WP8 'in-app help stubs')."
- `src/routes/decisions/DecisionsPage.tsx` — "`/decisions` — the Decision Queue (spec 02 §4, 04 §8)."
- `src/routes/ops/JournalPage.tsx` — "The journal (spec 06 §7, 03 §8)."
- `src/routes/EpisodesPage.tsx` — "Episodes — list and board (spec 03 §2, 06)."
- `src/features/intake/DropZone.tsx` — "The drop zone (spec 05 §2.1)."
- `src/routes/planning/PlanningPages.tsx` — "The Planning surfaces (spec 10 §8, 03 §6)."
- `src/lib/gates.ts` — "Gate Board domain types (spec 09 §5–§8)."; "the asymmetric confidence law moved this finding (spec 09 §6)."
- `src/components/Form.tsx` — "Form primitives (spec 12 §5, §8.5)."
- `src/routes/audience/InsightsPage.tsx` — "Audience intelligence — /audience/insights (spec 10 §9–§10, 12 §11)."
- `src/routes/ops/BackupsPage.tsx` — "Backups (spec 06 §9, 03 §8)."
- `src/components/Banner.tsx` — "The global banner lane (spec 02 §4.3, 12 §5)."
- `src/lib/worddiff.ts` — "6k-word budget (spec 15 WP4.2 / 14 §10)."
- `src/routes/intake/UploadPage.tsx` — "The upload flow (`/intake/upload`, spec 05 §2)."
- `src/lib/offline.ts` — "Connectivity, as the app actually experiences it (spec 14 §9)."
- `src/routes/ops/CostsPage.tsx` — "Spend (spec 06 §9, 03 §8)."
- `src/components/Attention.tsx` — "The Attention surface (spec 06 §2.4)."; "spec 06 §2.4 names; anything else lands on `unknown`..."
- `src/features/intake/ClassificationBlock.tsx` — "The classification block (spec 05 §3)."; "The four-slot pipeline strip (spec 05 §1)."
- `src/routes/ops/HealthPage.tsx` — "Provider & worker health (spec 06 §9, 03 §8)."; "The 7-day state timeline..."; "The engine's credential boundaries, reported honestly (spec 16 §4.7)."
- `src/routes/settings/ConfigPage.tsx` — "The generic config surface (spec 04 §9, 03 §9)."
- `src/lib/format.ts` — "Rules encoded (spec 12 §7, 13 §2, 13 §4)"; "spec 13 §2 requires Latin digits"; "spec 13 §4"; "IDs middle-truncate with copy."
- `src/components/KeyboardSheet.tsx` — "The keyboard-shortcuts sheet (spec 03 §10, 12 §7)."; "Spec 03 lists it among the reusable overlays; spec 12 §7 binds 'full keyboard...'"
- `src/lib/i18n.ts` — "i18n plumbing (spec 14 §9, 16 §9.3)."; "Arabic-first (spec 01). An English-only build is not a valid state (16 §7)."
- `src/lib/refs.ts` — "whatever the row is about (spec 03 §0 — 'every object's canonical URL is linkable...'"
- `src/routes/intake/IntakeOverviewPage.tsx` — "Intake overview (`/intake`, spec 05 §1, 03 §3)."
- `src/routes/library/RegistryEntryPage.tsx` — "One registry entry (spec 11 §3.2, 03 §4)."
- `src/features/why/WhyPanel.tsx` — "The Why panel (spec 09 §4) — one component, everywhere a computed value appears."
- `src/routes/settings/SettingsIndexPage.tsx` — "Settings → index (spec 03 §9)."
- `src/routes/ops/OpsOverviewPage.tsx` — "Ops overview (spec 06 §4)."; "the 'oldest queued' figure spec 06 §4 also asks for..."
- `src/lib/why.ts` — "Measure refs and the Why panel's data (spec 09 §4, invariant 16 §4.3)."; "The receipt chain (spec 09 §3)"
- `src/lib/vocabulary.gen.ts` — ~60 individual field-level comments each citing a spec section (e.g. "spec 12 §9, 13 §3", "spec 09 §2", "spec 08 §5" ... "spec 11 §6.2", "spec 10 §8.2" etc.) — this is a GENERATED file ("Frozen vocabulary — GENERATED FILE. Do not edit by hand. Source: contracts/vocabulary.json Generator: tools/build-vocabulary-ts.mjs") enumerating every controlled-vocabulary enum in the whole product; none of its ~55 enums are Studio-specific (they cover gates, claims, entities, audience, planning, settings, etc.) — full list omitted here for length but every entry follows the same "— spec NN §M." citation pattern.
- `src/routes/NotificationsPage.tsx` — "Settings → Notifications (spec 03 §9, 06 §11, 14 §7)."
- `src/lib/sse.ts` — "One SSE connection for the whole app (spec 14 §1: 'SSE — one stream, event-filtered...'"
- `src/components/InspectorDrawer.tsx` — "Inspector drawer (spec 12 §5, 02 §6)."
- `src/routes/bible/BibleAlias.tsx` — "The Bible alias frame (spec 03 §7, 02 IA-1)."
- `src/features/auth/session.tsx` — "Session & authority (spec 14 §8)."
- `src/components/Definition.tsx` — "A tap/click-revealable term definition (spec 13 §4; iPad-first, 12 §8)."
- `src/routes/library/RegistryPage.tsx` — "Jokes & Motifs registry (spec 11 §3.1, §4, 03 §4)."; "spec 11 §4 calls the second a *tab* within the registry."
- `src/routes/intake/PairingPage.tsx` — "The Pairing Bench (`/intake/pairing`, spec 05 §4–§5)."
- `src/components/FilterBar.tsx` — "Table filters (spec 06 §5, 12 §5)."
- `src/routes/LoginPage.tsx` — "Sign in (spec 14 §8) — and the front door for a brand-new install."; "Empty is a beginning, not a failure (spec 16 §4.7)"
- `src/routes/library/ClaimPage.tsx` — "One claim (spec 09 §1, 03 §4)."
- `src/routes/library/EntitiesPage.tsx` — "Entity Canon (spec 11 §1.1, 03 §4)."; "Columns are spec 11 §1.1's list..."
- `src/lib/query.ts` — "Freshness comes from SSE invalidation (spec 14 §5)"; "WP5 — the Library and the registries (spec 07, 09 §4, 11)"; "WP7 — Settings (spec 03 §9, 04 §9)"
- `src/routes/library/SnapshotPage.tsx` — "One archived snapshot (spec 07 §4, 09 §3)."
- `src/features/system/useSystemStatus.tsx` — "the banner lane's candidates (spec 02 §4.3)."
- `src/routes/library/TimelinePage.tsx` — "Timeline explorer (spec 11 §2, 03 §4)."; "spec 11 §2's row shape..."
- `src/lib/decisions.ts` — "Decision domain types and the decision-type contract lookup (spec 04 §8, 09)."; "The four Parks, in order (spec 08 §13 scenario 1 walks them end to end)."
- `src/lib/intake.ts` — "Intake domain types and the resumable upload client (spec 05 §2)."; "'your confirmation' forecast (spec 05 §2.5)."
- `src/features/intake/staged.ts` — "spec 05 §2 makes..."
- `src/components/NotBuiltYet.tsx` — "the surface entirely (spec 13: Mustafa must never meet it)."
- `src/routes/ops/RunsPage.tsx` — "Runs table (spec 06 §5, 03 §8)."
- `src/routes/router.tsx` — "The route map (spec 03)."; "spec 03 directly..."; "The component story harness (spec 16 §3 `stories/`)."; "WP2 — The front door (Intake & Pairing). Spec 15 §WP2, spec 05."; "In-app help. Also unallocated in spec 03 — D-011."; "Five of these are the SAME component with a different `configId`: spec 04 §9"; "WP5 — the Library and the registries. Spec 15 §WP5, spec 07, 11."; "Audience intelligence (spec 10 §9–§10)"; "Planning (03 §6, spec 10 §8)"
- `src/routes/library/TimelineEventPage.tsx` — "One timeline event — the event inspector of spec 11 §2."
- `src/routes/bible/BiblePages.tsx` — "The Show Bible surfaces (spec 11, 03 §7)."
- `src/routes/SearchPage.tsx` — "Search & Ask (spec 03 §1, 07 §8, 15 WP1)."

**Observation:** the Studio feature files themselves (`StudioShell.tsx`, `StudioHeader.tsx`,
`StudioContext.tsx`, `StudioLibraryPanel.tsx`, `StudioInspector.tsx`, `StudioCommandPalette.tsx`,
`WriteWorkspace.tsx`, `ArrangeWorkspace.tsx`, `ReferenceWorkspace.tsx`, `AuditionWorkspace.tsx`)
carry **no `spec N §M` citations at all** — every other feature area in the app cites its governing
spec section in a header comment; Studio does not. `studioSeedData.ts` is the only Studio file with a
header comment, and it cites no spec, just a self-description ("Baseline fixture for Deewan Writing
Studio v1 (English UI)").

---

## 6. Endpoints, storage keys, flags (verbatim)

**Studio itself:** none. No `fetch`, `apiGet`, `apiPost`, `axios`, `localStorage`, `sessionStorage`,
`indexedDB`, `WebSocket`, or `EventSource` reference exists anywhere in the ten Studio feature files
or in `StudioPage.tsx`. Confirmed by direct grep across all decoded Studio sources.

**Rest of the app, for contrast** (not Studio-specific, included because it clarifies what "connected"
looks like elsewhere in this codebase):
- `API_BASE = '/api'` (`src/lib/api.ts`); comment: *"The write door is /api/decisions, /api/artifacts,
  /api/actions/* and nothing else (invariant 16 §4.1)."*
- SSE stream: `/api/events` (`src/lib/sse.ts`), one `EventSource(url, { withCredentials: true })` for
  the whole app, exposed on `window.__deewanEventSource` for debugging.
- The read-only Workspace surface (`WorkspacePage.tsx`, the surface Studio supersedes) reads
  `/episodes/${ep}/${tab}` per district, e.g. `/episodes/${ep}/versions?role=draft` for the draft tab.
- localStorage key: `deewan.appearance` (`src/lib/appearance.ts`) — holds `{ lang, theme, density,
  digits }`; read inline in `<head>` before first paint (see index.html script, §5) and by
  `readAppearance()`/`applyAppearance()` in `main.tsx`.
- PWA manifest at `/manifest.webmanifest` (served, real JSON — see below); `start_url: "/today"`;
  no Studio entry in its `shortcuts` array (only "Waiting on you" → `/decisions` and "Operations" →
  `/ops`).
- `/warraq.json`, requested per the task's instruction to check it, does **not** exist as a static
  asset on this dev server — it returns the SPA's `index.html` fallback (HTTP 200, `text/html`),
  identical to `/studio`'s own shell.

`manifest.webmanifest` (verbatim, real JSON):
```json
{
  "id": "/",
  "name": "Deewan · ديوان",
  "short_name": "Deewan",
  "description": "The command centre for the show: what ran, what is waiting on you, and why every number on the screen says what it says.",
  "lang": "ar",
  "dir": "rtl",
  "start_url": "/today",
  "scope": "/",
  "display": "standalone",
  ...
  "shortcuts": [
    { "name": "Waiting on you · بانتظارك", "url": "/decisions" },
    { "name": "Operations · التشغيل", "url": "/ops" }
  ]
}
```

No feature-flag mechanism was found anywhere in the crawled graph (no `import.meta.env.VITE_*` flags,
no remote config module, no `featureFlags` object).

---

## 7. English string catalog — Studio namespace (verbatim, `src/locales/en.json` → `studio`)

This is the complete `studio` key namespace (nothing Studio-related was found in the supplementary or
generated locale files):

```json
{
  "title": "Script Studio",
  "subtitle": "Human-led creative environment for manuscript writing, story arrangement, external source reference, and non-destructive auditions.",
  "modes": { "write": "Write", "arrange": "Arrange", "reference": "Reference", "audition": "Audition" },
  "panels": {
    "library": "Library & Spine",
    "inspector": "Context Inspector",
    "beatInbox": "Beat Inbox",
    "contextBasket": "Context Basket",
    "versionHistory": "Version Snapshots",
    "cutFloor": "Cut Floor / Memory"
  },
  "actions": {
    "saveSnapshot": "Save Version",
    "focusMode": "Focus Mode",
    "splitView": "Split View",
    "applyAudition": "Apply to Manuscript",
    "stageAudition": "Stage Audition",
    "dismissAudition": "Dismiss",
    "pinToContext": "Pin to Context Basket",
    "unpinFromContext": "Remove from Basket",
    "newBlock": "Add Block",
    "commandPalette": "Command Palette"
  },
  "layers": {
    "thesis": "Thesis & Argument",
    "visual": "Visual Intent & B-Roll",
    "humour": "Humour & Callbacks",
    "delivery": "Performance & Pace"
  },
  "labels": {
    "sourceMaterial": "External Source Material",
    "sourceLiteracyNote": "Source material is imported reference for the writer — Deewan does not fact-check or judge truth.",
    "canonicalManuscript": "Canonical Manuscript (Human-Owned)",
    "alternativeAudition": "Non-Destructive Alternative",
    "wordDiff": "Word Differences",
    "impactPreviewTitle": "Impact Preview",
    "impactPreviewBody": "Reordering this beat updates the narrative composition. Prose will NOT be regenerated automatically."
  },
  "visionLayers": "Vision Layers:",
  "moveUp": "Move up", "moveDown": "Move down", "moveToInbox": "Move to Inbox", "placeInSpine": "Place in Spine",
  "createAuditionAction": "Create Proposed Alternative",
  "auditionTitlePlaceholder": "Title or concept for alternative (e.g., punchier opening)...",
  "auditionTextPlaceholder": "Enter alternative draft text...",
  "noActiveAuditions": "No active alternative auditions",
  "noActiveAuditionsSub": "Select a manuscript block and click 'Create Proposed Alternative' to compare different draft variations side by side.",
  "commitmentNotice": "Commitment updates canonical prose by explicit human decision only.",
  "importedExcerpts": "Imported Excerpts & Research Material",
  "localMaterial": "Local integrated material",
  "usedInManuscript": "Used in manuscript:",
  "jumpToBlock": "Jump to block",
  "enterVersionNotePlaceholder": "Enter a note for this version snapshot...",
  "ownershipNotice": "Notice: The writer always owns the manuscript. Deewan is an exploratory and enrichment instrument.",
  "escToClose": "ESC to close",
  "toggleLibraryPanel": "Toggle Library Panel",
  "episodeWritingStudio": "Episode Writing Studio",
  "commandPaletteTitle": "Command Palette (⌘K)",
  "toggleInspectorPanel": "Toggle Inspector Panel",
  "selectedBlock": "Selected Block:", "beatLabel": "Beat:",
  "createAuditionButton": "Create New Test Alternative",
  "rhythmicSpine": "Rhythmic Spine",
  "canonicalSpineHeading": "Canonical Narrative Spine",
  "editProse": "Edit prose", "createAlternative": "Create alternative",
  "insertNextBlock": "Insert next block", "deleteBlock": "Delete block",
  "splitColumn": "Split Column (Reference or Past Draft)",
  "splitColumnSub": "Compare current draft side by side with an external reference or archived draft without mutating canonical text.",
  "confirmReorder": "Confirm Reordering",
  "customAlternative": "Custom alternative", "customAlternativeDraft": "New custom test alternative",
  "noExcerptsForBlock": "No external excerpts linked directly to this block.",
  "noAuditionsForBlock": "No alternative drafts registered for this block currently.",
  "selectBlockHint": "Select a manuscript block or beat to inspect details and context.",
  "contextBasketSub": "Pinned material here forms the active context basket available for creative reference during writing.",
  "authorNotes": "Author & Performance Notes",
  "emptyInbox": "Inbox is currently empty.",
  "pinnedInBasket": "Pinned in Basket", "unplacedIdeas": "unplaced ideas",
  "beatsCount": "beats", "blocksCount": "blocks", "sourcesCount": "sources", "itemsCount": "items",
  "noCutFloor": "No archived material in cut floor currently.",
  "cutFloorNotice": "Dismissed ideas and past draft alternatives are archived in the cut floor as creative memory that can be revisited at any time."
}
```

Note the mismatch between `nav.studio` = **"Writing Studio"** (the primary-nav label,
`AppShell.tsx`) and `studio.title` = **"Script Studio"** (used inside the Studio itself, and in the
Workspace's "Script Studio v2" cross-link button) — two different English names for the same surface
appear side by side in this build.

Feature vocabulary this namespace establishes, distinct from the rest of the app: **manuscript
"blocks"** (typed units: scene header / spoken / direction / visual cue / note) organized into
**"beats"** forming a **"spine"**; a **"Beat Inbox"** for unplaced ideas; **"auditions"** (proposed
alternative text, explicitly "non-destructive") that a human must **"apply"**; a **"Cut Floor"** that
retains dismissed/superseded material as "creative memory"; a **"Context Basket"** of pinned research
excerpts; **"Vision Layers"** (Thesis & Argument / Visual Intent & B-Roll / Humour & Callbacks /
Performance & Pace) as an analytic overlay on the beat spine; and **"Version Snapshots"** as manual,
human-triggered checkpoints (not autosave).

---

## 8. Keyboard shortcuts and command-palette commands

Wired and functional (verified in `StudioCommandPalette.tsx`'s `useEffect` keydown handler):
- **⌘K / Ctrl+K** — toggle the Command Palette
- **Escape** — close the Command Palette (only while it is open)

Displayed inside the palette's rows as `<kbd>` hints, but **not** bound to any global keydown
listener anywhere in the crawled Studio code (i.e. shown for discoverability/branding but not
currently wired to fire outside of clicking the palette row itself):
- **⌘1** Write, **⌘2** Arrange, **⌘3** Reference, **⌘4** Audition
- **⌘S** Save Version
- **⌘Shift+F** Focus Mode
- (Split View row has no shortcut badge)

App-wide (not Studio-specific, but active while Studio is mounted, from `AppLayout.tsx`): **`?`** opens
the global Keyboard Shortcuts sheet (`KeyboardSheet.tsx`), guarded so it does not fire while focus is
in an input/textarea/select or a contentEditable element, or while a modifier key is held.

Studio Header title attribute for the palette button: **"Command Palette (⌘K)"**.

---

## 9. What appears built vs. stubbed

**Built and interactive** (real React state, real handlers, all four modes render and mutate a shared
in-memory model):
- Mode switching (Write/Arrange/Reference/Audition), including via URL (`?mode=`) which is read on
  mount and rewritten via `history.replaceState` on every mode change — so a Studio URL is
  shareable/bookmarkable for *mode*, though not for underlying manuscript state.
- Manuscript block CRUD: add block (after any block, defaults to `kind: 'spoken'`), inline edit
  (double-click a block to open a textarea, blur to commit), delete.
  New scene-header blocks seed as literal text `"NEW SCENE:"`; other new blocks seed as
  `"New block text..."`.
  New block ids are generated client-side as `` `blk_${Date.now()}_${Math.random()...}` ``.
- Beat reordering with an explicit confirm-modal ("Impact Preview") before commit; move-to-inbox /
  place-from-inbox.
  Reordering only actually re-sequences on modal confirm — the up/down button click alone just opens
  the modal (`pendingReorder` state), it does not move anything until "Confirm Reordering."
- Source pin/unpin, feeding a derived "Context Basket."
- Audition lifecycle: create (manual form, or a one-click "Create alternative"/"Create New Test
  Alternative" shortcut that seeds text as `` `${block.textAr} (${t('studio.customAlternativeDraft')})` ``
  — i.e. the "custom alternative" is literally the original text plus the English suffix "(New custom
  test alternative)", not a generated rewrite), apply (moves current canonical text to `cutFloor` as
  an `origin: 'author_draft'`, `state: 'cut_floor'` record labeled `"Previous draft"`, then swaps in
  the audition text), dismiss (moves to `cutFloor` with `state: 'dismissed'`).
- Word-level diff rendering for Audition comparisons — a real Myers O(ND) diff, Arabic-grapheme-aware
  via `Intl.Segmenter`, not a placeholder (`src/lib/worddiff.ts`).
- Version snapshots: manual "Save Version" increments a version counter and appends a snapshot record
  (note + block count + timestamp); "restore" only changes which version number is marked current —
  it does **not** actually revert the `blocks` array to that version's content (no historical block
  snapshots are stored, only the count/metadata) — so restoring is representational, not functional,
  for anything beyond the version badge/list highlight.
- Panel toggles (library/inspector show-hide), Focus Mode (hides both side panels), Split View
  (adds a second manuscript-preview column in Write mode showing the first four blocks read-only).

**Not connected / effectively stubbed, despite looking finished:**
- **No persistence of any kind.** Every array (`blocks`, `beats`, `sources`, `auditions`, `cutFloor`,
  `versions`) is seeded once from `studioSeedData.ts` on mount and lives only in React state — a
  reload loses all edits. No `localStorage`, no API call, no draft autosave.
- **No backend.** Studio never touches `/api/*`. This is a stark contrast with the sibling
  "Writing room" surface (`WorkspacePage.tsx`) it explicitly supersedes, which does real
  `useQuery`/`apiGet` reads against `/episodes/:ep/:district`.
- **⌘1–⌘4 / ⌘S / ⌘Shift+F are cosmetic** — shown as `<kbd>` hints in the Command Palette rows but
  not bound to any keyboard listener; only clicking the row (or ⌘K/Escape) actually does anything.
- **"Apply to Manuscript" / commit copy asserts human-only commitment**
  (`studio.commitmentNotice`: *"Commitment updates canonical prose by explicit human decision only."*)
  but there is no author/collaborator identity model anywhere in the data — `AuditionOption.origin`
  is a closed enum (`'author_draft' | 'collaborator' | 'assistive_instrument'`) with no linkage to a
  real user account, and every audition in the seed data is authored as `'author_draft'` or
  `'assistive_instrument'` with no actual "collaborator"-origin example present.
- **No route-level authority gate.** `RequireAuthority` (used elsewhere, e.g. `PeoplePage.tsx`,
  `GateBoardPage.tsx`) is not applied to either Studio route — only the app-wide session gate applies.
- The top-level `/studio` route is hard-wired to a single fixed demo episode id, `"san3"` — there is
  no episode picker on that route; only the per-episode route (`/episodes/$ep/studio`) can target a
  different episode, and nothing in the crawled UI links to `/episodes/$ep/studio` for an arbitrary
  episode (the only in-app entry points found are the primary nav item, pointing at `/studio`, and the
  Workspace page's "Script Studio v2" button, which does link to the current episode's
  `/episodes/${ep}/studio`).
- `sourceRefs` / `usedInBlockIds` linkage between manuscript blocks and source excerpts is manually
  pre-wired in the fixture data, not derived or user-editable — there is no UI action anywhere in
  Studio to link/unlink a source excerpt to/from a specific block (Reference mode can pin a source and
  jump to blocks that already reference it, but cannot create a new reference).

---

## 10. Module map and coverage note

**Coverage:** BFS crawl from `/src/main.tsx` reached **150 first-party modules**, every one returning
HTTP 200 (`0` failures, `0` skipped-as-404). The crawl queue **emptied naturally** (not truncated) —
well under the instructed 250-module cap — so this is believed to be the complete first-party module
graph reachable from the app entry point in this build. `warraq.json` and `/icons/` were checked per
instructions: `/icons/` responded 200 (not enumerated further, per "skip binaries"); `/warraq.json`
served the SPA HTML fallback, i.e. does not exist as a distinct asset on this server.
`/manifest.webmanifest` served real JSON (§6). 139 of the 150 modules carried a recoverable original
source via inline base64 sourcemaps, decoded and used for all quoted comments/copy above; the
remaining 11 are the two locale-adjacent `*.json` catalogs plus other non-map-bearing files, read
directly.

Studio-specific modules (10 files, all read in full):

| Path | Role |
|---|---|
| `src/routes/StudioPage.tsx` | Route entry: wraps `StudioShell` in `StudioProvider` |
| `src/features/studio/StudioContext.tsx` | All Studio state + mutations (React context) |
| `src/features/studio/StudioShell.tsx` | 3-panel layout + mode switch + command palette mount |
| `src/features/studio/StudioHeader.tsx` | Top bar: back-link, mode nav, version badge, controls |
| `src/features/studio/StudioLibraryPanel.tsx` | Left dockable panel: spine, inbox, sources, versions |
| `src/features/studio/StudioInspector.tsx` | Right dockable panel: selected-block detail |
| `src/features/studio/WriteWorkspace.tsx` | Write mode: manuscript block list/editor |
| `src/features/studio/ArrangeWorkspace.tsx` | Arrange mode: beat spine + inbox + layers |
| `src/features/studio/ReferenceWorkspace.tsx` | Reference mode: source excerpts + context basket |
| `src/features/studio/AuditionWorkspace.tsx` | Audition mode: alternative-draft comparison + diff |
| `src/features/studio/studioSeedData.ts` | Fixture data + all Studio domain `interface`s |
| `src/lib/worddiff.ts` | Arabic-aware word-level Myers diff (used by Audition mode) |

Adjacent/context modules read for cross-reference (not Studio-owned, but directly touch or explain it):

| Path | Role |
|---|---|
| `src/routes/router.tsx` | Full route table (87 routes); defines both Studio routes |
| `src/routes/WorkspacePage.tsx` | The read-only "writing room" Studio supersedes; links to Studio |
| `src/routes/AppLayout.tsx` | Session gate, shell mount, global `?` shortcut, SSE connection |
| `src/components/AppShell.tsx` | Primary nav (`nav.studio` entry), top bar, phone tab bar |
| `src/components/Bidi.tsx` | RTL/LTR isolation primitives used throughout Studio's `<Bidi>` text |
| `src/lib/i18n.ts` | i18next setup; Arabic-first assertion |
| `src/lib/api.ts` | Real API client (contrast: Studio never imports this) |
| `src/lib/appearance.ts` | `deewan.appearance` localStorage read/write |
| `src/locales/en.json` | Full English string catalog, incl. the `studio` namespace (§7) |

Full 150-module manifest (path → one-line role, from header comments where present; inferred from
filename otherwise) — grouped by directory:

**`src/` root:** `main.tsx` (app bootstrap) · `styles/app.css` (design tokens/utility CSS, not parsed
for copy).

**`src/components/`** (24 files) — shared UI primitives, each with a spec-cited header comment (see
§5): `ActivityList`, `AppLink` ("The single navigation boundary"), `AppShell`, `Attention`, `Banner`,
`Bidi`, `Button`, `Chip`, `ChipPrimitives`, `DataTable`, `Definition`, `FilterBar`, `Form`, `Glyph`,
`InspectorDrawer`, `KeyboardSheet`, `NotBuiltYet`, `QueueCard`, `Section`, `StageRail`, `States`
("Honest states"), `Tile`, `Toast`.

**`src/features/`** — `appearance/AppearanceControls.tsx` · `auth/RequireAuthority.tsx`,
`auth/session.tsx` · `decisions/BlastRadius.tsx`, `Ceremony.tsx`, `DecisionCard.tsx`,
`useCeremonyRunner.tsx` · `events/useEventStream.tsx` · `gates/GateBoard.tsx`, `StationPanel.tsx` ·
`intake/ClassificationBlock.tsx`, `DropZone.tsx`, `Evidence.tsx`, `staged.ts` · `studio/*` (§ above) ·
`system/connectivityBanner.ts`, `useSystemStatus.tsx` · `why/WhyPanel.tsx`.

**`src/lib/`** — `api.ts`, `appearance.ts`, `cn.ts` ("Class composer"), `decisions.ts`, `format.ts`,
`gates.ts`, `i18n.ts`, `icu-post-processor.ts`, `intake.ts`, `offline.ts`, `query.ts`, `refs.ts`,
`sse.ts`, `useAction.ts`, `useCursorList.ts`, `vocabulary.gen.ts` (generated enum catalog, ~55 domain
enums), `why.ts`, `worddiff.ts`.

**`src/locales/`** — `en.json`, `ar.json` (primary catalogs) · `supplement.en.json`,
`supplement.ar.json` · `generated/decisions.{en,ar}.json`, `generated/events.{en,ar}.json`,
`generated/vocab.{en,ar}.json` (generated, mirror `vocabulary.gen.ts`'s enums into i18n keys).

**`src/routes/`** — top-level pages (`ActivityPage`, `AppLayout`, `AppearancePage`, `EpisodePage`,
`EpisodesPage`, `HelpPage`, `LoginPage`, `NotFoundPage`, `NotificationsPage`, `PeoplePage`,
`RunbookPage`, `SearchPage`, `SetupPage`, `StoryHarnessPage`, `StudioPage`, `TodayPage`,
`WorkspacePage`, `router.tsx`) plus subfolders `audience/`, `bible/`, `decisions/`, `gates/`,
`intake/` (7 files), `library/` (18 files), `ops/` (9 files), `planning/`, `settings/` (8 files).

No dynamic `import()` calls were found anywhere in the crawled graph — every import in this app is a
static ES `import`, so no route- or component-level code-splitting boundary was hidden from the BFS.
