# Professional .docx typography — English and Arabic, and what this studio ships today

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounds the docx-typography owner ruling (register row 63). Word's real style hierarchy and 2023 Calibri→Aptos default change; Arabic `w:bidi`/`w:rtl` mechanics and Word's own inverted "Arabic"=Western-digits/"Hindi"=Eastern-digits numeral naming; Sakkal Majalla as Microsoft's own named Arabic body-text face; `dolanmiu/docx#3419` re-confirmed still open. **Load-bearing**: a real sample .docx generated with the exact pinned `docx@9.7.1` and unzipped shows the studio's export sets no font, no Normal style, no paragraph/line spacing, and silently defaults to A4 — because `exportDocx.ts` never passes a `styles` option, not because the library can't do it (its own `DocumentDefaults` API covers exactly this gap). Checked 2026-08-28.

**Date checked: 2026-08-28. IMPLEMENTATION-GROUNDING pass.** The owner opened the
studio's exported `.docx` (ADR 0143, `research/script-export-pdf-word.md`) and judged
the formatting "terrible." The ruling: typography must follow the REAL standards for
BOTH languages, nothing invented. This entry gives a later build pass concrete target
values with sources, and — separately, and checked directly rather than assumed — an
honest transcription of what `apps/studio/src/shared/exportDocx.ts` actually emits
today. Reuses `research/script-export-pdf-word.md` (the export mechanism, the lazy-load
seam, the `docx#3419` RTL bug) rather than repeating it; this entry is about the
TYPOGRAPHY the mechanism carries, not the mechanism itself.

---

## 1. What a professionally formatted Word document actually carries

**CONFIRMED, with one honest date-sensitive caveat.** A real Word document's formatting
is governed by its **style hierarchy** — Normal (body), Title, Heading 1–9 — not by
manually formatted runs. Word's own "blank" document is not blank: it opens
`Normal.dotm`, a template that "controls the default fonts, spacing, margins, heading
hierarchy, and other formatting rules for new documents" (search-aggregated, several
independent how-to sources agree on this framing, 2026-08-28).

**The default typeface changed in 2023, and both generations are still live in the
world.** Microsoft moved its Microsoft 365 apps' default font family from **Calibri**
(body) / **Calibri Light** (headings) to a new default, **Aptos** (body) / **Aptos
Display** (headings) — confirmed across multiple independent how-to and Q&A sources
describing the switch and how to revert it (search-aggregated, 2026-08-28; no single
primary Microsoft announcement page was fetched directly this pass, flagged as a gap).
**Body text stays 11pt across both generations** — this is the one number every source
agrees on without qualification.

**Default line and paragraph spacing** (Microsoft 365 / modern Word, search-aggregated,
moderate confidence — no primary Microsoft styling reference was fetched directly for
the exact figure, only Support/Q&A pages describing it): **Multiple, 1.08** line
spacing, and a **space-after-paragraph gap** (commonly cited as ~8pt) — "by default,
paragraphs are followed by a blank-line-sized gap and headings carry space above them."
This is the single feature most responsible for a modern Word document's professional
look: paragraphs are NOT jammed together, and no manual blank line or extra Enter is
needed between them.

**Default margins**: **1 inch (2.54cm) on all four sides** — Word's "Normal" margin
preset, current since Office 2007. **This is region-independent**; what IS
region-dependent is page size (§4 below).

## 2. What real exporters actually produce

**Google Docs' own default**: **Arial, 11pt**, line spacing **1.15** — the most
frequently repeated figure across sources this pass found (search-aggregated,
2026-08-28); one source claims Calibri instead, an honest discrepancy kept rather than
resolved, since neither could be confirmed against a primary Google page this pass.
Google Docs downloads (`File ▸ Download`) `.docx`, `.odt`, `.rtf`, `.pdf`, `.txt`,
zipped `.html`, and `.epub` — reused from `research/export-destinations-and-primary-actions.md`
and the menu-structure entry (`research/export-destinations-and-primary-actions.md`'s
own 2026-08-28 addendum, §3 below), not re-derived here.

**Scrivener's Compile** targets native `.docx` directly (already established in
`research/script-export-pdf-word.md` §a); **Final Draft** exports RTF, not native
`.docx`, and relies on Word's own long-standing RTF support (same entry). Neither tool's
own DEFAULT typographic values (as opposed to the mechanism) were independently
re-verified this pass — out of scope, since this entry's job is target VALUES, not a
repeat of the mechanism survey.

## 3. Arabic — the real conventions, checked against Microsoft's own documentation

**CONFIRMED, w:bidi and w:rtl are two distinct properties with two distinct jobs**
(Microsoft's own Globalization docs, `learn.microsoft.com/en-us/globalization/fonts-layout/text-directionality`,
fetched directly 2026-08-28, plus the OOXML reference at `ooxml.dev/docs/bidirectional-text/`,
fetched directly):

