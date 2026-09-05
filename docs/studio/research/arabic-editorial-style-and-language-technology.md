# Arabic editorial style, editing practice, and language technology — what a writer can be offered

**Provenance:** claude-opus-5 · subagent · 2026-09-03

**Date checked: 2026-09-03.** Discovery research (WebSearch/WebFetch, dated as checked).
**Index summary (moved from `INDEX.md` 2026-09-04 and 2026-09-05, ADR 0154's one-line-per-entry rule; text unchanged):** Checked 2026-09-03. a DISCOVERY pass on the language side: what Aramco's دليل التحرير العربي, Unbabel's Arabic guidelines and مجمع اللغة العربية codify, and where two authorities disagree; the تدقيق لغوي versus تحرير لغوي split as two real jobs; CAMeL Tools, Farasa, NADI, ALDi, GEC and diacritization with the projects' own accuracy numbers; Arabic WordNet and what root lookup means; BAREC and SAMER readability beyond OSMAN; ʿarūḍ and the أخطاء شائعة genre; the shipped products (Qalam.ai, Sahehly, النحوي); Al Jazeera Media Institute's teaching; and the converged list of mechanically decidable Arabic text defects, sorted into deterministic, measured-with-caveat, do-not-build-a-verdict, and honest unknowns.

This is a DISCOVERY pass reported whole: what Arabic editors, style authorities,
lexicographers and language technologists actually offer a writer. It is not a proposal
and not a mapping onto this studio's own code; that mapping is written separately by the
orchestrator. Per the discovery-research rule (CLAUDE.md, owner directive 2026-08-23) the
pass was not briefed with an expected answer list, so it reports findings nobody asked
about and says plainly what it could not confirm.

Labels: **CONFIRMED** means a first-party source was fetched or quoted directly (the
style guide, the repo README, the paper, the tool's own docs). **MIXED** means converging
secondary sources with no first-party fetch. **COULD NOT VERIFY** means the pass looked
and did not find. Sources are tiered **[1st]** for the thing itself and **[agg]** for a
search-aggregated write-up.

## The question

What actually helps a person write better in Arabic, while drafting, while reading their
own text back, and while handing it off? This entry covers the language and editorial
half of that question: which Arabic editorial style authorities exist and what they
codify; what a تدقيق لغوي (proofreading) or تحرير لغوي (language editing) job actually
consists of; what Arabic language technology can do, enumerated from the projects' own
documentation with their own published numbers; what a lexical lookup means in a
root-based language; how Arabic reading difficulty is measured beyond the one formula
already in the corpus; what Arabic rhetoric and prosody formalise; which Arabic writing
products actually ship; what a broadcaster teaches its own staff; and which Arabic text
defects are mechanically decidable.

## Method note

Corpus-first, per CLAUDE.md's research-first rule. The following corpus entries were read
in full before any web search, and this file cites rather than repeats them:
[`copywriting-studio-features.md`](copywriting-studio-features.md) (checked 2026-09-03),
[`register-and-language-variety.md`](register-and-language-variety.md) (checked
2026-08-21, extended 2026-08-22),
[`transliteration-and-romanization.md`](transliteration-and-romanization.md) (checked
2026-08-21), [`pronunciation-guides.md`](pronunciation-guides.md) (checked 2026-08-21),
[`arabic-video-production-naming-conventions.md`](arabic-video-production-naming-conventions.md)
(checked 2026-08-23),
[`sentence-rhythm-visualization.md`](sentence-rhythm-visualization.md) (2026-08-22,
revised 2026-08-23), and
[`keyword-and-tag-systems-in-writing-tools.md`](keyword-and-tag-systems-in-writing-tools.md)
(2026-08-27).

What those entries already establish, and what this pass therefore did not re-buy:
OSMAN as a published open-source Arabic readability formula, with the gap that no
commercial tool was confirmed to ship it; Qalam.ai as a real shipped Arabic checker with
an unverified mechanism; diacritization as its own feature category (Mishkal, Farasa,
Shakkala); the confirmed absence of any Arabic headline-scoring, cliché-detection or
brand-voice tool; memoQ and Trados QA checks as language-agnostic; Arabic varieties as
BCP 47 subtags with register a declared, never machine-detected choice (ADR 0004);
transliteration as an optional mapping between two written forms; respelling-before-IPA
pronunciation practice; the per-term Arabic hand-off vocabulary; and mixed-script and
bidi handling inside a document.

The gaps that list left, and that this pass went after: Arabic editorial style
authorities; Arabic editing practice pass by pass; dialect identification and register
detection as technology rather than as a declared tag; Arabic NLP toolkit capabilities
enumerated in full; Arabic lexical resources; Arabic readability beyond OSMAN; Arabic
rhetoric and the Arabic-side vocabulary for tired writing; and Arabic speech and
embedding technology.

Every claim below carries its source with a full URL and the date it was checked. No
accuracy figure appears here that its source did not state. Where a source was seen but
not fetched, it is named as unfetched so a later pass knows the lead exists.

## What does an Arabic editorial style authority actually codify?

**Verdict: CONFIRMED — a large share of it is paired ✗/✓ rulings, orthographic classes,
and format conventions, and two published authorities disagree on real questions.**

### Saudi Aramco, دليل التحرير العربي (Arabic Editorial Guide) — CONFIRMED [1st]

Fetched 2026-09-03:
<https://www.aramco.com/-/media/publications/books/arabic_style-guide-v-3.pdf> (an
earlier edition sits at the same host under `/arabic-editorial-guide-v2.pdf`). Publisher:
قسم النشر — دائرة شؤون أرامكو السعودية. الطبعة الثانية، مايو 2019،
ISBN 978-1-64316-653-7, around 165 pages with a full alphabetical index. This is a
corporate Arabic house style guide published openly as a PDF, and it is the richest
single find of the pass.

Its front matter covers identity and formats (`الهوية الخاصة`, `أوعية التحرير والنشر`):
corporate values, "Aramco language", "Aramco style", then the journalistic forms —
الخبر (news item), التقرير (report), التحقيق/القضية (investigation or feature),
الحوار واللقاء (interview), الملف الصحفي (dossier), القصص الصحفية (feature stories) —
plus sources of information, IP rights, مفاتيح الإخبار (news transitions) and
الإخبار المجرد (objective reporting).

The `ضوابط عامة` (general standards) chapter is the mechanically checkable layer,
transcribed here as the guide presents it:

- **Numbering.** Alphabetic numbering; paragraph numbering uses the dash »-« as the
  separator, not the period («الفاصل في اللغة العربية هو الشرطة »-« وليس النقطة»).
- **Numbers and separators.** A worked example: `10,403,078.89 ريال`.
- **Dates.** Months written in letters, never numerals; Hijri per Umm al-Qura; order
  Day-Month-Year; official correspondence carries the Hijri date, then `الموافق`, then
  the Gregorian; publications put the Gregorian in parentheses. Both month lists are
  given in full (يناير…ديسمبر; محرم…ذو الحجة).
- **Time.** Prefer letters; numeric time uses colons; `ص` and `م` for a.m. and p.m.;
  avoid the 24-hour clock.
- **Currency.** `ر. س.` or `ريال سعودي`, short form unless ambiguous.
- **Units.** A fixed abbreviation table (كلم، م، سم، ملم، ل، طن، كلغم، غ، ملغ and
  others); بوصة، قدم، ميل، غالون are written out, not abbreviated.
- **Foreign names and words.** Company, newspaper and software names are transliterated
  into Arabic, never translated (شركة رويال دتش شل، صحيفة نيويورك تايمز،
  برنامج مايكروسوفت إكسل); corporate designations such as Company, Limited and LLC are
  transliterated as كومباني and ليمتد; professional associations are translated.
  American English spelling conventions are assumed for the source text.
- **The soft `j`** in loanwords becomes `غ`, with named exceptions (الإنجليزية، قروب).
- **Localised technology names.** Prefer the common form: كمبيوتر over حاسوب, ماوس over
  فأرة. An explicit ruling against over-Arabising.
- **Quotation.** `»…«` guillemets, preceded by a colon; nested quotes spaced; the same
  treatment for nested parentheses.
- **Conjunction and comma.** Do not list with commas alone; repeat the conjunction:
  `في حالات الإفلاس، والخسارة، والضرر`.
- **The forward slash `/`.** Do not use it to mean "or"; that is an English convention.
  Use `أو` or `أم`.
- **Italics.** Do not use italics for emphasis in Arabic; use quotation marks.
- **Diacritics (التشكيل).** Fathah placement before hamzated alef (`محمداً`), alef
  maqsura (`صدىً`), shadda plus damma on passive-verb initials, and an explicit
  instruction to use diacritics sparingly, only to disambiguate.

The guide then carries a long list of named usage rulings, each a discrete checkable
pair. Transcribed: feminising leadership titles (مديرة، مشرفة، رئيسة، وزيرة، عضوة),
which the guide argues for explicitly; `إلحاقًا لـ` against `إلحاقًا بـ`; not opening
with `إنّ` where no emphasis is intended; the `ب` of substitution going on what is
discarded (`أبدلت بالمصابيح القديمة مصابيح جديدة`); `أم` rather than `أو` after `هل` or
`أ`; `بلى` answering a negative question and `نعم` an affirmative one; the parasitic yaa
(`قلت لكِ` corrected to `قلت لك`), distinguished from the genuine imperative yaa
(ادرسي، لا تستخدمي); `الأذان` (call to prayer) against `الآذان` (ears); `فعول`
adjectives taking no feminine ending (`فتاة أكول`), with `عدو/عدوة` as the exception;
`شرى` (sold) against `اشترى` (bought); no nisba on `رئيس` or `أساس`, so `الهدف الرئيس`
and `الفكرة الأساس` rather than `الرئيسي` and `الأساسية`; no `و` before a descriptive
relative pronoun, so `الذي` and not `والذي`; `مديرون` and not `مدراء`; `قال إنه` and not
`قال أنه`; `مائة` against `مئة`, both recognised with the guide preferring `مائة`;
`كلما` against `كل ما`, `فيما` against `في ما`, `بسم` against `باسم`, `إذن` against
`إذا`, `أي` against `أية`; `لا يزال` and `ما زال` over `لا زال` and `ما يزال`; `نفد` and
`استنفد` rather than `نفذ` and `استنفذ`; `ناهيك عن` against `بالإضافة إلى`; `مليار` and
not `بليون`; `مسؤول` against `مسئول`; `قيادة` against `سياقة`.

A further set of rulings is style rather than spelling, and it is the Arabic-side
vocabulary for tired writing stated by a published authority in its own words:
**كثرة الجمل الاعتراضية** (overuse of parenthetical clauses), **تباعد الوصف عن الموصوف**
(the adjective drifting away from its noun), **النزعة الخطابية** (the oratorical
tendency, rhetorical flourish in reporting, named as a defect), **استسهال النحت**
(careless coining of neologisms), and **تكرار المفعول المطلق** (repeating the cognate
object).

The orthography chapters cover همزة الوصل and همزة القطع, with a seven-page appendix at
pp. 157–163, then الهمزة المتوسطة, الهمزة المتطرفة, ه against ة confusion,
الألف الفارقة and واو الجماعة against الواو الأصلية, الاسم المنقوص, الممنوع من الصرف,
العدد والمعدود, علامات الترقيم, and أدوات الربط split into روابط العطف and
روابط التتابع والوصل. The back matter carries أخطاء شائعة (common errors, pp. 54–77),
تفضيلات تحريرية (editorial preferences, a house-preference list kept distinct from the
errors list), titles of address and officials' titles and military ranks (pp. 97–99), a
company terminology section, an oil-and-gas glossary (pp. 114–131), and a social-media,
e-marketing and corporate-identity terminology section (pp. 132–155).

The guide's own method, transcribed: parallel columns of incorrect ✗ against correct ✓,
colour differentiation of examples, cross-references, tables, and an alphabetical keyword
index in which `ال` is excluded from alphabetisation order.

A large share of an Arabic style guide is therefore paired-form rulings (write X, not Y),
orthographic classes (hamza type, ta marbuta against ha, alef fariqa), and format
conventions (dates in letters, `مليار` not `بليون`, guillemets not italics, no `/` for
"or"). That is the shape memoQ and Trados already implement language-agnostically as a
forbidden-term check. The style half, the parentheticals and the adjective drift and the
oratorical tendency, is judgement rather than a check.

Honest limits: this is a corporate house style, Saudi and Gulf inflected and
petroleum-domain, and its rulings are not universal Arabic law; the guide itself calls
both `مائة` and `مئة` recognised. The fetch was a model reading of a large PDF, so
headings and examples are transcribed but page-level completeness of the common-errors
list is not claimed.

### Unbabel's Language Guidelines – Arabic — CONFIRMED [1st, vendor-published]

Fetched 2026-09-03:
<https://help.unbabel.com/hc/en-us/articles/360008930373-Language-Guidelines-Arabic>.
A translation vendor's published Arabic style specification, first-party to Unbabel and
structured as a rulebook. Its complete section tree, transcribed: **1. Grammar** (1.1
Agreement, subdivided into tense/mood/aspect/person, gender and number, and case; 1.2
Determiners; 1.3 Prepositions; 1.4 Pronouns; 1.5 Verbs) · **2. Orthography** (2.1
Abbreviations, 2.2 Apostrophes, 2.3 Capitalization, 2.4 Compounds, 2.5 Diacritics, 2.6
Foreign words, 2.7 Language variety, 2.8 Numerals, 2.9 Symbols) · **3. Punctuation** (3.1
how to use punctuation marks, 3.2 punctuation in greetings and closings) · **4.
Register** (4.1 grammatical and lexical registers, 4.2 formal register, 4.3 informal
register) · **5. Localization challenges** (5.1 proper nouns, split into persons, places,
organizations, brands and products, other entities; 5.2 acronyms and initials; 5.3 date
format; 5.4 time format; 5.5 measures; 5.6 currency) · **6. Most frequent errors**
(accuracy errors, fluency errors) · **7. Useful online resources**.

The load-bearing rules, transcribed.

*Agreement.* "If a verb precedes a plural subject, the verb will always be singular." "If
a plural subject comes before a verb, the verb will agree with the subject in gender and
in number." Non-human plurals are treated as feminine singular in MSA. Adjectives agree
in definiteness, gender, number and case.

*Abbreviations.* "As a rule, Arabic does not use acronyms and abbreviations." A short
named exception list keeps Arabicised acronyms for famous bodies: اليونيسكو (UNESCO),
الفاو (FAO), الايكاردا (ICARDA), الغات (GATT). Everything else expands to the full Arabic
name, so IBRD becomes البنك الدولي للإنشاء والتعمير, IFC becomes
مؤسسة التمويل الدولية, and UN becomes الأمم المتحدة.

*Apostrophes.* "The Arabic language does not use apostrophes (فاصلة علوية)."

*Capitalization.* "There are no capital letters in Arabic… one way to indicate names and
headings is through bolding." This is the direct counterpart to the Aramco guide's ruling
against italics. Both authorities independently state that the Latin emphasis mechanisms
do not transfer, and each names a different substitute: Aramco says quotation marks,
Unbabel says bold.

*Punctuation.* The section opens with "Punctuation marks (علامات الترقيم) are not always
used correctly in Arabic." Mirrored glyphs are given: the Arabic comma **،** points the
other way and sits on top of the line, the question mark is **؟**, the semicolon is
**؛**. Two spacing rules: a punctuation mark that follows a word is written adjacent with
no whitespace, and bracketed text has no whitespace inside the brackets. Per-mark usage
is given for the full stop, ؟, ،, the colon, quotation marks, ؛ ("between two sentences,
one of which denotes the reason for the other"), the exclamation mark, the em dash
(الشَرْطة), the slash (also used for dates, `10/10/2018`), and brackets. One rule recurs
across two independent authorities: "with a series of nouns in English, the comma is used
to separate the nouns, except for the last… In Arabic, however, it is incorrect to use
the comma in those contexts, as the language requires the repetition of the conjunction."
The worked pair is ✗ `المدونون، المترجمون والمترجمون الشفويون` against ✓
`المدونون والمترجمون والمترجمون الشفويون`. Aramco's guide states the same rule
independently. Unbabel adds that "we should not use a comma between basic parts of the
sentence, like the subject and the predicate, or the subject and the verb."

*Diacritics.* "The bulk of Arabic script is written without ḥarakāt… they are commonly
used in texts that demand strict adherence to exact wording. This is true, primarily, of
the Qur'an and poetry." Full tables are given for fatḥah, kasrah, ḍammah, sukūn, shaddah,
madd, and the three tanwīn, including the placement rules that are genuinely mechanical:
tanwīn al-fatḥ takes a following alef except after a hamza; on tāʾ marbūṭa (ـة) no alef
is added and the mark sits on the tāʾ marbūṭa; the mark is written before the final alef,
not on it.

*Numerals.* "Arabic recommends the use of a comma (,) to indicate groups of thousands.
However, using a full stop (.) is also correct… you should be consistent within a task."
This conflicts with Aramco, which prescribes period-as-decimal and comma-as-thousands
with a single worked example. Two published authorities, two different answers, recorded
as a genuine divergence and not resolved here. Both digit families are named, Hindu-Arabic
`0–9` and Eastern Arabic `٠–٩`, with the ruling that "a document shouldn't mix the two"
and the choice depending on document purpose and audience. And: "whilst general Arabic
text runs from right to left, numbers in Arabic text read… from left to right."

*Foreign words.* Keep the foreign word in its original script "with quotation marks or
between brackets". This is directly opposed to Aramco's rule, which transliterates
company, newspaper and software names into Arabic script. A second real divergence
between two published house styles.

*Language variety.* A five-group taxonomy, more granular than the corpus's BCP 47 set.
**(1) Classical Written Arabic**, sixth century and before, the Qur'an and al-Mutanabbi.
**(2) Modern Literary Written Arabic**, described as "the difference between Chaucer's
English and Kipling's", with Taha Husain as the example. **(3) Modern Standard Written
Arabic / MSA**, "the language used in media (newspapers and radio)… there are no native
speakers who use this group in spoken language, except in official situations… addresses
the widest sector". **(4) Modern Spoken Arabic Dialects**: "Arabic people communicate
easily in Arabic Dialects not in MSA", used in phone calls, talk shows, interviews, blogs
and newsgroups. **(5) Arabic Slang**, used in conversations, letters, chats, e-mails,
advertising, films and TV entertainment shows, varying country to country.

This extends the corpus. `register-and-language-variety.md` models variety as one axis
carrying the register signal. Unbabel splits written formality (classical, literary, MSA)
from spoken variety (dialect, slang), giving two axes, and it is the only source found
that puts advertising, film and TV entertainment explicitly in the slang band, which is
the band a video creator writes in.

*Register (§4).* "Register refers to the level of formality used in the text… It shows
how our clients address their customers and contributes to the voice of the brand
itself." The mechanism it names is grammatical register against lexical register: "the
first one regards the use of pronouns and verb person… the latter is related to lexical
choices". For Arabic that resolves to a concrete, mechanically visible marker: second-person
plural is formal, second-person singular is informal. The worked table:

| | formal | informal |
|---|---|---|
| your patience | صبركم | صبرك |
| your cooperation with us | تعاونكم معنا | تعاونك معنا |
| do not hesitate | لا تترددوا | لا تتردد |
| your account | حسابكم | حسابك |
| greeting | مرحبا سيد أحمد / مرحبًا بكم | مرحبا أحمد |
| closing | مع أفضل التحيات / مع أطيب التحيات | تحياتي |

This is the first mechanically detectable Arabic register signal the pass found: a
published, non-invented rule that a writer could be shown rather than scored against, of
the form "your text addresses the reader as plural in nine places and singular in two".
Confidence: CONFIRMED as a published guideline. Whether any tool detects it was not
found.

*Most frequent errors (§6).* Two named families. Accuracy errors: over-literal
translation ("word by word and with the same syntax, which leads to confused text
style"), mistranslation, wrong expansion of abbreviations, and inconsistency
("inconsistent use of key words or phrases throughout the document or across different
documents that are part of the same body of work"). Fluency errors: dictation and
orthographic errors, punctuation, prepositions ("related to the difference between the
English and Arabic languages and styles"), and verb tense. The section also notes that
"Languages that are written from right to left… have adopted some punctuation marks from
Western languages, but they are flipped laterally."

*Useful resources (§7).* The vendor's own recommended Arabic writer's toolkit, as
published: Almaany (almaany.com), Lexicool, WordReference, Linguee, Glosbe, Bankingwords,
and the LDLP Dictionary; grammar at Madinah Arabic and the book *All the Arabic You Never
Learned the First Time Around*; the blogs Transarabizers and Transparent's Arabic blog;
and Umm al-Qura (ummulqura.org.sa) for official Hijri and Gregorian date conversion.
Almaany is the only Arabic monolingual or bilingual dictionary that a professional
guideline in this pass named outright.

Honest limit: Unbabel is a translation vendor and this is guidance for translators into
Arabic, not for original Arabic composition. Some of its metalinguistic prose is loose,
with idiosyncratic terminology in the diacritics tables such as "Real Quiescence" and at
least one typo'd example (`ذهبي البنتُ`). Treat the rules as citable and the terminology
as this vendor's own.

### مجمع اللغة العربية بالقاهرة — CONFIRMED that it exists and rules on usage; its rulings were NOT obtained

Fetched 2026-09-03:
<https://www.arabicacademy.gov.eg/ar/info/نبذة_عن_المجمع>. The Academy of the Arabic
Language in Cairo was founded 13 December 1932, is financially and administratively
independent, and reports to the Ministry of Higher Education. Its own stated remit
includes «بيان ما يجوز استعماله لُغَوِيًّا، وما يجب تَجَنُّبُهُ من الألفاظ والتراكيب»,
stating what may be used linguistically and what words and constructions must be avoided.
It publishes modern and specialist lexicons («معجمات لغوية محررة على النمط الحديث»),
journals and bulletins carrying قرارات (rulings) and members' research, and edited
heritage texts.

The gap: the "about" page names committees only generically (اللجان العلمية) and does not
enumerate the dictionaries. Secondary sources situate المعجم الوسيط (al-Muʿjam
al-Wasīṭ), المعجم الكبير, and معجم ألفاظ القرآن الكريم at this academy, and English
Wikipedia carries a page for the
[Lexicon of the Modern Arabic Language](https://en.wikipedia.org/wiki/Lexicon_of_the_Modern_Arabic_Language),
but no first-party page enumerating them was fetched, so the dictionary list is MIXED
rather than confirmed. A compiled volume «جملة قرارات مجمع اللغة العربية بالقاهرة» is
offered by third-party book sites
([ketabonline](https://ketabonline.com/ar/books/21104/read?part=1&page=1&index=3075578),
[arablib](https://arablib.com/)), not fetched and not verified. The practical point holds
regardless: the rulings exist as a corpus of paired permit-and-avoid judgements, the same
shape as the Aramco list, published by a state academy rather than a company. Sister
academies exist, among them مجمع اللغة العربية بالشارقة
([alashj.ae](https://www.alashj.ae/)), which maintains a directory of the Arabic
academies.

### Other style authorities seen but not fetched

- **Saudi Ministry of Municipal and Rural Affairs media editorial guide**,
  «دليل التحرير الإعلامي — الهوية التحريرية», September 2021, PDF at
  <https://momah.gov.sa/sites/default/files/2021-11/MOH-Media%20Editorial%20Guidelines.pdf>.
  A second, government-published Arabic editorial guide. Not fetched. Its existence
  establishes that the Aramco guide is not a one-off and that published Arabic house
  styles are a real genre.
- **UNTERM, the UN Multilingual Terminology Database**, the UN's own terminology
  authority with Arabic among its six languages
  ([ESCWA's page](https://archive.unescwa.org/united-nations-terminology-database);
  [Wikipedia](https://en.wikipedia.org/wiki/United_Nations_Multilingual_Terminology_Database)).
  A UN Arabic *style* manual was searched for and not found this pass. What surfaced was
  terminology, not style. Recorded as COULD NOT VERIFY.
- **`ijnet.org`'s «50 أداة: دليل التدقيق اللغوي»**, an IJNet Arabic guide to fifty
  proofreading tools, also republished by the MENA Editors Network (menaeditors.com). The
  fetch was blocked with HTTP 403. The title alone confirms the trade treats
  تدقيق لغوي as a tooled discipline with dozens of named instruments. Recorded as a lead,
  not a finding.

## What is a تدقيق لغوي or تحرير لغوي job, in practice?

**Verdict: CONFIRMED — the Arabic trade names two roles, not the Anglophone four, and the
split is between a checkable error list and a judgement.**

### The two-role split — CONFIRMED [1st, practitioner]

Mahmoud Qahtan, «الفرق بين التدقيق اللغوي والتحرير»,
<https://mahmoudqahtan.com/الفرق-بين-التدقيق-اللغوي-والتحرير/> (3 October 2023, fetched
2026-09-03). Qahtan is a working Arabic typographer and editor publishing under his own
name, so this is a practitioner's account, first-party for practice though not
institutional.

**التدقيق اللغوي** is «تحديد الأخطاء: اللغويّة، والنّحويّة، والصّرفيّة، والإملائيّة»,
covering spelling, grammar (نحو), morphology (صرف), punctuation, formatting and
typographical errors. It is surface-level and is the last stage before publication.
**التحرير اللغوي** is «إعادة صياغة النّصّ», covering clarity, consistency of expression,
sentence-structure refinement, word choice, removal of redundancy, logical flow of ideas,
and overall effect. It is deeper and structural and happens across drafts. The relation,
in his words: «ليس كل مدقق لغوي هو محرر» but «كلّ محرّرٍ هو مدققٌ», not every proofreader
is an editor, but every editor is a proofreader.

He does not subdivide editing into developmental, line and copy the way the Anglophone
trade does. Recorded as an honest negative: the Arabic trade's own naming, at least here,
is a two-level split rather than a four-level ladder.

These are two different products. تدقيق is a checkable error list. تحرير is judgement. A
surface that conflates them is a category error in the Arabic trade's own terms.

### The 24-point Arabic proofreading practice — CONFIRMED [1st, practitioner]

Mahmoud Qahtan, «التدقيق اللغوي: 24 نصيحة لتدقيق كتاباتك وتحريرها»,
<https://mahmoudqahtan.com/التدقيق-اللغوي/> (published 15 January 2013, last updated
24 July 2024, fetched 2026-09-03). Enumerated in full, because it is the closest thing
the pass found to what an Arabic editor actually does, pass by pass:

1. Proofread each paragraph before sharing. 2. Know the difference between تدقيق and
تحرير. 3. Use Track Changes in Word. 4. Match the wait to the length: a novel rests a
month, an article can be read overnight. 5. Run the spell checker, but do not rely on it.
6. Read aloud, slowly. 7. Do not rush; experts say review everything at least three
times. 8. Verify names and technical or scientific terms. 9. Do not guess about uncertain
grammar; verify or ask. 10. Proofread headlines, subheads and footnotes, and check
numerical sequences. 11. Learn from your own repeated errors. 12. Master نحو, صرف, common
errors, spelling and punctuation. 13. Do not break a rule without a reason. 14. Keep
formatting consistent and avoid excessive fonts or colours. 15. Do not proofread tired.
16. Split the work across several sessions. 17. Choose the right proofreader. 18. Do not
fix the number of passes in advance. 19. Guard concentration; "some lose focus after ten
pages." 20. Working pace: a skilled proofreader does a 250-word page in five to seven
minutes. 21. Distinguish a source (مصدر) from a reference (مرجع). 22. Build adjacent
skills: typing, formatting, editing, indexing. 23. Choose paper against digital; digital
is usually faster and cheaper. 24. Learn the proofreading marks (علامات التدقيق) for
deletion, insertion, substitution and spacing.

Three of these are directly buildable and are not English-only ideas: read aloud (#6), at
least three passes (#7), and check the headline and the numbering separately (#10). Item
20 gives a citable throughput figure (250 words in five to seven minutes) for any surface
that wants to state honest effort rather than a fake score. Item 24 says Arabic has its
own set of proofreading marks, a named notation system this pass did not enumerate.
Open and unfetched.

### The proofreader as "the text's policeman" — CONFIRMED [1st, institutional]

Khalid Selim, «المدقق اللغوي.. شرطي النصوص», Al Jazeera Media Institute,
<https://institute.aljazeera.net/en/node/517> (8 November 2018, fetched 2026-09-03). A
broadcaster's own training institute, and the closest institutional account of Arabic
newsroom practice found.

The proofreader's description of the job:
«أمرّره على أوراق بيضاء، عليها أخبار ومقالات وتقارير، لأتسقّط أخطاء المنضّدين وعيوب
الصحفيين ومزالق الكتّاب», hunting three error classes named by whose fault they are:
**أخطاء المنضّدين**, the typesetters' errors, layout and typographic; **عيوب الصحفيين**,
the reporters' flaws; and **مزالق الكتّاب**, the writers' linguistic slips or pitfalls.

The skills, quoting media professional **Arif Hajjawi** inside the piece:
**سعة المعرفة**, breadth of knowledge, "to distinguish common acceptable errors from
rejected ones"; **سعة الخلق**, generosity, to correct without humiliating the writer; and
**التواضع**, humility, to recognise that the author may have had another logic.

The most useful line in the source is that the required skill is knowing which "errors"
are commonly accepted and which are actually rejected. That is a first-party
Arabic-newsroom statement that a naive rule-checker flagging every deviation is wrong by
the trade's own standard, matching this project's ADR 0004 posture, arrived at
independently and in Arabic.

Honest limit: the article gives one concrete worked example, a case-ending dispute over
`المساء` in «في المساء، جاء الغريب مرة أخرى». It is an essay about the role, not a
checklist.

### Leads not fetched

Khamsat, the Arab freelance marketplace, «التدقيق اللغوي: كل ما تحتاج إلى معرفته»,
<https://blog.khamsat.com/proofreading-guide/>, **[agg]**, the marketplace view of the
trade, not fetched. جسر (Jisr), the Saudi job-description directory, "مدقق لغوي",
<https://jobdesc.jisr.net/ar/proofreader>, an HR-standard job description for the role in
Saudi Arabia, not fetched, and the cleanest official "what is this job" source if one is
ever needed. And `elmodaqiq.com`, `fast4trans.com`, `ajsrp.com`, `sotor.com` and
`ts3a.com`, all **[agg]** content-farm restatements of the same تدقيق and تحرير
distinction, corroborating in aggregate and recorded as corroboration only.

## What can Arabic language technology actually do, by its own numbers?

**Verdict: MIXED — the toolkits are real and enumerable, and the published numbers range
from very good (diacritization at ~3% WER) to unusable for a product verdict (dialect
identification at 50.57 F1).**

### CAMeL Tools — CONFIRMED [1st]

Repo <https://github.com/CAMeL-Lab/camel_tools>, docs
<https://camel-tools.readthedocs.io/en/latest/>, both fetched 2026-09-03. From CAMeL Lab
at NYU Abu Dhabi. Licence MIT. Requires Python 3.11 to 3.14, 64-bit. 578 stars and 95
forks at capture. Citation: Obeid et al. (2020), "CAMeL Tools: An Open Source Python
Toolkit for Arabic Natural Language Processing", LREC 12.

Python modules as its own docs list them: `camel_tools.utils`, `camel_tools.data`,
`camel_tools.morphology`, `camel_tools.disambig`, `camel_tools.tagger`,
`camel_tools.tokenizers`, `camel_tools.dialectid`, `camel_tools.sentiment`,
`camel_tools.ner`.

Command-line tools it installs, which is the part that matters for what could actually be
called: `camel_data`, `camel_transliterate`, `camel_arclean` (Arabic text cleaning),
`camel_word_tokenize`, `camel_dediac` (strip diacritics), `camel_diac` (restore
diacritics), `camel_morphology`.

Capability list from the README: preprocessing, morphological modeling, dialect
identification, NER, sentiment analysis, POS tagging, stemming, and morphological
analysis, disambiguation, generation and reinflection.

Two things worth flagging that were not asked about. `camel_arclean` is a shipped, named,
first-party Arabic text cleaning command, the closest thing found to a mechanical Arabic
hygiene pass packaged as a CLI by a serious lab. And reinflection, generating a different
form of the same word, is a capability with no English-tool analogue in the corpus; it is
what makes a root-based "give me the other form" feature possible at all.

Honest limit: the docs index does not enumerate submodules such as `utils.charmap` and
`utils.dediac` at the page fetched, and the per-submodule detail sits in deeper API pages
that were not opened. No accuracy figure for any CAMeL component was obtained this pass.

### Dialect identification — CONFIRMED [1st] that it exists, and CONFIRMED that it is not accurate

NADI, the Nuanced Arabic Dialect Identification shared task, <https://nadi.dlnlp.ai/>,
runs annually. NADI 2024, the fifth edition,
[ACL Anthology 2024.arabicnlp-1.79](https://aclanthology.org/2024.arabicnlp-1.79/),
fetched 2026-09-03; authors Abdul-Mageed, Keleg, Elmadany, Zhang, Hamed, Magdy, Bouamor,
Habash.

Three subtasks: dialect identification as a multi-label task; identification of the
Arabic level of dialectness; and dialect-to-MSA machine translation. 51 teams registered,
12 participated, 76 valid test submissions (3 teams on subtask 1, 3 on subtask 2, 8 on
subtask 3).

Best reported scores, transcribed exactly: subtask 1, dialect identification, **50.57
F1**; subtask 2, level of dialectness, **0.1403 RMSE**; subtask 3, dialect-to-MSA machine
translation, **20.44 BLEU**.

The dialect-identification figure is the most important honest number in this pass. The
best system in the field's own benchmark identifies the dialect of a piece of Arabic at
about 50 F1, so any feature saying "this text is Egyptian" would be wrong roughly as
often as right. That backs the corpus's existing "declared, never machine-detected"
position with the field's own benchmark rather than with ADR 0004's posture alone.

Subtask 2, Arabic level of dialectness (ALDi), was not on the brief and is a genuine
discovery: it asks how dialectal a text is on a continuum rather than which dialect it
is, a scalar rather than a class, and 0.1403 RMSE on a 0-to-1-style scale suggests a far
easier problem than classification. CONFIRMED that the task exists and that those are the
reported figures; NOT verified that any shipped tool exposes ALDi, and the ALDi paper and
its scale definition were not fetched.

NADI 2025 moved to speech: "NADI 2025: The First Multidialectal Arabic Speech Processing
Shared Task", <https://arxiv.org/abs/2509.02038>. The text-dialect track's successor is
spoken-Arabic processing. Noted, not fetched.

### Farasa — CONFIRMED [1st], nine named modules

<https://farasa.qcri.org/>, Qatar Computing Research Institute, fetched 2026-09-03. The
corpus names Farasa as a diacritizer; it is nine tools:

1. Segmentation, التقطيع الصرفي (morphological word segmentation)
2. Lemmatization, أصول الكلمات
3. POS tagging, أقسام الكلام
4. Spellchecker, التصحيح الإملائي
5. Named Entity Recognizer, التعرف على الأعلام
6. Diacritization, التشكيل
7. Seq2seq Diacritization, a separate neural variant
8. Dependency parser, الإعراب: تبعية الكلمات
9. Constituency parser, الإعراب: تركيب الجملة

Speed figures transcribed verbatim from the site, for 7.4 million words on an i5 laptop:
**Farasa 129 seconds, Qatara 18 minutes, MADAMIRA about 2.5 hours.** These are speed, not
accuracy; the site gives no accuracy figure on the page fetched. It also confirms MADAMIRA
exists as the older comparator toolkit from the Columbia and CAMeL lineage.

Licence, transcribed: "Free for Academic and research purposes… For non-research use,
please contact us." The source is downloadable but modification is restricted to academic
and research use. **This is not an open-source licence in the usable-commercially sense**,
a distinction a casual reading of "open source" on the page would get wrong.

Farasa ships a spellchecker, so an Arabic spell checker exists in a research toolkit as
well as in a commercial product. It also ships إعراب, full syntactic parsing, which is
the Arabic-specific capability a Latin-script editor has no analogue for.

### Arabic grammatical error correction — CONFIRMED [1st], benchmarked, with honest numbers

"Advancements in Arabic Grammatical Error Detection and Correction: An Empirical
Investigation", <https://arxiv.org/html/2305.14734>, fetched 2026-09-03.

The standard Arabic GEC benchmarks: **QALB-2014**, L1 native comments, 1M training words,
31% error rate; **QALB-2015**, L1 and L2 essays, 43K L2 training words, 30% error rate;
**ZAEBUC**, L1 university essays, 25K training words, 24% error rate.

Best reported F₀.₅ for correction with AraBART plus Morph plus GED: QALB-2014 **79.5**,
QALB-2015-L1 **80.3**, QALB-2015-L2 **61.5**, ZAEBUC **82.7**. Best reported F₀.₅ for
detection at 13-class granularity: QALB-2014 **62.4**, QALB-2015-L1 **60.7**,
QALB-2015-L2 **49.4**.

Read honestly: correcting Arabic errors scores around 80 F₀.₅ on native text, while
classifying what kind of error it is scores around 60. "Here is a fix" is a much
better-supported product than "here is what you did wrong, by category."

The finding not asked about, and the most useful here: the authors state that
"punctuation errors constitute ∼40% of errors in the QALB-2014 shared task… ten times
higher than punctuation errors found in English." Two published style authorities said
the same thing independently, Unbabel in its own opening line and Aramco across a chapter
on علامات الترقيم that rules out the `/`, the italic and the list comma. Three
independent kinds of source converge, and if one mechanical Arabic check is worth more
than any other, the evidence points at punctuation.

Stated Arabic-specific difficulty, quoted: "Arabic's diglossia, orthographic
inconsistencies, and morphological richness pose major challenges to GEC models."

Lineage for citation: the QALB shared task is the origin of the benchmark, "The First QALB
Shared Task on Automatic Text Correction for Arabic",
[aclanthology.org/W14-3605](https://aclanthology.org/W14-3605.pdf), not fetched this
pass; the 2023 paper above is the source for every number here. A 2025 ACL long paper
continues the line, "Enhancing Text Editing for Grammatical Error Correction: Arabic as a
Case Study", [aclanthology.org/2025.acl-long.875](https://aclanthology.org/2025.acl-long.875.pdf)
and [arXiv 2503.00985](https://arxiv.org/html/2503.00985), noted and not fetched, so no
numbers are claimed from it.

### Automatic diacritization (التشكيل) — CONFIRMED [1st], the one Arabic NLP task with good numbers

"Advancing Arabic Diacritization: Improved Datasets, Benchmarking, and State-of-the-Art
Models", Abubakr Mohamed and Hamdy Mubarak, EMNLP 2025,
<https://aclanthology.org/2025.emnlp-main.846/>, fetched 2026-09-03.

The paper introduces **WikiNews-2024**, "a multi-reference evaluation methodology with an
updated version of the standard benchmark WikiNews-2014". Their BiLSTM model reports
**3.12% WER on WikiNews-2014** and **2.70% WER on WikiNews-2024**. Contributions listed:
corpus refinement, the new benchmark, architecture exploration, a model that preserves
user-specified diacritics, and data augmentation for low-resource settings.

Read honestly, a word error rate around 3% is an order of magnitude better-posed than
dialect identification at 50 F1 or error classification at 60 F₀.₅, which makes
diacritization the one Arabic language technology in this pass whose quality is good
enough to put in front of a writer. The corpus already flagged why it matters: anything
meant to be read aloud. The "preserves user-specified diacritics" contribution means a
writer's own manual tashkeel can be treated as authoritative and left alone.

Caveats stated plainly: the abstract fetched reports WER only, with no DER; it does not
enumerate what is wrong with Tashkeela, the corpus's own named training corpus, so that
remains unverified; and a roughly 3% word error rate on news text is not a promise about
a creator's conversational script.

Other named work in the same area, found but not fetched: "Arabic Text Diacritization In
The Age Of Transfer Learning: Token Classification Is All You Need"
([arXiv 2401.04848](https://arxiv.org/html/2401.04848)), and a BERT-based approach in
*Expert Systems with Applications*
([ScienceDirect S0957417424002811](https://www.sciencedirect.com/science/article/abs/pii/S0957417424002811)).
Recorded as evidence the area is crowded and active; no numbers claimed from them.

### NER, sentiment, speech and embeddings — partial

NER ships in both CAMeL Tools (`camel_tools.ner`) and Farasa (التعرف على الأعلام),
confirmed to exist as first-party modules with no accuracy figure obtained. Sentiment
ships as `camel_tools.sentiment`, exists, no figure. Arabic TTS and ASR were not
researched this pass: they collide with scope, since the studio ends at pre-production
before the shoot and the corpus records the recorded transcript being cut. Stated as
deliberately out of scope rather than overlooked. The one adjacent datum: NADI 2025
pivoted the whole shared task to multidialectal Arabic speech processing
([arXiv 2509.02038](https://arxiv.org/abs/2509.02038)), which is where the field's
Arabic-speech energy currently is. Arabic word embeddings were not researched. Honest
gap.

## What does "look up a word" mean in a root-based language?

**Verdict: CONFIRMED — it is structurally different from English, it requires
morphological analysis, and the synonym resource that would back a thesaurus is thin and
known-flawed.**

### Arabic WordNet — CONFIRMED [1st], and small and known-flawed

"Advancing the Arabic WordNet: Elevating Content Quality", Freihat et al., 2024,
<https://arxiv.org/html/2403.20215v1>, fetched 2026-09-03.

AWN V2 held **11,269 synsets**, roughly a tenth the scale of an English WordNet. The
authors' own description of its quality, quoted: "All synsets lack gloss and/or
illustrative examples"; many contain "incorrect senses, lemmas (including incorrect word
forms or repeated words)"; many lack "essential senses, lemmas, and necessary relations."
AWN V3, their own work, revised 5,554 synsets, added 9,322 glosses and 12,204 example
sentences, added 2,726 lemmas and removed 8,751 incorrect ones, identified 236 lexical
gaps and inserted 701 phrasets, with validation correctness at 98.08%. It is distributed
via GitHub per the paper.

Separately, a community "Arabic WordNet 4.0" exists with **109,823 synsets translated
from Open English WordNet**, <https://github.com/Salah-Sal/arabic-wordnet-v4>. First-party
repo, unverified quality: "translated from Open English WordNet" is very different
provenance from hand-built, and no evaluation was obtained, so the 109,823 figure is not
comparable to AWN's 11,269.

Browser:
[the Global WordNet Association's AWN Browser](http://globalwordnet.org/resources/arabic-wordnet/awn-browser/).
Foundational papers:
[Arabic WordNet: Current State and Future Extensions, Rodríguez et al.](https://nlp.lsi.upc.edu/papers/rodriguez08.pdf)
and
[Arabic WordNet and the challenges of Arabic, BCS 2006](https://aclanthology.org/2006.bcs-1.2.pdf).

Honest verdict: an Arabic synonym feature built on Arabic WordNet would be thin and,
until V3 and later, partly wrong by its own maintainers' account. This is a citable
"the resource is not good enough yet" finding.

### Root lookup — CONFIRMED, and structurally different from English

The mechanism ([ArabiKey, "The Smart Way to Use an Arabic Dictionary"](https://arabikey.com/arabic-dictionary/),
fetched 2026-09-03, **[agg]**, a teaching site, though the procedure it describes is
standard and corroborated by the Lisān al-ʿArab entry below): a traditional Arabic
dictionary is ordered by root (جذر), normally three consonants. To look a word up you must
first strip prefixes and suffixes and recover the root, so `مُدَرِّس` (teacher) has `مُ`
removed to give the root **د-ر-س**. Prefixes named: `مُ، أ، ت`. Suffixes: `ة، ين، وا`.
"Without mastery of these patterns, dictionary navigation becomes time-consuming and
error-prone."

The dictionaries split into two families by ordering scheme. **Root-ordered**:
لسان العرب (Lisān al-ʿArab, Ibn Manẓūr), القاموس المحيط (al-Qāmūs al-Muḥīṭ,
al-Fīrūzābādī), and **Hans Wehr**, the standard Western Arabic-English dictionary, which
is root-ordered too, which is why beginners fail with it. **Alphabetical by word form**:
المعجم الوسيط (al-Muʿjam al-Wasīṭ, the Cairo Academy's own modern dictionary) and
المورد (al-Mawrid, Arabic to English and back).

On Lisān al-ʿArab specifically ([Wikipedia](https://en.wikipedia.org/wiki/Lisan_al-Arab),
fetched 2026-09-03, **[agg]** tier but factual and uncontroversial): Ibn Manẓūr completed
it in 1290; the most-cited edition runs to 20 printed volumes, others to 15 to 18. It is
organised **by the last radical of the root, not the first**, "which makes finding
rhyming endings significantly easier." It was compiled from five named works: Tahdhīb
al-Lugha (al-Azharī), al-Muḥkam (Ibn Sīdah), al-Nihāya (Ibn al-Athīr), al-Ṣiḥāḥ
(al-Jawharī), and Kitāb at-Tanbīh wa-l-Īḍāḥ (Ibn Barrī). Its successor is Tāj al-ʿArūs
(al-Zabīdī). Digitised editions sit on Archive.org, the 1883–90 Bulaq 20-volume set and
a 1984 Iranian edition.

Three consequences. **Ordering by the last radical is a rhyme index**: the most-cited
Arabic dictionary in history is organised so that words ending the same way are found
together, because Arabic poetry needed that, so "find another word that ends like this"
is the oldest affordance the tradition has rather than an invention. **Root lookup is a
real user task that requires morphological analysis**, and that analysis is what CAMeL
Tools' morphology and stemming and Farasa's lemmatization already do, which makes it the
clearest match this pass found between a shipped technology and a real Arabic writer's
need. **The two dictionary families answer different questions**: root-ordered gives the
semantic family, alphabetical gives current usage, and naming which one a lookup consults
is an honesty requirement.

Almaany (almaany.com) is named by Unbabel's own guidelines as the go-to Arabic
dictionary, and it aggregates several classical and modern lexicons. The fetch returned
HTTP 403, so its feature list and any API COULD NOT be verified this pass. Recorded as an
unverified lead and deliberately not described. Lane's Lexicon, Arabic to English and
root-searchable, surfaced via
[thelastdialogue.org](https://www.thelastdialogue.org/article/arabic-english-dictionary-root-word-search/),
**[agg]**, not fetched. Hans Wehr digital forms were not researched beyond the ordering
fact above. Honest gap.

**Collocation resources for Arabic: searched, nothing citable found.** COULD NOT VERIFY.
English writing tools lean heavily on collocation lists, and no Arabic equivalent
surfaced.

## How is Arabic reading difficulty measured, beyond OSMAN?

**Verdict: CONFIRMED — the field has moved from formulas to levelled corpora and levelled
lexicons, and machine agreement now matches human agreement in coarse bands.**

The corpus records OSMAN and stops there. OSMAN is not the state of the art and the field
has moved to levelled corpora rather than formulas. OSMAN's own paper is directly
downloadable: El-Haj & Rayson,
["OSMAN – A Novel Arabic Readability Metric"](https://www.lancaster.ac.uk/people/elhaj/docs/elhajlrec2016Arabic.pdf),
Lancaster. Recorded so the corpus's existing entry has a fetchable primary link.

### BAREC — CONFIRMED [1st], a 19-level standard with real agreement numbers

"Guidelines for Fine-grained Sentence-level Arabic Readability Annotation",
<https://arxiv.org/html/2410.08674v3>, fetched 2026-09-03. Built by NYU Abu Dhabi, Zayed
University and the Abu Dhabi Arabic Language Centre, annotated by six native-speaking
educators, most with advanced degrees in Arabic literature or linguistics.

It defines **19 readability levels**, named in Abjad order from alif (1) through qaf (19),
spanning kindergarten to postgraduate, collapsible to 7, 5 or 3 levels for practical use.
The corpus behind it: **69,441 sentences, 1,039,371 words, 1,922 documents.**

The six annotation dimensions, transcribed, are a published expert account of what makes
Arabic hard to read, and they are not the same list English readability formulas use:

1. **Number of words**, decisive only through level 11
2. **Orthography and phonology**, syllable count and letters such as hamzas
3. **Morphology**, derivation and inflection patterns
4. **Syntactic structures**, sentence complexity, decisive through level 15
5. **Vocabulary**, familiar through to specialised
6. **Ideas and content**, conceptual complexity and prior knowledge required

Inter-annotator agreement is **Quadratic Weighted Kappa 81.8%** (phase 2, micro-average),
and the best automatic model (AraBERT) reaches **QWK 81.0%**, so machine agreement
essentially matches human agreement. Adjacent accuracy within one level, on the full
19-level task, is **69.4%**. A 2025 BAREC Shared Task exists
([arXiv 2509.10040](https://arxiv.org/html/2509.10040)), so the scheme has become a public
benchmark. Not fetched.

This is the counterexample to "Arabic has no trustworthy reading measurement". The honest
half is that ±1 accuracy on 19 levels is 69.4%, so a precise level is not reliable while
a coarse band (the published 3- or 5-level collapse) is. And dimension 1 matters on its
own: **word count stops discriminating above level 11**, so any Arabic readability
feature built on sentence length alone measures only the easy end of the scale. That is a
citable refutation of transplanting the English sentence-length instrument, and it bears
on the corpus's `sentence-rhythm-visualization.md`, which has no Arabic grounding.

### SAMER — CONFIRMED [1st], a levelled Arabic lexicon and a simplification corpus

[The SAMER Readability Lexicon](https://camel.abudhabi.nyu.edu/samer-readability-lexicon/),
fetched 2026-09-03, from CAMeL Lab at NYU Abu Dhabi. **v1.0 holds 26,000 MSA lemmas; v2.0
holds 40,000.** They were "manually annotated in triplicate by language professionals from
three regions in the Arab world." Citation: Al Khalil, Habash & Jiang, "A Large-Scale
Leveled Readability Lexicon for Standard Arabic," LREC 2020, pp. 3053–3062.

Licence, transcribed and important: "internal research and evaluation purposes" only, with
no sublicensing, modification or distribution, and commercial use requiring contact with
NYU's Office of Industrial Liaison. **This resource cannot be shipped in a commercial
product without a licence negotiation.** The page fetched did not state how many
readability levels the lexicon uses. Honest gap.

The companion is
[the SAMER Arabic Text Simplification Corpus](https://camel.abudhabi.nyu.edu/samer-simplification-corpus/),
with [LREC 2024](https://aclanthology.org/2024.lrec-main.1398/) and
[arXiv 2404.18615](https://arxiv.org/html/2404.18615v1); the project home is
<https://sites.google.com/nyu.edu/samer>. The project's stated purpose is curriculum
reading materials and simplified Arabic fiction for school-age learners, so Arabic text
levelling for education is real, funded, and has produced these artifacts.

A word-level levelled lexicon is a different instrument from a formula. It answers whether
*this word* sits above the reader's level, per word and in place, rather than scoring a
whole passage. That fits a writer reading their own draft back better than any single
number, and it is the Arabic-side analogue of what English tools do with word-frequency
bands.

### Other Arabic readability work, named and not fetched

**AARI, the Automatic Arabic Readability Index**,
[IAJIT vol. 11 no. 4](https://ccis2k.org/iajit/PDF/vol.11,no.4/5200.pdf), a second
published Arabic readability index besides OSMAN. Not fetched. "Arabic Readability
Research: Current State and Future Directions", a survey on ResearchGate, not fetched
because it is behind a paywalled aggregator.

**Arabic sentence-length and word-length norms: searched, NOT found as a published norm.**
BAREC's dimension 1 is the closest thing, and it says word count only discriminates at the
lower levels. COULD NOT VERIFY: there is no citable "Arabic sentences average N words"
figure from this pass, and none should be invented.

## What do Arabic rhetoric and prosody formalise, and is there a vocabulary for tired writing?

**Verdict: MIXED — ʿarūḍ is fully formalised with working code but applies to verse; the
tired-writing vocabulary is confirmed as named categories and confirmed as no tool;
balāgha was not reached.**

### ʿArūḍ (Arabic prosody) — CONFIRMED [1st], formalised, with working tools

The system ([Wikipedia, "Arabic prosody"](https://en.wikipedia.org/wiki/Arabic_prosody),
fetched 2026-09-03, **[agg]** tier but describing a canonical and uncontested system) was
founded by **al-Khalīl ibn Aḥmad al-Farāhīdī** (d. 786), whose *Al-ʿArḍ* described 15
meters; **al-Akhfash al-Akbar** added a sixteenth. The unit is not the syllable but
vowelled and unvowelled letters, built into **sabab** ("cord") and **watid** ("peg"),
which combine into **rukn** (feet), represented by mnemonic words called **tafāʿīl**,
usually eight per poem and four per hemistich. Meters group into five circles by shared
structure. The sixteen **buḥūr**: ṭawīl, madīd, basīṭ, kāmil, wāfir, hazaj, rajaz, ramal,
sarīʿ, munsariḥ, khafīf, muḍāriʿ, muqtaḍab, mujtathth, mutaqārib, mutadārik. "85–90% of
early classical Arabic poetry is composed in just four meters" (ṭawīl, kāmil, wāfir,
basīṭ). **Qāfiya** (rhyme) is "the last consonant… and all the mutaḥarrik letters"
preceding it.

Three shipped tools, all real code:

- **Qawafi** (ARBML), <https://github.com/ARBML/qawafi>, MIT licence, cite Alyafeai,
  AlShaibani & Hammad 2022. Six capabilities enumerated from its own README: meter
  classification (transformers on MetRecV2), rhyme and qāfiya detection, diacritization
  (a CBHG model fine-tuned on Tashkeela and Ashaar), era and theme classification
  (bidirectional GRUs), closest-poem retrieval (embeddings plus cosine similarity), and
  prosodic analysis producing Arudi-style notation (العروضية) and tafāʿīl. Datasets:
  **Ashaar, 254,630 poems, 3,857,429 verses, 7,167 poets**, plus MetRecV2 and Tashkeela.
  **No accuracy metrics are reported in its documentation.**
- **pyarud**, <https://github.com/cnemri/pyarud>, "Arabic Arud (prosody) toolkit for
  Python… meter detection, tafeela analysis, and support for all 16 poetic meters." Not
  fetched.
- **al-faraheedy-python**, <https://github.com/muktarsayedsaleh/al-faraheedy-python>, a
  Python port of the Al-Faraheedy Arabic Poetry Rhythm and Rhyme Analyzer. Not fetched.

Published algorithms: a rule-based ʿarūḍ detector,
[IAJIT July 2018](https://www.ccis2k.org/iajit/PDF/July%202018,%20No.%204/9042.pdf), and a
2025 deep-learning performance analysis,
[Frontiers in AI 10.3389/frai.2025.1523336](https://www.frontiersin.org/journals/artificial-intelligence/articles/10.3389/frai.2025.1523336/full).
Neither fetched, no numbers claimed.

The scoping note: ʿarūḍ analyses verse, and a video script is prose. Nothing found this
pass applies ʿarūḍ machinery to prose rhythm, and claiming it would be an invention. What
is transferable and worth stating is that Arabic has a mature, formal, computable account
of rhythm as a pattern of long and short units, a different basis from English's
syllable-and-stress counting, and the reason a Latin-script sentence-rhythm instrument
(the corpus's `sentence-rhythm-visualization.md`) has no Arabic warrant as built.

**Sajʿ (rhymed prose)**, the one form that would bridge verse technique into prose, COULD
NOT be verified this pass: the prosody source fetched does not mention it, and no tool for
detecting sajʿ was found. Honest gap, flagged because the brief asked.

### The Arabic tired-writing vocabulary — CONFIRMED as named categories; NOT confirmed as any tool

The trade's own words for Arabic style diseases, gathered across this pass, with the
Aramco guide as the strongest single source:

- **النزعة الخطابية**, the oratorical tendency, rhetorical flourish where plain reporting
  is wanted. Named as a defect by a published house style.
- **كثرة الجمل الاعتراضية**, overuse of parenthetical clauses.
- **تباعد الوصف عن الموصوف**, the adjective drifting from its noun.
- **تكرار المفعول المطلق**, repeating the cognate object.
- **استسهال النحت**, careless coining of neologisms.
- **الحشو** and **الإطناب**, padding and verbosity, and **الركاكة**, feebleness of style.
  These three are the standard Arabic critical terms and recur across the Arabic
  writing-advice literature; a Riyadh newspaper feature carries the phrase in its headline
  («ركاكة الأسلوب وضعف اللغة ورداءة التعبير»,
  [alriyadh.com/1103701](https://www.alriyadh.com/1103701)), **[agg]**, not fetched, cited
  only as evidence the terms are in general critical use. No first-party authority that
  defines and enumerates them was found, so treat the three as attested vocabulary rather
  than a transcribed rule set.

**«الأخطاء اللغوية الشائعة» is a genuine Arabic publishing genre, not a blog format.** The
evidence: a published book of that exact title sold by Diwan, Cairo
([diwanegypt.com](https://diwanegypt.com/product/الأخطاء-اللغوية-الشائعة-في-الأوساط-ال/));
academic PDFs on common errors among secondary and university students
([alukah.net book 7127](https://www.alukah.net/books/files/book_7127/bookfile/scaends.pdf));
the Arabic Language IC's own list
([arabiclanguageic.org](https://www.arabiclanguageic.org/view_page.php?id=8120)); and
numerous "50 errors" and "20 errors" listicles from istakteb, arapenz and translatrain,
all **[agg]**. The Aramco guide devotes pp. 54–77 to أخطاء شائعة, and Unbabel has a §6 on
most frequent errors. Four independent kinds of source all organise Arabic writing help as
an enumerated paired-error list. The convergence is itself the finding: the Arabic trade's
native form for writing guidance is a list of ✗ and ✓ pairs, the same shape as a
forbidden-term check.

**No Arabic cliché-detection tool was found.** The corpus already records six English
cliché finders and no Arabic one; this pass searched again in Arabic and confirms the
absence. CONFIRMED absence, still.

### Balāgha — NOT researched adequately

The classical Arabic rhetoric tradition (بلاغة, split into معاني, بيان and بديع) was on
the brief and this pass did not reach it. No source fetched, nothing claimed. Recorded so
a later pass knows it is open and so nobody reads silence as absence.

## Which Arabic writing products actually ship?

**Verdict: CONFIRMED — at least four, all commercial, all Gulf or Levant based, all
converging on spelling plus grammar plus tashkeel plus rewrite, and none publishing an
accuracy figure.**

### Qalam.ai — CONFIRMED [1st, vendor], feature list extended

<https://qalam.ai/en>, fetched 2026-09-03. Made by Qalam AI, Riyadh (Saudi Arabia) and
Amman (Jordan). Eleven features listed on its own page, more than the corpus recorded:
translation between Arabic and English; a smart phrase generator; a text scanner; a
plagiarism detector; sentiment analysis; grammar and syntax checking in both languages;
phrasing improvements; auto-vocalization (tashkeel); **تفقيط (tafqīt), converting numbers
to written words**; style standardization; and a template library. Integrations listed:
Microsoft Word, Google Docs, Google Slides; Chrome, Safari, Firefox and Edge; Gmail,
Outlook and Slack; Facebook, LinkedIn and Twitter; WordPress; iOS, Android and HarmonyOS.

Mechanism is still not disclosed: the page says "artificial intelligence applications and
natural Arabic language processing" and nothing more, with no accuracy claim and no
pricing on the homepage. The corpus's honest gap stands, now verified against the vendor's
own page rather than app-store listings. تفقيط, number to written words, is an
Arabic-specific writing utility with no English-tool analogue, on nobody's list, and a
deterministic transformation rather than a judgement.

### Sahehly (صحّحلي) — CONFIRMED [1st, vendor], and its maker matters

<https://sahehly.com/en/spelling-and-grammar-check>, fetched 2026-09-03. Made by **Sakhr
Software**, the long-established Arabic language-technology company, which makes it the
most institutionally serious of the commercial Arabic checkers found.

It handles spelling, grammar, sentence structure, diacritization in four named modes
(full, partial, case-ending, and mandatory), and "phonetic consistency". It is explicitly
MSA only, "excluding colloquial dialects". Pricing, transcribed: a free tier of 1,500
characters per day, and paid plans capped at 107,000 characters per month, paid by Visa,
MasterCard, Google Pay, Apple Pay, KNET, Mada or bank transfer. It also offers a
dictionary, an archive (alsharekh.org) and a Chrome extension. Its mechanism claim is
"advanced algorithms and a comprehensive database of Arabic language rules" plus
"artificial intelligence… in natural language processing", and it claims to be "highly
accurate" with no number, so no accuracy claim is recorded here.

The four modes are a discovery and were not on the brief: *full* (تشكيل كامل), *partial*,
*case-ending only* (the iʿrāb marks on word endings, the thing a reader needs to read a
sentence aloud correctly), and *mandatory* (only where ambiguity forces it).
Diacritization is not one switch, and the *mandatory* mode matches the Aramco guide's own
rule that diacritics are used sparingly, only to disambiguate.

### النَّحْوِيّ (alnnahwi.com) — CONFIRMED [1st, vendor], thin

<https://alnnahwi.com/arabic-ai-assistant>, fetched 2026-09-03. It offers grammar
correction, spelling correction, style enhancement (تحسين الأسلوب), reformulation into a
formal email register, reformulation for social media with emojis, and editing on the
user's own instruction («يحرر النص بناءً على طلباتك»). It explicitly does not list تشكيل
or إعراب. It has a free weekly quota, no accuracy claim, and no maker named on the page
fetched. It also ships a Chrome extension.

Its register-reformulation pair, formal email against social media, is the only shipped
Arabic product feature found that operates on register directly, and it does so by
rewriting on request rather than by scoring or labelling the input. Worth noting given the
finding above that Arabic register has a mechanically visible marker in second-person
plural against singular.

### Others seen, not verified

`textfix.net`, `laimuna.com/tools/grammar-spell-checker`,
`wordcount.com/grammar-checker`, and `grammarcheckai.online`, all **[agg]** or unverified,
listed only so the category's size is honest. **Microsoft Word and Google Docs Arabic
proofing were NOT checked this pass**, a real gap, since they are what most Arabic writers
actually use. Grammarly's lack of Arabic support was not verified this pass and is
therefore not claimed.

**Category verdict.** Shipped Arabic writing assistance exists, is commercial, is Gulf and
Levant based, and converges on the same bundle of spelling, grammar, tashkeel and rewrite.
Not one of the four publishes an accuracy figure, and every one is AI or NLP based with an
undisclosed mechanism. The honest posture this project already holds under ADR 0004, no
fake scores and plainly labelled values, is differentiating in this category rather than
merely cautious.

## What does a broadcaster teach about Arabic language work?

**Verdict: CONFIRMED — the region's most prominent Arabic broadcaster teaches language
standards as a paid five-day course and does not publish a style guide.**

### Al Jazeera Media Institute's proofreading course — CONFIRMED [1st]

<https://institute.aljazeera.net/ar/course/6526>, fetched 2026-09-03. Five days,
20–24 October 2019, 09:00 to 16:00 daily, 6,180 QAR (about $1,694), certificate on
completion. The instructor is **Aref Hajjawi**, the same person quoted in the "text's
policeman" article above, so the institute's practice and its published essay are one
voice.

Entry requirements, a real signal of how the trade values the skill: a bachelor's in
Arabic language or literature at minimum intermediate level, or working proofreaders and
copyeditors, or journalists with at least three years' experience.

The five modules, transcribed: (1) the relationship between linguistic accuracy and the
text's credibility; (2) systematic study of grammar (نحو); (3) mastery of punctuation and
its connection to clear, polished writing; (4) text standardisation through varied
practical exercises; (5) a final proofreading examination. Stated objective:
«الوصول إلى إتقان ضبط النص من حيث علامات الترقيم، والصحة النحوية», mastering the text in
respect of punctuation marks and grammatical correctness.

Punctuation is one of five modules and is named in the objective alongside grammar as one
of the two things the course is for. That is a fourth independent kind of source pointing
at Arabic punctuation as the pressure point, alongside a corporate style guide, a vendor
guideline, and a measured error corpus at about 40% of all errors, with no coordination
between them.

Two further details. Module 1 frames proofreading as credibility rather than correctness.
Module 4's word is ضبط and توحيد, standardisation across text types, which is
consistency, and consistency is also Unbabel's fourth accuracy error and the thing memoQ
and Trados mechanise as a term-consistency check.

### Al Jazeera Institute's publications — CONFIRMED negative

<https://institute.aljazeera.net/ar/publications>, fetched 2026-09-03. Its published
guides cover journalistic practice, among them «دليل إلى التحرير الصحفي»,
«دليل إلى القصة الصحفية الإنسانية» and «الجامع في أخلاقيات الصحافة», and **no Arabic
language or style guide is among them**. The region's most prominent Arabic broadcaster
teaches language standards as a course but does not appear to publish a style guide the
way the BBC or AP do in English. The institute also runs a course
«مهارات اللغة العربية للإعلاميين», <https://institute.aljazeera.net/ar/course/6680>, not
fetched, and a "Learn Arabic through the news" service. **A BBC Arabic style guide was
searched for and NOT found. COULD NOT VERIFY that it exists publicly.**

### Arabic proofreading marks (علامات التصحيح) — COULD NOT VERIFY

Qahtan's tip 24 says an Arabic proofreader must learn the marks for deletion, insertion,
substitution and spacing adjustment. A searchable table of Arabic proofreading marks was
not found this pass. English Wikipedia has
[Caret (proofreading)](https://en.wikipedia.org/wiki/Caret_(proofreading)) for the Latin
tradition; nothing Arabic-specific surfaced. Recorded as a genuine open question: if
Arabic has its own mark set, and the practitioner source says it does, it is not easily
findable online, which is itself worth knowing.

## Which Arabic text defects are mechanically decidable?

**Verdict: CONFIRMED — there is a standard, converged list of Arabic character-level
defects, and multiple independent tools implement the same list.**

This was not on the brief. It was found while chasing the toolkits, and it is the most
directly buildable class in the pass.

### `arabic-normalizer` — CONFIRMED [1st]

<https://github.com/aosaimy/arabic-normalizer>, fetched 2026-09-03. Author aosaimy,
GPL-2.0, JavaScript, so it would run in a browser editor. It normalizes diacritics, hamza
forms, digits (romanising them), and tatweel (removing elongation or kashida), plus
further character standardisation, and it tokenizes punctuation and digits apart from
text. Its stated limitation: it does not do morphological segmentation.

### QCRI's Arabic Normalizer — CONFIRMED [1st]

<https://alt.qcri.org/tools/arabic-normalizer/>, fetched 2026-09-03. Version 3.0, released
28 November 2013. Its rule list, transcribed:

1. **Conjunction concatenation**, reconnecting a detached واو conjunction, so
   `و الكتاب` becomes `والكتاب`. This is a real, common, mechanically detectable Arabic
   typing error that nobody in this pass named as a style rule, and it has a tool rule of
   its own.
2. **Punctuation**, converting Arabic UTF-8 punctuation to the English forms, and `..` to
   `...`
3. **Digits**, Indic numerals to 0–9
4. **Diacritics**, stripped entirely
5. **Spelling**, correcting hamza on alef variants, alef maqṣūra, tāʾ marbūṭa and similar

Paper: Sajjad et al., "QCRI at IWSLT 2013", December 2013. It requires MADA 3.2, SRILM,
SVMtool, and SAMA 3.1 or Aramorph 1.2.1. Licence not stated. It is intended for MT
evaluation, not authoring.

### What this converges on

Independently, CAMeL Tools' `camel_arclean`, Tashaphyne's `normalize.py`
([MTG/ArabicTransliterator](https://github.com/MTG/ArabicTransliterator/blob/master/tashaphyne/normalize.py)),
`arabic-normalizer` and QCRI's normalizer implement the same short list:

**hamza-on-alef variants (أ / إ / آ / ا) · alef maqṣūra against yāʾ (ى / ي) · tāʾ marbūṭa
against hāʾ (ة / ه) · tatweel or kashida (ـــ) · Arabic-Indic against Western digits ·
stray or inconsistent diacritics · Arabic against Latin punctuation glyphs · the detached
واو.**

Every one is deterministic, holds no judgement, produces a plain fact, and is
independently named as an error by a published style authority: Aramco rules on ه and ة,
on hamza type and on the digit and punctuation conventions, and Unbabel rules on the
punctuation glyphs and on not mixing digit families. This is the intersection where an
Arabic writing check can be both useful and honest, needing no score, no colour verdict
and no model, and it is the class the corpus's existing bidi-hygiene check belongs to.

One caution: these tools normalize *for machines*, for search, MT and tokenization, and
they destroy distinctions on purpose. A writer-facing surface would need to report the
inconsistency rather than silently rewrite it. Kashida in particular is a legitimate
typographic device ([Wikipedia, "Kashida"](https://en.wikipedia.org/wiki/Kashida)), not
always an error.

### Mishkal and the wider open Arabic toolchain — NOT re-fetched

The GitHub redirect was not followed. The corpus already records Mishkal as built on
Qalsadi, Tashaphyne and Qutrub. Its author, `linuxscout` (Taha Zerrouki), maintains the
wider family: **pyarabic**, **arramooz** (an Arabic dictionary), **qutrub** (conjugator),
**tashaphyne** (stemmer), and **qalsadi** (morphology analyzer). A coherent open Arabic
toolchain worth naming as a family, though its licences and quality were not verified this
pass.

## The landscape, laid out honestly

Sorted by how well-founded each thing is, not by how appealing it is. This is the pass's
answer to what actually helps a person write better in Arabic.

### Tier A — deterministic, no judgement, no model, and independently endorsed by published Arabic authorities

| Thing | Evidence | Note |
|---|---|---|
| **Character hygiene**: hamza variants, ى/ي, ة/ه, tatweel, mixed digit families, Latin against Arabic punctuation glyphs, detached واو | Four independent tools implement the same list; Aramco and Unbabel rule on the same items | The strongest finding in this pass |
| **Punctuation** | ~40% of all errors and 10× the English rate (GEC corpus), plus Aramco, Unbabel, and Al Jazeera's course objective — four unrelated source types converge | The single highest-value Arabic check |
| **Paired usage rulings** (`قال إنه` not `أنه`; `مليار` not `بليون`; `مديرون` not `مدراء`; no comma-list; no `/` for "or"; no italics) | Aramco, Unbabel, and the أخطاء شائعة publishing genre | Data, not code; the Arabic trade's own native form for writing help |
| **تفقيط** (number to Arabic words) | Shipped by Qalam.ai | Deterministic; no English analogue |
| **Root and lemma lookup and sibling forms** | CAMeL Tools and Farasa ship the morphology; root lookup is the real user task | Automates a step Arabic readers have always done by hand |

### Tier B — real technology, quality good enough to show a writer, with a named caveat

| Thing | Best measured quality | Caveat |
|---|---|---|
| **Diacritization (تشكيل)** | ~3% WER (2.70% on WikiNews-2024, 3.12% on WikiNews-2014) | Measured on news text; ambiguous cases genuinely have several valid readings. A shipped product exposes four modes, full, partial, case-ending and mandatory, and Aramco's rule is "sparingly, to disambiguate" |
| **Readability levelling** | AraBERT QWK 0.81, matching human 0.818 | Only in coarse bands. ±1 accuracy on 19 levels is 69.4%, and word count stops discriminating above level 11 |
| **Word-level difficulty** (SAMER, 40,000 lemmas) | Triple-annotated by professionals from three regions | Research licence only; commercial use needs an NYU negotiation |
| **Error correction (GEC)** | ~80 F₀.₅ on native text | Correcting works far better than classifying the error, which sits near 60 |

### Tier C — exists, but the evidence says do not build a verdict on it

| Thing | Why not |
|---|---|
| **Dialect identification** | The best system in the field's own benchmark scores 50.57 F1. This independently vindicates the corpus's existing "register is declared, never detected" decision |
| **Arabic WordNet and synonyms** | 11,269 synsets, and its own maintainers say all of them lacked glosses and many held wrong senses |
| **Commercial Arabic checkers** | Four products, zero published accuracy figures, every mechanism undisclosed |
| **Arabic cliché, headline or brand-voice scoring** | Confirmed absent again, in Arabic search this time |

### Tier D — the honest unknowns, named so silence is not read as absence

- **Balāgha** (معاني, بيان, بديع) was not researched at all.
- **Sajʿ detection**: nothing found.
- **Arabic proofreading marks**: a practitioner says they exist; no table findable.
- **Arabic collocation resources**: searched, nothing citable.
- **Arabic sentence-length norms**: no published figure. Do not invent one.
- **Almaany's actual feature set and API**: HTTP 403.
- **Arabic TTS, ASR and embeddings**: deliberately out of scope.
- **Word and Google Docs Arabic proofing**: not checked, and they are what most Arabic
  writers use.
- **A UN Arabic style manual**: searched, only terminology found.
- **A BBC Arabic style guide**: searched, not found.

### Two structural findings that cut across everything

**Two published Arabic authorities disagree on real questions.** Aramco transliterates
foreign company names into Arabic script; Unbabel keeps them in Latin inside quotation
marks. Aramco prescribes the period as decimal separator and the comma for thousands;
Unbabel says the comma is recommended for thousands, the period is also correct, and the
requirement is consistency within a task. There is no single Arabic answer to ship as a
default. Any Arabic convention adopted has to be a declared, changeable setting attributed
to a named authority, never a silent house rule, which is the posture already taken to
packs-as-data.

**The Arabic trade names two distinct jobs and they should not be merged.** تدقيق لغوي is
a checkable error list covering spelling, نحو, صرف, punctuation and formatting. تحرير
لغوي is judgement covering clarity, consistency, structure, word choice, redundancy and
flow. Tier A above is تدقيق. Tier C is what happens when a tool pretends judgement is
تدقيق.

## Found along the way

Citable things outside this pass's own question, kept so the research is not thrown away.

- **The Arabic register signal is grammatically visible.** Unbabel's tables reduce Arabic
  formality to a morphological contrast: second-person plural is formal, singular is
  informal (`صبركم` against `صبرك`, `لا تترددوا` against `لا تتردد`, `حسابكم` against
  `حسابك`). Nobody asked. It is the only mechanically visible register marker found in the
  whole pass, and it is a published rule rather than an invention.
- **Arabic level of dialectness (ALDi) is a scalar, not a class.** NADI subtask 2 measures
  how far off MSA a text drifts, at 0.1403 RMSE, far better posed than the 50-F1 dialect
  label. If any Arabic register feature is ever built, this is the right question shape.
- **Lisān al-ʿArab is ordered by the last radical**, explicitly to make rhyming endings
  findable. The canonical Arabic dictionary is a rhyme index. Relevant to anything about
  sound, endings, or spoken delivery.
- **Al-Khalīl's ʿarūḍ is a computable rhythm system built on long and short units rather
  than stress**, with MIT-licensed working code (Qawafi) and a 254,630-poem, 3.86M-verse
  corpus (Ashaar). Directly relevant to the corpus's `sentence-rhythm-visualization.md`,
  which currently has no Arabic basis at all.
- **Sahehly's four diacritization modes**, full, partial, case-ending only, and mandatory.
  A real shipped product's answer to how much tashkeel, matching Aramco's "sparingly, to
  disambiguate". Useful to anyone designing a read-aloud or teleprompter surface.
- **Arabic has no capital letters and no italics for emphasis**, stated by two authorities
  independently, each naming a different substitute (Aramco: quotation marks; Unbabel:
  bold). A direct constraint on any UI that emphasises text, and on any on-screen-text or
  lower-third deliverable that assumes Latin emphasis mechanics.
- **Arabic does not abbreviate.** "As a rule, Arabic does not use acronyms and
  abbreviations", with a tiny named exception list (اليونيسكو، الفاو، الغات). Everything
  else expands. Relevant to any bilingual UI string, filename convention, or metadata
  field with a character cap.
- **Numbers read left to right inside right-to-left Arabic text**, and a document should
  not mix Hindu-Arabic with Eastern Arabic digits. Corroborates and extends the corpus's
  numeral-family entry with a do-not-mix ruling from a published guideline.
- **Farasa's licence is not open in the commercial sense**, "free for academic and research
  purposes… for non-research use, contact us", despite the site saying open source. A trap
  worth recording. Same class of trap: SAMER is research-licence only.
- **Farasa's published speed figures**: 7.4M words on an i5, with Farasa at 129 seconds,
  Qatara at 18 minutes, and MADAMIRA at about 2.5 hours. A rare hard performance datum in
  Arabic NLP.
- **A real Arabic throughput figure for human proofreading**: 250 words in five to seven
  minutes. Citable if a surface ever states honest effort instead of a score.
- **The Arabic trade's own quality standard is knowing which errors are commonly
  accepted.** A first-party Arabic-newsroom statement, from Al Jazeera Media Institute,
  that a flag-everything checker is wrong by the trade's own lights, arrived at
  independently of and agreeing with this project's ADR 0004.
- **The Saudi MOMAH government media editorial guide** is a second published Arabic house
  style, unfetched. Evidence that published Arabic style guides are a genre rather than a
  one-off, which matters if the studio ever wants to ship style-guide data.
- **IJNet Arabic publishes a "50 tools" proofreading guide** (403'd) and the MENA Editors
  Network (menaeditors.com) republishes it. There is an organised Arabic editors' community
  with its own tool canon, unreached this pass.
- **Google's own Arabic string for "tags" (العلامات) conflicts with the studio's shipped
  الوسوم**, already recorded in `arabic-video-production-naming-conventions.md` and
  re-flagged here because the Aramco guide has a social-media and e-marketing terminology
  section at pp. 132–155 that would be a second authority to check that word against.
  Unfetched at that page level.

## What this pass did not do

- Did not fetch the Cairo Academy's actual قرارات, and did not enumerate its dictionaries
  first-party.
- Did not fetch the MOMAH guide, the IJNet 50-tools list (403), Almaany (403), Mishkal's
  repo (redirect), the QALB origin paper, the 2025 GEC paper, AARI, or the ʿarūḍ algorithm
  papers.
- Did not research balāgha, sajʿ, Arabic TTS and ASR, Arabic embeddings, collocations, or
  Word and Google Docs Arabic proofing.
- Claimed no accuracy number that a source did not state, and recorded the four commercial
  products' silence on accuracy as itself a finding.

_Every URL above was either fetched on 2026-09-03 or is explicitly marked unfetched._

---

## Addendum, checked 2026-09-04 — the word lists themselves, and what licence lets the app ship them

The 2026-09-03 pass above concluded that the Arabic style authorities *describe* tired writing
without publishing an enumeration. That holds, but it was not the whole answer, and this
addendum records what a second pass found when it went looking for the lists as data. It informed
ADR 0171.

### The finding that reframed the question

The five checks' blocker was never the lists. `normalize()` in `packages/core/src/checks.ts`
lowercased ASCII and turned **every other character into a space**, so on Arabic prose
`findEchoes` tokenised a string of spaces and produced zero tokens, and `phraseSpans` matched
with `(?<![a-z0-9])` lookarounds that no Arabic text can satisfy. Perfect Arabic lists would have
changed nothing. Verified by reading the function, not inferred.

### Filler — an authority-backed list exists, and it is a different kind of object

Arabic's counterpart to a crutch word is not a crutch word; it is **حشو**, the redundant phrase
pair, under the classical definition «الحشو ما يتعين أنه الزائد». Two sources publish rows:

- **Baianat, «كلمات الحشو المطلوب تجنبها»**, in *دليل كتابة المحتوى باللغة العربية*, chapter
  «ممارسات خاطئة»: <https://www.baianat.com/ar/books/arabic-content-writing-guide/wrong-practices>.
  No author and no date are stated on either page — an honest weakness. It is a content-agency
  house guide, the same genre as Aramco's and one tier below it.
- **Aref Hijawi**, Al Jazeera Media Institute, <https://institute.aljazeera.net/ar/ajr/article/2093>,
  31 January 2023. Hijawi is the practitioner this corpus already cites twice.

The two converge independently on three items, which is the strongest signal in the set. Thirteen
fixed phrases were taken as standing entries. **Four of Hijawi's items were deliberately left
out** — جميع، الوحيد and their neighbours — because they are single words with legitimate uses,
not fixed pairs; a standing entry on them would flag correct Arabic.

Blocking gap, unchanged: **no published list of *spoken* Arabic fillers**, which is what a video
script actually contains.

### Weak opening — four defensible entries, three of which are openings

| Entry | Authority |
|---|---|
| Sentence-initial **إنّ** where nothing is being intensified | Saudi Aramco, دليل التحرير العربي, 2nd ed. May 2019, ISBN 978-1-64316-653-7 — «عدم افتتاح الجملة بـ"إنّ" حيث لا يُراد التوكيد» |
| Existential **هناك** displacing the real subject | Baianat, «ممارسات خاطئة» — «هناك خطأ في الجملة» is corrected to «في الجملة خطأ» |
| Copular **هي / إحدى** as padding | Hijawi, AJMI 2093 — both struck in «مكافحة الفساد هي إحدى الخطوات» |
| **والذي** — no «و» before a descriptive relative pronoun | Aramco, same guide |

The first three shipped. **والذي is not an opening** — it is a mid-sentence usage ruling, so it has
no home in a check that reads the head of a sentence. It is a real lead for a future Arabic usage
check and is recorded here rather than forced into the wrong one.

Active hazard, worth repeating: a sentence-initial **و** is ordinary Arabic and must never be
flagged.

### Echo — the resource is excellent and the licence decides which one ships

The echo check needs no phrase list, only an Arabic stopword set. Two exist:

Five candidates were audited on 2026-09-04 — licence quoted from each project's own file, size
measured, contents read.

| Resource | Size | Licence | Verdict |
|---|---|---|---|
| **`linuxscout/arabicstopwords`** (Taha Zerrouki), `stopwordsallforms.csv` | **24,850 inflected forms**, each row carrying its own proclitic/stem/enclitic split | **GPL** | **Rejected on licence.** This app is closed-source and statically bundled (root `LICENSE`, "All Rights Reserved"); bundling GPL data relicenses the bundle |
| **Jacques Savoy's Arabic stopword list**, as it ships in Apache Lucene at `lucene/analysis/common/src/resources/org/apache/lucene/analysis/ar/stopwords.txt` | 119 forms, 338 B gzipped | **BSD**, stated in the file's own header (Lucene itself Apache-2.0) | **Shipped.** Notice retained in the source. Deliberately unnormalised, carries both spellings where Arabic has two (أن/ان, إلى/الى, في/فى) and the common clitic-attached forms (ومن، وفي، فيها), and every row is a genuine function word |
| **spaCy** `spacy/lang/ar/stop_words.py` | 386 forms, 289 of them not in Savoy | **MIT** — usable | **Rejected on fitness, not licence.** It is an information-retrieval stoplist, so it drops high-frequency *content* words: قال، قالت، يوم، اليوم، مساء، أمس، أبو، ابن، آل، الحالي، أقل، أكثر. Dropping those is right for retrieval and wrong here — a script that says قال six times is exactly the repetition an echo check exists to show |
| **stopwords-iso** `ar` | 480 forms | MIT (Gene Diaz) | Rejected. Its own CREDITS merges ~35 upstream lists including a WordPress plugin; provenance is not traceable to an author, and it inherits the same content-word problem |
| **NLTK** Arabic stopwords | 754 forms | **None stated** — one of 38 of 122 `nltk_data` packages with no `license=` | Rejected. Unlicensed data cannot ship |

Zerrouki's is plainly the better *data*. **Licence, not quality, ruled it out**, and that sentence
is written into the code so the question is not re-bought. spaCy's is the reverse case — the
licence is fine and the list is the wrong tool — which is why the rejection is recorded here with
the words that caused it rather than as a preference.

Two rules for the check itself, both from the resource work:

1. **The four-letter floor is an English rule and must not be ported.** Arabic content words are
   routinely three letters (بيت، علم، كتب) while function words carrying clitics run to five or six
   (بأنكما). Length is not a proxy for distinctiveness; the stopword set has to do the whole job.
2. **A repeated Arabic word is not a defect.** التكرار is a named device of الإطناب. The finding
   must say the word repeats, never that it is wrong — which is what the English wording already
   does, so it was reused unchanged.

### Cliché and Filter word — confirmed not buildable, for two different reasons

**Cliché.** Three independent Arabic authorities name the category and **not one publishes an
enumeration**: Hijawi's «الرواسم والكليشيهات» — he attributes «95% من المآخذ ضد الصحفيين» to
clichés and weak language (غدير بسام أبو سنينة، «اللغة العربية في أيدي الصحافة»، معهد الجزيرة
للإعلام, <https://institute.aljazeera.net/ar/ajr/article/606>, 23 April 2016) — Aramco's النزعة
الخطابية, and the classical الحشو/الإطناب/الركاكة. A named disease with no published list of
symptoms is not a check. The best unreached lead is Arabic Wikipedia's تجنب التباهي / تجنب
التعابير المبهمة, on a domain this environment cannot reach by either route.

**Filter word.** No Arabic authority names the concept at all. The words that would fill the list
are **أفعال القلوب** — a named grammatical class (علم، وجد، رأى، ظنَّ، حسب، خال، زعم، عدَّ) that
governs two objects — so a list of them flags Arabic syntax rather than weak writing. They are
also the hardest thing here to match: verbs inflect for person, number, gender, tense and mood
and have no fixed phrase form to hide the morphology behind. This one should probably stay empty
forever.

### Matching Arabic at all — the mechanics, transcribed not invented

- Arabic writes vowel marks and tatweel **inside** the word, so a phrase entry must match across
  them.
- A fixed multi-word phrase can take a proclitic only on **word one**, and a definite ال is
  already written into the entry.
- The shape used is transcribed from **Ghalatawi's own shipped pattern**, `(و|ف|)(ك|ب|ل|)(ال|)stem`
  — `ghalatawi/ghalat_const.py`, GPL-3.0, <https://github.com/linuxscout/ghalatawi>, cloned and
  read 2026-09-04. **The shape is transcribed; no code and no data are taken**, which is what keeps
  the licence question off this one.
- **JavaScript's `\b` is a trap.** It is defined against `[A-Za-z0-9_]`, so it creates a boundary
  beside every Arabic letter and none between two of them. Arabic word boundaries have to be
  explicit `(?<!\p{Script_Extensions=Arabic})` / `(?!…)` lookarounds with the `u` flag.
- Stated limit: the contracted لـ + الـ → لل is not matched.

### Method caveat, kept rather than tidied away

The GitHub-hosted data (`arabicstopwords`, `ghalatawi`, Lucene's stopword file) was read
byte-for-byte and is the strongest evidence here. The non-GitHub style authorities — Baianat,
Al Jazeera Media Institute — sit on hosts this environment's proxy refuses (`curl` reaches GitHub
and nothing else), so those transcriptions are a **model's reading of the page, not raw text
diffed by eye**. Page-level completeness is not claimed for any of them — the same caveat this
corpus already attaches to its own Aramco PDF reading. `ar.wikipedia.org` is unreachable by either
route, which cost this pass its most promising cliché lead.

### Still open after this pass

The Aramco أخطاء شائعة chapter (pp. 54–77) at page level; the remainder of Hijawi's article 2093
(~8,000 words, only a subset returned); Baianat's «علم البلاغة» chapter; the Saudi MOMAH media
editorial guide; whether «الرواسم» has a settled enumeration anywhere in Arabic media training;
and a spoken-Arabic filler list, which is the one that would matter most to a video script.
