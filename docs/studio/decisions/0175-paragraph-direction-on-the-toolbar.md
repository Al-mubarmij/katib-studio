# ADR 0175 — Paragraph direction, on the toolbar

- **Status:** Accepted; its direction reaches section headings by ADR 0242 point 1 (2026-09-26); the same record of a
  paragraph also keeps which Arabic it is in and Do not check, and Enter, a copy and a paste carry all three, by ADR 0257 VD-18 (2026-12-24)
- **Date:** 2026-09-04
- **Authority:** owner, 2026-09-04: *"shouldn't arabic tools (at least some of them) be
  applicable to be on the toolbar!?"* ADR 0174 answered the first half of that question —
  six operations a writer runs — and named this as the second half: the one Arabic control
  that belongs on a toolbar rather than in a menu.
- **Grounding:** [`research/arabic-invocable-operations.md`](../research/arabic-invocable-operations.md),
  the discovery pass landed with ADR 0174.
- **Numbering:** 0175. Every remote ref was scanned with `git ls-tree` immediately before
  the commit and again before the push: 0001–0174 are all taken, with no gap.

## Context

Every paragraph in the studio rendered `dir="auto"` (`canvas/schema.ts`), and the writer
had no say. `dir="auto"` is the first-strong-character rule: the browser reads the
paragraph's first strongly-directional character and lays the whole paragraph out that
way. It is the right DEFAULT — every product in the grounding pass defaults to
content-based inference, and Word ships the same rule under the name "Context" — and it is
wrong often enough to need an override. An Arabic paragraph that opens with a Latin brand
name, a Latin quotation mark, or an English term in parentheses lays out left to right,
and nothing in the studio could say otherwise. For a bilingual writer that is a defect
with no workaround, and it is the reason the control exists in every product that ships
Arabic support at all.

It is also the ONLY Arabic control any of them puts on a TOOLBAR: Word's Right-to-Left /
Left-to-Right pair in Home ▸ Paragraph, Google Docs' **Paragraph direction** button, Apple
Pages' **Paragraph Direction** in the Format sidebar, LibreOffice's pair once CTL is on,
and InDesign's four independent scopes. Nothing else Arabic reaches a toolbar anywhere.

## Decision

**1. A paragraph carries a direction the writer set, or none.** `Section` gains
`paragraphDirections`. Auto is the ABSENCE of a span, never a third stored value, so a
document nobody has touched this way is byte-identical to one written before the field
existed — an old file, a new file and a round trip cannot be told apart. Clearing is
deleting the span, which is also the only way back to auto once a direction is set.

**2. It is stored as an OFFSET SPAN, not a paragraph index.** Three different paragraph
splitters live in this repository — `/\n{2,}/` in the canvas's `sync.ts`, `/\n\s*\n/` in
`export.ts` and `anchor.ts`, and the checks' own — and they disagree about a blank line
that holds spaces. An index would silently mean a different paragraph to each of them. An
offset means the same character to all three. Spans are normalised against the CANVAS's
ranges, the widest of the three, and every consumer asks which stored span CONTAINS its
paragraph's first character — so where a downstream splitter cuts one written paragraph
into two, both halves inherit the direction rather than half of them reverting to auto.
Everything reads through `readParagraphDirections`, the same tolerant posture `marksOf`
takes: a damaged, stale or hand-edited value reads as "no override" rather than throwing,
and a span pointing at a paragraph that no longer exists is dropped rather than clamped
onto the nearest one.

**3. Two buttons on the formatting toolbar, not one cycling control.** Word's Home ▸
Paragraph pair is the transcribed form, and Docs, Pages, LibreOffice and InDesign all ship
a control per direction too. They take a divider of their own, because they are the only
PARAGRAPH-level control on a bar that is otherwise about characters — Microsoft's own
grouping rule, which the bar's two existing dividers already follow. The glyphs are
lucide-static 1.40.0's `pilcrow-left` and `pilcrow-right`, transcribed verbatim (ISC) into
`shared/icons.tsx` like every other glyph on that bar. Pressing the direction a paragraph
already carries hands it back to auto — the studio's own second-press-goes-home rule.

**4. The same two acts are rows in Edit, beside the seven marks.** One command each, so
the button and the menu row cannot drift; `paragraphDirectionTransaction` and
`readParagraphDirectionState` are the one engine call and the one state read behind both.

**5. NO KEYBOARD CHORD, and the reason is evidence rather than caution.** Of the five
products that ship the control, Google Docs and Apple Pages ship none at all. Word's and
LibreOffice's SHARED pair is **Ctrl+Right Shift** / **Ctrl+Left Shift** — a Windows
RichEdit-control-level behaviour Word inherits rather than invented, with no macOS
equivalent and no way to be written in a menu label `formatShortcut` can print. The only
expressible pair, LibreOffice's **Ctrl+Shift+D** / **Ctrl+Shift+A**, is one product's own
and not a convention. A chord invented here would advertise a key with nothing behind it,
which is the exact lie `shortcuts.test.ts` exists to stop (A2d).

