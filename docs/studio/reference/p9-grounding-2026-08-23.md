# Phase 9 — the grounded build spec, RE-VERIFIED at HEAD `58e5889` (2026-08-23)

**What this is.** A fresh grounding pass over the same two P9 features, because the
2026-08-22 spec's file:line references drifted after last session's drive (ADRs
0076–0083: Preview lens v2, A4, the time-model root fix, P4, P5, C-082, P6, teleprompter
view options) touched several of the same files. This pass RE-READ every cited file at
current HEAD rather than trusting the old numbers. **The substance of the old spec holds
up — nothing it found was wrong, only some line numbers moved** — and this pass adds one
finding the old spec did not have: why "Section" does not just avoid Fork 3's word
collision, it very likely needs NO new `vocabulary.test.ts` row at all, which "Chapter"
would. Old spec, superseded by this one:
[`p9-grounding-2026-08-22.md`](p9-grounding-2026-08-22.md).

**P9 has two file-disjoint halves, confirmed below** so they can build in separate git
worktrees at the same time (CLAUDE.md rule 8: two things that must run at once each get
their own worktree, never a shared tree).

**Research base — reused, not re-bought.**
[`research/seeded-section-templates-and-roles.md`](../research/seeded-section-templates-and-roles.md)
(checked 2026-08-20, extended 2026-08-22 with the P9 code mapping) and
[`research/toolbars-and-formatting-controls.md`](../research/toolbars-and-formatting-controls.md)
(fourth pass, checked 2026-08-20; extended 2026-08-22 with the six-file footprint). Both
already carry the code-mapping addenda the CLAUDE.md grounding rule asks for. This pass
re-verified every citation in those addenda against HEAD and did no new web research —
there was no gap to fill.

---

## Half 1 — seed structure (roadmap #7) + the neutral "Chapter"/"Section" role (C-072)

### What's decided already, restated

- **Default: start BLANK, not with the imposed Hook/Context/Payoff/CTA stamp.** Real,
  cited precedent: Google Docs/Word (Blank is the primary action, templates are a
  separate gallery), Scrivener (the Blank project template ships only its three
  undeletable folders plus ONE empty document), Final Draft (a new script is a blank
  page; structure lives on a *separate* Beat Board/Outline surface, reached only through
  `File ▸ New From Template ▸ Structure`), Notion (templates are onboarding-suggested,
  never forced). No surveyed general-purpose tool imposes a fixed section skeleton on
  every new document — the studio's stamp is the real, named divergence.
  (`research/seeded-section-templates-and-roles.md`, Part A.)
- **The empty-groups half of roadmap #7 already shipped and is out of scope.** ADR 0058
  ("Delivery moves onto the shot row, and the empty groups die") states in its own
  Consequences section: *"Roadmap #7 loses its folded-in empty-groups half and re-scopes
  to seeding alone."* Nothing in this half should touch shot-list grouping again.
- **C-072 is owner-decided: ADD a neutral "Chapter"/"Section" role, → Phase 9.**
  `docs/studio/OPEN-QUESTIONS.md:120` (§A6, ruled 2026-08-21). The two candidate words are
  the owner's own; picking between them is this pass's job, not an invented third path.

### The exact shipped seam, verified at HEAD

**1. `packages/core/src/types.ts:48-65` — `SectionSlot`.** The `seed?: boolean` field
already exists (lines 54-64) and already means exactly "does a new document start with
this slot" — the Sponsor-read slot is the live example. No new field needed for the
blank-start half.

**2. `packages/packs/src/formats.ts:20-59` — `LONG_VIDEO_FORMAT.structureTemplate`.**
Currently:

```
39  structureTemplate: [
40    { role: 'hook', label: 'Hook', max: 1, hint: 'Earn the next 30 seconds.' },
41    { role: 'context', label: 'Context' },
42    { role: 'payoff', label: 'Payoff beat' },
      ...
52    { role: 'sponsor', label: 'Sponsor read', seed: false, hint: '...' },
58    { role: 'cta', label: 'CTA', max: 1 },
59  ],
```

