# Arabic read aloud, and handed off — prompters, speaking pace, captions, and the packet

**Provenance:** claude-opus-5 · subagent · 2026-09-03

**Index summary (moved from `INDEX.md` 2026-09-17, ADR 0154's one-line-per-entry rule; text unchanged):** a DISCOVERY pass on Arabic after it leaves the page: prompter and autocue practice; measured Arabic speaking rates, each with its study and whether it counts pauses (Damhoureyeh, Darawsheh, Qa'dan & Natour 2020 gives 103.8 w/m reading aloud, a 141.36 w/m male speaking rate and a 161.83 w/m articulation rate), which corrected the studio's second-hand band; Netflix's Arabic Timed Text Style Guide as a first-party published caption spec; and what Arabic survives in hand-off documents and exports.

**Date checked: 2026-09-03.** Discovery research (WebSearch/WebFetch, dated as checked, corpus
**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Checked 2026-09-03

read first). This is a DISCOVERY pass reported whole: what broadcast, prompting, subtitling and
localisation practice demand of an ARABIC script, and what controls their tools give. It is not a
proposal and not a mapping onto this studio's code; that mapping is written separately by the
orchestrator. Per the discovery-research rule (CLAUDE.md, owner directive 2026-08-23) this pass
carried no expected answer list. It reports what it found, including findings nobody asked for,
and says plainly where it failed.

## The question

What happens to Arabic text once it leaves the page. Broadcast autocue and teleprompter practice
for Arabic; how a prompter and a presenter handle Arabic script; how fast Arabic is actually read
aloud and where those figures come from; Arabic caption and subtitle standards and house specs;
how Arabic survives a hand-off document, an export and a delivery file format; and whatever else
the delivery end of the pipeline turns out to demand of Arabic.

## Method note

Corpus-first, per the research-once rule. Eight entries were read in full before any web search,
and this file cites them rather than repeating them:
[`teleprompter-apps-and-view-controls.md`](teleprompter-apps-and-view-controls.md) (2026-08-23,
extended 08-27),
[`shot-type-depiction-and-prompter-font-size.md`](shot-type-depiction-and-prompter-font-size.md),
[`transcripts-captions-and-translation.md`](transcripts-captions-and-translation.md) (2026-08-20,
extended four times),
[`timing-runtime-and-position.md`](timing-runtime-and-position.md) (2026-08-20),
[`pronunciation-guides.md`](pronunciation-guides.md) (2026-08-21, Parts C and D 08-22),
[`broadcast-rundowns-status-and-delivery-marks.md`](broadcast-rundowns-status-and-delivery-marks.md)
(2026-08-22),
[`arabic-video-production-naming-conventions.md`](arabic-video-production-naming-conventions.md),
and
[`translator-notes-and-non-translatables.md`](translator-notes-and-non-translatables.md)
(2026-08-22). Two figures held elsewhere were read directly this pass: R6 in
[`../reference/video-script-workflow-research-2026-08-17.md`](../reference/video-script-workflow-research-2026-08-17.md)
for the Arabic speaking-rate band, and the prompter font-size half of the shot-type entry.
[`rtl-and-localization.md`](rtl-and-localization.md) was read for what it already covers (UI
mirroring, numeral families) so this pass could go after text mechanics instead.

Those entries are rich on the generic forms: prompter controls across seven products including
Autocue, mirror as beam-splitter compensation in four apps out of four, the raw speed dial against
BIGVU's editable WPM, lead-in and lead-out scroll padding; the caption pipeline (Netflix's parallel
per-language files on one timeline, pivot templates, the ~42-character segment cap, the universal
source-target bilingual pane, gettext's `#, fuzzy`, coverage as a plain count, WebVTT cue settings);
a user-settable WPM as universal with presets near 100/130/160-180 and a stated 10-20% margin;
front time and back time; respelling with CAPS-for-stress from the BBC Pronunciation Unit and AP
plus the inline parenthetical pronouncer; the delivery marks `/` and `//` and underline, the
practice called woodshedding, and the negative result that "breath" is nowhere a mark distinct from
"pause"; four precedents for a source-side translator note and three for a non-translatable span.

None of them covers Arabic. The teleprompter entry has no RTL or bidi behaviour of any product, and
its `dir="auto"` note is this studio's own choice (ADR 0083 §12b), not a vendor finding. The
captions entry never fetched Netflix's Arabic style guide. The pronunciation entry is entirely
Latin-script respelling. The delivery-marks entry has no Arabic equivalent of woodshedding. The
translator-notes entry has no bidi hazard in any format. Those gaps are what the web half went
after. Every finding below states its source, its tier and its confidence.

## Is there a published Arabic-specific specification for a script that will be read?

**Verdict: CONFIRMED — one exists, and it lives in subtitling rather than prompting.**

