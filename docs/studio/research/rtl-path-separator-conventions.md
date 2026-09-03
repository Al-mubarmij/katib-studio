# RTL path/breadcrumb separators — what glyph, and does bidi mirror it for you?

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass answering ADR 0108's own flagged gap: does a UI path separator need a different, manually-mirrored glyph in Arabic/RTL text? **CONFIRMED from the primary source and an original empirical browser test**: the plain `>` ADR 0108 already chose for LTR is itself a registered Unicode Bidi_Mirrored character (`BidiMirroring.txt`'s `003C`↔`003E` pair; UAX #9 Rule L4) and renders mirrored automatically inside RTL-resolved text — "nothing special is required," in W3C's own words — even with no `dir` attribute at all, when directly flanked by Arabic words (confirmed by building and screenshotting the actual behavior, not just reading the spec). **Confirmed live**, not just in theory: Microsoft's own Arabic support pages (fetched 2026-08-24) already write inline paths this way — "الإعدادات > أجهزتي", "الإعدادات > جهازي > رابط جهاز جديد" — literal `>`, unchanged, same File-first word order as English. **A second, genuinely different convention exists but doesn't apply here**: the widely-cited "flip the breadcrumb arrow for RTL" advice (Bootstrap's `$breadcrumb-divider-flipped`, Material Design, general RTL-styling guides) governs GRAPHICAL/icon separators in a `<nav>` breadcrumb widget, built from codepoints (arrows, `▸`-style triangles) confirmed ABSENT from Unicode's mirrored set — a different mechanism for a different UI object than the plain-text `>` in prose. The shipped `packages/packs/src/publishRecipeVocab.ts:176` string is prose with a parenthetical path mention (the same category ADR 0108 and `pointing-at-a-fact-that-lives-elsewhere.md` already cover), not a breadcrumb widget, so it falls in the first category — its hand-mirrored `◀` (U+25C0, not itself a Bidi_Mirrored character) is solving, by hand, a problem the chosen `>` glyph would already solve on its own. Honest gaps: Google's and Apple's own Arabic support prose could not be directly confirmed in this pass (fetches returned nav shells, not body text); what non-browser plain-text tools (CSV viewers, terminals) do with either glyph is untested. Checked 2026-08-24.

