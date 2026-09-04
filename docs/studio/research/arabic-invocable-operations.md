# Arabic-specific operations a writer INVOKES on purpose — menu row, button, shortcut, dialog

**Provenance:** claude-sonnet-5 · subagent · 2026-09-04

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-04, ADR 0191: the index is one line per entry and the finding lives in the entry — this row had grown to a page of it, and the index has a byte budget it was about to fail): a DISCOVERY pass cutting the three earlier Arabic passes a new way: of everything shipping software does to Arabic text, which items are things a writer RUNS — a named command, a place, sometimes a chord — rather than a setting, a display preference or a passive check. Paragraph direction is the one Arabic control that reaches a toolbar, in Word (Ctrl+Right Shift / Ctrl+Left Shift), Google Docs, Pages, LibreOffice and InDesign, which splits it into four scopes; Word ships Shift+J for a manual kashida and Ctrl+Shift+1/2 for ZWNJ/ZWJ, Nisus an Insert ▸ Directionality Marker submenu; InDesign's Find/Change Transliteration tab is the only bulk digit-family conversion in a mainstream product; Sahehly and Qalam ship diacritization and تفقيط, and the Arabic number-word grammar that makes tafqit a suggestion and never a one-click transform. The negative finding is the load-bearing one: no mainstream editor ships a document-wide Arabic clean-up, so there is no shipped form to copy for one. Menu-placement conventions per product. Honest caveat: this session's proxy refused direct fetches, so every claim not carried from the corpus is search-aggregated and marked as such. Checked 2026-09-04

**Kind:** a DISCOVERY pass on top of an AUDIT question. The open question is not "what does
software do to Arabic text" (the corpus already has three wide passes on that) but the
narrower cut: of everything those passes found, which items are things a WRITER RUNS — a
command with a name, a location, sometimes a shortcut — as opposed to a setting picked once
and left, a display preference, or a passive check that only reports a problem. Per the
discovery-research rule (CLAUDE.md, owner directive 2026-08-23), no candidate list was fixed
in advance; the corpus was read in full for anything invocable, then the web filled the
specific gaps the corpus did not settle (mainly: exact keyboard shortcuts per platform, and
the tafqit grammar citation).

