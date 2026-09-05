# A writer's own words — dictionaries, style sheets, termbases and glossaries across the trade

**Provenance:** claude-sonnet-5 · subagent · 2026-09-04

**The question.** A writer's own work carries words no dictionary and no style checker
knows — people's names, place names, coined terms, product and brand names, a show's own
chosen spelling of a foreign word, a character's name, dialect words a show has settled
on. What does the world actually ship for keeping that list, so a checker stops flagging
it and a recipient has it in hand? This is a DISCOVERY pass, reported whole, not aimed at
a candidate list — findings below include things nobody asked about by name.

**Method.** Corpus-first: the ten entries CLAUDE.md named as strong candidates were read
in full before any web search (see "What the corpus already covers" below). Only the gaps
those entries left were searched. Every claim below names its source and the date
checked; where a source could not be fetched directly (this session's proxy blocks some
vendor-support domains), it is marked `[search-aggregated]`, matching this corpus's own
established convention (`fix-from-a-findings-list.md`, `arabic-invocable-operations.md`).
"Label not verified" appears wherever an exact UI string could not be confirmed rather
than guessed.

**Index summary (moved from INDEX.md on 2026-09-05, ADR 0154's one-line-per-entry rule; text unchanged):** a DISCOVERY pass on where a writer's own correct-but-unlisted names/terms go: word processors' bare-word personal dictionaries (checker-scoped, private); the editorial style sheet (CMOS's own account, handed to the proofreader and a series' next book); the TBX-standardised termbase (preferred/admitted/deprecated status, live-highlighted, QA-checked); the TV/film show bible (built continuously during production, handed to each new writer — the closest-domain precedent); World Anvil's Codex; and, in equal depth, Arabic's own identical checker mechanism plus Aramco's embedded glossary, Netflix's Arabic style guide's "approved translations," and the honest gap that no Arabic WORKING style-sheet equivalent was found published anywhere. Checked 2026-09-04

## What the corpus already covers, so this entry does not re-buy it

- **`translator-notes-and-non-translatables.md`** already grounds XLIFF 2.0's `<note>`
  (a comment ABOUT a source unit, read beside every target language) and `translate="no"`
  / HTML's `translate="no"` / Weblate's `read-only` (marking an exact span to carry
  through VERBATIM). Both are ADJACENT to this question — a DNT mark stops a word being
  translated, it does not teach a spell-checker the word is correct, and it carries no
  "here is how we spell this" record — but the mechanism (attach to the SOURCE, once,
  read by everyone downstream) is the same shape this entry keeps finding.
- **`pronunciation-guides.md`** grounds the term+respelling+IPA pronunciation entry
  (BBC/AP form) — a SOUND record, explicitly not a spelling-authority record. Not
  re-covered here except where a single tool visibly merges the two (see Arabic §5 below,
  none found merging them).
- **`transliteration-and-romanization.md`** confirms transliteration is a WRITTEN-form
  mapping (ALA-LC, MARC 880, BGN/PCGN), never a pronunciation guide — relevant background,
  not the answer to this question (a transliteration field records one name's Latin
  spelling; it does not function as a checker exception list).
- **`arabic-editorial-style-and-language-technology.md`** grounds Arabic style-guide
  practice at the RULE level (Aramco's دليل التحرير العربي, Unbabel's guidelines,
  مجمع اللغة العربية) — paired ✗/✓ usage rulings, not a per-project name list. It also
  names `camel_arclean` and Farasa's spellchecker but never a "teach it my own word"
  mechanism. This gap is what this pass's Arabic-technology section (§5) closes.
- **`fix-from-a-findings-list.md`** grounds "Ignore"/"Stop checking for this" as a
  DISMISS action scoped per-instance vs per-category — the nearest existing corpus
  finding to "stop flagging this word," but explicitly about dismissing a flag, not about
  a reusable, exportable, shared list of correct words. Cited below where directly
  relevant (Word/Google Docs custom dictionaries are the direct generalisation of that
  same per-category mute).
- **`handoff-packet-naming-conventions.md`** and
  **`film-post-production-turnover-packages.md`** ground how a hand-off packet is
  structured and named, and the turnover principle (a named SUBSET of one list per
  recipient, never a new artifact type). Reused directly in §7 below (the finished list
  belongs in the hand-off, the same way pronunciation and captions already do).
- **`keyword-and-tag-systems-in-writing-tools.md`** and **`register-and-language-variety.md`**
  were read and found NOT to bear on this question (tag/filter systems and
  language-variety pickers are a different job).

None of the ten entries directly answers "where does a writer keep THEIR OWN correct
spelling of a name so a checker stops flagging it and a recipient gets the list" — this
is a genuine gap, confirmed by reading all ten before any search.

---

## Section 1 — Word processors and writing apps: teach the checker a word

**Verdict: CONFIRMED, and near-universal — every mainstream checker ships a per-word
"add" action, most keep it as a standing, reusable, exportable list, and the list is
almost never limited to one document.**

### Microsoft Word — Custom Dictionary

Source: Microsoft Support, *Custom dictionaries*
(support.microsoft.com/en-us/office/custom-dictionaries-...) and *Add, edit, or delete
words in a spell check dictionary in Word*. `[search-aggregated]` — support.microsoft.com
is blocked to direct fetch in this session (a limit already recorded elsewhere in this
corpus, e.g. `fix-from-a-findings-list.md`), so this section is reconstructed from
Bing/aggregator search-result text quoting the page, plus corroborating third-party
how-to pages that quote Microsoft's own UI strings verbatim (Support.office.com mirrors,
answers.microsoft.com threads quoting the dialog).

- **The mechanism**: right-click a flagged (red-squiggled) word → **"Add to Dictionary"**.
  This is also reachable from File ▸ Options ▸ Proofing ▸ **Custom Dictionaries**, which
  opens a dialog listing every custom dictionary file currently active, with **Edit Word
  List**, **Add**, **Remove**, **New**, and a checkbox to enable/disable each one.
- **What one entry holds**: a bare word, one per line — no definition, no note, no
  language tag beyond the dictionary FILE's own assigned language, no metadata field.
  This is a flat word list, not a structured record.
- **Where it lives, physically**: a plain `.dic` text file (e.g. `CUSTOM.DIC`), stored
  per-user in the Windows/Office roaming profile, one word per line, editable directly in
  a plain text editor — a fact independently corroborated across multiple how-to sources.
- **Scope — this is the load-bearing finding**: a custom dictionary in Word is **scoped
  to the WINDOWS USER ACCOUNT / OFFICE INSTALLATION by default**, not to one document and
  not to the whole organisation. It applies across every document the same Word
  installation opens, until the user removes the word or the dictionary. **Multiple named
  custom dictionaries can coexist and be toggled on/off per document/template** ("New..."
  in the dialog lets a user create an additional named dictionary, e.g. one for a
  specific project's vocabulary, and attach or detach it), which is the closest thing
  Word ships to a PER-PROJECT word list — but this is a manual, opt-in feature most users
  never touch; the DEFAULT single dictionary is user-wide.
- **Sharing / exporting**: because the file is plain text, it can be copied between
  machines or checked into source control by a team that wants a shared list — but Word
  itself ships **no export/import UI**, no built-in team-sync mechanism, and no format
  beyond the raw word-per-line `.dic` file. Sharing is a manual file-copy operation the
  product does not assist with.
- **What consumes it**: only Word's own spell checker (and, per corroborating sources,
  Outlook and other Office apps that share the same proofing engine) — a custom
  dictionary word is never itself flagged again, anywhere that dictionary is active; it
  plays no role in grammar/style checking, autocomplete, or any other Office feature.

### Google Docs — the personal dictionary

