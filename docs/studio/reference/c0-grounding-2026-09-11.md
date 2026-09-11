# C0 grounding: six instruments, mapped to the code that ships

**Provenance:** Opus 4.8 · subagent · 2026-09-11

One batched grounding pass for the C0 phase (ADR 0222 §5). It takes the six instruments from
`c0-by-operations-draft.md`, reads each one's precedent back out of the corpus rather than from memory,
and names the shipped control, the pack seam, the form and the guard work each one needs. Every
`file:line` below was opened. Nothing here widens the phase: six instruments, and a "Found along the
way" line at the foot for the one thing worth building that is not among them.

Two rules this pass ran under, stated so a reader knows what was checked. The owner's live decisions
outrank the record (ADR 0222 §2): where an ADR and the code disagree below, the code is named as
current and the divergence said out loud. Availability is pack data (ADR 0222 §7): every instrument
names the record that declares it, so a video project does not inherit a copywriter's instrument.

---

## 1. Cut the brief to one strategy, and read it back

**The operation.** The writer strikes two of the brief's three aims, leaving one, and then writes the
brief back in their own words on a page the client confirms. What changes in the work: the job carries
one named strategy, pinned above every document in it, and a dated restatement the client has agreed
to before any drafting time is spent.

**The real source.** Two, and they are separate practices.

The strike comes from the IPA and BetterBriefs guide, *The best way for a client to brief an agency*
(2021, `research/real-briefs-and-hand-offs.md` D1, first-party, fetched from ipa.co.uk). The corpus
records the document's own structure, and the form of the control it implies: the guide states
**"One brief = one strategy"** and names the three to choose between — acquire new customers, upsell
existing ones, increase purchase frequency — "never more than one". The corpus's own reading is that
this is "not a fill-in form, but a named sequence of decisions a brief must make", and D1's closing
line says plainly that the studio holds "nothing that models 'one brief = one strategy' as a hard
constraint the writer must choose between rather than a field to fill in". So the corpus gives the
closed set of three and the exclusivity rule; it records **no screen**, because the source is a PDF
guide and no tool ships it. Form partly in corpus: the three options and the pick-one rule are the
source's own; the control is the studio's to choose from its own shipped shapes.

The read-back is `research/copywriting-discovery-client-side-edges-and-unbuilt.md` F7 (Radix
Communications, CopyKate, Kate Toon, converging, checked 2026-09-06). Its finding is that the
read-back is **verbal and happens once, on the briefing call**, and that "no tool found automates or
records this specifically". Its own words for the gap: "the studio holds the brief's ANSWERS as
fields; nothing in the plan holds the writer's own RESTATEMENT of the brief as a distinct,
client-visible artifact the client can confirm or correct before drafting starts". **Form not in
corpus.** The one thing a web check would need to see: what a written, client-confirmable restatement
looks like in a tool that ships one at all — the nearest neighbours to look at are a proposal tool's
"scope confirmation" page and a legal engagement letter's acceptance block, since no copywriting tool
has one.

**The shipped control it extends.**

- `packages/packs/src/briefProfiles.ts:255` — `CAMPAIGN_BRIEF_PROFILE`, nine fields. The nearest field
  is `objective` at line 260, labelled "What this copy must do", `shape: 'line'`, a free text box. It
  lacks the closed set: the writer types an objective rather than striking two of three. The profile
  already knows how to ask a closed question — `shape: 'choice'` with `choices`, used twice at lines
  357 and 372 (`reader-awareness`, `market-sophistication`) — so the shape exists and this field does
  not use it.
- `packages/packs/src/briefProfiles.ts:112` — `promiseFieldId`, and `:410` sets it to `key-message`.
  This is the pin, and it already works: `apps/studio/src/pages/editor/PromiseStrip.tsx:41` reads
  `promise.idea` live from the brief and shows it in the project bar above the writing. What it lacks
  is the strategy: the strip pins the one idea, not the one aim.
- `apps/studio/src/pages/editor/brief/BriefView.tsx:56` — the brief's own view, a card of optional
  fields. Its head comment (lines 11 to 27) states the three rules it keeps: never a gate, no
  completeness meter, nothing reads the brief back to judge the script. Its closed-choice field is
  already a vertical list of real `<input type="radio">` whose first row is the empty answer
  (lines 47 to 56 of the comment). It lacks any act: nothing in the view strikes, confirms or dates
  anything.
- `apps/studio/src/pages/editor/brief/BriefView.tsx:71` — `onImportFile`, the ADR 0182 import row.
  A brief arrives as a file and fills the fields it names. It lacks the other direction: there is no
  restatement page and nothing leaves the brief for a client to see.
- `packages/core/src/brief.ts:41` — `interface Brief { fields: Record<string, string> }`. A bag of
  text keyed by field id and nothing else. It lacks any non-text value: no date, no confirmed mark, no
  struck set. `setBriefField` at `:84` deletes a key when blanked, so an empty value cannot carry a
  fact.
- `packages/core/src/brief.ts:126` — `PROJECT_BRIEF_KEY`, and `:157` `withProjectBrief`. The brief is
  a project-level record in the project's `metadata` bag, which is the right level: one job, one
  strategy. `withProjectBrief` deliberately never stamps `updatedAt`.

**The data change.** Both halves are declared in `packages/packs/src/briefProfiles.ts`, on
`CAMPAIGN_BRIEF_PROFILE` alone, so `LONG_VIDEO_BRIEF_PROFILE` (`:139`) is untouched and a video project
gets neither. The seam carries the strike already: change `objective` to `shape: 'choice'` and give it
the guide's three `BriefChoice` rows (`BriefChoice` at `:55`). The choice contract is already guarded
on both halves, a choice field must carry choices and a text field must not, at
`apps/studio/src/app/readerAwareness.test.ts:34`, which also requires more than one choice (`:40`),
unique ids (`:42`), a label and a line of help per row (`:44`, `:45`), and **no placeholder** on a
choice field (`:47`). The `objective` field carries a placeholder today (`briefProfiles.ts:267`), so
the change must drop it or the guard fails.

**A stale citation to fix in the same commit.** `briefProfiles.ts:80` says this contract is held by
`briefProfiles.test.ts`. That file does not exist anywhere in the repository (searched the whole tree,
excluding `node_modules`); the guard is `readerAwareness.test.ts`. One comment line, corrected where
the build is already editing this file.

The read-back needs a field the seam does not have. Two new optional ids on `BriefProfile`
(`:100`), following the exact pattern of `promiseFieldId` / `mustSayFieldId` (`:112`, `:130`):
`readBackFieldId?: string` naming the block field that holds the restatement, and a confirmed mark.
The mark cannot be a brief field: `Brief.fields` is `Record<string, string>` and a blank string
deletes the key, so a date and a confirmed flag need their own record. The honest place is the
project's `metadata` bag beside `PROJECT_BRIEF_KEY` (`packages/core/src/brief.ts:126`), as a second
key, with the same tolerant reader posture `projectBriefOf` (`:142`) takes. That is a core change, not
a pack change, and it is the one real cost in this instrument.

**The form, pinned.** Both halves live in the Brief node's own view
(`pages/editor/brief/BriefView.tsx`), which is a project root node, not one of ADR 0013's five
containers — the same place the writer already meets the brief.