**Index summary (moved from INDEX.md on 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Paragraph direction is the one Arabic control that reaches a toolbar, in Word (Ctrl+Right Shift / Ctrl+Left Shift), Google Docs, Pages, LibreOffice and InDesign, which splits it into four scopes; Word ships Shift+J for a manual kashida and Ctrl+Shift+1/2 for ZWNJ/ZWJ, Nisus an Insert ▸ Directionality Marker submenu; InDesign's Find/Change Transliteration tab is the only bulk digit-family conversion in a mainstream product; Sahehly and Qalam ship diacritization and تفقيط, and the Arabic number-word grammar that makes tafqit a suggestion and never a one-click transform. The negative finding is the load-bearing one: no mainstream editor ships a document-wide Arabic clean-up, so there is no shipped form to copy for one. Menu-placement conventions per product. Honest caveat: this session's proxy refused direct fetches, so every claim not carried from the corpus is search-aggregated and marked as such. Checked 2026-09-04

## Method note, and an honest environment caveat

Corpus-first: [`arabic-writing-software.md`](arabic-writing-software.md),
[`arabic-script-standards-and-typography.md`](arabic-script-standards-and-typography.md),
[`arabic-editorial-style-and-language-technology.md`](arabic-editorial-style-and-language-technology.md),
[`arabic-lexical-resources-and-licences.md`](arabic-lexical-resources-and-licences.md),
[`arabic-read-aloud-and-handoff.md`](arabic-read-aloud-and-handoff.md),
[`docx-export-typography-standards.md`](docx-export-typography-standards.md) and
[`rtl-and-localization.md`](rtl-and-localization.md) were read in full before any new search.
Nearly everything below the "wide sweep" section restates and re-sorts findings those passes
already verified with first-party citations and 2026-09-03/04 fetch dates — that provenance is
not repeated line by line; follow the links.

**Caveat specific to this pass:** this session's outbound network policy rejected direct
`curl` fetches to every external host tried (`en.wikipedia.org`, `learn.microsoft.com`,
`kalimah-center.com` all returned `403 connect_rejected` from the egress proxy), unlike the
sessions that wrote the corpus entries above, which fetched first-party pages directly. Every
NEW claim in this entry (not carried over from the corpus) is therefore sourced from
WebSearch's own returned summaries and snippets, not from a page this session read whole. Each
is marked **[search-aggregated, not directly fetched]** and graded accordingly — this is a
real confidence downgrade from the corpus's usual first-party bar, stated plainly rather than
hidden.

## The wide sweep, sorted into the three kinds the brief asks apart

**Verdict: CONFIRMED — the landscape sorts cleanly into three kinds, and most of what a
product ships is the second and third kind, not the first.** A short list of true invoked
OPERATIONS exists across general word processors, layout tools, and a small Arabic-specific
web-tool market; a much longer list is SETTINGS (chosen once, in a preferences surface,
governing all future text); and a further list is DISPLAY PREFERENCES or PASSIVE CHECKS
(report-only, or purely about how existing text is drawn). The three kinds, with what the
corpus and this pass found in each:

### Kind 1 — a real invoked operation (a command, applied to a selection or the whole doc, with an effect a writer chooses to trigger)

| Operation | Product | Exact name / label | Where | Shortcut |
| --- | --- | --- | --- | --- |
| Set paragraph to right-to-left / left-to-right | Word | **Right-to-left** / **Left-to-right** (ribbon buttons) | Home ▸ Paragraph, beside alignment | **Ctrl+Right Shift** (RTL) / **Ctrl+Left Shift** (LTR) — a Windows RichEdit-control-level shortcut Word inherits, not Word-specific (see "Found along the way") |
| Set paragraph direction | Google Docs / Slides | **Paragraph direction** (toolbar button, exact label) | Docs toolbar; Slides format toolbar; also Format menu | **None** — confirmed no shortcut exists; button/menu only |
| Set paragraph direction | Apple Pages | **Paragraph Direction** (sidebar button) | Format sidebar ▸ Text ▸ Style ▸ Alignment section | **None** — Apple's own docs state there is no shortcut |
| Set paragraph direction | LibreOffice Writer | (unnamed toolbar/menu control; CTL must be enabled first) | Format ▸ Paragraph, and a toolbar icon once CTL is on | **Ctrl+Shift+D** or **Ctrl+Right Shift** (RTL); **Ctrl+Shift+A** or **Ctrl+Left Shift** (LTR) |
| Set paragraph/character/story/table direction | InDesign | **Paragraph direction**, **Character Direction**, **Story Direction**, **Table Direction** — four independent scopes | Paragraph panel; Character panel menu; Story panel; Table panel (Shift+F9) | Not stated |
| Reverse an existing table's direction | Pages, InDesign | **Reverse Table Direction** | Pages: Format ▸ Table ▸ Reverse Table Direction, or a Table-tab button; InDesign: Table panel LTR/RTL icons | None stated |
| Insert a kashida (manual elongation) | Word | Manual character insertion | On an Arabic keyboard | **Shift+J** between two Arabic characters |
| Choose a justification-kashida LEVEL for a selection/paragraph | Word | **Justify Low / Medium / High** in the Alignment dropdown | Format ▸ Paragraph ▸ Indents and Spacing ▸ Alignment | — |
| Choose a kashida WIDTH for a paragraph | InDesign | **Insert Kashida**: None/Short/Medium/Long/Stylistic | Paragraph panel dropdown | — |
| Toggle kashida on/off for a selected run | InDesign | **Kashidas** (on/off) | Character panel menu | — |
| Convert a run's numeral family in bulk | InDesign | **Transliteration tab**, Arabic ⇄ Hindi ⇄ Farsi digit conversion, run as a find-and-replace | Edit ▸ Find/Change ▸ Transliterate tab | — |
| Recolour diacritics via a saved query | InDesign | **Change Arabic Diacritic Color** | Edit ▸ Find/Change ▸ Query list | — |
| Nudge a diacritic's position relative to its base letter | InDesign | **Adjust Horizontal/Vertical Diacritic Position** (two numeric fields) | Character panel | — |
| Insert a Unicode bidi control character by name | Nisus Writer Pro | **Reverse Direction Marker**, **Left to Right Marker** | Insert ▸ Directionality Marker | — |
| Insert ZWNJ / ZWJ by name | Word | Symbol picker | Insert ▸ Symbol ▸ More Symbols | **Ctrl+Shift+2** (ZWJ) / **Ctrl+Shift+1** (ZWNJ) on an Arabic keyboard |
| Insert a Middle-Eastern special character (Hebrew apostrophes, Maqaf, etc.) | InDesign | **Insert Special ME Character** | Character panel menu | — |
| Toggle a note's/file's text direction | Obsidian (plugin `obsidian-rtl`) | **Switch Text Direction** command | Command palette, bindable to a hotkey; also a clickable status-bar indicator | User-bound |
| Full diacritization (one click) | Sahehly | **Full Diacritic** | Web app action | — |
| Partial / case-ending / mandatory / selected diacritization | Sahehly | **Partial Diacritic**, **Case Ending Diacritic**, **Mandatory Diacritic**, **Fathatan/Selected Shadda** | Web app, a named mode picker | — |
| Strip diacritics | Sahehly, Qalam.ai (implied by its تشكيل toggle), many small web tools (wordsarabic.com إزالة التشكيل, Leviro Toolbay, st-takla.org, Khatarabic, 07tools — **[search-aggregated]**) | **Remove Diacritics** / "حذف التشكيل" | Web app action | — |
| Tafqit — numeral to written-out words | Qalam.ai, Sahehly | **التفقيط** | Web app action / menu item | — |
| Convert Latin punctuation glyphs to Arabic ones | **AI Edit** ("ara-tanseeq" tool) — **[search-aggregated, not directly fetched; a small/niche Arabic AI-tools site, not a mainstream product]** | Named as fixing "استخدام علامات ترقيم أجنبية، مثل استخدام الفاصلة الإنجليزية (,) بدلاً من الفاصلة العربية (،)" (use of foreign punctuation, e.g. English comma instead of Arabic comma) inside its "ضبط تنسيق النصوص" (text-formatting fix) tool | Dedicated web tool, one action | — |
| Remove tatweel/kashida characters, one click, alongside diacritics | **Leviro Toolbay** tashkeel-remover — **[search-aggregated, not directly fetched; a small niche web utility]** | Strips diacritics and, per the search summary, "optionally the tatweel elongation in one click" | Dedicated web tool | — |
| Romanize / arabize a string | Adawat | **romanize** (Arabic→Latin), **arabize** (Latin→Arabic) | Python library / web demo, callable functions | — |
| Reverse text direction (string-level, not paragraph bidi) | Adawat | **reverse text direction** | Same "Transformation" group as romanize/arabize — grouped with STRING transforms, so this reads as reversing character order in a string, not the paragraph-level bidi attribute; the source does not disambiguate further | — |
| Convert numeral to word form | Adawat | **convert numerical values to word form** | Library function (a second, code-level tafqit implementation, distinct from Qalam/Sahehly's consumer product feature) | — |
| Normalize letters / unshape Arabic letters | Adawat | **normalize letters**, **unshape Arabic letters** | Library function | — |
| Search normalizing away kashida/hamza-carrier/diacritic variants | Word | Find and Replace search-option checkboxes | Home ▸ Editing ▸ Find, advanced options | — |
| Search with sequence variants (with/without kashida, hamza carrier, diacritics) | Shamela advanced search | Search operators | shamela.ws/search | — |

Reading this table straight: the true invoked-operation set clusters into **five families** —
(1) set/toggle a direction at some scope (paragraph, character, story, table, whole document,
whole note); (2) insert a specific character or marker by name (kashida, ZWJ/ZWNJ, a bidi
control, a Middle-Eastern special character); (3) diacritize or de-diacritize, usually as a
graded menu of named modes rather than one switch; (4) convert numerals — either between
digit families (a bulk find/replace) or into written-out words (tafqit); (5) a small,
inconsistently shipped punctuation/tatweel "fix" family that exists almost only in small,
Arabic-native web tools, not in the mainstream word processors or layout tools.

### Kind 2 — a setting (chosen once in Preferences/Options, applies going forward, no per-use trigger)

Digit-family display (Word's Numerals: Arabic/Hindi/Context/System; LibreOffice's identical
three; InDesign's Arabic/Hindi/Farsi); Word's three Arabic proofing strictness checkboxes
(Strict Initial Alef Hamza, Strict Final Yaa, Strict Taa Marboota); cursor movement
Visual-vs-Logical (Word, InDesign, LibreOffice); colored diacritics on/off plus a color picker
(Word); document/section-wide RTL view override (Word's Document View, InDesign's Story
Direction as a document default); CTL enablement as a master switch (LibreOffice); default
text direction for new files (Obsidian's Default Text Direction: Auto/LTR/RTL); "Always show
right-to-left controls" account setting (Google Workspace); keyboard-switch-on-language-change
behavior (Nisus). None of these is something a writer runs on a piece of text; each is picked
once and shapes everything typed afterward.

### Kind 3 — a display preference or a passive check (report-only, or purely about rendering)

InDesign's "Indicate Writing Direction" (renders the cursor as a direction arrow — nothing is
changed, only shown); LibreOffice's Sequence Checking (input-time validity enforcement, not
something invoked); "force neutral character direction per keyboard input" (a background
policy); Word's Arabic Editor refinements (spelling/grammar/style suggestions surfaced
passively, corrected individually, not run as a batch command); Ghalatawi/AyaSpell spell
correction (flags, offers a replacement per instance — not a document-wide one-shot
"fix all"); the QCRI/`arabic-normalizer`/CAMeL/Tashaphyne normalizer functions (a batch
transform, but shipped as a LIBRARY CALL inside a pipeline, not as a menu row inside a WRITING
product a person uses — this is the load-bearing distinction for (c) below).

## The five specific questions

### (a) Per-paragraph text direction

**CONFIRMED across five products, each independently checked, and each genuinely different in
scope, location and shortcut.** See the Kind-1 table above for the full per-product row; the
summary:

- **Word:** two ribbon buttons, **Left-to-right** / **Right-to-left**, in Home ▸ Paragraph.
  **Ctrl+Right Shift** sets RTL, **Ctrl+Left Shift** sets LTR — confirmed **[search-aggregated]**
  as a general Windows RichEdit-control shortcut (see "Found along the way"), consistent with,
  though not identical in wording to, what the corpus's LibreOffice entry documents
  first-party for LibreOffice's own pair.
- **Google Docs / Slides:** one toolbar button, **Paragraph direction**, exact label,
  confirmed first-party in the corpus. **No keyboard shortcut** — confirmed
  **[search-aggregated]** against Google's own published shortcut list, which has no entry
  for it.
- **Apple Pages:** **Paragraph Direction** button in the Format sidebar under Text ▸ Style ▸
  Alignment. Apple's own docs state explicitly there is **no keyboard shortcut**. The button
  itself only appears if an RTL language is in the device's preferred-language list.
- **InDesign:** direction is **four separate scopes** — Paragraph direction (Paragraph panel),
  Character Direction (Character panel menu: Default/LTR/RTL), Story Direction (Story panel),
  Table Direction (Table panel) — no other product in this pass splits direction this finely.
  No shortcut documented for any of the four.
- **LibreOffice Writer:** gated behind enabling Complex Text Layout first (Tools ▸ Options ▸
  Languages and Locales ▸ General); once on, a toolbar/menu control exists, and this is the
  **only** product with a first-party-documented shortcut PAIR: **Ctrl+Shift+D or Ctrl+Right
  Shift** for RTL, **Ctrl+Shift+A or Ctrl+Left Shift** for LTR.

**What each stores/exports.** A real OOXML split, first-party confirmed
(`docx-export-typography-standards.md`): **`w:bidi`** is a PARAGRAPH property (flips
indentation start/end, alignment, tab-stop measurement, text flow — it does not reorder
characters); **`w:rtl`** is a separate RUN property inside `w:rPr` that sets that run's
reading order (without it, "text lands in the right position but characters read backwards").
Both are normally needed together for one Arabic paragraph. For HTML, the convention is the
`dir` attribute (`dir="rtl"` on a block, or `dir="auto"` for inference) — CSS direction alone
is explicitly the wrong layer (`direction` in CSS does not carry the same semantic weight and
several UAs treat it inconsistently for form controls and bidi-algorithm interaction; this is
long-standing MDN/W3C guidance the corpus's `rtl-and-localization.md` already carries as "never
set direction in CSS alone").

**Default behaviour when the writer sets nothing.** Auto-detection from the first strong
character is the confirmed convention, appearing in multiple independent places: HTML's own
`dir="auto"`, first-strong-character algorithm (per the corpus's plain read of the spec: skip
`bdi`/`script`/`style`/`textarea`, and any element with its own `dir`); Word's/Excel's/Access's
**Context** direction value, which the corpus already names as "the first-strong-character
rule of `dir=\"auto\"` shipped as a named user-facing option value"; Obsidian's **Auto** mode
(per-line, in the plugin) doing the same thing at line grain. No product surveyed defaults new,
untouched text to UI-language-based direction instead of content-based inference — every
confirmed default is content-driven, not UI-driven.

### (b) Converting punctuation between Latin and Arabic forms

**MIXED — no mainstream general-purpose product (Word, Google Docs, Pages, LibreOffice,
InDesign) ships this as a command; a small number of Arabic-native web tools do.**

Checked directly against InDesign's own Find/Change documentation
(helpx.adobe.com/indesign/using/find-change.html) and its Arabic/Hebrew features page — both
already read first-party in the corpus, re-confirmed this pass by search
**[search-aggregated]**: InDesign's Transliterate tab converts DIGITS between Arabic/Hindi/Farsi
as a find-and-replace operation, but nothing in Adobe's own documentation names a built-in
punctuation-glyph conversion (comma → ،, semicolon → ؛, question mark → ؟). The honest
manual path a writer has in InDesign/Word is a hand-built Find/Change using the literal Unicode
codepoints (`U+060C`, `U+061B`, `U+061F`) — not a shipped preset.

What DOES exist, found only by searching Arabic-language sources directly, is a small market
of dedicated Arabic web tools that name this exact operation:

- **AI Edit** — "ضبط تنسيق النصوص" ("ara-tanseeq") **[search-aggregated, not directly
  fetched]**. Its own description names "استخدام علامات ترقيم أجنبية، مثل استخدام الفاصلة
  الإنجليزية (,) بدلاً من الفاصلة العربية (،)" (using foreign punctuation, such as an
  English comma instead of an Arabic one) as one of the defects it corrects, alongside comma
  placement before question/exclamation marks and missing terminal periods. This is a
  small, low-recognition consumer AI-writing site, not a product with the standing of Word or
  Qalam.ai — recorded at that confidence level, not higher.
- **plus90.net** ("ara-tanseeq", a near-identical mirrored tool name) and a cluster of similar
  "مدقق علامات الترقيم" (punctuation checker) sites surfaced in the same search
  **[search-aggregated]**, not independently verified beyond the search snippet.

**QCRI's Arabic Normalizer runs this conversion in the OPPOSITE direction** (already
corpus-confirmed, `arabic-editorial-style-and-language-technology.md`): its rule #2 converts
Arabic UTF-8 punctuation TO the English/Latin forms, because the tool exists for machine
translation evaluation, where ASCII punctuation is what the downstream metric expects — the
reverse of what a writer producing Arabic prose would want, and not writer-invoked at all
(it runs inside an MT evaluation pipeline).

