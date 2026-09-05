# Applying a fix from a findings list — the open landscape

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-04

## What this entry covers

_Moved here verbatim from `research/INDEX.md` on 2026-09-05, unthinned, because the index is an INDEX and its budget is what says so (ADR 0154). Nothing below was rewritten._

a DISCOVERY pass on how shipping products let a writer apply a known correction FROM A LIST rather than from an inline squiggle. Nine distinct shapes, from a row-level Accept/Ignore (Word's Editor pane, Google Docs, Grammarly) through the suggested text ITSELF as the click target (ProWritingAid) and a menu where several fixes are plausible (Word's Accessibility Checker, LibreOffice), to navigation-only (VS Code's Problems panel, on record as not even showing which rows have a Quick Fix), Figma's configure-each-then-one-bulk-button, GitHub's batch-and-commit, and Word's and Ulysses' accept-and-move-to-next. Two whole families ship NO apply affordance by declared design — InDesign Preflight and axe DevTools — each saying in its own docs that the fix needs judgement it does not have, which is the finding that explains the rest: a tool offers a button exactly where it trusts its own answer, and a menu where several answers are plausible. Also kept: dismiss vocabulary is not standardised even inside one vendor ("Ignore once" vs "Stop checking for this" vs "Dismiss"), applying scrolls the document in every product where it was confirmed, no proofing tool shows a diff inside a list row (they show the proposed RESULT), undo is the host editor's ordinary undo everywhere, and bulk "fix all" is more often per-category than whole-document. Search-aggregated where the proxy blocked a direct fetch, marked per claim. Checked 2026-09-04


**The question.** When a tool has found something in the writer's text and shows it in a
LIST (a panel, a pane, a sidebar — not an inline squiggle in the text), and the tool knows
a correction it could apply, how do shipping products let the writer apply that correction
FROM THE LIST? This is a DISCOVERY pass: report the whole landscape, not a pre-picked
candidate set. Inline affordances (right-click spelling menus, hover cards over the
squiggle itself) are adjacent, mentioned only where they illuminate list behaviour — they
are not the answer to this question.

**What came from the corpus vs. what is new.** The existing corpus has no entry that
directly answers this question. `bottom-panels-across-studios.md` establishes that
writing tools dock checks/findings on the RIGHT (Word Editor pane, Ulysses Suggestions),
never the bottom, and that IDEs dock a "Problems" list at the bottom — useful placement
context, reused below, but it does not address the APPLY mechanic within the row.
`annotated-text-interaction.md` establishes click/hover conventions for stacked
*comment* records (not corrections) and is adjacent, not on point. `disabled-controls.md`
and `keyboard-and-popover-contracts.md` were checked and hold nothing about list-row apply
affordances. Everything below is new, gathered 2026-09-04.

**Index summary (moved from INDEX.md on 2026-09-05, ADR 0154's one-line-per-entry rule; text unchanged):** Nine distinct shapes, from a row-level Accept/Ignore (Word's Editor pane, Google Docs, Grammarly) through the suggested text ITSELF as the click target (ProWritingAid) and a menu where several fixes are plausible (Word's Accessibility Checker, LibreOffice), to navigation-only (VS Code's Problems panel, on record as not even showing which rows have a Quick Fix), Figma's configure-each-then-one-bulk-button, GitHub's batch-and-commit, and Word's and Ulysses' accept-and-move-to-next. Two whole families ship NO apply affordance by declared design — InDesign Preflight and axe DevTools — each saying in its own docs that the fix needs judgement it does not have, which is the finding that explains the rest: a tool offers a button exactly where it trusts its own answer, and a menu where several answers are plausible. Also kept: dismiss vocabulary is not standardised even inside one vendor ("Ignore once" vs "Stop checking for this" vs "Dismiss"), applying scrolls the document in every product where it was confirmed, no proofing tool shows a diff inside a list row (they show the proposed RESULT), undo is the host editor's ordinary undo everywhere, and bulk "fix all" is more often per-category than whole-document. Search-aggregated where the proxy blocked a direct fetch, marked per claim. Checked 2026-09-04

---

## The landscape, in one paragraph

There is no single shape. Real shipping software uses at least **nine distinct
mechanisms** for letting a writer act on a found-and-fixable item from a list, and at
least **two whole product families deliberately ship no apply-from-list affordance at
all** — not as an oversight, but because the finding cannot be turned into a safe
one-click fix. The nine shapes, roughly from "most automatic" to "most manual," are:
(A) a row with its own Accept/Ignore control that applies immediately in place; (B) a
row where the SUGGESTED TEXT ITSELF is the click target — there is no separate "Accept"
button; (C) a row that expands into a small menu of several possible fixes, because more
than one legitimate fix exists and the tool won't silently pick; (D) a row that is
navigation-only — clicking it moves you to the location, and the actual fix affordance
appears back at the text, separately; (E) no apply affordance anywhere, ever, by
declared design (pure diagnostics); (F) no list at all, only inline marks; (G) every row
carries its own configuration control, and one shared button applies every row's chosen
answer at once; (H) apply-one-now, or add several to a running batch and commit them
together as a single atomic action; (I) a sequential "step through every item, act on
each, move to the next" reviewing flow, distinct from a findings list because each row
is already a proposed edit, not a flagged problem. Each is documented below with its
product, its exact wording where confirmed, and its source.

---

## (A) Row-level Accept / Ignore — the majority pattern

### Microsoft Word — the Editor pane

Source: Microsoft's own support page, *Check grammar, spelling, and more in Word*
(support.microsoft.com/en-us/office/check-grammar-spelling-and-more-in-word). `[search-aggregated]`
— the proxy blocks a direct fetch of support.microsoft.com in this session (same limit
already recorded in `arabic-invocable-operations.md`); everything below is reconstructed
from Bing/aggregator search-result text quoting the page, not a fetch of the page itself.

- **Choose a suggestion to incorporate it into your document** — clicking the proposed
  replacement text applies it directly, in place, with no separate confirm step.
- **"Ignore once"** dismisses a single instance; **"Stop checking for this"** mutes that
  ENTIRE issue type going forward — two different verbs for two different scopes
  (this-instance vs. this-category), a distinction that recurs below.
- **Navigation is a pair of arrows near the top of the pane**: pick a category
  (Grammar, Clarity, …) and step through every issue of that type one at a time — the
  pane, not just the text, has forward/back controls.
- **A recommended fix ORDER is built in**: the pane suggests working Spelling → Grammar
  → Refinements, i.e., it has an opinion about sequence, not just a flat list.
- Honest gap: the aggregated text did not confirm, in the vendor's own words, whether a
  "Refinements" row (Clarity, Conciseness, Vocabulary) ever appears WITHOUT a clickable
  replacement — i.e., explanation-only, requiring the writer to rewrite by hand. This is
  plausible from general knowledge of the product but is **not confirmed here**; flagged
  as an open gap rather than asserted.

### Google Docs — the spelling/grammar sidebar

Source: Google's own help page, *Check your spelling & grammar in Google Docs*
(support.google.com/docs/answer/57859). `[search-aggregated]` — support.google.com is
also blocked to direct fetch in this session; reconstructed from search-result text.

- Each flagged item's card carries an **"Accept"** button (apply the suggestion) and an
  **"Ignore"** button (leave it, dismiss the card) — the field's most literal
  Accept/Ignore pairing.
- **Bulk action lives one level down, behind a "More" (⋮) menu next to Accept**:
  **"Accept all"** and **"Ignore all"** apply the whole list at once — so the bulk
  action is discoverable from the SAME row's overflow menu, not a separate toolbar
  button.
- A **"Feedback on suggestion"** action exists per row — reporting a suggestion as wrong
  is itself a first-class row-level action, not merely a support-ticket afterthought.
- Google's OWN documented negative finding, cited already in this corpus
  (`annotated-text-interaction.md`): Docs' desktop help does not name the sidebar region
  with a standing panel identity the way Word names "Editor" — it is described only
  functionally ("the spell check menu").

### Grammarly — the sidebar suggestion card

Source: Grammarly's own support articles, *Grammarly Editor user guide* and *Can I use
my keyboard to navigate Grammarly for Windows and Mac?* (support.grammarly.com).
`[search-aggregated]`.

- Each underline has a matching sidebar card; **"Accept"** applies the suggestion into
  the text; a **trash-can icon** (labelled **"Dismiss"** in some surfaces) removes the
  card without applying it — a third icon-based verb alongside "Ignore"/"Accept all"
  language used elsewhere, i.e., **the exact word for "leave it" is not standardized
  even within one vendor's own surfaces** (mobile guide says "Dismiss," another guide
  describes a trash icon).
