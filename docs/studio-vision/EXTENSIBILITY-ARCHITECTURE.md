# EXTENSIBILITY ARCHITECTURE — a core you can ship, packs you add over time

*How the studio becomes "extensible by nature" without becoming a platform. A small, coherent CORE is usable and testable on its own; FORMATS, DELIVERABLES, CRAFT METHODS, PREVIEWS, EXPORTS, and CLIENT context are added as independent **declarative packs**. The app works and can be put in front of creators while other packs are still WIP.*

**Grounds:** generalizes `EXECUTION-PLAN.md` (Format already a first-class data object; Write/Shape/Preview; Ship/Repurpose; the craft drawer). Architecture layers from `market-research/SYNTHESIS-the-reconciled-studio.md` §3. Feature range that must fit as core-vs-pack from `feature-audit/FEATURE-FUNCTIONALITY-AND-UI.md` + `union.json`. Evolves the code in `app/src/features/tableread/` and the design system in `app/src/tokens/warraq.css`. Front-end-first, mock data, zero backend, zero AI.

**The one mandate that governs every choice below:** recommend the *minimum* extensibility that lets the app be used while it is still being built — and resist over-engineering. Packs are first-party TypeScript in this repo, statically imported. There is no SDK, no sandbox, no marketplace, no dynamic loading. That is not a phase-1 shortcut to be "upgraded" later; it is the correct end state until a second author exists (§5).

---

## 0. The core idea in one paragraph

The studio is a **document shell + object model + mode framework** (the CORE) plus a **registry of declarative packs**. A *pack* is a data record — occasionally a data record with one small, in-repo React slot-filler built from the shared design system — that the core registers at startup. The load-bearing move: a **Format/Deliverable pack is a manifest of references** — it names which Method, Preview, Export, and Ideation packs apply to it; it does not carry bespoke code. Adding "Tagline" or "Newsletter" is adding a record that points at leaf capabilities that already exist. Adding a genuinely new *capability* (a new preview lens, a new export target) is adding one leaf pack and referencing it. The core never imports a specific pack by name — only a single manifest does — so the app compiles and runs with whatever N packs are ready while M others are half-built in the same tree.

---

## 1. The core / pack boundary

**The line (state it once):** a thing is **CORE** if *every* writer needs it regardless of what they are making; it is a **PACK** if it *varies by what the writer is making*. A prose column, a teleprompter, and a one-liner rack are three configurations a writer picks between → the surfaces are core, the choice is pack data. Bidi text editing, versioning, the mode switch, the command palette are needed by everyone → core.

