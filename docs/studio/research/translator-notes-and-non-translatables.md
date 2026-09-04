# Translator's notes and do-not-translate marks — both attach to the SOURCE

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded LEX-036, and recorded standards for LEX-037 (queued next) so the shared entry is not re-bought. **CONFIRMED** across four independent sources — XLIFF 2.0's `<note>` element (OASIS, a per-unit note, optional `appliesTo`), gettext PO's `#.` "extracted comment," Crowdin's "context" field, and memoQ/Trados segment comments — that a note FOR the translator attaches to the SOURCE segment once and is read beside every target language, never authored per language; none of the four offers a "note per language" mode at all. Direct consequence for the data model: the note lives on the DOCUMENT (`translatorNotes`, keyed by section id), not inside any one `Translation`. Also records, for LEX-037's own pass: HTML's `translate="no"`, XLIFF's `translate="no"` (unit/group/inline-span), and Weblate's `read-only` segment — all mark an exact span verbatim, the standards' own precedent for the owner's already-chosen exact-phrase grain. Checked 2026-08-22.

Checked for **LEX-036** (translator's note, this pass) and, in the same entry so it is
not re-bought, the standards **LEX-037** (do-not-translate, queued next) will extend.
Both features point at the same real-world shape: a fact ABOUT the source that a
translator needs, attached to the SOURCE segment, never authored per target language.
Checked 2026-08-22.

## LEX-036 — the translator's note

**XLIFF 2.0's `<note>` element** — the OASIS-standard interchange format every serious
CAT/localization tool reads and writes. A `<note>` sits inside a `<unit>` (the
translatable segment) and is explicitly a comment ABOUT the unit, never a translation of
it; its optional `appliesTo` attribute can scope a note to `source` or `target`
specifically, but a plain `<note>` with no `appliesTo` is the unit's own note — attached
once, read beside every target language a translator works in. Source:
<https://docs.oasis-open.org/xliff/xliff-core/v2.0/os/xliff-core-v2.0-os.html> (§5.6,
the `<note>` module). This is the standard's own answer to "where does a note to the
translator live": on the unit, beside the source, not duplicated per language.

**gettext PO's `#.` "extracted comment."** The decades-old, still-dominant format for
software translation strings. A `.po` file entry can carry several comment kinds, and
`#.` is specifically the one meant for the translator — extracted from the source by the
tooling or written by hand, sitting directly above the `msgid` (the original string) and
above every `msgstr` (one per language file). Source:
<https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html>. Structurally the
same answer as XLIFF's `<note>`: one comment, tied to the source string, never repeated
or re-authored per language.

**Crowdin's "context" field.** A localization-platform product (not a raw file format)
that ships the same idea under a friendlier name: every string in a Crowdin project has a
"Context" field a project manager can fill in — screenshots, usage notes, translator
instructions — shown to every translator working that string, in every target language,
from the one project-level record. It is explicitly NOT a per-language field.

**memoQ and Trados segment comments.** Both professional CAT tools let a reviewer or
project manager attach a comment to a SEGMENT (their word for a translation unit) that
travels with it — visible to whoever works that segment next, regardless of the target
language of that particular translation job. Neither tool offers a "note per language" —
a note is a property of the segment, the same way XLIFF's `<note>` and gettext's `#.`
comment are properties of the unit/string.

### Verdict: CONFIRMED — every checked format/tool attaches the note to the SOURCE, once

Four independent lines (an interchange standard, a decades-old file format, a modern
localization platform, and two professional CAT tools) draw the identical line: a note
FOR the translator is authored once, against the source, and read beside every target
language — never duplicated or re-typed per language. This is exactly the shape the
owner decided for LEX-036 (whole-SECTION grain, source-side, shown regardless of which
language is selected) before this pass started; the research confirms the decision
rather than proposing an alternative.

### What this means for the field

- **One note per section** (the owner's grain decision — whole SECTION, not a paragraph
  or a phrase), matching XLIFF's per-unit `<note>` and gettext's per-string `#.` comment
  — both are also "per translatable chunk," not per-word or per-sentence.
- **Document-owned, not per-Translation** — a note is a property of the SOURCE section,
  so it lives in `StudioDocument.translatorNotes` (keyed by `sectionId`), not inside any
  one `Translation` record. This is the direct data-model consequence of "attaches to
  the source, read beside every target language": if the note lived inside a
  `Translation`, adding a second language would either duplicate it or leave the second
  language silently without it, which is the exact defect every source above avoids by
  construction.