- **Keyboard access is real and documented, not incidental**: open the assistant
  (Shift+Ctrl+Alt+G in the browser extension), **Tab** moves focus to/between
  suggestions, **Enter** (or Space, on a button) activates the focused one — standard
  roving-tab-then-activate, not a bespoke scheme.
- **A paid "Accept all" exists** (surfaced in Word-add-in contexts per aggregated
  how-to pages) that applies every outstanding suggestion across the whole document in
  one action. One third-party how-to claims this bulk action is **irreversible — no
  undo** once clicked. This is **not vendor-confirmed** and is reported here only as a
  named claim worth distrusting until checked against the live product, because if true
  it is a real, load-bearing exception to "an applied fix is just another undoable
  edit" (see the Undo section below).
- Grammarly's own engineering blog, *Accepting Multiple Suggestions at Once for
  Grammarly Premium Users* (grammarly.com/blog/engineering/accepting-multiple-suggestions/),
  is worth keeping on file for a different reason than the UI verb: it documents the
  real MECHANICAL problem behind any bulk-apply feature — multiple suggestions can
  target overlapping or sequential text ranges, and applying several at once means every
  later suggestion's offsets must be re-derived as earlier ones are applied (their
  language: they had to build a whole new "card" type and rework their component
  library because ordinary single-suggestion cards were not designed to represent a
  cluster spanning disparate parts of the text). This is a genuinely useful, citable
  engineering-reality finding for any "fix all" feature, independent of the exact label
  chosen.

