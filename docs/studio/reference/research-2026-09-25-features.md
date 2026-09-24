# Features that would most improve Katib Studio, ranked

**Provenance:** Opus 5.5 (claude-opus-5-5) · subagent, read-only researcher · 2026-09-24 to 2026-09-25. Three web passes ran as Sonnet subagents ("Sonnet 5" / "claude-sonnet-5" by their own report); their raw findings stay whole on disk beside this file: `pass-1-script-video.md`, `pass-2-newsletter.md`, `pass-3-threads.md`. The long-form and copy-check passes were run by this session directly.

**How the rank is made.** Four things, weighed together: how many of the studio's writers it reaches (every format, or one), how much it hurts to be without it (a piece cannot go out, or a nicety), how cleanly it fits the Charter, and how much of it the studio already holds (a data edit, or a new model). Kind **a** improves a feature the studio has; kind **b** is new and fits the Charter. Kind **c**, features that would break a principle, are listed at the end and are not proposed.

**Read first:** CHARTER, NOW §1 and §2, roadmap, FEATURE-REGISTER and research/INDEX were read before any web search. Where the corpus already holds a finding it is cited, not re-bought.

## The ranked table

| # | Feature | Kind | Formats | Who it helps, and how much | Leading tools that have it (details and sources in §2) | Charter fit | In the record today |
|---|---|---|---|---|---|---|---|
| 1 | Links, bulleted and numbered lists, and block quotes in the page | b | Newsletter, article, landing, web and sales page, video description | Every writer of a written format. High: a newsletter or article without links cannot go out as it is | Substack, beehiiv, Kit, Ghost, Google Docs, Word | Fits (principle 1, established patterns). Needs an ADR: it changes the document model | No row. The model has none (`canvasSchema.ts`); `.docx` import drops them (ADR 0179) |
| 2 | The email HTML export states each block's direction and language | a | Newsletter, article | Every Arabic newsletter writer. High: the file opens left-to-right today | Katib's own print route already does it; none of Substack, beehiiv, Kit or Ghost documents right-to-left support, so the file has to carry it | Fits (principle 7, Arabic and English as equals) | A defect found in this pass: `toEmailHtml` writes `<html lang="en">` and no `dir` (`packages/core/src/export.ts`) |
| 3 | Word and PDF out for the Newsletter, Article and Thread | a | Newsletter, article, thread | Writers who deliver to an editor or client. High, and one data edit | Every word processor; the copy deck is a Word file (corpus) | Fits (ADR 0169, capability follows the document) | Withheld on purpose, "one data edit, no code" (`open-questions/B-left-open-on-purpose.md` B13 item 2) |
| 4 | Packaging in each language: a translated title and description per language | a | Long video, short | Every bilingual video creator, the core audience. High | YouTube Studio, "Translate your own video titles & descriptions" | Fits (principle 7) | No row. Packaging holds one language; captions and translations are already per language |
| 5 | Changes since a named draft, marked in the page | a | All | Anyone sending rounds to a sponsor, a client or an editor. High | Final Draft Revision Mode, WriterDuet revision colours | Fits (a derived fact over Lock draft and compare; a marks toggle, non-modal) | L3 and L5 name the diff; the in-page mark is not named |
| 6 | The Thread's own package: every platform's cap, a version per platform, numbering on the way out, a media slot with alt text, a post preview frame | a | Thread | Social writers and every creator who repurposes. High for them | Typefully, Buffer, Publer | Fits (packs are data, ADR 0002; caps only where cited, ADR 0208; static frames) | road-3, planned, no ADR |
| 7 | The Article's own package: SEO title, meta description, slug, excerpt, social card text, the search-result card, a CMS-ready export, sources out as footnotes or a reference list | a | Article | Bloggers, essayists, content marketers. High for them | Substack SEO options, Ghost post settings, beehiiv, Kit; footnotes in Substack and beehiiv | Fits (C1's result card is already a pack frame) | road-2, planned, no ADR |
| 8 | The Newsletter's own package: web and email versions, SEO and social fields, the inbox row, where the free preview ends, merge tags kept as tokens | a | Newsletter | Newsletter writers. High for them | Ghost, beehiiv, Substack, Kit | Fits, if merge tags are kept and never rendered (the roadmap's "publish-time swap" is out) | C3 names the inbox row; road-1 was absorbed into C3 |
| 9 | Length goals in the format's own unit, with an optional deadline, a per-day figure and a writing history | b | All | Writers with assigned lengths and a publishing schedule. Medium to high | Ulysses Goals, Scrivener targets and Writing History | Fits (a count against the writer's own number, not a score). Needs an ADR: ADR 0026 left these out by scope | Excluded by ADR 0026's "Not included" list; written formats show no target at all (ADR 0169) |
| 10 | Consistency checks: one word spelled two ways in one piece (with the Arabic hamza and alef forms the Find fold already equates), hyphenation variants, abbreviations used before they are defined, brackets and quotes left open | b | All | Everyone, most of all long pieces and mixed-direction text. Medium | PerfectIt | Fits (findings are facts, declared per format, ADR 0191, 0176, 0177) | FR-U192's ledger half is open; this reaches part of it without near-match detection |
| 11 | Split a passage into posts at sentence ends, under the chosen cap | b | Thread | Social writers. Medium | Typefully auto-split | Fits (principle 4: a reversible move over the writer's own words, no generation) | Near road-3; the split at the caret exists (ADR 0166) |
| 12 | Reusable blocks across projects: the intro, the outro, the sponsor read, the sign-off, the footer, the disclosure line | b | All | Creators with a recurring format. Medium | Kit snippets, Ghost snippets, Google Docs custom building blocks | Fits (packs are data; a copy, or a link with a birth record) | M15, planned ("cross-project reuse") |
| 13 | Save a document as my own starting shape | b | All | Writers with a house format. Medium | Scrivener document templates, beehiiv "Save as Template", Substack and Kit templates | Fits if it stays opt-in | Touches W-P9, the owner's seed-shape call |
| 14 | Hear it read aloud with the device's own voices | b | Long video, short, and any piece read aloud | Script writers. Medium | Word Read Aloud, Final Draft Speech Control, WriterDuet ReadAloud | Needs an owner call: a synthetic voice invents no words, but the voices are models | No row; P34-read is a recorded read, not this |
| 15 | The two-column AV script as an export | a | Long video | Explainer, documentary and corporate-video writers. Medium | Celtx Multi-Column AV | Fits (a destination option, ADR 0143 §3) | Deferred on purpose (ADR 0143, B13 item 1) |
| 16 | Find options: whole word; match diacritics, hamza forms and kashida exactly or loosely; across every document in the project | a | All, Arabic most | Arabic writers and editors. Medium | Word's Find (corpus) | Fits | Find folds Arabic always and searches one document (`searchNormalization.ts`, `findReplace.ts`) |
| 17 | A draft stamp on exports | a | All | Anyone sending a draft out for review. Low to medium | Final Draft watermark | Fits | FR-U010, candidate |
| 18 | The word and character count of a selection | a | All | Everyone, most of all copywriters fitting a slot. Low, and cheap | Google Docs word count | Fits | The status bar counts the whole document only |
| 19 | Punctuation as you type, by paragraph language, as an opt-in preference: curly quotes in English, « » in Arabic | b | All | Everyone, Arabic writers most. Low to medium | Word AutoFormat As You Type; the Arabic angle quotes (corpus) | Needs an owner call: the studio chose invoked Arabic operations over automatic ones (ADR 0174) | No row |
| 20 | Pasted text marked as reference, typed text as the writer's own | b | All | Writers who paste research and quotes. Low to medium | iA Writer Authorship | Fits (provenance, never a verdict; local) | No row |
| 21 | A writing typeface per script (Naskh or Sans for Arabic; serif or sans for Latin) | a | All | Arabic writers especially. Low | iA Writer's three faces | Fits | No row; the studio already ships Noto Naskh Arabic and IBM Plex Sans Arabic |

## 1. What the studio has today (read from the code and records, 2026-09-24)

- **The page.** `doc → title, section+`, with `heading`, `paragraph` (with a `dir` attribute) and `hardBreak`; seven marks: bold, italic, underline, strikethrough, emphasis, highlight, colour. No links, lists, images, block quotes, tables or footnotes (`packages/core/src/canvasSchema.ts`). ADR 0179 says of images: "There is no image in this studio's document model to carry them into."
- **Formats as data** (`packages/packs/src/formats.ts`). Long video; short; Newsletter (slots Subject, Dek, Section, P.S.; exports email HTML and plain text); Thread (Hook, Point, Closing post, each capped at X's 280; plain text only); Article (Headline, Dek, Section, Closing ask; plain text and email HTML); the Campaign's formats (Message, the search and Meta ads, naming, lines, landing page, web page, microcopy, sales page), which export Word and PDF.
- **Commands** (`apps/studio/src/app/commands.ts`). Find and replace (one document, literal text, a case option); export to .docx, .md, .pdf, .txt, .srt and autocue; version history, compare, Lock draft; paragraph direction; six Arabic operations (remove diacritics, remove tatweel, restore ordinary letters, Arabic punctuation, Arabic-Indic digits, Western digits); the Focus lens (a paragraph dimmer); Hide panels; text size and width; Teleprompter (with mirror); Preview; Skim; Coverage; Side by side; comments; Takes; Cuts; breath marks; pronunciation; do-not-translate; names and terms; the keyword board; the house rule.
- **Status** per document: draft, revised, final (`packages/core/src/document.ts`).
- **In flight:** shared projects (T1, ADR 0236), with S-17 suggestions still ahead, and the reader's link (road-0b). This report does not re-propose them.
- **Not in the code** (checked 2026-09-24): a count for a selection (`EditorPage.tsx`, `formatTickerReadout` reads the whole document); a length target on a written format (hidden on the Newsletter, Thread and Article, "there is no such fact", ADR 0169); a writing typeface choice; any type-as-you-go substitution (no ProseMirror input rules anywhere); Word or PDF out on the three written formats.
- **A defect found:** `toEmailHtml` in `packages/core/src/export.ts` writes `<html lang="en">`, puts no `dir` on any block, and names no Arabic font in its stack. The print route beside it (`manuscriptPrintHtml`) states `dir` per block, with the reason written in the code. The email export is the Newsletter's ship preset and one of the Article's.

## 2. The items, in rank order

### 1. Links, lists and block quotes in the page (kind b)

**What it is.** A link on selected words (with its address), bulleted and numbered lists, and a quote block, kept in the model, shown on the page, carried by every export and brought in by the `.docx` import.

**Who has it.**
- Substack: "bold, italic, [links]", block quotes, images with captions and alt text, embeds, footnotes, buttons, per Substack's own guide https://on.substack.com/p/how-to-use-the-substack-editor (read 2026-09-24); bulleted and numbered lists, pull quotes, callouts, code blocks, per https://substack.com/features (read 2026-09-24).
- beehiiv: blockquote, side quote, centred quote, bulleted and numbered lists, divider, table of contents, footnotes, button, table and more, https://www.beehiiv.com/support/article/31326914767639-options-on-the-compose-page-of-the-post-flow (read 2026-09-24).
- Kit: text, images with captions and alt text, links, buttons, and block quotes and lists (named on the word-count and snippet pages), https://help.kit.com/en/articles/2943289-the-email-editor-overview-faqs and https://help.kit.com/en/articles/3812712-creating-and-using-content-snippets-in-your-kit-emails (read 2026-09-24).
- Ghost: cards including Divider, Bookmark, Button, Callout, Header, Toggle, Email content, Public preview, https://ghost.org/help/cards/ (read 2026-09-24). A block quote and lists are not named as cards on that page (not found as cards).

**Who it helps, how much.** Every newsletter, article, landing-page and web-copy writer, and every video creator writing a description with links. High: the email HTML export exists but cannot carry a link, so the one thing a newsletter must do, send the reader somewhere, needs retyping in the platform.

**Charter fit.** Principle 1 (the patterns every editor already has). Links fit the existing span layer as a mark with an address; lists and a quote block are block kinds, a larger model change. One ADR, grounded first.

**In the record.** No row names it. road-2 names "pull quotes, image slots" for the Article only.

### 2. The email HTML export states each block's direction and language (kind a)

**What it is.** The same per-block `dir` the print route already writes, plus a `lang` on the root that is the document's own language rather than a fixed "en", and an Arabic face in the font stack.

**Who has it.** The studio's own `manuscriptPrintHtml` (the reason is written in the code: "Direction is stated per block rather than left to `dir="auto"`"). W3C's `lang`/`dir` guidance is already in the corpus (`research/archival-package-manifests-and-multilingual-html.md`). The platforms the file goes into do not help: right-to-left support in the editor was not found for Substack, beehiiv, Kit or Ghost (pass 2, each "not found"; a Ghost forum request for RTL exists, which is not first-party).

**Who it helps, how much.** Every Arabic newsletter or article writer who uses the email export. High and cheap.

**Charter fit.** Principle 7. It is a defect against a shipped rule, so it may be a `fix(studio)` unit rather than a feature.

**In the record.** Not recorded anywhere this pass found.

### 3. Word and PDF out for the Newsletter, Article and Thread (kind a)

**What it is.** Adding `export.docx` and `export.pdf` to those three Formats' `shipPresets`.

**Who has it.** Every word processor; the corpus records that "the hand-off unit is the copy deck (one Word document per project)" (`research/copywriting-deliverables-and-tools.md`). The Campaign's own formats already export both.

**Who it helps, how much.** Ghostwriters, freelance writers, anyone whose editor or client asks for a Word file. High for them, and the cost is one data edit.

**Charter fit.** ADR 0169 (capability follows the document). B13 withheld it only to avoid the hardcoding ADR 0002 forbids, which a per-Format data line is not.

**In the record.** `open-questions/B-left-open-on-purpose.md` B13 item 2: "To close it: add the two ids to those Formats' `shipPresets`. One data edit, no code."

### 4. Packaging in each language (kind a)

**What it is.** In Packaging, a translated title and description per added language, written as its own text (not machine-filled), counted against the same caps, and handed off as a per-language metadata file.

**Who has it.** YouTube Studio: Subtitles > a video > ADD LANGUAGE > "Title and description" > Add; translated titles and descriptions can surface in search for viewers of that language; Content Managers can upload them by CSV, https://support.google.com/youtube/answer/6289575 (read 2026-09-24). Multi-language audio tracks: https://support.google.com/youtube/answer/13338784 (read 2026-09-24). A cap for translated fields is not stated on that page (not found); ADR 0024 already carries the base title and description caps. Chapters per language: not found (https://support.google.com/youtube/answer/9884579 and https://support.google.com/youtube/answer/4792576, read 2026-09-24).

**Who it helps, how much.** Every creator publishing one video to Arabic and English viewers. High, and it is the Charter's own bet (the package the next person needs, in both languages).

**Charter fit.** Principle 7: the Arabic title is a write of its own, the posture M11 already takes for copy.

**In the record.** No row. P34-dub (a dubbing script export) is the nearest.

### 5. Changes since a named draft, marked in the page (kind a)

**What it is.** A marks toggle ("Changes since: Draft sent to sponsor") that shows, in the page, what was added or changed since a draft the writer named or locked: a margin mark on changed lines and a quiet colour on changed words, off by default, one click away. The compare view stays for the full diff.

**Who has it.**
- Final Draft: "set revision colors, lock pages, omit scenes, mark revisions, save alternate content", https://www.finaldraft.com/products/features/ (read 2026-09-24); the asterisk and page colour detail are in its knowledge base, https://kb.finaldraft.com/hc/en-us/articles/27813588722708-How-do-I-use-Revision-Mode (search summary only, the page returned 403).
- WriterDuet: Production, Writer and Custom revisions; changed text in the revision colour, a coloured border on the page, an asterisk in the margin, deleted text optionally in red strikethrough, https://www.writerduet.com/article/109-view-and-track-revisions-edits (read 2026-09-24).
- The need is in the corpus: sponsor review is "one round of reasonable script revisions" by contract (`reference/creator-needs-positioning-2026-08-17.md`), and the revision round is a contractual unit for copywriters (`research/copywriting-discovery-client-side-edges-and-unbuilt.md`).

**Who it helps, how much.** Video creators with sponsors, copywriters with client rounds, anyone handing to an editor. High.

**Charter fit.** A derived fact over the shipped Lock draft and compare (FR-U177); it lives in the marks ladder (ADR 0028) beside the other `view.marks.*` toggles; nothing is scored and nothing is gated.

**In the record.** L3 ("sponsor-version diffs on the shipped compare engine") and L5 ("a delta saying what changed since the editor's zip") name the diff; neither names the in-page mark, which is the familiar form.

### 6. The Thread's own package (kind a)

**What it is.** The writer picks the destinations (X, Threads, Bluesky, LinkedIn, Mastodon); each post shows its count against each chosen destination's cap; a post that must differ on one platform becomes that platform's version of it (a derived copy with a birth record, the studio's own link model); numbering (1/n and its variants) is added at hand-off, not typed; each post has a media slot with alt text (words, not a picture); a static post frame shows it as the platform lays it out.

**Who has it.**
- Typefully publishes to "X, LinkedIn, Threads, Bluesky, Mastodon, and Substack Notes", https://support.typefully.com/en/articles/8728077-what-and-where-can-i-publish-with-typefully (read 2026-09-24); auto-split lets you "choose what the maximum length of each post should be", https://typefully.com/changelog/better-thread-auto-split-for-drafts-99 (read 2026-09-24); X threads are capped at 50 posts, https://support.typefully.com/en/articles/8717699-twitter-x-posting-limitations (read 2026-09-24); a LinkedIn preview shows the collapsed "See more" state with a mobile toggle, https://typefully.com/changelog/realistic-post-preview-for-linkedin-94 (read 2026-09-24); per-platform media formats, https://support.typefully.com/en/articles/8717768-supported-media-formats (read 2026-09-24). Numbering options and alt text: not found in its help centre this pass.
- Buffer's "Customize for each network" opens a separate text box per network, https://support.buffer.com/article/642-scheduling-posts (read 2026-09-24).
- Publer customises per network and lists per-network limits, https://publer.com/help/en/article/what-is-the-character-limit-for-all-social-networks-1a3utwz/ (read 2026-09-24).
- Caps: X's 280 and its weights are verified first-hand in the corpus from `twitter-text` v3.json, with Arabic weighted 1 (`research/social-caption-published-limits.md`); X's own page gives links 23 and emoji and CJK 2, https://docs.x.com/resources/fundamentals/counting-characters (read 2026-09-24). Threads 500 and LinkedIn 3,000 are UNVERIFIED first-hand in the corpus, and pass 3 could not reach Threads' or LinkedIn's own help pages either. So only X can be a cap today; the others stay hints until a first-party page is read (ADR 0208).

**Who it helps, how much.** Social writers, and every video creator turning a script into posts, which the corpus calls the standard practice (`reference/creator-needs-positioning-2026-08-17.md`, "capture, mine, adapt, batch, measure"). High for them.

**Charter fit.** Packs are data (ADR 0002); a cap is a cited cap or a hint (ADR 0208); visuals are static template frames (ADR 0233's frame seam). Posting and scheduling stay out.

**In the record.** road-3, planned, no ADR.

### 7. The Article's own package (kind a)

**What it is.** Beside the Headline and Dek slots: an SEO title, a meta description, a URL slug, an excerpt, social card title and description, the search-result card to read them in (C1's pack frame), a CMS-ready export (Markdown with front matter, and HTML with `dir` per block), and the writer's source links carried out as footnotes or a reference list.

**Who has it.**
- Substack's SEO options: SEO Title ("under 60 characters" as advice), SEO Description, the slug; they "do not impact how your post appears when sent to subscribers via email", https://on.substack.com/p/substack-seo-guide (read 2026-09-24).
- Ghost's post settings: Post URL, Tags, Custom excerpt, Meta data, Canonical URL, X card, Facebook card, https://ghost.org/help/post-settings/ (read 2026-09-24).
- beehiiv: URL slug, SEO title and meta description, content tags, https://www.beehiiv.com/support/article/31326914767639-options-on-the-compose-page-of-the-post-flow (read 2026-09-24).
- Kit: slug and a meta description once published to web, https://help.kit.com/en/articles/4303247-how-to-get-a-web-link-to-your-broadcasts (read 2026-09-24).
- Footnotes: Substack (named on its editor guide, above) and beehiiv (above). The Yoast snippet preview beside its fields is in the corpus (`research/packaging-metadata-editor-preview.md`).

**Who it helps, how much.** Bloggers, essayists, content marketers, and any creator turning a video into an article. High for them.

**Charter fit.** The studio's own passage links already record which source informed which words (ADR 0020); a reference list out of them is a derivation, the bet the Charter names. No readability score (kind c).

**In the record.** road-2, planned, no ADR.

### 8. The Newsletter's own package (kind a)

**What it is.** A block or passage marked "email only" or "web only"; SEO and social fields (as item 7); the inbox row (From, Subject, Preheader) as a static frame; a line marking where the free preview ends, since where a paywall falls is a writing decision; and merge tags such as `{{first_name}}` recognised as tokens, kept out of the count, never translated, never rendered.

**Who has it.**
- Ghost: an Email content card that shows only in the email; a Bookmark card set to newsletter, website or both; a Public preview card, https://ghost.org/help/cards/ (read 2026-09-24); preview "on Web, Mobile, Email, and Social", https://ghost.org/help/delivering-emails/ (read 2026-09-24).
- beehiiv: "Email and web", "Email only" or "Web only" for the whole post, https://www.beehiiv.com/support/article/13064033042199-can-i-send-a-post-as-only-an-email-and-not-to-my-website (read 2026-09-24); a Paywall Break from the slash menu, https://www.beehiiv.com/support/article/9363839870743-how-to-add-and-use-paywalls-for-paid-subscriptions (read 2026-09-24); merge tags typed with `{{`, https://www.beehiiv.com/support/article/7606088263191-reserved-beehiiv-fields-and-merge-tag-examples (read 2026-09-24).
- Kit: preview text "up to 150 characters", https://help.kit.com/en/articles/4340430-how-to-add-preview-text-to-your-emails (read 2026-09-24); Liquid tags shown as "[FIRST NAME GOES HERE]" until sent, https://help.kit.com/en/articles/2502633-basic-email-personalization-with-liquid-faqs (read 2026-09-24).
- Substack: a paywall divider from the toolbar's More menu, https://support.substack.com/hc/en-us/articles/4407989020308 (search summary only, 403).

**Who it helps, how much.** Newsletter writers. High for them.

**Charter fit.** Fits while the studio keeps tokens and never swaps them; "the publish-time swap of dynamic text" is out (roadmap, "How this stays honest"). Sending, testing and rendering in real clients stay out.

**In the record.** C3 ("the inbox row and the timeline shelf" remain); road-1 was absorbed into C3.

### 9. Length goals, a deadline and a writing history (kind b)

**What it is.** A target in the format's own unit (words for an article, characters for a post, reading minutes for a newsletter, speaking minutes for a script), with "about", "at least" or "at most"; an optional deadline that works out a per-day figure on the days the writer says they write; and a plain history of words written per day. Nothing turns red, nothing blocks.

**Who has it.**
- Ulysses Goals: on sheets, groups or projects; About, At least, At most, Every day; units from characters to "Estimated reading time (slow, average, fast, or aloud)"; with a deadline it will "calculate how much you need to write each day"; a ten-day history, https://help.ulysses.app/goals (read 2026-09-25).
- Scrivener 3: project, session and per-document targets, https://www.literatureandlatte.com/blog/track-statistics-and-targets-in-your-scrivener-projects (read 2026-09-25); a deadline with writing days and recalculation, https://www.literatureandlatte.com/blog/let-me-count-the-ways (read 2026-09-25); Writing History by month and day, exported as CSV, https://www.literatureandlatte.com/blog/use-scriveners-writing-history-to-track-your-progress (read 2026-09-25).

**Who it helps, how much.** Creators on a weekly schedule, writers with an assigned length, copywriters with a brief word count. Medium to high.

**Charter fit.** A count against the writer's own number is a real measure, not a fake one (principle 5 forbids invented scores, not counts). It must respect ADR 0026's line "Do not make a target block, warn, or colour anything".

**In the record.** ADR 0026 "Not included": "Session targets, deadlines, per-day figures and project-level targets." That is a scope line, not a Charter one, so it takes a new ADR, and the "follow the written plan" rule applies: this is a proposal for the owner, not a build.

### 10. Consistency checks (kind b)

**What it is.** Findings that state a fact about the piece's own consistency: one word spelled two ways (English lists such as email and e-mail; Arabic forms that differ only in hamza carrier or alef, which the Find fold already treats as equal, so no fuzzy matching is needed); a word with and without a hyphen; an abbreviation used before it is defined; a bracket or quote mark left open, which in mixed-direction text also draws wrongly.

**Who has it.** PerfectIt names 34 checks, among them Hyphenation Consistency, Spelling Variations, Abbreviations Used Before Definition, Abbreviations Without Definitions, Capitalization of Headings, Brackets and Quotes Left Open, Comments Left in the Text, https://intelligentediting.com/docs/perfect-it/understanding-perfect-its-checks-index (read 2026-09-25); its hyphenation check flags "part time" beside "part-time", https://intelligentediting.com/docs/perfect-it/understanding-perfect-its-checks/hyphenation-consistency (search summary only). The page names no score.

**Who it helps, how much.** Everyone; most of all long articles, scripts with many names, and bilingual pieces. Medium.

**Charter fit.** Facts, declared per format (ADR 0191), offering their fix (ADR 0176) and staying judged (ADR 0177). Only diacritics must be left out of the Arabic variant rule, since a partly voweled word beside a bare one is normal writing.

**In the record.** FR-U192's "spelling-consistency ledger" is open because "flagging a second spelling of a listed name needs near-match detection"; the fold covers the exact-equivalence part of it without that.

### 11. Split a passage into posts (kind b)

**What it is.** A command that breaks a selected passage into posts at sentence ends so each fits the chosen cap, as one undoable step; the writer's words do not change.

**Who has it.** Typefully "auto-split" (above) and its earlier "smart splitting behavior", https://typefully.com/changelog/automatic-thread-making-46 (read 2026-09-24); how it picks break points is not stated (not found). Buffer does not auto-split (corpus, `research/newsletter-and-thread-tools.md`).

**Who it helps, how much.** Social writers turning a paragraph or a script section into a thread. Medium.

**Charter fit.** Principle 4: a reversible move, no preview ceremony, since meaning does not change. The split at the caret exists (ADR 0166).

**In the record.** Not named; belongs with road-3.

### 12. Reusable blocks across projects (kind b)

**What it is.** A writer's own saved blocks, such as a channel intro and outro, a sponsor read, a sign-off, a newsletter footer or a disclosure line, inserted into any document.

**Who has it.**
- Kit: block and inline snippets; "When you update your snippet's contents, your changes will be automatically reflected in all emails containing the snippet", https://help.kit.com/en/articles/3812712-creating-and-using-content-snippets-in-your-kit-emails (read 2026-09-24).
- Ghost: "Snippets allow any staff user to reuse content and cards across posts and pages", https://ghost.org/help/snippets/ (read 2026-09-24).
- Google Docs: "Save as custom building block", inserted with @, work and school accounts only, https://support.google.com/docs/answer/13584759 (read 2026-09-25).
- The trade side (Writer.com snippets, boilerplate written once) is in the corpus (`research/copywriting-studio-features.md`, Reuse).

**Who it helps, how much.** Creators with a recurring format and copywriters with a client's standing lines. Medium.

**Charter fit.** Fits. Whether an insert is a copy or stays linked is a decision the studio has already weighed (FR-U094 cut live transclusion; the Message's Boilerplate slot and birth records are the studio's own answers).

**In the record.** M15, planned: "Cross-project reuse (decided at C5)".

### 13. Save a document as my own starting shape (kind b)

**What it is.** "Save as template" on any document: its sections, roles and slot text become a starting shape the writer picks when adding a document.

**Who has it.** Scrivener document templates ("Project > New from Template"), https://www.literatureandlatte.com/blog/how-to-create-and-use-custom-document-templates-in-scrivener (read 2026-09-25); beehiiv "Save as Template", https://www.beehiiv.com/support/article/30974963947031-creating-and-using-newsletter-templates (search summary only); Substack post templates, https://support.substack.com/hc/en-us/articles/47577494714004 (search summary only); Kit saved templates (search summary only, pass 2).

**Who it helps, how much.** Writers with a house format, such as a weekly show or a recurring newsletter. Medium.

**Charter fit.** Fits if opt-in; the corpus found "start blank, templates opt-in" is the cross-tool standard (`research/seeded-section-templates-and-roles.md`).

**In the record.** W-P9, the owner's call on blank versus guided seeding, sits next to it.

### 14. Hear it read aloud (kind b)

**What it is.** Play a document or a selection aloud in the device's own voice, at the writer's pace, following the caret. A script is written to be heard.

**Who has it.** Word's Read Aloud (Review tab; speed and voice; the document's proofing language; the page does not list Arabic), https://support.microsoft.com/en-us/office/listen-to-your-word-documents-5a2de7f3-1ef4-4795-b24e-64fc2731b001 (read 2026-09-25); Final Draft "Speech Control" with a voice per character from the operating system, https://kb.finaldraft.com/hc/en-us/articles/27778802776596-How-do-I-use-Speech-Control (search summary only, 403); WriterDuet ReadAloud, https://www.writerduet.com/article/119-readaloud (read 2026-09-24). In the browser, `SpeechSynthesisVoice.localService` says whether a voice runs on the device, Baseline since September 2018, https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService (read 2026-09-25). Whether each OS ships an Arabic voice was not checked this pass.

**Who it helps, how much.** Script writers checking how a line sounds. Medium.

**Charter fit.** It invents no words and judges nothing, but modern voices are machine-learned models, so it needs the owner's word under "no AI now". Local voices only would keep the work on the machine.

**In the record.** No row. P34-read is a recorded human read, a different thing.

### 15. The two-column AV script as an export (kind a)

**What it is.** The script out as picture beside sound, one row per synchronised moment, built from the shot rows, on-screen text and quote cards already anchored to passages.

**Who has it.** Celtx "Multi-Column AV", a project type at creation that "Keeps rows aligned as you edit", https://blog.celtx.com/essential-av-script-template-for-better-video-scripts/ (read 2026-09-24); Celtx points YouTube writers to it, https://blog.celtx.com/how-to-write-youtube-video-script/ (read 2026-09-24). The row unit is in the corpus (`research/shot-lists-av-scripts-and-paper-edits.md`).

**Who it helps, how much.** Explainer, documentary and corporate-video writers, and editors used to the AV form. Medium.

**Charter fit.** ADR 0143 §3: "a destination OPTION, not a replacement".

**In the record.** Deferred on purpose (ADR 0143; B13 item 1).

### 16. Find options (kind a)

**What it is.** Whole word; match diacritics, hamza forms and kashida exactly, or ignore them (today's behaviour); and search every document in the project.

**Who has it.** Word's Find can search with or without kashidas, hamza carriers and diacritics (corpus, `research/arabic-writing-software.md`, checked 2026-09-03).

**Who it helps, how much.** Arabic writers and editors looking for one exact form (a voweled Quranic quote, a name spelled with hamza). Medium.

**Charter fit.** Fits; the fold stays the default.

**In the record.** `searchNormalization.ts` folds Arabic always ("Arabic folding is unaffected" by the only option); `findReplace.ts` searches one document. ADR 0225's rename-a-term covers one project-wide case.

### 17. A draft stamp on exports (kind a)

**What it is.** An optional "Draft" or custom line on every page of a PDF or Word export.

**Who has it.** Final Draft, Document > Watermark, https://kb.finaldraft.com/hc/en-us/articles/27748050589716-How-do-I-watermark-my-script (search summary only, 403).

**Who it helps, how much.** Anyone sending a draft out. Low to medium.

**Charter fit.** Fits.

**In the record.** FR-U010, "Rough-draft stamp and export warning", candidate.

### 18. The count of a selection (kind a)

**What it is.** When words are selected, the status bar shows their word and character count.

**Who has it.** Google Docs: "Unless you select a section of the document, word count applies to everything", and a live counter, https://support.google.com/docs/answer/39003 (read 2026-09-25).

**Who it helps, how much.** Everyone; copywriters fitting a slot most. Low, and cheap.

**Charter fit.** Fits.

**In the record.** None; the readout counts the whole document.

### 19. Punctuation as you type, opt-in (kind b)

**What it is.** A Preferences switch that turns straight quotes into curly ones in an English paragraph and into « » in an Arabic one, with one Undo taking a substitution back.

**Who has it.** Word's "AutoFormat As You Type" replaces straight quotes with smart quotes, https://support.microsoft.com/en-us/office/smart-quotes-in-word-and-powerpoint-702fc92e-b723-4e3d-b2cc-71dedaf2f343 (read 2026-09-25). The corpus records that Arabic uses « », which are `Bidi_Mirrored` where curly quotes are not (`research/arabic-script-standards-and-typography.md`, W3C gap #224).

**Who it helps, how much.** Everyone, and Arabic writers most, whose keyboards type straight quotes. Low to medium.

**Charter fit.** Needs the owner's call: ADR 0174 made the Arabic tools operations a writer runs, not automatic ones.

**In the record.** None.

### 20. Pasted text marked as reference (kind b)

**What it is.** Typed text is the writer's own; text pasted in can be marked as reference and drawn dimmer until the writer rewrites it. Stored with the document, removed on export.

**Who has it.** iA Writer Authorship: "Paste as" Human, AI or Reference; "Mark Selection"; metadata stripped on export; "Everything happens locally on your device", https://ia.net/writer/support/editor/authorship (read 2026-09-25).

**Who it helps, how much.** Writers who paste research and quotes into a draft. Low to medium; it also shows plainly what "nothing is invented" means.

**Charter fit.** Provenance, never a verdict; local.

**In the record.** None; the passage link to a Material (ADR 0020) is the nearest.

### 21. A writing typeface per script (kind a)

**What it is.** A choice of face for the page, per script: Naskh or Sans for Arabic, serif or sans for Latin.

**Who has it.** iA Writer: "Select the font between iA Mono, Duo or Quattro", https://ia.net/writer/support/basics/settings (read 2026-09-25). Ulysses' editor theme page does not mention a typeface choice (not found, https://help.ulysses.app/styles/editor-themes, read 2026-09-25).

**Who it helps, how much.** Arabic writers most, who read Naskh and Sans very differently at length. Low.

**Charter fit.** Fits. The studio already ships Noto Naskh Arabic and IBM Plex Sans Arabic (`apps/studio/public/fonts`).

**In the record.** None; AR5 is the prompter's face per language, a neighbour.

## 3. By format: what the leading tools do that Katib does not

- **Long video.** Translated packaging (4); revision marks (5); the AV export (15); read-aloud (14); a draft stamp (17). Descript's writing side (Write mode, "/" scene breaks, comments, a teleprompter with mirror and focus gradient, https://help.descript.com/hc/en-us/articles/10164874717709-Write-mode and https://help.descript.com/hc/en-us/articles/35482375421581-Record-with-Descript-s-built-in-teleprompter, read 2026-09-24) is already matched by the studio's page, sections, comments and teleprompter. Final Draft's alternate dialogue is matched by Takes. Notion creator templates (https://www.notion.com/templates/youtube-pre-production-planner, read 2026-09-24) join script, research and structure, which the studio already does; their field names could not be read (not found).
- **Short.** No new tool evidence this pass. road-4 (a Short as its own project type) is the gap NOW §2 names.
- **Newsletter.** Links and lists (1); direction in the email file (2); Word and PDF (3); its own package (8). Previews and "send a test email" exist in all four platforms (pass 2), but sending is out.
- **Thread.** Its own package (6); split into posts (11). Typefully's "Scratchpad" for "hooks you cut, links to sources", https://support.typefully.com/en/articles/8717753-tags-metadata (read 2026-09-24), is matched by Cuts and Materials. Shared drafts with comments (https://support.typefully.com/en/articles/8717356-share-your-drafts-get-comments, read 2026-09-24) are the ground of T1 and road-0b.
- **Article.** Links, lists, quotes (1); Word and PDF (3); its own package (7).
- **Ad and web copy.** This pass found nothing new beyond the corpus (`research/copywriting-studio-features.md`, `research/copywriting-discovery-tools-of-the-trade.md`); the remaining work is the `deviated` rows C2 to C7 and the planned M9 and M13. Links (1) matter for landing and web pages; the selection count (18) matters for slots.
- **Arabic and both languages.** Direction in the email file (2); translated packaging (4); Arabic variants in the consistency checks (10); Find options (16); « » as you type (19); the Naskh or Sans face (21). A positioning fact from this pass: right-to-left editor support was not found for Substack, beehiiv, Kit, Ghost or Craft; Final Draft's knowledge base says RTL is not supported (https://kb.finaldraft.com/hc/en-us/articles/15575257867540, search summary only); iA Writer's is "not yet officially supported" (search summary only); WriterDuet ships a "Right-to-Left Screenplay Template", https://www.writerduet.com/article/418-right-to-left-screenplay-template (read 2026-09-24). Google Docs voice typing lists Arabic with 14 regional variants but "Voice commands are available only in English", https://support.google.com/docs/answer/4492226 (read 2026-09-25); the operating system's own dictation already types into the studio's page, so in-app dictation is not ranked.
- **The studio as a whole.** Goals (9); consistency checks (10); reusable blocks (12); own templates (13); selection count (18); authorship marks (20). Already planned and not re-ranked: the idea inbox (L7, FR-U011; `research/ideation-and-thinking-tools.md` found every such product "ships a save-it-for-later bin"), series across projects (L2), suggestions (T1 S-17).

## 4. Features that would break a Charter principle (kind c; not proposed)

| Feature | Where seen | Principle it breaks |
|---|---|---|
| AI drafting and rewriting | Descript "Write with AI" actions, https://help.descript.com/hc/en-us/articles/21908835309325-Write-actions (search summary only) | Principle 6 and the near-term "no AI generation" rule |
| Automatic dubbing | YouTube's automatic dubbing (named on https://support.google.com/youtube/answer/13338784, read 2026-09-24) | The same |
| Automatic diacritization by a model | corpus, `research/arabic-writing-software.md` (Mishkal); AR7 blocked | The same, until a bundled model is accepted |
| Reading-level grades, pass/fail tests, spam and headline scores | WriterDuet Document Statistics (Flesch-Kincaid-style complexity, Bechdel pass/fail), https://www.writerduet.com/article/214-document-statistics (read 2026-09-24); Hemingway grade, Yoast, CoSchedule (corpus) | Principle 5, ADR 0004 |
| Guessing a character's gender or age to pick a voice | WriterDuet ReadAloud, https://www.writerduet.com/article/119-readaloud (read 2026-09-24) | Principle 5 and "nothing is invented": it states guesses as facts |
| Scheduling, auto-posting, engagement automation, A/B tests | Typefully publishing; Hypefury Autoplug, https://hypefury.crisp.help/en/article/twitter-autoplug-1625d7c/, and Thread Finisher (read 2026-09-24); Kit subject-line A/B tests | The roadmap's out list (ADR 0202 part 2 §3); each type ends at its hand-off |
| A feed of one's best-performing posts or other people's | Hypefury "Inspirations", https://hypefury.crisp.help/en/article/inspirations-prompts-e6t4wt/ (read 2026-09-24) | Scope: how the audience received it is Deewan's (ADR 0009); competitor scraping is out |
| Previewing as a named subscriber, rendering merge tags, rendering in real email clients | Kit "Preview as subscriber"; beehiiv client previews (pass 2) | The roadmap's out list ("the publish-time swap of dynamic text", "rendering a sent email across real clients") |
| Autosave in a writer's own project | Substack drafts, Google Docs | ADR 0011 and ADR 0236 (only a shared project saves as it changes) |
| A grammar check that sends the text to a server | Ulysses, "it will be sent to our servers", https://help.ulysses.app/en_US/the-dashboard/grammar-and-style-check (read 2026-09-25) | NOW §1, "The work stays on the writer's own machine" (for an unshared project) |
| Text-based video editing, breakdown to schedule, production scheduling | Descript scenes and timeline (read 2026-09-24); Celtx Breakdown to Schedule (search summary only) | Each type ends at its hand-off; the studio does not touch filming or editing |
| Trademarked structure templates | Final Draft's New From Template > Structure, which includes Save the Cat (corpus, `research/seeded-section-templates-and-roles.md`) | Principle 5 (no trademarked frameworks) |
| A kanban or calendar pipeline across pieces | Notion creator templates (pass 1) | The anti-goals "card maze" and "forced stages"; the corpus already flagged it as the owner's call |

## 5. Evidence gathered by this session directly (the long-form and copy-check passes)

These were meant as two more subagent passes; the concurrent-agent limit refused them, so this session ran them.

- **Ulysses, Goals.** Goals attach to "single sheets, groups or projects"; About, At least, At most, Every day; units from characters to estimated reading time "slow, average, fast, or aloud"; with a deadline it will "automatically calculate how much you need to write each day", taking the days of the week you write; a session history of the past ten days. https://help.ulysses.app/goals (read 2026-09-25)
- **Ulysses, Grammar and Style Check.** Powered by LanguageTool; "it will be sent to our servers"; Arabic is listed; it marks issues to accept or ignore, no score. https://help.ulysses.app/en_US/the-dashboard/grammar-and-style-check (read 2026-09-25)
- **Ulysses, editor themes.** Colours, syntax highlighting and markup; no typeface choice named. https://help.ulysses.app/styles/editor-themes (read 2026-09-25)
- **Ulysses, right-to-left.** Not found.
- **Scrivener 3, targets.** Project, session and per-document targets; Text Statistics and word frequency. https://www.literatureandlatte.com/blog/track-statistics-and-targets-in-your-scrivener-projects (read 2026-09-25)
- **Scrivener 3, deadline.** "Plug the submission date into Scrivener"; writing days; recalculation after a missed day. https://www.literatureandlatte.com/blog/let-me-count-the-ways (read 2026-09-25)
- **Scrivener 3, Writing History.** Words by month and day, draft and other folders, counting "both what you write and what you delete"; CSV export. https://www.literatureandlatte.com/blog/use-scriveners-writing-history-to-track-your-progress (read 2026-09-25)
- **Scrivener 3, document templates.** A Templates folder set in Project Settings; "Project > New from Template". https://www.literatureandlatte.com/blog/how-to-create-and-use-custom-document-templates-in-scrivener (read 2026-09-25)
- **iA Writer, Authorship.** Typing attributes to you; "Paste as" Human, AI or Reference; "Mark Selection"; stored as metadata, stripped on export; local only. https://ia.net/writer/support/editor/authorship (read 2026-09-25)
- **iA Writer, typefaces.** "Select the font between iA Mono, Duo or Quattro." https://ia.net/writer/support/basics/settings (read 2026-09-25)
- **iA Writer, right-to-left.** A search summary says Arabic and Hebrew "are not yet officially supported"; the fetched localisation page (https://ia.net/writer/support/basics/localisation, read 2026-09-25) does not mention right-to-left. Search summary only.
- **Google Docs, word count.** Counts a selection; "Display word count while typing". https://support.google.com/docs/answer/39003 (read 2026-09-25)
- **Google Docs, custom building blocks.** "Save as custom building block"; insert with @; work and school accounts only. https://support.google.com/docs/answer/13584759 (read 2026-09-25)
- **Google Docs, email draft block.** Insert > Building blocks > Email draft, or @email; "Preview in Gmail". https://support.google.com/docs/answer/11930385 (search summary, 2026-09-25)
- **Google Docs, document tabs.** Up to three levels and 100 tabs. https://support.google.com/docs/answer/15499791 (search summary, 2026-09-25)
- **Google Docs, voice typing.** Arabic with 14 regional variants; voice commands English only. https://support.google.com/docs/answer/4492226 (read 2026-09-25)
- **Word, Read Aloud.** Review tab; speed and voice; the document's proofing language; Arabic not listed on the page. https://support.microsoft.com/en-us/office/listen-to-your-word-documents-5a2de7f3-1ef4-4795-b24e-64fc2731b001 (read 2026-09-25)
- **Word, smart quotes.** AutoFormat As You Type; turned off under File > Options > Proofing > AutoCorrect Options. https://support.microsoft.com/en-us/office/smart-quotes-in-word-and-powerpoint-702fc92e-b723-4e3d-b2cc-71dedaf2f343 (read 2026-09-25)
- **Browser speech.** `SpeechSynthesisVoice.localService`, Baseline since September 2018. https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService (read 2026-09-25)
- **Craft (craft.do), right-to-left.** Not found.
- **PerfectIt.** 34 named checks (the relevant ones in item 10), no score named. https://intelligentediting.com/docs/perfect-it/understanding-perfect-its-checks-index (read 2026-09-25)
- Not re-read, already in the corpus: Hemingway, ProWritingAid, Yoast, CoSchedule (`research/fix-from-a-findings-list.md`, `research/copywriting-discovery-tools-of-the-trade.md`); Arabic input, Word's Arabic proofing and Find, kashida, AyaSpell (`research/arabic-writing-software.md`); the Arabic quotation marks (`research/arabic-script-standards-and-typography.md`); Ditto and Frontitude (`research/copywriting-deliverables-and-tools.md`).

## 6. Limits of this pass

- The session's web-search budget (200 searches, shared with the three subagents) ran out part way through; later lookups used direct fetches of known first-party addresses only.
- Final Draft's knowledge base, Celtx's help centre and Substack's help centre returned 403 to direct fetches; claims from them are marked "search summary only".
- The subagents were told the date was 2026-09-24 and the session crossed midnight while they ran; their "read 2026-09-24" lines are fetches from late 2026-09-24 to just after midnight. This session's own fetches are dated 2026-09-25.
- First-party caps for Threads and LinkedIn, LinkedIn's "see more" point and its document-post limits were not reached (pass 3), so item 6 can cap X only.
- Kit's full block list, Ghost's in-editor word count and every platform's right-to-left support were searched and not found; "not found" means that, not "absent".
- The Short, ad and web copy had no new tool pass; their lines rest on the corpus.
- Nothing here is a decision. Items 1, 9, 13, 14 and 19 need an ADR or an owner call before any build; item 2 is a defect against a shipped rule.