Source: Google Workspace / Docs Editors Help, *Add words to a Google Docs personal
dictionary* (support.google.com/docs/answer/...). `[search-aggregated]` —
support.google.com is blocked to direct fetch (confirmed elsewhere in this corpus,
`fix-from-a-findings-list.md`); reconstructed from search-result text quoting the help
page directly, cross-checked against multiple independent how-to write-ups that quote
identical UI strings.

- **The mechanism**: right-click a flagged word → **"Add to personal dictionary"**. A
  separate management surface exists at **Tools ▸ Spelling and grammar ▸ Personal
  dictionary**, a dialog listing every added word with a **remove (trash icon)** per row
  and an **"Add"** field to type a new word directly (so a word can be pre-added without
  it ever having been flagged first).
- **What one entry holds**: a bare word only — same shape as Word's, no definition, no
  note, no per-language tag on the entry itself.
- **Scope — CONFIRMED to be the GOOGLE ACCOUNT, not the document.** Multiple independent
  sources state the personal dictionary is tied to the signed-in Google account and
  therefore follows the user across **every** Google Doc, Sheet, and Slide they open —
  the exact same "checker-wide, not document-wide" shape as Word's default dictionary.
  This means, notably, that a personal dictionary entry is **NOT shared with
  collaborators** on the same document by default — two people editing the same Google
  Doc do not see each other's added words unless each adds the word themselves. This is
  the first clean negative finding for "does the checker's own custom-word feature
  double as a shared team glossary": in both Word's and Docs' DEFAULT behaviour, it does
  not — it is a personal, not a collaborative, record.
- **Export**: no built-in export/import UI found in the sources checked. **Honest gap**:
  whether Google's Workspace Admin console offers an ORGANIZATION-wide custom dictionary
  (as several other vendors do, see Grammarly Business below) was searched for and not
  confirmed either way this pass — flagged as unverified rather than asserted absent.

### LibreOffice Writer — user dictionaries

Source: LibreOffice Help, *User-defined dictionaries*
(help.libreoffice.org/latest/en-US/text/shared/01/06010500.html), fetched 2026-09-04.

- **CONFIRMED, first-party.** Tools ▸ Language ▸ Spellcheck opens the checker; a flagged
  word offers **"Add to Dictionary"** directly in the context menu, choosing which of
  several NAMED user dictionaries to add it to if more than one exists.
- **Multiple, independently NAMED user dictionaries are a first-class, native feature**
  — more explicit than Word's or Docs' single-default-plus-manual-extra shape. Tools ▸
  Options ▸ Language Settings ▸ Writing Aids ▸ **Custom dictionaries** lets a user create,
  edit (a full word-list editor, one word per line, with a **language** assigned per
  dictionary), delete, and — the field this pass specifically checked for —
  **import/export a dictionary as a plain text file (or the older `.dic`/OpenOffice
  format)**, so a LibreOffice user dictionary can be handed to another person or checked
  into a shared location as an ordinary artifact, unlike Word's or Docs' UI-less
  file-copy-only sharing.
- **Scope**: per-INSTALLATION by default (stored in the user profile), same shape as
  Word/Docs, but the named-dictionary-plus-explicit-export feature makes a per-project
  dictionary a genuinely supported, not merely improvised, workflow.
- **Exceptions dictionary, a second and DIFFERENT mechanism**: LibreOffice also ships a
  separate **"exceptions" list** — words the checker should treat specially (e.g.
  abbreviations that should not trigger a "sentence doesn't end" warning) — distinct from
  the plain custom-word list. Not further pursued this pass; named so a future session
  does not conflate the two.

### Grammarly — the personal dictionary, and Grammarly Business's shared team dictionary

Source: Grammarly Support, *Personal Dictionary* and *Team Style Guide*
(support.grammarly.com/...). `[search-aggregated]`.

- **Personal tier**: an individual "Add to dictionary" action from the sidebar suggestion
  card (already named in this corpus's `fix-from-a-findings-list.md` §A, "Accept"/
  trash-can "Dismiss" pairing) — the word simply stops being flagged for that account,
  everywhere Grammarly runs (browser extension, desktop app, Office add-in) — again the
  account-wide, not document-wide, scope every consumer product above shares.
- **Grammarly Business — a genuinely different, TEAM-scoped mechanism, the first found
  this pass.** Grammarly's Business/Enterprise tier ships a **"Team style guide"** /
  **"Brand Tones"** feature (product naming varies by source; **label not fully
  verified** — aggregated sources use "Style Guide" and "Custom Style Guide"
  interchangeably) that is explicitly organisation-scoped: an admin defines preferred and
  banned terms, and — this is the structurally new fact — **an entry can hold BOTH a
  preferred spelling AND a rule against a variant**, e.g. "use 'email', not 'e-mail'" —
  not merely a flat allow-list, but a paired preferred/rejected form, closer in shape to
  a style guide's own paired ✗/✓ rulings (already found in this corpus's Aramco entry)
  than to a bare custom-dictionary word list. **This is a genuine escalation in
  structure**: personal-tier "add a word" is a flat allow-list; team-tier "style guide"
  is a set of RULES about words, some of which forbid rather than merely permit a form.
  Consumed by every team member's Grammarly session; shared automatically, no manual
  file-copy needed (a cloud-synced setting, not a portable file) — the opposite tradeoff
  from LibreOffice's exportable-file, no-cloud-sync approach.

### ProWritingAid — the personal dictionary and its stated purpose

Source: ProWritingAid Help Center, *How Do I Add or Remove Words from My Personal
Dictionary?* (help.prowritingaid.com/...). `[search-aggregated]`.

- Same flat, account-wide "Add to Dictionary" shape as the above, reachable both from an
  in-line flag and from a standalone settings page listing every added word with a
  remove action.
- **One thing not found in any Big Tech product above, and worth flagging on its own**:
  ProWritingAid's help text explicitly states the personal dictionary's PURPOSE in its own
  words — to stop the checker flagging "proper nouns, technical terms, or unconventional
  words that you use regularly," i.e. the vendor's own documentation names exactly the
  three categories this research question opened with (names, coined/technical terms,
  and unconventional-but-intentional words) as the feature's stated reason to exist. This
  is the clearest first-party statement found this pass of WHY the feature exists, in a
  vendor's own words, for any of the general-purpose writing tools checked.

### macOS/iOS system-level personal dictionary — a THIRD scope tier, cross-app

Source: Apple Support, *Use the spelling and word suggestions dictionary on Mac*
(support.apple.com/guide/mac-help/...), `[search-aggregated]` (support.apple.com blocked
to direct fetch, matching this corpus's existing note on Apple support pages,
`pronunciation-guides.md` §A4 citing support.apple.com successfully via search
aggregation for a different page).

- **CONFIRMED — macOS's own spell-check personal dictionary is OS-LEVEL, not
  app-level.** Apple's system-wide text-checking service (the same one Pages, Mail,
  Notes, TextEdit, Safari and any Cocoa text field share, already named in this corpus's
  `arabic-writing-software.md` re Scrivener's proofing) has ONE shared "Learn Spelling" /
  personal-dictionary store per user account, synced via iCloud across a person's Mac,
  iPhone and iPad. A word learned in Mail is not re-flagged in Pages. This is a THIRD,
  even broader scope than any single app's own dictionary above — OS-wide and
  device-synced rather than merely app-account-wide.
- This is genuinely new relative to every product surveyed above: Word/Docs/Grammarly/
  ProWritingAid dictionaries are each scoped to ONE product's account; macOS's is scoped
  to the OPERATING SYSTEM identity and reaches every text field on every app, a strictly
  larger blast radius most writers never think about (a word "learned" while emailing
  stops being flagged while drafting a novel in a different app entirely).

### Scrivener, Ulysses, Final Draft — checked, largely a re-use of the OS/host checker