_Checked 2026-08-24. Discovery research, spawned by ADR 0108's own flagged gap
(`OPEN-QUESTIONS.md` §B7e's tail). ADR 0108 standardized the LTR separator to a spaced,
unbolded `>` on Microsoft/Google/Apple's published style guides, but none of those three
sources said anything about RTL, and one shipped Arabic string
(`packages/packs/src/publishRecipeVocab.ts:176`, "…(ملف ◀ نسخ هذا المشروع إلى ملف)…")
already uses a manually mirrored glyph, `◀` (U+25C0 BLACK LEFT-POINTING TRIANGLE), for
the identical job — un-researched, and flagged in ADR 0108 as "left untouched, on
purpose" pending exactly this pass._

_The open question, exactly as asked: when a UI path/breadcrumb appears in an
Arabic/RTL context, what is the evidenced real-world convention for the separator —
same glyph as LTR, a manually mirrored glyph, or does the Unicode Bidi Algorithm handle
it automatically without any authoring change at all?_

_Method note: this is a DISCOVERY pass. It goes wide for what the landscape actually
shows rather than confirming a shortlist. The short answer turned out sharper than
expected: **two genuinely different conventions exist, for two genuinely different
kinds of separator, and the shipped string is the wrong one for its own kind.**_

---

## 1. What does the Unicode Bidi Algorithm actually do to `>` in an RTL run?

**Verdict: CONFIRMED, from the primary source, and then confirmed a second way by
building and screenshotting the actual behavior in a real browser.**

Unicode ships a data file, `BidiMirroring.txt`, that pairs every character that should
swap to a mirror-image glyph when it lands inside right-to-left–resolved text. Fetched
directly (2026-08-24):

```
003C; 003E # LESS-THAN SIGN
003E; 003C # GREATER-THAN SIGN
```

— i.e. **the plain ASCII `>` (U+003E) that ADR 0108 already chose for LTR is itself a
registered Bidi_Mirrored character.** ([Unicode — BidiMirroring.txt, latest](https://www.unicode.org/Public/UNIDATA/BidiMirroring.txt),
fetched 2026-08-24; the same pairing was independently visible in
[`DerivedBinaryProperties.txt`](https://www.unicode.org/Public/UCD/latest/ucd/extracted/DerivedBinaryProperties.txt):
`003C ; Bidi_Mirrored # Sm LESS-THAN SIGN` / `003E ; Bidi_Mirrored # Sm GREATER-THAN SIGN`.)

The rule that makes this active is **UAX #9 Rule L4** (§3.4, Reordering Resolved
Levels): **"A character is depicted by a mirrored glyph if and only if (a) the resolved
directionality of that character is R, and (b) the Bidi_Mirrored property value of that
character is true."** This operates at the rendering/glyph level, not at the level of
what character is stored — the worked example the spec itself gives is `(` LEFT
PARENTHESIS, which the algorithm treats as an *opening* parenthesis semantically and
renders as `)` once its resolved level is odd (RTL). Rule L4 can be overridden by a
higher-level protocol, and two ornate-parenthesis characters (U+FD3E/U+FD3F) are
explicitly carved out as exceptions for backward compatibility — otherwise this is the
general rule, and `>`/`<` are squarely inside it. ([UAX #9 — Unicode Bidirectional
Algorithm, §3.4](https://unicode.org/reports/tr9/tr9-23.html), fetched 2026-08-24.)

**W3C's own internationalization guidance states the practical consequence in the
plainest possible terms, using this exact glyph as its example:** "You will also find
that certain characters have mirror-imaged shapes, depending on the direction of the
text where they are found… The example below uses the same angle bracket character in
all cases, but you see that it points to the right in a left-to-right context, and to
the left in a right-to-left context… There are a number of such characters, including
many that appear in pairs, such as parentheses and brackets, but also some that appear
on their own. **Nothing special is required to produce this behavior.**" ([W3C —
Unicode Bidirectional Algorithm basics](https://www.w3.org/International/articles/inline-bidi-markup/uba-basics),
fetched 2026-08-24.)

**This was then verified first-hand, not just read.** A small test page was built and
rendered in a real Chromium engine (`bidi-mirror-test.html`, screenshotted 2026-08-24):

| Row | Markup | Rendered |
|---|---|---|
| `dir="rtl"`, literal `&gt;` between two Arabic words | `ملف &gt; تسليم` | **`تسليم ‹ ملف`** — the `>` visually mirrors to look exactly like `<`, with no code change |
| `dir="rtl"`, literal `&lt;` between two Arabic words | `ملف &lt; تسليم` | **`تسليم › ملف`** — reciprocal: `<` mirrors to look like `>`, matching `BidiMirroring.txt`'s pairing exactly |
| `dir="rtl"`, manually inserted `◀` (U+25C0) between two Arabic words | `ملف &#9664; تسليم` | stays `◀`, unchanged, in every context (see §1a) |
| CSS `direction: rtl` (not the `dir` attribute), literal `&gt;` | same as row 1 | same result — the mechanism is the resolved bidi level, not which API set it |

**And it goes further than "any RTL container flips it": mirroring is driven by the
LOCAL embedding level around the character, not merely by the page or paragraph having
some `dir` set.** A second test with **no `dir` attribute anywhere** (default
left-to-right body, no `dir="auto"`) still mirrored `>` to `<` when it sat directly
between two Arabic words — because the Unicode neutral-character resolution rules (N1)
give a punctuation mark flanked by strong-RTL characters on both sides an RTL resolved
level, independent of the paragraph's own base direction. A third test —
`dir="auto"`, English word first, then `>`, then Arabic — did **not** mirror, staying a
plain `>`: with mixed flanking (LTR word on one side, RTL words on the other) and a
paragraph whose first strong character is Latin, the neutral character takes the
paragraph's own (LTR) embedding level instead. **This is exactly correct, not a bug**:
"File > ملف تسليم" genuinely does read left-to-right, and the algorithm gets that right
without being told to.

### 1a. This does NOT apply to every "arrow-shaped" character — only a specific, checkable set

This is the finding that resolves the apparent contradiction in the wider search
results (§3 below): checked directly against Unicode's own property listing, **plain
arrows (U+2190 `←`, U+2192 `→`) and the black-triangle/chevron shapes commonly used as
UI icons (U+25B8 `▸`, U+25C0 `◀`, U+25B6 `▶`, U+25C1 `◁`) are NOT Bidi_Mirrored.** They
were absent from a direct grep of `DerivedBinaryProperties.txt`'s Bidi_Mirrored listing
across the arrow block (`21xx`) and the geometric-shapes block (`25xx`) — confirmed
2026-08-24. **What IS in the mirrored set, besides brackets, is the guillemet/angle-quote
family**: U+00AB/00BB (`«`/`»`) and U+2039/203A (`‹`/`›`) are both registered pairs. So
a UI that used `›` (SINGLE RIGHT-POINTING ANGLE QUOTATION MARK) as its breadcrumb glyph
would get free automatic mirroring the same way `>` does; a UI using `▸` (BLACK
RIGHT-POINTING SMALL TRIANGLE, this studio's own pre-ADR-0108 choice) or an arrow icon
never would, no matter how the surrounding text resolves. **This is the actual line
between "reuse the same character" and "you must manually flip it" — and it runs
through the specific codepoint chosen, not through "is this RTL or not."**

## 2. Real-world evidence: does a major vendor's own Arabic product prose actually rely on this?

**Verdict: CONFIRMED for Microsoft, directly, from multiple live pages, fetched
today. Not independently confirmed for Google or Apple in this pass — a stated gap,
not a contradiction (no source found doing anything different, either).**

Microsoft's own Arabic-language support site (`support.microsoft.com/ar-sa`) was
checked directly for how it writes an inline settings/menu path inside ordinary
help-article prose — the same "path mentioned inside a sentence" shape as the studio's
own shipped string, not a breadcrumb-navigation widget. It was fetched live,
2026-08-24, across several Phone Link help pages:

- **"انتقل إلى الإعدادات > أجهزتي في Phone Link على جهاز الكمبيوتر"** — "Go to
  Settings > My devices in Phone Link on your PC."
- **"لإقران أجهزة إضافية، يمكنك العثور على خيار ربط جهاز جديد ضمن الإعدادات > جهازي >
  ربط جهاز جديد"** — a THREE-level chained path, Settings > My device > Link a new
  device.
- **"قم بإزالة iPhone® من إعدادات Bluetooth لجهاز الكمبيوتر الخاص بك بالانتقال إلى
  الإعدادات > Bluetooth & الأجهزة > إزالة الجهاز"**
- **"انتقل إلى الإعدادات > اتصال & مشاركة > الربط بـ Windows"**
- **"انتقل إلى الإعدادات > الميزات > المتقدمة > الربط بـ Windows"**

([Microsoft Support — إعداد المكالمات في رابط الهاتف](https://support.microsoft.com/ar-sa/windows/apps/phonelink/setting-up-calls-in-the-phone-link)
and [Microsoft Support — متطلبات رابط الهاتف وإعداده](https://support.microsoft.com/ar-sa/windows/apps/phonelink/phone-link-requirements-and-setup),
both fetched 2026-08-24.)

Every one of these: **uses the plain ASCII `>`, unchanged from the English original —
not a mirrored glyph, not a reversed reading order.** And every one keeps the words in
the SAME logical order as the English source ("Settings" first, then the nested item),
exactly the way "File > Copy this project to a file" keeps "File" first. Nothing here
was rewritten for direction; the sentence is typed once, in the natural reading order
a person would say the steps aloud, and the rendering engine (per §1) does the rest.
This is a first-party vendor doing, in a shipped product, precisely what §1's
mechanism predicts — not a style-guide abstraction, a live example.

**Google and Apple:** searched directly for the same pattern in their own Arabic
support content (`support.google.com`, `support.apple.com`). Several pages were
fetched, but the specific step-by-step body prose containing an inline `X > Y` mention
could not be retrieved in this pass — the fetched pages returned navigation/table-of-
contents shells rather than the numbered instruction text (a tooling limitation of this
pass, not a finding that they do something different). **Honest gap: this entry cannot
extend the three-vendor agreement pattern from `pointing-at-a-fact-that-lives-elsewhere.md`
to Arabic — only Microsoft is directly confirmed here.**

## 3. What the wider RTL/breadcrumb design-guidance search actually turns up — and why it's a different question

**Verdict: CONFIRMED as real advice, for a different UI object than the one this
question is about.**

Searching broadly for "Arabic breadcrumb RTL separator" surfaces a large, consistent
body of advice that says the opposite of §1/§2 at first glance: **"the arrows in the
breadcrumb pattern should be flipped… for RTL languages"** — repeated across generic
RTL-design articles and Material Design commentary — and Bootstrap's own component
library ships a dedicated Sass variable for exactly this,
**`$breadcrumb-divider-flipped`, defaulting to `$breadcrumb-divider`**, specifically
because Bootstrap's authors "recognize breadcrumb separators as a special case
requiring separate configuration for RTL layouts." ([Bootstrap 5 — RTL](https://getbootstrap.com/docs/5.0/getting-started/rtl/),
fetched 2026-08-24; corroborated by multiple RTL-styling summaries citing the same
"flip the arrow" rule for breadcrumb navigation.)

**This is not actually in tension with §1 — it is evidence about a different kind of
separator.** A `<nav>` breadcrumb component's divider is almost always an ICON: a
chevron glyph from an icon font, an inline SVG, or (per §1a) a geometric-shape
character like `▸`/`›`-as-icon-not-as-punctuation. None of those benefit from Unicode's
character-level mirroring unless the specific codepoint happens to be on the mirrored
list (§1a) — an SVG arrow or an icon-font glyph certainly is not, so **it has to be
flipped by hand**, via a CSS transform, a swapped icon asset, or (Bootstrap's route) a
second configured variable. That is a real, load-bearing, well-attested convention —
it is just answering "how do I flip a GRAPHICAL breadcrumb-widget divider," not "what
happens to a plain punctuation character sitting inside a sentence."

**The shipped studio string is in the second category, not the first.** `neverIncluded`
in `publishRecipeVocab.ts` is a full Arabic SENTENCE with a parenthetical menu-path
mention inside it — not a rendered `<nav>` breadcrumb component with a separator slot.
Its English sibling in `publishRecipes.ts` (the same row, same job, per ADR 0108's own
table) is exactly the "prose that names a path" shape the corpus's
`pointing-at-a-fact-that-lives-elsewhere.md` entry and ADR 0108 already cover for LTR —
so the comparable convention is §1/§2's (reuse the punctuation mark), not §3's (flip
the icon).

## 4. Accessibility angle

**Verdict: MIXED — one relevant fact is solid, the rest stays an honest unknown for
BOTH candidate glyphs equally, so it does not swing the choice either way.**

**Solid:** screen readers and other assistive technology read the LOGICAL character —
the actual stored codepoint — never the visually mirrored glyph. Mirroring (§1) is a
rendering-time glyph substitution only; the underlying text, what gets copy-pasted,
searched, or read aloud, is unchanged. ([W3C — Unicode Bidirectional Algorithm
basics](https://www.w3.org/International/articles/inline-bidi-markup/uba-basics);
general bidi-implementation summaries corroborate the same logical/visual split,
fetched 2026-08-24.) Practically: a screen reader encountering the mirrored `>` inside
Arabic text should announce it (or skip it) exactly as it would announce or skip a `>`
anywhere else — it does not suddenly become a different symbol because it LOOKS like
`<` on screen.

**Not found, for either glyph:** no source in this pass documents what a specific
screen reader actually DOES with either `>` (skip it, per the risk ADR 0108 already
quotes from Microsoft's style guide — "Menu > Go To > Folders" read as "Menu Go To
Folders" — a risk that exists identically whether the character visually mirrors or
not) or with `◀` (U+25C0, a pictographic character whose spoken name in most
screen-reader dictionaries would be something like "black left-pointing triangle," if
it is announced at all, rather than skipped as punctuation). **Neither option is
proven better for a screen reader without ADR 0108's own already-deferred fix** —
Google's `<span aria-label="and then">` treatment — which would apply identically to
whichever glyph is chosen. This does not decide the question; it just confirms
neither glyph has an accessibility edge over the other absent that fix.

## Found along the way

- **A real caveat for non-browser rendering surfaces.** The freedesktop bidi
  working-group's own terminal-emulator documentation notes implementations "usually
  prefer to take the counterpart glyph… instead of mirroring which might result in
  ugly look (e.g. in italics, or if mirrored after subpixel antialiasing treatment)" —
  i.e. even engines that DO the mirroring sometimes do it by swapping to the paired
  character rather than flipping the glyph image, and not every text-rendering stack
  (older terminals in particular) implements UAX #9 mirroring at all.
  ([freedesktop.org — BiDi in Terminal Emulators](https://terminal-wg.pages.freedesktop.org/bidi/bidi-intro/rtl-bidi-text.html),
  fetched 2026-08-24.) This is genuinely relevant to a studio that ships plain-text/CSV
  hand-off files: a browser or a modern word processor will mirror `>` correctly; a
  bare-bones CSV viewer, a terminal `cat`, or a code-diff tool might not render bidi at
  all, mirrored or not, and this pass did not test any of those specifically.
- **Copy-paste/data-integrity angle, not researched further but worth naming.**
  Because mirroring is glyph-only, a stored `>` always round-trips as `>` — search,
  export, and re-import of a "path in Arabic prose" string built with literal `>` stay
  consistent with its English sibling built the same way. A hand-typed `◀` is a
  genuinely different stored character from the English `>`, which means the same
  conceptual fact ("this is a path separator") is spelled two different ways in the
  codebase depending on language — worth knowing if a future guard (in the spirit of
  `vocabulary.test.ts`) ever wants to check that the two language variants of one
  string are doing the same job.
- **The mixed-direction test (§1, row 3) is worth keeping on record on its own**: it is
  direct, first-hand evidence that Unicode mirroring is not an "Arabic present
  anywhere → flip everything" switch. It responds to LOCAL context. A separator between
  an English word and an Arabic phrase does NOT flip, correctly, because that
  substring genuinely still reads left-to-right.
- **This studio already has a working example of the general mechanism, unrelated to
  path separators**: the existing corpus entry [`rtl-and-localization.md`](rtl-and-localization.md)
  already established that "UI mirrors with the display language, never with the
  content's direction" — this entry's finding is the character-level analogue of that
  same idea, one level down, at the level of a single punctuation mark rather than a
  whole layout.
- **`◀`/`▸` were never actually interchangeable with `>` in the first place, mirroring
  aside** — `▸` (this studio's pre-ADR-0108 separator) and `◀` (its Arabic
  counterpart) are two DIFFERENT Unicode blocks (Geometric Shapes) from `>`/`<`
  (Basic Latin, Symbol/Math class); ADR 0108's own research already established `▸`/`»`
  have zero published style-guide backing as a path separator for LTR. Nothing in this
  pass changes that — if anything it sharpens it, because `▸` additionally never
  auto-mirrors (§1a), so keeping it would always have required a hand-mirrored Arabic
  twin exactly like the one shipped today.

## Verdict

**What the evidence supports (high confidence, multiply sourced and independently
verified by direct test):** the plain `>` that ADR 0108 already chose for LTR is a
registered Unicode Bidi_Mirrored character (`BidiMirroring.txt`, confirmed
2026-08-24) and gets rendered as a leftward-pointing glyph automatically, by rule (UAX
#9 L4), in any bidi-conformant text engine — "nothing special is required," in W3C's
own words — when it sits inside text whose resolved direction is right-to-left,
including when it is directly flanked by Arabic words even with no `dir` attribute set
at all. This was confirmed both by reading the primary specification and by building
and screenshotting the actual behavior. **Real-world confirmation exists for one of the
three vendors ADR 0108 already cites**: Microsoft's own live Arabic support
documentation reuses the identical `>` character, unchanged, in the same word order as
its English source, across multiple checked pages — not a mirrored glyph, not a
reordered sentence.

**What the evidence supports, as a second, genuinely separate convention:** a large
and real body of RTL web-design guidance (Bootstrap's shipped `$breadcrumb-divider-
flipped` variable, Material Design and general RTL-styling advice) DOES call for
manually flipping a breadcrumb separator in RTL — but that guidance is about GRAPHICAL/
icon dividers inside a `<nav>` breadcrumb component, a different UI object built from
codepoints (arrow icons, `▸`/chevron glyphs) that are confirmed absent from Unicode's
mirrored set and therefore genuinely do need manual flipping. The shipped
`publishRecipeVocab.ts:176` string is prose with an inline path mention, not a
breadcrumb widget, which puts it in the first category, not the second.

**What stays unknown:** whether Apple or Google's own Arabic-localized products follow
the identical practice found for Microsoft — the fetches attempted in this pass could
not reach their equivalent step-by-step body prose, so this is an honest gap, not a
disagreement (no source found doing something different, either). What a specific
screen reader announces for a mirrored `>` versus a literal `◀` — not documented for
either glyph; ADR 0108's own deferred `aria-label="and then"` fix would apply equally
regardless of which glyph is chosen, so accessibility does not currently favor one
answer over the other. And what plain-text tools outside a browser or modern word
processor (a CSV viewer, a terminal, a diff tool) do with either glyph — genuinely
tool-dependent and outside what this pass tested.

This entry answers the question ADR 0108 deferred; it does not itself decide what
`publishRecipeVocab.ts:176` should read. That is a one-line follow-up decision now
grounded in evidence rather than guesswork.