Netflix's **Arabic Timed Text Style Guide**
(https://partnerhelp.netflixstudios.com/hc/en-us/articles/215517947-Arabic-Timed-Text-Style-Guide,
fetched 2026-09-03; Netflix's own partner-facing spec, so primary) is the richest Arabic-specific
document found in the pass, and it was entirely absent from the corpus.

**Reading speed, in characters per second rather than words per minute:**

| Track | Limit |
|---|---|
| Adult programs | Up to 20 characters per second |
| Children's programs | Up to 17 characters per second |
| SDH, adult | Up to 23 characters per second |
| SDH, children's | Up to 20 characters per second |

**Line geometry.** 42 characters per line, the same number the corpus held as the generic cue cap,
now confirmed as Arabic's. Maximum two lines. "Text should ideally be kept to one line, unless it
exceeds the character limitation." "Avoid having one word in the second line." And a preference
with no English counterpart: "Bottom-heavy pyramid subtitles are recommended", the second line
longer than the first, the opposite of the top-heavy convention taught for English.

**Line breaking by Arabic grammar.** Eight pairs may not be split across two lines. This has the
most direct bearing on any Arabic line-wrapper, because a greedy wrapper breaks them silently:

| Pair | Arabic |
|---|---|
| verb and subject | الفعل والفاعل |
| verb-attached letters and their verbs | الأحرف الملازمة للأفعال والأفعال |
| adjective and modifier | الصفة والنعت |
| possessive and possessed noun (iḍāfa) | المضاف والمضاف إليه |
| exception particle and its exception | حرف الاستثناء والاستثناء |
| vocative particle and vocative | حرف النداء والمنادى |
| preposition and its governed noun | حرف الجر والاسم المجرور |
| number and counted noun (tamyīz) | العدد والتمييز |

**Diacritics.** "The use of Arabic diacritics (*Al Harakat*) is required if their absence changes
the meaning of the word." Disambiguation-only, never full vocalisation. Three named cases. *Tanwīn
al-fatḥ*: "we put Tanween on the letter before the Alef for technical considerations", a
rendering-driven rule. *Shadda*: required to distinguish verbs, nouns and particles, and for
nunation and the feminine plural. *Ḍamma*: used in passive-voice constructions.

**Punctuation.** No space before commas, interrogation marks or exclamation marks. "Do not use
exclamation and question marks together (?! or !?)." "It is incorrect to use a comma instead of a
conjunction." Subtitles end with relevant punctuation where applicable.

**Quotation marks.** Double straight `" "` with no spaces for a regular quotation; parentheses
`( )` for quotes or names inside quotes; punctuation inside the quotes when the quote is an
independent clause. Two rules a plain text pipeline destroys: "A 'kashidah' should be added to the
article when it comes before double quotation marks", and "Keep the definite pronoun ال التعريف
outside the double quotation marks."

**Numbers.** One to ten in full letters, except references to time and dates. Above ten, numeric:
11, 12, 65, 125, 2,365. Ordinals one to nine in full letters; ordinals from ten up numeric with a
kashida, `القرن الـ15`. Four digits or more: no space, comma for thousands, `1,234`. Decimals keep
the leading zero, `0.123`. Currencies spelled out fully wherever possible, no abbreviations.
Percentages spelled out.

**Latin text inside Arabic subtitles is prohibited.** Foreign dialogue is translated when meant for
viewer comprehension. An email address or website in dialogue is transliterated and placed in
quotation marks: "Do not use Latin letters in Arabic subtitles to render an email or a website."
For a hashtag: "do not keep it in English; transliterate, translate the hashtag or insert the
symbol #".

**Italics.** "Do not use italics at all in Arabic." A flat prohibition, and the only
authoritative-sounding statement on that question the pass reached.

**Names and dialogue.** "Dialogue (including expletives) should be rendered as faithfully as
possible." "Proper names should be transliterated. Do not translate unless approved." "Nicknames
should be transliterated. Only translate if the nickname conveys specific meaning." Two speakers in
one subtitle take a hyphen followed by a space. "Do not translate words or phrases repeated more
than once by the same speaker."

**Songs.** Double quotes for lyrics and titles, quotes only at the start and end of a song or of an
interrupted portion, no italics, only `?` and `!` as punctuation.

**On-screen text, the forced narrative.** Included only when plot-pertinent, in double straight
quotes. "Never combine a forced narrative with dialogue in the same subtitle." Across multiple
subtitles, one set of quotes at the start and end of each applicable one.

**Continuity and ellipsis.** The single smart ellipsis character U+2026. No ellipses or dashes when
a sentence splits across two continuous subtitles. An ellipsis marks an intentional pause of two
seconds or more, an accidental suspension, or an abrupt interruption; an ellipsis with no space
marks a subtitle starting mid-sentence; incomplete speech ends with an ellipsis.

**The document's own gap:** it states no file-format or direction requirement. Nothing about RTL
marks, `dir`, or how the Arabic is encoded in the delivered file.

## What do the generic caption specs beside it say, and do they mention Arabic?

**Verdict: MIXED — Netflix's general guide is confirmed and mentions no RTL language anywhere; the
BBC numbers are second-hand.**

**Netflix, Timed Text Style Guide: General Requirements**
(https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements,
fetched fresh 2026-09-03 for the direction question). Minimum duration five-sixths of a second per
subtitle event, 20 frames at 24fps; maximum 7 seconds. "All subtitles should be center justified
and placed at either the top or bottom of the screen, except for Japanese, where vertical
positioning is allowed." Delivery formats deferred to a separate Netflix spec. No mention anywhere
of right-to-left languages, bidirectional text, Arabic or Hebrew; that absence is confirmed for
this document. Japanese is the only script carved out. Arabic gets a language style guide and no
technical carve-out.

**BBC Subtitle Guidelines: the primary source could not be reached.**
`bbc.github.io/subtitle-guidelines/` returned 404 and
`bbc.co.uk/accessibility/forproducts/guides/subtitles/` returned 403 through this proxy, both tried
2026-09-03. The figures below are from a secondary source, Clevercast's transcription
(https://www.clevercast.com/bbc-subtitling-guidelines/, fetched 2026-09-03): reading speed 160-180
wpm, i.e. 0.33-0.375 seconds per word, minimum 0.3 seconds per word; line length as a percentage of
picture width rather than a character count, maximum 68% of a 16:9 width and 90% of 4:3; two lines
recommended as the maximum, three permitted only when nothing critical is obscured; "Subtitles and
lines should be broken at logical points. The ideal line-break will be at a piece of punctuation
like a full stop, comma or dash"; minimum 1.5 second gap between blocks; offline centred, live
left-justified and two-line scrolling. Nothing about RTL, bidi, Arabic or non-Latin script. The
percentage-of-width limit is a materially different way of stating line length from Netflix's 42
characters, and is script-agnostic by construction, which matters for a script whose character
widths do not match Latin. Confidence mixed: the numbers are widely repeated and were not verified
against the BBC's own page.

## How does a caption file format declare that the text is right-to-left?

**Verdict: CONFIRMED — exactly one of the common formats declares direction; the rest infer it or
have no mechanism.**

**WebVTT** (https://www.w3.org/TR/webvtt1/, fetched 2026-09-03, the spec itself). No `dir`
attribute and no way to declare a cue right-to-left. Direction is inferred per cue LINE: "The base
direction of each line in a cue (which is used by the Unicode Bidirectional Algorithm to determine
the order in which to display the characters in the line) is determined by looking up the first
strong directional character in each line, using the CSS plaintext algorithm." When that guesses
wrong the author inserts U+200E LEFT-TO-RIGHT MARK or U+200F RIGHT-TO-LEFT MARK at the start of the
line, escapable as `&lrm;` and `&rlm;`. For an embedded run needing a different base direction the
spec recommends U+2068 FIRST STRONG ISOLATE and U+2069 POP DIRECTIONAL ISOLATE, escapable as
`&#x2068;` and `&#x2069;`. Two traps in the same spec: the `vertical` cue setting takes `rl` and
`lr` and is for vertical East Asian and Mongolian layout, so it is not an RTL control; and although
`position` and `align` values `start` and `end` are relative to the line's base direction ("for
left-to-right English text, 'start' means left-aligned"), "Even for horizontal cues with
right-to-left cue text, the cue box is positioned from the left edge of the video viewport."

The consequence for Arabic handed off as WebVTT: a cue line beginning with a Latin brand name, a
digit or an opening bracket before its first Arabic letter lays out left-to-right, and the fix is a
literal U+200F the writer must put there. Stated in the spec, not folklore.

**TTML2** (https://www.w3.org/TR/ttml2/, fetched 2026-09-03) defines `tts:direction` (§10.2.12,
with "Special Semantics of Direction" at §10.2.12.1), `tts:unicodeBidi` (§10.2.48, feature
designators `#unicodeBidi`, `#unicodeBidi-isolate`, `#unicodeBidi-version-2`),
`tts:textOrientation` (§10.2.45) and `tts:writingMode` (§10.2.51, features `horizontal-lr`,
`horizontal-rl`, `vertical`), plus `textAlign-relative` against `textAlign-absolute`. Honest limit:
the fetch returned the table of contents and feature designators, not the per-property value
tables. Confirmed that the properties exist and what they are named; could not verify their value
sets.

**Netflix IMSC 1.1 Text Profile**
(https://partnerhelp.netflixstudios.com/hc/en-us/articles/360053755033-Netflix-IMSC-1-1-Text-Profile,
fetched 2026-09-03) carries the most specific RTL statement found in any delivery spec.
`tts:direction` is "Only permitted for right to left languages. Prohibited otherwise."
`tts:unicodeBidi` is "Only permitted for left-to-right languages. Prohibited otherwise." The two
restrictions are mirror images, counter-intuitive enough to record. `tts:writingMode` is
"Permitted, but values are restricted depending on the language." `tts:fontSize` permits only 50%,
100% (default), 150%, 200%. `tts:displayAlign`, `tts:extent`, `tts:fontStyle`, `tts:origin`,
`tts:position` and `tts:textAlign` are permitted; `fontFamily`, `fontWeight`, `textDecoration`,
`textOutline`, `textShadow` and `lineHeight` "Should not be used." `xml:lang` "should indicate the
primary language of the document at the `tt` level." Netflix's caveat: "IMSC1.1 is only a valid
delivery format for Japanese language timed-text documents at this time."

The same profile carries a non-translatables rule inside a delivered caption file: "Words non
translated (according to our Timed Text Style Guides) should be identified with a specific
`xml:lang` attribute on a `span` element." A fifth independent precedent for a do-not-translate
mark, and the first living in a delivered timed-text file rather than a localisation interchange
format. It complements XLIFF `translate="no"`, HTML `translate="no"` and Weblate read-only in
[`translator-notes-and-non-translatables.md`](translator-notes-and-non-translatables.md), and its
shape differs from all three: a positive language tag on the span, not a negative flag.

| Format | How direction is declared |
|---|---|
| SRT | No specification at all; nothing but Unicode bidi control characters embedded in the text |
| WebVTT | No `dir`; per-line first-strong inference; author inserts U+200F or U+2068…U+2069 by hand |
| TTML / IMSC | Explicit `tts:direction`, `tts:unicodeBidi`, `tts:writingMode`, plus `xml:lang` per span |

## What do teleprompter and autocue systems do with Arabic?

**Verdict: CONFIRMED — the market leader's standard product excludes Arabic by name, and no other
vendor publishes an answer either way.**

**Autocue QMaster 1.3 User Guide** (Autocue's own PDF on its own support server, fetched
2026-09-03): https://support.autocue.com/public/Documents/QMaster%201.3/QMaster-UserGuide.pdf — its
Multilingual Support section says, verbatim:

> "QMaster can be used in many different languages but you must install the correct language fonts
> for the language that you would like to use. This is set-up from within Windows. QMaster does not
> support Complex Languages, such as Arabic. If you have a requirement to use a Complex Language
> please contact the Technical Support team at Autocue."

Vendor documentation, so confirmed. A separate product and manual does exist, "Autocue QMaster for
Complex Languages", indexed at manualshelf.com, but the direct fetch returned 403 this pass, so its
contents are not transcribed; it is the highest-value document this strand failed to reach. On the
evidence available, Arabic prompting at broadcast level is a separately-licensed variant rather
than a setting.

Other QMaster settings from the same guide, the broadcast baseline the corpus's prosumer-app survey
lacked: default read rate 180 words per minute; scroll-controller speed increments 0-63 on
two-button controllers, seven speed boxes for Contour Design devices; typeface through Format ▸
Font over named faces (Arial, Times New Roman, Comic Sans MS and others) in Regular, Bold, Italic
and Bold Italic; five customisable text colours plus a background colour; "Display Markers on
Prompt Output"; banners with "Padding" and "Trailing Gap". A separate Autocue QMaster manual states
"a font size of between 80 and 100 is advisable" (manualmachine.com transcription, fetched
2026-09-03, a secondary transcription of a vendor manual; units not stated, presumably points).
That transcription contains no Complex-Languages, Arabic or RTL content at all, placing the topic
only in the newer 1.3 guide and the separate variant.

**Autocue's current product line** (https://www.autocue.com/teleprompter-software/, fetched
2026-09-03) lists only Explorer and Pioneer and says nothing about language, RTL, Arabic or
multilingual support. Confirmed as an absence on that page.

**Autoscript, Telescript, Bodet and CuePrompter**, searched 2026-09-03: no vendor documentation
stating Arabic or RTL support, or its absence, for any of them. Autoscript's WinPlus-IP is marketed
with "Multi-Language Support" by a reseller (farralane.com), and no primary Autoscript page defines
the phrase. Could-not-verify for all four; the repetition across four vendors makes it a
documentation vacuum rather than one vendor's thin site.

**A dedicated RTL prompter app exists and its RTL claim is thinner than its name.** "RTL
Teleprompter" (App Store id6754408466, developer Recep Yusuf Tetik, v2.6 released 2025-11-04,
listing fetched 2026-09-03), localised into Arabic among ten languages. Its listed controls are the
ordinary set the corpus already enumerates: adjustable scroll speed, customisable font size and
spacing, text positioning and alignment control, touch-to-scroll or auto-scroll, exposure
compensation, dark or transparent background, orientation lock, and "Beam Splitter Mode — Mirror
text horizontally". The description names no RTL-specific behaviour beyond the app's own name. The
finding worth keeping is the market signal, that RTL prompting is underserved enough for an app to
claim it as its whole identity.

## Are diacritics used in Arabic that is going to be read aloud?

**Verdict: CONFIRMED — partial, disambiguation-driven diacritisation is the professional norm; full
vocalisation belongs to scripture, children's material and learners.**

Netflix's Arabic guide states the delivery case in a spec, quoted above. **Wikipedia, "Arabic
diacritics"** (https://en.wikipedia.org/wiki/Arabic_diacritics, fetched 2026-09-03; tertiary,
labelled as such, and consistent with the primary rule) gives the general account. Fully vocalised
text: "religious texts, children's books and works for learners are written with the full tashkīl",
plus the Qur'an and poetry, where there is "strict adherence to exact pronunciation", hadith,
Arabic Bible translations, classical works rendered for a general audience, dictionaries and
calligraphy. Selective use: it is "not uncommon for authors to add diacritics to a word or letter
when the grammatical case or the meaning is deemed otherwise ambiguous." The default: "The bulk of
Arabic script is written without ḥarakāt", and "In sentences without tashkīl, readers understand
the meaning of the word by simply using context." Marks and codepoints as given: fatḥa U+064E,
kasra U+0650, ḍamma U+064F, sukūn U+0652, shadda U+0651, the three doubled tanwīn forms, dagger
alif U+06E1, waṣla (ٱ), madda, hamza.

