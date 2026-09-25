# How to improve the studio: the ranked plan from eight research passes

_2026-09-25: the owner rejected §4's ranking and step 4 of the order: "you totally treated it like a text editor ... this is a studio the moment we only focus on text editing it lost its meaning immediately". They are replaced by ADR 0239 (proposed), from the discovery pass on what a studio for each type's work does, `research-2026-09-25-studio-lens.md`. §1 to §3 stand; the text editing in §4 is table stakes, fixed as defects._

_Written 2026-09-25 by the main session, on the owner's order: "research how to improve the current studio either to improve the features or add new or audit the ineffeciencies", then "launch agents to see which features other platforms have (not only text editors) that we don't and that are suitable for the studio". Evidence, not a decision: each item enters the roadmap only through an ADR (ADR 0221, research lands as evidence). The eight reports are kept beside this file, each named below; every claim about another product carries its source address there._

## The sources

- `research-2026-09-25-surface-audit.md`: 128 writer-facing screens checked against published patterns (ADR 0237).
- `research-2026-09-25-inefficiency-audit.md`: what writers and builders wait for, measured.
- `research-2026-09-25-features.md`: script, newsletter, thread and long-form writing tools.
- `research-2026-09-25-platforms-V.md`, `-D.md`, `-K.md`, `-C.md`: video and audio tools; design and presentation tools; knowledge, project and developer tools; creator, publishing and translation platforms.

## 1. Defects to fix first (they are wrong today)

| # | What | Why first | Source |
|---|---|---|---|
| 1 | Version history, Trash, Cuts and Takes each keep the whole library in one browser storage key; a long script saved about fifty times fills it, after which versions stop saving without a word and the crash backup fails | Silent loss of a writer's history | inefficiency audit, finding 2 |
| 2 | The video's parts (the Promise strip, five toolbar buttons, the Packaging pointer) show on every project type, with reasons that are false there | Every non-video writer meets it on every page | surface audit, rows 5 to 7 |
| 3 | No Cut, Copy, Paste or Select all in the Edit menu or the right-click menu | A standard every editor has | surface audit, rows 3 and 10 |
| 4 | Tooltips vanish when the pointer moves onto them (WCAG 1.4.13) | Accessibility, on every greyed control | surface audit, row 25 |
| 5 | The teleprompter's controls cannot be brought back with the mouse while it plays; the hand-off page shows other words for a quote card than its file; the readiness report can print internal ids | Visible bugs | surface audit, "bugs found in passing" |
| 6 | The pattern guard does not reach the menus, `app/`, `shared/`, `apps/share`'s emails, or words kept in constants | The rule of ADR 0237 cannot hold where the guard cannot see | surface audit, summary |
| 7 | A test that fails two runs in three, and a gate slowed by set-up | Every commit waits on it (in hand: the audit's quick fixes) | inefficiency audit, findings 3 to 5 |

Fixed on 2026-09-25: the email export's missing direction (an Arabic newsletter opened left-to-right).

## 2. Speed a writer feels

| # | What | Gain | Source |
|---|---|---|---|
| 1 | Every keystroke re-renders the whole studio (one context of 198 fields, no memoised parts) | Typing at 40,000 words drops from 18 ms a key toward the React floor | inefficiency audit, finding 1 (large; the first slice is medium) |
| 2 | The library reads every full document after every Save | Cheaper Save as projects grow | finding 7 |
| 3 | The start-up chunk is at 96 per cent of its budget and carries editor-only code; nothing warms the editor | Faster first screen and first open | finding 6 |
| 4 | Small ones in hand: Cuts read on every key, a Save check that can never pass, a fingerprint built on every key, three word counts | Measured in the audit | findings 8 to 12 |

## 3. The screens, rebuilt on their patterns (ADR 0237's frozen list)

Highest first, from the surface audit's ranked table: the library (a document app's home), the workspace and its status bar, the menu bar, the project bar, the formatting toolbar, the project tree, the Inspector, the right-click menu, the project card's menu, the findings panel, comments, the Hand off page and its readiness report, Share, version history, Packaging, and the research reader. Each begins with its pattern record and ends leaving the frozen list.

## 4. Features that fit the Charter, ranked

Kind (a) improves what exists; (b) is new. Every item keeps the Charter's lines: instruments, not forms; no scores; no generation; pull-only craft.