- The strike is the shipped **real `<input type="radio">` vertical list**, the pattern
  `patterns.test.ts:164` names ("a single-choice control", `from:` "a real `<input type=\"radio\">` …
  written directly beside its own inputs"), and which this very file already builds for
  `reader-awareness`. It is a choice of one from three with an empty first row, which is exactly what
  that list is. No new pattern.
- The read-back is a `block` field plus one confirm control with a date beside it. The confirm control
  has no shipped pattern and is not a radio, a tab strip, a resizer, a menu or a drag: it is a single
  button that writes a dated fact. `patterns.test.ts` has no row for it and does not need one — a
  plain `<button>` is not a hand-rolled copy of a shared widget. **But** there is a real hazard the
  pattern table cannot see: the studio has no "confirmed on <date>" display anywhere, so the wording
  and the undo behaviour are invented unless the build pins a precedent for them. That is a finding,
  not a licence.
- Precedent line for the file head, extending the one already at
  `BriefView.tsx:43`: the strike's form is this view's own shipped closed-choice list (ADR 0192) over
  the IPA's published one-strategy rule (`research/real-briefs-and-hand-offs.md` D1); the read-back's
  form is **not transcribed** and the head must say so honestly, citing
  `research/copywriting-discovery-client-side-edges-and-unbuilt.md` F7 for the practice and stating
  that F7 itself records no tool. `precedents.test.ts:42` accepts a citation within 400 characters of
  the word `Precedent:`, and `BriefView.tsx` is already in the census (`precedents.test.ts:154`), so
  the existing row stands and the line is extended in place.

**Guard obligations.**

- `vocabulary.test.ts`: no new noun if the three strategy rows are worded as the guide words them and
  the read-back field is labelled in plain English. Two words to check before wording anything:
  **"strategy"** — grepped, no writer-facing use today, so it arrives free, and a row is only needed
  if the build wants to reserve it. **"objective"** is already writer-facing at
  `briefProfiles.ts:261` and means this same thing, so reusing it costs nothing. Do not coin
  "strike": it is a verb on a control, not a noun the studio names a thing with.
- a11y sites: the radio list is `ChipRadioGroup`'s native-input escape (`patterns.test.ts:182`) and
  needs a group name and a label per row, which this view already writes twice. The confirm control
  needs its dated state in text, not colour (the shipped rule, e.g. `PackagingView.tsx:505`: "The
  word, not the colour, carries the state (WCAG 1.4.1)").
- Size: the brief view is inside the editor chunk, so the budget row is "all JS a writer loads (gzip)"
  at 340 kB in `apps/studio/.size-limit.json`. Three choice rows and one button are small; no new
  chunk.

**What is deliberately not in it.** No sending: the confirmed mark records that the client agreed, and
the studio never mails, shares or publishes the restatement (ADR 0222 §3(b) — every type ends at its
hand-off).

**Unit size.** Medium, and it stands alone as one commit. The strike alone would be small; the
read-back's core record (a second project `metadata` key with its own reader) is what makes it medium.

---

## 2. Mine the material

**The operation.** The writer highlights a phrase in one interview transcript and tags it; the same tag
across every transcript in the job becomes one set; two tags that mean one thing are merged; a passage
is dragged from the set into the draft and arrives marked as the customer's words with its source on
it. What changes in the work: the customer's own repeated words become a named set the draft draws
from, and a line that enters the draft carries where it came from.

**The real source.** Three findings, and the corpus records a real control for the middle one.

`research/copywriting-discovery-the-copywriters-day.md` F8b (Kelsey O'Halloran, first-party, fetched
2026-09-06) is the practice: the writer takes near-verbatim notes, sends audio to a transcription
service, and "only AFTER 4-6 interviews are complete does the copywriter go back and highlight
recurring phrases, words and themes across ALL of them at once" — the entry's own emphasis is that
the pattern-finding step is "a SEPARATE, later pass over the whole set, not done interview-by-
interview". It names the studio's gap precisely: Materials today links "one passage from one material
into one piece of copy" and cannot highlight across several source documents at once. Practice, no
tool.

`research/copywriting-discovery-tools-of-the-trade.md` F25 is the shipped control, quoted from
Dovetail's own documentation (docs.dovetail.com/academy/capture-themes-with-tags, checked 2026-09-06).
The form, in the tool's own words as the corpus records them: a writer **"highlights part of the text
and select[s] from existing or create[s] a new tag"**; a separate **"tags board"** lets the team
"define groups and color-code related tags, move tags across groups, merge related tags together, and
cluster your observations into themes". The corpus calls this "a human-curated taxonomy, a plain
fact/show mechanism" and flags, separately, the layer the studio must not take: Dovetail's "AI groups
related tags and suggests thematic clusters", and Enterpret's weighted frequency. So the real control
is: highlight → pick or create a tag → a second board where tags are grouped, moved and merged. That
is a complete form, and it is the one to transcribe.

`research/copywriting-discovery-tools-of-the-trade.md` F7 is the drag, and it comes with an honest
correction the build must respect. Airstory's **Cards**: "a writer clips a fact, quote, or swiped
phrase, saves it as a Card … and drags/checkmarks it to merge into the draft", and the **Airstory
Researcher** extension clips text "WITH its citation automatically attached". The corpus then states,
first-hand from SourceForge's listing checked 2026-09-06, that the Airstory **writing application**
"was sunsetted in February 2019" while "the Airstory research clipper is still active" — so "the
drag-into-a-draft half of this finding describes a tool that no longer exists to drag INTO", and the
entry marks itself LOWER confidence than most for that reason. The clip-with-citation half is real;
the drag is a form the corpus can no longer show working. **Form partly in corpus**: the tagging board
is fully recorded, the drag into the draft is recorded only as a dead tool's behaviour. What a web
check would need to see for the drag: a live research tool that drags a cited passage into a prose
editor, which the corpus's own sweep of 41 tool features did not find.

**The shipped control it extends.**

- `packages/core/src/document.ts:405` — `interface MaterialPassageLink { id; material: MaterialRangeAnchor;
  manuscript: RangeAnchor; createdAt }`. One source passage linked to one manuscript range. The
  captured quote is `material.quote`, from `packages/core/src/textRange.ts:46` (`DurableTextRange`
  carries `quote`, `prefix`, `suffix`, `state`). This is the studio's "marked as theirs, with its
  source on it" and it already works. What it lacks: a link is one passage to one place, with no name
  on it. There is no set, no theme, nothing that gathers passages across files.
- `apps/studio/src/app/commands.ts:1130` — `edit.linkSourcePassage`, labelled "Link source passage",
  in the Edit menu's `links` group. The act exists and is a command. What it lacks: it links a
  material passage to a manuscript range the writer has already selected; it does not collect a
  passage for later use.
- `apps/studio/src/app/commands.ts:1151` — the generated `Edit ▸ Link to source ▸` submenu, one row
  per material in the document. Its comment at `:1149` records that "pasting from a material links
  itself (see `capturePaste`)", which is the shipped version of the clip-with-citation half.
- `apps/studio/src/pages/editor/materials/MaterialReader.tsx:161` — `passageLinks`, and `:360` the
  "the passage links this Material already owns" list, `:387` reading "N linked passages". This is the
  per-material list a tag set would sit beside. It lacks any cross-material reading.
- `apps/studio/src/pages/editor/CoverageView.tsx` — declared in `precedents.test.ts:116` as
  "Per-material used/unused finding, extended to per-section coverage". This is the nearest thing to a
  reading across materials, and it reads usage, not themes.
- Drag and drop: it ships twice and neither is cross-surface.
  `apps/studio/src/pages/editor/Binder.tsx:57` (`draggable`, `onDragStart` at `:68`, `onDrop` at `:78`)
  reorders sections inside one list; `apps/studio/src/pages/editor/ProjectTree.tsx:293` does the same
  for tree rows. Both move a row within its own list. Nothing in the studio drags anything INTO the
  manuscript.

**The data change.** The tag is a fact about a passage, and passages belong to materials, which belong
to the project — so the set belongs to the project, exactly as `LexiconEntry` does
(`packages/core/src/lexicon.ts:55`, project `metadata`). Availability: the instrument is declared on
the project type, which is the seam ADR 0222 §7 names and which `projectTypes.ts` already uses for
every other capability. The honest declaration is a new optional field on `ProjectType`
(`packages/packs/src/projectTypes.ts:186` is the nearest sibling, `jobObservations`), set on
`CAMPAIGN_PROJECT_TYPE` (`:411`) and absent from `LONG_VIDEO_PROJECT_TYPE`. The field itself:
`MaterialPassageLink` gains an optional `tags?: readonly string[]` — optional so every stored link
written before this is valid unchanged, which is the same posture `Section.threads` takes
(`derivedDocument.ts:123`). The set is then derived, not stored: one tag name, every link that carries
it. Merging two tags is a rename over the links that carry them, which is the same act as instrument 4
one level down.

**No existing seam carries the type-level declaration.** `ProjectType` has `briefProfileId`,
`craftProfileId`, `deliverablesProfileId`, `packagingProfileId`, `sequenceProfileId`,
`publishRecipeId`, `jobObservations`, `standaloneFormatIds`, `documentNodes`, `rootNodes`. A tag set
is none of those. `rootNodes` (`:209`) is the closest: the set needs a place in the project tree, and
`ProjectRootNodeId` already carries `'materials'` and `'terms'`. Declaring the tag board as a root
node reuses a seam whole rather than adding one.

**The form, pinned.**

- The highlight-and-tag is on the **Canvas**, in the material reader: a selection plus a control that
  offers the tags already in the job and makes a new one. `patterns.test.ts:306` names the pattern —
  "a filtering list of choices (the APG combobox + listbox)" — with two homes, `CommandPalette.tsx`
  for a modal search and `AtMenu.tsx` for the caret-anchored menu inside the writing. A tag picker
  over a selection in the reader is the second shape, and the row's own comment says a THIRD copy
  fails the build, so it must be `AtMenu`'s implementation reused, not a new one.
- The tags board is a **project root view** (`ProjectNodeView.tsx`, already in the precedents census
  at `precedents.test.ts:142` for the honest-absence empty-state card), the same place Names and terms
  lives. Merge is a control on a row, not a drag: `patterns.test.ts` has **no drag-and-drop row**, and
  the two shipped drags (`Binder.tsx:57`, `ProjectTree.tsx:293`) are hand-written reorder inside one
  list with no shared implementation. Building a third is exactly the second-copy hazard ADR 0046
  exists for. **Finding, not a licence: the studio has no shared drag-and-drop pattern, and this
  instrument's drag into the draft would be the first cross-surface one.** Dovetail's own recorded
  words give merge as a command ("merge related tags together") and do not require a drag, so the
  board can ship merge without one.
- The drag into the draft is the part with no live precedent and no shipped pattern. The honest
  alternative already in the studio is a command: `Edit ▸ Link to source ▸` (`commands.ts:1151`)
  inserts by menu, and `capturePaste` links a paste. Shipping "insert this passage here, cited" as a
  command reuses the registry (ADR 0013's cross-cutting law: the command registry is the single
  wiring) and needs no new pattern at all.
- Precedent line for the reader's head (`MaterialReader.tsx` is already in the census at
  `precedents.test.ts:82`): extend it with Dovetail's highlight-then-tag and its tags board, citing
  `research/copywriting-discovery-tools-of-the-trade.md`, and state plainly that the drag half of
  Airstory's Cards (F7) describes a retired application, so the insert is a command.

**Guard obligations.**

- `vocabulary.test.ts`: **"tag" is already taken.** `apps/studio/src/pages/editor/packaging/PackagingView.tsx:515`
  ships a writer-facing field titled **"Tags"** — a YouTube upload's tags, stored as `packaging.tags`
  and read by a check at `packages/core/src/checks.ts:741` (`{ id: 'packaging:tags', label: 'Tags' }`).
  The word has no `vocabulary.test.ts` row today, so nothing stops a second meaning arriving; a
  copywriter's theme tag and a video's upload tags would be two meanings of one word in one studio.
  This is the Thread/Threads failure the guard's own header describes, and it is already half-made:
  Help uses "tag" as the VERB for applying a keyword (`apps/studio/src/pages/help/helpContent.ts:437`,
  "**Tag** sections with a keyword") while the Packaging field uses "Tags" as a noun for something
  else entirely. Two honest ways out, and the
  build must pick one in its ADR: (a) reserve `tag` with a row of the Thread shape, licensing the
  packaging meaning at its home and refusing the word everywhere else, which means the copywriter's
  set needs a different word; or (b) use the studio's existing word. **The studio already has one**:
  `Section.threads`, which the Inspector calls a **KEYWORD** (`InspectorTab.tsx:294`, `:295`,
  `<h3>Keywords</h3>`, and `jobFindings.ts:23` says so in as many words). Checked across every
  writer-facing string: "Keyword" carries exactly one meaning everywhere it appears —
  `TimelineLanes.tsx:24` (`threads: 'Keywords'`), `ManuscriptMasthead.tsx:74` and `:161`,
  `InspectorTab.tsx:343` (`placeholder="Keyword…"`) and `helpContent.ts:436`. A passage carrying a
  keyword is the same act one level down, reuses a word that is already whole, and makes the pillar
  reading of instrument 6 and this instrument speak one language. Recommend (b).
- New nouns to check if (b) is taken: none. "Set", "theme" and "cluster" all stay unbuilt words.
- a11y sites: the tag picker is the APG combobox contract (options never focused,
  `aria-activedescendant` names the active one) — reused from `AtMenu.tsx`, not rewritten. The board's
  rows need a remove and a merge that are real buttons with names, the shape `TermsView.tsx` already
  ships.
- Size: a project root view loads with the editor. If the board is more than a list, it takes a
  lazy chunk with its own `.size-limit.json` row, the way `Shelf-*.js` (8 kB) and `CraftTab-*.js`
  (11 kB) have one.

**What is deliberately not in it.** No inferred grouping: Dovetail's AI clustering and Enterpret's
weighted frequency are recorded in F25 and refused here (ADR 0004) — the writer groups, the studio
counts.

**Unit size.** Large, and it does not stand alone as one commit. Split it: the passage keyword and the
picker first (small, on the shipped link record), then the board with merge (medium, a root view). The
insert-here command is a third, small unit that depends on neither.

---

## 3. Sketch the skeleton, write routes, cull to one

_Corrected 2026-09-11 by instrument 3's build (ADR 0231): the campaign's cap is at
`packages/packs/src/projectTypes.ts:434`, not `:418` as this section and ADR 0223 say, and the
skeleton half was verified ALREADY SHIPPED before any code was written — a new Message opens on
the Format's seeded named sections. The cap itself is gone with ADR 0231._

**The operation.** Before prose, the writer lays down the named sequence the piece will follow as
empty sections; then writes two or three whole routes from the same brief, side by side; then culls to
the one the client sees, and the killed routes stay. What changes in the work: the job holds several
complete directions at once, one of them live, and none of them lost.

**The real source.** Three findings, none of which records a software control.

`research/copywriting-discovery-the-copywriters-day.md` F4 (Jackie Barrie,
writingwithoutwaffle.com, fetched 2026-09-06, first-party seen) gives the skeleton and gives its
literal content: a named stage between brief and first draft, "drawn as a literal named sequence
before any prose is written: **'Headline → Pain Point → Solution → Proof → CTA'** for a landing page,
**'Hook → Story or Offer → CTA'** for an email". The entry states its own status: "a real, named,
distinct STEP with its own name ('wireframing' or 'outlining') … that part 5's plan does not currently
name as its own instrument". Its output is "a labelled sequence of blocks, empty of prose". Practice
on paper or in a doc, **no tool**. Form not in corpus: what a web check would need to see is whether
any writing tool ships an explicit pre-draft outlining mode as distinct from an outline view over
existing prose.

`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5
(buhaycopywriter.substack.com, first-person, fetched 2026-09-06) gives the routes: "she always sends
at least two directions ('**routes**') for a tagline, caption or headline, each anchored to the same
strategy but executed differently", each labelled with a one-line reason for existing — the entry
quotes the labels verbatim: **"straightforward, can feed into the SEO keyword"** against **"playful,
with use of an expression"**. It records the narrowing too: "generating fifty candidates before a
supervisor narrowed to two-to-four". The word "route" is the practitioner's own. Practice in "whatever
document they hand the client (a deck, an email, a Doc)" — **no tool**.

`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F13
(filthyrichwriter.com, first-party, fetched 2026-09-06) is the tension the corpus refuses to resolve: a
creative director "only wants to see the good stuff". The entry names it as a real tension with F5 and
says it "does not resolve it — it is named here so both stay on the record". The build must not
resolve it either: the studio holds every route, and what the writer shows is the writer's choice.

**The shipped control it extends.**

- `packages/packs/src/formats.ts:566` — `MESSAGE_FORMAT.structureTemplate`, four slots with roles:
  `proposition` (`:568`, `max: 1`), `pillar` (`:575`, repeatable), `proof` (`:581`, `seed: false`),
  `boilerplate` (`:587`, `max: 1`, `seed: false`). A named sequence of empty sections is exactly what a
  `structureTemplate` is, and the skeleton the writer sketches is already a Format. What it lacks:
  the sequence is the pack's, fixed per Format; the writer cannot lay down their own for this job.
- `packages/packs/src/formats.ts:1075` — `NAMING_FORMAT`, `structureTemplate` with `name` and
  `tagline`, both repeatable. Its hints carry the trade's numbers ("A naming round narrows to three to
  five before any trademark search"). ADR 0207's own account is that the gallery was **not built** and
  the Skim lens is the board: `previewLenses: ['preview.skim']` at `:1102`. So the shipped cull is
  Skim plus Cuts, not a gallery.
- `packages/core/src/takes.ts:49` — `interface Take { id; anchorId; text; preview; name; note;
  createdAt; state }`. `name` (`:67`) and `note` (`:78`) are the writer's own, free text; the comment
  at `:74` records that a note is the opt-in that puts an option in the deck. `TakeState` (`:46`) is
  `'kept' | 'cut'` and a removed take "is flagged `cut` and kept" (`:21`). This is F5's labelled option
  and its one-line reason, already shipped. **What it lacks is the scope**: a take is filed against a
  `TakeAnchor` (`:96`), which is one SECTION. A route is a whole alternative document. The mechanism
  does not scale up by configuration — `chooseTakeForSection` moves one anchor's pointer.
- `apps/studio/src/pages/editor/CutsTab.tsx:1` — the "nothing is lost" tray, holding both removed
  sections and removed takes, searchable, with Restore. This is the "killed routes stay" half, at
  section and take grain.
- `apps/studio/src/pages/editor/SkimView.tsx` — census row at `precedents.test.ts:147`, "Scrivener's
  Outliner/Corkboard and Google Docs' Outline". ADR 0207 records that over one-line sections this IS
  "many one-liners side by side, length beside each".
- The Pair lens is **not shipped**. `readLenses.ts:12` re-exports exactly five: `SkimView`,
  `CoverageView`, `ReelsLens`, `TeleprompterLens`, `PreviewLens`. The nearest shipped side-by-side is
  the translations grid in `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx:17`, whose
  head cites "Crowdin, Lokalise, Trados, the YouTube subtitle editor; source beside target". **This is
  a correction to the draft**, which names the Pair lens as a pattern to build on: there is no such
  pattern. The shipped one to reuse is the translations grid's source-beside-target row.
- `packages/core/src/derivedDocument.ts:173` — `deriveDocumentFromSource`. Its head (`:11`) calls it
  "a SEEDED START — Scrivener's and Ulysses' duplicate-then-diverge", and `:16` records that live
  transclusion was weighed and refused. A route as a whole alternative Message is a second document
  seeded from the first, which is this function's exact shape.

**The data change.** The skeleton: the named sequence is `Format.structureTemplate`
(`packages/packs/src/formats.ts:566`) and it is pack data already. Letting the writer lay down their
own would move a fact out of the pack into a document, which is the opposite direction from ADR 0002.
**The honest reading is that the skeleton is not a new record**: F4's own output is "a labelled
sequence of blocks, empty of prose", and a Message created from `MESSAGE_FORMAT` with `seed: true`
slots is precisely that. What is missing is not data but a starting state, and the work is to check
whether a new Message already opens as the empty named sequence F4 describes. Flag for the build:
verify before writing any code.

The route: a whole alternative document, which the studio already has — a second Message in the same
project. `CAMPAIGN_PROJECT_TYPE.singleDocumentFormatIds: ['format.message']`
(`packages/packs/src/projectTypes.ts:418`) caps a campaign at one Message, with the comment "A second
message is a second campaign". **That cap is what forbids routes today, and it is a one-word data
change to lift** — but lifting it silently would mean a campaign with two Messages and no way to say
which is live, which is the fact `TakeAnchor.currentId` (`takes.ts:100`) holds for a section. So the
route needs one new fact: which Message is the live one for this job. The natural home is the
project's `metadata` bag, the same place the brief lives (`brief.ts:126`), declared per project type.

**The form, pinned.**

- The routes side by side are a **Lens** (ADR 0013 container 2, "≤10 lenses under View ▸ Lenses"),
  reusing the translations grid's source-beside-target row rather than a new pattern
  (`DeliverablesView.tsx:759`, "One script section's rows in a translation editor — a source/target
  PAIR PER …", rendered as "a flat run of grid CELLS (source, target, source, target…)", `:773`).
  Count the lenses before adding one: `readLenses.ts` holds five, the budget is ten.
- The cull is **Cuts** (`CutsTab.tsx`), already the shelf-adjacent tray for everything set aside, and
  already holding two kinds of thing (sections and takes). A third kind is a group in that tray, not a
  new surface.
- The one-line reason per route is `Take.note`'s shape (`takes.ts:78`) at document grain, and it is
  the field F5's quoted labels are for.
- Precedent line: the grid's own precedent is already written and cited
  (`DeliverablesView.tsx`, census row `precedents.test.ts:55`); a routes lens's head cites that shipped
  grid as its form and `research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5 for the
  practice, and must state honestly that F5 records no tool — the corpus gives the act, not the screen.

**Guard obligations.**

- `vocabulary.test.ts`: **"route" is a new noun and it does NOT arrive free.** The word is already in
  writer-facing strings as ordinary English, in two places and two senses:
  `apps/studio/src/features/session/tutorialSeed.ts:101`, `:104`, `:119` and `:127` (the tutorial's
  worked example is about Ottoman trade routes, including the chapter title "The trade route" and the
  keyword "trade routes"), and `apps/studio/src/pages/help/helpContent.ts:284`, "Undo is one route for
  everything". A row of the Thread shape would have to license both, which reserves almost nothing.
  Two honest ways out, and the build picks one in its ADR: keep the practitioner's own word and accept
  that the row licenses the tutorial and Help as homes, or take a word the studio can hold to one
  meaning. Either way it is a decision to make before the first label is written.
- **"message" is already reserved** (`vocabulary.test.ts:404`), meaning "the Format a campaign is
  written in", homed in `packages/packs/` and Help. A routes lens that says "Message" in the editor's
  chrome would break that row. The route's own label must not lean on the word.
- a11y sites: the lens is a reading surface with two columns; the grid it reuses already answers the
  cell semantics. The live-route choice is a single-choice control, so it is the native radio again.
- Size: a lens is an on-demand chunk. `readLenses-*.js` is budgeted at 11 kB in
  `apps/studio/.size-limit.json`; a two-column reading lens joins that chunk and the row's number goes
  up, measured then gated (ADR 0129's own method).

**What is deliberately not in it.** No resolution of F5 against F13: the studio holds every route and
never decides which the client should see.

**Unit size.** Large, and it needs instrument 1 first — a route is "a whole alternative from the same
brief", and the brief's one strategy is what the routes are anchored to. Split it: the live-Message
fact and the cap lift (small), the routes lens (medium), the cull of a route into Cuts (small).

---

## 4. Rename a term across the job

**The operation.** The writer changes a product's name, or a claim's wording, in the job's term list,
and every document in the job changes with it, with a list of where. What changes in the work: one
word carries one meaning across every document, and the writer sees what moved.

**The real source.** `research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md` F7, checked
2026-09-06, search-summary converging across five named vendors (Litera Contract Companion, Definely,
Spellbook, CrossCheck, Contract Tools). The corpus records the control as a set of mechanical flags
over a document's own glossary: "a term used as if defined but never actually defined; a term defined
but never used anywhere in the document; a term **defined more than once**; and a cross-reference to a
clause number, section, or exhibit that no longer matches after the document was edited". And the
half this instrument takes: **"Spellbook's own version cross-references and updates a term across
MULTIPLE files at once, named for exactly the failure mode that 'delays a deal' (an M&A closing set
where one document's defined term drifts from its sibling documents)."** The entry's own reading of
what is new here: this "checks a document against its own internal glossary and its own internal
numbering, a self-consistency check rather than a pair check", and it is "a legal drafter's hands,
not a copywriter's".

What the corpus records is the capability and its failure mode. It does not record the screen — no
vendor UI is described. **Form partly in corpus**: the act (update a term across many files at once)
and its output (a list of mismatches) are recorded; the control is not. What a web check would need to
see: whether Spellbook's cross-file update previews the affected files before applying, and whether it
is one action or per-file confirmation.

**The shipped control it extends.**

- `packages/core/src/lexicon.ts:55` — `interface LexiconEntry { id; word; note? }`. The word as this
  project spells it, plus one plain line. Project-scoped, in the project's `metadata` bag.
- `apps/studio/src/pages/editor/terms/TermsView.tsx:9` — Names and terms, ADR 0186. Its head records
  the form it transcribes, in two halves: the page's shape is the checker's own standing list with a
  remove (Word's Edit Word List, Google Docs' personal dictionary, ProWritingAid's), and a row's
  content is the editorial style sheet's "word plus the decision beside it". Census row at
  `precedents.test.ts:67`. **What it lacks: the list is read, never applied.** Nothing in it changes a
  word in any document.
- `packages/core/src/findReplace.ts:1` — find and replace, "Pure text search-and-replace across a
  whole document: every section's TITLE and BODY". `replaceAll` returns a new document. **Scope is one
  document**, said in the file's own first lines. `apps/studio/src/pages/editor/FindReplaceBar.tsx:6`
  is its bar, "pinned to the top of the manuscript, NOT a modal", VS Code's folded replace row.
  `matchCount` (`:25`) is "Total matches across the whole document".
- `apps/studio/src/pages/editor/EditorPage.tsx:2280` — `jobObservationsFor`. **This is the seam that
  makes a job-wide act possible, and it already ships.** Its comment (`:2269`) states the constraint
  and the answer: "the job's other documents are in the store, not in memory (the studio holds
  SUMMARIES, never every body), and this is the one moment a writer has asked for a reading"; it loads
  every document with `readDocument` (`:2288`) and leaves out one that fails rather than failing the
  run. A cross-document rename is the same shape: an explicit press, every document loaded, a result
  reported.
- ADR 0186's own Limits (`docs/studio/decisions/0186-the-words-this-project-spells-its-own-way.md:139`) say the mention index "needs every
  document in it loaded — the machinery `resolveProjectBrief` already has, and a second change to this
  tree", and that it is "its own unit". **The record and the code agree**: the machinery exists
  (`EditorPage.tsx:2280`), the unit has not been done. No divergence to report.
- `packages/core/src/textMarks.ts` via `findReplace.ts:14`, applied at `:142` — `marksOf` / `remapTextMarks`. A replace
  already carries the writer's marks across the edit, which is what stops a rename breaking bold,
  comments and links.

**The data change.** Nothing new is declared. `LexiconEntry` already holds the word; the rename is an
act over documents, not a record. Availability is the existing seam:
`CAMPAIGN_PROJECT_TYPE.rootNodes` includes `'terms'` (`packages/packs/src/projectTypes.ts:430`), and
its comment says so explicitly — "`terms` is declared here for the same reason every other shipped type
declares it (ADR 0186) … The guard in `namesAndTerms.test.ts` makes a new type decide rather than
inherit; this type decides yes." A video project that declares `terms` gets the rename too, which is
correct: a script's own names drift the same way. So this instrument is **universal on a real
condition** (the project declares a term list) rather than campaign-only, which is exactly what
ADR 0222 §7 asks a universal feature to do.

One field is needed and it is small: the where-list is a result, not a record — computed on the press,
shown, and gone. Nothing is stored.

**The form, pinned.**

- The act lives on the term's own row in **Names and terms** (`TermsView.tsx`), which is where the word
  is. A rename that started in Find and replace would put one fact in two homes.
- The pattern is a plain control on a row plus a result list. `patterns.test.ts` has no row for either,
  and neither is a hand-rolled copy of a shared widget. The result list — one row per document, jumpable
  — is the **Findings** shape (`FindingsPanel.tsx`, census row `precedents.test.ts:128`, "VS Code /
  JetBrains / Visual Studio's jumpable, filterable Problems list"). Reuse it: a cross-document rename's
  where-list is a list of places, which is what Findings is.
- The undo question the build must answer before writing code: a rename touching eight documents cannot
  be one ⌘Z, because undo is per document (`brief.ts:22` states the same hazard for the brief). The
  shipped honest answer for a multi-document act is to say what happened after it happens, the way
  `arabicOperationDone(op, result.count)` does (`EditorPage.tsx:2260`). Pin that, not a new undo model.
- Precedent line for `TermsView.tsx`'s head, extending the existing one: the cross-file term update
  from the legal-drafting tools, citing
  `research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md`, and stating plainly that the
  entry records the capability and not the screen, so the where-list wears the studio's own shipped
  Findings form.

**Guard obligations.**

- `vocabulary.test.ts`: no new noun. **"term" was checked and deliberately not reserved** — the guard's
  own header says so at `vocabulary.test.ts:75`, and gives the reasoning: it is a writer-facing field
  label in exactly one place (the Pronunciation list's column) and Names and terms never uses it as a
  field label. That paragraph exists so this check is not re-run; it still holds, and this instrument
  adds no field labelled "Term". Do not coin "rename" as a noun.
- a11y sites: the control on a row needs a name that includes the word it acts on, the way
  `Binder.tsx:93` writes `Move ${label} up`. The where-list is a jumpable list and inherits Findings'
  keyboard contract.
- Size: no new chunk. The rename runs where the term list already is, and the load path is
  `readDocument`, already imported by `EditorPage.tsx`.

**What is deliberately not in it.** No term-consistency check: ADR 0186's Limits
(`docs/studio/decisions/0186-the-words-this-project-spells-its-own-way.md:145`) record that flagging a place where the writing spells a listed
name differently "needs near-match detection this studio has not measured", and that an unmeasured
fuzzy matcher is what ADR 0173 refused. The rename is exact-match only.

**Unit size.** Medium, and it stands alone as one commit. It depends on nothing above it.

---

## 5. Write the house rule as data

**The operation.** In the brand rail the writer writes a rule in the brand's own words ("never
'cheap'; say 'affordable'", with the reason) and the rule fires on the exact span in every document of
the job, and in the next job for the same brand. What changes in the work: the brand's own wording
decisions become a check the studio runs, authored by the writer, carrying why.

**The real source.** Two findings give the mechanism and one gives the maintenance.

`research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md` F8 (vale.sh plus Google's and
Microsoft's published Vale styles, checked 2026-09-06; the entry notes vale.sh and the GitHub style
repos are themselves first-party and were reached directly). The form, as the corpus records it:
**"a rule is a small YAML file matching a pattern (a banned word, a required term, a sentence-length
ceiling, a capitalization rule) and a 'style' is a named folder of related rules"**; a project also
keeps **"its own vocabulary file of accepted terms (a product name, a technical term) so the linter
does not flag correct-but-unlisted words"**. Input to output: "a style's rule set plus a document → a
list of flagged spans with the rule that fired, live as the writer works (in an editor plugin) or as a
CI gate". Verdict shape: "plain fact — a rule either matched or it did not; Vale's own rules are binary
or a severity level (suggestion/warning/error), never a numeric score". The entry names this "the
single clearest real precedent found in this whole pass for a MECHANISM (not just a principle) behind
this studio's own ADR 0039 vocabulary table". So the control's form IS in the corpus: rule as a small
named record, style as a folder of them, output a list of flagged spans naming the rule that fired.

`research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md` F20 (ASD-STE100, asd-ste100.org
and Boeing's own Simplified English Checker, checked 2026-09-06) is the older, stronger precedent for
the same shape at industry scale: "~900 dictionary words, each approved for exactly one part of speech
and one meaning, plus 53 writing rules", with real checking software, "entirely mechanical, plain
pass/fail against a fixed list — no score".

`research/copywriting-discovery-the-copywriters-day.md` F27 and F22 give the object's life. F27
(Jackie Barrie, first-party): where a client has no voice document at all, the writer writes "a
lightweight one herself, early in THIS project" — the entry's own point is that this "names a real,
small, second SIZE of the same artifact", and argues the studio's brief-profile voice fields "may want
to support being promoted, later, from a project-scoped answer into the reusable cross-project object".
F22 (proofed.com, practitioner-reported) is the maintenance half: a living guide has single named
ownership, a review cadence plus event triggers, a feedback channel, and **"version-controlled changes
that carry a date and the REASON for the change, not just the new text"**. The entry says plainly what
this sharpens: the guide "keeps CHANGING, with its own dated history of why, which argues for treating
it as a versioned object rather than a static seed value copied at project creation".

**The shipped control it extends.**

- `packages/core/src/craftInstruments.ts:270` — `interface ActiveConstraint { id: ConstraintId;
  number?: number; words?: string[] }`, and `:300` `CONSTRAINT_SHAPES` with three rows:
  `sentence-cap` (a number, default 15), **`avoid`** (a word list — "the writer's own list, in either
  language", `:275`), and `every-sentence-a-question`. **This is the shipped writer-authored rule, and
  it is the closest thing in the studio to Vale.** The file's own argument at `:244` is the studio's
  posture: a constraint is DECLARED, where the writing crosses it the studio says so in Findings,
  nothing is blocked, nothing is scored. What it lacks, precisely: (a) no reason field — a rule cannot
  say why; (b) no replacement — `avoid` bans a word and cannot say what to use instead; (c) document
  scope, not job scope; (d) `ConstraintId` at `:264` is a closed union and the comment says "Adding one
  is a row here plus a case in `checks.ts`", so the SHAPES are code, and only the word list inside one
  is the writer's.
- `packages/core/src/types.ts:41` — `CheckId`, the closed set, and its header at `:32`: it lives in
  `types.ts` because a Format declares which checks run over it (`Format.checkIds`, `:444`), so the set
  "is part of the vocabulary a pack chooses from". `:56` and `:57` are `must-say` and `must-not-say`,
  and the comment at `:53` says the first two "read the job's brief". **Core owns the set; a pack never
  extends it.** A writer-authored rule therefore cannot be a new `CheckId` per rule; it must be one
  check id whose content is data, which is exactly what `constraint` (`:52`) already is.
- `packages/packs/src/briefProfiles.ts:344` — the `must-not-say` field, `shape: 'block'`, "Words or
  claims that may never appear, one to a line", declared at `:413` as `mustNotSayFieldId`. Its comment
  at `:328` records the grounding honestly: the trade bundles mandatories into one brief field and no
  published brief template splits them; what IS published is the split on the checking side (memoQ,
  Trados, Xbench, Verifika all ship a forbidden-term pass separate from a required-term pass). So the
  two fields are the studio's move, made to feed two tests. What it lacks: it is the client's list on
  this job's brief, with no reason per line and no life beyond the job.
- `apps/studio/src/pages/editor/FindingsPanel.tsx` — where every rule's hit already lands, census row
  `precedents.test.ts:128` (the Problems list). Vale's output shape and the studio's are already the
  same: a list of flagged spans, jumpable, naming the rule.
- `packages/packs/src/formats.ts:1142` (`NAMING_FORMAT.checkIds`) and the same field on every other
  Format — the per-Format declaration of which checks run, `'constraint'`, `'must-say'`,
  `'must-not-say'`, `'superlative'` among them.
- **There is no brand object.** Grepped: nothing in `packages/packs/src` or `packages/core/src`
  declares a brand, and `CAMPAIGN_PROJECT_TYPE.rootNodes` (`projectTypes.ts:430`) is
  `['brief', 'documents', 'sequence', 'materials', 'terms']`. The "brand rail" the draft names is
  part 5's plan, not shipped. The cross-job half of this instrument has nothing to attach to.

**The data change.** Two levels, and they should not be one unit.

Level one, the job: a writer-authored rule with a reason. The honest seam is `ActiveConstraint`
(`craftInstruments.ts:270`), which already carries a writer's own word list and already has a check id
(`types.ts:52`). The change is a new `ConstraintShape` row plus a case in `checks.ts` — the file's own
stated cost at `craftInstruments.ts:263` — carrying a pair (the words to avoid, the word to use
instead) and a line of reason. Declared per Format through `Format.checkIds` (`types.ts:444`), which
every Format already sets, so a video script gets it only if its Format asks for it. **Note the scope
mismatch honestly**: constraints are document-scoped (`constraintsOf(doc)` at
`craftInstruments.ts:312`), and the instrument wants job scope. Moving them to the project is a
migration with the same shape as the brief's (`brief.ts:96` describes that whole migration), not a
field addition.

Level two, the brand: a record that outlives the job, holding the rules and the voice, attachable to a
new project. Nothing in the studio has this shape. `LexiconEntry` and the brief are both explicitly
project-scoped, and `TermsView.tsx`'s head says why in the trade's own terms — "The account-wide
dictionary every checker ships instead is the shape this deliberately refuses". A brand object crosses
that refusal on purpose, and it needs its own ADR and its own storage decision (the repository holds
projects and documents; a brand is neither). **This is the largest single thing in C0 and the draft's
own line "carried by the brand across jobs" is where it hides.** ADR 0186's Limits and the M15 roadmap
row ("Cross-project reuse (decided at C5)") both already own the question.

**The form, pinned.**

- The rule's authoring is the **Craft drawer's constraint rack** (`CraftTab.tsx`, census row
  `precedents.test.ts:120`), which is where the writer already pulls a constraint on and types its
  words. Not a new surface: the rack exists and the row is a row.
- The rule's firing is **Findings** (`FindingsPanel.tsx`), unchanged. Vale's own output shape is the
  Problems list, so the transcription is already done.
- Patterns needed: a text field and a list, both of which every shipped view writes. No new
  `patterns.test.ts` row.
- Precedent line for `CraftTab.tsx`'s head, extending the existing one: Vale's rule-as-a-small-record
  and style-as-a-folder, plus ASD-STE100's one-meaning-per-word dictionary, citing
  `research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md`. Both are recorded with their
  own form, so this is a real transcription and not a claim.

**Guard obligations.**

- `vocabulary.test.ts`: **do not coin "rule" — the studio already says it loosely, and already has its
  own word for this thing.** "Rule" is writer-facing today as ordinary English in at least three
  places: `apps/studio/src/pages/editor/ProjectNodeView.tsx:49` ("none of those limits or rules exist
  for it"), `apps/studio/src/pages/help/helpContent.ts:319` ("the same rule every menu in this studio
  follows") and `:708` ("One rule shapes every one of these"). More to the point,
  `helpContent.ts:465` already describes the shipped constraints in this instrument's own words:
  "**Rules you set yourself for this piece**: a cap on the sentence, words you are avoiding … where
  the writing crosses a rule you set, Findings says so under Constraints". So the studio's name for a
  writer-authored rule is **constraint**, with a shipped record (`craftInstruments.ts:270`), a shipped
  surface (`CraftTab.tsx`) and a Help page that already explains it. Recommend constraint, and coin
  nothing.
- **"brand" is a new noun** if level two is built. It appears once in writer-facing text today, as
  ordinary English in a list (`apps/studio/src/pages/help/helpContent.ts:1402`, "a brand, a legal
  name, a quotation"). It would need its own row, because a brand in a brief's tone field and a brand
  as an object the studio stores are two meanings waiting to meet.
- a11y sites: a rule row is a labelled field group; the reason is a described-by, not a title
  attribute (`titleAttribute.test.ts` guards the native attribute from creeping back).
- Size: `CraftTab-*.js` is budgeted at 11 kB in `apps/studio/.size-limit.json` and loads on demand. A
  rule row with a reason is small; the check's code lands in core, which is in the entry chunk (195 kB).

**What is deliberately not in it.** The studio never judges whether a claim is proven. A24 item 4's
certainty words beside an unproven claim ship as a rule the writer can edit — the same posture
`superlative` already takes (`types.ts:58`), a plain word-list match with no verdict under it.

**Unit size.** Level one is medium and stands alone. Level two (the brand object) is large, needs its
own ADR, and should not be attempted inside C0 — it is M15's row.

---

## 6. Cut a pillar and see what it touches; cut an asset out of the Message

**The operation.** The writer selects a pillar in the Message and sees, before cutting, every asset
that carries it; and cutting an asset out of the Message is one gesture, the asset arriving with the
proposition and the pillars on it. What changes in the work: the edit at the top is made with its
consequences visible, and a new asset is born knowing which idea it carries.

**The real source.** This is the one instrument whose evidence is the studio's own 2026-08-11
deliverables pass rather than a discovery entry, and the harvest says so plainly (rows 19 and 20).
Row 19's evidence cell: "2026-08-11 deliverables pass §5 rank 2: 'change the value prop once, see the
10 assets that use it'. Practice claim from the pass, **no tool named**." Row 20's: "2026-08-11
deliverables pass §4: steps 1 to 4 create the constraints, steps 5 to 11 consume them, as one object
graph rather than eleven disconnected documents. **The discovery entries add no operation here.**"
The five discovery entries and the 23-document brief catalogue record nothing for either half.

**Form not in corpus**, for both halves. The one thing a web check would need to see, for the reach
view: how a tool that holds a dependency graph shows what an edit will touch BEFORE the edit — the
nearest real families are a rename preview in an IDE (the "N usages in M files" panel that opens
before a refactor commits) and a CMS's "where used" list on a reusable component. Neither is in the
corpus. For the cut: nothing needs checking, because the studio already ships it (below).

**The shipped control it extends.**

- `packages/core/src/jobFindings.ts:149` — `findJobObservations`, and `:170` the pillar reading:
  on the source, for each lane section, whether any asset carries its title as a keyword, and if not,
  the finding "No section in another document names the Pillar "X" as a keyword." (`:185`). On an
  asset, whether it names any lane at all (`:190`). **This is the reach relationship, computed
  already** — it is the same data the reach view needs, read from the opposite direction: today it
  reports the pillars nothing carries; the instrument wants, for one named pillar, the assets that do.
- `packages/core/src/jobFindings.ts:55` — `JobObservationId = 'pillar' | 'payoff' | 'proof'`, and
  `:65` `JobWords`, which exists so "no writer-facing sentence here contains a word core invented",
  taking `source`, `lane` and `proof` from the pack's own slot labels. Any new sentence the reach view
  says must take its words the same way.
- `packages/packs/src/projectTypes.ts:436` — `jobObservations: ['pillar', 'payoff', 'proof']` on
  `CAMPAIGN_PROJECT_TYPE`, with the comment "All three, because all three are the campaign's own pain
  (ADR 0193)". **This is the availability seam, and it is already exactly right**: a type with no
  source document declares none and the module produces nothing for it (`jobFindings.ts:44`).
- `packages/packs/src/formats.ts:600` — `MESSAGE_FORMAT.laneRole: 'pillar'` and `:601`
  `proofRole: 'proof'`, with the comment at `:596`: "The Pillar slot IS the thread lane's declaration
  … No other first-party Format declares either."
- `apps/studio/src/pages/editor/EditorPage.tsx:2280` — `jobObservationsFor`, the on-demand load of
  every document in the job. Same seam as instrument 4.
- `packages/core/src/derivedDocument.ts:112` — `copySection`, and `:136` the comment "THE LANES
  TRAVEL (ADR 0193) … an asset cut from the Message arrives already carrying which idea it carries,
  which is what makes 'no asset carries this Pillar' a fact and not a chore". Lines `:123` to `:142`
  are the mechanism: the source section's own threads plus the lane slot's own name.
- `apps/studio/src/app/commands.ts:659` — the derive generator, path
  `File ▸ Add document ▸ Add document from <source role>` (`:381`). **The cut is shipped as a menu
  command, from the pack's `repurposeTargets`**, and its own comment at `:646` distinguishes it from
  the blank-add row: this one "copies the words, records where they came from, and is offered only
  where the pack says the two Formats are related".
- `apps/studio/src/pages/editor/InspectorTab.tsx:295` — `<h3>Keywords</h3>`, the per-section keyword
  card. This is where a section's pillar is named by hand, and where the reach view's counterpart act
  lives.

**Correction to the draft, stated under ADR 0222 §2.** The draft calls this instrument's shipped half
"the coverage bar (M1, ADR 0193)". The code disagrees: `CoverageView.tsx` is a **read lens** about
materials and per-section coverage (`readLenses.ts:13`, census row `precedents.test.ts:116`,
"Per-material used/unused finding"), and the M1 capability shipped as **job findings in the Findings
panel**, not as a bar. `roadmap.md` row 15 has M1 landed under ADR 0193 with the title "The campaign
that knows itself", and `jobFindings.ts:1` names M1, M2 and M3 as its own three. `git log` was not
needed: no ADR claims a coverage bar shipped, and the draft is a scratchpad plan rather than a record,
so nothing is being reverted. The build should say "the job's findings", not "the coverage bar".

**The data change.** For the cut: **nothing.** It ships. `MESSAGE_FORMAT.repurposeTargets`
(`formats.ts:637`) declares what a Message is cut into, the menu is generated from it
(`commands.ts:659`), and the pillars travel (`derivedDocument.ts:142`). Adding an asset kind is adding
an id. The draft's "New: the cut as a gesture" is already true as a command; what is not true is
"one gesture" in the sense of direct manipulation, and turning a working menu command into a drag would
be building a second way to do one thing.

For the reach view: one new reading, and it is not a new record. `findJobObservations` already loads
every document and already computes carrier-of-a-lane (`jobFindings.ts:135`, `namesALane`). The
reach view asks the same question per lane name and returns the carriers rather than their absence.
The honest shape is a second exported function in `jobFindings.ts` taking the same `JobFindingsInput`,
so core learns nothing new about campaigns. Availability rides `ProjectType.jobObservations`
(`projectTypes.ts:186`) unchanged — a type that does not declare `'pillar'` gets no reach view,
automatically.

**The form, pinned.**

- The reach view is a property of the selected pillar section, so it belongs in the **right dock,
  Inspector** (ADR 0013 container 4: "selection-driven; new capabilities arrive as collapsible GROUPS
  here … never as new tabs"). It is a card beside Keywords (`InspectorTab.tsx:295`), Sources (`:780`),
  Takes (`:1057`) and Promises (`:1463`) — the exact shape the container was designed for, and no tab
  budget is touched.
- The pattern is a list that can grow: `patterns.test.ts:293` names it — "a bound on a list that keeps
  growing", `from:` `BoundedList` (`pages/editor/BoundedList.tsx`), whose own reason is the owner's
  report that the grows-forever shape "afflicts every Inspector card". A campaign with thirty assets
  is exactly that case, so the card must be a `BoundedList`, not a bare `<ul>`.
- Rows are jumpable to the asset, which is the studio's shipped click-to-jump idiom (Findings, Binder,
  Skim). No new pattern.
- Precedent line for `InspectorTab.tsx`'s head, extending the existing one (census row
  `precedents.test.ts:138`, "After Effects' Properties panel / Premiere's Effect Controls"): the reach
  card's own form has **no external precedent in the corpus**, and the head must say that honestly and
  cite `reference/c0-grounding-2026-09-11.md` (this file) for the check that found none, plus ADR 0193
  for the reading it inverts. `precedents.test.ts:42` accepts a `reference/…md` citation, and `:224`
  checks the file exists on disk — so this file must be committed before that line passes, which is
  the ordering the build brief needs to know.

**Guard obligations.**

- `vocabulary.test.ts`: no new noun if the card uses the pack's own words. **"Pillar" is already
  writer-facing** at `formats.ts:576` and means exactly this; **"Keyword"** is the shipped word for
  the mark that carries it (`InspectorTab.tsx:295`, `jobFindings.ts:23`). Both are unreserved today and
  neither has a second meaning, so nothing new is needed. Do not coin "reach": as a noun it would name
  a thing the studio does not otherwise have, and the card can be titled in the pack's words.
- **"campaign" and "message" are both reserved** (`vocabulary.test.ts:341`, `:404`), homed in
  `packages/packs/` and Help. The Inspector is editor chrome, so the card's own strings must not say
  either word — it takes them from `JobWords` (`jobFindings.ts:65`), which is precisely why that
  interface exists.
- a11y sites: the card is a heading plus a list; `BoundedList` carries its own count and
  `aria-expanded` (`patterns.test.ts:303`). The jump target needs an accessible name that includes the
  document title.
- Size: the Inspector loads with the editor, so the row is "all JS a writer loads (gzip)" at 340 kB. A
  card and a second reading in core are small.

**What is deliberately not in it.** No cascade: seeing what a pillar touches never edits the assets
that carry it. ADR 0038's refusal of live transclusion (`derivedDocument.ts:16`) is the same refusal
one level up — a derived asset is the writer's own document from the moment it exists.

**Unit size.** Small, and it stands alone as one commit. It is the cheapest instrument in C0 and the
only one whose data, availability seam and load machinery all already ship.

---

## Order and dependencies

The build order, with the reason for each place.

1. **Instrument 6, the reach card.** First because it is small, it depends on nothing, and every
   piece it needs is shipped: the reading (`jobFindings.ts:149`), the load (`EditorPage.tsx:2280`), the
   availability seam (`projectTypes.ts:436`), the container (`InspectorTab.tsx`) and the pattern
   (`BoundedList`). It also commits this grounding file, which instrument 6's own precedent line has to
   cite and which `precedents.test.ts:224` checks exists on disk.
2. **Instrument 4, the rename across the job.** Second because it is the second-cheapest and it
   proves the cross-document act on a record that is already project-scoped (`lexicon.ts:55`), with the
   where-list wearing the shipped Findings form. Everything after this benefits from a landed
   multi-document write.
3. **Instrument 1, the strike and the read-back.** Third because it is the brief, and instrument 3's
   routes are anchored to the one strategy it leaves standing. Its own cost is the core record for the
   confirmed mark, which is small and self-contained.
4. **Instrument 5, level one: the writer's rule with its reason.** Fourth because it extends a
   shipped record (`ActiveConstraint`) on a shipped surface (the craft rack) and needs nothing above
   it. Level two, the brand object, does not belong in C0: it is M15's row and needs its own ADR.
5. **Instrument 2, mining the material.** Fifth because it is the largest that can be finished, and
   because its keyword decision (use `Keywords`, not a second "Tags") reads better once instrument 6
   has made the keyword the studio's word for "which idea this carries". Split into three commits: the
   passage keyword, the board with merge, the insert-here command.
6. **Instrument 3, the skeleton, the routes and the cull.** Last because it depends on instrument 1,
   and because it is the only one that changes a structural cap (`singleDocumentFormatIds`,
   `projectTypes.ts:418`), which needs the live-Message fact decided first. Its skeleton half may turn
   out to be already shipped: verify that a new Message opens as the empty named sequence F4 describes
   before writing code.

**The old §4's meters, attached to their instruments** (from the harvest's last section, row by row):

| Meter (part 5 §4) | Instrument | Note |
|---|---|---|
| The Rule-of-One header (§4.1) | 1 | The pin the strike leaves standing. Shipped half: `PromiseStrip.tsx:41`. |
| The two rungs beside it (§4.1) | none of the six | Meter of op 23, which is C7's awareness lane. Stays where it is. |
| Copy's findings (§4.2) | 4 and 5 | The rename and the writer's rule are the two operations the finders would read. |
| The facts panel (§4.3) | 3 | Only its "options kept with their names and notes" row, which is `Take.name` / `Take.note` (`takes.ts:67`, `:78`). The rest is other instruments' readouts. |
| The coverage bar (§4.4) | 6 | Both halves: the pillar's reach and the cut. Shipped as job findings, not a bar — see the correction under instrument 6. |
| The promise lane (§4.4) | none | Meter of no operation found. Stays a part 5 candidate. |
| The proof ledger (§4.4) | none of the six | Meter of op 41 (numbered claims and a reference pack), which is not one of the six. |
| The offer's facts (§4.4) | none | Its nearest operation is op 25, refused today (FR-U094, ADR 0060). |
| The mandatories strip (§4.4) | 5, partly | It reads must-say and must-not-say (`briefProfiles.ts:313`, `:344`), which instrument 5 extends with a reason. Its own operation (op 24, pre-cleared blocks) is not in C0. |
| The Arabic strip (§4.4) | none of the six | Meter of ops 27 and 43, which are M11's. |
| The awareness ribbon (§4.4) | none of the six | Meter of op 23, C7's. |
| The rhythm strip (§4.4) | none | Meter of no operation found. |
| The sequence shelf (§4.4) | none needed | Its operation is shipped (C3, ADR 0205). |
| The reading pull (§4.4) | none | Meter of no operation found. |
| The Slide lens (§4.5) | none | Meter of no operation found. |
| The Pair lens (§4.5) | 3, as a form only | Not shipped (`readLenses.ts:12`). The routes lens reuses the translations grid instead (`DeliverablesView.tsx:759`). |
| The craft rail (§4.6) | 2 and 3 | Memory holds op 7 (the cited swipe), and the rail's checklists are op 45's meter; op 10, the skeleton, is instrument 3's and the rail does not hold it. |
| The brand rail (§4.6) | 5 | Both levels. The brand object it implies is not shipped and is M15's row. |
| The Message as canvas (§2 step 4) | 6, 4 and 3 | Not a meter: the object the operations act on. |

## Found along the way

One thing worth building that is not among the six, recorded rather than added: **`Take` carries a
client-facing reason nowhere.** `Take.note` (`takes.ts:78`) is the writer's own, and
`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5 distinguishes it explicitly from
the one-line pitch a client reads ("straightforward, can feed into the SEO keyword"). Harvest op 48
names it; it is a one-field change on a shipped record and it belongs to M6, not to C0.
