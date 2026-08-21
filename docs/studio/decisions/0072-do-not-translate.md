# ADR 0072 — Do-not-translate: an exact-phrase "keep as-is" mark (LEX-037)

- Status: accepted
- Date: 2026-08-22
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LEX-037**, the last item — the
  heaviest, built with care; this closes the wave-1 build set)
- Supersedes / relates: extends ADR 0025 (the anchored-record family) and its addendum
  (the anchored shot list), ADR 0019 (durable ranges detach visibly), ADR 0054 (the marks
  ladder and click-opens-the-record), ADR 0053 (translations by section) and ADR 0021 (the
  packet builder revision); follows ADR 0004 (honest labelled values, no lock icons or
  colour verdicts), ADR 0002 (feature availability is pack data) and ADR 0039 (one word,
  one thing).

## Context

The writer needs to mark a passage — a brand, a legal name, a quotation — "keep as-is /
do not translate," so a translator keeps it verbatim rather than translating it. The web's
own conventions all mark a SPAN and keep it verbatim: HTML `translate="no"`
(<https://www.w3.org/International/questions/qa-translate-flag>), XLIFF's inline
`translate="no"` on a `<unit>`/`<group>`/`<mrk>`, and Weblate's `read-only` segment (the
source shown to the translator, the target non-editable)
(`research/translator-notes-and-non-translatables.md`, "Do-not-translate").

The owner fixed the grain during the phase grounding: **EXACT PHRASE**, not whole-section
(a brand name is a phrase; that is exactly what `translate="no"` marks). At that grain the
studio already has the machinery — the durable `RangeAnchor` a comment, an exact source
link, a screen note and a shot row all ride — so a do-not-translate mark is not a new
mechanism but a fifth member of that anchored family. That is also why it is the heaviest
item in the wave: a new anchored record touches every lifecycle path the family has.

## Decision

Add a **do-not-translate** anchored record, mirroring `ScreenNote`/`ShotRow` exactly.

1. **Model — the fifth anchored kind, on `Deliverables`.** `DoNotTranslate = { id, anchor:
   RangeAnchor, createdAt }` on `Deliverables.doNotTranslate?` (`documentDeliverables.ts`).
   It carries only its anchor — the phrase is `anchor.quote`, never a field, so it cannot
   drift and it detaches visibly when the line is rewritten (ADR 0019). No hand-typed
   fields, so it is never blank and never residue. It lives on `Deliverables` (not directly
   on the document) because that is where the shot-row/screen-note lifecycle already bundles
   its Cut slice/restore and Duplicate/import remint — putting it there reuses those exact
   funnels rather than a second copy of them.

2. **Every lifecycle path the family has, mirrored — not re-invented.** Tolerant read in
   `deliverablesOf` (`readDoNotTranslate`, id + anchor dedup, a damaged field reads as none);
   `isDeliverablesEmpty`; capture in `document.ts` (`createDoNotTranslate`, through the one
   `captureDurableTextRange`, refusing an unknown section / collapsed range / duplicate id);
   re-anchor in `updateSection`'s one funnel (`reanchorDoNotTranslateForSection`); the Cut
   move (`removeDoNotTranslateForSection` in the `removeDeliverablesForSection` chain, and
   `sliceDeliverablesForSection`/`restoreDeliverablesForSection` all-or-nothing on any id
   clash); `.ktb` validation (`parseDeliverables` validates the anchor like a screen note's —
   an attached anchor claiming the wrong phrase is refused) and identity claiming
   (`claimDoNotTranslateIdentity`, in the documents, versions and cuts loops); Duplicate/import
   remint (`remapDeliverables` re-mints the mark and anchor ids and re-points the section).