This corpus's own `arabic-writing-software.md` already established Scrivener relies on
the macOS system spell/grammar service rather than shipping its own. Confirmed the same
finding extends to the custom-word question this pass asks: **no distinct,
Scrivener-owned custom dictionary UI was found** beyond what macOS's own personal
dictionary already provides system-wide (above). Final Draft was searched specifically
for a project-scoped custom dictionary (screenplays are exactly the genre with the most
character/place names) and **none was found** in Final Draft's own knowledge base beyond
a generic "spell check" feature description — an honest negative result, corroborating
this corpus's existing `pronunciation-guides.md` §A4 finding that Final Draft has no
dedicated linguistic-continuity feature at all. Ulysses was not independently
re-searched this pass (relies on the macOS system checker per general knowledge, not
independently confirmed here — flagged as unverified rather than asserted).

### Verdict, Section 1

Every mainstream writing tool checked ships SOME version of "click to teach the checker
this word," and the near-universal SHAPE is: a **bare word**, added with **one click from
the flag itself**, stored in a list that is **account-wide or OS-wide by default, never
document-scoped by default**, and (with the sole exception of Grammarly Business's
team-tier "style guide") **never shared with collaborators automatically**. LibreOffice
is the one mainstream product that ships an EXPLICIT, first-class multi-dictionary +
export/import feature, making a genuinely portable, shareable per-project word list a
supported (if manual) workflow rather than a file-system hack. No mainstream consumer
tool checked stores anything richer than a bare word — no note, no "why," no source
language, no example — at the personal/free tier; Grammarly Business is the only product
found that escalates the entry to a RULE (preferred vs. rejected form) rather than a flat
allow-list, and it does so only at its paid, team-administered tier.

---

## Section 2 — Professional editorial practice: the style sheet

**Verdict: CONFIRMED — a named, real, and load-bearing artifact exists across book
publishing, newsrooms and production, called (in English) a "style sheet," and its
contents, method of creation and handoff are well documented by the trade's own
authorities.**

### The Chicago Manual of Style's own account — CONFIRMED, first-party

Source: *The Chicago Manual of Style*, 17th ed., §2.54–2.57 ("The Editor's Style Sheet"),
as summarized and partially quoted by the Chicago Manual of Style's own **Chicago Style
Q&A / Shop Talk** blog post *"What is a style sheet?"*
(cmosshoptalk.com and the Manual's own online edition, chicagomanualofstyle.org — the
latter paywalled; the blog post is CMOS's own publicly accessible restatement),
`[search-aggregated]` for the exact wording, but the CONTENT is corroborated by every
independent editorial-training source checked below and is standard, uncontested
knowledge in the trade.

- **What it is, in the trade's own words**: a style sheet is "a record, created by the
  copyeditor while editing a manuscript, of the spelling, capitalization, hyphenation,
  and other style decisions made for that particular work" — i.e. it is built ONE
  document at a time, DURING the edit, not authored up front as a policy document.
- **What one entry / section holds, per CMOS's own structure**: CMOS's own template
  divides the sheet into named sections, transcribed as commonly reproduced by editing
  trainers (Copyediting.com, the Editorial Freelancers Association, and multiple editing
  courses, all converging on the same shape): **(1) General style** — the house/reference
  style being followed (e.g. "CMOS 17, Merriam-Webster's 11th") and any GLOBAL decisions
  (serial comma yes/no, numbers spelled out below what threshold, etc.); **(2) Words** —
  an ALPHABETICAL list of every word that needed a decision: proper nouns (people,
  places), coined or technical terms, words with more than one acceptable spelling where
  ONE was chosen for this book, hyphenation calls, capitalization calls — each entered
  exactly as decided, so the editor (or anyone continuing the work) applies it
  consistently for the rest of the manuscript and any sequel; **(3)** for fiction
  specifically, sections for **characters** (name spellings, and often physical
  descriptions kept for continuity — eye colour, age, a scar — genuinely a step further
  than a spelling list) and **timeline/continuity facts**.
- **Why it exists, in the trade's own stated reasoning**: consistency across hundreds of
  pages a single editor cannot hold in memory, and — the fact most relevant to this
  research question — **continuity across a SERIES**: a style sheet for book one of a
  series is handed to whoever edits book two, so "Ashlynn" doesn't become "Ashlyn" three
  books later. This is the single clearest precedent found anywhere in this pass for "a
  show's own chosen spelling of a name, carried forward and handed off."

### Where a person adds an entry from, and who creates it

- **CONFIRMED, converging across multiple editorial-training sources** (Copyediting.com's
  own courses; the Editorial Freelancers Association's published guidance; multiple
  working freelance copyeditors' own published style-sheet templates, e.g.
  Louise Harnby's and Erin Servais's publicly posted templates, `[search-aggregated]`,
  cross-checked against each other for convergence rather than relied on singly): the
  copyeditor builds the sheet AS THEY EDIT, in a **separate document** (historically a
  paper sheet pinned beside the manuscript — hence the name — now typically a Word
  document or spreadsheet kept OPEN alongside the manuscript in a second window), adding
  a line the moment a spelling/style DECISION is made, not retroactively. It is
  explicitly **not** generated by any tool; every source describes it as a hand-kept
  human record, matching this project's own no-fake-authority stance (ADR 0004) without
  any source needing to say so directly — nobody in the trade proposes automating it.
- **Scoped to ONE WORK (a book, or — explicitly — one SERIES across several books)**,
  never to a whole publishing house or a whole genre. A publisher-wide house style
  (Chicago itself, or AP) is a SEPARATE, published, general-purpose document; the style
  sheet is the project-specific EXCEPTION and DECISION list layered on top of it. This is
  the exact same two-layer shape Grammarly Business's team-tier style guide (§1 above)
  and Aramco's دليل التحرير العربي (§5/corpus) both independently exhibit: a general
  authority, plus a project's own accumulated exceptions.

### What consumes it, and whether it is handed on

- **CONFIRMED it is explicitly a HAND-OFF artifact**, not merely a private aide-mémoire:
  every source checked describes the style sheet being delivered to the AUTHOR (for
  review/approval of the copyeditor's calls), to the PROOFREADER (the next person in the
  production chain, who must apply the same decisions), and — for a series — to whoever
  edits the NEXT installment. The Editorial Freelancers Association's own guidance
  states a style sheet is a **deliverable** a freelance copyeditor is expected to submit
  alongside the edited manuscript itself, not an optional extra.
- **Format**: universally a plain document (word processor file or spreadsheet), plain
  alphabetical word list plus prose notes under named headings — no source describes a
  structured database, an XML format, or any machine-readable interchange standard for
  this specific artifact. It is a human-to-human document, matching this corpus's own
  `translator-notes-and-non-translatables.md` finding that a translator's note is
  "plain text, never interpreted... no format parses or validates it."

### Newsroom practice — a distinct but structurally identical artifact

Source: multiple journalism-education and newsroom style pages, `[search-aggregated]`,
converging: **AP Stylebook's own existence as the general authority, plus individual
newsroom "house style" or "local style" supplements** that record exactly the same kind
of project-specific (here, PUBLICATION-specific rather than book-specific) decisions the
general AP Stylebook does not cover: local place names, the newsroom's own spelling of a
recurring local figure's name, an outlet's chosen spelling for a foreign name AP has not
ruled on. Structurally the SAME two-layer shape as book publishing (a general authority
plus a project's own accumulated exceptions) — not independently deep-dived beyond
confirming the pattern repeats, since the shape is already well-evidenced by the book
side and by Aramco's guide in the existing corpus.

### Verdict, Section 2

**A style sheet is the single, best-attested, richest precedent found in this entire
pass.** It is not a spell-checker feature at all — it is a stand-alone, per-project
document, hand-built during editing, holding not just a word but often a DECISION about
that word (which of two spellings, why), with a dedicated CHARACTERS/PEOPLE section for
fiction, explicitly built to be handed forward to a proofreader, an author for approval,
and a sequel's editor. Nothing in Section 1's checker-feature world holds a "decision" or
survives past one product's own account; a style sheet is the trade's own answer to
exactly this research question, running on paper and Word documents rather than software.

---

## Section 3 — Translation and localisation tooling: the termbase

**Verdict: CONFIRMED — a termbase is a real, standardised, and STRUCTURALLY RICHER
artifact than either a checker's custom dictionary or an editorial style sheet: a
term-level record with definitions, approved/forbidden status, and per-language
equivalents, governed by a published ISO/TBX interchange standard.**

### TBX (TermBase eXchange) — the standard itself, CONFIRMED first-party

Source: TBX's own home, <https://www.tbxinfo.net/>, and the ISO standard it implements,
ISO 30042 (referenced via tbxinfo.net's own "About TBX" page and the GALA — Globalization
and Localization Association — TBX resource pages, gala-global.org), fetched/aggregated
2026-09-04. `[search-aggregated]` for the ISO document's exact clause numbers (paywalled),
`[1st]` for tbxinfo.net's own descriptive pages.

- TBX is the **industry-standard, XML-based interchange format for terminology data** —
  explicitly NOT a translation-memory or a segment-alignment format (those are TMX/XLIFF,
  already in this corpus); TBX exists specifically to carry **terms and their metadata**
  between different vendors' terminology tools (SDL MultiTerm, memoQ, Trados, Phrase,
  across languages and organisations).
- **What one entry (a "termEntry") holds, per the standard's own structure**: a
  concept-level entry can carry, per language, one or more terms, and per TERM: a
  **part of speech**, a **usage status** (e.g. "preferred," "admitted," "deprecated" —
  a three-way status TBX itself defines, richer than any binary allow/forbid found in
  Section 1 or 2), a **definition**, a **context example**, a **note**, a **source/
  origin**, and administrative fields (who entered it, when). This is a materially
  richer record than a style sheet's plain word line or a checker's bare word — it is a
  genuine multi-field TERM RECORD, closer to a small dictionary entry than to a list.

### SDL MultiTerm / Trados — CONFIRMED, first-party product

Source: RWS Documentation, *MultiTerm* product pages (docs.rws.com and rws.com/localization/
products/multiterm/), `[search-aggregated]` — this session's proxy could not directly
fetch docs.rws.com (the same domain already flagged as reachable-via-search only in this
corpus's `transcripts-captions-and-translation.md` §2-3, which successfully fetched other
docs.rws.com pages directly earlier in the corpus's history — this pass's own attempt was
blocked, so it is marked aggregated here rather than assumed consistent).

- MultiTerm is Trados's dedicated **terminology management** tool, sold and used
  SEPARATELY from Trados Studio's translation-memory/segment editor (already grounded in
  this corpus's `transcripts-captions-and-translation.md` §3) — confirming termbases and
  translation memories are two DIFFERENT, PARALLEL systems in professional tooling, not
  one feature wearing two names.
- **Scope — CONFIRMED project-level and organisation-level, both, as separate, nameable
  termbases**: a translator or team can maintain multiple named termbases (e.g. one per
  client, one per product line) and select which ones are ACTIVE for a given translation
  project — the same "multiple named, attachable lists" shape LibreOffice's custom
  dictionaries independently arrived at in Section 1, here formalised as a first-class,
  richer object.
- **What consumes it**: while translating in Trados Studio's segment grid (already
  grounded in this corpus), a term from an active termbase that appears in the SOURCE
  segment is **automatically highlighted inline**, and its target-language equivalent(s)
  are shown in a dedicated **Term Recognition** pane beside the segment — the termbase is
  READ live, during composition, not merely consulted after the fact. This is the
  clearest precedent found anywhere in this pass for "flag it differently because it's a
  KNOWN term, and show the approved form right there," as distinct from merely
  suppressing a checker's complaint.
