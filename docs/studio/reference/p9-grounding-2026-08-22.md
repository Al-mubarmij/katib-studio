# Phase 9 (Batch A remainder) — the grounded build spec (2026-08-22)

**What this is.** The durable, on-disk grounding for the two P9 features NOT already
grounded elsewhere: **roadmap #7, seed structure** (a new Video-script project seeds
BLANK / one empty section instead of the imposed Hook/Context/Payoff/CTA skeleton, with
that skeleton offered as an opt-in template) folded together with **C-072** (a neutral
"Chapter"/"Section" role, pack-data, the owner decided ADD it and pointed it at this same
work — `OPEN-QUESTIONS.md` §A6); and **roadmap #8, the familiar highlight/text-colour
palette** (a purpose-built named palette replacing the marks' reuse of the categorical
chart palette).

**Pronunciation is explicitly OUT of this spec.** It was P9's third original item but has
been pulled forward and grounded separately — see
[`pronunciation-reshaping-grounding-2026-08-22.md`](pronunciation-reshaping-grounding-2026-08-22.md)
(commit `17eb6cd`) — and is building now, independent of this pass. Nothing below repeats
or revises that work.

**Owner's hard rule, restated.** Zero invention. Every element below is mapped to a real
external precedent AND to a shipped studio control by file:symbol, or flagged honestly
where no precedent/control exists. One batched pass (CLAUDE.md's "ground a whole phase in
one pass" rule) — both features read the SAME two corpus entries and do not cross-
reference each other, so one pass covers both cleanly. **No product code was written;
this is docs only.**

**Research base — reused, not re-bought (CLAUDE.md's "research once, keep it").**
[`research/seeded-section-templates-and-roles.md`](../research/seeded-section-templates-and-roles.md)
(checked 2026-08-20, an owner-directed de-personalization audit) and
[`research/toolbars-and-formatting-controls.md`](../research/toolbars-and-formatting-controls.md)
(fourth pass, checked 2026-08-20, the colour-VALUES audit). Both are complete, dated,
sourced verdicts — this pass adds no new web research, only the code-level mapping
CLAUDE.md's grounding rule asks for (which file:line each finding lands on) and the
guard-obligation flags the owner's audits did not scope.

---

## Part A — Roadmap #7 + C-072: seed structure, and a neutral mid-content role

### A1. The default: start BLANK, not with an imposed skeleton

**Real source.** Cross-tool convergence, all independently confirmed in the corpus:
Google Docs and Word's "Blank" is the primary new-document action, with templates a
separate deliberate gallery choice; iA Writer/Ulysses seed nothing at all; **Scrivener's
Blank project template ships only its three undeletable folders plus ONE empty
document**; Final Draft's new script is a blank page, with structure frameworks reached
only through `File ▸ New From Template ▸ Structure`, which populates a **separate**
Beat Board/Outline Editor, never stamped into the manuscript; Notion's blank-page answer
is opt-in, onboarding-suggested templates. **No surveyed general-purpose tool imposes a
fixed section skeleton on every new document** — this studio's Hook/Context/Payoff/CTA
stamp is the real, cited divergence.

**Shipped studio control it reuses.** The mechanism already exists and needs no new
concept, only a different default:
- `SectionSlot.seed?: boolean` (`packages/core/src/types.ts:64`) — already the exact
  per-slot opt-in/opt-out switch; the Sponsor-read slot already uses it
  (`packages/packs/src/formats.ts:47-52`, `seed: false`). Setting `seed: false` on
  Hook/Context/Payoff/CTA too, for the Video-script Format, produces a zero-section
  document with today's code, no new field.
- `createDocument()` (`packages/core/src/document.ts:539-562`) already handles the
  zero-seeded-slots case: `format.structureTemplate.filter((slot) => slot.seed !==
  false)` on an all-`false` template yields `sections: []` — no guard needs adding.
- Whether "blank" means literally **zero** sections or **one** untitled section is the
  one place the two strongest precedents disagree, and the studio has no existing
  "one blank section" shape to copy (every first-party Format's `structureTemplate` in
  `packages/packs/src/formats.ts` currently seeds 3–4 labelled slots unconditionally;
  none seeds a single untitled one today). **Flagged as Fork 1 below** — not decided
  here.
- The empty-groups half of this roadmap row is **already shipped and out of scope**:
  ADR 0058 ("Delivery moves onto the shot row, and the empty groups die") moved
  per-section Delivery onto the shot row and made the shot list draw groups only for
  sections that actually hold marked rows, then states explicitly in its own
  Consequences section: *"Roadmap #7 loses its folded-in empty-groups half and
  re-scopes to seeding alone."* Nothing here should re-touch the shot-list grouping.

**NEW surface?** No new mechanism — a data change (flip `seed: false` on four existing
slots) plus, if Fork 1 resolves toward "one blank section," a small addition to
`structureTemplate`'s semantics (see Fork 1). The genuinely new UI is Part A2 below.

**Open questions.** Fork 1 (blank vs. one section) — see "Forks" section.

### A2. Offering the skeleton as an opt-in template

**Real source.** The two precedents that keep structure OPT-IN split on WHERE the choice
sits:
- **Scrivener** — the choice is made **at project creation**: the writer picks a
  template (Blank, Novel, …) from a gallery when starting the project; structure is
  never added after the fact through a separate "insert a template" action.
- **Final Draft** — the choice is made **after creation, as a separate deliberate
  menu action** (`File ▸ New From Template ▸ Structure`), and even then the chosen
  beats land on a **separate surface** (Beat Board/Outline Editor), not stamped into
  the manuscript until the writer moves them in by hand.
- **Notion** — templates are suggested during onboarding based on what the user says
  they want, always opt-in, never forced.

**Shipped studio control it reuses.** The studio's closest existing shape to either
precedent is its own **data-driven menu-row pattern**, already used twice for exactly
this kind of "pick one of a declared list" choice:
- `File ▸ New project` is one row per project type, generated from
  `ctx.projectTypes.map(...)` (`apps/studio/src/app/commands.ts:450-455`), each row
  calling `newProjectOfType(typeId)` (`AppShell.tsx:282`).
- `File ▸ Add document` is one row per Format, generated from `ctx.formats.map(...)`
  (`commands.ts:465-476`), each row calling `addDocument(formatId)`
  (`AppShell.tsx:288-291`).

Both are DATA-driven pack lists rendered as menu rows — the same shape a Scrivener-style
"choose your starting structure" picker would take (one more row, or one more sub-choice,
generated from `structureTemplate`-derived data, not a hand-built dialog). A Final-Draft-
style "insert the template later, into a separate holding area" has no existing studio
analogue (there is no Beat-Board-equivalent surface) and would be the larger build.

**NEW surface?** Yes, for whichever fork the owner picks (see Fork 2) — but the
GENERATED-MENU-ROW shape is not new; only the specific choice/action is.

**Open questions.** Fork 2 (Scrivener-style: offered at creation vs. Final-Draft-style: a
separate later "insert structure" action) — see "Forks" section.

### A3. C-072 — a neutral "Chapter"/"Section" role

**Real source.** The corpus's Scrivener finding is the direct precedent for a per-section
TYPE that is legitimate and load-bearing: Section Types are writer-assigned, and a
project can define a **default/generic type** for new subdocuments (a folder's "default
new subdocument type") distinct from special types like "Chapter" or "Front Matter" —
i.e., real tools do carry a plain, unmarked "this is just more content" type alongside
named special ones, which is exactly the gap C-072 names: the Video-script's
`structureTemplate` is hook/context/payoff/sponsor/cta only, so every ordinary middle
section currently has no real role and sits at the Inspector's own "No role" option
(`InspectorTab.tsx:1247`).

**Shipped studio control it reuses.** This is a one-slot addition to the SAME pack-data
list Part A1 already touches:
- `packages/packs/src/formats.ts:34-54` (`LONG_VIDEO_FORMAT.structureTemplate`) — one
  more `SectionSlot` entry, `seed: false` like Sponsor (a writer assigns it by choice,
  never stamped in at creation — consistent with A1's blank-start decision, and with
  the Sponsor slot's own precedent for "a real role this Format knows about but does not
  presume").
- `InspectorTab.tsx:1174-1254` (the Role `<select>`) — already renders every declared
  slot as an option (`slots.map(...)`, line 1249) with no code change needed beyond the
  new pack row; the neutral role becomes selectable the moment it exists in data.
- `roleLabel()` (`InspectorTab.tsx:130-131`) — already resolves any `structureTemplate`
  slot's label for every display surface (Skim, Reels, Coverage, the tree, the promise
  strip) with no separate wiring.

**A genuine word-collision flag, not present in either corpus entry (found this pass).**
"Chapter" is **already writer-facing** in this studio, for a completely different thing:
`derivedChapters()`/`DerivedChapter` (`packages/core/src/packaging.ts:446-608`) computes
the YouTube-description chapter-timestamp list from EVERY section in front-time order —
an automatically DERIVED, whole-document reading — and the Packaging view already shows
it to the writer as `aria-label="Chapter at {stamp}"` (`PackagingView.tsx:391`). A new
section ROLE also named "Chapter" would give the word a SECOND, unrelated meaning (a
writer-assigned classification on one section, vs. an automatic per-section timestamp
entry covering the whole document) — precisely the failure `vocabulary.test.ts` exists to
catch (ADR 0039, the N9 Thread/Threads collision). Neither "Chapter" nor "chapters" is
currently in `RESERVED` (`apps/studio/src/app/vocabulary.test.ts:97-172` lists only
`reel`, `thread`, `youtube`), so the guard would NOT catch this collision today — it is a
live gap, not a false negative. **"Section" is a softer version of the same problem**: it
is already the studio's own generic word for the content unit itself (Navigator tree,
Help copy — "N sections" — the `Section` type), so a section whose role is labelled
"Section" is self-referential ("this Section's role: Section") rather than a true
namespace collision, but still worth a second look against the standard before shipping.
Newsletter and Article already use `role: 'section', label: 'Section'` for their own
generic body-chunk slot (`formats.ts:160,279`) — so if Video-script's neutral role is
also literally "Section," it would at least be CONSISTENT with those two Formats' own
usage, unlike "Chapter."

**NEW surface?** No new mechanism at all — one new `SectionSlot` row plus (recommended
by this pass, not optional) one new `vocabulary.test.ts` entry for whichever name is
chosen, closing the gap this pass found.

**Open questions.** Fork 3 (name it "Chapter" or "Section," given the collision above) —
see "Forks" section.

---

## Part B — Roadmap #8: the familiar highlight/text-colour palette

### B1. What "familiar" means for a highlighter vs. a text colour (already fully settled by the corpus)

**Verdict, already CONFIRMED in `toolbars-and-formatting-controls.md`'s fourth pass — not
re-litigated here.** A highlighter palette is bright, high-chroma "marker-pen" colour led
by yellow (Word's fixed 15-swatch `WdColorIndex` set: Yellow `#FFFF00` first, Bright
Green `#00FF00`, Turquoise `#00FFFF`, Pink `#FF00FF`, Blue `#0000FF`, …). A text/font
colour palette is a readable red→purple spectrum including yellow/orange (Word's ten
Standard Colors: Dark Red `#C00000` … Purple `#7030A0`). The two clean patterns for
whether highlight and text share a set: **Google Docs = one identical grid for both**;
**Word = two different, each internally complete, sets**. Google Docs is the simpler,
more familiar pattern for a writing tool and is what the corpus recommends.

### B2. The root cause and the fix, against the actual code (already fully diagnosed by the corpus — mapped to file:line here)

**Real source (the diagnosis).** `toolbars-and-formatting-controls.md`'s Part-B audit:
the studio draws BOTH marks from the ONE categorical `--w-chart-*` palette, which is why
there is no yellow (excluded on purpose, `textMarks.ts` comment), why the hues read as
muted data-viz tints rather than ink, and why highlight `{green, blue, teal, purple}` and
text `{red, teal, blue, green, purple}` are inconsistent overlapping subsets rather than
one shared set or two complete distinct ones. **The fix the corpus names**: introduce a
small, purpose-built, theme-aware, NAMED highlight/text palette (new `--w-highlight-*` /
similar tokens) — including yellow — applied the Google-Docs way: the SAME named hue set
for both marks, translucent background for Highlight, full-strength ink for Text colour.

**Shipped studio control it reuses — verified against the code this pass, complete file
footprint (broader than either corpus entry names alone):**

1. `packages/ui/src/tokens/warraq.css` — the categorical `--w-chart-1..6` tokens
   (light `:93-98`, light-again `:143-148`, dark `:185-190`, dark-media-query
   `:228-233`) are the CURRENT source; new dedicated tokens would sit beside them, in
   all four blocks (light default + explicit light + prefers-dark + `[data-theme=dark]`,
   the pattern every existing token already follows in this file).
2. `packages/core/src/textMarks.ts:74-90` — `HIGHLIGHT_SWATCHES` / `COLOR_SWATCHES`
   (id + label pairs) and `DEFAULT_HIGHLIGHT`/`DEFAULT_TEXT_COLOR` (`:91-92`) — the one
   place a swatch's NAME is declared (ADR 0004: store a name, never a raw colour).
3. `apps/studio/src/pages/editor/canvas/marks.css:360-395` — `.w-mark-highlight-*` /
   `.w-mark-color-*`, the rules that actually paint the mark. These exact class names
   are shared verbatim with the handed-off HTML page and the prompter lens
   (`schema.ts:170`'s own comment: "`marks.css`, the handed-off HTML page, the prompter
   lens — so 'Yellow' means one thing" — but see finding 5 below, which shows that
   claim is not fully true today).
4. `apps/studio/src/pages/editor/canvas/canvas.css:465-523` — `.pc-swatch-chip`, the
   picker-grid chip colours (`FormatMarkControls.tsx`'s dropdown and the split button's
   wide-half preview). **Not named in either corpus entry** — found this pass by
   tracing `FormatMarkControls.tsx`'s own comment ("drawn from `canvas.css`'s own
   per-id colour table, which mirrors `marks.css`'s token choice for the SAME id") to
   its actual rules. A fourth place the same six-to-ten colour mappings are hard-coded.
5. `packages/core/src/deliverableExports.ts:734-764` (`PAGE_STYLE`) — the Hand off
   packet's OWN standalone HTML page embeds a literal-hex `<style>` mirror
   (`.w-mark-highlight-green{background:#d5e2d9}` etc.), because the packet is a
   self-contained file with no access to `warraq.css`'s tokens. **Not named in either
   corpus entry; found this pass.** This is the fact that makes `schema.ts:170`'s "one
   record, one look, three surfaces" claim currently false at the byte level: the
   third surface carries its own frozen copy of the CURRENT palette, not a live
   reference to it.
6. `packages/core/src/export.ts:325-337` (`EMAIL_HIGHLIGHT`/`EMAIL_COLOR`) — the
   Newsletter's `export.email-html` preset needs its own literal-hex maps for the SAME
   reason (email clients strip `<style>` blocks and CSS variables entirely — the file's
   own comment: *"a `var(--w-chart-1)` reaches an inbox as nothing at all"*). **Not
   named in either corpus entry; found this pass.** A sixth place.

**So the true file footprint for this feature is SIX files, not the three either corpus
entry names** (`warraq.css`, `textMarks.ts`, `marks.css`, `canvas.css`,
`deliverableExports.ts`, `export.ts`) — every one of the last three carries a literal or
near-literal copy of the swatch→colour mapping that a palette change must update in
lockstep, or the canvas, the picker, the Hand off page and an emailed newsletter will
show four different sets of colours for the same stored swatch name.

**A second, load-bearing reason to introduce dedicated tokens rather than expanding
`--w-chart-*` — found this pass, connecting the two most recent grounding passes.** The
pronunciation-reshaping grounding done the same day
(`pronunciation-reshaping-grounding-2026-08-22.md`) independently found that **the marks
ladder's anchor rungs (1–5) have already spent nearly the whole `--w-chart-*` budget**:
`--w-chart-1` is claimed by the find-hit accent, `--w-chart-5` is refused as verdict-red,
and the remaining four are already split across five anchored-record rungs (comment,
source-passage, screen-note, shot-passage, do-not-translate) via colour alone, pinned by
`marks.priority.test.ts`'s `LOWER_RUNGS`. **This is an independent, converging argument
for the corpus's own recommendation**: adding a yellow (or any new hue) to the SAME
`--w-chart-*` family the anchor ladder is already nearly out of room in would make an
already-tight budget tighter for a feature (the writer's own formatting) that has no
actual reason to share it — rung 6 is explicitly "a different kind of thing" from rungs
1–5 (`marks.css:288-299`'s own header comment). A dedicated `--w-highlight-*`/similar
family sidesteps both problems at once.

**NEW surface?** No new UI shape — `FormatMarkControls.tsx`'s split-button/grid-chip
picker (already precedent-checked and correctly formed per the corpus's first three
passes) is reused unchanged; only the DATA (swatch ids/labels/tokens) changes, across the
six files above.

**Open questions.** Fork 4 (same set for both marks, Google-Docs style, vs. two distinct
complete sets, Word style) — the corpus already recommends Google-Docs style for a
writing tool; presented as a fork here only because CLAUDE.md's grounding rule asks
forks to be presented, not silently resolved by a grounding pass. Exact hue values
(which specific yellow, which specific bright green, etc.) are a design/theme-token
decision, not a research gap — the corpus gives the reference RGB values (Word's
`WdColorIndex`, Word's ten Standard Colors) as the source material to pick from or
adapt to the studio's own paper/ink themes.

---

## Forks (presented, not decided)

**Fork 1 — A1: zero sections, or one blank section?** Scrivener's Blank template ships
ONE empty document, never zero; the studio's own `createDocument()` already handles zero
cleanly with no code change (`structureTemplate.filter(...)` on an all-`seed:false`
template naturally yields `[]`). Zero is the cheaper build (no new "what does one blank
section look like" question — no title, no role); one blank section is the closer
transcription of the strongest precedent (Scrivener) and gives the writer an immediate
place to start typing without first reaching for "Insert section." Neither choice
touches the shot-list grouping fix (already shipped, ADR 0058).

**Fork 2 — A2: template choice at creation (Scrivener) vs. a separate later "insert
structure" action (Final Draft)?** Creation-time fits the studio's existing
`newProjectOfType`/`addDocument` menu-row shape most directly (one more generated choice
at the same moment). A separate later action matches Final Draft's genre precedent more
closely (structure planning kept apart from the manuscript until deliberately moved in)
but has no existing "holding area" surface in this studio to land on — building one would
be a larger, currently-unscoped surface, and the studio's `structureTemplate` slots are
already inserted directly into the document, not into a separate planning space.

**Fork 3 — A3: name the neutral role "Chapter" or "Section"?** "Chapter" is closer to
book/long-form convention and reads well to a writer, but collides with the ALREADY
writer-facing "Chapter at {stamp}" meaning in Packaging's derived YouTube-chapters list
— a real ADR-0039-class collision this pass found unguarded. "Section" avoids that
collision, is consistent with Newsletter/Article's own existing `role: 'section'` usage,
but is self-referential (a Section's role called "Section"). A third option outside the
two the owner named — e.g. "Body" or "Content" (neither collides, neither is used
anywhere in the studio today) — is not researched here (out of the two names OPEN-
QUESTIONS.md's C-072 row actually poses) but is flagged as available if both named
options are judged unsatisfying.

**Fork 4 — B: one shared swatch set (Google Docs) or two distinct complete sets
(Word)?** The corpus's own synthesis recommends Google Docs' shared-set pattern as
simplest and most familiar for a writing tool; both are real, cited, defensible
precedents.

---

## ADR-0013 placement

Neither feature touches the workspace law (Navigator · Canvas/Lenses · Inspector ·
Shelf · Deliverables) or any container budget:

- **Seed structure / C-072** changes pack DATA (`structureTemplate`) and File-menu
  command rows (`commands.ts`) plus, depending on Fork 2, possibly one small new menu
  surface for the opt-in template choice — chrome, not a new workspace pane. The
  Inspector's Role dropdown (already shipped) needs no structural change, only a new
  option once the pack data exists.
- **Highlight/text palette** changes tokens and swatch data consumed by an EXISTING
  Canvas-rung-6 control (`FormatMarkControls.tsx`) — no new panel, no placement
  question.

---

## Guard obligations (both features)

- **`vocabulary.test.ts`** — Fork 3's chosen name should be added to `RESERVED` in the
  same commit, closing the "Chapter" gap this pass found regardless of which name wins
  (if "Section" is chosen, its collision risk is softer but the same guard entry
  documents the decision and the one meaning).
- **`precedents.test.ts`** — both features touch or create writer-facing surfaces
  (`FormatMarkControls.tsx` is not currently in the CENSUS or EXCEPTIONS list; a new
  template-choice surface from Fork 2 would need a `Precedent:` head-comment citing
  this spec and the two corpus entries it draws from).
- **`patterns.test.ts`** — if Fork 2 resolves toward a new picker control (rather than
  reusing the existing generated-menu-row shape), it must be built from the same
  declared interactive-pattern set (`TabStrip`, radio inputs, etc.), not a new hand-
  rolled chooser.
- **Feature Register** — C-072 and roadmap #7/#8 are all named rows already tracked in
  `OPEN-QUESTIONS.md` §A6 / the roadmap's Batch A; whichever `FR-U###` bookkeeping
  applies moves in the same commit as the build, per the standing rule.
- **`marks.priority.test.ts`** — the highlight/colour change does NOT touch this file
  (it governs rungs 1–5's anchor priority, not rung 6's writer marks) but a build
  should re-run it as a regression check given the shared-token-budget argument in B2.

---

## Elements with no real precedent found

None. Every element in both features resolved to a real, cited precedent (Scrivener,
Final Draft, Google Docs, Word, Notion) at either concept or code-mapping level in the
existing corpus; this pass's own contribution is the file:line mapping, the six-file
footprint for the palette (vs. three), and the two collision/budget flags (Fork 3's
"Chapter" word collision, and the cross-grounding chart-token-budget argument in B2) —
neither invents a UI form, both narrow the space the build brief must still decide.
