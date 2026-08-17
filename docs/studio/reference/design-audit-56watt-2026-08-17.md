# Design audit — Katib Studio vs the 56watt playbook (2026-08-17)

**evidence, not authority.** This is a verification pass, not a plan. Nothing here is
scheduled. It follows up the probe at
[`ui-depth-and-context-menu-probe-2026-08-16.md`](ui-depth-and-context-menu-probe-2026-08-16.md)
after the 2026-08-17 type-system migration (`packages/ui/src/type.css`) landed, and applies
the 56watt web-design playbook (Claude Code skill `anthropic-skills:56-web-design`) to
the parts of it that judge design quality, consistency and "AI slop" tells. **No product
code was changed.**

**Method.** Live app at `http://localhost:5175`, populated with a real "Long video"
project carrying mixed English/Arabic content (an existing pre-populated project was
found and used, plus a second one written fresh for this audit — see §E for the exact
strings typed). Every claim below is either a `getComputedStyle`/`getBoundingClientRect`
reading taken through `javascript_tool` against the live DOM, a `grep`/line-number
pointer into the source, or an explicit visual observation from a live screenshot —
labelled as such. Where the probe stated a number, this audit re-measured it in the
current tree and says whether it moved.

**Marketing-only playbook items skipped, as instructed:** SEO/meta tags, sitemaps,
domains, social share images, analytics/conversion tracking, cookie consent, pricing
pages, testimonials/trust-logo checks. Katib Studio is a local desktop-style app with no
public URL — none of that applies. Everything else (visual-slop tells, de-slop rules,
typography/spacing/color discipline, the AI-writing-tells field guide, the launch
checklist's design-quality items) was applied.

---

## A. Webpage-vs-studio read, region by region

**Verdict: the probe's diagnosis still holds almost everywhere it looked, and one place
it didn't look (Inspector/Timeline cards) is measurably *worse* than the probe's
headline number.** The type migration fixed typography consistency; it did not touch a
single surface color, shadow, radius or margin, so the flatness diagnosis is unchanged
by construction. Re-measured in the current tree:

### Surface lightness (relative luminance / HSL-L, computed from the live tokens)

| Token | Hex | HSL‑L | Delta from page |
|---|---|---|---|
| `--w-surface-sunken` | `#EFEAE0` | 90.7% | −3.8 pts |
| `--w-surface-page` | `#F6F3EC` | 94.5% | — (baseline) |
| `--w-surface-card` / `--w-surface-overlay` | `#FDFBF6` | 97.8% | +3.3 pts |

Source: `packages/ui/src/tokens/warraq.css:72-75`. This is the probe's "~7% lightness
span across four tokens" figure (§2), confirmed unchanged.

### Per-region reading, measured live (viewport 1440×900, `.pc-editor` populated)

| Region | Background | vs. root (`.ed-root` = page, `#F6F3EC`) | Border | Shadow | Radius | Full-bleed? |
|---|---|---|---|---|---|---|
| Menu bar (`.ed-menubar`) | `#FDFBF6` (card) | +3.3 pts | 1px hairline bottom | none | 0 | yes, edge-to-edge |
| Project bar (`.ed-topbar`) | `#FDFBF6` (card) | +3.3 pts | 1px hairline bottom | none | 0 | yes |
| Navigator dock (`.ed-dock--left`) | `#F6F3EC` (page) | **0 pts — identical to root** | 1px hairline (inline-end only) | none | 0 | yes, touches viewport edge |
| Canvas (`.ed-manuscript`) | `#FDFBF6` (card) | +3.3 pts | none | none | 0 | inset only by the 70ch reading column |
| Properties dock (`.ed-dock--right`) | `#F6F3EC` (page) | **0 pts — identical to root** | 1px hairline (inline-start only) | none | 0 | yes, touches viewport edge |
| Properties card (`.ed-insp-card`) | `#F6F3EC` (page) | **0 pts — identical to its own dock** | 1px hairline, all sides | none | 10px | n/a (nested) |
| Bottom shelf (`.ed-shelf`) | `#F6F3EC` (page) | **0 pts** | 1px hairline top | none | 0 | yes |
| Library home (`.new-tile`, `.doc-row`) | `#FDFBF6` (card) | +3.3 pts | 1px hairline, all sides | none | 10px | n/a (960px centred column) |

Evidence: live `getComputedStyle` reads, e.g.
`.ed-dock--right { background-color: rgb(246, 243, 236) }` and
`.ed-insp-card { background-color: rgb(246, 243, 236); border-radius: 10px; border: 1px
solid rgba(28,27,26,.12) }` — **the identical RGB value**, confirmed by direct
side-by-side query. Source: `apps/studio/src/pages/editor/properties.css:105-111` sets
`.ed-insp-card` to `background-color: var(--w-surface-page)` — the same token as the
dock it sits inside (`editor.css:454-462`), not `--w-surface-card` the way Library's
`.new-tile`/`.doc-row` do (`library.css:284-286`, `341-343`). The same pattern repeats in
the Shelf's own Timeline-lane cards: `apps/studio/src/pages/editor/tension.css:62`,
`.ed-timeline-card { background: var(--w-surface-page); }`.

**This is a more precise version of the probe's "page and panel are ~3% apart" claim.**
The *dock* is 0 pts from the page (unchanged from the probe). But the probe measured the
dock; it did not measure the cards inside it. Those cards use the *page* token, not the
*card* token, so they are not "close" to their background — they are **identical** to
it. The only thing separating an Inspector card, or a Timeline-lane card, from the bare
dock behind it is a 12%-opacity hairline. Nothing lifts it.

### Shadow inventory (full count, current tree)

The probe found **exactly one** `box-shadow` rule using a shadow token in the whole app.
Re-grepping `var(--w-shadow` today finds **11 declarations across 9 distinct
elements** — genuine growth from Packaging/Deliverables/Hand-off (Phases 2–5). Every
single one is on an overlay/floating surface; **zero are on a docked panel or a card
inside one**:

| Element | File:line | What it is |
|---|---|---|
| `.cmdk-panel` | `app/styles.css:90` | Command palette (floating dialog) |
| `.ed-craft-switch .ed-tab.is-active` | `editor/craft.css:41` | Active sub-tab "lift" |
| `.doc-move__menu` | `library/library.css:620` | "Move to ▸" dropdown |
| `.toast` / `.toast.is-error` | `library/library.css:675,687` | Library toast |
| menu dropdown | `editor/menubar.css:61` | Menu-bar flyout |
| `.ed-section-tools` | `editor/editor.css:938` | Per-section hover-tool popup |
| `.ed-toast` / `.is-error` | `editor/editor.css:1396,1405` | Editor toast |
| `.ed-lanes-menu` | `editor/editor.css:1593` | Lanes dropdown |
| `.pc-comment-bar-btn` | `canvas/canvas.css:253` | Selection comment-bar button |

This is a clean, *consistent* pattern — overlays get elevation, chrome does not — which
is actually good discipline in one sense (no shadows sprayed indiscriminately), but it
means the studio has never once used a shadow to make a **persistent** panel (Navigator,
Properties, Shelf) read as an object. That is precisely the gap the probe's test closed
for one afternoon and precisely what §B below specifies.

### Region-by-region verdict

- **Menu bar / project bar** — read as *toolbar*, not webpage: consistent card-tone
  lift, hairline, correct height (41px / 56px, both matching `--w-topbar-height`
  where declared). This is the closest thing in the app to "chrome" today.
- **Left Navigator, right Properties, bottom Shelf** — read as **webpage regions**, not
  panels: literally the same background color as the page behind them, distinguished
  only by a hairline. This is the probe's finding, unchanged, and it is the single
  biggest lever in this audit.
- **Canvas** — correctly reads as paper (card tone, no border, no shadow, 70ch column).
  This is right and must not change (§B).
- **Library home** — reads as a content page/dashboard (centred 960px column, cards
  with a small but real lightness lift and 10px radius, no shadow). Acceptable for a
  "home" screen in most studio-adjacent tools (Notion, Linear, Figma's file browser all
  do this), but it is the one region the playbook's V7 tell ("pure background with no
  texture or hierarchy") and V20 ("no shadow anywhere") arguably apply to most directly
  — see §D.

**Classification: SAFE.** Every number above is a `background-color`, `border`,
`border-radius` or `box-shadow` value. Fixing the flatness is a token/selector change in
5 CSS files; it touches no component logic, no data model, no ADR-governed behaviour.

---

## B. The depth recipe, done right

The probe already ran the correct experiment and it is worth restating precisely, with
today's tokens, because an "earlier attempt implemented depth WRONG and looked
terrible" and the failure mode has to be named as precisely as the fix.

### What must NOT happen (the wrong version, named so it cannot recur)

1. **Do not put elevation on the canvas.** `.ed-manuscript`, `.ed-column`, `.pc-editor`
   keep zero shadow, zero radius change, zero border. The manuscript is paper; paper
   does not float. If a future pass adds so much as a 1px shadow under the reading
   column, that is the specific mistake to catch in review.
2. **Do not spray one shadow value on everything.** A shadow means "this is a distinct
   physical layer above what's behind it." If every card, every row, every button gets
   the same `box-shadow: var(--w-shadow-popover)`, nothing is elevated *relative to*
   anything else and it reads as texture, not depth — this is playbook tell **V20**
   ("Drop shadows on everything… depth without meaning") verbatim. Depth is a
   **hierarchy**: exactly one thing rises off exactly one other thing.
3. **Do not use a single-layer shadow for a panel.** The probe is explicit: "One layer
   alone reads as a sticker; two read as an object with height." A panel needs a tight
   contact shadow (close, low blur, low opacity — "this touches the surface below at
   this edge") **plus** a wide ambient shadow (far, high blur, lower opacity — "this
   generally sits above its surroundings"). One `box-shadow` value cannot do both; it
   needs a comma-separated pair.
4. **Do not raise a panel without dropping the ground under it first.** `--w-surface-page`
   is currently the *lightest-but-one* token in the system (94.5% L, only 3.8 pts above
   sunken). There is almost no lightness left to lift a panel *above* page without also
   darkening what's behind the panel. Skipping the ground-drop step is why a naive
   "just add shadow" pass tends to look muddy rather than raised.
5. **Do not use more than one radius family for the same job.** The system already has
   exactly two card radii in use (`--w-radius-control` 6px, `--w-radius-card` 10px,
   confirmed by grep: 60 and 15 uses respectively, one stray `2px` literal — see §D).
   Any new depth work must pick from those two, not invent a third.

### The correct recipe (concrete values, current tokens)

Apply this to the **three persistent docks** (`.ed-dock--left`, `.ed-dock--right`,
`.ed-shelf`) and to **cards nested inside them** (`.ed-insp-card`, `.ed-timeline-card`,
Findings rows). Do **not** apply it to `.ed-manuscript`, `.ed-topbar`, or
`.ed-menubar` — those stay exactly as they are (card-tone, hairline, flat), because they
are not the thing being raised; they are the reference plane the docks rise above, in
the same way a real desk is flat while the folders on it have edges.

1. **Ground.** Drop `.ed-root`'s background one step, from `--w-surface-page`
   (`#F6F3EC`) to a new token at roughly the *sunken* value or slightly below it — e.g.
   `#E7E1D5` (the exact value the probe's throwaway test used, ~4–5 pts darker than
   sunken). This is a **new named token** (e.g. `--w-surface-ground`), not a redefinition
   of `--w-surface-page` — the manuscript and the header bars keep using
   `--w-surface-page`/`--w-surface-card` unchanged; only `.ed-root`'s own background
   moves to the new ground token.
2. **Panel surface.** The three docks move from `--w-surface-page` to
   `--w-surface-card` (`#FDFBF6`) — the same token the canvas already uses, so the dock
   and the page it holds read as one material, and it now sits ~7 pts above the new
   ground instead of 0 pts above the old one.
3. **Two-layer shadow.** Add a **new token**, e.g. `--w-shadow-panel`, distinct from the
   existing `--w-shadow-popover` (`0 2px 8px rgb(28 27 26 / .10)`, tuned for a small
   floating menu) and `--w-shadow-overlay` (tuned for a modal-scale surface). A panel
   sitting in a document layout wants something between the two — contact tight, ambient
   wide:
   ```css
   --w-shadow-panel:
     0 1px 2px rgb(28 27 26 / 0.14),   /* contact: tight, low blur, sits ON the ground */
     0 8px 24px rgb(28 27 26 / 0.10);  /* ambient: wide, soft, says "raised above" */
   ```
   (Numbers are a starting point in the probe's own spirit — "it took five
   declarations" — not a pixel-perfect spec; tune against the ground color chosen in
   step 1, not in isolation.)
4. **Inset margin.** The probe used an 8px gap between the dock and the viewport edge —
   use the existing `--w-space-2` (8px) token for this, so the ground shows *through*
   the gap rather than the dock touching the window frame. This directly answers
   playbook tell — full-bleed chrome touching the viewport edge is the "still reads as a
   webpage" signal named in the probe's §3.5 and has a direct analogue in the vibecoded-
   tells list's insistence that *considered* spacing (not edge-to-edge defaults) is what
   separates a designed surface from a template one.
5. **Top light edge.** A 1px line at `rgb(255 255 255 / 0.5)` (or a token
   `--w-edge-top-light` at that value) on the **inset** top border of the dock header
   only (`.ed-dock-head`, `.ed-shelf-head`) — not repeated on every card, which would be
   rule 2's mistake again. One light source, stated once per panel.
6. **Sunken cards.** `.ed-insp-card` and `.ed-timeline-card` invert from "outlined card
   on page" to "recessed well" — swap `border: 1px solid var(--w-line-hairline)` for
   `background-color: var(--w-surface-sunken)` (already the system's one recessed
   token, used nowhere near these cards today) and **drop the border entirely**, the
   same "flat field, no resting edge" rule the studio already applies to every text
   input (`editor.css:1255-1263`, `.ed-input`). This is not a new idiom — it is applying
   an idiom the codebase already has in one family (fields) to a second family (cards)
   that currently does not use it.

### What this does NOT touch

No ADR is implicated. ADR 0013's containers, ADR 0003's continuous page, and ADR 0004's
honest-labels rule are all about behaviour and truthfulness; this recipe changes zero
data, zero interaction, zero copy. The canvas — where "the writing surface stays
trustworthy" actually lives — is explicitly excluded from every step above.

**Classification: SAFE**, with one caveat: steps 1–3 introduce **new tokens**
(`--w-surface-ground`, `--w-shadow-panel`, `--w-edge-top-light`) rather than reusing
existing ones, because no existing token is tuned for this job (reusing
`--w-shadow-popover` on a panel would under-shoot — it was sized for a small menu, not a
320px-tall dock, which is exactly the "one shadow value sprayed everywhere" mistake in
rule 2). Adding tokens to `packages/ui/src/tokens/warraq.css` or `base.css` is still a
token-file change, not a behaviour change, and follows the exact precedent of the
`--w-line-control`/`--w-accent` additions already in `base.css:44-56`.

---

## C. The bottom shelf

**Owner's verdict tested: "part redundant, part underpowered, doesn't feel like a
studio panel."** Confirmed, with specifics for each third of that sentence.

### Inventory (live, `View ▸ Show shelf`, ⌘J — confirmed bound, see note below)

Two tabs, per `Shelf.tsx:26-31` and ADR 0013's explicit 2-tab budget:

**Findings tab** (`FindingsPanel.tsx`) — one flat, filterable, click-to-jump list
combining: writing checks (filler words, echoes, run-on sentences — deterministic, not
AI), open promises awaiting payoff, comments, and material source-links. This is a
faithful implementation of the VS Code "Problems panel" pattern the code comments cite,
and it is the one tab that is neither redundant nor underpowered — nothing else in the
app aggregates a flat jump-list like this.

**Rhythm tab** (`RhythmTab.tsx` + `TimelineLanes.tsx`, `tension.css`) — two stacked
rows:
- *Sentence-rhythm strip*: one bar per sentence, height ∝ word count, grouped by
  section, left to right. Genuinely a waveform-reading pattern (Premiere audio meter /
  DevTools timeline). Not redundant — this exact reading exists nowhere else.
- *Timeline lanes*: up to six horizontally-scrolling "lanes" (declared per-format in
  `packages/packs/src/formats.ts:48`, the video-script format ships all six):
  **Sections, Threads, Promises, Curves, Held beats, Reels.** Each lane is a row of
  fixed-width (13rem) cards, independently `overflow-x: auto` (`tension.css:45-51`).

### "Redundant" — specifically, which parts

- **Sections lane** duplicates the Navigator tree (already lists every section) *and*
  the Skim lens (already shows title + opening line + count for every section) — a
  third rendering of the identical data (`TimelineLanes.tsx:92-105`, `openingLine()` at
  line 33 is functionally the same derivation Skim uses). This is the clearest
  redundancy in the shelf.
- **Reels lane** duplicates the dedicated Reels lens (`View ▸ Reels`, a full centre-pane
  view) and the Inspector's own "Mark for reel" control. Three places to see "what's
  marked for reels."
- Threads, Promises, Held-beats lanes are **not** redundant in the same way — the
  Inspector only ever shows the *current section's* threads/promises/held-beats; these
  lanes are the only document-wide view of each. That is a legitimate, ADR-sanctioned
  job (ADR 0013 names exactly this: "Rhythm… grows into Timeline lanes: threads,
  promises, reels, held beats, curves — Premiere/Logic grammar").

### "Underpowered" — specifically, why it doesn't feel like a timeline

A real timeline (Premiere, Logic, FCP) has **one shared time axis**: every lane's
horizontal position and width encode the same clock, so lanes stay vertically aligned as
you scrub. Measured here:

- Card width is **fixed** (`flex: 0 0 min(13rem, 58vw)`, `tension.css:53`) regardless of
  a section's length or a Held Beat's duration — *except* Held Beat cards, which do
  compute a duration-proportional width (`--held-width` in `TimelineLanes.tsx:216`, the
  one lane that actually behaves like a timeline segment). Every other lane is a plain
  horizontally-scrolling card carousel, not a positional timeline.
- Each lane's `.ed-timeline-track` has its **own independent** `overflow-x: auto`
  (`tension.css:45-51`) — scrolling the Sections lane does not move the Threads lane.
  There is no shared ruler, playhead, or synced scroll position across lanes, which is
  the single most identifying feature of a Premiere/Logic timeline and the thing that
  would make six stacked lanes read as *one instrument* instead of six small
  independent lists that happen to be stacked.
- Tension/Curves is the one lane with a real positional chart (`.ed-tension-track`,
  height-encoded blocks, `tension.css:156-166`) — it is the closest thing to "timeline
  grammar" in the shelf today, but it is a single-purpose analytics strip, not
  something the whole shelf shares.
- Every card in every lane — like the Inspector cards in §A — sits on
  `background: var(--w-surface-page)` (`tension.css:62`), identical to the shelf's own
  background, so on top of not reading as *positional*, the cards also don't read as
  *objects*: same flatness bug as §A, same fix.

### "Doesn't feel like a studio panel" — chrome-level

- Show/hide affordance: **View menu only** (`Mod+J`, confirmed present and correctly
  bound — `commands.ts:571-580`, and confirmed rendered in the live DOM: the menu row's
  `.ed-menu-shortcut` span does contain "⌘J", verified via direct DOM query after an
  initial screenshot read seemed to show it missing at low resolution — not a bug).
  There is **no status-bar toggle** and **no visible handle** when the shelf is
  collapsed — collapse it and the app looks identical to "shelf never existed," with no
  affordance hinting it can come back short of the menu. VS Code's status bar carries a
  permanent panel-toggle icon at all times; Premiere/FCP timelines are never fully
  hidden (they're the primary workspace, not an optional drawer). This is a real, if
  minor, discoverability gap against every comparator named in the task.
- Drag-to-resize **works** (`onPointerDown` on `.ed-resizer--block-start`, confirmed
  live — the shelf grew from 200px to 420px on a precise drag; an imprecise drag on the
  7px hit-target silently no-ops, which is tight but functional, matching VS Code's own
  thin resize handles).
- No ruler, no zoom control, no playhead — all present in every comparator the task
  names (Premiere, FCP, Logic) and absent here. Given ADR 0013 scopes the shelf as "a
  thin Timeline foundation" deliberately (`TimelineLanes.tsx:74-77`: "adds no writer
  state, controls, filters, or ordering"), this is arguably in-scope restraint, not an
  oversight — but it is also exactly why the panel reads as a set of lists rather than
  an instrument.

### Verdict

The owner's three-part read is accurate and each part has a distinct fix:
- *Redundant* → drop or fold the Sections and Reels lanes (they exist elsewhere) —
  **STRUCTURAL** (removes a declared lane; needs the format-config change in
  `packages/packs/src/formats.ts` and is a product decision, not styling).
- *Underpowered* → give the lanes a shared, duration-proportional width and (optionally)
  synced scroll — **STRUCTURAL** for synced scroll (new interaction logic); the
  duration-proportional width is **SAFE-leaning** (it is a presentational computation
  using data the component already has, following the exact precedent Held Beats
  already set at `TimelineLanes.tsx:216`), but it is a `.tsx` change, not pure CSS.
- *Doesn't feel like a studio panel* → the §B depth recipe (raise the shelf, sink its
  cards) plus a status-bar collapse indicator — **SAFE** (tokens + one small status-bar
  addition using the existing `.ed-statusbar-item` pattern).

None of this is "add it" — Findings and the sentence-rhythm strip are good and should
not change. The fix is narrower than the owner's verdict might suggest: two lanes
removed, six lanes visually unified, zero new tabs (ADR 0013's ≤2 budget is not at risk).

---

## D. Slop / consistency sweep

### Typography — the `w-*` role system

**Holding, verified two ways.** `pnpm --filter @katib/studio lint` (which runs
`katib/panel-type-role`, `katib/no-control-font-size`, `katib/no-raw-color-literal`,
`katib/no-border-on-fields` — `stylelint.config.mjs:14-38`) passes clean, zero
violations, on the current tree. Live sampling across Inspector, Findings, Rhythm,
Timeline lanes, Packaging, Deliverables, Materials, Brief, History/Versions, and the
Craft tab found consistent caption/meta/row-title sizing throughout — no stray 12/13/14px
drift of the kind NOW.md's migration note describes as the pre-migration state. One
gap the rule can't catch mechanically: **semantic** misuse (right role, wrong class) —
sampling found none, but the lint only enforces that *a* role class owns the type, not
that the *correct* role was chosen.

### Color discipline

**Zero violations found.** `grep -rnE "#[0-9a-fA-F]{3,6}|rgba?\(" apps/studio/src/pages
--include="*.css"` outside `var(--w-...)` wrappers returns nothing, in either `pages/`
or `app/`/`features/`. Every color in every scoped stylesheet is a token reference. This
is a clean pass against the playbook's V1/V2/V6 "unconsidered palette" tells — there is
no drift to find because the tokens are mechanically the only path to a color
(`katib/no-raw-color-literal`).

### Control shapes — `.ed-control` / `.ed-chip` / `.ed-input` / `.ed-menuitem`

**Adoption is thorough.** Spot-checked Versions/History (`VersionsTab.tsx:161,193,230`
all carry `.ed-control`), Timeline cards, Packaging inputs (`.ed-input ed-input--well
pk-input`), and the menu bar/lens picker/"Move to" list (all `.ed-menuitem` per the
comment at `editor.css:1283-1291`). Icon `<svg>` elements are consistent
(`viewBox="0 0 24 24"` in all 22 grepped instances; `strokeWidth="1.8"` in 20 of 22, two
outliers at `"2"` — a 1-line-per-file fix, not a visible defect). One maintainability
note: icons are defined as one-off functions inside 8 separate `.tsx` files rather than
a shared icon module — invisible today (output is consistent) but a drift risk later.
**SAFE**, low priority.

### Focus states

**Strongly consistent.** 54 of 58 `:focus-visible` rules across `pages/**/*.css` use the
identical `outline: 2px solid var(--w-focus-ring); outline-offset: 2px;`. The 4
exceptions are correct adaptations, not drift: 2 use `--w-ink-on-accent` on the
dark-background toast (contrast requirement), 2 use `outline: none` where the ring is
drawn on a wrapping element instead (the find-bar's flat input pattern).

### Hover states

Consistent single idiom throughout: `background-color: var(--w-surface-sunken)` on
hover for rows/buttons/menu items; accent-tint (`var(--w-accent-nile-tint)`) for
pressed/active/current state. No competing hover language found.

### Scrollbars

Native browser scrollbars everywhere except one deliberate exception: the Properties
dock's horizontal tab strip uses `scrollbar-width: thin` plus a `::-webkit-scrollbar`
override (`properties.css:26-35`), explained in its own comment as keeping a *chrome*
scrollbar from reading as a *page* scrollbar. Leaving every other scroller native is the
right call, not an oversight — a custom-styled scrollbar on every pane is itself a
common "trying too hard" tell; the one exception is narrow and justified in its own
comment.

### Empty states

Sampled across a genuinely empty project (new Blank project via File ▸ New) and a
populated one: consistent `.w-empty`/`.w-note` phrasing pattern throughout — "Write a
few sentences to see the rhythm strip.", "No sections yet.", "Nothing marked yet. Mark a
section as a setup, then mark the section that pays it off.", "No Held Beats added yet."
All calm, all instructional-but-short, all in the same faint ink. No broken/blank empty
states found. See §E for a copy-quality read on the same strings.

### Dialogs / menus

**No modal dialogs exist in the app** (`grep -rln 'role="dialog"'` finds only the
Command Palette; no `window.confirm` usage anywhere) — consistent with ADR 0003's
non-modal rule and, incidentally, a clean pass against the playbook's general "avoid
interrupting the user with native-feeling popups" spirit. Menu-bar dropdowns already
carry `--w-shadow-popover`, a hairline border and 6px radius (confirmed live:
`box-shadow: rgba(28,27,26,.1) 0 2px 8px, border-radius: 6px, border: 1px solid
rgba(28,27,26,.12)` on the live `[role="menu"]` node) — these already read as native-
feeling flyouts, not web `<select>` dropdowns. This is the one place in the whole app
where the §B depth recipe is *already* correctly applied — worth pointing an
implementer at as the reference example for "what done-right looks like here."

### Packaging preview frames (owner likes these — audited for craft)

Live-tested all four preview modes (Search / Suggested / Mobile / Thumbnail-only) on
`Packaging`. Measured:

- `.pk-thumb--wide` — real `aspect-ratio: 16 / 9`, `border-radius: 6px`
  (`--w-radius-control`), fill is `--w-surface-sunken` (a genuine "empty media" well, not
  a fake photo — correctly honest per ADR 0004: it says "a drawing, not the real thing").
- `.pk-thumb__badge` — the duration chip is `background: var(--w-ink-primary)` /
  `color: var(--w-ink-on-accent)`, `border-radius: 6px`, **`--w-font-mono`, 12px** — a
  correct, deliberate echo of YouTube's own duration-badge typography (monospace
  digits), not a generic pill.
- Channel row uses grey placeholder bars explicitly labelled in copy ("The grey bars
  stand in for the channel name and the view count, which the studio does not have") —
  an honest placeholder, not a fake filled-in metric, which is exactly the playbook's
  reality-filter rule ("no invented specifics") applied to a *design* element, not just
  copy.
- All four modes correctly render the Arabic chosen title with proper bidi and
  right-aligned text.

This is genuinely well-executed and the owner's positive read is earned — it is the
single most "designed, not generated" surface in the app, specifically because it
borrows real conventions (16:9, mono duration badge, honest grey-bar placeholders)
instead of inventing its own. **What's missing, matching the task's steer toward "more
frames":** per NOW.md's own note, Home-feed and neighbour-tile surfaces are named as
deferred, not missing-by-oversight — no new finding there beyond confirming that
deferral is still accurate as of this tree. A gap this audit *did* find: none of the four
modes shows the **description** field's preview (YouTube search/suggested results also
show 1–2 lines of description under the title) even though a description field exists
elsewhere in Packaging — worth a note for whoever picks this back up, not a defect in
what exists today.

### Radius audit (full count)

```
60×  var(--w-radius-control)   (6px)
15×  var(--w-radius-card)      (10px)
12×  var(--w-radius-full)      (pill)
 1×  2px literal
```
Three-value radius system used consistently by role (control / card / pill); one stray
literal is worth a token pass but is invisible at 2px. **SAFE**, trivial.

---

## E. UX-copy tells

Twenty in-app sentences, sampled across nine different surfaces (not the same panel
twice), run against the playbook's AI-writing field guide (em dashes as a habit,
negative parallelism, rule-of-three reflex, puffery vocabulary, vague attribution,
compulsive summaries) and its reality filter (unsourced certainty words: guarantee,
eliminates, prevents, will never).

| # | Surface | String |
|---|---|---|
| 1 | Brief | "One sentence, and only one. The trade calls it the single-minded proposition — the single thing this video promises. It is not the title and not a tagline." |
| 2 | Brief | "How you are coming at it. Journalism's word for the way in — the perspective this telling takes, not the subject itself." |
| 3 | Materials | "Used means linked to a section in this script, by a section link or an exact passage link. Unused is not a fault — research that changed your mind still did its work." |
| 4 | Materials empty state | "Not linked to a section yet" |
| 5 | Packaging | "You write it. One line of plain text. YouTube help: video titles have a limit of 100 characters." |
| 6 | Packaging | "Around 60 characters usually show before a title is cut off. An estimate from creator tooling, not a YouTube number — YouTube only says viewers may see part of your title. How much shows depends on the screen." |
| 7 | Packaging preview | "A drawing, not the real thing. Real YouTube surfaces change with the screen, the account and whatever is being tested that week. Nothing here becomes a file." |
| 8 | Packaging preview | "The grey bars stand in for the channel name and the view count, which the studio does not have. The badge over the image is your speaking clock." |
| 9 | Deliverables | "What the edit needs, derived from the script you already wrote. Each one below is words, data, or a spec — the studio never makes the picture itself." |
| 10 | Deliverables (Quote cards) | "A quoted line, who said it, and where it came from. The words only — the studio never makes the card itself." |
| 11 | Rhythm empty state | "Write a few sentences to see the rhythm strip." |
| 12 | Curves (Rhythm) | "How close each part reads to your opening — a rough proxy, not a judgment." |
| 13 | Curves (Rhythm) | "Counted as shared wording between each part's first 100 words and the opening's (the title plus the first section). It measures words, not quality." |
| 14 | Promises (Inspector) empty | "Nothing marked yet. Mark a section as a setup, then mark the section that pays it off." |
| 15 | Held Beats (Inspector) | "Measured silence associated with this Section. It does not claim an inline position." |
| 16 | Target (Inspector) | "No target set. Enter the runtime you are aiming at and this says how many words that is — a guide, never a limit." |
| 17 | Crash-restore banner | "Unsaved changes from a previous session were found (backed up 8/17/2026, 8:19:37 AM)." |
| 18 | Craft tab | "A template is something to lay over what you have written. Pick one when you want it; nothing here changes a word of your page." |
| 19 | Craft method card | "After Snyder. The beat names here are plain descriptions written for this tool, not a published set." |
| 20 | Findings finding | "The filler word 'that' appears in 'Payoff beat'." |

### Read against the field guide

**This is not AI-slop copy, and it is worth saying plainly why**, since the playbook is
built to catch exactly the opposite pattern:

- **Zero puffery vocabulary.** None of "delve/tapestry/seamless/elevate/unlock/empower/
  robust/cutting-edge/leverage/holistic/game-changer" appear anywhere in the 20-sample or
  in the wider capture this audit collected (~80 sentences across every surface visited).
- **Zero vague attribution.** No "experts agree," "studies show," "many creators find."
  Every claim about YouTube behaviour is either hedged honestly (#6: "An estimate from
  creator tooling, not a YouTube number") or sourced by name (#19: "After Snyder").
- **Zero reality-filter violations.** No "guarantee/eliminates/prevents/will never"
  anywhere sampled. #12/#13 go out of their way to *undersell* a metric the studio
  computed ("a rough proxy, not a judgment... It measures words, not quality") — this is
  the reality filter's spirit applied *harder* than the playbook asks, consistent with
  ADR 0004's "no fake scores" rule.
- **Em dashes: present, but not habitual filler.** #1, #2, #3, #6, #16 all use one
  em dash each, always to attach a genuine clarifying clause ("the single thing this
  video promises" / "not a YouTube number"), never as a substitute for a full stop the
  way the playbook's C1 tell describes (two-or-three-per-paragraph, comma-shaped). This
  reads as a considered house style, not a tic — but it is worth naming as the one place
  a first-time reader of the playbook's checklist might flag a false positive: **the
  dash count is stylistic, not a tell**, and should not be "fixed" by a pass that doesn't
  read for intent.
- **No rule-of-three reflex, no compulsive summaries, no formatting overkill** (no bold
  spam, no bullet-walled prose, no "In conclusion").

### The actual copy character, and the one real risk

The studio's voice is a **second, longer sentence explaining the mechanism** after a
short first sentence — visible in nearly every sample above (#3, #6, #7, #8, #9, #13,
#16). This is a deliberate, consistent register (it matches the "honest labelled value,
never a verdict" rule, ADR 0004 — the explanation IS the honesty). The risk is not
AI-slop; it's **density**. Several of these (#6, #13, #16) are two-clause, 30+ word
sentences doing real explanatory work in a caption-sized UI slot. That is a genuine
UX-writing question (is a hover/tooltip a better home for the second clause than an
always-visible note under a field?) but it is the opposite failure mode from what the
playbook screens for — it is *earnest and over-explaining*, not generated and empty.
**No rewrite is indicated by the playbook's tells; if anything is worth revisiting, it's
information architecture (where the second clause lives), which is a UX-copy design
question for `design:ux-copy`, not a 56watt slop fix.**

**Classification: N/A (no code change indicated).** The interaction-qa report already
counted 60+ instructional labels structurally; this pass judged their *writing quality*
specifically and found it clean against every AI-writing tell in the playbook.

---

## Summary for the owner

**Section verdicts, one line each:**

- **A — Webpage-vs-studio read:** confirmed unchanged where the probe measured it, and
  *worse than reported* in one specific place — Inspector and Timeline-lane cards use
  the page token, not the card token, so they have zero lightness lift from their own
  dock, not just "not much."
- **B — Depth recipe:** the probe's five-declaration recipe is correct; this audit adds
  exact values (new `--w-surface-ground`, `--w-shadow-panel`, `--w-edge-top-light`
  tokens) and a hard boundary list (canvas, topbar, menubar never get it) precise enough
  to implement without re-deriving anything.
- **C — Bottom shelf:** owner's "part redundant, part underpowered, doesn't feel like a
  studio panel" verdict confirmed exactly — Sections/Reels lanes are the redundant part
  (duplicate the Navigator/Skim/Reels-lens), the missing shared time-axis/synced-scroll
  is the underpowered part, and the flat page-toned cards are the "doesn't feel like a
  panel" part, fixed by the same recipe as §B.
- **D — Slop/consistency sweep:** the type system, color discipline, control shapes,
  focus states, and dialogs are all measurably clean (lint passes, zero raw colors,
  54/58 consistent focus rules) — the studio is not sloppy, it is flat. Packaging's
  preview frames are genuinely well-crafted and the owner's positive read is earned.
- **E — UX-copy tells:** clean pass against every AI-writing tell in the playbook (zero
  puffery, zero vague attribution, zero reality-filter violations); the studio's voice
  is a deliberate two-clause explain-the-mechanism register, not generated filler — the
  only open question is information architecture (tooltip vs. always-visible note), not
  copy quality.

**Top 5 highest-impact SAFE changes** (cosmetic CSS/token only, no behaviour or data
touched, no ADR needed):

1. Swap `.ed-insp-card` and `.ed-timeline-card` from `var(--w-surface-page)` to
   `var(--w-surface-sunken)` + drop their border (§A/§C) — the single highest-impact,
   lowest-risk fix: two selectors, `properties.css:105-111` and `tension.css:52-65`.
2. Apply the §B depth recipe to the three docks (`.ed-dock--left`, `.ed-dock--right`,
   `.ed-shelf`): new ground token, `--w-surface-card` fill, two-layer `--w-shadow-panel`,
   8px inset margin, 1px top light edge on dock/shelf headers only.
3. Add a status-bar shelf-toggle affordance so a collapsed Shelf has a visible way back
   in besides the View menu (§C) — one small addition to `.ed-statusbar`, following the
   pattern already established by `.ed-statusbar-item`.
4. Fix the 2 stray `strokeWidth="2"` icons to `"1.8"` and the 1 stray `2px` radius
   literal to a token (§D) — trivial, currently invisible, cheap insurance against drift.
5. Give the Timeline lanes duration/word-count-proportional card widths, following the
   exact precedent Held Beats already set (`TimelineLanes.tsx:216`) — presentational,
   uses data already in hand, no new state (§C; borderline SAFE/STRUCTURAL, flagged as
   such below).

**STRUCTURAL items** (need a product decision, layout/behaviour change, or an ADR —
listed, not recommended for silent action per CLAUDE.md's "follow the written plan"
rule):

- Removing or folding the Sections and Reels lanes out of the Shelf's Timeline
  (redundant with the Navigator, Skim lens, and Reels lens) — a `formats.ts` config
  change and a product call, not styling.
- Synced/shared horizontal scroll position across the six Timeline lanes — new
  interaction logic (a scroll-sync effect), not present today.
- A description-field preview mode in Packaging's preview frame (§D) — a new frame, not
  a fix to an existing one; noted as a gap, not proposed as scheduled work.

None of the above touches the canvas, the manuscript's typography, ADR 0003's non-modal
rule, or any data model. Every SAFE item is a token or selector change confined to CSS
files (plus one small `.tsx` presentational computation, called out explicitly where it
applies); every STRUCTURAL item is named as a decision for the owner, not undertaken.