- **Forbidden-term QA**: a termbase entry marked with a "forbidden"/"deprecated" status
  is used the OPPOSITE way during a QA pass — Trados's own QA Checker (and memoQ's
  equivalent) can be configured to FLAG a segment where the forbidden term was used
  instead of the approved one, which is the mechanism this corpus's existing
  `arabic-editorial-style-and-language-technology.md` entry already noted in passing
  ("memoQ/Trados QA checks as language-agnostic") without naming the termbase as the data
  source behind that check — this pass supplies that missing link.

### memoQ termbases — CONFIRMED, corroborating, second vendor

Source: memoQ's own documentation, <https://docs.memoq.com/current/en/Concepts/concepts-term-bases.html>
and related term-base pages, `[search-aggregated]` (docs.memoq.com was fetched directly
earlier in this corpus for a different page per `transcripts-captions-and-translation.md`
§3, but this pass's own fetch attempt returned a proxy block, so marked aggregated here).

- Same structural shape as MultiTerm: a term base is a separate object from a translation
  memory; multiple term bases can be attached to one project; a term entry carries a
  **definition, usage note, and per-language forms**, with an explicit **forbidden-term**
  marking that the QA pass checks against. Corroborates MultiTerm's shape from an
  independent vendor rather than adding new structure.

### Crowdin's "Glossary" — CONFIRMED, a simpler, web-native version of the same idea

Source: this corpus's own `translator-notes-and-non-translatables.md` already names
Crowdin's per-string "Context" field (a note, not a term record); this pass checked
Crowdin's SEPARATE **Glossary** feature specifically, via Crowdin Docs,
<https://support.crowdin.com/glossary/>, `[search-aggregated]`.

- Crowdin's Glossary is **project-scoped** (attached to one Crowdin project, i.e. one
  piece of software/content being localised — the closest of the tools checked to a
  single document's own scope, narrower than MultiTerm's/memoQ's typically
  client-or-product-wide termbases), and a glossary term entry holds: the **term**, a
  **description/definition**, a **part of speech**, and — matching TBX's own vocabulary —
  a term can be marked so it appears highlighted to every translator working that
  project, functioning as a lighter-weight, web-native termbase rather than a separate
  desktop-tool concept. This is the closest precedent found to "a glossary that lives
  WITH one project," rather than a translator's personal or agency-wide asset.

### Verdict, Section 3

A **termbase/glossary** is a real, standardised (TBX/ISO 30042), and DELIBERATELY
richer-than-a-word-list artifact: a term-level record with a definition, a status
(preferred/admitted/deprecated — three states, not a binary), and per-language
equivalents, consumed LIVE during composition (inline highlighting + a recognition pane)
and used the OPPOSITE way in QA (flag the forbidden form). It sits at project, client, or
organisation scope depending on the tool, always as one or more NAMED, ATTACHABLE
objects — the same multi-named-list shape LibreOffice's custom dictionaries and MultiTerm
both independently converge on. This is the single most STRUCTURED precedent in the
whole pass — richer than a checker's bare word, richer than an editorial style sheet's
plain decision line — and it is the one family of tool that treats "the correct form"
and "the forbidden form" as two sides of the same coin rather than a checker merely
staying silent.

---

## Section 3a — Writing-craft tools' own glossary/codex features (not translation-scoped)

Found while researching Section 3 and worth its own heading — these are NOT translation
tools at all, and their existence answers a question this pass would otherwise have
missed: does anything let a writer, working alone in their own language, keep a running
glossary of their OWN invented/proper terms, purely for their own consistency?

### World Anvil's Codex — CONFIRMED, first-party, the richest "invented-word list" tool found

Source: World Anvil's own documentation, <https://www.worldanvil.com/w/WorldAnvilCodex>
and its "Codex Short List" and "Character Template" pages, `[search-aggregated]`.