- **`w:bidi`** is a PARAGRAPH property. It sets the paragraph's base direction to
  right-to-left, which "flips four things: indentation (start/end swap sides), alignment
  (start/end resolve to opposite edges), tab stop measurement (from right edge instead
  of left), and text flow direction." **It does not reorder characters within a run.**
- **`w:rtl`** is a RUN property (inside `w:rPr`). It sets the reading order of that one
  run to right-to-left. Without it, "text lands in the right position but characters
  read backwards."
- **Both are normally needed together** for an Arabic paragraph — exactly the pairing
  `research/script-export-pdf-word.md`'s second pass already found the `docx` package
  needs (`bidirectional: true` on the paragraph, `rightToLeft: true` on each run), now
  confirmed as the real OOXML shape those two package properties are writing, not a
  package-specific quirk.

**Digit forms — a real, citable, and genuinely confusing convention.** Microsoft's own
Globalization docs describe digits as "weak" directionality: in RTL text, Latin/Western
digits are still written and read left-to-right, and "numerals will assume the
directionality of the preceding character" per the Unicode bidi algorithm — a run of
digits inside Arabic text becomes its own small LTR island. Separately, **Word's own UI
carries a "Numerals" option** (found in Advanced settings, search-aggregated
2026-08-28) that switches between **"Arabic"** (Western digits: 0 1 2 3), **"Hindi"**
(Eastern Arabic-Indic digits: ٠ ١ ٢ ٣ — what Unicode itself calls "Arabic-Indic digits,"
and what Arabic speakers commonly and confusingly also call "Hindi numerals"),
**"Context"** (Western digits inside English runs, Eastern digits inside Arabic runs),
and **"System."** This is worth recording precisely because the naming is inverted from
what an English-speaking build engineer would assume: in Word's own settings dialog,
**"Arabic" means the Western digit shapes**, not the Eastern ones. Whether the studio
should ever offer a digit-family choice on export is a genuinely open, undecided
question this entry does not resolve — `rtl-and-localization.md`'s own numeral-family
work (LEX-015) already carries it; not repeated here.

**Conventional Arabic fonts for a Word document, by role** (Microsoft's own Typography
page for Sakkal Majalla, fetched directly 2026-08-28; Diplomatic Language Services'
"What Font To Use For What Language," Wikipedia's Traditional Arabic and Simplified
Arabic pages, search-aggregated):

| Font | Style | Real, attested role |
| --- | --- | --- |
| **Sakkal Majalla** | Naskh | **Microsoft's own words: "an appropriate typeface for body text in long documents... designed for use in magazines, newspapers, and books... Microsoft made it one of the core Arabic typefaces in Windows."** The single strongest, most directly on-point citation found for a Word BODY-text Arabic font. |
| **Traditional Arabic** | Naskh (Monotype, 1956) | The historically preferred face for "quality book printing" — a serif-adjacent, formal register. |
| **Simplified Arabic** (aka Yakout) | Naskh (Linotype) | Became "the standard for newspapers" — a plainer, higher-contrast-at-small-size register than Traditional Arabic. |
| Arabic Typesetting, Andalus, Aldhabi, Arabic Transparent | various | Ship on Windows; not independently characterized by role this pass. |
| Tahoma, Segoe UI | Sans, UI-oriented | Complex-script-capable, but UI/interface faces rather than long-document body faces. |

**A real, load-bearing sizing nuance, checked and worth carrying into any build spec**:
Arabic and Latin text at the SAME numeric point size do not read as visually equal size.
Practitioner sources (Alex Strick van Linschoten's typography note, and a 2026 Arabic/RTL
web-typography guide, both search-aggregated 2026-08-28, moderate confidence — practitioner
blogs, not a standards body) explain why: "Arabic letters have a smaller body relative to
the extenders above and below... because the height of the font needs to more-or-less fit
within the body size, Arabic looks smaller than Latin at the same point size." The fix in
practice is **modest, not dramatic** — cited web examples pair a 16px Latin body with
Arabic body set anywhere from 15–17px depending on the specific Arabic face chosen, not a
doubled or halved size — and depends more on choosing a face with matching x-height/weight
than on an arithmetic size bump. **Kept as a real, citable convention for a future build
pass to weigh**, not a specific number this entry prescribes for the studio.

**Alignment**: `w:jc` (justification) resolves logically once `w:bidi` is set — RTL text
should align to its own trailing edge (right, for RTL) by default. This is the exact gap
`docx#3419` (below) leaves open in the `docx` package specifically: the property that is
SUPPOSED to follow direction automatically does not, in this one library, today.

## 4. Page size is regionally conventional, not universal — a real, checked fact