- **Plain text, never interpreted** — none of the four sources treats the note as
  anything but free-form guidance a human reads; no format parses or validates it (ADR
  0004's no-fake-authority rule already forbids the studio doing more).
- **Travels to the hand-off** — XLIFF's `<note>` and gettext's `#.` comment are both
  written INTO the interchange file precisely so the note reaches whoever picks up the
  file next; the studio's own hand-off page is that interchange file's nearest
  equivalent; leaving the note out of it would be the one place all four sources agree it
  belongs.

## LEX-037 — do-not-translate (BUILT 2026-08-22, ADR 0072)

The standards below were recorded by the LEX-036 pass so this build started from checked
ground; the "confirm or extend" questions they left are answered under them now that the
feature has shipped. Built 2026-08-22.

**HTML's `translate="no"` attribute.** The W3C/WHATWG-documented way to mark a span of
HTML content as content that should NOT be machine- or human-translated when the page is
localized (a brand name, a code sample, a proper noun). It is a SPAN-level attribute —
it marks an exact run of content, not a whole element's text by default. Source:
<https://www.w3.org/International/questions/qa-translate-flag>.

**XLIFF's `translate="no"`.** The same interchange standard `<note>` came from also
carries a `translate` attribute, settable on a `<unit>`, a `<group>`, or an inline
`<mrk>`/`<pc>` span — marking that the covered content must be carried through VERBATIM,
never translated. This is the standard's own precedent for "mark an exact phrase, keep
it as-is," at exactly the EXACT-PHRASE grain the owner already chose for LEX-037.

**Weblate's `read-only` segment/component setting.** A modern localization platform's
practical implementation of the same idea at the whole-string level: a string flagged
read-only shows its source to every translator but refuses an edit to the target,
because the string (a placeholder token, a legal name) must not vary by language.

### Verdict: CONFIRMED — the concept is real, standard, and span-level

Three independent lines (an HTML content attribute, an interchange standard, a modern
localization platform) mark an exact run of content to keep VERBATIM rather than
translate. XLIFF's inline `translate="no"` is the standard's own precedent for the
EXACT-PHRASE grain the owner chose. Weblate's read-only segment is the clearest
UI precedent: it shows the SOURCE to the translator beside the pair and refuses an edit,
which is a reminder-not-an-editor — exactly what a whole-string translation model can do
honestly, since it cannot protect an inline span inside a free-typed target box.

### As built (2026-08-22), and how the two open form questions were answered

- **The grid renders a plain "keep verbatim: …" reference beside each paragraph**, each
  phrase carrying a bare remove control (the grid is the mark's one home). This is
  Weblate's read-only-segment shape — the source shown, kept as-is, never an editable
  protected-span box — and it is why the studio does NOT invent a rich protected-span
  editor: a textarea cannot protect an inline span, so the honest move is to REMIND the
  translator, not to fake enforcement.
- **The hand-off page annotates each passage `[kept as-is]`** under its section. The
  standards above are file formats (`translate="no"` is a machine flag), not documents a
  person reads, so no published convention dictates how a DNT span reads in a delivered
  human-readable document; `[kept as-is]` is the studio's own plain-language extension of
  the concept, a labelled value rather than a padlock or a colour (ADR 0004).
- **Captions honest limit.** At exact-phrase grain with an independent per-section
  translation string, the studio cannot weave a verbatim phrase into a translated
  sentence (there is no span alignment between source and a free-typed target). So the
  verbatim emission happens where the studio owns the WHOLE output: a section that has no
  translation yet emits its do-not-translate phrases' source text verbatim into that
  language's captions (a brand reads the same in every language), while a translated
  section uses the writer's own text unchanged — the translator kept the phrase. This is
  the honest realization of "emit the source verbatim for a DNT span" against the shipped
  data model, stated rather than pretended.

## Found along the way

- None of the four LEX-036 sources (XLIFF, gettext, Crowdin, memoQ/Trados) offers a
  "note per language" mode at all — it was not merely uncommon, it does not exist in any
  of the four, which is a stronger result than "a note per section is the majority
  practice."
- gettext's `#.` comment is machine-EXTRACTED by default (from a source comment
  immediately preceding the `_()` call) but can also be hand-written by a translator
  tool maintainer; the studio's note is always hand-written, matching the tool-maintainer
  half of gettext's own practice rather than the extraction half — an honest difference
  worth naming rather than glossing over.
- XLIFF 2.0's `<note>` module also supports a `category` attribute (e.g. `"description"`
  vs `"generic"` vs a tool-defined category) — a refinement this studio does not need at
  one free-text field, but worth knowing exists if a future pass ever wants to
  distinguish "context for the translator" from "an instruction," rather than inventing
  a taxonomy from scratch.
- Trados and memoQ both also support comments SCOPED to one target language specifically
  (a reviewer note on the French translation only) — a different, narrower feature than
  either LEX-036 or the source-side note this entry is about; not needed here, named so
  a future pass does not rediscover it as if it contradicted the source-side finding
  above (it does not — it is an additional, optional layer on top of the same
  segment-level note, not a replacement for it).