The build: add `seed: false` to the hook/context/payoff/cta rows (lines 40-42, 58), and
add one more slot for the neutral role (see word choice below), also `seed: false` —
consistent with the Sponsor row's own precedent ("a real role this Format knows about but
does not presume"). **This is a pure data edit to one array literal. No function anywhere
in `formats.ts` needs to change.**

**3. `packages/core/src/document.ts:554-600` — `createDocument()`.** Already handles the
all-`seed:false` case with no new code:

```
570      : format.structureTemplate
571          .filter((slot) => slot.seed !== false)
572          .map((slot) => ({ id: newId(), role: slot.role, title: slot.label, body: '' }))
```

If every slot in `structureTemplate` is `seed: false`, `.filter(...)` returns `[]` and
`sections: []` falls out naturally — **verified this pass, not merely asserted**: the
function has no branch that treats an empty template specially, so nothing new needs
writing for the "zero sections" case. See Fork 1 for whether zero is actually what should
ship.

**4. `apps/studio/src/pages/editor/InspectorTab.tsx:137-138` (`roleLabel`) and
`:1318-1349` (`SectionRoleRow`).** Both already read `format.structureTemplate`
dynamically — `roleLabel` resolves any slot's label for every display surface (Skim,
Reels, Coverage, the tree, the promise strip); `SectionRoleRow`'s `<select>` renders
`slots.map(...)` (line 1340) with `<option value={NO_ROLE}>No role</option>` above it
(line 1339). **Verified: adding a slot to `structureTemplate` makes it selectable with
zero code changes here.** (The old spec cited this block at `:1174-1254`; that range now
falls inside an unrelated Held-beats card after this session's edits elsewhere in the
file — the correct current range is `:1318-1349`, re-verified by reading the file, not
assumed from the old number.)