**6. The gate is a BODY PARAGRAPH in reach, not has-Arabic-content.** The document title
and a section heading are not paragraphs and carry no direction of their own, so the
control greys there. It deliberately does NOT gate on Arabic: a bilingual writer sets an
English pull-quote left-to-right inside an Arabic script as often as the reverse, and the
two directions are equal in this studio by law. This is the feature-availability rule
answered honestly — the real condition, not a project type and not a pack declaration.

**7. Every surface that lays the words out honours it.**

- **The canvas** renders `dir` on the paragraph node itself; the attribute rides the
  round trip and is part of the echo fingerprint, because a direction press changes no
  words at all and a signature that ignored it would let the guard swallow the press.
- **Print, PDF and .docx** go through `manuscriptBlocks`, whose one `push` now takes the
  override and lets it BEAT the Arabic-share reading — an override exists precisely
  because the detector got that paragraph wrong. `docx`'s `bidirectional` and the print
  sheet's `dir` both read that one flag, so all three surfaces were closed at once.
- **The hand-off page** emitted one `<pre dir="auto">` per SECTION, which reads the
  section's first strong character and lays every paragraph out that way — so a direction
  set on the third paragraph would have arrived at the recipient as nothing. A section
  carrying at least one override now emits one `<pre>` per paragraph, each with its own
  direction, and the paragraphs nobody set are inferred on their own words rather than on
  the section's first character. A section with no override is byte-identical to before.
- **The teleprompter and the preview** cut a section into SENTENCES, so the paragraph
  boundary would be gone by the time anything rendered it — on the one surface where a
  presenter has no time to notice a line laid out the wrong way. `AutocueLine` gains
  `dir`, resolved through the same collapsed-index map that already carries formatting
  marks, pronunciation guides and breath marks onto a line. It is chrome beside the words,
  never part of `text`, so the `.txt` file the presenter is emailed is byte-identical
  either way.

**8. The write funnel keeps it attached.** `updateSection` takes `paragraphDirections` in
its patch: given, it replaces; not given but the body changed, it remaps with the same
conservative common-prefix/common-suffix reading `remapTextMarks` uses (ADR 0035 §5). That
reading is weaker than a formatting span needs and exactly strong enough here, because a
direction span is only ever read by what CONTAINS its start and is re-cut to its paragraph
on every read — only the start has to stay inside the same paragraph, which a prefix/suffix
shift gives for every edit that does not delete the paragraph itself.

## Consequences

**The canvas is now the source of truth for where an override landed.** It supplies its
directions with its body on every patch, the same rule ADR 0035 §5 gave the marks and for
the same reason: it is the one place that knows which paragraph each one ended up on after
a split, a join or a paste, so the provider never falls back to the conservative remap for
an edit nothing had to guess about.

**Stated limit — a paragraph on auto is still inferred from its own section's first
character in the hand-off page**, wherever that section carries no override at all. Making
every hand-off page per-paragraph would be strictly more correct and would change the
output of every existing document; it is held back deliberately so this unit changes
nothing for a writer who never presses the buttons.

**Stated limit — decision 5 is a reading of the evidence, not a guard.** Nothing
mechanically stops a later unit binding Ctrl+Shift+D; `shortcuts.test.ts` would let it
through, because that chord is contested rather than universally dead. What stops it is
this ADR and the corpus entry it cites.

**ADR 0174's toolbar consequence is closed.** Its sentence — *"Looking for what real
products put on a TOOLBAR for Arabic found exactly one thing: per-paragraph direction …
it is its own unit and its own ADR, next"* — is this unit. What is still open from that
ADR is the third item, unchanged: the findings should offer their fix, which needs
`CheckFinding` to carry its span.

## Evidence

- `packages/core/src/paragraphDirection.ts` — the spans, the snapping, the lookup, the set
  and clear, and the remap.
- `packages/core/src/paragraphDirection.test.ts` — 20 cases, most of them about what a
  stored value is REFUSED.
- `packages/core/src/paragraphDirectionDocument.test.ts` — the write funnel, the `.ktb`
  file, the print/PDF/.docx blocks, the prompter lines and the hand-off page.
- `apps/studio/src/app/paragraphDirectionCommands.test.ts` — the two rows against the real
  registry: the menu path, the second-press-goes-home run, the greyed sentence, no chord.
- `apps/studio/src/pages/editor/canvas/FormattingToolbar.test.tsx` — the pair's place in
  the bar's order, its own divider, `aria-pressed`, and the greyed state in the arrow order.
- `apps/studio/src/pages/editor/canvas/canvas.dom.test.ts` — the press on a real page: one
  paragraph set, its neighbour untouched, not one character of the writing moved.
