# A writer's own word rules, a mark that says a claim needs a source, a repetition window, and a report from chosen items

**Provenance:** Opus 5.5 · subagent · 2026-10-17

Grounds roadmap rows P34-voice, P34-source, P34-motif and P34-brief (`../reference/video-depth-phase-grounding-2026-10-17.md`). The corpus already holds forbidden-term QA in memoQ, Trados, Xbench and Verifika, and brand-voice tools (Writer.com, Acrolinx, Grammarly Business) in [`forbidden-and-required-terms-in-writing-tools.md`](forbidden-and-required-terms-in-writing-tools.md); First Draft's named unknowns and DACS in [`sourcing-disclosure-and-material-facts.md`](sourcing-disclosure-and-material-facts.md); and setup/payoff craft in [`promises-open-loops-and-story-craft.md`](promises-open-loops-and-story-craft.md). This entry adds four first-hand forms.

## 1. Vale's substitution rule

Source: Vale documentation, "substitution", https://docs.vale.sh/checks/substitution, read 2026-10-17 (redirected from vale.sh/docs).

- A rule file: `extends: substitution`, `message: Consider using '%s' instead of '%s'`, `level: warning`, `ignorecase: false`, and a `swap:` map from the word to avoid to the word to use (`abundance: plenty`, `accelerate: speed up`).
- Run over "There is an abundance of ways to accelerate this.", it reports "Consider using 'plenty' instead of 'abundance'" and "Consider using 'speed up' instead of 'accelerate'". The first `%s` is the word to use, the second the word found.
- Other keys: `exceptions`, `vocab`, `capitalize`, `matchcase`, `nonword`, `affix`, and an `action` block (`name: replace`) that offers the swap as a fix.
- The page shows only `level: warning` and does not list the levels.

Vale's real rule is a list the writer owns: a word, the word to use instead, a message, and a fix. That is the shape ADR 0227's wording rule already has (avoid, instead, reason), read first-hand from an open-source linter.

## 2. Wikipedia's "citation needed"

Source: Wikipedia, "Template:Citation needed", https://en.wikipedia.org/wiki/Template:Citation_needed, read 2026-10-17.

- It marks "claims in articles, particularly if questionable, that need a citation", and renders a superscript "[citation needed]" straight after the punctuation.
- `|date=` takes the month and year; `|reason=` says why a source is needed, shown as a tooltip.
- "Remove the template when you append a citation to a statement, or when removing the statement." It is not for common knowledge, and "drive-by" tagging is disliked.
- A span form marks the exact words rather than the sentence. Beside it sit templates that judge (Dubious, Failed verification, Better source needed, POV statement).

The writer's own mark that a line still needs a source is a mature, dated, reasoned inline form; the templates that judge a source are a different kind and are not this studio's (ADR 0004). Verdict: CONFIRMED, first-hand.

## 3. ProWritingAid's Echoes window

Source: ProWritingAid help, "How to Use the ProWritingAid Echoes Report", https://prowritingaid.com/art/345/How-to-use----The-Repeats-Check.aspx, search summary, 2026-10-17.

- Echoes "checks for overused words and phrases within a certain word count limit", for example a word used too often in a 150-word paragraph. All Repeats lists every repeat, longest phrase first.
- The check can be customised. Rarer words are said to echo even pages apart.

This is the mechanical form behind a repetition window: a distance measured in words. The studio's own echo check (`ECHO_WINDOW = 40` words in `checks.ts`) already is one. No product found sets a minimum distance for a phrase the writer repeats on purpose; that rest rule is a mechanism this studio designs (Charter, adapt and extend), with Echoes as its nearest form. Verdict: MIXED: the form is confirmed on a search summary, the rest rule has no shipped precedent.

## 4. Zotero's reports

Source: Zotero documentation, "Reports", https://www.zotero.org/support/reports, read 2026-10-17.

- Right-click items for "Generate Report from Selected Item(s)…", or a collection for "Generate Report from Collection".
- A report gives "an overview of the item metadata, notes, and attachments"; child notes sit under their parent item.
- "Reports are simple HTML pages", opened in their own window, saved with File ▸ Save… and printed with File ▸ Print…. Items sort by title, or by the collection's current column order. The fields cannot be chosen inside Zotero.

A brief assembled from what the writer has already gathered, for reading before writing, has this precedent: a read-only page generated from chosen items, printable and savable, with nothing generated beyond the items themselves. Verdict: CONFIRMED, first-hand.
</content>
</invoke>