**Verdict for the decision this answers:** Latin→Arabic punctuation conversion is not an
industry-standard, one-click feature the way tafqit or diacritization are — it exists in the
smaller Arabic-tool tier, not the mainstream tier, and the mainstream products leave it to
manual typing on an Arabic keyboard layout (which produces Arabic punctuation natively,
sidestepping the conversion problem rather than solving it as a text operation) or a
hand-built Find/Change.

### (c) Removing tatweel (U+0640)

**CONFIRMED — this is almost entirely a normalizer-library operation today, and only weakly,
found as a one-click WRITING-product feature.**

The corpus's own convergence finding stands: **CAMeL Tools' `camel_arclean`, Tashaphyne's
`normalize.py`, `arabic-normalizer` (aosaimy, GPL-2.0, JavaScript) and QCRI's Arabic
Normalizer** all independently include tatweel/kashida removal in the same short list of
character-level normalizations (hamza variants, alef maqṣūra/yaa, tāʾ marbūṭa/hāʾ, digits,
diacritics, and tatweel). Every one of these calls it **"tatweel or kashida removal"** or
folds it into a generic "normalize" pass — none of them exposes it as a standalone, named
menu action; it is one line inside a `normalize()` function a developer calls, not a button a
writer clicks.

**No mainstream WRITING product (Word, Docs, Pages, InDesign, LibreOffice) offers "remove
tatweel" as an invocable command anywhere in this pass or the corpus it draws on.** The
closest thing to an exception, found this pass and clearly of a different, lesser tier: a
niche web utility, **Leviro Toolbay**'s tashkeel-remover **[search-aggregated, not directly
fetched]**, whose own description states it "strips every diacritic and optionally the
tatweel elongation in one click" — i.e. tatweel removal riding along as a checkbox on a
diacritics-remover tool, not a dedicated feature in its own right, and on a small
consumer web tool rather than a professional writing/layout product.