---

## (B) Click the suggested text itself — no separate "Accept" control

### ProWritingAid — Rephrase and the Thesaurus report

Source: ProWritingAid's own help center, *How do I Rephrase my Sentences?*, *How to use
Rephrase*, *How to use the Thesaurus Report* (help.prowritingaid.com). `[search-aggregated]`.

- In Rephrase, **the alternative phrasing itself is the click target**: click the
  rephrase you like and it replaces the original sentence in your text directly — there
  is no intermediate "Accept" button between seeing the suggestion and it landing in
  the document.
- A **"Copy" button** sits in the corner of each suggestion card as the alternate,
  slower path — for a writer who wants to paste it somewhere else, or adapt it, rather
  than swap it in verbatim.
- The Thesaurus report follows the same verb: **click the word you want and it replaces
  the flagged word** in place; **"Ignore"** removes the underline for that word without
  acting on it.
- This is a genuinely different affordance grammar from (A): in Word/Docs/Grammarly the
  suggested text is inert (read-only preview) and a labelled button beside it does the
  applying; in ProWritingAid the suggested text is itself the button.

---

## (C) The row expands into a menu of several possible fixes

### Microsoft Word — the Accessibility Checker's "Recommended Actions"

Source: Microsoft's own support page, *Improve accessibility with the Accessibility
Checker* (support.microsoft.com/en-us/accessibility/office-accessibility/…), plus
university accessibility-office pages quoting it. `[search-aggregated]`.

- Each issue in **Inspection Results** (grouped Errors / Warnings / Tips) is a row;
  selecting one shows **why** and **how to fix it** under an **"Additional
  Information"** section — an explanation is a first-class part of the row, not an
  afterthought (worth flagging against this studio's own ADR 0004 "no fake scores"
  stance: an explanation is not a score).
- **A down-arrow button next to the row opens a "Recommended Actions" list.** Selecting
  the top/default action from that list applies a **one-click fix directly** — Word
  attempts the fix automatically. **Selecting the small arrow beside a specific action**
  opens further options for that one action, i.e., the menu itself can nest.
  This is meaningfully different from (A): the row does not carry one single obvious
  fix — it carries a small, ranked MENU of fixes, because more than one legitimate
  correction can exist for one flagged issue (e.g., several ways to add alt text) and
  the tool declines to guess silently.
- Once every issue is resolved — "either by clicking the recommended actions to have
  them fixed automatically, or by fixing them yourself in the document" — the
  Inspection Results pane itself shows **a check mark and "no accessibility issues
  found,"** i.e., the pane's own header becomes the completion signal, not merely an
  empty list.

### LibreOffice Writer — the Accessibility Check sidebar deck

Source: LibreOffice's own help page, *Accessibility Check*
(help.libreoffice.org/latest/…/accessibility_check.html), read via search-aggregation.
`[search-aggregated]`.

- Reached via **Tools ▸ Accessibility Check**, opening a sidebar deck alongside
  Properties/Styles/Navigator/etc. (the corpus's `bottom-panels-across-studios.md`
  already records LibreOffice's Writer sidebar has this deck among eight; this pass
  adds what the deck DOES).