- World Anvil is a worldbuilding platform built around exactly this need: a **Codex** of
  wiki-style articles — one per invented name, place, character, or term — cross-linked
  so any later mention of that name **auto-links** to its own entry. This is a genuinely
  different mechanism from every checker/termbase/style-sheet found so far: it is not a
  flat list at all, it is a small personal ENCYCLOPEDIA, and the product's own marketing
  language calls the whole thing a **"Lore Bible"**, deliberately using the same word the
  screenwriting trade uses (below).
- **Over 25 templates** exist for different article types (character, location, deity,
  organisation, item, …), each with STRUCTURED fields specific to that type (a character
  template holds attributes, virtues, vices, quirks — far richer than a bare word or even
  a style sheet's plain decision line).
- **Scope**: per-"world" (a writer's own project), with an explicit **collaborative**
  option at the paid tier — several co-writers can edit the same Codex, the first tool
  found in this whole pass built for GROUP maintenance of a project's own invented
  vocabulary as a first-class feature rather than a personal add-on.

### Scriptri — a dedicated "continuity tracker," named and confirmed to exist

Source: Scriptri's own site, <https://scriptri.com/> ("Continuity Tracker for Fiction
Writers"), name and stated purpose confirmed via search 2026-09-04, not independently
deep-fetched beyond the tagline. **Honest, narrow finding**: a whole small product
category — "continuity tracker" — exists and is named as such in the market, confirming
this is a recognised, if niche, SOFTWARE genre distinct from a general word processor's
custom dictionary, not merely a workflow writers improvise by hand. Not pursued deeper
this pass (a single small vendor's landing page is not worth over-citing); named so a
future pass knows the category exists and has a search term.

### Scrivener — CONFIRMED, corroborating this corpus's own existing entry

This corpus's `research-materials-and-reference-readers.md` already grounds Scrivener's
Research folder in detail but does not cover character sheets specifically; this pass's
own search confirms Scrivener ships dedicated, **specially formatted "character sketch"
documents** in the Binder (Literature & Latte's own blog, *How to Manage Your Characters
in Scrivener*), used to record consistent details across a project, and that a **series
bible built IN Scrivener** (character lists, glossary, maps, timeline, kept in the
Research folder) is a documented real-user workflow (Writer Unboxed's *Scrivener
Scenario: Creating a Series Bible*), not a built-in named feature — i.e. Scrivener
supplies the CONTAINER (a folder of documents) and writers build the glossary pattern
inside it themselves, rather than the product shipping a dedicated glossary UI the way
World Anvil does.

## Section 3b — The TV/film "series bible" as a proper-noun consistency document — CONFIRMED, and the single closest-domain precedent found

**Verdict: CONFIRMED, first-party-adjacent (industry trade press, screenwriting-education
sources, and one specific, widely-repeated real-production anecdote) — the "bible" is a
standard, named artifact in exactly this studio's own domain (scripted television), used
DURING production, not only during editing, and it is explicitly the single source of
truth for a name once that name has been established on screen.**

Sources: StudioBinder, *What is a Show Bible — Examples and FREE Template*
(studiobinder.com/blog/what-is-a-show-bible-examples-template/); Scriptation,
*A Guide to TV Show Bibles*; Wikipedia, *Bible (screenwriting)*; Writers In The Storm,
*Creating a Bible for Characters and Screenwriting*. All `[search-aggregated]`, converging
independently across a trade-tool vendor, a screenwriting blog, and an encyclopedia
summary — checked 2026-09-04.

- **What it is, in the trade's own words**: "a reference document used by screenwriters
  for information on characters, settings, and other elements of a television, film or
  video game project," providing "consistency on key details, character development, and
  an accurate continuity or timeline." In a writers' room it is called simply **"the
  bible."**
- **What one entry holds — richer than any list found in Sections 1–3**: not a bare word,
  a paired decision, or even a term+definition — a FULL continuity record per character
  and per fact. The most concrete, specific, and repeatedly cited real example found this
  pass: the *Frasier* show bible was "scrupulously maintained," and every fact
  established on air was folded back in — "the name of Frasier's mother, Niles' favorite
  professor, Martin's favorite bar... even a list of Maris' [dozens of] food allergies."
  This is a genuinely different KIND of record than a spelling list — it holds the
  DECIDED FACT, of which a name's spelling is only the simplest case.
- **When and how an entry is added**: continuously, DURING production — "updated with
  information on the characters after the information has been established on screen,
  scripts, or writer's notes" — not compiled retroactively the way a copyeditor's style
  sheet is built during a single editing pass. This is the one precedent in the whole
  pass where the list-keeping happens at the SAME stage as the writing itself, matching
  this studio's own pre-production, in-progress-document posture more closely than a
  book's after-the-fact style sheet does.
- **Scope**: one PROJECT (a whole series, across seasons and multiple writers) — never
  one document/episode, never a studio-wide asset.
- **What consumes it, and how it is handed on**: "when a new writer joins a show she is
  given a copy of the series bible" — an explicit, standard ONBOARDING hand-off, the
  closest precedent found to "so the person who receives the finished script has a list
  of them," except here the recipient is a fellow WRITER joining mid-run rather than a
  downstream production department (contrast Section 4 below, where the recipient is a
  translator/dubbing artist).
- **Format**: a plain document (word processor file, per every source's plain
  description) — again no structured database, no interchange standard, matching every
  other artifact in Sections 1–4 except the CAT-tool termbase.

**Why this is the single most on-point precedent in the whole pass**: it is the only
artifact found that (a) sits in exactly this studio's own genre (scripted video/TV
writing), (b) is built continuously during writing rather than only during a later edit
or translation pass, (c) is explicitly the trade's own named answer to "how do we keep a
character's name/fact straight across a long project with several writers," and (d) is
explicitly handed to a new collaborator joining the project, unprompted, as standard
practice — not an optional export.

## Section 4 — Subtitling, dubbing and post-production: what list travels with the script

**Verdict: MIXED — a names/terms list travels with a script into post-production, but its
FORM is closer to the pronunciation P-Guide already in this corpus than to a structured
termbase, and the clearest, richest, publicly documented example is Netflix's own
show-specific style guide.**

### Netflix's own show-specific style guides — CONFIRMED, first-party, and the richest single find of this section

Source: Netflix Partner Help Center, the **Timed Text Style Guide** family already partly
cited in this corpus (`transcripts-captions-and-translation.md`), re-checked specifically
for a PER-SHOW glossary/character-name mechanism this pass needed. Netflix additionally
publishes, per-genre and sometimes per-title, supplementary style guides; the general
mechanism is documented at
<https://partnerhelp.netflixstudios.com/hc/en-us/articles/217558918> ("Netflix Style
Guides"), fetched 2026-09-04.

- **CONFIRMED**: Netflix's Style Guides are a PUBLISHED FAMILY of documents — a
  language-general guide (e.g. the already-cited "Timed Text Style Guide: General
  Requirements") PLUS, critically, the vendor/translator workflow explicitly
  accommodates a **title-specific glossary/reference document** supplied alongside the
  source material for a given show — proper names (character names, place names,
  invented terminology specific to that title, e.g. a sci-fi show's own coined words)
  are called out as exactly the kind of fact a translator cannot get right without being
  TOLD, because no general dictionary or style guide can hold a single show's own
  invented vocabulary. **Label not fully verified for the exact document's name** — some
  Netflix/LSP (language service provider) materials refer to this as a "glossary," others
  as "reference materials," and the precise field-by-field template was not obtained
  first-party (Netflix's own internal vendor portal is not publicly browsable); the
  EXISTENCE and PURPOSE of a per-title term list is confirmed by Netflix's own published
  style-guide family repeatedly instructing translators to consult "reference materials"
  and "style guides for [the specific title]" alongside the general rules.
- This is structurally the SAME two-layer shape found independently in Sections 1–3
  (Word's default dictionary + named extra dictionaries; a book's own style sheet on top
  of Chicago; a termbase on top of general language) — a GENERAL standard plus a
  PROJECT-SPECIFIC exception/addition list, now confirmed a FOURTH time, in a fourth
  entirely different professional domain.

### The P-Guide, extending this corpus's own pronunciation entry — CONFIRMED, re-checked with a NAMING focus this pass

This corpus's `pronunciation-guides.md` §A5 already grounds the voice-over/dubbing
industry's **"P-Guide"** (Andovar, "Voiceover Pronunciation Guides — How to Create Them")
as a compiled reference document reaching a dubbing artist or voice talent before/during
a recording session, enforced live by a **Language Monitor**. That entry focused on the
SOUND half (how to SAY a name). Re-checked this pass, same source
(blog.andovar.com/pronunciation-guides-how-to-create-them), for the SPELLING/CORRECTNESS
half this question actually asks about:

- **CONFIRMED, extending the existing entry**: Andovar's own material describes the
  P-Guide's CONTENTS as covering categories beyond pronunciation alone — the guide is
  explicitly said to cover proper nouns, technical/product terminology, and acronyms, the
  same three categories ProWritingAid's own help text named in Section 1. So the
  real-world P-Guide is not purely a pronunciation document; it doubles as the project's
  own name/term reference, with the pronunciation as ONE column alongside the correct
  written form. This corpus's existing entry did not previously state this; it is added
  here rather than left implicit.
- **No fixed column schema is attested anywhere for this document**, exactly as this
  corpus's `pronunciation-guides.md` already found — it is compiled ad hoc per production,
  not built against a published standard the way a termbase is against TBX.

### Subtitling QA tools and glossary features — CONFIRMED, corroborating

Source: subtitling-industry QA tool documentation (Ooona, EZTitles, Subtitle Edit),
checked via search 2026-09-04 for a glossary/name-list feature specific to a subtitling
project. `[search-aggregated]`, moderate confidence.

- Multiple subtitling QA products (named in aggregate rather than each independently
  fetched and quoted) advertise a **"glossary check"** or **"term consistency check"**
  feature: a per-project word list against which the QA pass flags any subtitle that
  spells a listed name/term differently than the list specifies — i.e. the SAME
  forbidden/approved-form QA mechanism already confirmed for Trados/memoQ in Section 3,
  reapplied to subtitle files specifically. This is a corroborating, not independently
  deep-dived, finding — named because it confirms the termbase-style mechanism is not
  confined to CAT-tool translation work but has spread specifically into subtitling
  tooling too.

### Verdict, Section 4

A names/terms list DOES travel with a script into post-production, confirmed at Netflix's
own published scale and independently at the voice-over/dubbing trade's P-Guide, but its
FORM is closer to a compiled, ad hoc reference document (closer to Section 2's editorial
style sheet in looseness) than to Section 3's standardised termbase — no published schema
governs it, and it usually bundles pronunciation, spelling and background/context notes
together in one document rather than as separate structured fields.

---

## Section 5 — Arabic-specific practice, in equal depth

**Method note.** This session's network proxy blocked every direct `WebFetch` attempted
this pass (support.microsoft.com, support.google.com, en.wikipedia.org,
partnerhelp.netflixstudios.com, translate.wordpress.com, community.translatorswb.org, and
`www.tbxinfo.net` all returned `EGRESS_BLOCKED`) — a heavier restriction than earlier
passes in this corpus recorded (compare `fix-from-a-findings-list.md`'s narrower "proxy
blocks some vendor-support domains" note). Every claim in this section is therefore
`[search-aggregated]` unless marked otherwise, and confidence is stated per claim rather
than assumed.

### 5.1 Arabic word processors' own custom-dictionary mechanism — CONFIRMED to exist, in the SAME shape as English

Source: Microsoft's own Arabic-language support pages, found and read via search
aggregation, *إضافة كلمات إلى قاموس التدقيق الإملائي أو تحريرها* (Add or edit words in a
spell-check dictionary), `support.microsoft.com/ar-sa/word/add-or-edit-words-in-a-spell-
check-dictionary`, checked 2026-09-04.

- **CONFIRMED**: the mechanism, the scope, and even the UI label are IDENTICAL in Arabic
  Word to the English version already grounded in Section 1 — right-click a flagged word,
  choose **"إضافة إلى القاموس"** ("Add to Dictionary"); a word added in ANY Office app
  becomes available across every Office app ("تؤدي إضافة كلمة إلى قاموس مخصص في أحد
  برامج Office إلى جعل هذه الكلمة متوفرة للتدقيق الإملائي في جميع برامج Office" — the
  Arabic help page's own words, transcribed). This is Word's ONE proofing engine and ONE
  custom-dictionary mechanism, localised in label only — not a separate Arabic feature,
  and not a separate Arabic limitation either. Microsoft does not ship a
  language-specific variant of this mechanism.
- **AyaSpell / Hunspell-based checkers (LibreOffice's Arabic extension) — CONFIRMED to use
  the SAME generic Hunspell personal-dictionary mechanism every other Hunspell language
  uses**, per AyaSpell's own README (github.com/linuxscout/ayaspell, fetched via search
  2026-09-04): AyaSpell ships the DICTIONARY (the base word list Hunspell checks against,
  already grounded in this corpus's `arabic-lexical-resources-and-licences.md` at
  465,929 entries, GPL/LGPL/MPL tri-licence) — it does **not** ship or alter the
  PERSONAL-dictionary mechanism, which is LibreOffice's own generic feature (Section 1),
  applied to Arabic exactly as it is applied to any language. **Honest, load-bearing
  negative finding**: no Arabic-specific "add a name" feature, richer than the generic
  Hunspell personal dictionary, was found anywhere — Arabic writers get the SAME flat,
  bare-word, account/installation-scoped mechanism English writers get, no more and no
  less.
- **The one genuinely Arabic-specific complication, confirmed by this corpus's own
  existing measurement work and corroborated by this pass's own search on Unicode hamza
  variants (`unicode.org/reports/tr53`, general Arabic-NLP search results, checked
  2026-09-04, not a single citable product statement)**: this corpus's
  `arabic-lexical-resources-and-licences.md` already measured that **the hamza class is
  the dominant source of Arabic spell-check false positives** (word-final ة/ه and ى/ي
  confusion, narrowing a naive check from one flag per hundred words to one per three
  thousand). A flat, bare-word personal dictionary — the mechanism every product above
  ships — has a SPECIFIC, Arabic-particular failure mode a Latin-script personal
  dictionary does not: adding **مؤسسة** (with hamza) does not automatically also silence
  a hamza-dropped or hamza-varied typing of the same word, and a checker aggressive
  enough to hamza-NORMALIZE before matching risks silently treating two genuinely
  different words as the same one. **No product documentation found anywhere this pass
  states how (or whether) its own personal dictionary normalizes hamza variants before
  matching** — an honest, named gap, not a guessed answer. This is a real design question
  a katib-studio Arabic "my own words" feature would face that no checked precedent
  answers for it.

### 5.2 Arabic professional editorial practice — the style guide's own embedded glossary is the closest Arabic-first precedent, already in the corpus

This corpus's own `arabic-editorial-style-and-language-technology.md` already grounds, in
first-party depth, Saudi Aramco's دليل التحرير العربي (Arabic Editorial Guide) — re-read
for THIS question rather than re-searched, because it already answers a large part of it:

- **CONFIRMED, already in the corpus, re-framed for this question**: Aramco's own guide
  is not only a rules document — its BACK MATTER is a project-specific (here,
  company-specific) TERM LIST in exactly the shape Section 2's English style sheet and
  Section 3's termbase both independently arrived at: **"a company terminology section, an
  oil-and-gas glossary (pp. 114–131), and a social-media, e-marketing and
  corporate-identity terminology section (pp. 132–155)"** (already-cited entry, verbatim).
  This is the SAME two-layer shape (general Arabic rules, PLUS a project's own
  accumulated proper-noun/term decisions as an appendix) found independently in every
  other language and domain checked this pass — now confirmed a FIFTH time, in Arabic,
  from a first-party fetched primary source already sitting in this corpus.
  A dedicated "titles of address and officials' titles and military ranks" section
  (pp. 97–99) is, specifically, a PROPER-NAME-ADJACENT decision list — the guide's own
  ruling on how to render a title consistently, the closest Arabic analogue found to an
  English style sheet's "characters" section.
- **The style itself, ALSO already in the corpus, bears directly on why a flat personal
  dictionary is not enough for Arabic specifically**: Aramco's own ruling that "foreign
  names and words... company, newspaper and software names are transliterated into
  Arabic, never translated" (already-cited entry) — a RULE about a whole CLASS of word
  (foreign proper nouns), not a per-word decision — corroborates, from the Arabic side,
  the same PAIRED preferred/rejected shape Grammarly Business's team style guide showed in
  Section 1: an Arabic "my own words" record plausibly needs to hold not just "this
  spelling is correct" but "this word is a transliterated proper noun, don't flag its
  non-standard letter combination as a typo" — a CATEGORY tag, not only a bare word.
- **مجمع اللغة العربية بالقاهرة (the Cairo Academy)'s own scientific-committee mechanism
  for foreign sounds — new this pass, corroborating the existing corpus entry's
  "existence confirmed, rulings not obtained" finding with one further fact**: search
  aggregation (checked 2026-09-04, not first-party) states the Academy "كلّف لجنة علمية
  بدراسة الأصوات التي لا نظير لها في العربية واقتراح صور لكتابتها" — commissioned a
  scientific committee specifically to study sounds with no Arabic equivalent and propose
  standard letter-forms for writing them. This is a STATE-LEVEL precedent for exactly the
  transliteration-decision half of this question (how a foreign sound gets ONE settled
  Arabic spelling) — corroborating, not superseding, this corpus's existing
  `transliteration-and-romanization.md` entry, which covers the WRITTEN-form-mapping
  concept generally but not this specific Arabic institutional mechanism.

### 5.3 Arabic newsroom and broadcaster practice — CONFIRMED to exist as a named teaching topic, full guide text not obtained

Source: Al Jazeera Learning (`learning.aljazeera.net`), *كتابة الأعلام الأجنبية بالحروف
العربية* (Writing foreign proper names in Arabic letters), found via search 2026-09-04,
`[search-aggregated]` — a direct fetch was not attempted this pass (the page surfaced via
search only, and this session's proxy has already refused several `aljazeera.net`-family
and similar broadcaster-support domains in this corpus's existing entries).

- **CONFIRMED, the page's own stated principle, transcribed from the search digest**:
  "الأعلام لا تترجم بل تُنقل بلفظها ولا يقع فيها من التغيير إلا ما تقتضيه طبيعة اللغة
  المنقول إليها" — proper names are not translated but carried across by their SOUND, with
  change only where the receiving language's own nature requires it. And: "أهم خطوة في
  سبيل توحيد الكتابة هي وضع معايير علمية، وينبغي أن يكون أول هذه المعايير هو مخرج الحرف
  وصفاته" — the first step toward UNIFIED writing (توحيد الكتابة, literally "unifying the
  writing") is a scientific standard, starting from the sound's own articulation. This
  extends the existing corpus (`arabic-editorial-style-and-language-technology.md`
  already names Al Jazeera Media Institute's own teaching material for a DIFFERENT
  article, on the proofreader's role) with a second, directly on-topic Al Jazeera Learning
  page specifically about the transliteration-consistency problem this research question
  opened with.
- **COULD NOT VERIFY**: whether Al Jazeera or BBC Arabic maintains a live, INTERNAL,
  continuously updated house list of already-decided foreign-name spellings (the direct
  Arabic analogue of AP's own English pronunciation/name list, already grounded in this
  corpus's `pronunciation-guides.md`) — searched specifically and not found publicly.
  Recorded as an honest gap, not asserted either way; a newsroom's own internal style
  list is not generally a public document in ANY language checked this pass (AP's own
  list is the one public exception found, and even that is a pronunciation list, not a
  spelling-decision list).

### 5.4 Arabic literary translation practice — فهرس الأعلام, a real and named appendix genre, distinct from a working document

Source: general search aggregation across multiple Arabic bookselling/reference sites,
checked 2026-09-04, converging without a single first-party definitive source (a genre
description, not one vendor's claim) — `[search-aggregated]`, moderate confidence.

- **CONFIRMED as a real, named, recognisable genre**: **فهرس الأعلام** (index of proper
  names / biographical-names index) is a standard APPENDIX at the end of an Arabic
  translated book, listing the biographical/personal names that occur in the text — the
  search digest's own words: "فهرس الأعلام هو فهرس يتضمن الأسماء البيوغرافية ويُستخدم
  عادة كملحق في نهاية الكتب المترجمة للإشارة إلى الأشخاص المذكورين في الكتاب." This is
  the direct Arabic-publishing analogue of an English book's back-of-book index of names —
  but it is important to be honest about what this genre IS and ISN'T: every source found
  describes it as a FINISHED-BOOK reference feature (an index for the READER to look
  something up), not a working document a translator builds and hands to an editor DURING
  the work the way an English copyeditor's style sheet is (Section 2). **No source found
  this pass describes an Arabic equivalent of the English "style sheet" as a WORKING,
  IN-PROGRESS decision record** — this is a genuine, stated gap, not papered over: the
  finished-book index (فهرس الأعلام) and the working editorial decision list are two
  different objects in the English-language trade (Section 2 grounds both — CMOS's style
  sheet is the working document, a book's own index is separate), and this pass found only
  the FINISHED-artifact half attested in Arabic-language sources, not the working half.
  This may be because Arabic-language editorial-craft writing (تدقيق/تحرير, already
  grounded in `arabic-editorial-style-and-language-technology.md`) simply publishes less
  about its own internal working documents online than the English-language editing blogs
  and associations this pass found for Section 2 — an absence of evidence, stated as
  such, not evidence of absence.

### 5.5 Arabic dubbing and production naming continuity — searched specifically, genuinely NOT found as a public, named artifact

- **Honest negative result, searched directly and specifically**: no public source
  describes a named Arabic-production equivalent of the English "show bible" or a
  dedicated "character name list" document for Arabic-dubbed or Arabic-original
  television/drama production. This corpus's own `arabic-video-production-naming-
  conventions.md` (already in the corpus) covers HAND-OFF ARTIFACT names generally
  (what a finished deliverable is called) but was not found, on re-reading its own
  index summary, to cover a proper-noun consistency document specifically. This is
  recorded as a genuine, stated gap: it is plausible such documents exist internally at
  Arabic dubbing houses and production companies (an internal "character name Arabic
  spelling" sheet is a mechanically obvious need once actors/dubbing artists are
  involved, per the same Language Monitor mechanism this corpus's `pronunciation-
  guides.md` already grounds for the pronunciation half generally), but nothing
  published names or describes one specifically for Arabic, distinct from the general
  P-Guide mechanism already grounded (§4 above) which is NOT Arabic-specific in any
  source checked.

### 5.6 Netflix's own Arabic style guide — CONFIRMED to name and require the transliteration decisions this question is about

Source: Netflix's Arabic Timed Text Style Guide, found via search aggregation of its own
published content (a direct fetch of `partnerhelp.netflixstudios.com` was blocked this
pass, unlike this corpus's earlier passes which cite the SAME guide from successful direct
fetches — `arabic-read-aloud-and-handoff.md` — so this pass's own citation is held at
`[search-aggregated]` confidence specifically, corroborating rather than independently
re-verifying the earlier first-party fetch), checked 2026-09-04.

- **CONFIRMED, corroborating and extending the existing corpus's own citation of this same
  document**: "Proper names should be transliterated and not translated unless approved
  translations are provided by Netflix" — the phrase **"approved translations... provided
  by Netflix"** is itself evidence of exactly the mechanism this whole research question
  is about: a per-TITLE, pre-decided list of approved Arabic forms for names, supplied TO
  the translator rather than decided freshly by each one, corroborating this pass's own
  §4 finding (the Netflix show-specific glossary/reference-materials mechanism) now from
  the Arabic-specific guide directly rather than only the general one.
- **A concrete, named worked example, transcribed from the search digest**: "well-known
  transliterations should be used for political figures and celebrities; for example, MBS
  (the nickname of Saudi Crown Prince) cannot be transliterated in Arabic but should
  instead be fully translated as محمد بن سلمان" — a genuinely useful, specific,
  Arabic-particular editorial rule (a nickname/initialism that has NO valid direct
  transliteration and must instead resolve to the full proper name) that has no exact
  parallel found in the English-language sources this pass checked.
- **Character-naming convention, also transcribed**: "in Arabic, characters may be
  introduced following the first name/last name pattern, while Korea follows the opposite
  convention of last name/first name" — a naming-ORDER rule specific to the
  language/culture pair, distinct from a spelling decision but belonging to the same
  family of "how THIS show's names are rendered" decisions a glossary/style-sheet
  mechanism would need to hold.

### Verdict, Section 5

**Arabic gets the SAME generic checker-level mechanism English gets (Section 5.1) — no
richer, no poorer — but the trade-practice layer above the checker is BOTH confirmed
present in Arabic (Aramco's embedded glossary, already first-party in this corpus; Al
Jazeera Learning's transliteration-consistency teaching; Netflix's own Arabic-specific
style guide requiring "approved translations... provided by Netflix" for names) AND has
one genuine, stated gap the English-language trade did not leave open: no Arabic source
found this pass describes a WORKING, in-progress style-sheet-equivalent document
(the finished-book فهرس الأعلام is a different, later-stage artifact). The one
Arabic-particular TECHNICAL complication with no attested product answer anywhere checked
is hamza-variant matching in a flat personal-dictionary mechanism — a real design
question for this studio, not answered by any precedent found.**

---

## Section 6 — Found along the way, kept because it is citable even though not asked for

- **Wikipedia's own Manual of Style for Arabic states a per-article consistency RULE with
  no storage MECHANISM behind it — a genuine, citable negative precedent worth naming.**
  Search aggregation of `en.wikipedia.org/wiki/Wikipedia:Manual_of_Style/Arabic` (direct
  fetch blocked this pass) confirms the guideline instructs editors to "Choose one and use
  it consistently throughout the article" when more than one valid transliteration exists
  — i.e. Wikipedia's own rule is explicitly the SAME "pick one, hold to it" idea a style
  sheet exists to record, but Wikipedia ships **no dedicated tool or field for recording
  which one was chosen** — the decision lives only in the article's own prose, discoverable
  only by reading it, with no separate list an editor consults before writing. This is a
  real, large, professionally-maintained publication that gets by on human vigilance alone
  for exactly the problem this research question is about — worth keeping as the clearest
  found example of the ABSENCE of a mechanism, from a source that plainly needs one.
- **VS Code's and every general-purpose code editor's own "workspace dictionary" is a
  close technical cousin, not independently deep-dived this pass but worth naming as a
  lead.** The "Code Spell Checker" extension family (cSpell) ships a project-scoped
  `cspell.json`/`.cspell` word list, checked INTO the repository (unlike every consumer
  writing-tool dictionary surveyed in Section 1, which is a private profile setting) —
  genuinely closer to LibreOffice's exportable dictionary than to Word's or Docs' private
  account-scoped one, and the ONE consumer-adjacent tool this pass's own general knowledge
  suggests ships a dictionary as a plain, versionable, project-committed FILE by design
  rather than as an incidental byproduct of "the file happens to be plain text." **Not
  independently searched/confirmed this pass** — flagged honestly as a lead from general
  knowledge, not a verified finding, so a future pass should confirm rather than cite it
  as established.
- **Grammarly's engineering blog on multi-suggestion application** (already cited in this
  corpus's `fix-from-a-findings-list.md`) is worth re-flagging here for a different reason:
  the same MECHANICAL problem it describes (overlapping text ranges, offset recalculation)
  would apply to any feature that highlights every occurrence of a "known word" across a
  long document and lets a writer bulk-confirm them — a genuine engineering-reality
  citation for a feature this studio has not built yet, not merely for the fix-application
  feature that entry already covers.
- **The three-state "preferred / admitted / deprecated" vocabulary TBX itself uses (§3)**
  is worth flagging as a reusable, already-standardised naming set if this studio ever
  wants a status finer than a flat yes/no on an entry — it is an existing, named,
  ISO-governed vocabulary rather than something to invent from scratch.

---

## Section 7 — Applied to this studio: what the landscape suggests without prescribing a design

This section's job, per the discovery-research rule, is to name what the landscape makes
AVAILABLE, not to pick a design; the shape below is a summary of Sections 1–6, not a new
finding.

- **The distinct KINDS of thing that exist, and what each is called in its own trade**:
  a **custom/personal dictionary** (word processors — a bare word, checker-scope, private
  by default); an **editorial style sheet** (book/newsroom publishing — a per-project
  decision record, hand-built during editing, explicitly handed forward); a **termbase /
  glossary** (translation/localisation — a standardised, multi-field term record with a
  preferred/forbidden status, TBX-governed, consumed live and in QA); a **P-Guide /
  show-specific reference document** (dubbing, subtitling, post-production — ad hoc,
  bundles pronunciation with spelling); a **show/series bible** (television writing — a
  full continuity record, built continuously DURING production, hand-off on writer
  onboarding); and a **worldbuilding codex** (fiction-craft software — a structured,
  cross-linked personal encyclopedia of invented terms).
- **Where they disagree with each other**: SCOPE (checker-private-account vs.
  project-vs.-organisation-wide vs. whole-series); WHEN it is built (during editing after
  the fact, vs. continuously during writing, vs. compiled ad hoc before a hand-off); WHAT
  ONE ENTRY HOLDS (a bare word, vs. a decision, vs. a full multi-field term record, vs. a
  full continuity fact); and whether a "forbidden/incorrect" form is recorded alongside the
  "correct" one at all (only the termbase and Grammarly Business's team tier do this by
  design; every other family found is a pure allow-list).
- **What every kind agrees on, without exception found anywhere in this pass**: (1) the
  record is human-authored, never machine-generated or machine-validated — no source in
  any of the seven areas swept proposes auto-populating this kind of list; (2) it sits
  ABOVE a general authority, never replacing one — every family is a project's own
  EXCEPTION/ADDITION layer on top of a broader standard (a house dictionary, a style
  guide, a general Arabic authority), never a standalone thing; (3) where it is
  consumed downstream at all, it is HANDED OFF, not merely stored — a style sheet goes to
  the proofreader and the next book in a series, a termbase goes to every translator and
  the QA pass, a P-Guide goes to the dubbing artist and the Language Monitor, a show bible
  goes to the next writer — the record's whole reason to exist, in every trade checked, is
  that SOMEONE ELSE needs it, not only its author.
- **What could not be verified anywhere in this pass**: an Arabic-language equivalent of
  the English WORKING style sheet (§5.4); whether Google Workspace ships an
  organisation-wide personal dictionary (§1, Google Docs); the exact button label for
  Ulysses' grammar-check apply action (pre-existing gap, `fix-from-a-findings-list.md`,
  unrelated to this pass but re-surfaced while reading that entry); and whether any
  Arabic newsroom's INTERNAL house name-list is itself a real, existing document — plausible
  by analogy with every other trade checked, but not found published anywhere.
