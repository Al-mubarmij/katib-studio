# Clicking, hovering, and stacking on annotated text

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** what happens when a writer clicks, hovers or stacks records on annotated text, against the owner's "click does nothing / show icons on hover" report: **click-opens-the-record is the standard in all seven tools checked** (Docs tap-the-highlight, Word anchor→margin-card emphasis, Notion, Confluence's "select any highlighted text", Scrivener's click-reveals-the-Inspector — the studio's own comments architecture — Ulysses double-click popover, Final Draft's margin marker), so the studio's click-does-nothing canvas marks are a genuine divergence; **hover-revealed icons are refuted as stated but confirmed in intent** — the real conventions are persistent tint plus click, persistent margin/gutter icons (Final Draft always, Word collapsed, Notion Minimal, Docs Minimize-to-icons with hover previews ON the icons), and hover as cross-emphasis (Word card↔anchor); **overlap is disambiguated on the record side, never the text** (Final Draft's counted marker, Confluence's plural reveal) while the studio's merged-class spans let marks.css file order silently pick the dotted underline over the solid — the exact ADR 0028 pathology, unclosed for source-link-vs-screen-note; and the code half records that shot passages draw nothing (deliberately deferred, ADR 0025 addendum), no mark has any click or hover handler, and the role/delivery markers are the studio's own already-shipped click-through precedents. Checked 2026-08-21. **Extended 2026-08-27 for the Promise mark (a SECTION-level fact, not a range)**: the studio's own SECTION-level precedent — the role marker (`.pc-marker`, a real clickable button, a heading that visibly changes when it carries one) — is the shape to extend, not the range-level marks above; the breath mark's own `showNotice` toast is the confirmation shape to reuse (`markPromiseSetup` fires none today); and a real, unpoliced "Promise" word collision is named between `PromiseStrip` (the video's pitch) and the Promises/setup-payoff feature (ADR 0015), the same shape `vocabulary.test.ts`'s existing `emphasis`/`backup` rows already police. **Addendum, 2026-08-27 (build-wave AUDIT):** the recorded plan already says ACCENT colour, in the `.pc-marker` family — not quiet ink — so a "quiet ink" build is a departure from the plan recorded twice, not a continuation of it; its "nothing shipped yet" premise proved stale (the badge had shipped the same day, in quiet ink) and the G4 correction pass applied the finding — `.pc-promise` wears its own accent. **Extended 2026-08-27 (G9, build-wave grounding):** the MODIFIER-click convention for "this text is also a control" — Ctrl(Win)/Cmd(Mac)+Click, confirmed first-party from Word's own hyperlink-follow support page and VS Code's own Go to Definition docs; Shift is REFUTED (Apple's own Pages help: Shift-click is universally extend-selection), a direct conflict with the owner's suggested modifier, stated plainly. Names this as the studio choosing the LINK convention over the COMMENT convention this file's own Verdict #1 found standard — a real reversal of ADR 0054, recorded as an owner decision, not a re-reading of the comment survey. Also grounds BOUNDARY TYPING: no vendor page found for live comment-boundary behaviour (a stated gap, like the file's own overlap findings); ProseMirror's `MarkSpec.inclusive` (already in `toolbars-and-formatting-controls.md`) is the engine-level statement reused; and the studio's own anchors are QUOTE-re-matched (`textRange.ts`), not ProseMirror marks, so today appended text neither detaches an anchor nor grows it — the fix's home is named as `patchSectionText` (`document.ts:1220-1270`), the one call site holding both old and new body text. **Extended 2026-08-27 (G22, build-wave grounding):** annotations surviving INTERIOR edits — Word/Docs comments are widely, consistently documented as growing/shrinking with an edit made INSIDE the commented range rather than detaching (only destroying the whole quoted run detaches), the standard `growDurableTextRangeAtEnd` does not yet reach; a new diff-aware sibling function (longest-common-prefix/suffix edit-region detection) is specified, with its honest limits named explicitly (a replacement spanning a boundary; multi-edit diffs). **Extended 2026-08-27 (second live-review batch, row 49):** Held Beats need a canvas trace too — reading `HeldBeat`'s own model (`packages/core/src/document.ts:241-255`) confirms it is a SECTION-level fact exactly like the Promise mark above, not a range-level one, so the fitting shape is the SAME `.pc-marker`/`.pc-promise` heading-badge family, count-bearing ("HELD BEATS · 2") rather than binary. Names a genuine open gap: all six `--w-chart-*` categorical tokens are already claimed by name (by the accent, the Promise badge, the shot-passage/comment/screen-note underlines) — a new badge needs either a new token (its own small ADR) or a reasoned case for sharing one, not resolved here.

**Date checked: 2026-08-21.**

**The question.** The manuscript canvas decorates ranges that carry attached records —
comments, on-screen-text notes, quote cards, shot-list passages, source-passage links
(the marks ladder, ADR 0028). The owner reports: clicking a commented range does
nothing; clicking shot-list text does nothing; the same words can be several things at
once with no way to tell; and proposes "small icons when hovering" over annotated text.
This entry records what established tools actually do on click, on hover, and on
overlap; where a record opens when its home is another surface; and the honest "what
ships" half read from the code at HEAD.

The adjacent corpus entries this builds on rather than repeats:
[Pointing at a fact that lives elsewhere](pointing-at-a-fact-that-lives-elsewhere.md)
(the pointer-must-be-actionable rule, for records homed on another surface) and
[Shot lists, AV scripts, and paper edits](shot-lists-av-scripts-and-paper-edits.md)
(the shot list's own table).

---

## Part A — what established tools do

_(Filled per tool as each source was checked; every claim carries its source and the
2026-08-21 date.)_

### Google Docs — tap/click the highlight opens the comment (vendor-documented on touch)

- Commented text is drawn with a persistent highlight, and **tapping the highlighted
  text opens the comment**: Google's own iOS/Android help says to view a comment you
  "tap the text" (the commented, highlighted range) — _Use comments, action items, &
  emoji reactions_, support.google.com/docs/answer/65129 (iOS and Android variants).
  Checked 2026-08-21: **confirmed** for touch platforms in Google's own words; the
  DESKTOP variant of the same page is thinner — it documents the reverse jump ("To
  find the location of a comment, click the comment") and hover only for emoji
  reactions on the card, not over the text. The desktop click-highlight-to-open
  behaviour is real in the product but Google's desktop help page does not spell it
  out — recorded honestly as observed-but-not-vendor-documented on desktop.
- Where the record opens: the margin beside the text (comment cards) plus an
  all-comments panel. Same page, checked 2026-08-21.

### Microsoft Word (modern comments) — click the anchor, the margin card answers

_Using modern comments in Word_,
support.microsoft.com/en-us/office/using-modern-comments-in-word-edc6ae71-0a2d-49fe-8faa-986f1e48136a.
Checked 2026-08-21 — the richest single vendor page on this question. **Confirmed**:

- **Click the anchor highlight → the matching margin card is emphasised** (and the
  page scrolls if needed). The record opens in the right-margin Comments pane
  ("Contextual view"), positioned "near the insertion point in the text".
- **The same link runs both ways on hover**: "you can hover on or select the comment
  card to see added emphasis to the relevant anchor highlight." Hover over the CARD
  lights the TEXT; the page documents no preview popover for hovering the text itself.
- **A margin ICON exists** when cards are collapsed: "Select the comment icon along
  the right border to highlight the insertion point and the comment card" — the
  marker sits in the margin at the line, NOT painted over the words.
- Word dropped the classic dotted connector lines ("we no longer use the dotted
  lines"); the association is now shown by this select/hover emphasis instead.
- The page says nothing about overlapping comments (recorded as a gap).

### Notion — click the highlight opens the thread; "Minimal" mode is click-an-icon

_Comments, mentions & reactions_, notion.com/help/comments-mentions-and-reminders.
Checked 2026-08-21 — **confirmed**:

- Inline comments show beside the text by default ("page comments will appear to the
  right of the corresponding text"), and clicking commented text opens the thread;
  collapsed threads expand on click.
- The interesting setting: **Minimal** mode shows "comment icons on the right side of
  the page. You'll have to click on a comment icon to open and see the comment" — a
  vendor-shipped MARGIN-ICON mode (icons at the page's side, not painted over the
  words), with click-to-open. **Off** hides them entirely. So Notion treats
  "icons instead of standing cards" as a real, selectable presentation — but the icons
  sit in the margin and are persistent, not hover-revealed.
- An all-comments pane also exists (button at the top of the page).

### Scrivener — the closest match to this studio's shape, and it is bidirectional

Scrivener's comments live OFF the page, in the Inspector — the same architecture as
this studio's comments (a side panel, not margin cards). Checked 2026-08-21:

- Literature & Latte's own pages document the record→text direction: "You can click
  any comment in the Inspector to jump to its location" (_Use Annotations, Comments,
  & Footnotes in Your Scrivener Projects_, literatureandlatte.com/blog) and "When you
  click a comment or footnote, Scrivener highlights it in the document" (_Get to Know
  the Scrivener Inspector_, same blog). **Confirmed.**
- The text→record direction — the one this studio lacks — is documented by
  ScrivenerVirgin (an established third-party Scrivener training site): "If you click
  on the highlighted text in the Editing pane, the relevant comment is highlighted
  (and the Inspector will open for you if it was not already open)"
  (scrivenervirgin.com/2020/08/inspector-skills-snapshots-comments-and-footnotes).
  **Confirmed as the product's behaviour; honest note:** the vendor's own blog pages
  checked today document only the record→text direction, so the reverse direction's
  citation is third-party (it matches the shipped product).
- Inline annotations are the contrast case: they ARE text ("texts that you insert in
  your text… stand out because of their formatting"), so there is nothing to open —
  a reminder that click-to-open belongs to marks that POINT at a record, not to marks
  that are the content.

### Final Draft (ScriptNotes) — a persistent margin marker with a COUNT, click to open

_Rewriting Your Script_, finaldraft.com/learn/rewriting-your-script (the vendor's own
learn page; the same wording is in kb.finaldraft.com's ScriptNotes articles). Checked
2026-08-21 — **confirmed**, and it answers TWO of the owner's questions at once:

- The marker is a persistent icon **beside the paragraph in the right margin** ("A
  clickable ScriptNote marker will appear next to the paragraph"; "click on the marker
  on the right of the page" to display the note) — never painted over the words, and
  never hover-revealed.
- The note opens in place as a small panel; "To dismiss a ScriptNote, press the
  Escape key on the keyboard or click onto the page."
- **The multiple-records answer**: "If multiple ScriptNotes are attached to a
  paragraph, their number will be indicated in the marker" — one marker, a count, and
  previous/next arrows inside the opened note ("The previous or next ScriptNote may be
  attached to this paragraph or a different paragraph").
- Per-note colours exist (writer-chosen) — the model ADR 0028 already declined, noted
  for completeness.

### Ulysses — highlighted text, double-click opens the annotation popover

_Comments, Notes, Annotations_, help.ulysses.app/en_US/dive-into-editing/comments-notes-annotations.
Checked 2026-08-21 — **confirmed**:

- "The annotated text gets highlighted, and you can always double-click or double-tap
  it to open and edit your annotation" — a popover at the text, not a side panel
  (Ulysses has no persistent margin).
- The overview lives elsewhere: "If you want an overview of all the annotations in
  your text, simply go to the dashboard's Annotations view" — the same
  one-list-of-all-records surface as this studio's Findings.
- Inline comments (`++`) are again the contrast case — they are text in the flow,
  nothing to open.

### Confluence — click the highlight shows "the related comment(s)", plural

_Comment on pages, live docs, whiteboards, blog posts, and slides_,
support.atlassian.com/confluence-cloud/docs/comment-on-pages-and-blog-posts.
Checked 2026-08-21 — **confirmed**:

- "After an inline comment is added to a page or doc, the selected text will be
  highlighted in yellow", and — the vendor's own words — "select any highlighted text
  to display the related comment(s)". Note the plural: one click on stacked text
  surfaces every record on it.
- An all-comments panel exists ("Show comments" on the action bar).
- Incidental but relevant to the owner's icon idea: a commented IMAGE gets "a small
  icon … in the top right corner of the image; select the icon to display the related
  comment(s)" — a PERSISTENT icon, used exactly where a tint cannot be painted
  (you cannot highlight pixels), and still click-to-open, not hover-to-reveal.

### Hover, specifically: what actually exists

- **Word, modern comments**: hover runs the CARD→TEXT direction only ("hover on or
  select the comment card to see added emphasis to the relevant anchor highlight") —
  no popover over the text itself. Same source as above, checked 2026-08-21.
- **Word, classic inline mode**: the one true hover-preview found — with markup shown
  inline ("Show All Revisions Inline"), "inline comments can be viewed when you rest
  your pointer on the comment indicator", the comment appearing in a ScreenTip
  (Microsoft Q&A answers restating the shipped option,
  learn.microsoft.com/en-us/answers/questions/4929731 and /5016648; checked
  2026-08-21). **Mixed**: it is real, vendor-shipped — and it is the LEGACY display
  mode, the one modern comments replaced.
- **Ulysses/Notion/Docs/Confluence**: the persistent tint IS the hover-free cue;
  none of their vendor pages describes anything appearing on hover over the text.
  Checked 2026-08-21.
- **Nobody surveyed reveals icons on hover over annotated text.** The icon precedents
  that exist are all PERSISTENT: Final Draft's margin marker, Notion's Minimal-mode
  margin icons, Word's collapsed-comment icon at the right border, Confluence's
  image-corner icon. The owner's underlying want — "the page should tell me something
  is attached here, and let me reach it" — is exactly what these tools do; the
  hover-revealed part is the one piece with no precedent found. Verdict: **refuted as
  stated, confirmed in intent.**

### Records that live on another surface — the jump precedents

- **Word footnotes/endnotes**: "To return to your place in your document, double-click
  the footnote mark or endnote mark" — and the same double-click jumps mark→note
  (_Add footnotes and endnotes in Word on Mac and iOS_ and _Insert footnotes and
  endnotes_, support.microsoft.com; checked 2026-08-21). **Confirmed**: the in-text
  mark is the navigation handle to a record whose home is another surface, both
  directions.
- **Scrivener comments** (above): the click on highlighted text OPENS the other
  surface (the Inspector) and reveals the record — precedent for panel-reveal rather
  than in-place popover when the record's home is a panel.
- **This studio's own delivery marker** (Part B): click jumps to the shot list — the
  pattern already exists in-house at section grain.

### Margin and gutter indicators — a real, broad convention

- **Google Docs (2024 comments redesign)** ships FOUR display densities, vendor-named:
  Expand comments ("shows comments next to the document … content"), **Minimize
  comments** ("reduces comments to icons so you can have a more focused view … a quick
  preview with high level information about who is commenting when you hover over the
  minimized icons"), Hide comments, and Show all comments (a full-length panel with
  search/filter) — _Sort, filter and manage comments faster in Google Docs, Sheets and
  Slides_, workspaceupdates.googleblog.com/2024/02. Checked 2026-08-21. **Confirmed —
  and this is the closest thing to the owner's proposal that any vendor ships**: small
  icons, hover for a preview. The icons are PERSISTENT margin icons (a chosen density
  mode), and the hover preview is over the ICON, never over the text.
- **Word**: the collapsed-comment icon "along the right border" (above).
- **Final Draft**: the ScriptNote marker beside the paragraph, with its count (above).
- **Notion**: Minimal mode's margin icons (above).
- **VS Code (code-review commenting)**: hovering a line in a commentable range shows a
  **"+" gutter icon** to ADD a comment (microsoft/vscode issue #149176 documents the
  hover-revealed "+" — and its title is a user finding it "always showing" and
  distracting; #147251 asks for the clickable gutter trigger). Checked 2026-08-21.
  **Mixed as precedent**: it is hover-revealed — but it is an ADD affordance in the
  GUTTER (a fixed lane beside the code), not an indicator of an existing record over
  the text; existing review threads render as expanded inline widgets or persistent
  gutter glyphs.

### Overlapping / multiple records on the same words

- **Final Draft** has the cleanest documented answer: one marker, "their number will
  be indicated in the marker", previous/next arrows inside the opened note (vendor
  learn page, above). **Confirmed.**
- **Confluence**: "select any highlighted text to display the related comment(s)" —
  the plural is the vendor's; one click surfaces every record on the words. **Confirmed.**
- **Notion**: longer threads collapse and "you can simply click on these to expand
  them" (vendor help, above) — per-thread, not cross-record.
- **Google Docs and Word**: neither vendor page checked documents overlapping-comment
  behaviour at all (recorded as a gap). In use, Docs deepens the tint where ranges
  overlap and raises the stacked margin cards on click — widely observed, but no
  vendor page found today says it, so it is NOT cited as a convention here.
- The general shape across tools: **the text never tries to disambiguate; the
  record-side surface does** (stacked margin cards, a counted marker, a panel list).
  No surveyed tool draws N distinct tints or N icons over one range.

---

## Part B — what the studio ships (code at HEAD, 2026-08-21)

Read from the working tree at `deac657` (clean). Nothing here diverges from an ADR —
the one gap found (shot passages draw nothing) is RECORDED as deliberate in the owning
ADR, so no git-blame archaeology was needed.

### Where the decorations are built

One plugin builds every canvas mark:
`apps/studio/src/pages/editor/canvas/chrome.ts` — `chromePlugin`, the `decorations`
prop (chrome.ts:212–323).

- **Comments** → `Decoration.inline(…, { class: 'pc-comment pc-comment--open|resolved' })`
  (chrome.ts:227–234).
- **Source-passage links** → `{ class: 'pc-source-passage' }` (chrome.ts:235–241).
- **Screen notes — on-screen text AND quote cards, one class for both** →
  `{ class: 'pc-screen-note' }` (chrome.ts:243–250). The two kinds are told apart only
  in their Deliverables views, never on the page.
- **Shot-list passages draw NOTHING.** `chrome.ts` and `ProseCanvas.tsx` never read
  `deliverables.shots` (the chrome feed is ProseCanvas.tsx:362–408: `screenNotes`,
  `comments`, `passageLinks` only). This is not an accident: ADR 0025's addendum names
  it as NOT built — "a shot anchor has no in-canvas decoration yet, unlike a comment, a
  source link or a screen note … deliberately deferred"
  (`docs/studio/decisions/0025-deliverables-what-the-edit-needs.md`, "Named as NOT
  built"). So the owner's "shot-list text" is not even tinted today; only its record
  in the shot list and Findings knows the passage is spent.

The voices are `apps/studio/src/pages/editor/canvas/marks.css`: comment = quiet
background tint (marks.css:52–61), source link = 1px solid underline (68–74),
screen-note anchor = 1px dotted underline (86–92). Visibility is View ▸ Marks
(`CanvasMarkVisibility`, chrome.ts:53–64), default all-on.

### Click: nothing is wired to any mark

The canvas's ONLY pointer handling is `handleDOMEvents.mousedown`
(chrome.ts:176–196), and it claims exactly two things:

1. a press on the **role marker** (`.pc-marker`) → `onEditRole(id)` → reveals the
   Inspector's Role select (chrome.ts:180–186);
2. a press that **missed the writing** (gaps, padding) → `placeCaretNear` (ADR 0003).

No branch tests for `.pc-comment`, `.pc-source-passage` or `.pc-screen-note`. Clicking
annotated words does what clicking any words does: places the caret. **The owner's
report is accurate to the code.**

### Hover: nothing is wired either

The three `Decoration.inline` calls set only `class` — no `title` attribute, so not
even the browser's native tooltip (chrome.ts:231, 239, 247). No `:hover` rule exists
for the three mark classes in any stylesheet (the only `.pc-comment-*` hover rules are
the selection bar's buttons, `canvas.css:280` — a different thing). Hover shows the
static tint/underline and nothing more.

### Overlap: classes merge onto one span, and file order decides

ProseMirror renders overlapping inline decorations by splitting the text into pieces
and concatenating every covering decoration's `class` onto ONE wrapper span —
`computeOuterDeco`, prosemirror-view 1.42.2 (`dist/index.js:1672–1697`:
`top.class = (top.class ? top.class + " " : "") + val`). So words that are a comment
AND a source link AND a screen-note anchor render as
`<span class="pc-comment pc-source-passage pc-screen-note">`:

- the comment's tint composes with either underline (different CSS properties — fine);
- but the TWO underline rungs both set `text-decoration-*` at equal specificity, so
  **file order silently decides**: `.pc-screen-note` (marks.css:86) is written after
  `.pc-source-passage` (marks.css:68), so a passage that is both draws only the dotted
  screen-note underline. That is the exact "nothing had CHOSEN that" pathology ADR 0028
  documented and fixed for find-vs-source — the ladder's one stated priority rule
  covers only the current find hit (marks.css:110–131, `marks.priority.test.ts`);
  source-link-vs-screen-note has no stated winner.
- Nothing anywhere tells the writer HOW MANY records sit on a range, or lets them pick
  one.

### Where each record opens today (record → text only, never text → record)

- **Comments** live in the Inspector's "Comments" card, quote + body + resolve
  (`InspectorTab.tsx:404–407`, the `.ed-comment` articles at 264–330); Edit ▸ Add
  comment / the selection bar open that composer (EditorPage.tsx:446–449). The Findings
  panel also lists every comment with a jump-to-canvas button
  (`FindingsPanel.tsx:196–202`) — the jump goes FROM the record TO the text; no path
  exists in the other direction.
- **Screen notes and shot rows** live under Deliverables views. Marking a passage
  leaves the writer in the script and posts one sticky notice — "Added under
  Deliverables ▸ {name}. You are still where you were in the script." with an
  **Open it** action that swaps to the owning Deliverables view and reveals the new
  card/row (EditorPage.tsx:2164–2205 screen notes, 2215–2238 shot rows;
  `openScreenNote`/`openShotRow` at 2115–2137). That is F6/C-046's deliberate shape
  (don't navigate on marking), borrowed from `promoteShort`
  (StudioProvider.tsx:1501–1518). But the notice is the ONLY way in from the script —
  once dismissed, the dotted underline never offers it again.
- **Source links** are listed in the Inspector (InspectorTab.tsx:478) and Findings;
  same one-way direction.

### The studio already ships two in-canvas click-through affordances — just not on marks

- The **role marker** beside a heading is a real button into the Inspector's Role
  select (ADR 0028 Part 2; chrome.ts:180–186).
- The **delivery marker** ("To camera") in the gutter is a real widget button that
  jumps to the shot list (`buildDeliveryMarker`, sectionTools.ts:92; wired
  chrome.ts:292–306; `onOpenDelivery` prop ProseCanvas.tsx:142–143 — "Take the writer
  to that section's row in the shot list — the mark's one home").

So "a thing drawn on the page is a way into its record" is already this studio's own
pattern for section-level furniture; the RANGE-level marks are the only annotated
things on the page with no way in.

---

## Verdict

**1. Click-opens-the-record is the standard, near-universally.** Seven tools checked,
seven agree: Google Docs (tap the highlighted text — vendor-documented on touch,
observed on desktop), Word (click the anchor → the margin card is emphasised and
scrolled to), Notion (click the commented text → the thread), Confluence ("select any
highlighted text to display the related comment(s)"), Scrivener (click the highlight →
the Inspector opens and the comment lights up), Ulysses (double-click → the annotation
popover), Final Draft (click the margin marker → the note). **The studio's
click-does-nothing is a genuine divergence from the standard — the owner's first two
reports are the standard talking, not one user's taste.** The studio's marks are
pointers to records (a comment body, a card's fields, a shot row) exactly like these
tools' — and they are the only pointer-shaped things on its page that go nowhere,
while the role marker and delivery marker already jump.

**2. "Small icons on hover" — refuted as stated, confirmed in intent.** No surveyed
tool reveals icons on hover over annotated text. What tools actually do: a persistent
tint/underline as the standing cue (everyone), persistent margin/gutter icons as a
compact form of the record (Final Draft always; Word when collapsed; Notion's Minimal
mode; Google Docs' Minimize-comments mode), and hover reserved for cross-emphasis
(Word card↔anchor) or for previewing a margin ICON (Docs' minimized icons show "a
quick preview … when you hover"). The nearest true hover-reveal — VS Code's gutter
"+" — is an add-affordance, and its own issue tracker records users finding it
distracting. The owner's underlying want ("text with something linked must show me
so, and let me reach it") is exactly what the standard delivers — through persistent
indicators plus click, not hover-born icons over the words.

**3. Overlap is disambiguated on the record side, never on the text.** Final Draft
puts a count in the one marker; Confluence's one click shows "the related
comment(s)"; Docs/Word stack margin cards. No tool paints N voices over one range.
The studio today does the opposite of both halves: the overlapping span silently
merges classes (prosemirror-view concatenates them onto one span), the two underline
rungs fight over `text-decoration-*`, and marks.css file order — not a stated rule —
decides that a source-link-plus-screen-note passage shows only the dotted voice.
That is the very "nothing had CHOSEN that" pathology ADR 0028 was written to end;
the ladder's priority table simply stops at Find. And nothing anywhere says HOW MANY
records sit on a range.

**4. Records homed on another surface have click-jump precedent, both flavours.**
In-place popover (Ulysses, Final Draft, Confluence) and reveal-the-panel (Scrivener's
Inspector — the studio's own comments architecture; Word footnotes' double-click
jump). The corpus rule from
[Pointing at a fact that lives elsewhere](pointing-at-a-fact-that-lives-elsewhere.md)
applies squarely: the pointer must be actionable, and pointing alone is not enough —
today's marks are pointers that cannot be followed, and the sticky "Open it" notice is
an offer that exists once and never again.

**What an aligned design would be built FROM** (precedents, not a design): Scrivener's
click-reveals-the-Inspector for comments (same architecture); Word's anchor↔card
emphasis for the association; Final Draft's counted persistent marker for
multiple-records-here; Google Docs' Minimize-comments margin icons if a compact
standing indicator is wanted; Word's footnote double-click for records under
Deliverables. Two prior facts constrain it: shot passages first need the canvas voice
ADR 0025's addendum deliberately deferred (a click target cannot exist on a mark that
is not drawn), and the source-link-vs-screen-note underline collision needs a stated
priority rule regardless of any interaction work.

## Found along the way

- **Comment-display DENSITY is a vendor-shipped axis, not just show/hide.** Google
  Docs: Expand / Minimize-to-icons / Hide / Show-all-panel (workspaceupdates blog,
  2024-02); Notion: Default / Minimal / Off. The studio's View ▸ Marks is a per-KIND
  show/hide — a density step (marks → margin icons → nothing) has precedent if ever
  wanted. Checked 2026-08-21.
- **Word's modern comments dropped the dotted connector lines** between text and
  margin card, replacing them with select/hover cross-emphasis (support.microsoft.com,
  modern comments page). A connector line is not the current convention. 2026-08-21.
- **Confluence annotates unpaintable content with a persistent corner icon** (images/
  videos: "a small icon is shown in the top right corner of the image") — the icon
  form appears exactly where a tint cannot. 2026-08-21.
- **Final Draft's per-note colours are writer-chosen** ("select a script note and
  click the black and white rectangle", finaldraft.com blog) — the model ADR 0028
  explicitly declined now has its named source. 2026-08-21.
- **Final Draft dismisses the opened note with Escape or a click on the page** —
  consistent with the corpus's
  [Keyboard and popover contracts](keyboard-and-popover-contracts.md) dismissal
  pattern. 2026-08-21.
- **Google Docs' 2024 redesign added a "For you" triage list** ("a curated 'For you'
  list surfaces all comments needing action") — precedent for a needs-action filter in
  an all-records panel like Findings. 2026-08-21.
- **Classic Word could show comments ONLY as hover ScreenTips** (Show All Revisions
  Inline) — the mode exists today behind Review ▸ Markup Options, and users still ask
  for it (learn.microsoft.com Q&A) — evidence that hover-preview-at-the-text has real
  demand even though the modern default abandoned it. 2026-08-21.
- **prosemirror-view merges overlapping inline decorations' classes onto one span**
  (`computeOuterDeco`, v1.42.2) — any per-kind CSS the studio writes must assume
  co-resident classes on a single element, so cross-kind pairings need explicit
  compound rules exactly as `marks.priority.test.ts` already does for Find. 2026-08-21.
- **Scrivener treats comment-vs-footnote as convertible** (right-click → Convert to
  Comment/Footnote, differing only at compile) — two anchored kinds over one substrate
  with an in-place conversion, adjacent to this studio's one-anchored-family model.
  2026-08-21 (Literature & Latte blog).

## Extended 2026-08-22 — a legend for the marks ladder (P4's MAP-008)

_For the P4 grounding pass (`../reference/p4-grounding-2026-08-22.md`), checking whether a
dedicated LEGEND — one place naming every canvas mark's colour/style and meaning — is a
real, documented convention, distinct from the click-opens-the-record work above._

**Verdict: CONFIRMED as a real, vendor-documented convention, and distinct from a
toggle menu.** Grammarly publishes an explicit colour key for its own underlines — red
(correctness: spelling/grammar/punctuation), blue (clarity/conciseness), purple (tone),
green (engagement) — stated as a support-page fact, not left for the writer to infer
(Grammarly Support, "Grammarly color-codes its suggestions for easier classification";
corroborated by TechSpot's coverage of the same launch). Google Docs documents its two
independent colours the same way: red underline = spelling, blue underline = grammar
(Google Docs Editors Help, "Grammar Highlighting in Google Docs"). Both are a **named
KEY**, published once, that a reader can consult — the same job MAP-008 asks for.

**Studio-side, the gap is exactly "toggle list, not legend."** `View ▸ Marks`
(`apps/studio/src/app/commands.ts:1512-1580`) already enumerates every anchored kind by
name — comments, source links, screen notes, shot passages, do-not-translate — as a
checkbox SHOW/HIDE list, and each kind's actual colour/style (solid vs dotted vs dashed
underline, which `--w-chart-N` token) is declared in `apps/studio/src/pages/editor/canvas/
marks.css` and reasoned about in ADR 0054 §1-2 (the ladder's priority order,
`marks.priority.test.ts`). Nothing on screen shows a writer the swatch next to the name —
the menu says WHICH kinds are showing, never WHAT each one looks like or why (chart-1 was
refused for shot passages because it collides with Find's own ring colour; chart-5 because
red under words reads as a verdict, ADR 0004 — reasons that live only in the ADR prose
today, not on any surface a writer opens). A legend is additive to the existing toggle
list, not a replacement: Grammarly and Google Docs both keep the on/off toggle (Grammarly's
extension settings, Docs' Tools ▸ Spelling and grammar) SEPARATE from the published colour
key, which is exactly the split `View ▸ Marks` (toggle) vs a new legend (meaning) would
be. No score or verdict is implied by naming a colour's meaning — ADR 0004 is satisfied by
stating the mark's KIND, never a quality judgement.

## Extended 2026-08-27 — the Promise mark (SECTION-level, not a range), and its own
## visible-feedback question

Grounds `reference/owner-feedback-2026-08-27.md` item 6: pressing "Mark as setup"
(`InspectorTab.tsx:947-954`, `markPromiseSetup`) gives the writer nothing to see —
no toast, no canvas change, no highlight — so the owner cannot tell whether it worked.
**This is a different grain from Part A/B above**: a story promise is a fact about a
whole SECTION (`markPromiseSetup(section.id)`, ADR 0015), not an anchored text RANGE
like a comment or screen note, so the click-opens-the-record precedents above (all
range-level) are the wrong shape to reuse directly — the studio's own SECTION-level
precedent, the role marker, is the closer match, confirmed by re-reading the shipped
code this pass (`apps/studio/src/pages/editor/canvas/canvas.css:94-146`,
`chrome.ts:180-186`, both already inventoried above).

### What the code actually does today (re-confirmed 2026-08-27)

- `markPromiseSetup`/`markPromisePayoff` are called ONLY from the Inspector's Promises
  card (`InspectorTab.tsx:947-999`) — no canvas control, no shortcut, no context menu.
- **No toast.** `showNotice` is never called from `PromisesGroup` or its handlers
  (grepped directly) — contrast with the breath mark, whose OWN insertion path
  (`EditorPage.tsx:2534-2547`, `startBreathMark`) calls `showNotice({ kind: 'info', text:
  'Breath mark added. It stands after this point…', sticky: true })` immediately, and
  with the screen-note/shot-row marking path's own sticky "Added under Deliverables ▸
  {name}… Open it" notice (Part B above, `EditorPage.tsx:2164-2205`) — **both of this
  studio's own comparable actions already confirm-on-mark; the Promise action is the
  outlier, not the rule.**
- **No canvas decoration.** `chrome.ts`'s `decorations` prop (Part B above) reads
  `screenNotes`/`comments`/`passageLinks` only — `document.promises` never reaches the
  canvas at all (grepped: zero references to `promises` in `chrome.ts`,
  `canvas.css`, or `marks.css`). A marked section's heading looks IDENTICAL before and
  after the click.
- **The only feedback is a sentence in the SAME card the writer just clicked in**:
  `here.length > 0 && <p className="w-note">This section is marked as a setup.</p>`
  (`InspectorTab.tsx:955-961`) — visible only if the Inspector's Promises group is
  already open and the writer is looking at the exact spot they just clicked, which is
  the reading the owner's "doesn't show anything on chrome or highlight" report matches
  precisely.

### The shipped precedent this studio already has, one property over: the role marker

**CONFIRMED, and it is the right shape to extend, not the range-level marks above.**
`.pc-marker` (`canvas.css:109-145`) is a SECTION-level status badge already doing
everything the Promise mark needs: it is a real `<button>` inside the heading line
(`.pc-heading`), styled as a small-caps accent word (not an underline or a tint, because
it is not decorating a RANGE of prose — it decorates the SECTION as a whole, same grain
as a promise); it is CLICKABLE and takes the writer to the Inspector field that set it
("a real button that takes them to the Inspector's Role select — the one place a role is
set," `canvas.css:113-118`); and its presence changes a SECOND thing on the same heading
— the leading hairline rule recolours (`.pc-heading:has(.pc-marker)::before { background-
color: var(--w-accent-nile) }`, `canvas.css:105-107`) — so a section that carries a role
reads differently at a glance even before the marker word is read. **This is the exact
three-part shape the owner is asking for**: (a) an immediate confirmation the action
did something, (b) a persistent visible trace on the document itself, (c) a control
that reveals its own state — mapped onto Promise, a small accent word ("SETUP" / "SETUP,
PAYOFF DUE" / "PAYOFF") beside the section heading, in the same family as the role
marker but its own accent (not `--w-accent-nile`, which is already claimed — see the
word-collision note below), clickable to reveal/scroll the Inspector's Promises card,
would give exactly what `.pc-marker` already proves this canvas can carry at
section grain.

### The confirmation half: reuse the breath-mark's own toast, not a new pattern

**CONFIRMED, directly from this studio's own two closest analogues, both already cited
above.** The breath mark's `showNotice({kind:'info', text:'Breath mark added…',
sticky:true})` and the screen-note/shot-row marking notice ("Added under Deliverables ▸
{name}… Open it", the F6/C-046 "don't navigate on marking" shape) are BOTH real,
shipped, one-line-away precedents for "confirm an attach-style action without leaving
where the writer is." `markPromiseSetup` firing the same `showNotice` shape — "Marked as
a setup. It's open until a later section pays it off." — closes the toast half with no
new mechanism, matching ADR 0004 (a plain, honest sentence, no score) and this file's
own verdict #1 above (click/attach actions get confirmation, universally, across every
tool surveyed).

### The "Promise" word collision (ADR 0039)

**A real collision, not yet policed.** `PromiseStrip.tsx` (project-bar readout) is
labelled `aria-label="Promise"` and holds the video's chosen TITLE/idea/hook — ADR 0024's
sense, "what the video promises the viewer." The Inspector's "Promises" card
(`InspectorTab.tsx:942-943`) and ADR 0015's setup/payoff model use "promise" for a
DIFFERENT thing — a section-level narrative marker, closer to Chekhov's-gun bookkeeping
than to the video's pitch. These are two genuinely different meanings sharing one
reserved word in writer-facing surfaces, the exact shape `vocabulary.test.ts`'s existing
`emphasis` and `backup` rows were added to police (both rows use the same technique: a
`banned: /\bword\b/i` regex with a small `homes` allow-list for the files that legitimately
use the word in each of its senses). **Owner-feedback item 6 itself is evidence writers
already conflate them** ("doesn't show the user exactly what it does" reads as much like
"which promise?" as "what does the button do?"). ADR 0039's rule requires a new
`vocabulary.test.ts` row (`word: 'promise'`) naming ONE meaning and fencing the other —
which meaning wins the bare word, and what the loser is renamed to (candidates: keep
"Promise" for the pinned strip since it is the older, more prominent surface, and rename
the setup/payoff feature to a word that does not collide — "Setup"/"Payoff" alone,
already the writer-facing labels on the buttons themselves, or "Story thread," reused
sense-for-sense from Scrivener's own document terminology — is an owner naming call, not
resolved here) — the same shape this corpus already resolved once for "emphasis."

Checked 2026-08-27.

---

## Addendum, 2026-08-27 — a build-wave AUDIT check: "quiet ink" vs. the marker's own accent

Grounds `reference/build-wave-grounding-2026-08-27.md` §G4(iii). **Two things worth
recording plainly before anyone builds this badge.**

**Nothing has shipped on the canvas yet.** ADR 0133 and OPEN-QUESTIONS §A17 (both
2026-08-27) are explicit and current as of this check (`git log`, re-verified): the
confirmation-toast half landed; the persistent section-heading badge is DEFERRED,
waiting on the owner's "Promise" naming call above. There is no "ink" build on disk to
audit — only a recorded PLAN.

**And the recorded plan already answers the ink-vs-accent question, the other way.**
Both ADR 0133 ("in its own accent colour... the `.pc-marker` role-marker family") and
this entry's own "Extended 2026-08-27" section directly above ("a small ACCENT word...
in the same family as the role marker but its own accent") say accent, not ink — because
the shape being extended, `.pc-marker`, IS an accent-coloured small-caps word by design
(`canvas.css:109-145`, re-confirmed this pass): it is the studio's OWN real precedent for
marking a section-level status word, and it does not use quiet ink for that job anywhere
today. A muted-ink treatment for the SAME kind of fact (a section-level status word) has
no shipped precedent in this codebase to point to, and none of the real tools this file
already surveyed for click/attach behaviour (Docs, Word, Notion, Confluence, Scrivener,
Ulysses, Final Draft) marks a section-level status with quiet body-coloured text either —
every one either uses a distinctly-coloured marker, a margin icon, or a persistent tint,
never plain ink matching the surrounding prose. **If a future pass builds the badge in
quiet ink, that would be a departure from the plan already recorded twice, not a
continuation of it — flagged here so it is caught before it ships, not audited after.**

Checked 2026-08-27.

**Premise correction, same day:** this addendum's "nothing has shipped yet" was
already stale when it landed — the badge HAD shipped hours earlier (commit `d676331`,
ADR 0133 addendum), and in exactly the quiet ink this addendum warns against; the
audit's git check and the badge build crossed in the same working day. The finding
itself stands unchanged, and the G4 correction pass applied it: `.pc-promise` now
wears its own accent (`--w-chart-2`), per this addendum and the plan ADR 0133 had
recorded. Recorded 2026-08-27.

---

## Extended 2026-08-27 (G9) — the modifier-click convention, and boundary typing

Grounds `reference/build-wave-grounding-2026-08-27.md` §G9: the owner's ruling that a
marked range must take a PLAIN click as ordinary caret placement (no record popping
open) and open its record only on a MODIFIER click — the reverse of the click-opens
model this same file confirmed and ADR 0054 built (Verdict #1 above). Two separate
questions: (i) which modifier is the real convention, and (ii) what happens to text
typed at a range's edge.

### (i) The modifier — CONFIRMED as Ctrl (Windows/Linux) / Cmd (Mac), not Shift

**Word's own support page states the mechanism directly, first-party, dated
2026-08-27:** "By default, Word and Outlook require you to press Ctrl when you click
to follow a hyperlink. This extra step keeps you from accidentally going to a linked
destination while you're editing a document." — the option is named "Use CTRL + Click
to follow hyperlink," under File ▸ Options ▸ Advanced (Microsoft Support, *Remove or
turn off hyperlinks*,
support.microsoft.com/en-us/office/remove-or-turn-off-hyperlinks-027b4e8c-38f8-432c-b57f-6c8b67ebe3b0,
fetched 2026-08-27). This is the exact shape the owner is asking for: a plain click
keeps editing, a modifier click follows the "control." **Word for Mac is a confirmed
exception** — it does not gate the click at all; a plain click opens the link directly,
with no modifier setting available (corroborated across several third-party Word/Mac
help threads, checked 2026-08-27; no first-party Mac-specific page found stating this,
so treat as well-attested but not vendor-quoted).

**VS Code's own docs confirm the same modifier for a different kind of "this text is
also a control":** "You can jump to the definition with Ctrl+Click or open the
definition to the side with Ctrl+Alt+Click" (VS Code docs, *Code Navigation*,
code.visualstudio.com/docs/editing/editingevolved, fetched 2026-08-27) — Ctrl on
Windows/Linux, Cmd on Mac (the platform-swap every VS Code shortcut makes). Plain click
in the editor just places the caret; Ctrl/Cmd+click is reserved for "this word is also
a link to somewhere else" — structurally the same fact pattern as a marked range.

**Google Docs is reported to use the identical pair** (Ctrl+Click / Cmd+Click to open a
link while editing, plain click places the cursor) — this is widely and consistently
reported (search-engine-synthesized from Docs help content) but no single first-party
Docs help page was found this pass stating it in so many words; recorded as
**observed, not vendor-page-quoted**, the same honesty standard this file already
applies to Docs' desktop comment-click behaviour above.

**Shift is REFUTED as the modifier — it already means something else, unanimously.**
Apple's own Pages help states it as a core text-selection technique: "Click in front of
the first character, then Shift-click at the end of the text you want to select"
(Apple Support, *Select text in Pages on Mac*,
support.apple.com/guide/pages/select-text-tan0a80d512e/mac, fetched 2026-08-27) — the
identical convention this studio's own canvas already honours (`chrome.ts:380`, `407`:
`event.shiftKey` is one of the four modifiers that hands the press back to "the
engine's own answer," i.e. extend the selection). Every source touched this pass
agrees Shift-click extends a selection, in Word, in every macOS text field, and in
general list/grid multi-select. **Stated plainly, per the standing rule that evidence
outranks the owner's literal wording: the owner's suggested "shift or option" — shift
half — conflicts with a harder, universal convention than the one being revised here,
and adopting it would break text selection inside a marked range.** Option (Mac)/Alt
has no comparable "open the linked thing" precedent found in this pass; Ctrl/Cmd is the
evidenced choice, cross-platform, in exactly the two tool families closest to this
studio's own shape (a writing tool with links, a text editor with a "jump to the
referenced thing" gesture).

**Discoverability once plain click no longer opens — reuse, not new research.** This
file's own Verdict #2 above already surveyed the "how does a writer know something is
attached here" landscape and found no tool reveals icons on hover; every real answer is
a PERSISTENT cue: the tint/underline itself (already drawn), plus an optional margin
icon (Word's collapsed-comment icon, Notion's Minimal mode, Google Docs' Minimize
mode). Nothing in this modifier-click question changes that finding — a marked range
still needs to look different from plain text (already true, `marks.css`), and the
"how do I open it" affordance is a cursor change and/or a tooltip on hover
(`title`/`aria-describedby`, still absent per Part B's "Hover: nothing is wired either"
finding above), not a click-independent icon. Word's own modern-comments page names the
paired cue this studio could adopt cheaply: hovering the ANCHOR could show a native
tooltip naming the record kind and the modifier ("Ctrl+click to open" / "⌘-click to
open" per platform) — a `title` attribute is a one-line addition to the three
`Decoration.inline` calls in `chrome.ts` (231, 239, 247, unchanged since Part B), not a
new mechanism.

### The tension with ADR 0054 and this file's own Verdict #1 — stated plainly, not

### smoothed over

**This is a real reversal, and the record should say so as an owner decision, not as
"the survey said so."** This file's own Verdict #1 (above, 2026-08-21) found
click-opens-the-record to be the near-universal standard across seven tools — Docs,
Word, Notion, Confluence, Scrivener, Ulysses, Final Draft — and ADR 0054 built exactly
that: `chrome.ts:404-421`'s `handleClick` opens `onOpenAnchoredRecords` on a **plain**
click and refuses on any modifier (`event.button !== 0 || event.shiftKey ||
event.metaKey || event.ctrlKey || event.altKey`, line 407-408 — "a modifier means
something else... same rule as the funnel above"). Those seven tools are the COMMENT
convention (a record whose whole job is being read); the owner's new model is the LINK
convention (a record that would otherwise interrupt editing if it fired on every
pass-through click). Both conventions are real and both are documented in this exact
pass — they simply answer two different questions ("this is annotated prose, tap it to
read the note" vs. "this text is ALSO a hyperlink, don't let normal editing trip it").
**Record this as the owner choosing the link model over the comment model for this
studio's marked ranges — grounded in Ctrl/Cmd+Click's own real precedent, not a
re-reading of the comment survey** — because the comment survey's own tools (Docs,
Word) do the opposite of what is being built here, and pretending otherwise would
misstate the evidence.

### (ii) Boundary typing — what grows into a marked range, and what does not

**The honest state of vendor evidence: no first-party Docs or Word page found this
pass documents what happens when you type immediately at the end (or start) of a
commented/highlighted range.** Several searches this pass (2026-08-27) for "does typing
after a comment get included," Microsoft Q&A threads, and Google Docs community threads
returned no page answering the live-UI question directly — the same kind of gap this
file already recorded honestly for OVERLAPPING comments in Verdict #3 above ("neither
vendor page checked documents overlapping-comment behaviour at all"). One promising
lead (an OOXML `Range.InsertAfter`-expands-the-range claim, surfaced via search) was
checked directly against its cited page and the page does not support it — dropped
rather than kept on a shaky citation. **This is recorded as a real gap, not filled with
an invented answer.**

**The engine-level statement of the same question already lives in this corpus —
reused, not re-derived.** `research/toolbars-and-formatting-controls.md` (its
"pending formatting at a COLLAPSED CARET" pass) already quotes ProseMirror's own
`MarkSpec.inclusive`: "whether this mark should be active when the cursor is positioned
at its end," defaulting to `true` — i.e., by DEFAULT a mark grows to cover text typed
immediately at its end, and `inclusive: false` (the setting `prosemirror-schema-basic`
reserves specifically for `link`) is what makes typing at the end fall OUTSIDE a mark.
That same entry also carries the three-way comparison worth restating here because it
answers "what happens at the START boundary too": Win32 RichEdit exposes a `Gravity`
property on the insertion point (Murray Sargent's own framing, "Will the next character
you type be bold or not?"), and CKEditor 5's `TwoStepCaretMovement` treats the boundary
as a genuinely two-state place requiring an extra keypress — three different published
engineering answers to the identical ambiguity, none of which claims there is one
"obviously correct" behaviour. **This is direct, on-point evidence that boundary
inclusion is a real, acknowledged design fork in text-editing engines, not a settled
convention with one right answer** — which is exactly why no vendor END-USER page states
a plain rule for it either.

**Mapped onto what the studio actually has — NOT ProseMirror marks, and this changes
where the fix lives.** This file's own Part B (2026-08-21) and a fresh read this pass
both confirm: comments, source links, screen notes, shot rows and do-not-translate
passages are NOT ProseMirror marks at all — they are **offset-anchored records that
live in `StudioDocument` and get quote-re-matched against the new body text on every
edit**, via `reanchorDurableTextRange` (`packages/core/src/textRange.ts:178-215`),
called per-family from `patchSectionText` (`packages/core/src/document.ts:1254-1265`,
which also captures the OLD body as `previousBody` at line 1229/1233 for the breath-mark
remap two lines later). Read directly this pass: `reanchorDurableTextRange` re-scans the
ENTIRE new body for every occurrence of the anchor's STORED `quote` string
(`occurrences()`, textRange.ts:165-175), scores each occurrence by how much of the
saved `prefix`/`suffix` context still matches around it, and keeps the anchor's
`start`/`end`/`quote` **exactly as they were** if the old quote is still uniquely
findable — it detaches only on ambiguity or loss, and otherwise never touches `quote`
at all. **Concretely: today, typing " down" right after a comment's last word "sat" does
NOT grow the comment.** The re-scan finds "sat" again, unchanged, at the same offset;
the comment's `end` stays exactly where it was; " down" sits outside the highlighted
range, invisibly. It also does not detach (the quote is still uniquely present) — so
the owner's "must not detach/vanish" half is ALREADY true, but the "appended text
joins the range" half is not, and `MarkSpec.inclusive` cannot be the fix because there
is no mark here to set it on.

**Where the growth logic would go, concretely, if built:** `patchSectionText`
(`document.ts:1220-1270`) is the one place that has BOTH the old body (`previousBody`,
captured at line 1233 specifically for this kind of before/after comparison — the
breath-mark remap two lines below is the existing precedent for using it) and the new
body (`patch.body`) at the same time, for every family, in one patch. A boundary-grow
rule is a small, targeted addition to the reanchor STEP, not to `textRange.ts`'s general
quote-rematch (which must stay a pure `(anchor, nextBody)` function — many callers
outside `patchSectionText` reanchor from a bare new-body string with no diff available,
per `documentDeliverables.ts:783/876/954/1108` and `StudioProvider.tsx:3500/3938`, none
of which have a "previous body" to compare against). The shape that fits without
disturbing the pure function's contract: BEFORE calling `reanchorDurableTextRange` from
`patchSectionText` specifically, detect whether the insertion is a same-position
appendage exactly at `anchor.end` in `previousBody` (the old body still starts with
`prefix+quote`, and the new body inserts new characters starting exactly at the old
`end` offset with everything after unchanged) — and if so, extend the anchor's `quote`
(and `end`) to include the appended run before handing it to the ordinary reanchor path,
which then re-verifies uniqueness as it always does. This keeps the "detach only on
genuine ambiguity" contract intact and adds growth only at the one call site that has
the information to detect it safely. The START boundary (prepending text immediately
before `anchor.start`) has no comparable precedent in ANY source checked this pass —
`MarkSpec.inclusive` only ever governs the END boundary, RichEdit's `Gravity` and
CKEditor's two-step caret are both end-of-run mechanisms, and no vendor page describes a
mark growing backward — so the evidenced scope is END-boundary growth only, and
prepend-at-start should NOT be built as a symmetrical case without its own precedent.

**The e2e/RTL obligation, restated as a build requirement, not left implicit:** a
boundary-typing test suite must cover (a) typing appended at the end of an attached
comment/source-link/screen-note/shot-row/do-not-translate range in an ENGLISH section —
the range grows, does not detach; (b) the same in an ARABIC (RTL) section, where "the
end of the range" and "the end of the visual line" are not the same direction and a
naive DOM-position check could pass while the logical-offset check is wrong; (c) typing
NOT at the boundary (mid-range, or several characters away) does not spuriously grow or
detach anything — a regression guard for the existing, already-correct "same quote,
unique, re-attach in place" path. This reuses the studio's own already-shipped
`desktop-ar`/`ar-SD` Playwright project (`cross-browser-e2e-drivers.md`'s own cited
precedent, reused verbatim rather than a new harness), per the standing verify-in-both-
languages rule.

Checked 2026-08-27.

## Extended 2026-08-27 (G22, build-wave grounding): annotations surviving INTERIOR edits

**The question, from the owner, after ADR 0139 landed:** "when you modify it it becomes
normal again" — an edit made INSIDE an already-marked range still detaches it today.
ADR 0139 (commit `1f3e276`) deliberately fixed only the END-boundary-append case,
naming interior edits as a known, un-built gap. This section grounds the fix.

### The real standard: Word and Google Docs comments survive interior edits

**General, well-documented, cross-source behaviour (search-aggregated end-user help and
support-forum consensus, 2026-08-27, since neither vendor publishes a formal spec for
this specific behaviour): typing INSIDE a commented/highlighted range in both Word and
Google Docs extends the highlighted span to include the new text, and the comment stays
attached — the anchor's boundaries move with the edit rather than breaking. Only
deleting the ENTIRE anchored text detaches the comment** (Word shows it explicitly —
Google's own Drive API docs, `manage-comments`, fetched 2026-08-27, describe an
"anchored comment" as tied to "a specific location... within a specific version of a
document," consistent with a comment that re-resolves against the current version rather
than pinning to a byte offset). Google Docs' own "Resolved" behaviour (strikethrough,
tucked into history, reopenable — `spellapp.com`, fetched 2026-08-27) is a SEPARATE
mechanism (an explicit writer action, not a side effect of editing) and not evidence
either way for the interior-edit question. **This is the standard to build to**: an
edit strictly inside an annotated range should grow/shrink the range with the edit, not
detach it — matching what every end user of Word or Docs already expects from years of
using either tool.

### The exact code gap, confirmed by direct read (2026-08-27)

`packages/core/src/textRange.ts`'s `growDurableTextRangeAtEnd` (`:243-264`) is the ONLY
diff-aware growth path today, and it is scoped to end-of-range append ONLY — its own
three guard checks (`:252-257`) require `previousText.slice(0, end) === nextText.slice(
0, end)` (nothing before the anchor's old END offset changed) and
`previousText.slice(end) === nextText.slice(end + inserted)` (nothing after it changed,
once the insertion length is accounted for). **An interior edit — anywhere strictly
between `start` and `end` — fails BOTH checks by construction**: the first check fails
because the new text at the old `end` offset now contains shifted content from the
interior insertion; the function returns the anchor UNCHANGED, and
`reanchorDurableTextRangeAfterEdit` (`:274-287`) falls straight through to the plain
`reanchorDurableTextRange` (`:178-215`), which does an EXACT string search for the OLD
`anchor.quote` in the new text. Once the interior edit has changed that literal string,
the exact search finds nothing, and the anchor detaches — this IS "when you modify it it
becomes normal again," reproduced directly from the code rather than inferred.

### The fix — a diff-aware interior remap, composed the same way the end-growth already is

**The shape**: a new sibling function (proposed name: `growOrRemapDurableTextRangeInterior`,
matching the naming and placement of `growDurableTextRangeAtEnd` immediately above it in
`textRange.ts`) that:

1. Finds the SINGLE edit region between `previousText` and `nextText` via the
   longest-common-prefix / longest-common-suffix technique already implicit in
   `growDurableTextRangeAtEnd`'s own equality checks, generalized: let `p` = the length
   of the longest common prefix of the two strings, `s` = the length of the longest
   common suffix (with `p + s` capped so the two windows never overlap). The edited
   region in the OLD text is `[p, previousText.length - s)`.
2. **Contained-interior case (the one this section fixes):** if `p >= anchor.start` AND
   `previousText.length - s <= anchor.end` — the whole edit sits strictly inside (or
   exactly at the boundaries of) the anchored range — compute `delta = nextText.length -
   previousText.length`, `newEnd = anchor.end + delta`, and recapture via the existing
   `captureDurableTextRange(nextText, anchor.start, newEnd, anchor.id)` (the same
   grapheme-boundary-safe recapture `growDurableTextRangeAtEnd` already calls at its own
   line 262) — then hand the grown anchor to the ordinary `reanchorDurableTextRange` for
   the SAME uniqueness re-verification every other path already gets (per
   `reanchorDurableTextRangeAfterEdit`'s own existing compose-then-verify shape,
   `:279-286`). This is the single most common real case: a writer editing a word or
   phrase inside a passage they already commented on, linked, or marked.
3. **"Destroyed" — spelled out, not left implicit:** the whole quoted run is destroyed,
   and the anchor correctly detaches with NO special-casing (falls to the ordinary
   exact-match path, which will not find the old quote and will detach exactly as it
   does today), when the edit region ENTIRELY CONTAINS the anchor — `p <= anchor.start`
   AND `previousText.length - s >= anchor.end` — i.e., every character of the original
   quoted text was inside the changed region. This is the honest, evidenced boundary:
   "genuinely destroyed" means the OLD anchored text does not survive anywhere in the
   diff's unchanged prefix or suffix, not merely that SOME edit happened nearby.
4. **Named honest limits, not silently dropped:**
   - **A replacement spanning a boundary** (the edit region starts before `anchor.start`
     but ends before `anchor.end`, or starts inside the range but ends after it) is
     NEITHER the clean contained-interior case NOR the clean destroyed case — this
     function does not attempt it; it returns the anchor unchanged, and the ordinary
     exact-match path decides (grows/keeps if the old quote still happens to appear
     unmodified elsewhere in the new text — unlikely — or detaches). This mirrors ADR
     0139's own precedent exactly: the START edge already deliberately does not grow
     backward for the same class of reason (no engine checked handles a boundary-
     crossing edit specially either), so declining to special-case a boundary-crossing
     REPLACEMENT is the same conservative posture already accepted for growth, applied
     consistently rather than invented fresh for this case.
   - **Multi-edit diffs** (e.g., a Find-and-Replace-All pass touching several disjoint
     spots in one `updateSection` call) are out of scope: the longest-common-prefix/
     suffix technique can only represent ONE contiguous edit region. A multi-region diff
     either still passes the contained-interior test by coincidence (if the outer
     bounding region of all edits happens to sit inside `[start, end)`) or falls through
     to the ordinary path — no attempt is made to reconstruct multiple edit sites. This
     is the same class of limit `growDurableTextRangeAtEnd`'s own doc comment already
     names for ITS single-edit assumption ("most of its callers have no old body to diff
     against"), extended honestly rather than silently exceeded.

### Composition with the existing end-growth path

`reanchorDurableTextRangeAfterEdit` (`textRange.ts:274-287`) gains a second attempt
between its existing `growDurableTextRangeAtEnd` call and the final plain
`reanchorDurableTextRange` fallback: try end-growth first (unchanged — it is the more
common, cheaper case and already proven), then the new interior remap if end-growth did
not apply, then the ordinary exact match as the final fallback — exactly the same
try-in-order shape the function already uses, extended by one step rather than
restructured.

### Data change

None to `DurableTextRange`'s shape. The change lives entirely in `textRange.ts` (one new
function) and its five existing call sites inside `patchSectionText`
(`packages/core/src/document.ts:1220-1270`) automatically inherit the new behaviour
through the shared `reanchorDurableTextRangeAfterEdit` composition — no call site needs
its own edit. Pronunciation terms stay excluded, unchanged from ADR 0139's own reasoning
(a first-mention marker, not a range with meaningful interior content to preserve).

### Test obligations

- Unit tests on the new function directly: an edit strictly inside `[start, end)` grows/
  shrinks the range and re-verifies uniqueness; an edit destroying the whole quoted run
  detaches (unchanged from today); an edit spanning a boundary is NOT specially handled
  (falls through, documented as a named limit, not silently wrong); a second, disjoint
  edit elsewhere in the section does not corrupt an unrelated anchor.
- The SAME e2e boundary-typing suite this entry's own prior G9 section already
  specifies (`apps/studio/e2e/marks.spec.ts`, the `desktop-ar` Playwright project) gets
  a new case: type a REPLACEMENT character in the MIDDLE of an existing marked
  range, in both an English and an Arabic section, and assert the mark survives with
  its new, correct bounds — the exact reproduction of "when you modify it it becomes
  normal again," pinned so it cannot silently regress.

**Extended 2026-08-27 (second live-review batch, register row 49) — Held Beats need a
canvas trace, and the fitting shape is this file's own SECTION-level family, not the
range-level marks above.**

**The question:** the owner reports "you don't know where it's added, you can't tell
from the ui of the canvas if there's a fucking held beat or not" — a Held Beat is
invisible on the canvas entirely today (confirmed by grep: `heldBeatsForSection` is
read only by `InspectorTab.tsx` and `export.ts`; nothing in `canvas/` reads it).

**The model, read first (`packages/core/src/document.ts:241-255`), before picking a
trace shape.** A `HeldBeat`'s own doc comment states the anchor plainly: "`sectionId`
says only which Section holds it… A Held Beat deliberately does NOT claim a sentence,
paragraph, or inline editor position." So a held beat is a SECTION-level fact, exactly
the same grain as the role marker and the Promise/Setup-Payoff badge this file already
extended to in the entry above — NOT a range-level mark like a comment or a source
link. The one difference from Promise: a section can hold SEVERAL Held Beats in an
order (`reorderHeldBeat` in `InspectorTab.tsx`), so the trace is a COUNT-bearing fact
("this section holds N"), not the Promise badge's binary state.

**The fitting precedent, already shipped, twice.** `canvas.css:105-145` (`.pc-marker`,
the role marker) and `:163-191` (`.pc-promise`, ADR 0133's addendum) are both: a
small-caps, letter-spaced accent word inline on the section's own heading line, led by
the heading's hairline rule, and a REAL clickable `<button>` that jumps to the fact's
home in the Inspector (`.pc-marker` → the Role select; `.pc-promise` → the Promises
card). A Held Beat badge belongs in this exact family — same heading line, same
register, same click-through-to-Inspector contract (opening the Held Beats card,
mirroring `.pc-marker`'s click-to-Role and `.pc-promise`'s click-to-Promises) — reading
something like "HELD BEAT" (one) or "HELD BEATS · 2" (several), never a percentage or a
verdict colour (ADR 0004).

**The open flag this pass could not close by reading code alone: there is no spare
categorical colour left.** `canvas.css`'s own comments (`:150-159`, `marks.css:100-105`,
`:119-122`) already record which `--w-chart-*` id every rung has claimed and REFUSED,
by name: `--w-chart-1` is refused everywhere because it IS `--w-accent-nile`, the
find-hit's own colour; `--w-chart-2` is the Promise badge and the source-link
underline; `--w-chart-3` is the shot-passage underline; `--w-chart-4` is the
comment/do-not-translate underline and fill; `--w-chart-5` is refused everywhere
because a red reads as a verdict (ADR 0004); `--w-chart-6` is the screen-note underline
and the breath mark's ink. **All six are spoken for.** A Held Beat badge in this family
therefore needs either a new token (a small ADR of its own, minting a seventh
categorical colour) or a reasoned case for sharing an existing one without the two
facts being confusable on the same heading line (Held Beat and Promise could plausibly
coexist on one section) — named here as a genuine open decision, not resolved by
guessing one.

Checked 2026-08-27.

## Extended 2026-09-25 — typing at the edges, corrected

G9 (ii) above read ProseMirror's `MarkSpec.inclusive`, the setting for formatting marks, as the rule for records anchored to words, and so gave "END-boundary growth" as the evidenced scope. The pass `reference/annotation-edges-2026-09-25.md` read the engines' own primitives for records about words: ProseMirror's inline decorations ("By default, the decoration won't include the new content"), CKEditor's markers, whose range boundaries "stick to the inside of the range", and Lexical's MarkNode, whose `canInsertTextBefore` and `canInsertTextAfter` return false. All three keep text typed at either edge outside. Formatting continues at a run's end in all of them, and at a paragraph's start in ProseMirror and Apple's text system. No Docs, Word or Pages page describes typing at a comment's edge; that gap stands. The sources, the studio's inventory and the model are there, with its audit and three pattern records.

Checked 2026-09-25.