| # | Feature | Kind | Who it helps | Platforms that have it | Size | Source |
|---|---|---|---|---|---|---|
| 1 | Links, bulleted and numbered lists, and block quotes in the page | b | Newsletter and article writers above all; every format | Substack, beehiiv, Kit, Ghost, Docs, Word | Large (document model; needs an ADR) | features, 1 |
| 2 | A termbase: a project's words with their approved translation per language, flagged where a translation does not use them | a | Every bilingual writer, Arabic most | Crowdin, Lokalise, memoQ, Trados | Medium | platforms-C, 1 |
| 3 | Word, PDF and email exports for the Newsletter, Article and Thread | a | Everyone who hands those off | Every word processor | Small (a data edit) | features, 3 |
| 4 | Each format's own package: the Thread's (caps, versions per platform, numbering, media with alt text), the Article's (SEO title, description, slug, excerpt, social card, search preview), the Newsletter's (web and email versions, inbox row, free-preview line, merge tags kept as tokens) | a | Thread, article and newsletter writers | Typefully, Buffer; Ghost, Substack, beehiiv, Kit | Large each (roadmap rows road-2, road-3, C3) | features, 6 to 8 |
| 5 | A translated title and description per language in Packaging | a | Bilingual video creators | YouTube Studio | Small | features, 4 |
| 6 | Changes since a named draft, marked in the page | a | Script writers revising | Final Draft, WriterDuet | Medium | features, 5 |
| 7 | A cards and end-screen plan beside Packaging | b | Long-video creators | YouTube Studio | Medium | platforms-C, 2 |
| 8 | Linked mentions: every document, material and passage that names a term | b | Writers with recurring names and sources | Obsidian, Roam, Logseq, Notion | Medium | platforms-K, 1 |
| 9 | Rehearsal: a real read time per section against the estimated pace; the next section beside the current one in the teleprompter; pause when the reader stops speaking | b | Script writers who record themselves | PowerPoint, Keynote; PromptSmart | Medium (the voice pause needs an owner call) | platforms-D, 1 and 3; platforms-V, 2 |
| 10 | Find: whole word, match diacritics and hamza exactly, search across the project | a | Arabic writers, long projects | Word | Small to medium | features, 16 |
| 11 | Consistency checks: two spellings of one word (with Arabic hamza and alef forms), hyphen variants, abbreviations before their definition, brackets and quotes left open | b | Every long piece | PerfectIt | Medium | features, 10 |
| 12 | Length goals in each format's unit, with an optional deadline and a per-day figure | b | Every writer with a target | Ulysses, Scrivener | Medium (ADR 0026 left it out; needs an ADR) | features, 9 |
| 13 | A breakdown by category (cast, props, locations, wardrobe, sound), rolled up at hand-off | b | Writers of shot videos | StudioBinder, Movie Magic | Medium | platforms-V, 1 |
| 14 | Split a passage into posts at sentence ends under the cap | b | Thread writers | Typefully | Small | features, 11 |
| 15 | Hashtags as their own field, out of the caption and its count | b | Social writers | Later, Buffer | Small | platforms-C, 3 |
| 16 | Reusable blocks across projects (intro, outro, sponsor read, footer) and "save as my starting shape" | b | Every regular publisher | Kit, Ghost, Docs; Scrivener, beehiiv | Medium each | features, 12 and 13 |
| 17 | Selection word count; a draft stamp on exports; a writing typeface per script; pasted text marked as reference; duplicate materials flagged; edit every occurrence at once | a and b | Many | Docs; Final Draft; iA Writer; Zotero; VS Code | Small each | features, platforms-K |

Owner calls before any of these: hearing a piece read aloud with the device's voices (the voices are models); punctuation as you type (ADR 0174 chose operations the writer runs); a podcast project type (L8), which podcast chapters and show notes wait on; a recorded walkthrough for the hand-off (large).

## 5. Left out, because they break a principle

AI drafting, rewriting, dubbing, captions and show notes; grades, readability scores and pass/fail statistics; scheduling and auto-posting; filling merge tags per subscriber; autosave in a writer's own project; checks that send text to a server; brand kits and generated layouts; kanban boards and block outliners; velocity dashboards. Each report names the principle.

## The order proposed

1. Finish T1 (S-12 to S-17, then the walk), as the roadmap has it.
2. The defects of section 1, each a fix unit.
3. The speed work of section 2, first slice of item 1 with it.
4. Then the owner picks from section 4; the proposal is items 1 to 3 first (lists and links, the termbase, the missing exports), because they help every format and every language.