- Each row supports **two separate actions**: **double-clicking the row's link** jumps
  to and selects the flagged object in the document (navigation only, no fix); clicking
  a **"Fix" button** on the row **jumps to the issue AND opens commands to fix it** —
  the fix is not applied silently on click; the button's job is to bring up the RIGHT
  fix commands at the right place, which the writer then chooses from. Structurally the
  same shape as Word's Recommended Actions above (a menu, not a single silent apply),
  but LibreOffice frames it as "jump, then choose," while Word frames the default choice
  as "apply, unless you open the sub-menu."
- **This is a genuinely different tool from LibreOffice's own grammar/spelling
  checker**, which has NO sidebar list at all — see (F) below. One application ships
  both a list-with-apply mechanism (accessibility) and a no-list, inline-only mechanism
  (grammar), for two different kinds of finding — a real, first-party example that a
  single tool need not pick one shape for every kind of "found thing."

---

## (D) Navigate-only from the list; the fix affordance lives back at the site

### VS Code — the Problems panel

Sources: VS Code's own documentation (*Refactoring*, code.visualstudio.com/docs/editing/refactoring)
and multiple `microsoft/vscode` GitHub issues describing the shipped behaviour
precisely (#135366, #98618, #55022, #16911) — issue-tracker text from the maintainers
and users describing the live product, not vendor marketing. `[search-aggregated]` for
the synthesis; the GitHub issue titles/bodies themselves are primary, if informal,
evidence of shipped behaviour.

- **This is the single strongest disconfirming example in the whole survey.** VS Code's
  Problems panel — arguably the most famous "list of found things" in software — does
  **not** let you apply a fix directly from the panel row. The documented workflow is:
  click the problem row (this moves your cursor to that location in the editor), **wait
  for a lightbulb icon to appear** over the code at that location, **click the
  lightbulb**, and **then** pick an action from the Code Actions menu that opens. Three
  separate clicks/waits, and the actual "apply" menu is anchored to the TEXT, not to the
  panel row.
- **Keyboard path exists and is faster, but is still two steps**: with the cursor at the
  problem location, **Ctrl+.** (Cmd+. on Mac) opens the same Code Actions list directly,
  skipping the lightbulb-hover wait — but this is a keystroke bound to the EDITOR
  position, not a panel-row keystroke.
- **A live, unresolved feature request confirms the gap is real and felt**: GitHub issue
  #135366 asks VS Code to "show which diagnostics have quick-fixes in the problems view
  without needing to mouse over each" — i.e., today the panel does not even tell you,
  at a glance, which rows CAN be fixed at all; you find out only by visiting each one.
  This is a directly relevant negative finding for "how is a row with no available fix
  distinguished from one that has one" — VS Code's answer, as shipped, is: **it often
  is not distinguished in the list itself.**
- Net: for the tool most people would first think of when asked "a list of found
  things with fixes," the list itself is a navigation aid, not an apply surface.

### JetBrains IDEs (IntelliJ/PyCharm/WebStorm/Rider/CLion) — the Problems tool window

Sources: JetBrains' own help pages (*Get results and fix problems*, per-IDE) and the
JetBrains blog post *Alt+Enter: The Problem-solving Shortcut*. `[search-aggregated]`.

- Structurally similar to VS Code (a bottom tool window listing diagnostics), but with
  one documented difference: JetBrains' own material states you can **"click the widget
  to open the list of problems in the Problems tool window, where you can deal with each
  problem by pressing Alt+Enter without having to jump between the tool window and the
  editor."** If accurate, this closes VS Code's gap — the fix menu can be summoned
  and applied while focus stays in the list, not only after navigating into the file.
  Treated as a real but not independently re-verified claim (single vendor blog + help
  page, aggregated, not fetched directly); flagged as the more list-integrated of the
  two IDE conventions rather than asserted with full confidence.
- Either way, both IDE conventions **converge on the same verb** for the actual apply
  step: a keyboard-invoked **menu of code actions** (Alt+Enter / Ctrl+.), not a plain
  "Accept" button — because a compiler diagnostic can have several structurally
  different valid fixes (add an import; change a type; suppress the warning; …), the
  same reason Word's Accessibility Checker and LibreOffice's Accessibility Check use a
  menu rather than a single button (see (C) above). **The apply-from-a-menu-of-choices
  shape recurs across three unrelated product families for the same underlying reason:
  ambiguity about which fix is correct.**

---

## (E) No apply affordance at all — by declared design

### Adobe InDesign — the Preflight panel

Sources: Adobe's own help page, *View and resolve preflight errors in InDesign*
(helpx.adobe.com/indesign/desktop/print/preflight/view-and-resolve-preflight-errors.html),
plus InDesign community/tutorial pages describing the same shipped mechanics.
`[search-aggregated]`.

- The panel groups errors by category; **expanding a category and selecting a row shows
  details in an "Info" section** at the bottom of the panel — this is explanation, not
  a fix control.
- **Double-clicking a row (e.g., a broken link's name) jumps directly to the affected
  content** in the document — navigation, confirmed, exactly like (D) above.
- **There is no auto-fix anywhere in this workflow.** Adobe's own material frames the
  Info section as telling you what's wrong and, implicitly, what a correct file would
  look like — the writer/designer then goes and fixes it by hand (relinking an image,
  changing a font, adjusting bleed) using InDesign's ordinary editing tools, not a
  button in the Preflight panel. This is a clean, first-party, entirely negative
  finding: an entire panel's whole reason to exist is finding and reporting, never
  correcting.

### axe DevTools — accessibility violations

Sources: Deque's own product page (deque.com/axe/devtools/) plus institutional
how-to guides (accessibility.umich.edu) describing the shipped panel behaviour.
`[search-aggregated]`.

- Selecting a violation gives a **title, an Impact rating, a description of the
  offending element, and "recommendations for fixing"** — text guidance, read by a
  human, not a machine-applied patch.
- **A "Highlight" action locates the element on the page** — navigation, again, not
  correction.
- **The vendor's own stated limitation is the load-bearing finding here**: for a
  category as common as colour-contrast failures, axe DevTools "flags elements with
  color contrast issues and returns the offending foreground/background hex codes, but
  it doesn't suggest hex changes that would help you meet the [ratio] requirement" —
  i.e., the tool is explicit that **some finding categories cannot responsibly be
  reduced to a one-click fix at all**, because the correct fix depends on brand colours,
  design intent, and taste that the checker cannot know. Automated a11y checkers are
  also independently on record (same aggregated material) as catching "no more than
  40% of all potential accessibility errors" — a second, related reason a checker
  in this family declines to offer blanket auto-fixing: it cannot be confident enough
  in what it found to also hand you an answer.
- Together, InDesign Preflight and axe DevTools are the strongest evidence for the
  brief's requested negative case: **two unrelated, mature, professionally-used
  "findings list" products, in two different domains (print production and web
  accessibility), each ship literally zero apply-from-list affordance, and each says,
  in its own documentation, roughly the same reason: correctness here requires human
  judgment the tool does not have.**

---

## (F) No list at all — only inline marks

### Hemingway Editor

Source: Hemingway's own help page, *Highlighted issues in your writing*
(hemingwayapp.com/help/docs/highlighted-issues) plus its own marketing/help copy on the
free vs. paid tiers, aggregated. `[search-aggregated]`.

- Hemingway has **no findings panel whatsoever** — five colours of inline highlight
  (adverbs, passive voice, hard-to-read sentences, very-hard-to-read sentences, phrases
  with simpler alternatives) painted directly on the text, and nothing else. There is no
  side list to open, count, or step through.
- **No autocorrect in the free product**: "it is up to the writer to find the solution."
  The highlight is explicitly described as a hint, not an offer.
- Aggregated sources note a **paid tier ("Hemingway Editor Plus")** adds AI-driven
  auto-fix/rewrite capability — i.e., Hemingway's own roadmap treats "does the tool
  apply the fix for you" as a genuine, chargeable product tier boundary, not a settled
  default. Not independently verified beyond aggregated mentions; flagged as
  directionally true, detail unconfirmed.

### LibreOffice Writer — the grammar/spelling squiggle (contrast with its own Accessibility Check deck, above)

Source: LibreOffice's own documentation (books.libreoffice.org, *Working with Text:
Basics*), aggregated. `[search-aggregated]`.

- For ordinary spelling/grammar, LibreOffice ships **only the inline wavy-underline +
  right-click context menu** (the suggested correction is a menu item you click) — **no
  sidebar list at all**. This is the pure inline-affordance case named as out-of-scope
  by the brief, included here only to make the contrast explicit: the SAME application
  ships a full list-with-Fix-button mechanism for accessibility issues (part C, above)
  and nothing but inline squiggles for grammar — a first-party example that a tool's
  choice of shape is a per-feature decision, not a house style it applies everywhere.

### Apple Pages

Source: Apple's own support page, *Check spelling in Pages on Mac*
(support.apple.com/guide/pages/…), aggregated. `[search-aggregated]`.

- Same shape as LibreOffice's grammar checker: **Control-click the underlined word,
  choose a correction from the context menu.** No sidebar findings list, no
  standing panel. A third confirming case for "many mainstream word processors give
  Arabic/English prose proofing no list at all," alongside the corpus's own existing
  finding (`arabic-writing-software.md`) that Google Docs' Arabic tooling is thin.

### Scrivener

Not independently re-searched this pass (outside the question's centre), but the
corpus's existing survey (`arabic-writing-software.md`, `bottom-panels-across-studios.md`)
already establishes Scrivener has no built-in proofing/findings panel of its own — it
relies on the macOS system spell/grammar service, which is itself the inline,
context-menu-only mechanism, not a list. Recorded here only to keep the "no list"
column honest rather than silent about a tool named in the brief.

---

## (G) Configure every row first, then one shared button applies all of them

### Figma — the "Missing fonts" panel

Source: Figma's own help center article, *Missing font alert in Figma Design*
(help.figma.com/hc/en-us/articles/360039956994), aggregated. `[search-aggregated]`.

- The modal lists every missing font/style found in the file. **Each row carries its
  own inline "Replacement" control** (dropdown fields to choose a substitute family and
  style) — the row is not pass/fail, it is a small form the writer fills in.
- **There is no per-row apply button.** After configuring some or all rows, a single
  shared **"Replace fonts"** button at the bottom of the modal applies every configured
  row's chosen replacement to the document **at once**.
- This is a structurally different bulk mechanism from Google Docs' "Accept all"
  (which applies the TOOL's own pre-computed suggestions verbatim, all identical in
  kind) — Figma's bulk button applies each row's INDEPENDENTLY CHOSEN answer
  simultaneously. It is bulk-apply of heterogeneous, writer-configured fixes, not
  bulk-apply of one homogeneous suggestion type.
- Documented consequence, in Figma's own words: replacing a font this way "applies to
  everyone in the file, not just you" (multiplayer documents), and the help page
  proactively suggests **saving a version first**, "in case you need to reverse those
  changes" — i.e., Figma does not promise a simple undo for this bulk action and
  routes the safety net through its version history instead.

---

## (H) Apply-one-now, or add to a running batch and commit together

### GitHub pull requests — suggested changes

Source: GitHub's own documentation, *Incorporating feedback in your pull request*
(docs.github.com/en/pull-requests/how-tos/review-pull-requests/incorporating-feedback-in-your-pull-request).
`[search-aggregated]`.

Out of the products named in the brief, but volunteered here because it is a real,
heavily-used, first-party-documented shape for exactly this question, and it does not
resemble any of the above. A reviewer's suggestion lives inline in the diff (adjacent to
the flagged lines, closer to a squiggle than a panel row), each with its own **"Add
suggestion to batch"** control next to the ordinary single **"Commit suggestion"**
button:

- **Apply one now**: clicking **"Commit suggestion"** on a single suggestion creates one
  commit immediately, applying just that fix.
- **Or, defer and combine**: clicking **"Add suggestion to batch"** on several
  suggestions across the file (or across files) queues them without touching the
  document; once every suggestion the reviewer wants is queued, a single **"Commit
  suggestions"** button applies the WHOLE BATCH as **one atomic commit**.
- **Authorship survives the batch**: "each person who suggested a change included in
  the commit will be a co-author of the commit" — the applier becomes the committer,
  every distinct suggester keeps named credit, even inside one merged commit.
- **Undo is not a UI button here at all — it is the underlying version-control
  primitive**: because applying is "just" making a commit, undo is "revert this
  commit," fully native to the medium GitHub is built on, rather than a bespoke
  in-app history stack. Worth naming as a genuinely different ANSWER to "how do you
  undo an applied fix" than every WYSIWYG product above, which all rely on the host
  app's ordinary Ctrl+Z.

---

## (I) Sequential review of found things that are already proposed edits — "review one at a time"

### Microsoft Word — the Reviewing Pane and Track Changes

Sources: Microsoft's own support pages, *Track changes in Word*, *Accept or reject
tracked changes in Word*, *Accept tracked changes* (all support.microsoft.com/…/word/…).
`[search-aggregated]`.

This is the shape the brief explicitly names ("anything with a 'review changes one at a
time' flow") and it is worth separating from every findings-list case above because the
INPUT is different in kind: a tracked change is not "the tool found a problem and
proposes a fix" — it is "another person already wrote the exact edit, and someone has to
decide whether it stands."

- The **Reviewing Pane** (Review ▸ Reviewing Pane, dockable left or as a horizontal strip
  at the bottom) is a scrollable list of **every** insertion, deletion, formatting change
  and comment in the document, each row showing the reviewer's name, timestamp, and the
  literal changed content — the closest thing in this whole survey to a plain "list of
  found things," except every item already IS the fix.
- **Sequential review has its own dedicated command, not just repeated clicking**: on
  the Review tab, choosing **"Accept and Move to Next"** (or **"Reject and Move to
  Next"**) both acts on the current change AND advances Word's selection to the next
  one — a single command that folds "act" and "advance" together, unlike Word's Editor
  pane above where stepping (the arrows) and acting (clicking the suggestion) are two
  separate controls.
- **A context menu is a second route to the same two verbs**: right-clicking any tracked
  change directly offers **Accept** / **Reject**, i.e., the per-row apply mechanism
  exists both at the ribbon level and at the point of the change itself, redundantly.
- **Bulk exists too**: "Accept All" / "Reject All" apply to the entire document in one
  action, the same bulk-verb pairing as Google Docs' Accept all/Ignore all above, just
  for a different kind of found thing.

### Ulysses — the "Check Text" grammar/style pass

Source: Ulysses' own help pages, *Dashboard* and *Grammar and Style Check*
(help.ulysses.app), aggregated. `[search-aggregated]`.

- Ulysses' style/grammar checker (LanguageTool-powered) surfaces suggestions grouped
  by category (capitalization, punctuation, semantics, redundancy, typography, style)
  and its own help text says the writer can "review the checker's grammar and style
  suggestions **at once or per category**, and **apply or ignore** them" — confirming
  both an individual apply/ignore verb AND a stated category-scoped bulk option,
  matching the shape already established by Word Editor's "Ignore once" vs. "Stop
  checking for this" category-level mute. **Label unconfirmed**: the aggregated source
  paraphrases "apply or ignore" without quoting Ulysses' own literal button text, so the
  exact wording on the button itself is not verified here.

---

## Adjacent findings, kept because they were incidental to the pass and load-bearing to the design question

**Ignore/dismiss vocabulary is NOT standardized, even within one product family.**
Confirmed distinct verbs, each vendor's own word: "Ignore" (Google Docs, ProWritingAid),
"Ignore once" / "Stop checking for this" (Word — two different SCOPES, not two words for
the same thing), "Dismiss" (Grammarly's help text) alongside a trash-can icon
(Grammarly's actual control, per a different Grammarly guide) for what appears to be the
same action. **The this-instance vs. this-category-forever distinction (Word's "Ignore
once" vs. "Stop checking for this") is the one structurally interesting fork**: at least
one shipping product treats "leave this one alone" and "stop finding this kind of thing
at all" as two separate, separately-labelled commands, not one dismiss button with a
submenu.

**What happens to the row after a fix is applied is itself a real fork.** Word's Editor
pane and Google Docs both appear to REMOVE a row once acted on (implicit in "step
through every issue," "the list," and the count-based framing of both vendor pages —
not independently screenshot-confirmed this pass). Word's Accessibility Checker instead
converts the WHOLE PANE's header into a checkmark/"no issues found" state once every row
is resolved, keeping resolved-vs-outstanding visible as a running completion state
rather than shrinking a list silently. LibreOffice's Accessibility Check deck was not
confirmed either way in the material fetched this pass (an honest gap).

**Applying a fix from the list generally DOES move/scroll the document to that
location** — confirmed directly for InDesign Preflight ("double-click… takes you
directly to it"), implied strongly for Word's Editor pane (the pane's own stepping
arrows exist to walk the insertion point through issues one by one) and for LibreOffice's
Accessibility Check ("jump to and select the object"). This is consistent with, and
extends, this corpus's existing finding in `annotated-text-interaction.md` that
click-a-record-in-a-side-panel-to-locate-it-in-the-text is the dominant convention for
comments generally (Word comments, Scrivener's Inspector, Final Draft's ScriptNotes) —
the same physical gesture, reused here for corrections rather than conversation.

**How the suggested replacement text itself is shown, as a UI object, varies.** Word,
Google Docs and Grammarly all show the literal proposed string as inert preview text
next to (or as part of) an Accept-style button — you read it, then press a DIFFERENT
control to commit it. ProWritingAid instead makes the proposed string itself the
clickable object (see (B)) — there is no separate button at all; clicking the words IS
the accept. No product surveyed this pass shows a bare diff (strikethrough-old /
underline-new) inside a findings-list row the way Word's TRACKED CHANGES view shows a
diff in the BODY text — the list-row convention across every proofing tool checked is
"show the proposed result," not "show the delta."

**Keyboard access to apply-from-list is real in every product where it was checked, but
the exact keys differ and none of them match each other.** Grammarly: Tab to the
suggestion, Enter/Space to accept. VS Code: Ctrl+. (Cmd+. on Mac) opens the fix menu at
the cursor; there is no panel-row keystroke that applies without first navigating to the
code. JetBrains: Alt+Enter, claimed (not independently re-verified) to work from inside
the Problems tool window itself without first jumping to the editor — if true, the one
case in this survey where the list row and the apply keystroke are the same place.

**Bulk "fix all" is common but never universal, and is more often "fix all of this
category" than "fix everything in the document."** Confirmed whole-document bulk verbs:
Google Docs "Accept all"/"Ignore all," Word Track Changes "Accept All"/"Reject All,"
Grammarly's paid "Accept all" (with an unconfirmed, possibly-alarming "no undo" claim
attached to it by third parties, not the vendor). Confirmed CATEGORY-scoped bulk:
Ulysses' "at once or per category." Confirmed NO bulk button at all, by design: InDesign
Preflight, axe DevTools (each finding is presented as needing individual human
judgment). Figma's "Replace fonts" is bulk in the sense that one click applies every
row, but each row's answer had to be individually configured first — a bulk-apply
button acting on writer-chosen-per-row data, not on tool-computed-identical suggestions.

**Undo, where confirmed, is nearly always "whatever Ctrl+Z already does in this editor"
— it is not a bespoke mechanism.** No vendor documentation surveyed this pass describes
a SEPARATE, dedicated "undo this applied fix" control distinct from the host document's
ordinary undo stack, with one apparent exception (Grammarly's paid "Accept all," per
unconfirmed third-party claims of irreversibility) and one genuine different-in-kind
exception by design: GitHub's suggestion-batches, where "undo" is a commit revert, native
to the medium rather than an in-app history entry, because the applied fix already left
the ephemeral-edit world and became a permanent, attributed unit of version history.

**A row with no available fix is distinguished from one with a fix inconsistently, and
sometimes not at all.** Word's Accessibility Checker only shows the Recommended Actions
dropdown-arrow when an action genuinely exists, so a fixable row is visibly different
from a "read this and go do it yourself" row (a real, working example of the
distinction the brief asked about). VS Code's Problems panel, by contrast, is on record
(GitHub issue #135366, an open, unresolved request as of this pass) as NOT indicating,
anywhere in the panel, which rows have a Quick Fix at all — the only way to find out is
to visit each one and wait for the lightbulb. InDesign Preflight and axe DevTools avoid
the question entirely by never offering a fix action on ANY row, so there is nothing to
visually distinguish.

---

## Two structural boundaries that explain most of the variation above

1. **Whether the finding has exactly one obviously-correct fix, or several plausible
   ones.** A misspelled word usually has one dominant correction — hence a plain
   Accept/click-the-text button (Word, Docs, Grammarly, ProWritingAid). An accessibility
   or compiler issue often has several structurally different valid remedies — hence a
   menu, invoked either automatically (Word Accessibility Checker's Recommended
   Actions dropdown) or on demand (VS Code's Quick Fix lightbulb, JetBrains' Alt+Enter,
   LibreOffice's Fix button). This single distinction is the best explanation this pass
   found for why some tools show a button and others show a menu.
2. **Whether the checker itself trusts its own finding enough to also hand over an
   answer.** Spelling and grammar checkers act as if they know the answer, so they offer
   one. Colour-contrast checkers, print-production preflight, and (per its own
   documented 40% detection ceiling) automated accessibility auditing generally do not
   — they are built to be conservative about false confidence, and their vendors say so
   in their own documentation. The apply-from-list affordance, where it is missing, is
   missing on purpose, not by omission.