This matches the corpus's own standards-level framing exactly
(`arabic-script-standards-and-typography.md`): kashida (the flexible, renderer-side
justification technique) and tatweel (`U+0640`, a real character in the string with a
predefined width) are two different things, and the corpus already concludes tatweel-in-stored-
prose is "usually noise" and "a legitimate cleanup candidate for storage" — a finding this
pass reinforces rather than revises: it is a normalization/cleanup operation, at home in a
library or a batch tool, not (yet, in any mainstream product) a named writer-facing command.

### (d) Tafqit — numeral to written-out words

**CONFIRMED two shipping Arabic products (Qalam.ai's التفقيط, Sahehly's Tafqit), already
corpus-verified first-party. This pass adds the grammar answer the brief asks for, and it
answers the one-click-vs-suggestion question decisively: one-click is unsafe.**

**The grammar, cited.** Arabic cardinal numbers 3–10 obey **polarity of gender** (also called
gender reversal/reverse agreement): the numeral takes the OPPOSITE grammatical gender of the
counted noun's singular form — a feminine noun is counted with a masculine-LOOKING numeral form
and vice versa. Numbers 1 and 2 behave as ordinary adjectives and agree normally (same gender
as the noun). From 11 upward the construction changes shape entirely: the counted noun becomes
singular and takes the accusative case as a **تمييز** (tamyīz, "specifier"), rather than the
plural-genitive `iḍāfa` construction that 3–10 use. Source: Wikipedia, "Polarity of gender" and
"Arabic nouns and adjectives" **[search-aggregated via WebSearch's own returned summary of
those two pages — this session's proxy rejected a direct fetch of en.wikipedia.org (403,
policy denial); the claim is stated at moderate-high confidence because it converges with the
independent commercial-grammar-site summaries the same searches returned (al-dirassa.com,
kalimah-center.com), not from one source alone]**.

