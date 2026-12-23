# A page per name, its mentions, merging two names, and spellings that differ

**Provenance:** Opus 5.5 · subagent · 2026-10-17

Grounds roadmap rows P34-names, AR12 and P34-ledger (`../reference/video-depth-phase-grounding-2026-10-17.md`). The corpus already holds where a writer's own words live across the trade ([`writers-own-words-dictionaries-and-glossaries.md`](writers-own-words-dictionaries-and-glossaries.md)), JetBrains' and Sanity's where-used lists ([`where-used-lists-before-an-edit.md`](where-used-lists-before-an-edit.md)) and Dovetail's merge-as-a-rename (ADR 0229's grounding). This entry adds the mention page, aliases, the merge on a rename, and the check that finds one word spelled two ways.

## 1. Obsidian: linked and unlinked mentions

Source: Obsidian Help, "Backlinks", https://obsidian.md/help/plugins/backlinks, read 2026-10-17.

- "Linked mentions" are the notes that contain an internal link to the active note. "Unlinked mentions" are "any unlinked occurrence of the name of the active note".
- Options: "Collapse results" (expand each note to show its mentions, or not), "Show more context" (the whole paragraph, or a truncated line), "Change sort order", "Show search filter".

## 2. Obsidian: aliases

Source: Obsidian Help, "Aliases", https://obsidian.md/help/aliases, read 2026-10-17.

- A note's other names are a YAML list under `aliases:` in its properties.
- Picking an alias from the link suggestions writes the link with the alias as its display text.
- Backlinks also find plain-text uses of an alias; linking one makes it "an internal link with the alias as its display text".

So a name's page holds its other spellings, and its mentions include them.

## 3. Logseq: rename onto an existing page merges

Sources: Logseq 0.10.9, `page.cljs`, https://raw.githubusercontent.com/logseq/logseq/0.10.9/src/main/frontend/components/page.cljs, read first-hand 2026-12-23 (Opus 5.6 · subagent); Logseq forum, "Merge pages into one page", https://discuss.logseq.com/t/merge-pages-into-one-page/506, search summary, 2026-10-17.

- Renaming a page to the title of a page that exists asks "Page “[title]” already exists, merge to it?", found from the two titles alone. CONFIRMED in the code. What the rename does to the old title after the question was not read.
- A community plugin (hkgnp/logseq-mergepages-plugin) keeps the old name as an alias on the merged page.

This agrees with Dovetail's merge as recorded for ADR 0229, and with Obsidian's aliases: a merge is a rename onto a name that exists, and the old name can stay as an alias.

## 4. PerfectIt: one word spelled two ways

Sources: PerfectIt documentation, "Understanding PerfectIt's Checks", https://intelligentediting.com/docs/perfect-it/understanding-perfect-its-checks-index, and "Correcting with PerfectIt 5", https://intelligentediting.com/docs/perfect-it/getting-started-with-perfect-it/correcting-with-perfect-it, both read 2026-10-17.

- The checks run in a fixed order that includes Hyphenation Consistency, Similar Words, Preferred Spelling, Spelling Variations, Accents, Capitalization of Phrases and Abbreviations in Two Forms. A search summary of the same documentation: Spelling Variations "looks for any words spelled in more than one way", such as "colour" and "color"; Accents covers forms that differ only by accented characters.
- Correcting: "For some checks, you can select the preferred form." "Pick the location to correct (PerfectIt 5 can display up to 500 locations) and click Fix", and the location's box then reads "Fixed". "Fix All" corrects every location, "with caution since it does not provide the opportunity to check each location carefully." Next moves to the next issue.

PerfectIt's real rule is a consistency check, not a correctness check: it lists the forms it found, the writer picks the preferred one, and each location is fixed one at a time or all at once. Verdict: CONFIRMED first-hand for the correcting steps; the one-line description of Spelling Variations is a search summary of the vendor's own page. Read first-hand since (2026-12-23, VD-4): Spelling Variations compares English's national spellings, Accents a word with and without its accent, and capitals are compared for phrases only; `../reference/patterns/one-name-in-two-forms.md` holds the words and the screen.

## What this means for Arabic

PerfectIt's Accents check is the Latin-script case of a rule the studio already holds for Arabic: two spellings that differ only by what the shipped search fold removes (the alef forms أ إ آ ٱ folded to ا, tatweel, diacritics, bidi controls; ى/ي and ة/ه deliberately kept apart; `searchNormalization.ts`, FR-U170) are the same word written two ways. A match by that fold, or by a spelling the writer lists as an alias, needs no similarity threshold, which is the near-match measure ADR 0186 refused to guess.
</content>
</invoke>