3. **Surfaces — all shipped, no new control type.**
   - **Selection route:** an Insert menu row and a right-click row — `edit.addDoNotTranslate`,
     labelled **"Keep as-is (do not translate)"** — beside "Add comment" and "Link source
     passage" (it attaches to the selection without changing it). Marking leaves the writer
     in the script with one sticky "Open it" notice (ADR 0050's posture), the `addShotRow`
     shape.
   - **Canvas voice:** a fifth rung on the marks ladder (ADR 0054) — a **dashed underline in
     `--w-chart-4`**, clickable through the ONE decoration builder the paint uses, so a click
     opens the mark's home. The three underline STYLES are spent (solid = source link,
     dotted = screen note, dashed = shot passage; wavy is refused), so a fifth underline
     shares the dashed style and is told apart by COLOUR: `--w-chart-4` is the one categorical
     token no underline had claimed (not `--w-chart-1`, the find ring; not `--w-chart-3`, the
     shot passage; not `--w-chart-5`, a red that reads as a verdict). It is the LOWEST
     underline rung, so on a span it shares with a higher underline the higher one draws — the
     full collision lattice (pairs, triples, the quad, and every find-current combination) is
     stated at compound specificity, pinned in `marks.priority.test.ts`. A View ▸ Marks row
     **"Kept as-is"** shows/hides it. The "kept as-is" look is a labelled dashed line plus a
     plain reference — never a padlock or a warning colour (ADR 0004).
   - **Translations grid:** a paragraph with do-not-translate marks LISTS them beside its
     pair as **"keep verbatim: …"**, each phrase carrying a bare remove control (the grid is
     the mark's one home). This is Weblate's read-only-segment shape — the source shown, kept
     as-is, a reminder not an editor — because a textarea cannot protect an inline span; the
     studio deliberately does NOT invent a rich protected-span editor. Clicking the mark's
     canvas underline opens the Translations grid.

4. **Hand-off and captions — carried through verbatim.** `editorHandoffHtml`/
   `handoffSectionHtml` name each kept passage `“…” [kept as-is]` under its section (a plain
   `.note` line, no lock, no colour). `translationCaptionsText` keeps a do-not-translate
   phrase verbatim where the studio owns the whole output: a section with no translation yet
   emits its do-not-translate phrases' SOURCE text into that language's captions (a brand
   reads the same in every language), while a translated section uses the writer's own text
   unchanged — the translator kept the phrase, and the studio never machine-weaves words into
   the writer's sentence (ADR 0004). The honest limit — at exact-phrase grain with an
   independent per-section translation string there is no span alignment to weave into — is
   stated rather than pretended.

5. **`PUBLISH_BUILDER_REVISION`.** The hand-off and caption bytes change, so the revision
   moves per ADR 0021 §5 (it must change whenever behaviour changes). LEX-036 had already set
   it to `'2026-08-22'` earlier the same day, so this SECOND same-day change takes a suffix:
   **`'2026-08-22b'`**.

6. **Availability is pack data (ADR 0002).** The do-not-translate action is offered only where
   the project type declares a **translations** node — the real condition, since the mark is a
   translation aid — read off the deliverables profile, never hardcoded to appear everywhere.

## Consequences

- The anchored family is now five kinds through one set of lifecycle funnels; a sixth would
  add its own record and extend the same funnels, not a parallel mechanism.
- The label **"Keep as-is (do not translate)"** introduces no vocabulary collision (it holds
  none of `reel`/`thread`/`youtube`), so `vocabulary.test.ts` needs no new reserved-word row.
  Reserving "translate" was rejected: it would flag every existing translation surface.
- The View ▸ Marks row and the chooser kind label are the studio's universal word **"Kept
  as-is" / "Keep as-is"**, hardcoded like the "Comments" and "Source links" rows rather than
  read from a per-deliverable pack node, because a do-not-translate mark is a studio-wide
  concept, not a deliverable node with a configurable pack label.
- The marks-ladder collision lattice grew from three underline kinds to four, which is the
  combinatorial cost of a fifth anchored underline; it is fully pinned by the guard so file
  order can never decide a co-resident winner.

## Alternatives considered

- **A double underline instead of a second dashed one** — would keep every anchored kind a
  distinct treatment, but the owner-grounded spec named a dashed underline told apart by
  colour, and `--w-chart-4` (a fill token, no underline uses it) gives a clean colour split.
- **A rich protected-span editor in the grid** — rejected: no surveyed tool ships one at this
  data model, and a textarea cannot protect an inline span; Weblate's read-only reminder is
  the shipped, honest form.
- **Storing the mark directly on the document (like comments)** — rejected: it would need its
  own Cut slice/restore and remint path wired separately into the Cut orchestration, where
  `Deliverables` already bundles all three for the shot-row/screen-note family.