**What this means for a tool.** Converting a bare numeral like `1500` into Arabic words requires
knowing: the grammatical gender of the noun it counts (`ريال` masculine vs. `ليرة` feminine
changes the form of "one" and "two," and reverses the form for 3–10); which of the three
structural regimes applies (1–2 agree; 3–10 reverse-agree with a plural-genitive noun; 11–99
take a singular-accusative noun with one fixed numeral form); and the counted noun's own case,
which the surrounding sentence determines, not the numeral in isolation. A numeral sitting
alone in running prose — the exact input a "convert this number" command would be given — does
not carry any of that: the noun it counts may not even be adjacent to it (`عندي 3 كتب جديدة
اشتريتها أمس` — the counted noun `كتب` is right there, but a sentence like `اشتريت 3 أمس` needs
context outside the numeral itself, or is simply ungrammatical without a stated noun). **This
is exactly why Qalam and Sahehly ship tafqit as a document/selection-level conversion tool a
writer runs and then reviews and edits by hand** (both are marketed for formal documents like
contracts and cheques, where the writer supplies the full context and checks the output),
**not as a silent, always-correct one-click autocorrect** — the grammar itself rules out the
latter. A conversion command can propose a form; it cannot be trusted to be right without a
grammatical model of the noun it is attached to, which a bare numeral in free-running prose
does not supply. This confirms the brief's suspicion directly: **it must be a
reviewed suggestion, never an unattended one-click command**, for the same structural reason a
spell-checker's suggestion list is reviewed rather than auto-applied — except here the "error
rate" is driven by missing grammatical context, not by ambiguity between candidate spellings.