**Could not verify:** whether a broadcast Arabic PROMPTER shows diacritics or strips them. Searched
in Arabic and English on 2026-09-03; no published answer from any vendor or broadcaster. Given
Autocue's "does not support Complex Languages", the question may have no published answer at all.

## How many diacritics does disambiguation actually take?

**Verdict: CONFIRMED — the technique has a name, a literature, and a measured density of roughly
one in eight to one in four of the marks a fully-vocalised text would carry.**

Elgamal, Habash and colleagues, "How Much Does Lookahead Matter for Disambiguation? Partial Arabic
Diacritization Case Study", *Computational Linguistics* 48(4), 1103 onward (MIT Press, open
access), https://direct.mit.edu/coli/article/48/4/1103/112767/How-Much-Does-Lookahead-Matter-for-Disambiguation,
fetched 2026-09-03. Peer-reviewed, fetched directly.

- Named and defined: "Partial diacritization is the process of inferring a minimal subset of
  diacritics that is fundamental to disambiguate the context." The same rule Netflix states
  operationally, reached from academic work rather than house style.
- The trigger: "disambiguating diacritics are called for when the most likely interpretation —
  considering only what precedes in reading order — is erroneous." A garden path for a reader who
  cannot look ahead, which describes a person reading off a scrolling prompter.
- Scale of the ambiguity: Arabic words average "about 12 potential morphological analyses per word
  (without extra diacritics)", citing prior work.
- How few marks it takes: "To resolve such pronunciation and sense ambiguities, it is often enough
  to add only one well-chosen short vowel"; their worked example needs "only two diacritics (damma
  and sukun) added on the key letters."
- Real-world precedent, named: "In some Arabic-language media outlets (e.g., Nature in Arabic),
  partial diacritization is included to facilitate understandability."
- Empirical density: in their tweet dataset native annotators retained 19-26% of diacritics; their
  model retained about 12%.

Adjacent work located and not fetched, all real and on point: Alqahtani, Habash and colleagues,
"Light Diacritic Restoration to Disambiguate Homographs in Modern Arabic Texts", ACM TALLIP,
https://dl.acm.org/doi/10.1145/3486675; Maroun, M., "Diacritics and the Resolution of Ambiguity in
Reading Arabic" (Essex thesis),
https://repository.essex.ac.uk/22078/1/Full%20thesis-Maryse%20Maroun.pdf; a PLOS One eye-movement
study on diacritics-based lexical disambiguation,
https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0259987; and *ʔIʕrab*, the case
endings, https://en.wikipedia.org/wiki/%CA%BEI%CA%BFrab.