**CONFIRMED, search-aggregated across several independent sources, 2026-08-28, converging
without contradiction:** Word's own default page size depends on the regional/locale
setting active when Office was installed or set up — **US Letter (8.5×11in) for the
United States, Canada, Mexico and the Philippines; A4 (210×297mm) for "most of the
world," including Europe, Asia, Africa, and — relevant to this studio's own MENA
audience — the Arab world.** This means a studio whose stated audience is
broad-but-MENA-centred (per its own charter) defaulting to A4 is not a Western-default
oversight; it is, by this convention, **the regionally-correct default for most of its
own audience** — while a portion of the same broad audience (any US/Canada-based
creator) would expect Letter. Recorded as a real, citable regional fact for a build pass
to weigh, not a decision made here.

## 5. `dolanmiu/docx#3419` — re-verified, still open

**CONFIRMED, re-checked directly against the live GitHub issue, 2026-08-28** (the exact
issue already cited in ADR 0143 and `research/script-export-pdf-word.md`): **still open**,
no assignee, no linked pull request. Reported 2026-03-26 ("[Bug] RTL text alignment not
applied correctly in generated documents" — `bidirectional: true` switches direction
correctly but leaves text left-aligned), no maintainer reply visible as of this check.
The mitigation ADR 0143 already ships — pairing `bidirectional: true` with an explicit
`alignment: AlignmentType.RIGHT` — remains the necessary workaround, not a historical
footnote; if upstream ever closes the issue, that is a decision to simplify on purpose,
per the ADR's own stated limit.

## 6. What the `docx` package's own output actually contains — verified by generating a real file, not assumed

**Method**: rather than assume what the pinned `docx@9.7.1` (the exact version in
`apps/studio/package.json`) produces, this pass generated a real `.docx` in the
scratchpad — mirroring `exportDocx.ts`'s own `scriptDocument()` shape exactly (a Title
paragraph, a Heading-1 paragraph, a body paragraph with a bold run and a shaded/highlighted
run, and one bidi Arabic paragraph with a `rightToLeft` run) — then unzipped it and read
the raw XML directly, the same technique `exportDocx.test.ts` already uses. This is a
verified, reproducible fact about the exact library version this studio ships, not a
general claim about the `docx` package across versions.

**CONFIRMED, and this is the load-bearing finding of this entry: `docDefaults` in the
generated `styles.xml` is completely empty.**

```xml
<w:docDefaults><w:rPrDefault/><w:pPrDefault/></w:docDefaults>
```

No default font, no default size, no default line spacing, no default paragraph spacing
is set anywhere at the document level. **There is no `Normal` style defined in
`styles.xml` at all** — `grep -c 'styleId="Normal"'` on the generated file returns zero.
The `Title`/`Heading1`/`Heading2`/… styles the library DOES emit set only a relative
**size** (`w:sz`) and, for headings, a **blue accent colour** (`2E74B5`) — **no font
family (`w:rFonts`) is set anywhere in the entire file**, for Title, headings, or body
runs, English or Arabic alike. **There is also no `word/theme/theme1.xml` part at all**
in the generated package — so there is no theme-level font fallback either. The
practical consequence: **every visual property this pass could not find in the file is
being silently supplied by whatever the OPENING copy of Word (or Google Docs, or
LibreOffice) treats as its own current default for an undefined `Normal` style** — which
is exactly the kind of non-deterministic, reader-dependent formatting a "terrible
looking" export report describes, and it is verified here rather than assumed.

**What the file DOES set, confirmed by direct inspection of `word/document.xml` and
`word/settings.xml`:**

- **Page size defaults to A4** — `<w:pgSz w:w="11906" w:h="16838"/>` (11906 twips =
  8.27in = 210mm; 16838 twips = 11.69in = 297mm) — matching §4's regional convention for
  most of the world including the Arab world, not a mistake, but also not a deliberate
  studio choice — it is the library's own bare default, unexamined until this pass.
- **Margins default to 1 inch on all sides** — `<w:pgMar w:top="1440" w:right="1440"
  w:bottom="1440" w:left="1440" .../>` (1440 twips = 1.0in) — this matches modern Word's
  own "Normal" preset exactly (§1), so this one default is already right, and was right
  by the library's own bare default, not by anything the studio's code set explicitly.
- **No paragraph spacing (before/after) is set anywhere** in the body content — no
  `w:spacing` element appears on the Title, Heading1, or body paragraphs the studio
  actually emits (only the semi-hidden FootnoteText/EndnoteText styles, which this
  export never uses, carry an explicit `w:spacing w:after="0"`).
- **No line spacing is set anywhere.**
- **`w:bidi` and `w:jc w:val="right"` on the paragraph, and `w:rtl` on the run, appear
  exactly as ADR 0143 and §3 above describe** — the Arabic-direction half of the file is
  correctly and deliberately authored; everything else is the library's silent default.