### (e) Where these operations live in each product's UI

**CONFIRMED — there is a loose but real convention: general word processors treat Arabic
controls as an EXTENSION of existing Format/Paragraph/Font surfaces (not a separate Arabic
menu); InDesign is the one product with a genuinely separate Arabic/Middle-Eastern surface
(a whole Preferences page plus dedicated panel items); and the small Arabic-native web tools
each ship as ONE dedicated single-purpose page per operation, with no shared "toolbox" chrome
convention found.**

Transcribed menu paths, by product:

- **Word:** no separate Arabic menu at all. Direction buttons live in **Home ▸ Paragraph**
  beside ordinary alignment. Kashida justification lives inside the ordinary **Format ▸
  Paragraph ▸ Alignment** dropdown, as three extra named values alongside Left/Center/Right/
  Justified — not a separate control. Proofing strictness lives in **File ▸ Options ▸
  Proofing**, as three checkboxes among the general proofing options. Bidi display options
  (digit substitution, colored diacritics, document view) live in **File ▸ Options ▸ Advanced
  ▸ "Show document content"** — again, inside the general Advanced options, not a dedicated
  Arabic page. Language/dialect selection lives in **File ▸ Options ▸ Language**. The one
  Arabic-labelled grouping that IS visually set apart is the three proofing checkboxes, each
  literally prefixed "Arabic:" in its own label — the closest Word comes to a dedicated
  Arabic surface, and it is still embedded inside the general Proofing page.