| Concern | CORE (shared substrate — every writer needs it) | PACK (varies by what you're making) |
|---|---|---|
| **Shell & panels** | The one document window: toolbar, collapsible binder frame, center workspace, inspector dock, bottom shelf, overlays. Layout, resize, focus, keymap. (`TableReadApp.tsx`) | — (a pack fills *content* into panels, never lays them out) |
| **Object model** | `Piece · Section · Block · Version · Take · Cut · Promise · Material · Derivation · Annotation · Spark`. The durable shapes + op-log/anchor discipline. (`model/types.ts`) | Format-specific *labels/roles* on those objects (a Section's `role: 'hook'`), supplied as data |
| **Mode framework** | Write / Shape / Preview posture switch; "modes change tool availability, not the document" (Cold-Read Law); the keymap spine. | Which instruments a mode *shows* for this Format (data: `timelineLanes`, `methods`) |
| **Editor engine** | The bidi/text engine: per-block `dir` + `isolate`, `<bdi>` runs, logical-order storage, grapheme-aware selection, logical CSS. Plus the **fixed palette of editor-surface primitives** (prose / teleprompter / post-composer / grid / one-liner-rack / fountain). | *Which* surface primitive to mount + its config (`editorSurface: 'oneliners'`) |
| **Length / runtime engine** | The tempo math and paragraph model. (`model/runtime.ts`) | The *unit* and *tempo* (`lengthUnit: 'run-min'`, `tempoWpm: 150`, `hardCap`) — data on the Format |
| **Craft-Drawer host** | The ⌘J overlay frame, its Method/Ideate/Memory tabs, the pull-only/never-auto-open discipline. | The *contents*: Method lenses, Ideation techniques, Memory cards — all packs/entries |
| **Ship / Repurpose engine** | The `Derivation` mechanic: structure-map proposal → inspect → accept → derived Piece, provenance chip, staleness. The Ship sheet frame. | The *export targets* and *repurpose targets* (data: `exports`, `repurposeTargets`) |
| **Material shelf** | Capture, list/board, triage, linked-source affordance. | — |
| **Command palette** | Search + command dispatch; the registration surface. | Commands a pack contributes (a pass, a lens) via its manifest |
| **The registry** | `registry.ts` — register, validate, resolve, degrade. ~100 lines. | Every pack is a row in it |
| **Design system** | Warraq tokens (`warraq.css`), primitives, `<Bidi>`/`<Ltr>`, logical spacing. The one visual language. | — (packs *consume* tokens; they never define chrome) |
| **Fallback packs** | Always-present `preview.skim`, `editorSurface.prose`, `export.plaintext` so any Piece is writable/previewable/exportable with **zero** domain packs loaded. | — |

Everything in the right column is *content the core arranges*. Everything in the left column is *the machine that arranges it*. The feature-audit's Corpus/Reference apparatus (Claims, Entity Canon, lineage) is **not** in this table because it is a later **pack family** (§6, EXECUTION-PLAN Phase 3) that plugs into the same shell — proving the boundary holds for the owner's own dogfood niche.

---

## 2. The declarative pack types

Six pack kinds. Five are **leaf capabilities** (a single thing a writer can invoke). One — Format/Deliverable — is a **compound manifest** that composes the leaves by reference. This is what keeps the model minimal: you don't rebuild capabilities per format; you point at them.

### 2.1 The shared envelope

```ts
type PackKind = 'format' | 'method' | 'preview' | 'export' | 'clientSchema' | 'ideation'
type PackStatus = 'ready' | 'wip' | 'stub'   // default 'ready'

/** Every pack carries this. Namespaced id is the contract other packs reference. */
interface PackMeta {
  id: string            // stable & namespaced: 'format.tagline', 'preview.feed-scroll'
  kind: PackKind
  label: string         // English (D-028)
  status?: PackStatus   // 'wip' → registered but hidden from user pickers (dev-flag only)
  requires?: string[]   // pack ids this one references; any missing/wip → self-disables (§3)
  source?: string       // attribution line for IP-safe craft (generic names only)
}
```

Length units and editor surfaces are the two closed enums the core owns; packs choose from them, never extend them at runtime:

```ts
type LengthUnit    = 'run-min' | 'sec' | 'read-min' | 'words' | 'chars' | 'posts' | 'lines'
type EditorSurface = 'prose' | 'teleprompter' | 'post-composer' | 'grid' | 'oneliners' | 'fountain'
type PreviewLens   = string   // preview pack id
```

### 2.2 Format / Deliverable pack — the compound manifest

The spine object from EXECUTION-PLAN §3.1, expressed as a pack. "Format" (a medium: long-video) and "Deliverable" (a specific artifact: Tagline, Sales page) are the **same shape** — a Deliverable is just a Format with a tight `hardCap` and a narrower structure. No separate type.

```ts
interface FormatPack extends PackMeta {
  kind: 'format'
  family: string                    // 'long-video' | 'social' | 'microcopy' | ...  (grouping only)

  // Length & tempo (core runtime engine reads these)
  lengthUnit: LengthUnit
  tempoWpm?: number                 // overrides core default for the ticker
  hardCap?: { unit: LengthUnit; value: number }   // Tagline: 12 words; Short: 60 sec

  // Structure & surface (core mounts these; both are references/config, not code)
  editorSurface: EditorSurface
  structureTemplate: SectionSlot[]  // named empty slots with roles

  // Capabilities THIS format offers — references to leaf packs, not implementations
  methods: string[]                 // CraftMethod ids, format-filtered
  previews: string[]                // Preview ids; previews[0] is the default lens
  exports: string[]                 // Export ids
  ideation?: string[]               // Ideation technique ids
  repurposeTargets?: string[]       // format ids this can derive into (§ Ship engine)

  // Declarative constraints the core enforces (no per-format code)
  constraints?: Constraint[]        // e.g. { per: 'section', role: 'post', max: { unit:'chars', value:280 } }
  timelineLanes?: LaneId[]          // 'sections' | 'threads' | 'promises' | 'curves'
  clientReads?: string[]            // ClientContext field keys this format surfaces
}

interface SectionSlot { role: string; label: string; min?: number; max?: number; hint?: string }
interface Constraint  { per: 'piece' | 'section'; role?: string; max?: { unit: LengthUnit; value: number }; soft?: boolean }
```

### 2.3 The four leaf pack kinds

```ts
interface CraftMethodPack extends PackMeta {
  kind: 'method'
  methodKind: 'lens' | 'beat-sheet' | 'scaffold' | 'checklist' | 'card-deck' | 'combinator' | 'timed-flow'
  formatTags: string[]              // families/format-ids this applies to (['long-video','article'])
  // The declarative payload — one of these depending on methodKind:
  slots?: SectionSlot[]             // beat-sheet / scaffold: empty named slots over the draft
  steps?: string[]                  // checklist / ladder: ordered rungs
  questions?: string[]              // lens: prompts asked over the selection
  overlay?: 'promise' | 'rhythm' | 'distance' | 'beat-ruler'  // reuse a CORE overlay renderer
  // Escape hatch (rare, first-party, reviewed): a slot component built from design-system primitives
  drawerSlot?: SlotComponentId
}

interface PreviewPack extends PackMeta {
  kind: 'preview'
  render: 'feed-scroll' | 'teleprompter' | 'paginated' | 'thread-cards' | 'card-grid' | 'skim'
  tempo?: 'read' | 'speak' | 'none'
  voice?: boolean                   // offer TTS / stranger-voice / record-a-read pre-roll
  // render ids map 1:1 to CORE preview renderers; a novel render adds a core renderer, not pack code
}

interface ExportPack extends PackMeta {
  kind: 'export'
  target: string                    // 'srt' | 'thread-split' | 'manuscript' | 'email-html' | 'plaintext'
  fileHint: { ext: string; mime: string }
  transform: TransformId            // references a CORE pure fn (Piece) => string|Blob; mock in P1
  preflight?: string[]              // method/pass ids to offer before export
}

interface ClientSchemaPack extends PackMeta {
  kind: 'clientSchema'
  fields: { key: string; label: string; kind: 'text' | 'longtext' | 'enum' | 'list'; options?: string[] }[]
  // Voice / positioning / audience context. Packs READ it via Format.clientReads; it never writes the draft.
}

interface IdeationPack extends PackMeta {
  kind: 'ideation'
  engine: 'random-draw' | 'lens-over-selection' | 'combinator' | 'timed-flow'  // the ONE small engine's 3+1 primitives
  entries?: string[]                // oblique cards, SCAMPER verbs, random words — data
  seedFromMaterial?: boolean        // draw from the Piece's own shelf where possible
}
```

That is the whole surface area. Everything a pack can do is: pick a length unit, pick a surface, declare structure/constraints, and reference leaf capabilities. No pack ships a route, a store, a fetch, or free-form UI.

### 2.4 Worked examples

**(a) Format — `format.long-video`** (Piece A, "Weekend Deep Dive")

```ts
export const longVideo: FormatPack = {
  id: 'format.long-video', kind: 'format', label: 'Long video', family: 'long-video',
  lengthUnit: 'run-min', tempoWpm: 150,
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'hook', label: 'Hook', max: 1 },
    { role: 'context', label: 'Context' },
    { role: 'payoff', label: 'Payoff beat' },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  methods:  ['method.beat-sheet-15', 'method.story-circle', 'method.hook-strength'],
  previews: ['preview.teleprompter', 'preview.skim'],          // teleprompter is default
  exports:  ['export.autocue', 'export.captions-srt', 'export.plaintext'],
  ideation: ['ideation.object-writing', 'ideation.oblique'],
  repurposeTargets: ['format.short-video', 'format.newsletter'],
  timelineLanes: ['sections', 'threads', 'promises', 'curves'],
  clientReads: ['voice', 'audience'],
}
```

**(b) Deliverable — `format.tagline`** (the "many one-liners" surface; same shape, tight cap)

```ts
export const tagline: FormatPack = {
  id: 'format.tagline', kind: 'format', label: 'Tagline', family: 'microcopy',
  lengthUnit: 'words', hardCap: { unit: 'words', value: 12 },
  editorSurface: 'oneliners',                                   // CORE one-liner rack primitive
  structureTemplate: [{ role: 'candidate', label: 'Candidate line' }],   // one repeatable slot
  constraints: [{ per: 'section', role: 'candidate', max: { unit: 'words', value: 12 }, soft: true }],
  methods:  ['method.rule-of-three', 'method.sound-lens'],
  previews: ['preview.card-grid'],                              // see all lines at once
  exports:  ['export.plaintext', 'export.csv-lines'],
  ideation: ['ideation.combinator', 'ideation.scamper'],       // seeded from the brief/material
  repurposeTargets: [],
  timelineLanes: [],                                            // a rack has no timeline
  clientReads: ['voice', 'positioning'],
}
```

**(c) Method — `method.awareness-ladder`** (a lens/selector, IP-safe generic name)

```ts
export const awarenessLadder: CraftMethodPack = {
  id: 'method.awareness-ladder', kind: 'method', label: 'Awareness ladder',
  source: 'after Schwartz, Breakthrough Advertising (public framework, generic name)',
  methodKind: 'checklist', formatTags: ['sales-page', 'microcopy', 'article', 'newsletter'],
  steps: ['Unaware', 'Problem-aware', 'Solution-aware', 'Product-aware', 'Most aware'],
  questions: ['Which rung is this reader on?', 'Does the opening meet them there, or above them?'],
  // pure data: the drawer renders a rung selector + the two prompts over the current selection
}
```

**(d) Preview — `preview.feed-scroll`** (social feed simulation)

```ts
export const feedScroll: PreviewPack = {
  id: 'preview.feed-scroll', kind: 'preview', label: 'Feed scroll',
  render: 'feed-scroll', tempo: 'read', voice: false,
  // CORE has a 'feed-scroll' renderer; this pack names it + config. No component ships here.
}
```

*(Export example, for completeness — `export.captions-srt`: `{ target:'srt', fileHint:{ext:'.srt',mime:'text/plain'}, transform:'srtFromTakeTiming', preflight:['method.number-check'] }`.)*

---

## 3. "Usable while extending" — registry, isolation, testing, degradation

### 3.1 Packs are TS/JSON modules the core registers at startup

One directory, one manifest, static imports. No dynamic/remote loading (§5).

```
app/src/features/studio/            (the CORE — today's tableread/, renamed in §6)
  registry.ts                       // register · validate · resolve · degrade  (~100 lines)
  core/ …                           // shell, model, modes, editor primitives, ship engine
  packs/
    index.ts                        // THE MANIFEST: the one place that imports packs
    formats/   long-video.ts  tagline.ts  newsletter.ts  short-video.ts
    methods/   beat-sheet-15.ts  story-circle.ts  hook-strength.ts  awareness-ladder.ts
    previews/  teleprompter.ts  feed-scroll.ts  card-grid.ts  skim.ts   ← skim = fallback
    exports/   autocue.ts  captions-srt.ts  plaintext.ts               ← plaintext = fallback
    clients/   default-brand.ts
    ideation/  oblique.ts  scamper.ts  object-writing.ts
```

```ts
// packs/index.ts — the ONLY module that knows pack identities. Core imports the registry, not packs.
import { longVideo, tagline /* … */ } from './formats/…'
export const ALL_PACKS: PackMeta[] = [ /* fallbacks first */ skim, prose, plaintext, longVideo, tagline, /* … */ ]

// registry.ts
export function buildRegistry(packs: PackMeta[]): Registry {
  const byKind = groupBy(packs, p => p.kind)
  for (const p of packs) validateEnvelope(p)            // id namespaced, kind valid, requires resolvable
  return { getFormat, formatsInFamily, previewsFor, exportsFor, methodsFor, /* … */ }
}
```

The provider builds the registry once and exposes resolvers. `activeFormat` is `getFormat(piece.formatId)`; the ticker, binder labels, editor surface, preview lenses, and ship presets all read the resolved Format — exactly the EXECUTION-PLAN §1.1 reshaping, now sourced from the registry instead of a hardcoded record.

### 3.2 A pack is developed and tested in isolation

Because a pack is data (+ optionally one small slot component), you test it three ways, all front-end, all mock:

1. **Contract test.** Run `validateEnvelope(pack)` + a shape check (a Zod-ish schema per kind). Catches a bad `requires`, a non-namespaced id, an unknown `editorSurface`, a dangling reference. Pure, instant, no render.
2. **Isolated app boot.** Mount the core shell with an explicit pack set: `<Studio packs={[...FALLBACKS, taglinePack, ruleOfThree, cardGrid]} seed={taglineMock} />`. The whole app runs on just those packs and one seeded Piece — this *is* the "usable while extending" proof: a new Deliverable is exercised end-to-end (draft → shape → preview → ship) with nothing else loaded.
3. **Pack-owned mock.** Every pack ships a tiny `mock` Piece in the shape it declares. That mock is both its fixture and the Launcher's "new from Format" sample.

Isolation here means **module isolation, not runtime isolation** — a pack is a first-party import, fully trusted, type-checked at build. There is deliberately no iframe, no sandbox, no capability broker (§5): those defend against untrusted code, and there is none.

### 3.3 A missing / half-built pack degrades gracefully — never breaks the core

The `requires` field + `status` drive a small set of deterministic rules the registry enforces, so a WIP pack is *inert*, never *fatal*:

- **Dangling reference.** A Format lists `preview.thread-cards`, but that pack isn't in the manifest (or is `status:'wip'`). The registry **filters it out** of that Format's lens set and logs a dev-only notice. It never throws.
- **Fallbacks guarantee a floor.** If filtering empties a capability list, the core substitutes the always-present fallback: `preview.skim` for previews, `editorSurface.prose` if a Format names a surface the build doesn't have, `export.plaintext` for exports. Any Piece is therefore always writable, previewable, and exportable — even with zero domain packs.
- **WIP is hidden, not absent.** A `status:'wip'` pack registers (so it type-checks and its tests run) but is filtered from every user-facing picker; it appears only behind a dev flag. You ship with the ready packs while WIP ones ride along in the same tree.
- **A half-built Method / Ideation entry simply doesn't appear** in the drawer. A missing Export disables *that one* ship button. Nothing cascades.
- **Constraints are advisory by default** (`soft: true`) — a Format whose constraint logic is unfinished degrades to a glow, never a typing block, so an incomplete pack can't trap the writer.

The invariant: **the core depends on the registry; the registry depends on no specific pack.** Delete every pack but the fallbacks and the app still boots into a blank prose Piece you can write, skim, and export. That is the testable floor the owner asked for.

---

## 4. Where declarative is NOT enough (and how the core stays coherent anyway)

Honest limits. Some surfaces genuinely need bespoke-feeling UI: the naming/**tagline "many one-liners"** rack (a candidate list with per-line meters, dedupe, star/kill, "generate 10 more"), a **microcopy grid** (keys × states matrix), the corpus **split view** with the drawn source→span connector. Pure JSON can't express those.

The resolution is a **two-tier pack model** that avoids both failure modes — everything-declarative-but-samey *and* thirty-hand-built-apps:

**Tier 1 — config-only packs (the common case).** Format, Export, Client schema, Ideation entries, and most Methods/Previews are pure data. They select a **core editor-surface primitive** by id and configure it. The core owns a small **fixed palette** of primitives — `prose · teleprompter · post-composer · grid · oneliners · fountain` — each a real, shared, design-system-built component. The tagline rack and the microcopy grid are **not bespoke apps**; they are the `oneliners` and `grid` primitives, parameterized by the pack (`hardCap`, `structureTemplate`, `constraints`). Bespoke *feel*, shared *parts*.

**Tier 2 — a config pack + one small slot component (the rare exception).** When a Method needs a custom overlay, a Preview needs a novel render, or a Format needs a surface the palette doesn't have, the pack may carry **one component that fills exactly one named core slot** — `EditorSurfaceSlot · InspectorSlot · DrawerSlot · PreviewSlot · PreRollSlot`. That component must: (a) be built from the design system (`warraq` tokens, `<Bidi>`/`<Ltr>`, logical CSS) — it may not define its own chrome; (b) live in-repo as reviewed first-party TS; (c) receive a typed `SlotProps` (the current Piece slice + core actions) and render *into the frame the core owns*. The core still draws the window, the toolbar, the binder, the mode switch; the pack fills one hole.

**The line that prevents "thirty apps":** a genuinely new *surface primitive* is a **first-party addition to the CORE palette**, not a pack capability. Packs can't invent surfaces at will; they request one of a curated set, or (Tier 2) fill a named slot with a design-system component. So the palette grows deliberately, by review, staying a coherent family — instead of every pack shipping its own editor. The drawn source→span connector, similarly, is a **core capability** the Corpus format *references*, not code the pack carries (§6).

Rule of thumb: **if two formats would want it, it's a core primitive; if one format needs a one-off view, it's a Tier-2 slot; if it's just parameters, it's Tier-1 data.** Default to data; reach for a slot only when data provably can't say it.

---

## 5. Anti-over-engineering — what to NOT build yet

The mandate is minimum viable extensibility. These are explicitly **out of scope**, with the trigger that would (someday) put them back in:

| Do NOT build | Why it's premature | Revisit only when |
|---|---|---|
| **Third-party plugin SDK** | Packs are first-party TS in this repo. An SDK exists to let *strangers* ship code you don't review — there are none. | An external party must ship a pack without a PR to this repo |
| **Sandbox / iframe / capability broker** | Isolation defends against untrusted code; all packs are trusted first-party imports, type-checked at build. Isolation here is pure cost. | Untrusted third-party packs exist (i.e., after the SDK) |
| **Dynamic / remote pack loading** | Static imports through one manifest give tree-shaking, type-safety, and one-file discoverability. Runtime loading buys nothing front-end-first and costs a loader, a fetch path, and error states. | Packs must be installed/updated without a rebuild |
| **Marketplace / registry service** | Distribution problem for a product with one author and N=0 users. | There is a supply of third-party packs *and* demand to browse them |
| **Versioned plugin API / pack semver / capability negotiation** | Versioning decouples pack lifecycle from host lifecycle. They ship together, from one repo, at one version. | Packs and host are released separately |
| **A UI DSL / "render-anything" pack renderer** | The single fastest route to an incoherent Frankenstein app. The fixed surface palette + named slots already cover the real needs. | Never, in the current model — new surfaces are core additions |
| **Per-pack state store · pack event bus · lifecycle hooks beyond `register`** | YAGNI. Packs read a typed slice and call core actions. More machinery invites coupling with no present payoff. | A pack genuinely needs cross-pack runtime coordination (not seen yet) |

**Two named risks this discipline defends against:**

- **Premature platformization.** Building the SDK / marketplace / sandbox *before a second author exists* spends months of infrastructure serving zero users, on a product with N=0 validated creators (`SYNTHESIS §1`). The whole registry is ~100 lines; that is the right amount of machine for the job. The tell that you've over-built: you have a plugin API but still write every pack yourself.
- **"Pile of disconnected plugins" incoherence.** Extensibility's classic failure — each pack reinvents its look and the app becomes a Frankenstein. Prevented structurally, not by convention: (1) packs **cannot carry chrome** — they select core primitives and fill named slots built from the one design system (`warraq.css`); (2) the shell, modes, inspector, palette are **core and identical** across every format; (3) a pack contributes **content, not layout**. A pack changes what's in the panels; it can never change that it's the same window.

**When (if ever) to revisit third-party plugins:** only after (a) the core + first-party packs are validated with real creators, and (b) a concrete second author appears who must extend the studio without committing to this repo. Until both are true, first-party packs are not a limitation — they are less code, more coherence, and faster iteration.

---

## 6. Migration from milestone-1 — incremental, no rewrite

The current `tableread/` already contains the core in embryo (shell, model, modes, runtime). Migration is **extraction, not replacement** — each step is one PR, the app stays green, tests pass. The core never learns a pack's name; only `packs/index.ts` does.

**Step 0 — Format as data (already the EXECUTION-PLAN §6 "next increment").** Add `FormatPack`/`PackMeta` to the model; change `Project.template` → `Piece.formatId`; keep a `Project` type alias so nothing else breaks in one commit. Seed the `long-video` record.

**Step 1 — Stand up the registry beside the module.** Add `registry.ts` and a `packs/` directory *inside `tableread/`* (avoid a big move now — rename the folder to `studio/` later, mechanically). Add the three **fallback packs** (`preview.skim`, `editorSurface.prose`, `export.plaintext`). The provider builds the registry from `ALL_PACKS` and exposes `activeFormat` + resolvers. Nothing user-visible changes yet — this is pure plumbing under the existing screen.

**Step 2 — Lift the first real pack out of the mock.** Move the `long-video` Format from `mock/creatorCluster.ts` into `packs/formats/long-video.ts` as a `FormatPack`. The provider now reads the ticker unit, tempo, binder labels, editor surface, and preview lenses from the resolved pack (EXECUTION-PLAN §1.1). This is the moment "switching Format reshapes the shell" becomes real *and* registry-driven.

**Step 3 — Convert the two existing leaf capabilities to packs.** The two Preview lenses become `preview.teleprompter` + `preview.skim`; the two shipping Shape passes become `method.hook-strength` + `method.filler`. This proves the leaf-pack path on code that already works, and gives the drawer/preview real registry contents.

**Step 4 — Ship/Repurpose reads packs.** `CompileSheet` → `ShipSheet`: its export presets become `ExportPack`s; `repurposeTargets` become Format references the derivation engine resolves. The long-video → Short repurpose (the differentiator) is now "Format B is a pack; the Derivation maps A's slots to B's."

**Step 5 — Add the second Format with near-zero core change.** Introduce `format.tagline` (the Deliverable worked example) as a *data-only* pack + one core primitive (`oneliners`) if not yet present. If it renders and ships without touching the shell, the extensibility model is proven. From here, "Newsletter", "Sales page", "Microcopy", "Thread" are mostly new records referencing existing leaves.

**Later (EXECUTION-PLAN Phase 3) — the Corpus/Explainer pack family.** The feature-audit's Reference panel, Claims ledger, Entity Canon, and source→span connector arrive as a **Format family + core capabilities the family references** (the connector and the Reference dock are core slots; Claims/Canon are binder-content packs). This is the acid test of the boundary: the owner's own dogfood niche plugs into the same shell as a pack, with no fork of the core.

**Migration invariant to hold at every step:** after each PR, deleting every pack except the fallbacks must still boot the app into a writable, previewable, exportable blank Piece. If that ever breaks, a pack has leaked into the core — back it out.

---

## 7. One-screen summary

- **Core = the machine that arranges content** (shell, model, modes, bidi editor + surface palette, ship engine, registry, design system, fallbacks). **Pack = content that varies by what you're making.** The test: *every writer needs it regardless of format* → core; *it varies by what you're making* → pack.
- **Six pack kinds; five are leaf capabilities, one (Format/Deliverable) is a manifest that references the others.** Adding a format = a record pointing at existing leaves. Adding a capability = one leaf pack + a reference. Packs are pure data, occasionally + one small first-party slot component built from the design system — never chrome, never a route, never a fetch.
- **Usable while extending:** packs are statically imported through one manifest; the core depends on the registry, not on any pack. WIP packs register but stay hidden; dangling references filter out; fallbacks guarantee any Piece is always writable/previewable/exportable. Test a pack by booting the shell with just that pack + fallbacks + its own mock Piece.
- **Declarative vs bespoke** is resolved by a fixed core **surface palette** (tagline rack and microcopy grid are *parameterized primitives*, not apps) plus rare **Tier-2 named slots** for genuinely one-off views — so bespoke *feel* is assembled from shared *parts*.
- **Do NOT build yet:** third-party SDK, sandbox/isolation, dynamic/remote loading, marketplace, versioned plugin API, UI DSL, per-pack stores/buses. First-party packs are the correct end state until a second author exists — less code, more coherence. The risks this guards against: premature platformization (infra for zero users) and the disconnected-plugins Frankenstein (prevented because packs can't carry chrome).
- **Migration is extraction, not rewrite:** Format-as-data → registry + fallbacks → lift long-video to a pack → convert existing lenses/passes to packs → Ship reads packs → add Tagline with near-zero core change → Corpus family later. One PR each; the app stays green throughout.
