# Seeded section templates at creation, and per-section "roles"

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** does imposing a fixed Hook · Context · Payoff beat · CTA skeleton on every new Script (each with a `role`) match how real tools handle structure at creation, and do those roles DRIVE anything? **Part A (web):** "start blank, templates opt-in" is the cross-tool standard — Google Docs, Word, Scrivener, Notion, iA Writer and Final Draft all start blank or make structure an explicit choice; **no surveyed general tool stamps a fixed skeleton on every new document**, so the imposed skeleton is the real divergence. The Hook/Setup/Payoff/CTA CONTENT is genuine YouTube convention (not personalization) but lives in opt-in templates and varies by video kind. A per-section type CAN be load-bearing — **Scrivener's Section Types drive compile formatting** — but there it is writer-assigned on a blank base and drives OUTPUT, neither of which the studio's role does. **Part B (code):** the seed is `formats.ts:34-54` → `document.ts:540-547`; the ONLY behavioral consumer of `role` is repurpose slot-matching (`derivedDocument.ts:140-160`, and even there removal is lossless — words fall to the body slot); the sponsor note (`PackagingView.tsx`) and promise-strip hook (`packaging.ts:693`, first-section fallback) are display-only; everything else is a label or a data round-trip. **Nothing gates, scores or computes an output from a role.** Seeded titles are baked-in English copies of the label with no i18n layer. Seeding fewer/no sections is structurally safe (optional-chaining guards throughout, an "add a section" primitive exists); the "empty groups in a new shot list" the owner named are a direct product of the seed. Checked 2026-08-20.

_Checked 2026-08-20 (audit pass for the de-personalization program: does the studio's habit of
seeding a fixed Hook · Context · Payoff beat · CTA skeleton into every new "YouTube video" Script,
each section carrying an optional `role`, match how real writing/scripting tools handle structure at
creation — and do those roles DRIVE anything, here or anywhere?). Reuse this before searching the
web; add to it — with a new date — when a claim here is re-verified or extended._

_This is the STRUCTURE-AT-CREATION question. The project-type SET question is in
[creator-content-types-and-project-axes.md](creator-content-types-and-project-axes.md); the shot-list
granularity question is in [shot-lists-av-scripts-and-paper-edits.md](shot-lists-av-scripts-and-paper-edits.md).
This does not repeat either — it answers "should a new document be born with a fixed section skeleton,
and is a per-section role/type a real, load-bearing thing."_

## The question, in one line

A new **YouTube video** project seeds a Script whose sections are fixed: **Hook · Context · Payoff beat ·
CTA** (a fifth, **Sponsor read**, is declared but `seed: false`). Each seeded section also carries a
`role` id. Is imposing that skeleton on every new document the norm, is "start blank / opt-in template"
the norm, and does the per-section role decide/compute anything?

## PART A — What real tools do (web, dated 2026-08-20)

**Verdict on the default: CONFIRMED that "start blank, templates opt-in" is the dominant convention
across general writing and scripting tools. No surveyed general-purpose tool imposes a fixed section
skeleton on every new document. The studio's imposed skeleton is a genuine divergence from that norm.**