- **Google Docs/Slides:** a **Paragraph direction** button sits directly in the main
  toolbar, no submenu; visibility is gated by an account-level **"Always show right-to-left
  controls"** checkbox in general Settings, not an Arabic-specific settings page.
- **Apple Pages:** the **Paragraph Direction** button lives inside the Format sidebar's
  **Text ▸ Style ▸ Alignment** section — Apple's own information architecture treats
  direction AS a form of alignment, not as its own category.
- **LibreOffice Writer:** the one product that gates Arabic behind an explicit, named
  toggle — **Tools ▸ Options ▸ Languages and Locales ▸ General ▸ "Complex text layout
  (CTL)"** — after which a **dedicated Languages and Locales ▸ Complex Text Layout page**
  appears. This is the closest a mainstream word processor comes to a genuinely separate
  Arabic/CTL settings surface, though it is reached through the general Options tree, not a
  standalone top-level Arabic menu.
- **InDesign — the one real exception.** A dedicated **Edit ▸ Preferences ▸ Right to Left**
  page exists as its own preferences category (cursor control, neutral-character-direction
  policy). Several controls sit in a **Middle-Eastern-specific submenu inside the Character
  panel menu** (Insert Special ME Character, Kashidas toggle, Character Direction). The
  **Transliteration tab** is its own tab inside the general Find/Change dialog, parallel to
  the ordinary text-search tab rather than folded into it. This matches the corpus's own
  23-item InDesign inventory (`arabic-writing-software.md`) — the deepest and most clearly
  separated Arabic surface found anywhere in this pass or its predecessors.
- **Nisus Writer Pro:** direction-marker INSERTION lives under **Insert ▸ Directionality
  Marker**, its own named submenu — the one other product besides InDesign with a clearly
  separated Arabic/bidi menu grouping, though narrow (two items).
- **The Arabic-native web tools (Qalam.ai, Sahehly, AI Edit, wordsarabic.com, and the smaller
  sites found this pass) do not share a menu convention at all**, because each ships as
  effectively a single-purpose page or a flat list of independent tool tiles on a dashboard
  (Qalam.ai and Sahehly each list their features — التشكيل, التفقيط, الترجمة, etc. — as
  parallel top-level items, not nested under any Arabic-specific submenu, because the WHOLE
  product is already Arabic-specific and no such grouping is needed). This is a real,
  structurally different answer from the "bolt it into Format/Paragraph" convention the
  general-purpose tools use, worth keeping distinct: **a product that is Arabic-native has no
  need for an "Arabic menu," because there is no competing non-Arabic surface to separate it
  from.**

## Found along the way

- **The Word RTL paragraph shortcut is not a Word feature — it is a Windows RichEdit control
  convention Word inherits.** **[search-aggregated]** Ctrl+Right Shift / Ctrl+Left Shift for
  RTL/LTR paragraph direction is documented, per the search results, as a general behaviour of
  Microsoft's RichEdit text-control (the same low-level control several Windows apps build on),
  not something Word's own team invented — which is also why LibreOffice's Ctrl+Right Shift
  binding is IDENTICAL rather than merely similar: both are matching a pre-existing
  Windows-platform convention, not converging independently. A Microsoft Q&A thread found in
  the same search ("Disable ctrl+shift to change text direction") confirms this is common
  enough to be a support complaint, because it collides with the ordinary
  Ctrl+Shift+Left/Right word-selection shortcut on the same keys.