## 7. The studio's own current baseline, transcribed from the code

`apps/studio/src/shared/exportDocx.ts` (read directly, 2026-08-28) confirms the same
picture from the authoring side: `scriptDocument()` calls `new Document({ title,
sections: [...] })` with **no `styles` option passed at all** — so every gap §6 found by
inspection is explained by the code, not a library quirk. What the code DOES author,
precisely:

- **Per-run marks**: bold (`options.bold`), italic (`options.italics`), underline,
  strikethrough — Word's own run-level boolean properties, correctly mapped.
- **Highlight → shading**, not Word's built-in sixteen-colour highlight palette, on
  purpose (ADR 0143 §5: two of the studio's six tints, teal and purple, have no
  equivalent in Word's fixed set) — the exact hex from `MARK_HIGHLIGHT_HEX`, via
  `ShadingType.CLEAR`.
- **Text colour → `options.color`**, the exact hex from `MARK_TEXT_COLOR_HEX`.
- **Heading level**: Title and section-title blocks get `HeadingLevel.TITLE` /
  `HeadingLevel.HEADING_1` respectively — referencing Word's OWN built-in style IDs
  (`"Title"`, `"Heading1"`) without ever DEFINING what those styles look like — which is
  exactly why §6 found only bare relative sizes and no font in the generated file: the
  code asks for the STYLE NAME and never says what the style should actually look like.
- **Bidi/RTL**: `bidirectional: true` + `alignment: AlignmentType.RIGHT` on the
  paragraph, `rightToLeft: true` on each run — correctly paired against `docx#3419`, as
  §3 and §5 above confirm.
- **`emphasis` deliberately unstyled** — it means vocal stress, and Word has no
  equivalent (the code's own comment states this, matching the print and email exports).

**What is NOT set anywhere in the code, confirmed by reading it, not by inference**: no
`rFonts` on any run or style, English or Arabic; no explicit body or heading POINT SIZE
(the Title/Heading1 sizes come entirely from whatever `docx`'s own bare style objects
happen to carry, per §6); no paragraph spacing before/after; no line spacing; no margin
or page-size override; and — worth stating plainly — **no distinct font declared for
Arabic runs versus Latin runs**, so even once a font IS chosen, the same single-typeface
choice would currently apply to both scripts rather than the two-typeface pairing §3
describes as the real convention.

## Found along the way

- **The `docx` package is NOT limited to bare defaults — it fully supports the
  professional shape this entry describes, and simply isn't asked to.** `docx.js.org`'s
  own `DocumentDefaults` API (fetched directly, 2026-08-28) documents exactly the two
  gaps §6 found: `run: { font, size }` for a document-wide default typeface, and
  `paragraph: { spacing: { after, line } }` for a document-wide default paragraph
  rhythm — plus the package's own `styles.wiki` documents creating full named styles
  (Normal, headings) `.basedOn()` each other with their own font/size/spacing/colour.
  This reframes §6/§7's findings precisely: **the gap is an unconfigured library, not an
  incapable one** — a later build pass has a real, documented API to reach for, not a
  workaround to invent.
- **Chrome DevTools' "Emulate CSS media type: print"** and **`print-color-adjust:
  exact`**, already recorded in `research/script-export-pdf-word.md`, are PDF-route
  facts and do not apply to the `.docx` route at all — kept separate on purpose so a
  later reader does not conflate the two export mechanisms' typography.
- **Word's Arabic UI "Hindi" numerals label (§3) is a genuine naming trap** worth
  surfacing to anyone building a numeral-family control — it is easy to assume "Arabic
  numerals" means the Eastern Arabic-Indic digits (٠١٢) because that is the common,
  informal English usage, when Word's own settings dialog uses the word the opposite
  way.

Checked 2026-08-28.

---

## Addendum, checked 2026-09-04 — `w:i` versus `w:iCs`, and what the library does by default

Beside the `w:bidi` / `w:rtl` finding above: WordprocessingML carries **two** italic toggles on a
run — `w:i` for the run's Latin text and `w:iCs` for its complex-script text, the same split as
`w:b` / `w:bCs` and `w:sz` / `w:szCs`.

**`docx@9.7.1`, the version this repo builds against, defaults `w:iCs` from `italics`.** So a run
the studio marks italic already asserts italic on its Arabic text in the exported `.docx`,
whether or not anyone chose that — which is the opposite of what the export code's own header
notes would lead a reader to expect, and worth knowing before anyone reasons about the Arabic
half of a Word deliverable.

This is recorded as a fact about the pipeline, not as a defect to fix here: ADR 0163 §8 changes
what an Arabic italic run *renders in the studio* and deliberately leaves the exported mark
alone, so the writer's mark survives into Word intact.
