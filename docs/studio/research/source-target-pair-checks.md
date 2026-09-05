# Mechanical source/target pair checks — the whole landscape, and three specific answers

**Provenance:** Sonnet · subagent · 2026-09-05

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the index has a byte budget it was about to fail; the shorter row now in the index points here): what shipped software checks across a piece written in two languages, non-scored and mechanical. Weblate's engine read FIRST-PARTY from source (`GlossaryCheck`, `PlaceholderCheck`, `URLCheck`); Xbench, Okapi CheckMate, Trados and Verifika are search-summary only, every vendor domain blocked. The entry names what could not be verified anywhere, in either direction. Grounds ADR 0203. Checked 2026-09-05.

_A DISCOVERY pass answering: when a piece of writing exists in two languages, what
MECHANICAL, non-scored checks does real shipped software run over the source/target
pair? Corpus-first per CLAUDE.md; web research only for what the corpus lacks. Method:
go wide, report the whole landscape, transcribe rather than invent, label
search-summary vs first-party-read, say "could not verify" where true. Out of scope per
brief: machine translation, TM fuzzy-match scores, and any quality score/grade (ADR
0004 refuses scores everywhere in this studio) — named where relevant only to reject._

## What the corpus already answers (read before any web access)

- **`copywriting-studio-features.md`** (search "memoQ", checked 2026-09-03, first-party
  memoq.com/docs for the memoQ claim, search-summary for Trados): memoQ's QA module runs
  "over a hundred different types of checks," naming three explicitly — **forbidden-term
  flags** (a term marked "do not use," warning icon on appearance), **number
  consistency** ("numbers present in the source must appear in the target"), and **term
  consistency** against the project's termbase/TM. Trados (search-summary) adds
  **forbidden characters**, **repeated words**, and **inconsistent translations**. Both
  filed as "Found along the way" a third time as **tag consistency** and **segment-length
  checks** — named as existing in the "over a hundred checks" catalog but not
  individually sourced. Verdict there: entirely mechanical, non-scored, a genuinely
  useful check category independent of whether TM-leverage itself fits this studio.
- **`translator-notes-and-non-translatables.md`** (LEX-036/LEX-037, checked 2026-08-22):
  established that a translator's note (XLIFF `<note>`, gettext `#.`, Crowdin context,
  memoQ/Trados segment comments) attaches to the SOURCE once, never per-language. For
  non-translatables: **HTML's `translate="no"`** (W3C/WHATWG, span-level), **XLIFF's
  `translate="no"`** (settable on `<unit>`, `<group>`, or inline `<mrk>`/`<pc>` — marks
  content to carry through VERBATIM), and **Weblate's `read-only` segment** (shows source,
  refuses a target edit). Verdict there: CONFIRMED the concept is real and span-level
  across three independent sources — but the entry stops at what each standard/tool
  **declares** (a flag, an attribute, a read-only lock); it does not ask whether anything
  **checks that the marked span actually survived into the target text**. That is
  exactly this pass's Q3, still open going in.
- **`transcripts-captions-and-translation.md`** (checked 2026-08-20/21/22): establishes
  the studio's own source/target pairing UI precedent (Amara, Netflix Hermes, Trados,
  memoQ, OmegaT, Crowdin, Lokalise, Weblate — bilingual pane, source always visible),
  segment granularity (sentence/paragraph/section ladder), coverage/progress views
  (Weblate's plain `state:empty`/`is:untranslated` filters, Crowdin's "Untranslated"
  filter — count + list, never a score), and source-change staleness (gettext PO's
  `fuzzy` flag / Weblate's "Needs editing" / Poedit's "Needs Work" — a boolean state, kept
  intact, cleared only by a human, explicitly NOT the TM fuzzy-match-% score). It also
  covers XLIFF's inline-element **id verification** ("tag verification" — a translation
  tool can verify an inline element was not dropped/duplicated/mismatched because ids are
  shared identities on both sides) under LEX-038, applied there to comment/mark survival,
  not to DNT-span survival specifically. None of this three-file corpus set contains a
  first-party statement on: (1) digit-family (Western/Arabic-Indic/Extended) handling in
  a numbers-in-source/target check, (2) a URL-presence check, or (3) verification (as
  opposed to declaration) of a DNT span's survival. Those are this pass's open ground.