## How fast is Arabic actually read aloud?

**Verdict: MIXED, and the mixture is the finding — two peer-reviewed studies of young adults
reading aloud disagree by 36% on the same measure, so no single Arabic words-per-minute figure is
defensible.**

Every figure states its study, authors, journal, year and sample, and whether it is a **speaking
rate** (pauses and disfluencies counted) or an **articulation rate** (pauses and disfluencies
excluded). That distinction is load-bearing and the corpus did not carry it.

**The Syrian study**, held at R6 of
[`../reference/video-script-workflow-research-2026-08-17.md`](../reference/video-script-workflow-research-2026-08-17.md)
and read directly this pass. Marie, AlSwaiti, Ghanem, Suliman and Natour, "Speech Rate in Adult
Syrian Arabic Speakers: Preliminary Data", *Journal of Language Teaching and Research* 17(1),
12-21 (2026), DOI 10.17507/jltr.1701.02,
https://jltr.academypublication.com/index.php/jltr/article/view/11499. Sixty-five monolingual
Syrian Arabic adults (33F/32M), measured in Praat. **Speaking rates**, including natural pauses, in
words per minute:

| Task | Mean WPM | SD | Range |
|---|---|---|---|
| Reading aloud | 103.8 | 11.9 | 70.4-127.3 |
| Spontaneous conversation | 117.6 | 15.8 | 83.4-165.4 |

**The Jordanian study**, cited second-hand in the corpus through the Syrian paper and fetched in
full this pass as a primary source. Damhoureyeh, M. A., Darawsheh, W. B., Qa'dan, W. N., and
Natour, Y. S. (2020), "Preliminary Speech Rate Normative Data in Adult Jordanian Speakers",
*Journal of Language Teaching and Research* 11(2), 204-211, DOI 10.17507/jltr.1102.08,
https://www.academypublication.com/issues2/jltr/vol11/02/08.pdf. Fifty-one participants (23M/28F),
aged 18-25, mean 20.82 ± 1.52. Reading passage: "a selected paragraph from a refereed journal"
containing all Arabic sounds and more than 308 words.

| Measure | Spontaneous | Reading aloud |
|---|---|---|
| Articulation rate (excludes silences and disfluencies) | 140.07 ± 28.59 w/m | 161.83 ± 36.80 w/m |
| Speaking rate (includes silences and disfluencies) | 124.51 ± 25.34 w/m | 141.36 ± 16.76 w/m |

The paper defines both: speaking rate is "calculated by dividing the number of syllables or words
by the time unit including the silence intervals and disfluencies"; articulation rate uses "the
same formula … but with exclusion of silence intervals and disfluencies."

**A correction to what the repo held.** R6 recorded the Jordanian reading figure as approximately
141.8 wpm, taken through the Syrian paper's citation. The paper's own table says 141.36 ± 16.76. No
conclusion changes, and the figure is now first-hand. The likely source of the drift is visible in
the Jordanian paper's own comparison table: 141.8 is the Nepali male reading figure it tabulates.

**Which rate matches which use.** A teleprompter scrolls continuously, so the rate matching a
scroll is the articulation rate; total runtime and any front-time or back-time arithmetic (see
[`timing-runtime-and-position.md`](timing-runtime-and-position.md)) match the speaking rate. For
Jordanian Arabic reading aloud those differ by about 20 wpm, 161.8 against 141.4, a 14% gap. Any
single "Arabic wpm" is under-specified unless it says which it is.

| Source | Dialect | Reading aloud, speaking rate | Reading aloud, articulation rate |
|---|---|---|---|
| Marie et al. 2026, JLTR 17(1), n=65 | Syrian | 103.8 ± 11.9 (range 70.4-127.3) | not extracted this pass |
| Damhoureyeh et al. 2020, JLTR 11(2), n=51 | Jordanian | 141.36 ± 16.76 | 161.83 ± 36.80 |

Two peer-reviewed studies, both in the same journal, both on young adults reading aloud, disagree
by about 37 wpm on the same measure. The Syrian paper says as much: "speech rates may be vastly
different between languages and even dialects of a specific language, further studies may be
needed." Confirmed that the disagreement is real; unresolved as to cause, whether dialect, passage
difficulty, or measurement convention. The repo's existing conclusion, that no single Arabic number
is defensible as a silent default the way 150 is for English, stands, now on first-hand evidence
from both papers.

**Comparison figures the Jordanian paper tabulates**, not previously in the corpus. Nepali (Duwal
et al. 2016): speaking rate 154.4 w/m spontaneous, 128.85 w/m reading, males 141.8, females 115.9.
American English (Jacewicz et al. 2009): articulation rate 5.12 syllables per second spontaneous,
3.40 reading. Irish English (Lee and Doherty 2017) and New Zealand English (Robb et al. 2004)
reported there in syllables per minute.

**Could not verify:** Coupé, Oh, Dediu and Pellegrino (2019), "Different languages, similar
encoding efficiency", *Science Advances* 5(9), eaaw2594, DOI 10.1126/sciadv.aaw2594, the
cross-language speech-rate and information-rate study. science.org returned 403 and the PMC mirror
a CAPTCHA, both 2026-09-03. Whether Arabic is among its languages, and its syllables-per-second
figure if so, is unverified. The one clean high-value follow-up: if Arabic is in that dataset it
would be the best cross-linguistically comparable rate figure available.

**Also located and not fetched:** Aldholmi (2021), "Perception of Standard Arabic Synthetic Speech
Rate", Interspeech 2021,
https://www.isca-archive.org/interspeech_2021/aldholmi21_interspeech.pdf, on the *perceived* rate
of MSA synthetic speech; and the *Arabic Speech Rhythm Corpus: Read and Spontaneous* (LREC 2020),
https://aclanthology.org/2020.lrec-1.657.pdf.

## What does Arabic voice-over and dubbing practice ask of a script?

**Verdict: MIXED — the one vendor account found is useful and unsourced, and the text-to-speech
vendor checked asks for nothing Arabic-specific at all.**

**Industry Arabic, Arabic Voiceover Services**
(https://industryarabic.com/arabic-voiceover-services/, fetched 2026-09-03; tier: vendor marketing,
a MENA-specialist language services vendor describing its own process). Its pacing claim: "Arabic
recorded narration typically runs 15-25% longer than the equivalent English", a duration expansion
figure and the closest thing found to an Arabic-against-English pacing ratio outside the
peer-reviewed WPM studies. Confidence mixed: one vendor's figure, unsourced. On process: "We adapt
the script to your video's timing during translation, rather than discovering the problem in the
recording booth." On dialect, as a content-type decision: "Modern Standard Arabic for documentary,
news, education, and most corporate content. Regional dialects for marketing, drama, and
audience-specific work." An Arabic linguist directs the session and "Performances are coached in
real time." The page says nothing about script formatting, diacritics or a pronunciation guide, an
honest absence given that [`pronunciation-guides.md`](pronunciation-guides.md) already records the
VO "P-Guide" as a separate reference document.

**Narakeet Arabic TTS** (https://www.narakeet.com/languages/text-to-speech-arabic/, fetched
2026-09-03), checked specifically for whether a TTS vendor asks for diacritics. It does not mention
tashkīl, pronunciation overrides, phonetic spelling, number handling, or Latin text inside Arabic,
at all. Locale voices listed: Emirati, Iraqi, Egyptian, Tunisian, Lebanese, Omani, plus voices of
unspecified dialect. An honest negative result.