- **A whole small market of Arabic-native "text fixer" web tools exists that none of the
  corpus's three prior Arabic passes surfaced**, because those passes searched for tools by
  CATEGORY (spelling, diacritization, tafqit) in English-language search, while this pass's
  Arabic-language search (`"تصحيح علامات الترقيم" العربية`) surfaced a visibly different tier:
  AI Edit, plus90.net, HIX.ai's Arabic punctuation checker, rapidtoolset.com, wordsarabic.com,
  Leviro Toolbay, Khatarabic, 07tools, muhanadalfakhouri.com, abuosama.com, mueedm.com,
  st-takla.org. None of these were independently fetched this pass (network policy), so none
  is elevated above **[search-aggregated]** confidence, but their sheer number is itself a
  finding: there is real, if fragmented and low-recognition, demand for exactly the small
  mechanical Arabic text-fixing operations (b) and (c) ask about, served by a long tail of
  single-purpose sites rather than by any single comprehensive tool, and NOT by the mainstream
  word processors this brief also asked about.
- **Word's own digit-substitution setting corroborates something the corpus already suspected
  about numeral handling being "weak" directionally**, restated here because it bears on
  tafqit: Microsoft's Globalization docs describe digits as bidi-WEAK — a run of Western digits
  inside RTL Arabic text becomes its own small LTR island that "assumes the directionality of
  the preceding character" per the bidi algorithm. This is a rendering fact, not an invoked
  operation, but it is the reason a numeral typed inline in Arabic prose already behaves
  specially before any tafqit conversion touches it at all.
- **Obsidian's `Switch Text Direction` command plus its clickable status-bar indicator is the
  cleanest "operation AND its own visible state" pairing found in this pass** — the command is
  invocable (a real Kind-1 operation, bindable to a hotkey), and the status-bar dot IS the
  control (clicking it performs the same toggle), which collapses a menu-item and a display
  indicator into one widget. No other product in the corpus or this pass does this.
- **No product anywhere in this pass or the corpus it draws on offers a document-wide,
  one-shot "fix all Arabic punctuation" or "remove all tatweel" batch command inside a
  mainstream writing product** — every batch-normalization tool found (QCRI, CAMeL,
  arabic-normalizer, Tashaphyne) is a code library or a standalone web utility a writer pastes
  text INTO, never a command inside the writer's own document editor. If a studio wanted to
  ship (b) or (c) as a genuine in-editor command, there is no existing shipped-product UI
  precedent for the FORM that command should take (a preview-and-apply dialog? an
  instant-transform? a suggestion the writer accepts per-instance, like a spelling
  correction?) — this is a real, stated gap, not a place to guess a form and call it
  confirmed.

## Honest unknowns and out-of-scope

- **Apple Pages on iOS/iPadOS** was not separately checked; the corpus's Pages findings are
  Mac-specific ("Pages on Mac" help pages).
- **Word's mobile apps** (iOS/Android/Word Online) were not checked for whether the same
  ribbon buttons and shortcuts exist there; out of scope for this pass.
- **VS Code's and Sublime's own extension marketplaces** were not searched fresh this pass for
  an Arabic-punctuation or tatweel-removal extension; the corpus's existing finding that VS
  Code's CORE RTL support is broken (Digital Orientalist source, already cited) stands, but
  whether a THIRD-PARTY extension fills either gap is unchecked and left open.
- **Mishkal's own UI** (as opposed to its diacritization ALGORITHM, already corpus-confirmed)
  was not re-checked for whether it exposes tatweel removal or punctuation conversion as
  separate menu items alongside diacritization; flagged rather than guessed.
- **Pricing/tier gating** of the AI Edit and plus90.net tools (whether punctuation-fixing sits
  behind a paywall) was not checked — out of scope for an operations-inventory pass.
- The exact WORDING Word's own UI uses for its RTL/LTR ribbon-button tooltips (as opposed to
  the button's accessible name) was not independently re-verified this pass; the corpus's
  "Left-to-right"/"Right-to-left" naming is taken from Microsoft's own support page text, which
  may differ slightly from the literal tooltip string in a specific Word build.