## Network note (2026-09-05)

Only `api.github.com` (repo-gated in this harness — returns a 403 "GitHub access ...
not enabled" for a repo not already attached, not a proxy block) and
`raw.githubusercontent.com`, `pypi.org`, `registry.npmjs.org` (bypass the proxy
entirely per its `noProxy` list) were directly fetchable. Every vendor documentation
domain tried by direct `curl`/`WebFetch` — `docs.xbench.net`, `okapiframework.org`,
`docs.weblate.org`, `docs.rws.com`, `docs.memoq.com`, `memoq.com`, `proz.com`,
`unicode.org`, `unicode-org.github.io` — returned `EGRESS_BLOCKED` / `CONNECT tunnel
failed, response 403`. So this pass's evidence is two-tiered and labelled accordingly:
**(a) first-party primary source, actually read** — Weblate's own check source code,
fetched straight from `raw.githubusercontent.com/WeblateOrg/weblate/main/weblate/checks/*.py`
(quoted below, file+line cited); **(b) search-summary, not read** — every Xbench/Okapi
CheckMate/Trados/memoQ/Verifika claim below, which came back only as WebSearch's own
synthesis of blocked pages, never the page itself. Labelled per-claim below; nothing is
presented as read when it was only summarized.

## The whole check landscape found

### Xbench (ApSIC) — search-summary, not read (docs.xbench.net blocked; checked 2026-09-05)

Xbench's QA run finds, per its own vocabulary (as summarized from `docs.xbench.net`):
**Untranslated Segments**, **Inconsistency in Source** (same source text, different
target — compares SOURCE-side repetition), **Inconsistency in Target** (same target
text, different source), **Target same as Source**, **Tag Mismatch** (inline tags
differ between source/target), **Numeric Mismatch** ("numbers" present/absent between
source and target), **URL mismatch** (a URL present in one side, not the other —
grouped with **email mismatch** in the same check), **Alphanumeric Mismatch**,
**Unpaired Symbol** / **Unpaired Quotes**, **Double Blank**, **Repeated Word**, **Key
Term Mismatch** (a terminology/glossary check), and **ALLUPPERCASE Mismatch**. What each
reports: a listed segment plus which side/what value was mismatched — a plain fact,
never a score. Source (search-summary only): <https://docs.xbench.net/user-guide/work-qa-features/>.

### Okapi CheckMate — search-summary, not read (okapiframework.org blocked; checked 2026-09-05)

CheckMate (Okapi Framework, open-source, works on XLIFF/TMX/PO/TS/TTX/Trados-tagged
RTF) runs, per its own wiki (summarized): repeated words, corrupted characters,
"patterns in the source text that should correspond to a given pattern in the
translation," differences in inline codes, a translation "suspiciously longer or
shorter than the source," missing translations, leading/trailing spaces, inline-code
verification, segment-length checks, missing/extra special characters, and — named
explicitly and directly on point for Q2 — **"comparison of patterns between the source
and target (e.g., if there's a URL in the source, there should be one in the
target)."** It also runs spell-check, a term-list check, and can call out to
LanguageTool. What it reports: a listed mismatch per segment (pattern present/absent,
code differs, length ratio flagged) — mechanical, non-scored. Source (search-summary
only): <https://okapiframework.org/wiki/index.php/CheckMate>. **This is the clearest
named "URL in source implies URL in target" check found anywhere this pass — but it
could not be read first-party; treat the exact wording as Okapi's own only if the wiki
page itself is later confirmed.**

### memoQ — extends the corpus's existing first-party finding; new claims here are search-summary only (checked 2026-09-05)

The corpus already has memoQ's own docs (memoq.com/docs, first-party, checked
2026-09-03) for "over a hundred checks," forbidden-term flags, number consistency, and
term consistency. This pass could not re-reach memoq.com or docs.memoq.com directly
(both `EGRESS_BLOCKED`), so the following is **search-summary only**, via a third-party
mirror site (`memoq.helpmax.net`, not the memoq.com domain the corpus cites), and is
flagged as lower-confidence than the corpus's own memoQ entry: memoQ appears to run
**two separate number checks** — a **number FORMAT check** ("verifies that numbers in
the translated text are correctly formatted according to user settings or defaults...
digit grouping or the decimal symbol") and the already-corpus-confirmed **mismatched
numbers check** ("verifies that the same numbers are present in the source segment and
its translation"). Neither the corpus's original memoQ citation nor this pass's
search-summary states anything about digit FAMILY (Western/Arabic-Indic/Extended).

### Trados Studio QA Checker — search-summary, not read (docs.rws.com blocked; checked 2026-09-05)

RWS's own docs page (title only reachable via search: "Specifying numbers for QA
Checker," docs.rws.com) is summarized as: the numbers check "verifies whether numbers
in the source segment are used correctly in the target segment," and QA Checker 3.0's
Numbers settings let a user "specify if Trados Studio should check that
non-translatable items like dates, times, numbers, measurements and currency amounts
have been converted correctly to the target language" — i.e. Trados treats numbers,
dates, and currency as a class of content whose FORMAT should localize (decimal
separators, date order) while its VALUE must still match. A ProZ.com forum thread
(also unreadable directly) is summarized as reporting real false positives: "numbers
are identical but flagged as missing, or when hyphens or spaces are added around
numbers" — i.e. even Trados's own users report the check is format-fragile. **No
digit-family (Arabic-Indic) statement found in any summary of this tool either.**

### Verifika — search-summary, not read (e-verifika.com; checked 2026-09-05)

Verifika ships **55 out-of-the-box QA checks** grouped as: Common, Omissions,
**Untranslatables**, Letter Case, Punctuation and Spacing, Quotes and Apostrophes,
Measurement, **Tags** (tag order + tag placement verification), **Numbers and Ranges**
("ensure consistency of numbers and their formatting... a safeguard against incorrect
use of number signs, range symbols, and mathematical signs," with an exclude-list for
words containing digits that legitimately translate differently, e.g. "3D" →
"tridimensional"), Miscellaneous, Consistency, Terminology, and Spelling & Grammar,
plus User-defined checks. Its **Untranslatables** category name is the closest thing
found in this pass's tool landscape to a check CATEGORY explicitly named after DNT
content — but no summary text describes its exact mechanism (declare vs. verify), so
this is named, not confirmed, for Q3. Source (search-summary only):
<https://mitratranslations.com/en/automatic-qa-reports-a-beginner-guide-to-qa-checker-verifika-and-apsic-xbench/>,
<https://e-verifika.com/help_udchecks>.

### Weblate's checks module — FIRST-PARTY, read directly from source (raw.githubusercontent.com/WeblateOrg/weblate/main/weblate/checks/, checked 2026-09-05)

Unlike every tool above, Weblate is open source and its check engine could be read
directly rather than summarized. The full landscape found in the files fetched
(`same.py`, `chars.py`, `consistency.py`, `format.py`, `markup.py`, `qt.py`,
`source.py`, `duplicate.py`, `glossary.py`, `placeholders.py`):

- **`URLCheck`** (`markup.py:607-624`, `check_id = "url"`, `default_disabled = True`):
  ```python
  class URLCheck(TargetCheck):
      check_id = "url"
      name = gettext_lazy("URL")
      description = gettext_lazy("The translation does not contain a URL.")
      default_disabled = True

      def check_single(self, source: str, target: str, unit: Unit) -> bool:
          if not source:
              return False
          try:
              self.validator(target)  # Django URLValidator
          except ValidationError:
              return True
          return False
  ```
  **What it actually compares — and the honest limit.** This is NOT "a URL that
  appears somewhere in the source must appear somewhere in the target" (Okapi
  CheckMate's summarized behaviour). It validates that the ENTIRE target string,
  passed whole to Django's `URLValidator`, IS itself a syntactically valid URL. It is
  meant for translatable strings whose whole value is expected to be a URL (an
  opt-in per-string flag, off by default) — not a substring-presence check inside
  free-flowing prose. **This is a materially different, narrower mechanism than the
  "URL in source implies URL in target" check Okapi CheckMate is summarized as
  running** — worth keeping distinct rather than treating both as "a URL check."
- **`GlossaryCheck`** (`glossary.py:24-90`, `check_id = "check_glossary"`,
  `default_disabled = True`) — see Q3 below; this is the pass's most load-bearing find.
- **`ConsistencyCheck`** (`consistency.py:77`, `check_id = "inconsistent"`) — same
  source string, different target across the project; **`ReusedCheck`**
  (`consistency.py:172`, `check_id = "reused"`) — different source strings translated
  identically; **`TranslatedCheck`** (`consistency.py:294`, `check_id = "translated"`)
  — a string that was translated before. Together these are a first-party, working
  confirmation of the same "Inconsistency in Source / Inconsistency in Target"
  category Xbench is summarized as running — independently converged, not copied.
- **`PlaceholderCheck`** (`placeholders.py:52-211`, `check_id = "placeholders"`,
  `default_disabled = True`) — the general verbatim-survival mechanism, one level
  more configurable than GlossaryCheck: a project admin defines one or more literal
  strings or regex patterns as "placeholders" on a unit; the check computes
  `expected = regex matches in the SOURCE`, `found = regex matches in the TARGET`,
  and reports `missing = expected - found` (plus `extra`). Mechanically this is
  identical in shape to Q3's question, just generalized to any admin-defined pattern
  rather than XLIFF's specific `translate="no"` vocabulary.
- **`RegexCheck`** (`placeholders.py:214-253`) — target must match an admin-supplied
  regex; not a source/target comparison, named for completeness.
- Format-placeholder family (`format.py`): `PythonFormatCheck`, `PHPFormatCheck`,
  `CFormatCheck`, `ObjCFormatCheck`, `PerlFormatCheck`, `JavaScriptFormatCheck`,
  `LuaFormatCheck`, `ObjectPascalFormatCheck`, `SchemeFormatCheck`,
  `PythonBraceFormatCheck`, `CSharpFormatCheck`, `LaravelFormatCheck`,
  `JavaFormatCheck`, `JavaMessageFormatCheck`, `I18NextInterpolationCheck`,
  `ESTemplateLiteralsCheck`, `PercentPlaceholdersCheck`, `VueFormattingCheck`,
  `AutomatticComponentsCheck` — all verify that programming-language format
  specifiers/interpolation tokens (`%s`, `{0}`, `{{name}}`, etc.) present in the
  source string are also present in the target, per language/framework syntax. This
  is the SAME shape as the numbers/URL/DNT question — "a token in source must appear
  in target" — but for machine placeholders, not literal digits or prose URLs. **No
  digit or numeral logic anywhere in this family either** — confirmed by direct
  reading, not absence-of-search.
- **Whitespace/character checks** (`chars.py`): `BeginNewlineCheck`, `EndNewlineCheck`,
  `BeginSpaceCheck`, `EndSpaceCheck` (compares COUNT of leading/trailing spaces
  between source and target), `DoubleSpaceCheck`, `EndStopCheck`,
  `KabyleCharactersCheck` (flags confusable Cyrillic/Greek look-alikes in one named
  language), plus a configurable **maximum-lines** check.
- **`DuplicateCheck`** (`duplicate.py`) — consecutive repeated word, target-only,
  with a per-language ignore list (e.g. French "vous vous").
- **`ProhibitedInitialCharacterCheck`** (`glossary.py:93-122`) — glossary-only, a
  CSV-safety check (leading `=`/`+`/`-`/`@` that a spreadsheet would misparse as a
  formula), source or target.
- **`SourceMaxLengthCheck`**, **`EllipsisCheck`**, **`OptionalPluralCheck`**,
  **`MultipleFailingCheck`**, **`LongUntranslatedCheck`** (`source.py`) — source-only
  quality checks, not source/target pair comparisons; named for completeness.
- **No `numbers.py` module exists in Weblate at all** (probed and got a 404) and a
  full-text search of every fetched module for "digit"/"numeral"/"Arabic"/"Indic"
  returned zero matches. **This is a genuine, directly-read, negative finding**:
  Weblate — a real, actively maintained, widely-deployed open-source localization
  platform — ships NO check at all that compares literal numbers between source and
  target, in any digit family. Its closest neighbours (format-placeholder checks) are
  about `%d`/`{0}` tokens, not digit strings in prose.

## Answers to the three questions

### 1. Numbers across a pair — digit-family (Western/Arabic-Indic/Extended) handling

**Could not verify a first-party statement, in either direction, from any tool.**
What was found:
- The corpus's own memoQ citation (first-party, 2026-09-03) states memoQ checks that
  "numbers present in the source must appear in the target" but says nothing about
  digit family.
- This pass's search-summaries of memoQ (via a third-party mirror, not memoq.com) add
  that memoQ separately runs a number-FORMAT check (grouping/decimal-symbol
  formatting) — still no digit-family statement.
- Trados's own docs (search-summary only) describe numbers/dates/currency as items
  that should be "converted correctly to the target language" — implies some
  locale-aware handling exists for format, but the summary never names digit script
  and this pass could not read the actual page to check for a more specific claim.
- Verifika's "Numbers and Ranges" check (search-summary) is about number SIGNS, range
  symbols, and words containing digits ("3D") — no digit-family statement.
- Weblate (read first-party, directly) has **no number-comparison check of any kind**,
  so it has nothing to say about digit families either — a confirmed absence, not a
  gap in the search.
- No tool anywhere in this pass's landscape was found to explicitly normalise Western
  0-9 vs Arabic-Indic ٠-٩ vs Extended (Persian/Urdu) ۰-۹ digits before comparing a
  number across a pair. The technical capability to do so exists in the wild (ICU's
  `NumberingSystem/DecimalFormatSymbols`, and Unicode's own CLDR "numeric" numbering
  systems, per `NumberingSystem.java`/`numsys.h`, read first-party from
  `raw.githubusercontent.com/unicode-org/icu`) — but that capability is for
  FORMATTING a number for display in a chosen numbering system, and this pass found
  no evidence it is wired into any QA tool's source/target NUMBER-MATCH check
  specifically. **Confidence: could not verify — stated plainly, not guessed at.**
  This is a genuine open question for the studio to decide from first principles
  (e.g., normalise both sides to a canonical digit set before comparing digit
  strings) rather than one any checked precedent settles either way.

### 2. URLs / links across a pair

**Confirmed for one tool by search-summary only; could not confirm first-party for
any tool; and found first-party evidence of a DIFFERENT, narrower URL mechanism in a
second tool.**
- **Okapi CheckMate** (search-summary, okapiframework.org blocked) is summarized as
  explicitly naming this exact check: *"comparison of patterns between the source and
  target (e.g., if there's a URL in the source, there should be one in the target)."*
  This is the plainest confirmation found for Q2's exact question — but it is a
  search-engine's paraphrase of a wiki page this pass could not load, not a verbatim
  quote read from the page itself. **Confidence: medium** — the claim is specific and
  plausible (Okapi's CheckMate is a real, documented QA tool for exactly this kind of
  bilingual verification) but not independently verified against the primary text.
- **Xbench** (search-summary) is summarized as running a combined "URL mismatch" /
  "email mismatch" check — same shape (a URL present on one side should be present on
  the other) but, again, not read first-party.
- **Weblate** (read first-party) does NOT run this check. Its only URL-named check,
  `URLCheck` (`markup.py:607`), validates that the whole target STRING is itself a
  syntactically valid URL — a different, narrower, opt-in mechanism for strings whose
  entire value should be a URL, not a "URL substring survives" check over prose.
- **Verdict:** a "URL in the source should appear in the target" check is named,
  clearly, by at least one real tool (Okapi CheckMate) — but this pass could only
  confirm it as a search-summary, not by reading Okapi's own documentation directly
  (the domain is blocked in this environment). State this to the owner as "named by a
  real tool, not independently verified word-for-word," not as a first-party quote.

### 3. Non-translatable spans — declared, or actually VERIFIED to survive?

**Confirmed, first-party: at least one real, shipped tool (Weblate) does more than
declare a DNT span — it runs a working, source-read check that a marked span of text
still appears, verbatim, in the target.** This goes beyond what the corpus's existing
`translator-notes-and-non-translatables.md` entry established (HTML/XLIFF/Weblate all
DECLARE a DNT mechanism; none of the corpus's sources was checked for whether anything
VERIFIES it).

The evidence, read directly from `weblate/checks/glossary.py:24-61`
(`raw.githubusercontent.com/WeblateOrg/weblate/main/weblate/checks/glossary.py`,
fetched 2026-09-05):

```python
class GlossaryCheck(TargetCheck):
    default_disabled = True
    check_id = "check_glossary"
    name = gettext_lazy("Does not follow glossary")
    description = gettext_lazy(
        "The translation does not follow terms defined in a glossary."
    )

    def check_single(self, source: str, target: str, unit: Unit):
        from weblate.glossary.models import get_glossary_terms
        forbidden = set()
        mismatched = set()
        matched = set()
        boundary = r"\b" if unit.translation.language.uses_whitespace() else ""
        for term in get_glossary_terms(unit, include_variants=False):
            term_source = term.source
            flags = term.all_flags
            expected = term_source if "read-only" in flags else term.target
            if "forbidden" in flags:
                if re.search(rf"{boundary}{re.escape(expected)}{boundary}", target, re.IGNORECASE):
                    forbidden.add(term_source)
            else:
                if term_source in matched:
                    continue
                if re.search(rf"{boundary}{re.escape(expected)}{boundary}", target, re.IGNORECASE):
                    mismatched.discard(term_source)
                    matched.add(term_source)
                else:
                    mismatched.add(term_source)
        return forbidden | mismatched
```

**What this actually does, precisely:** for a glossary term flagged **`read-only`**
(Weblate's own DNT vocabulary — already confirmed by this corpus as "shows the source,
refuses an edit," a declare-only lock, at the SEGMENT level) applied here at the
TERM level, the check sets `expected = term_source` (the term's ORIGINAL text,
unchanged) and then **searches the live TARGET string for that exact text** via a
word-boundary regex. If the exact source text is not found inside the target, the
term is added to `mismatched` and the whole unit is FLAGGED — surfaced to the
translator as "Following terms are not translated according to glossary: …". This is
mechanically identical in shape to what Q3 asks: **a marked span (here, a
glossary-defined term) is expected to survive verbatim into the target, and a real
tool actually checks the live text for it and reports a failure if it is absent** —
not merely locking an editor field and hoping.

The same file also runs the **`forbidden`** flag the identical way (`expected` found
in target → flag it, the inverse polarity), which is the same mechanism the corpus
already cites for memoQ's/Trados's forbidden-term check — now confirmed to also be a
real, first-party, working OSS implementation, not only a commercial-tool claim.

**Important precision — two different "read-only"s in Weblate, not one:** the
corpus's existing entry (and Weblate's own docs, summarized) describe a
**segment/string-level** `read-only` setting that locks a WHOLE string against
editing — nothing to verify, because editing is blocked outright. `GlossaryCheck`'s
`read-only` flag is a **different, term-level** flag on a glossary entry: the
surrounding STRING is still freely editable prose, and the check exists precisely
BECAUSE nothing prevents a translator from accidentally translating or dropping the
term inside it. This second mechanism is the one directly analogous to XLIFF's inline
`translate="no"` span (a marked piece of text INSIDE an otherwise-translatable unit),
and it is the one that is actually POLICED after the fact, not merely declared.

**Confidence: HIGH for Weblate specifically** (read directly from the maintained
source on `main`, not a summary, not a changelog claim). **Could not verify** whether
XLIFF-consuming CAT tools (Trados, memoQ) run an equivalent verification pass over
`translate="no"` spans specifically (as opposed to their own separate glossary/
forbidden-term features, which this pass's search-summaries describe only in the
declare-a-list sense, not "does the ORIGINAL untranslated text still appear") — this
pass could not reach memoq.com/docs.rws.com to check, and no search-summary
volunteered that detail. **The honest overall answer to Q3: the standards
(HTML/XLIFF) only DECLARE; but at least one real shipped tool (Weblate) goes further
and actually VERIFIES survival for the closest real-world analogue of a DNT span it
has (a read-only glossary term) — so "standards declare, nothing checks" is REFUTED as
a blanket claim, even though it could not be confirmed for XLIFF-based CAT tools
specifically.**

## Found along the way

- **Weblate's glossary mechanism does double duty**: the SAME `read-only`/`forbidden`
  flag pair, on the SAME glossary term, drives both the DNT-survival check above and
  a genuine forbidden-term check — in one real tool's source code, not two separate
  features. Worth knowing if the studio ever wants one glossary/DNT data model to
  serve both jobs rather than inventing two.
- **`PlaceholderCheck`** (`weblate/checks/placeholders.py:52`) is a more general
  version of the same verbatim-survival idea, admin-configurable per unit via a
  regex/literal-string flag rather than tied to a glossary — a second, independent,
  first-party confirmation that "does an admin-marked exact string from the source
  still appear in the target" is a real, working QA mechanism in shipped software,
  not merely this pass's inference from the glossary check.
- **Weblate's `URLCheck`** (`markup.py:607`) is a genuinely different, narrower
  mechanism than what Q2 asks about — it validates a whole target string IS a URL,
  never that a URL substring inside prose survived. Worth keeping distinct so a future
  design decision doesn't conflate "Weblate has a URL check" with "Weblate checks
  URLs survive translation" — it does not.
- **Trados's own users report the numeric check is format-fragile** (search-summary
  of a ProZ.com forum thread): "numbers are identical but flagged as missing, or when
  hyphens or spaces are added around numbers." A caution for any studio-side
  number-match check: naive string comparison of numbers across languages produces
  false positives from formatting alone (grouping separators, spacing), independent
  of and additional to the digit-family question this pass could not resolve.
  Un-verified first-party, but a concrete, plausible failure mode worth keeping.
- **Verifika's "3D" → "tridimensional" exclude-list example** (search-summary) names
  a real, concrete edge case for any digit-in-prose check: a source token containing
  digits can legitimately have a target with different or no digits at all (a unit
  spelled out, an abbreviation expanded) — a check that blindly demands "the same
  digits appear" will false-positive on this class, independent of the digit-family
  question.
- **memoQ appears to run TWO separate number checks** (format vs. mismatch) rather
  than one — worth knowing if the studio ever wants to separate "does this number's
  presentation look locale-correct" from "does this number's identity survive
  translation," which are different questions with different failure modes.
- **Verifika ships 55 checks total and names a category literally "Untranslatables"**
  — the clearest naming convergence with the studio's own DNT vocabulary found in
  this pass — but its exact declare-vs-verify mechanism could not be read (site
  blocked), so it is named here as a citable lead for a future pass, not used as
  evidence for Q3.
- **The corpus's own memoQ/Trados citations remain the strongest first-party ground**
  for the number-mismatch and forbidden-term checks generally; this pass's
  contribution is (a) Weblate's actual source code as a second, independently-read,
  open-source confirmation of the same check SHAPES, and (b) the specific,
  previously-unasked digit-family and URL and DNT-verification questions, which none
  of the three corpus entries had addressed.
- **Network reality for any future research pass on this exact topic**: memoq.com,
  docs.memoq.com, docs.rws.com, docs.xbench.net, okapiframework.org, docs.weblate.org,
  proz.com, e-verifika.com, unicode.org are ALL blocked for direct fetch in this
  environment; only WebSearch's own synthesis reaches them. `raw.githubusercontent.com`
  is open and is the way to get first-party primary text for any tool whose
  documentation or source lives in a GitHub repo (Weblate's docs themselves are in
  `WeblateOrg/weblate/docs/` and were NOT fetched this pass — only its check source
  code was — a future pass wanting Weblate's own prose description of these checks,
  rather than its code, should fetch `raw.githubusercontent.com/WeblateOrg/weblate/main/docs/user/checks.rst`
  directly rather than retrying `docs.weblate.org`).

## Sources

**First-party, read directly this pass:**
- `weblate/checks/glossary.py`, `same.py`, `chars.py`, `consistency.py`, `format.py`,
  `markup.py`, `qt.py`, `source.py`, `duplicate.py`, `placeholders.py` — WeblateOrg/weblate,
  branch `main`, fetched via `raw.githubusercontent.com` 2026-09-05.
- ICU `NumberingSystem.java` / `numsys.h` — unicode-org/icu, branch `main`, fetched via
  `raw.githubusercontent.com` 2026-09-05 (used only to confirm the FORMATTING
  capability exists, not that any QA tool wires it into a comparison check).

**Search-summary only (could not load the underlying page; treat wording as
paraphrase, not quotation):**
- Xbench: <https://docs.xbench.net/user-guide/work-qa-features/>
- Okapi CheckMate: <https://okapiframework.org/wiki/index.php/CheckMate>,
  <https://okapiframework.org/wiki/index.php/CheckMate_-_Quality_Check_Configuration>
- memoQ (third-party mirror, not memoq.com): <http://memoq.helpmax.net/en/how-to/translate-and-check-numbers/>
- Trados: <https://docs.rws.com/en-US/trados-studio-2024-sr1-1187677/specifying-numbers-for-qa-checker-571377>,
  <https://www.proz.com/forum/sdl_trados_support/332629-qa_checker_30_check_numbers.html>
- Verifika: <https://mitratranslations.com/en/automatic-qa-reports-a-beginner-guide-to-qa-checker-verifika-and-apsic-xbench/>,
  <https://e-verifika.com/help_udchecks>

**Already in the corpus, re-used not re-bought:**
- `docs/studio/research/copywriting-studio-features.md` (memoQ/Trados QA-check
  landscape, first-party for memoQ, search-summary for Trados, checked 2026-09-03)
- `docs/studio/research/translator-notes-and-non-translatables.md` (XLIFF `<note>`,
  gettext `#.`, Crowdin context, memoQ/Trados segment comments; HTML/XLIFF
  `translate="no"`; Weblate `read-only` segment — all first-party, checked 2026-08-22)
- `docs/studio/research/transcripts-captions-and-translation.md` (bilingual-pane
  precedent, coverage/progress views, gettext `fuzzy`/Weblate "Needs editing" staleness
  flag, XLIFF inline-element id "tag verification" for comment/mark survival — checked
  2026-08-20/21/22)