## What must an as-recorded dubbing script contain?

**Verdict: CONFIRMED — Netflix publishes a full spec, and it is not Arabic-specific.**

Netflix, "As Recorded Dubbing Script Scope of Work"
(https://partnerhelp.netflixstudios.com/hc/en-us/articles/4407306862611-As-Recorded-Dubbing-Script-Scope-of-Work,
fetched 2026-09-03), primary. The only published spec for the contents of a dubbing script this
pass reached.

- Content: "a transcription of the audio and Forced Narratives (FN) in the target language of the
  secondary audio", covering "all discernible audio and text elements needed for viewers who watch
  the dubbed version."
- Formatting: sentence case with proper punctuation, no ALL CAPS. "The text in the events should
  not have any spelling or typing errors unless they are intentional."
- Timing: events "timed to the first and last spoken word the event transcribes", duration matching
  the audio. For a pause of two seconds or more, "always use a new event when the dialogue
  continues."
- Characters: "Each event should represent the dialogue of one individual character. Do not list
  multiple characters in the same event." Crowd noise is marked WALLA, "indistinct murmuring noise
  of a crowd", separated by a dash or colon.
- Non-verbal marks, the direct analogue of the woodshedding marks in
  [`broadcast-rundowns-status-and-delivery-marks.md`](broadcast-rundowns-status-and-delivery-marks.md):
  "Any reactions and efforts that are included in the event's dialogue field must be enclosed in
  parentheses ( ), brackets [ ], or curly brackets { }." And they "should not anchor timing —
  Events should be timed based on the first and last words spoken." The mark is typographically
  inside the line and excluded from its measurement.
- Delivery: "You must deliver dubbing scripts in TTAL format", by direct upload or Netflix's Script
  Authoring tool, due three calendar days before the secondary audio.
- Terminology: episode titles checked in Terminology first, and "Do NOT translate the main title
  freely. Always use the approved MT translation found in Terminology." A sixth precedent for an
  approved-term register, and unlike the interchange-format ones it is authoritative over the
  translator rather than advisory.

## How much longer does Arabic run than English?

**Verdict: MIXED and weakly supported — two low-tier sources land in the same 15-25% neighbourhood
from different directions, and neither cites evidence.**