**5. `apps/studio/src/app/commands.ts:449-477` and `apps/studio/src/app/AppShell.tsx:282,
288-291` — the existing generated-menu-row pattern.** `File ▸ New project` is one row per
`ctx.projectTypes` (commands.ts:450-456 → `AppShell.tsx:282`'s `newProjectOfType`);
`File ▸ Add document` is one row per `ctx.formats` (commands.ts:464-477 →
`AppShell.tsx:288-291`'s `addDocument`). Both are DATA-driven pack lists rendered as menu
rows — re-verified unchanged at HEAD (these lines were not touched by last session's
drive). This is the shape a Scrivener-style "pick your starting structure" choice would
reuse if Fork 2 resolves toward offering the skeleton at creation. **No existing surface
matches a Final-Draft-style "insert structure later into a separate holding area"** —
there is no Beat-Board-equivalent anywhere in the studio; building one is a materially
bigger, currently-unscoped surface.

### The word: "Chapter" or "Section" — recommendation, not just a fork

**"Chapter" collides with an already-shipped, different, writer-facing meaning.**
`packages/core/src/packaging.ts:490-552` (`DerivedChapter`, `derivedChapters()`) computes
the YouTube-description chapter-timestamp list — **every section, automatically, in front-
time order, no writer choice involved** (verified this pass: `derivedChapters()`'s own
comment at line 538 says "Every section becomes a chapter... an empty section is a real
part of the writer's outline"). It is already shown to the writer at
`apps/studio/src/pages/editor/packaging/PackagingView.tsx:472`,
`aria-label={\`Chapter at ${chapter.stamp}\`}`. A new section ROLE also called "Chapter"
would be a second, unrelated meaning — a WRITER-ASSIGNED classification on ONE section,
versus an AUTOMATIC per-section timestamp entry covering the WHOLE document — sharing one
word. That is exactly the shape `vocabulary.test.ts` exists to catch (ADR 0039's own
example is the N9 Thread/Threads collision). **Verified this pass: neither "Chapter" nor
"chapters" is in `RESERVED` today** (`apps/studio/src/app/vocabulary.test.ts:97-172` lists
only `reel`, `thread`, `youtube`) — so nothing would stop this collision from shipping
silently.

**"Section" does not collide — and, checked this pass, is unlikely to need a new
`RESERVED` row at all, unlike what the old spec assumed.** Newsletter and Article already
use `{ role: 'section', label: 'Section' }` for their own generic body-chunk slot
(`packages/packs/src/formats.ts:169, 288`) — so a Video-script role named "Section" is not
a NEW or SECOND meaning, it is the SAME meaning ("this is an ordinary content chunk, not a
special beat") extended to a third Format. ADR 0039's guard exists to catch a word
acquiring a genuinely different second sense, not to police a word already used
consistently. And "section" is not a rare, ownable word the way "reel"/"thread"/"youtube"
are: it is the studio's own foundational vocabulary — the core data type is literally
`Section`, and the plain word appears constantly in writer-facing copy (58 hits in
`apps/studio/src/pages/help/helpContent.ts` alone; 16+ component files render the literal
word "Section" for the generic tree/count sense — checked by grep this pass). Reserving it
the way "thread" is reserved would mean allow-listing nearly the entire app, which is
disproportionate to what the guard is for and not what the collision-catching machinery
was built to police. **Recommendation: name the neutral role "Section."** It reuses an
existing, already-consistent studio word, matches two of the studio's five Formats'
existing convention for the identical concept, and creates no vocabulary-guard obligation
— genuinely the cheaper AND the more correct choice, not just the lesser evil. The
"self-referential" feel the old spec flagged ("this Section's role: Section") is real but
cosmetic — it reads the same way "an untyped Scrivener document has no special type" does:
a plain, correct statement that this is ordinary content, not a defect.

If the self-reference is judged unacceptable in a look-pass, the one clean fallback found
this pass (not "invented" — it is simply the field name already in the data model, flagged
as a caveat rather than a recommendation) is that `Section.body` already uses "body" for
the stored text — a role called "Body" would sit one layer away from that plain-string
field's own name in a place a writer might read both at once (the Inspector). It is not
researched as a positive precedent here; it is named only so it is not accidentally picked
without this caveat attached.

### Guard obligations, Half 1

- **`vocabulary.test.ts`** — if "Chapter" is chosen despite the recommendation above, it
  MUST get a `RESERVED` row in the same commit, carving out the role option as the one
  writer-facing home and leaving Packaging's derived-chapters meaning as the other,
  mirroring the `thread` row's two-home shape (`vocabulary.test.ts:113-136`). If "Section"
  is chosen, no new row is expected to be needed — confirm at build time by running the
  guard after the change; add a row only if the guard actually fails on real usage.
- **`precedents.test.ts`** — `InspectorTab.tsx` is already in the `EXCEPTIONS` list
  (`apps/studio/src/app/precedents.test.ts:88`), so the Role dropdown needs no new
  `Precedent:` citation for a data-only change to its options. If Fork 2 resolves toward a
  brand-new template-choice dialog (rather than the existing generated-menu-row shape),
  that NEW file would need one, citing this spec and the seeded-templates corpus entry.
- **`patterns.test.ts`** — only touched if Fork 2 resolves toward a new picker UI rather
  than reusing `File ▸ New project`/`File ▸ Add document`'s existing generated-row shape;
  in that case the picker must be a real `<input type="radio">` group (the studio's
  declared "single-choice control" pattern, `apps/studio/src/app/patterns.test.ts:138-151`)
  or `TabStrip`, never a hand-rolled chooser.
- **Feature Register** — C-072 and roadmap #7 are both named, tracked rows
  (`OPEN-QUESTIONS.md` §A6); whichever `FR-U###` bookkeeping applies moves in the same
  commit as the build.

### Half 1's file footprint (for the worktree-disjointness check below)

`packages/packs/src/formats.ts`, `apps/studio/src/app/vocabulary.test.ts` (conditionally,
per the word chosen), and — only if Fork 2 resolves toward a new command/surface —
`apps/studio/src/app/commands.ts` and `apps/studio/src/app/AppShell.tsx`. **Files verified
this pass to need NO changes**, despite being load-bearing seams: `packages/core/src/
document.ts`, `packages/core/src/types.ts`, `apps/studio/src/pages/editor/
InspectorTab.tsx`, `packages/core/src/packaging.ts`,
`apps/studio/src/pages/editor/packaging/PackagingView.tsx`.

### Open questions (forks, presented not decided)

**Fork 1 — zero sections, or one blank section?** Scrivener's Blank template ships ONE
empty document, never zero; `createDocument()` already produces `[]` cleanly with no code
change (verified above) if zero is chosen. One blank section is the closer transcription
of the strongest precedent and gives the writer an immediate place to type without first
reaching for "Insert section"; it has no existing "what does a blank section look like"
shape in the studio today (title? none of the first-party Formats seed an untitled slot),
so it is the larger of the two builds. Neither choice touches shot-list grouping
(already shipped, ADR 0058).

**Fork 2 — offer the opt-in skeleton at project creation (Scrivener), or as a separate
later action (Final Draft)?** Creation-time reuses the shipped `newProjectOfType`/
`addDocument` menu-row shape directly (one more generated choice at the same moment). A
later, separate "insert structure" action matches Final Draft's genre precedent more
closely but has no existing "holding area" surface to land on in this studio — building
one is materially bigger and currently unscoped.

**Fork 3 — "Section" (recommended above) or "Chapter"?** Restated: "Section" avoids the
real, unguarded Packaging collision and needs no new guard row; "Chapter" reads slightly
more like book/long-form convention to a writer but requires a `RESERVED` entry and a
carved-out home, the same shape ADR 0039 already uses for "thread." "Body" is named only
as a caveat-flagged fallback, not a recommendation.

---

## Half 2 — the familiar highlight/text-colour palette (roadmap #8)

### What's already fully settled (not re-litigated here)

**The familiar shapes, from Word/Docs, already confirmed in the corpus's fourth pass:**
a highlighter palette is small, BRIGHT, high-chroma "marker-pen" colour led by yellow
(Word's fixed 15-swatch `WdColorIndex`: Yellow `#FFFF00` first, then Bright Green
`#00FF00`, Turquoise `#00FFFF`, Pink `#FF00FF`, Blue `#0000FF`, …); a text/font-colour
palette is a readable red→purple spectrum including yellow/orange (Word's ten Standard
Colors: Dark Red `#C00000` … Purple `#7030A0`). The two clean real patterns for whether
highlight and text share a set: **Google Docs = one identical grid for both**; **Word =
two different, each internally complete, sets**. The corpus recommends Google Docs'
pattern as simplest and most familiar for a writing tool — presented below as Fork 4,
per CLAUDE.md's rule that a grounding pass presents forks rather than silently resolving
them, even a strongly-recommended one.

**The picker's VISUAL FORM is already correct and needs no change** — confirmed again
this pass by reading `FormatMarkControls.tsx:1-47`'s own header: a Word-style split
button (wide half applies the last-used swatch, narrow ▾ opens a grid of chips), each
chip named by `aria-label`/`title`, never colour standing alone (ADR 0004). This was
checked against Word/CKEditor/TinyMCE/Docs across three earlier corpus passes; **only the
swatch DATA (ids, labels, tokens) changes**, not the control.

### The root cause, verified against the code this pass

`packages/ui/src/tokens/warraq.css` — the categorical `--w-chart-1..6` tokens, confirmed
present in all four required blocks, unchanged from the corpus's citation:

| Block | Lines | Values (light) / (dark) |
|---|---|---|
| light, default `:root` | 93-98 | `#0E5F63 #2E5AA8 #2E6B3F #8A5E00 #A6342A #6B5CA8` |
| light, explicit `[data-theme=light]` | 143-148 | same |
| dark, `prefers-color-scheme` | 185-190 | `#4FB3B8 #7DA2E8 #66B27A #E0A93E #E06A5C #A99BE0` |
| dark, explicit `[data-theme=dark]` | 228-233 | same |

`packages/core/src/textMarks.ts:74-92` — the swatch lists, confirmed unchanged:

```
74  export const HIGHLIGHT_SWATCHES: readonly TextMarkSwatch[] = [
75    { id: 'green', label: 'Green' },
76    { id: 'blue', label: 'Blue' },
77    { id: 'teal', label: 'Teal' },
78    { id: 'purple', label: 'Purple' },
79  ]
81  export const COLOR_SWATCHES: readonly TextMarkSwatch[] = [
82    { id: 'red', label: 'Red' },
83    { id: 'teal', label: 'Teal' },
84    { id: 'blue', label: 'Blue' },
85    { id: 'green', label: 'Green' },
86    { id: 'purple', label: 'Purple' },
87  ]
89  export const DEFAULT_HIGHLIGHT = 'green'
90  export const DEFAULT_TEXT_COLOR = 'red'
```

Four highlights, five text colours, no yellow, overlapping-but-different subsets of the
same six chart hues — exactly the corpus's diagnosis, re-verified byte-for-byte at HEAD.

### The true file footprint — SIX files, verified individually this pass

1. **`packages/ui/src/tokens/warraq.css:93-98, 143-148, 185-190, 228-233`** — the current
   `--w-chart-*` source. New dedicated tokens (e.g. `--w-highlight-*`) sit beside them, in
   all four blocks, following the exact pattern every existing token already uses.
2. **`packages/core/src/textMarks.ts:69-104`** — `TextMarkSwatch`, `HIGHLIGHT_SWATCHES`,
   `COLOR_SWATCHES`, `DEFAULT_HIGHLIGHT`/`DEFAULT_TEXT_COLOR`, `swatchesFor()`,
   `defaultSwatchFor()`. The ONE place a swatch's NAME is declared (ADR 0004: a value is a
   name, never a raw colour). Also `resolveSwatch()` at `:124-129` — see the migration
   note below; it is the function that decides whether an OLD stored id is still valid.
3. **`apps/studio/src/pages/editor/canvas/marks.css:348-395`** — `.w-mark-highlight-*` /
   `.w-mark-color-*`, the rules that actually paint the mark on the writer's words.
4. **`apps/studio/src/pages/editor/canvas/canvas.css:465-524`** — `.pc-swatch-chip` and
   the per-id mirror table (`.w-mark-highlight-green .pc-swatch-chip { background-color:
   var(--w-chart-3); }` etc., lines 499-524) that colours the picker grid's own chips and
   the split button's preview bar. `canvas.css:491-498`'s own comment states the intent
   plainly: "ONE token per swatch id, read twice" — this file's table must move in
   lockstep with `marks.css`'s or the picker will show a colour different from the one it
   applies.
5. **`packages/core/src/deliverableExports.ts:680, 759-767`** — inside
   `editorHandoffHtml()`, a literal-hex `<style>` mirror because the Hand off packet's
   standalone HTML page has no access to `warraq.css`'s CSS variables:
   `.w-mark-highlight-green{background:#d5e2d9}` … `.w-mark-color-purple{color:#6B5CA8}`.
6. **`packages/core/src/export.ts:392-404`** — `EMAIL_HIGHLIGHT`/`EMAIL_COLOR`, the
   Newsletter's `export.email-html` preset's own literal-hex maps, needed because email
   clients strip `<style>` blocks and CSS custom properties entirely (`export.ts:386-390`'s
   own comment: *"a `var(--w-chart-1)` reaches an inbox as nothing at all"*).

**Confirmed NOT part of the footprint (read this pass, no edit needed):**
`apps/studio/src/pages/editor/canvas/swatches.ts` (`swatchToApply`/`resolveSwatch`
plumbing — reads `swatchesFor(kind)` generically, adapts automatically to whatever list
`textMarks.ts` declares) and every consumer of `markClassName()` — `apps/studio/src/
shared/MarkedText.tsx`, `apps/studio/src/pages/editor/PreviewLens.tsx`,
`apps/studio/src/pages/editor/TeleprompterLens.tsx`,
`apps/studio/src/pages/editor/canvas/schema.ts:166-171` — all of these apply the class
name and let CSS paint it; none hardcodes a colour, so a token/value change reaches them
for free.

### Proposed named colour set

Google-Docs-style, one shared named set for both marks (Fork 4 — see below), built from
the corpus's own cited reference values (Word's `WdColorIndex` bright-ink set for the
highlighter feel, Word's ten Standard Colors for the readable-ink feel), adapted to the
studio's own paper/ink theme discipline rather than copied as raw hex — **the exact final
hex per token is a design/theme decision for whoever writes the ADR, not fixed by this
grounding pass**, but the NAMED set and its slot in the pattern is:

| Name | Highlight role | Text-colour role |
|---|---|---|
| Yellow | bright ink wash (NEW — the corpus's #1 finding: absent today) | readable gold/ochre ink |
| Green | bright ink wash | readable green ink |
| Teal / Cyan | bright ink wash | readable teal ink |
| Blue | bright ink wash | readable blue ink |
| Pink / Magenta | bright ink wash (NEW) | — (optional; Word's Standard Colors has no pink) |
| Purple | bright ink wash | readable purple ink |
| Red | — (Word's highlighter has Red; optional here) | readable red ink |
| Orange | — | readable orange ink (Word Standard Colors) |

Concretely, extending the CURRENT id set additively (recommended — see the migration note
below) rather than renaming it: keep `green`, `blue`, `teal`, `purple`, `red` as they are,
and ADD `yellow` (the corpus's single loudest finding) plus, if Fork 4 favours full
parity with Word's reference sets, `pink`/`magenta` and `orange`. Both `HIGHLIGHT_SWATCHES`
and `COLOR_SWATCHES` would then be extended to the SAME shared id list (Google-Docs
pattern), each id resolving to its own dedicated `--w-highlight-*` token pair (a
translucent-wash value for Highlight, a full-strength-ink value for Text colour) rather
than reusing `--w-chart-*`.

### A converging, independent reason for dedicated tokens (not just the corpus's own)

The same-day pronunciation-reshaping grounding
(`pronunciation-reshaping-grounding-2026-08-22.md`) separately found the marks ladder's
anchor rungs 1–5 have almost no `--w-chart-*` budget left: `--w-chart-1` is the find-hit
accent, `--w-chart-5` is refused as verdict-red, and the remaining four are already split
across five anchored-record rungs, pinned by `marks.priority.test.ts`'s `LOWER_RUNGS`.
Verified this pass: `marks.css:288-299`'s own header comment states rung 6 (the writer's
own formatting) is explicitly "a DIFFERENT KIND OF THING" from rungs 1-5 — an independent
argument, from an unrelated grounding pass, for the same conclusion: give rung 6 its own
token family rather than stretching an already-tight, unrelated budget.

### Guard obligations, Half 2

- **ADR 0004 (name, not hex)** — every new swatch stays an `id` + `label` pair in
  `textMarks.ts`; the four literal-hex mirrors (marks.css/canvas.css draw from tokens;
  deliverableExports.ts/export.ts draw from literal hex by necessity, already the current
  pattern) must keep the SAME name→colour mapping as the token file, not drift.
- **Theme-safety** — new tokens need values in all four `warraq.css` blocks (light
  default, light explicit, dark media-query, dark explicit) the same as `--w-chart-*`
  does today; a token defined only in one block fails the project's own theme-token
  discipline.
- **No reserved-word collision** — `vocabulary.test.ts:97-172`'s `RESERVED` list has no
  entry for any colour name today; a new swatch named "Yellow"/"Pink"/etc. introduces no
  new writer-facing NOUN in the vocabulary-guard's sense (colour names are values, not
  structural nouns like "Thread"/"Chapter"), so no new row is expected — confirm at build
  time, do not add one speculatively.
- **`.ktb` archive / serialized colour ids — additive is migration-free, renaming is
  not.** Verified this pass: `resolveSwatch()` (`textMarks.ts:124-129`) is the single
  place a STORED `value` is validated on read — `swatches.find((swatch) => swatch.id ===
  value)`, falling back to the kind's default if not found. **If the build only ADDS new
  ids (`yellow`, optionally `pink`/`orange`) and keeps every existing id
  (`green`/`blue`/teal`/`purple`/`red`) exactly as it is today, every document already on
  disk keeps reading exactly the colour it already reads — no migration, no tolerant-read
  code needed, verified by tracing `resolveSwatch` itself, not assumed.** If the build
  instead RENAMES or REMOVES an existing id, every section on disk carrying that id
  silently falls back to the kind's default swatch the next time it's read (the exact
  behaviour `resolveSwatch` already implements for a "stale id from an older pack") —
  which is a silent, on-disk-meaning-changing edit ADR 0004/0008's honesty rules would
  need to weigh explicitly, not something to do quietly. **Recommendation: additive
  only**, which is also what the "keep existing ids" cell in the table above already
  assumes.
- **`marks.priority.test.ts`** — not touched (it governs rungs 1-5's anchor priority, not
  rung 6), but re-run it as a regression check per the budget argument above.
- **Feature Register** — roadmap #8 is a named, tracked row; whichever `FR-U###`
  bookkeeping applies moves in the same commit.

### Half 2's file footprint (for the worktree-disjointness check below)

`packages/ui/src/tokens/warraq.css`, `packages/core/src/textMarks.ts`,
`apps/studio/src/pages/editor/canvas/marks.css`,
`apps/studio/src/pages/editor/canvas/canvas.css`,
`packages/core/src/deliverableExports.ts`, `packages/core/src/export.ts`.

### Open question (fork, presented not decided)

**Fork 4 — one shared swatch set for both marks (Google Docs), or two distinct complete
sets (Word)?** The corpus's own synthesis recommends Google Docs' shared-set pattern as
simplest and most familiar for a writing tool, and the proposed colour set above assumes
it; both are real, cited, defensible precedents, so this is named as a fork per CLAUDE.md's
rule rather than silently resolved.

---

## The two halves ARE file-disjoint — confirmed

**Half 1's editable files:** `packages/packs/src/formats.ts`,
`apps/studio/src/app/vocabulary.test.ts` (conditional), `apps/studio/src/app/commands.ts`
+ `apps/studio/src/app/AppShell.tsx` (conditional, Fork 2 only).

**Half 2's editable files:** `packages/ui/src/tokens/warraq.css`,
`packages/core/src/textMarks.ts`,
`apps/studio/src/pages/editor/canvas/marks.css`,
`apps/studio/src/pages/editor/canvas/canvas.css`,
`packages/core/src/deliverableExports.ts`, `packages/core/src/export.ts`.

**Zero overlap between the two lists** — verified by direct comparison, not assumed. They
can build in two separate worktrees at the same time with no risk of touching the same
file. **The one shared-risk surface is NOT code**: both halves' commits will each want to
update `docs/studio/NOW.md`, `docs/studio/roadmap.md`, `docs/studio/FEATURE-REGISTER.md`
and `docs/studio/HANDOFF.md` (the records CLAUDE.md requires land in the same commit as
the build). Two worktrees editing those four files at the same time will conflict on
merge even though the CODE never does — land one half's records commit, THEN rebase or
re-edit the second half's records commit on top, rather than writing both sets of record
edits blind against a stale base.

---

## ADR-0013 placement

Neither half touches the workspace law (Navigator · Canvas/Lenses · Inspector · Shelf ·
Deliverables) or any container budget:

- **Half 1** changes pack DATA (`structureTemplate`) and, only if Fork 2 goes that way,
  adds one File-menu command row — chrome, not a new workspace pane. The Inspector's Role
  dropdown needs no structural change, verified this pass, only a new `<option>` once the
  pack data exists.
- **Half 2** changes tokens and swatch data consumed by an EXISTING Canvas-rung-6 control
  (`FormatMarkControls.tsx`) — no new panel, no placement question.

## Elements with no real precedent found

None. Every element in both halves resolves to a real, cited precedent (Scrivener, Final
Draft, Google Docs, Word, Notion) already in the corpus; this pass's own contribution is
re-verifying every file:line against current HEAD, the additive-vs-renaming migration
analysis for Half 2 (traced through `resolveSwatch` itself), and the finding that
"Section" likely needs no new vocabulary-guard row at all, which sharpens Fork 3 into an
actual recommendation rather than leaving it a bare two-way choice.