- **Google Docs & Microsoft Word — blank is the default; templates are a separate deliberate choice.**
  Docs' "Start a new document" offers **Blank** as the primary action; a template is `File ▸ New ▸ From a
  template` from a gallery. Word's default new document is the essentially-empty **Normal** template; other
  templates are chosen from the gallery. ([Google Docs Editors Help — Use templates](https://support.google.com/docs/answer/148833);
  [Zapier — create a Google Docs template](https://zapier.com/blog/create-google-docs-template/);
  [Ballyhoo — default styles in Docs and Word](https://ballyhoo.co.uk/setting-default-styles-in-google-docs-and-word/))

- **iA Writer & Ulysses — the blank page IS the philosophy.** iA Writer is "extremely opinionated" about
  hiding everything except "a pristine page and the words you fill it with"; neither seeds structure into a
  new sheet/file. These are the start-blank extreme. ([Masalar — iA Writer vs Ulysses](https://mariusmasalar.me/in-search-of-the-perfect-writing-environment-ia-writer-vs-ulysses-358c95d07bd5))

- **Scrivener — the base project is BLANK; structure comes from CHOOSING a template at project creation.**
  The Blank template ships only the three undeletable folders (Draft, Research, Trash) plus **one empty
  document** in the Draft. Named templates (Novel, etc.) add structure, and the writer picks the template
  when creating the project — it is opt-in, not imposed. ([Literature & Latte — custom templates](https://www.literatureandlatte.com/blog/how-to-create-and-use-custom-document-templates-in-scrivener);
  [Scrivener for Dummies — default new document type](https://www.oreilly.com/library/view/scrivener-for-dummies/9781118312469/a9_24_9781118312469-ch16.html))

- **Final Draft — a new script is a BLANK page; structure templates are opt-in AND live on a separate
  surface.** Structure frameworks (Save the Cat, Hero's Journey, Story Circle) are reached only via
  `File ▸ New From Template ▸ Structure`, and they populate the **Beat Board / Outline Editor**, kept
  deliberately separate from the script pages until the writer moves them in. Structure is never forced
  into the manuscript. ([Final Draft — Building Screenplay Structure](https://www.finaldraft.com/learn/building-screenplay-structure/);
  [Final Draft — the Beat Board](https://www.finaldraft.com/blog/how-to-use-final-draft-the-beat-board))

- **Notion — new pages are blank; the answer to the blank-page problem is OPT-IN templates + onboarding,
  not a forced skeleton.** Notion's own product-strategy writeups describe pre-loading templates based on
  what the user says they want during onboarding — a chosen/suggested template, never a fixed structure
  stamped on every page. ([How Notion solved the blank-page problem](https://wyndomb.medium.com/how-notion-solved-the-blank-page-problem-686b2e73ae57))

**Verdict on the CONTENT of the skeleton: the Hook · (Context/Setup) · Payoff · CTA shape is a REAL,
widely-cited YouTube-scripting convention — it is NOT owner personalization.** Creator-education sources
independently give the same spine: "hook (5–10s) → intro → body sections → CTA," "Hook, Setup, Sections,
Payoff, CTA." So the owner's "not language-agnostic / distracting" critique is about the IMPOSITION and the
LABELS, not about the shape being made up. BUT the same sources treat it as a **template you copy** and note
that **different video kinds use different structures** (tutorial vs review vs vlog vs short) — which is
exactly the owner's "not followed by everyone." ([vidIQ — write a YouTube script](https://vidiq.com/blog/post/write-youtube-video-script/);
[Fourthwall — how to write a YouTube script](https://fourthwall.com/blog/how-to-write-a-youtube-script);
[StudioBinder — script writing on YouTube](https://www.studiobinder.com/blog/script-writing-on-youtube/))

**Verdict on a per-section ROLE/TYPE that DRIVES output: it is a real professional concept, and Scrivener
is the load-bearing precedent — but it is assigned by the writer on a blank base, and it drives FORMATTING,
which the studio's role does not.** Scrivener's **Section Types** are matched at compile to **Section
Layouts** that control heading formatting, page breaks and output styling per type; the writer assigns them
(Introduction, Chapter, Appendix…) via the inspector, and can define their own per project. This is the one
clear case where a per-section type genuinely COMPUTES/decides an output. Final Draft's beats and structure
points, by contrast, are navigational/outline labels — they do not gate or compute. ([Literature & Latte —
Section Layouts for compile](https://www.literatureandlatte.com/blog/using-section-layouts-to-compile-your-scrivener-project);
[Bela Lampert — Section Types for compiling](https://www.belalampert.com/2021/11/how-to-use-section-types-for-compiling-in-scrivener/))

Two things the Scrivener precedent settles for THIS studio: (1) a per-section type CAN be legitimate and
load-bearing, so "roles are inherently wrong" would be too strong; (2) the way it earns its keep there is by
DRIVING OUTPUT FORMATTING and being writer-assigned on a blank base — neither of which describes the studio's
current roles.

**Language:** Scrivener's Section Types are project-defined strings (localizable, writer-authored). The
studio's roles are `id` + hard-coded English `label`, and the seeded section's *title* is a **copy** of the
English label baked into the document at creation — see Part B.

**Best-practice synthesis:** starting a general document with a forced fixed skeleton is NOT the standard —
blank-default with opt-in templates is. A per-section role/type is defensible ONLY when it does real work
(Scrivener: output formatting) and is put there by the writer, not stamped on birth.

## PART B — What roles/sections actually drive in THIS codebase (file:line, 2026-08-20)

**Where the seed comes from.** `packages/packs/src/formats.ts:34-54` — `LONG_VIDEO_FORMAT.structureTemplate`
is `[hook "Hook", context "Context", payoff "Payoff beat", sponsor "Sponsor read" (seed:false), cta "CTA"]`.
A **YouTube video** project (`packages/packs/src/projectTypes.ts:240`) seeds its Script with NO explicit
`content`, so the Script is minted by `createDocument(format)` → `packages/core/src/document.ts:540-547`,
which takes every slot with `seed !== false` and emits one Section per slot with `role: slot.role` and
`title: slot.label`. **Result: four empty sections titled Hook / Context / Payoff beat / CTA, each stamped
with its role id.** Sponsor is excluded (already opt-in). The `title` is a literal copy of the English
`label` — there is no localization layer anywhere in the repo (grep for i18n/intl found only `Intl.Segmenter`
and `RelativeTimeFormat`; no message catalog, no translation of pack labels). So an Arabic writer's new
Script is born with four English section titles frozen into the document data.

**What `section.role` actually drives — the complete list of consumers:**

1. **Repurpose slot-matching — the ONE real behavioral consumer (N9 / ADR 0038).**
   `packages/core/src/derivedDocument.ts:140-160`: `File ▸ Add document from Script` maps a source section
   into a target Format's slot when `slot.role === section.role` (the shared `hook`/`cta` ids let the
   script's hook land in a thread's hook and its CTA in the closing post). **If roles were removed:** every
   source section falls to the target's single repeatable "body" slot (`bodyIndex`, line 148) — nothing is
   lost, the derived document still contains all the words, they are just piled into the body instead of
   pre-sorted into hook/cta. Behavior changes; capability does not.

2. **Sponsor read note — a DISPLAYED sentence, gates nothing (ADR 0026/0024).**
   `apps/studio/src/pages/editor/packaging/PackagingView.tsx:156-159, 306-311`: filters sections with
   `role === 'sponsor'` to print "This script marks N sponsor reads: … The disclosure belongs in those
   spoken words." It is a plain statement, never a gate, and the FTC disclosure line is a separate Packaging
   button independent of the role. Sponsor is already `seed: false` (opt-in). **If removed:** the note can no
   longer count sponsor sections; the disclosure button and its FTC text are untouched.

3. **Promise-strip hook — DERIVED display with a first-section fallback (ADR 0024).**
   `packages/core/src/packaging.ts:692-693`: `videoPromise` uses `sections.find(role==='hook') ??
   sections[0]` to show the script's opening line on the promise strip. **If removed:** it always uses the
   first section — which for a top-loaded script is the same section. Cosmetic.

4–N. **Everything else is a displayed label or a data round-trip, not a decision:**
   - `apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:250-257` — the "HOOK" marker beside a heading, and
     it is suppressed when the title equals the role label, so **a freshly-seeded section shows NO marker**
     (title "Hook" == role "hook"). The visible clutter in a new doc is the four empty HEADINGS, not the role.
   - `apps/studio/src/pages/editor/{SkimView,ReelsLens,CoverageView}.tsx`, `projectTreeModel.ts:547` — role
     shown as a label in lenses/tree.
   - `apps/studio/src/pages/editor/InspectorTab.tsx:119-120, 1174-1205` — the Role dropdown; the writer can
     set any role or "No role" freely. Roles are fully optional and editable post-hoc.
   - `packages/core/src/export.ts:143` — autocue header is `title.trim() || role?.trim() || ''`; role is only
     a fallback when the title is empty, and uses the raw id, not the label.
   - `packages/core/src/deliverables.ts:211-236` — `structureProjection`/`reelsProjection` emit `role` into
     the Production Packet JSON. Nothing reads it back to decide (`deliverables.ts:328` is the only caller and
     it just emits the artifact).
   - `packages/core/src/shortDocument.ts:83-89, 120` — `promoteShort` reads `structureTemplate[0]` positionally
     for the opening slot's label; role is copied if present but the code is positional, not role-keyed.
   - `packages/core/src/lineage.ts:231`, `ktb.ts:602-603`, `canvas/{schema,sync,patch}.ts` — role is carried
     through coverage entries, `.ktb` archives and the ProseMirror node attr for rendering the marker. Pure
     persistence/round-trip.

**Nothing gates, validates, scores, branches on, or computes an OUTPUT from a role** (contrast Scrivener,
where the type picks the compile layout). The only place a role changes bytes is repurpose slot-matching
(#1), and there it changes ARRANGEMENT, never presence.

**What would break under the two changes the owner is weighing:**

- **(1) Seed NO sections (or one empty section).** Structurally safe. Every seeded-section consumer degrades
  gracefully: `sections[0]?` / `?? null` guards are used throughout (`packaging.ts:693`, `tension.ts:94`,
  `deliverables.ts:516`), an "add a section" primitive exists (`document.ts:1934`), and the ProseMirror canvas
  is a continuous editable page that accepts typing into a bare document. The visible effect the owner named —
  "four empty groups cluttering a new shot list" — is a direct consequence of the seed: the shot list
  (ADR 0025 addendum) groups by section, so four seeded sections = four empty groups. Seeding fewer/none
  removes them. `helpContent.ts:811` surfaces "Its structure starts from N sections" — cosmetic, would read 0/1.
  No ADR requires a document to be born non-empty.

- **(2) Remove roles, or make them optional/neutral.** They are ALREADY optional and writer-editable
  (Inspector dropdown, `seed: false` on sponsor). Removing them entirely would touch three features, all
  softly: repurpose (#1) loses hook/cta pre-sorting (still lossless), the sponsor note (#2) loses its count,
  the promise-strip hook (#3) falls back to the first section. ADR 0026 (sponsor/promise) and ADR 0038
  (repurpose) are the dependents; neither is broken, each is degraded to a simpler behavior. The role
  MECHANISM is data (ADR 0002), so keeping the mechanism while seeding fewer/no default roles is the
  cheapest path and breaks nothing.

## Honest verdict

- **The imposed fixed skeleton on every new Script is the real divergence** — blank-default / opt-in-template
  is the cross-tool standard (Docs, Word, Scrivener, Notion, iA Writer, Ulysses, Final Draft all start blank
  or make structure an explicit choice). The owner's instinct here matches the standard.
- **The skeleton's CONTENT (Hook/Context/Payoff/CTA) is genuine YouTube convention, not personalization** —
  but conventions like this live in **opt-in templates**, and vary by video kind, which is precisely why
  imposing one on every project is the part that is off-standard.
- **The roles are near-inert here.** They are a real professional concept (Scrivener proves a per-section type
  can be load-bearing), but in THIS studio they drive one lossless arrangement (repurpose) plus two display
  strings; they gate/compute nothing and degrade gracefully. "Nothing gets decided based on whether a section
  is a hook" is **essentially correct** as the code stands — the single exception is where a script is
  repurposed into another format, and even there the effect is tidier placement, not a decision.
- **English-only is accurate and structural:** seeded titles are baked-in English copies of the label with no
  i18n layer, so the skeleton is not language-agnostic and cannot become so for already-created documents.

## Found along the way

- **Notion's blank-page product strategy is a citable model for the "empty state without paralysis" problem**
  if the studio ever wants a middle path (offer/suggest a structure rather than impose one):
  onboarding-driven template suggestion, opt-in. ([wyndomb/Medium](https://wyndomb.medium.com/how-notion-solved-the-blank-page-problem-686b2e73ae57))
- **Final Draft keeps structure on a SEPARATE surface (Beat Board / Outline Editor) from the manuscript
  pages** — a precedent for "let the writer plan structure without stamping empty sections into the script,"
  echoing this repo's own shot-list finding that planning artifacts should not force manuscript shape.
  ([Final Draft — Beat Board](https://www.finaldraft.com/blog/how-to-use-final-draft-the-beat-board))
- **Scrivener lets a folder carry a "default new subdocument type"** — a per-container structure default that
  is still writer-configured, not globally imposed; a model if roles are ever kept but made per-project data.
  ([Scrivener for Dummies](https://www.oreilly.com/library/view/scrivener-for-dummies/9781118312469/a9_24_9781118312469-ch16.html))

## Extended 2026-08-22 — the P9 build grounding: code mapping, and a word-collision flag

This entry's verdict did not change; this pass (Phase 9's batched grounding) adds the
file:line mapping the build needs and two findings neither Part A nor Part B named. Full
spec: [`p9-grounding-2026-08-22.md`](../../_archive/2026-09-11/p9-grounding-2026-08-22.md).

- **The mechanism for "seed blank" already exists and needs no new field**:
  `SectionSlot.seed?: boolean` (`packages/core/src/types.ts:64`) is already the per-slot
  opt-in switch (the Sponsor-read slot already uses it), and `createDocument()`
  (`document.ts:539-562`) already produces `sections: []` cleanly when every slot in a
  Format's `structureTemplate` is `seed: false` — flipping Hook/Context/Payoff/CTA to
  `seed: false` is a data-only change with no code to write for the "blank" half.
- **C-072 (a neutral "Chapter"/"Section" role) is the same one-slot-addition mechanism**,
  and it surfaces a live word-collision this entry's Part B never checked: "Chapter" is
  ALREADY writer-facing in this studio, for an unrelated concept — `derivedChapters()`
  (`packaging.ts:446-608`) computes the YouTube-description chapter-timestamp list,
  shown to the writer as `aria-label="Chapter at {stamp}"` (`PackagingView.tsx:391`).
  Neither "Chapter" nor "chapters" is in `vocabulary.test.ts`'s `RESERVED` list today, so
  a new role also called "Chapter" would give the word a second, unguarded meaning —
  exactly the ADR-0039 failure shape (the N9 Thread/Threads collision), just not yet
  caught by the guard. "Section" avoids this specific collision (and matches
  Newsletter/Article's own existing `role: 'section'`) but is self-referential. Presented
  as a fork for the owner in the P9 spec, not decided here.
- **The empty-groups half of roadmap #7 is now shipped and out of scope** (ADR 0058, "the
  empty groups die") — its own Consequences section states plainly: "Roadmap #7 loses its
  folded-in empty-groups half and re-scopes to seeding alone." This entry's Part B still
  describes the pre-ADR-0058 shot list; the seeding question above is what remains.