Andiamo, "Expansion and contraction factors"
(https://www.andiamo.co.uk/resources/expansion-and-contraction-factors/, fetched 2026-09-03) gives
Arabic as +20% to +25% from English; from the same table, Croatian +15%, Czech +10%, French
+15-20%, Greek +10%. The page states no methodology and names no source. Industry Arabic, above,
gives 15-25% longer as a spoken duration rather than a character count. The two agree in range
while measuring different things, which is mildly reassuring and is not evidence. Treat "Arabic
runs roughly a fifth longer than English" as a rule of thumb with no authoritative backing found,
and do not compute anything from it.

## What are the mechanics of bidirectional text, and which controls fix what?

**Verdict: CONFIRMED — W3C states the mechanism and the recommended controls, and the
recommendation is isolates over embeddings.**

**W3C i18n, "How to use Unicode controls for bidi text"**
(https://www.w3.org/International/questions/qa-bidi-unicode-controls.en.html, fetched 2026-09-03),
primary. The complete inventory:

| Class | Characters | Codepoints |
|---|---|---|
| Isolates (recommended) | LRI, RLI, FSI, PDI | U+2066, U+2067, U+2068, U+2069 |
| Embeddings (less preferred) | LRE, RLE, PDF | U+202A, U+202B, U+202C |
| Overrides | LRO, RLO | U+202D, U+202E |
| Single marks | LRM, RLM | U+200E, U+200F |

W3C's wording: "in an ideal world you would want to follow the recommendation of the Unicode
Standard to use RLI and LRI, and avoid using RLE and LRE", because isolates prevent unwanted
interaction with surrounding text whereas embeddings "allow embedded text to interact with
surrounding content, so risk of spillover effects." For plain text with no markup, paired isolates
(RLI…PDI) or embeddings (LRE…PDF) delimit a directional range. LRM and RLM are single characters:
they can tell the algorithm "the 5 is part of the LTR text" and "cannot… establish a base direction
for an embedded range of inline text." The page does not mention ALM, U+061C ARABIC LETTER MARK.

**W3C i18n, "Unicode Bidirectional Algorithm basics"**
(https://w3c.github.io/i18n-drafts/articles/inline-bidi-markup/uba-basics.en, fetched 2026-09-03),
primary, transcribed because it is the mechanism under every finding above and because
[`rtl-and-localization.md`](rtl-and-localization.md) covers UI mirroring rather than text mechanics.

- Base direction "establishes a directional context that the bidi algorithm refers to at various
  points"; "the order in which directional runs are displayed across the page depends on the
  prevailing base direction."
- The algorithm "produces a separate *directional run* out of each sequence of contiguous
  characters with the same directionality", characters being strong (LTR or RTL by script) or
  neutral and weak (spaces, punctuation, numbers).
- Neutrals between same-direction characters "will also assume that directionality" and extend the
  run, which "is why the three arabic words in the following example are read from right to left as
  a single directional run – including the two intervening spaces."
- Neutrals at a run boundary are "treated as if they have the same directionality as the prevailing
  *base direction*."
- The spillover problem, named: trailing punctuation after Arabic in an LTR context lands on the
  wrong side, so an `!` after Arabic defaults to the right; the fix is to redefine the base
  direction for that embedded segment.
- Numbers have "weak directionality" and "run left-to-right within the right-to-left flow" without
  breaking the run, "seen as part of the preceding Arabic text."
- Embedding changes base direction for a segment plus its punctuation and fixes spillover;
  isolation stops the algorithm bridging conceptually separate items through neutrals, their
  example being a restaurant name and its rating number.

**W3C i18n, "Structural markup and right-to-left text in HTML"**
(https://www.w3.org/International/questions/qa-html-dir, fetched 2026-09-03), primary. `dir` values
are `ltr`, `rtl`, `auto`. "If the overall document direction is right-to-left, add `dir="rtl"` to
the `html`", and below that "only use the `dir` attribute on structural elements on the rare
occasions when the base direction needs to change." On `dir="auto"`: "the browser will look at the
first strongly typed character in the element and work out from that what the base direction" is,
skipping text inside `bdi`, `script`, `style`, `textarea`, and any element with its own `dir`. Use
`auto` for form inputs of unknown direction, inserted or dynamic text from a database, block
content mixing directions, and a `textarea` holding multilingual paragraphs. And: "Do *not* use CSS
to apply base direction in HTML pages", because "you want the directional information to be
available even when the CSS is not." Avoid `right` and `left` HTML attribute values; use logical
`start` and `end`.

## What breaks Arabic on the way out, format by format?

**Verdict: CONFIRMED for the formats reached; DOCX could not be verified.**

| Hand-off format | What carries direction | The hazard |
|---|---|---|
| Plain text (.txt) | Nothing but embedded controls | Base direction is whatever the reading application guesses; only RLI…PDI and RLM inside the bytes travel |
| SRT | Nothing | No spec, no direction field; RTL survives as Unicode content plus whatever the player guesses |
| WebVTT | Per-line first-strong inference | A line beginning with a Latin word, digit or bracket flips to LTR; needs a literal U+200F |
| TTML / IMSC | `tts:direction`, `tts:unicodeBidi`, `tts:writingMode`, `xml:lang` | Netflix's profile makes `tts:direction` RTL-only and `tts:unicodeBidi` LTR-only |
| HTML | `dir` on `html`, `bdi` and `bdo` inline | Never set direction in CSS alone |
| CSV | Encoding, not direction | The classic Arabic failure here is encoding; see below |
| DOCX | Word's own RTL paragraph and run properties | Not verified this pass |

**CSV and Excel: the Arabic hazard is encoding rather than bidi.** CairoSoftware,
https://www.cairosoftware.com/en/blog/post/arabic-characters-garbled-symbols-excel-csv-fix/, fetched
2026-09-03; tier: a vendor blog whose technical account matches the widely known behaviour. The
cause is that "a file is created using one encoding (usually UTF-8), but the program opening it
(like Excel in its default mode) tries to read it as if it were a different encoding (ANSI)." The
stated fixes: import through Data ▸ Get Data ▸ From Text/CSV with the encoding set to Unicode
(UTF-8) rather than double-clicking the file; for older government or accounting exports try
"Arabic (Windows)" or "1256: ANSI Arabic"; when re-saving choose "CSV UTF-8 (Comma delimited)"
rather than plain CSV. The page does not mention the BOM. Confidence mixed: the mechanism is widely
corroborated, the menu wording is one vendor's.

**Smartling, Right-to-left (RTL) Languages**
(https://help.smartling.com/hc/en-us/articles/1260802028830-Right-to-left-RTL-Languages, fetched
2026-09-03; tier: a localisation platform's own product docs). 34 RTL language variants across
Arabic, Hebrew, Persian, Kurdish, Panjabi-Shahmuki, Pushto, Uyghur, Urdu and Yiddish, with locale
IDs of the `ar-SA` shape. "RTL content is displayed in the Smartling Dashboard and CAT Tool in the
same way as with any LTR language, however, the strings are displayed as expected, from right to
left." For HTML files it names `<html dir='auto'` or `<html dir='rtl'`, and auto-inserts
`<html dir='rtl'>` into an HTML context file; resource and business documents "Display RTL by
default." It states the bidirectionality plainly: "Most RTL languages such as Arabic and Hebrew are
bidirectional scripts, meaning they can contain both right-to-left and left-to-right within the
same sentence." DTP caveat: "Some right-to-left characters may be wider or shorter than
left-to-right characters, giving a different visual appearance", so PDFs and InDesign files need
post-translation DTP.

## What does the layout authority for the script say?

**Verdict: CONFIRMED — W3C's Arabic & Persian Layout Requirements is the primary layout authority,
none of it was in the corpus, and it settles the digit trap outright.**

W3C, *Arabic & Persian Layout Requirements* (ALReq), https://www.w3.org/TR/alreq/, fetched
2026-09-03. A W3C Working Group Note.

- **§7.1 Line breaking.** "When Arabic text doesn't fit within the available line width, the text
  is wrapped to the next line between words." Words are not broken across lines in normal
  circumstances, and the document does not address hyphenation for Arabic. Arabic wraps at word
  boundaries only, with no hyphenation escape valve of the kind English has. That is the layout
  fact underneath Netflix's grammatical no-split list.
- **§7.2 Justification, six named mechanisms rather than one.** Inter-word spacing; intra-word
  spacing; alternative letter shapes "while preserving its joining form"; ligatures; kashida
  (§7.2.5, "extending the horizontal connection between joined letters"); tatweel (§7.2.6, "a
  dual-joining character [U+0640] that can be inserted between two joined letters to widen their
  connection"). The spec's verdict on the mode: "justified is the most challenging, as it requires
  changing the widths of the lines to a predefined measure."
- **§7.3 Letter-spacing.** Arabic stretching is not letter-spacing: "These instances do not
  correspond to letter-spacing in non-cursive scripts, however." CSS `letter-spacing` applied to
  Arabic is a category error rather than a style choice.
- **§6.1.2 Digits, three families, and the bidi trap at spec level.** European numerals (0-9) carry
  bidi category **EN**; Arabic-Indic numerals (٠-٩) carry **AN**; Eastern Arabic-Indic numerals
  (۰-۹) carry **EN**. "The difference in bidirectional category between Arabic-Indic digits and
  Eastern Arabic-Indic digits is due to the difference in the behavior desired in Arabic vs.
  Persian." Two visually similar Arabic digit sets behave differently under the bidi algorithm.
- **§4.2.7 and §4.2.8 Diacritics.** "More than one diacritic can occur after a single base
  character and all of them should be visually attached to the same character." And "Some fonts
  display short vowel diacritics at the same height, while others vary the height."
- **§7.4 Line height.** "Arabic ascenders and descenders extend much further than those of the
  Latin script, and care must be taken to correctly align text in the different scripts." The
  closest thing found to an authoritative statement that Arabic needs more vertical room than Latin
  at the same nominal size; it bears on prompter line spacing and on a two-line caption box.
- **A gap in the spec itself:** ALReq does not address italic or bold appropriateness for Arabic,
  which leaves Netflix's flat "Do not use italics at all in Arabic" as the only
  authoritative-sounding statement found on that question.

**UAE Government Design System, typography** (https://designsystem.gov.ae/guidelines/typography,
fetched 2026-09-03; tier: a government design system, so a real published standard, national rather
than script-wide). Primary Arabic face Noto Kufi Arabic, secondary Alexandria for headings and
titles. It does not prescribe a different size for Arabic against Latin: the same 12-step scale at a
1.333 ratio on a 16px base serves both. Minimum `line-height` 1.5 for main paragraph content, not
differentiated by script. Line length "between 60 and 100 characters", not differentiated by script.
Heavy weights for headings, regular and medium for body. Nothing about mixing Arabic and Latin.

**On "does Arabic need a bigger point size than Latin": could not verify.** The widely repeated
designer claim was not confirmed by any authority reached this pass. ALReq §7.4 supports more
vertical room; the UAE system uses the same size scale for both scripts. Do not assert the size
claim.

## Is Arabic script an input problem as well as an output one?

**Verdict: MIXED — the speech-to-text side corroborates code-switching as normal Arabic production
speech; Arabic screen-reader behaviour could not be verified at all.**

**Speechmatics, Arabic speech-to-text** (https://www.speechmatics.com/speech-to-text/arabic, fetched
2026-09-03; tier: vendor product marketing, so its accuracy claims are its own). Variants: "Modern
Standard Arabic (MSA), plus regional varieties such as Egyptian, Levantine (Syrian, Lebanese,
Palestinian, Jordanian), Gulf, and Maghrebi (Moroccan, Algerian, Tunisian)." The technical statement
that lines up with the diacritics findings: "Diacritics in written Arabic are often omitted, which
complicates machines' ability to determine the exact intended word." The page does not say whether
its own output carries diacritics, an honest gap. Code-switching is a first-class feature: a
"bilingual model to support code-switching", which "handles code-switching (switching between
Arabic and English mid-sentence) natively." That corroborates from the recognition side what
[`arabic-video-production-naming-conventions.md`](arabic-video-production-naming-conventions.md)
found from the vocabulary side, that terms such as B-roll and hook stay in English inside Arabic
sentences. Its claimed WER of 4.5%, "up to 96% word accuracy" and "at least 35% fewer errors than
any other provider" are vendor claims and are unverified.

**Arabic screen-reader support: could not verify.** The Mada Assistive Technology Portal page on
NVDA with Arabic voices (https://at.mada.org.qa/technology/nvda-with-arabic-voices/, fetched
2026-09-03) contained only NVDA's generic description, with no Arabic voice list, no limitations,
nothing about diacritics. No other authoritative source on how a screen reader treats Arabic
diacritics, or on Arabic screen-reader conventions, was reached this pass.

## What rules is an Arabic broadcast script written to, in Arabic?

**Verdict: MIXED tier, CONFIRMED convergence — the one Arabic-language source reached is indicative
rather than authoritative, and one of its rules matches Netflix's spec exactly.**

Eskchat (an Arabic media-education site), «لغة الأخبار في الراديو والتليفزيون», the language of news
on radio and television, https://www.eskchat.com/article-3793.html, fetched 2026-09-03. Tier: a
media-education site rather than a broadcaster's own style guide, so indicative. It is the only
Arabic-language broadcast-writing source this pass reached.

| Arabic | English |
|---|---|
| «أن تكون الجمل قصيرة – أن تكون الجمل الإذاعية مباشرة» | Sentences must be short and direct for broadcast |
| «تجنب الجمل الاعتراضية – أن يكون الفاعل قريباً من الفعل» | Avoid parenthetical clauses; keep the subject close to the verb |
| «تجنب الكلمات الغامضة أو الغير مفهومة» | Avoid obscure or incomprehensible words |
| «تجنب المصطلحات الفنية المتخصصة» | Avoid specialised technical terminology |
| «تحويل الأرقام المطولة إلى عقود (44968 تحول إلى 45 ألفا)» | Round long numbers (44,968 becomes 45 thousand) |
| «التأكد من صحة أسماء الأجانب» | Verify the accuracy of foreign names |
| «استخدم صيغة المضارع ما أمكن» | Use the present tense wherever possible |

**The convergence worth naming.** "Keep the subject close to the verb" (الفاعل قريباً من الفعل) is
the composition-time form of the first rule in Netflix's Arabic line-break list, "do not separate
الفعل والفاعل across lines." Two independent sources, one about composing a script for the ear and
one about breaking a caption line, name the same Arabic verb-subject bond as the thing that must not
be pulled apart. No English analogue appears in any line-break guidance found this pass, where the
advice is only to break at punctuation.

Other Arabic-language sources located, not fetched: «محاضرات في الكتابة للراديو والتليفزيون», a full
lecture text on archive.org, and a Syrian Virtual University course PDF «كتابة وتحرير الأخبار II»
(pedia.svuonline.org, ISSN 2617-989X). Both are substantive Arabic-language broadcast-writing
teaching material and the best unread sources for this sub-question.

## Can the aggregated per-language subtitle spec tables be trusted?

**Verdict: REFUTED for the one checked — it contradicts the primary source it names, on Arabic's own
number.**

SubLingo, "Subtitle Limits by Language" (https://sublingo.cc/guides/subtitle-specs-by-language,
fetched 2026-09-03) tabulates Arabic as maximum 17 CPS, 42 characters per line, right-to-left, and
about +25% length against English, citing "Netflix Timed Text Style Guides (per-language) and
standard localization expansion tables." Netflix's own Arabic guide, fetched the same day, says 20
CPS for adult programs; 17 is Netflix's children's limit, and also Spanish's adult limit. The
aggregator contradicts the source it names. Its other figures hold: 42 characters per line and the
RTL flag match Netflix, and its +25% expansion sits inside the Andiamo and Industry Arabic range.
Recorded as a warning, because these secondary tables dominate search results and are not reliable
for a per-language number. Go to the style guide.

**Arabic subtitling has a real academic literature, located and not fetched**, a genuine follow-up
seam:

- "Mapping Arabic Subtitling Conventions: The Case of Dubai One and MBC 2",
  https://mapaccess.uab.cat/publications/book-chapter/mapping-arabic-subtitling-conventions-case-dubai-one-and-mbc-2.
  The most on-point unread item for Arab *broadcaster* conventions as opposed to a streaming
  platform's spec.
- "Reconceptualising Typeface Norms in Arabic Subtitling: Towards a Prescriptive Framework Based on
  Cognitive Readability" (Thawabteh et al.), researchgate 394435739. On Arabic subtitle typeface
  readability, a question no vendor spec answers.
- "Subtitling Research in the Arab World: Review Article", researchgate 366778423.
- Al-Adwan, A. (2024), "Lost in subtitling: do Arabic satellite TV channels and DVDs speak the same
  language?", *Humanities and Social Sciences Communications* 11, 1247, DOI
  10.1057/s41599-024-03120-3. Fetched 2026-09-03 and checked: it is about censorship strategies
  (euphemisation, semantic mistranslation, omission) across MBC4 against DVD versions, not technical
  parameters. Recorded so nobody re-fetches it hoping for numbers.

## Why does default Arabic screen type look the way it does?

**Verdict: CONFIRMED as to what the source says, with a stated limit on how far it extends.**

"Simplified Arabic" (Yakout, in use since 1967), https://en.wikipedia.org/wiki/Simplified_Arabic,
fetched 2026-09-03. It is "a simplified Arabic font that allowed Arabic text to be composed using a
Linotype machine", which "became one of the most widely used typefaces for composing Arabic
newspapers." Developed by Kamel Mrowa, founder of *Al-Hayat*, with the lettering artist Nabih
Jaroudi and Linotype & Machinery Ltd under Walter Tracy. Its mechanism: it took "inspiration from
Arabic typewriters, which, by overlapping the letters, condensed the four forms of each Arabic
letter (isolated, initial, medial, and final) into two (isolated-final and initial-medial)", so it
fit a single 90-channel Linotype magazine. The default Arabic screen face most systems reach for
descends from a technical compromise made for typesetting machinery rather than from a
reading-at-distance design. The article makes no claim about broadcast or subtitle use, so do not
extend it there.

## What the landscape looks like, pulled together

**1. A real, published, Arabic-specific specification for a script that will be read exists, and it
lives in subtitling rather than prompting.** Netflix's Arabic Timed Text Style Guide is complete and
enforceable: reading speed in CPS, line geometry, grammatical line-break prohibitions, a diacritics
policy, punctuation, numbers, transliteration rules, a flat ban on italics. Nothing comparable
exists for teleprompting.

**2. The prompting side is close to a vacuum, and the market leader says so out loud.** "QMaster
does not support Complex Languages, such as Arabic." Autoscript, Telescript, Bodet and CuePrompter
publish nothing on RTL either way, and an App Store app called "RTL Teleprompter" names no RTL
feature. Every teleprompter convention in this project's corpus, the font-size bands, the words per
line, mirror, reading position, focus and dim, lead-in padding, came from products that either
exclude Arabic or never mention it. That is the most important thing this strand found: those are
English numbers and were never Arabic numbers.

**3. Diacritics are a disambiguation tool for read-aloud Arabic rather than a completeness
exercise**, on three independent lines: Netflix's spec ("required if their absence changes the
meaning"), the general account of Arabic orthography (full tashkīl belongs to scripture, children's
books and learners), and the computational-linguistics literature, which names the technique
*partial diacritization*, puts the ambiguity at about 12 morphological analyses per undiacritised
word, notes that "often… only one well-chosen short vowel" fixes it, measures annotators keeping
19-26% of the marks, and cites Nature in Arabic doing it in production.

**4. Arabic has grammatical bonds that must not break across a line, and English has no equivalent
rule.** Netflix lists eight. ALReq adds the layout fact underneath: Arabic wraps between words only,
with no hyphenation. Arabic broadcast-writing teaching independently names the verb-subject bond as
a composition rule. A naive greedy word-wrapper, which is what most caption chunkers are, breaks
these silently.

**5. Direction is declared in exactly one of the common hand-off formats and inferred or absent in
the rest.** TTML and IMSC have `tts:direction`, `tts:unicodeBidi` and `xml:lang`; WebVTT infers per
line from the first strong character and needs a literal U+200F when that guess is wrong; SRT and
plain text have nothing; CSV's Arabic failure is encoding rather than bidi; HTML must declare `dir`
in markup, never in CSS. And two Arabic digit families that look alike carry different bidi
categories, AN against EN (ALReq §6.1.2).

**6. There is no defensible single "Arabic words per minute."** Two peer-reviewed studies of young
adults reading aloud disagree by 36% (Syrian 103.8, Jordanian 141.4 wpm speaking rate), and the
Jordanian paper puts the articulation rate for the same task another 20 wpm higher at 161.8. Any
Arabic pace figure must state its dialect and whether it includes pauses. The repo's existing
refusal to hardcode one was right.

**7. "Non-translatable" has a fifth precedent, and it is positive rather than negative.** Netflix's
IMSC profile tags untranslated words with `xml:lang` on a `span` rather than flagging them
`translate="no"`, and its dubbing scope of work goes past advisory: "Do NOT translate the main title
freely. Always use the approved MT translation found in Terminology."

**8. Arabic production speech is routinely code-switched, and the tools know it.** Speechmatics
ships a bilingual model for "switching between Arabic and English mid-sentence", and the corpus's
own Arabic naming pass found B-roll, hook and others kept in English inside Arabic sentences. Any
Arabic-script feature that assumes a monolingual run is modelling something that does not exist.

## Found along the way

Citable things outside this strand's question, kept so they are not re-bought:

- **Netflix's `xml:lang`-on-a-span convention for untranslated words** is a clean precedent for any
  mixed-language document that has to survive a hand-off, beyond captions.
- **Netflix's dubbing-script bracket convention**: reactions and efforts go in `( )`, `[ ]` or `{ }`
  and are excluded from the event's timing. An industry precedent for annotation living inside the
  line typographically and outside it for measurement, the architecture this repo already uses for
  prompter guides and delivery marks.
- **WALLA** is the industry word for indistinct crowd murmur in a dubbing script.
- **Netflix bans italics in Arabic outright.** A language-agnostic italic button offers an Arabic
  writer a control the trade forbids. Bold carries no such prohibition in any source found.
- **ALReq §7.3: Arabic "letter-spacing" is a category error**, relevant to any CSS applying tracking
  globally; **§7.2 lists six justification mechanisms** (inter-word, intra-word, alternative shapes,
  ligatures, kashida, tatweel U+0640), useful if justified text is ever offered.
- **Netflix's Arabic bottom-heavy pyramid line preference** is the opposite of the top-heavy
  convention taught for English subtitles. Worth knowing before any auto-wrapper is written.
- **The kashida-before-a-quotation-mark rule and the kashida-in-ordinals rule** (`القرن الـ15`) are
  two Arabic typographic conventions a plain text pipeline will destroy.
- **W3C: "Do *not* use CSS to apply base direction in HTML pages"**, because "you want the
  directional information to be available even when the CSS is not." A one-line rule with broad
  application to any HTML this repo emits.
- **The isolate characters U+2066 to U+2069 are the recommended bidi controls**; embeddings (LRE,
  RLE, PDF) are discouraged by both Unicode and W3C because they permit spillover.
- **Excel's Arabic-CSV failure is fixed at import rather than export**: Data ▸ Get Data ▸ From
  Text/CSV with the encoding set to Unicode (UTF-8); legacy Arabic exports may need Windows-1256;
  re-save as "CSV UTF-8 (Comma delimited)".
- **Smartling supports 34 RTL locale variants** across nine languages, a concrete number for how
  large the RTL locale space is.
- **A vendor-stated Arabic dialect-selection rule**: "Modern Standard Arabic for documentary, news,
  education, and most corporate content. Regional dialects for marketing, drama, and
  audience-specific work" (Industry Arabic).
- **"Simplified Arabic" and Yakout's four-forms-to-two compromise** is useful history for any
  conversation about why default Arabic screen type looks the way it does.
- **The aggregated "subtitle specs by language" tables are unreliable.** One contradicted the very
  Netflix guide it cited, on Arabic's own number.
- **Autocue's default read rate is 180 wpm**, and one of its manuals advises "a font size of between
  80 and 100". Two broadcast-baseline figures the corpus's prosumer-app survey lacked.

## What this pass could not verify

- **The Autocue QMaster for Complex Languages manual** (manualshelf.com) returned 403. The
  highest-value unread document, and the only thing found that would say what a real broadcast
  prompter does with Arabic.
- **Whether an Arabic broadcast prompter shows or strips diacritics.** Searched in English and in
  Arabic; no published answer from any vendor or broadcaster.
- **The BBC Subtitle Guidelines primary source.** Both known URLs returned 403 or 404 through this
  proxy, so the BBC numbers above come from a secondary transcription.
- **Coupé et al. 2019 (Science Advances)**, and so whether Arabic is in the cross-language
  speech-rate dataset. science.org returned 403 and the PMC mirror a CAPTCHA.
- **Any Arabic font size or characters-per-line figure for a prompter.** None exists in any source
  reached. The corpus's 48-72pt, 8-12 words and 30-45 characters are English figures.
- **Whether Arabic needs a larger point size than Latin.** ALReq supports more vertical room at
  §7.4; the UAE design system uses the same scale for both. The common designer claim was not
  confirmed by any authority.
- **Arabic screen-reader behaviour**, especially with diacritics. The one authoritative-looking
  source (Mada, Qatar) contained nothing on it.
- **DOCX and Word RTL specifics.** The Microsoft support URL tried returned 404, not chased further.
- **Amazon Prime Video per-language style guides.** No Arabic one was located.
- **Arab broadcaster subtitling conventions**, the Dubai One and MBC 2 study. Located, not fetched.
- **TTML2's exact permitted value sets** for `tts:direction`, `tts:unicodeBidi`,
  `tts:textOrientation` and `tts:writingMode`. The properties and their names are confirmed; the
  value tables were not returned by the fetch.

## Out of scope

Recording, live production, hardware rigs, AI dubbing and text-to-speech voice generation as a
deliverable, Arabic OCR, and Arabic machine translation quality were all excluded from this strand.
Arabic readability metrics (OSMAN) and the Arabic checker Qalam belong to a sibling strand and are
already recorded in [`copywriting-studio-features.md`](copywriting-studio-features.md).

## Addendum, 2026-10-09 — Netflix's Arabic guide re-read for roadmap row AR1 (ADR 0255)

**Provenance:** Claude Opus 5.5 · subagent · 2026-10-09

Netflix's Arabic Timed Text Style Guide was fetched again on 2026-10-09 from the same
address, for the numbers row AR1 turns into data. Its change log's newest entry is
2025-12-19. Section numbers, which the 2026-09-03 transcription above did not carry:

- **§4 Character Limitation:** "42 characters per line".
- **§13 Line Treatment and Line Breaks:** "Maximum two lines." "Text should ideally be kept
  to one line, unless it exceeds the character limitation." "Avoid having one word in the
  second line. Try to shorten the subtitle, or apply an early line break to avoid it."
  "Bottom-heavy pyramid subtitles are recommended." "If two separate subjects are being
  discussed by the same speaker, you can split it into two separate lines for clarity and
  readability." Then the eight pairs that may not be separated, as transcribed above.
- **§15 Reading Speed Limits:** adult programs up to 20 characters per second, children's
  up to 17.
- **§24 SDH Guidelines:** adult programs up to 23 characters per second, children's up
  to 20.

Every number matches the 2026-09-03 transcription. Two findings the first pass did not
state:

- **The eight pairs are named as grammatical categories only.** The guide gives no word
  list and no example for any of them. A line breaker that honoured them would need to
  know a word's part of speech, which is the lexical side of ADR 0163 §1's line.
- **The guide states no minimum or maximum duration.** Those are in Netflix's general
  requirements, and the studio writes no timings.

Not found in the guide, and so in no data: how a character is counted (whether a
diacritic counts), and which wins when a break at punctuation and a bottom-heavy pair
disagree.
