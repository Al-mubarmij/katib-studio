# Pronunciation reshaping — the grounded build spec (2026-08-22)

> **BUILD STATUS (2026-08-22): BUILT as ADR 0073.** Every recommendation below held against
> working software — the widget-not-underline route (fork 1), keep-both-surfaces (fork 2),
> and always-shown-when-anchored (fork 3) were all taken; the anchor rides `PronunciationTerm`
> as an optional field with the full ADR-0072 lifecycle mirrored; the variant/stress fields
> shipped as plain `<input>`/placeholder copy. Built in an isolated worktree that does NOT
> touch `EditorPage.tsx` or `TeleprompterLens.tsx` (the orchestrator owns those, to merge with
> a concurrent Preview-lens build); the teleprompter DISPLAY of `AutocueLine.guides` and the
> EditorPage canvas/command wiring are the orchestrator's remaining integration, specced in the
> build report. See `decisions/0073-pronunciation-reshaping.md` and `research/pronunciation-guides.md`
> Part D (as-built).

**What this is.** The durable, on-disk spec for reshaping the Pronunciation deliverable,
per the owner's decision recorded in `research/pronunciation-guides.md`'s "Open decisions
— RESOLVED by the owner 2026-08-21" and restated in `NOW.md`: the guide moves **inline in
the script, anchored to the word** (the trade's at-first-mention convention), **and** is
**surfaced in the teleprompter**. LEX-027 (a stress hint + an optional variant/dialect
field) folds into the reshaped entry — it does **not** get bolted onto the old detached
list. This is one batched grounding pass (CLAUDE.md's "ground a whole phase in one pass"
rule), covering all seven elements the brief named. **No product code was written; this
is docs only.**

**Owner's hard rule, restated.** Zero invention. Every new surface below is mapped to a
shipped studio control by file:symbol, or flagged honestly where none exists.

---

## Part A — element by element

### 1. Inline pronunciation at first mention (NEW surface — mechanism-deep)

**Real source.** Two independent broadcast/production citations, already in the corpus
(`research/pronunciation-guides.md` §A2, checked 2026-08-21 — re-read, not re-bought):
- Texas A&M–Commerce broadcast-writing guidelines: *"After using the exact word, use a
  pronouncer after, to help with saying difficult words: PRIME MINISTER IZATOOTE
  (ee-za-TOO-tee) IS AT THE WHITE HOUSE."* — the respelling sits in **parentheses directly
  after the word**, at first mention.
- Debbie Grattan Voiceover Talent, "How to Write a Voice Over Script": commercial VO
  single-column script format is "the copy and direction in brackets **with pronunciation
  notes inline**" — the same placement, independently arrived at in a different
  production discipline.
- **Why parentheses work at all** (`pronunciation-guides.md`, "Found along the way"):
  broadcast convention holds that parenthetical material in copy is **not read aloud** —
  an eyes-only zone the presenter silently uses to calibrate, then speaks only the word
  outside it. This is the mechanism, not just the look: the pronouncer is stage direction,
  never spoken text. (Flagged there as search-synthesis, not an AP Stylebook primary
  source — probable, not certain.)

**Shipped studio control it reuses.** The anchored-record family already has the exact
lifecycle this needs, most recently extended in ADR 0072 (LEX-037, do-not-translate) —
read as the template, not re-invented:
- `RangeAnchor` (`packages/core/src/document.ts:237-243`, extends `DurableTextRange`) —
  the durable range every anchored kind rides.
- `captureDurableTextRange` (imported `document.ts:65`) — captures the exact phrase at
  creation; a collapsed selection or unknown section refuses (`document.ts:1404-1405`,
  the `createDoNotTranslate` shape).
- The **one `updateSection` re-anchor funnel** (`document.ts:1098-1135`) — every anchored
  kind's re-anchor call sits in this one function (`reanchorScreenNotesForSection` at
  `:1133`, `reanchorDoNotTranslateForSection` at `:1135`); a pronunciation anchor would add
  one more call in the same funnel, not a second funnel.
- Cut slice/restore, all-or-nothing on an id clash: `sliceDeliverablesForSection` /
  `restoreDeliverablesForSection` (`documentDeliverables.ts:946`, `:969`),
  `removeDeliverablesForSection` (`document.ts:1249-1267`, which calls
  `removeDoNotTranslateForSection` at `:1256` — a pronunciation-anchor sibling call would
  join it).
- `.ktb` validation + identity claiming: `parseDeliverables` (`ktb.ts:256`) and
  `claimDoNotTranslateIdentity` (`ktb.ts:1116`, called at `:1262`/`:1300`/`:1362` for
  documents/versions/cuts) — the exact three-loop shape a pronunciation anchor would copy.
- Duplicate/import remint: `remapDeliverables` (`documentDeliverables.ts:1269`, called
  `document.ts:743`) re-mints ids and re-points anchors on copy.
- Tolerant read pattern: `readDoNotTranslate` (`documentDeliverables.ts:394-412`) — a
  damaged anchor or a duplicate id is skipped, never a reason the document fails to open;
  `readTerms` (`documentDeliverables.ts:451-478`) already has this same tolerant shape for
  `PronunciationTerm` itself (blank term rows are *kept*, not dropped, because the writer
  pressed "Add" on purpose — the opposite posture from a blank shot row, and worth keeping
  for the reshaped record too).
- Selection-to-anchor gesture: the Insert-menu-plus-right-click row pattern
  (`apps/studio/src/app/commands.ts:1165-1180`, `edit.addDoNotTranslate` — "Keep as-is (do
  not translate)", `group: 'notes'`, gated by `canAddDoNotTranslate`, `whyDisabled` names
  "Select the phrase... first"). A pronunciation row would add an `edit.addPronunciation`
  (or similar id) command in the exact same group, beside `edit.addComment` (`:1114`),
  `edit.addOnScreenText` (`:1128`), `edit.addQuoteCard` (`:1140`), `edit.addShotRow`
  (`:1154`), `edit.addDoNotTranslate` (`:1170`) — five existing rows, this makes six.

**New-surface? Yes — the anchor field on `PronunciationTerm` and the capture/reanchor/Cut/
`.ktb`/remint plumbing are new**, but every one of the five paths above is a *mirror*, not
an invention: ADR 0072 is the literal worked example of adding exactly this to the family,
built two days before this pass. **What genuinely needs form-grounding** (not mechanism —
mechanism is fully covered above): where the inline mark *draws* on the canvas (§ below,
under "the marks ladder is full") and what widget renders the respelling text itself
(§ below, "the delivery-marker precedent").

**Open questions.**
- **The marks ladder has no room left for a sixth underline.** `marks.css` has spent all
  three underline *styles* (solid = source link `--w-chart-2`, dotted = screen note
  `--w-chart-6`, dashed = shot passage `--w-chart-3` **and** do-not-translate
  `--w-chart-4`) and effectively all the safe categorical tokens (`--w-chart-1` is the
  find-hit accent, `--w-chart-5` is refused as verdict-red under ADR 0004). A sixth
  anchored kind cannot get a distinct dashed-style/chart-token pairing the way
  do-not-translate did — that combination is why do-not-translate already had to share
  the dashed *style* with the shot passage and win only on colour. Pinned by
  `marks.priority.test.ts` (`LOWER_RUNGS`, currently five entries;
  `.pc-comment`/`.pc-comment--resolved`/`.pc-source-passage`/`.pc-screen-note`/
  `.pc-shot-passage`/`.pc-do-not-translate`). **Recommendation below (§ "the
  delivery-marker precedent") sidesteps this by not needing a seventh underline rung at
  all.**
- **Which occurrence counts as "first mention"?** The trade's convention is real but
  presumes a human decides where the parenthetical goes (a writer choosing the sentence,
  not an algorithm scanning for a name's first appearance). This studio's own no-AI/
  no-automatic-detection rule (CLAUDE.md, "Studio: no AI / no judgment near-term") means
  the anchor should be **writer-selected**, exactly like every other anchored family
  (select the word, run the command) — never auto-found. This also sidesteps a real
  failure mode the trade convention doesn't have to solve: the studio's own "first
  mention" is whatever the writer selects, once, by hand; the record has no idea if this
  is the term's first appearance in the document and does not need to, because no source
  claims a pronunciation guide auto-detects placement.
- **One anchor per term, or many?** The trade's own convention is once per *script* (at
  first mention only, never repeated), which argues for **`anchor?: RangeAnchor` as a
  single optional field added to the existing `PronunciationTerm`** (Part B, fork 1) rather
  than an anchor-per-occurrence array — matching `ShotRow`/`ScreenNote`/`DoNotTranslate`'s
  own one-anchor-per-record shape.

---

### 2. Pronunciation in the teleprompter (NEW surface — mechanism-deep)

**Real source.** Corpus already covers this with an honest, mostly negative result
(`pronunciation-guides.md` §A4, checked 2026-08-21) — re-read, and re-checked with two
fresh, targeted queries rather than re-buying the whole survey:
- **No dominant teleprompter product ships a pronunciation feature.** Autocue (market
  leader since 1955), PromptSmart, CuePrompter — none found, confirmed again this pass.
- **One small, real counter-example:** PrompterOne (open-source browser teleprompter,
  <https://github.com/managedcode/PrompterOne>) ships inline markup —
  `[pronunciation:/prəˌnʌnsiˈeɪʃən/]` typed directly into the script, rendered at the
  reading surface with the guide as primary text and the original spelling kept as
  secondary context. Small/non-industry-standard, but a genuine precedent for pronunciation
  guidance living *where it's read*.
- **New this pass, targeted search (2026-08-22):** broadcast newsroom prompter software
  (Fortinge ForPrompt Studio News, Telescript ProNEWS, Autoscript WinPlus-IP News) all
  integrate with newsroom systems (ENPS, iNEWS) over the MOS protocol to pull scripts in —
  but no source found documents a "pronouncer" field carried through that integration.
  **Honest negative result, corroborating rather than contradicting the corpus's existing
  finding** — these systems move *script text*, and a pronouncer note, where it exists at
  all (AP's own separate published guide), is not shown to travel with it into the
  prompter glass.
- **The form question the corpus already half-answers:** AP's own guide entries interleave
  the pronouncer with the term already — `Mikhail Saakashvili -- sah-kahsh-VIH'-leh` — and
  the TAMU-Commerce citation (element 1, above) shows it working *inside real read-aloud
  copy*, in parentheses, right after the word. There is no separate "teleprompter-specific"
  form documented anywhere distinct from the inline-at-first-mention form itself — which is
  the strongest evidence that surfacing it in the prompter should be **the same
  mechanism as the inline canvas mark**, not a second, prompter-only design.

**Shipped studio control it reuses — the load-bearing finding of this element.** The
teleprompter does **not** read the deliverables record at all today; it reads a
purpose-built derived structure that is architecturally close kin to the mark-decoration
machinery, which is what makes this buildable without inventing a new rendering path:
- `autocueBlocks(doc)` (`packages/core/src/export.ts:140-150`) builds `AutocueBlock[]` —
  `{ sectionId, header, lines: AutocueLine[], cues }` — the ONE structure both the `.txt`
  export and `TeleprompterLens.tsx` render, so "the file the presenter is emailed and the
  view the writer judges it in cannot disagree" (the function's own doc comment,
  `:129-138`). **The prompter is explicit that it excludes everything not spoken**:
  "Materials, comments, delivery marks and the translations are not in it because they are
  not in the script" (`TeleprompterLens.tsx:30-31`). A pronunciation note is not spoken
  either — matching element 1's own finding that the parenthetical is an eyes-only,
  never-voiced annotation — so surfacing it here is consistent with that exclusion rule
  rather than a violation of it, provided it renders as chrome beside the line, never as
  words the `.txt` export or the word count would pick up.
- `AutocueLine` (`export.ts:112-117`) is `{ text, runs: TextRun[] }`. `autocueLines`
  (`export.ts:191-208`) builds it via `collapseWhitespace` (`:217-238`), which produces a
  **character-index MAP from the collapsed sentence back to the ORIGINAL `section.body`
  offsets** — "that map is the whole trick that lets formatting survive the collapse: a
  mark is recorded against the writer's own string, and the prompter line is a different
  string" (the function's own comment, `:214-216`). `runsThroughMap` (`:241-261`) then
  walks that map and asks, per character, "which `TextMark`s cover the ORIGINAL offset
  `at`?" (`mark.start <= at && mark.end > at`, `:251`) — **structurally identical to how
  `overlaps()` already answers "does this anchored record's range touch this
  paragraph?"** (`documentDeliverables.ts:1049-1051`, the function LEX-038's
  `sourceMarksByParagraph` already reuses, `:1381-1412`, to show a source paragraph's
  anchored marks beside its translation pair). A pronunciation anchor's `RangeAnchor` could
  be threaded through the exact same collapsed-index map `autocueLines` already computes,
  giving each `AutocueLine` the (zero or more) pronunciation anchors whose original-body
  range falls inside it — no new range-matching logic, the same technique twice.
- **The rendering precedent — a standing widget, not a hover icon or a second underline.**
  `chrome.ts:401-433` already draws a **`Decoration.widget`** at a marked passage's anchor
  start for the delivery marker: *"The marker is its OWN widget, standing, never revealed
  on hover... it is furniture beside the writing"* (`:402-410`). Built by
  `buildDeliveryMarker` (`apps/studio/src/pages/editor/canvas/sectionTools.ts:84-103`) — a
  real `<button>`, `tabIndex = -1` (off the Tab path through the manuscript, matching
  every other piece of "furniture beside the writing"), click opens the record it points
  at (`onOpen?.(rowId)`, `:100`). This is the trade convention's own shape almost exactly:
  a short annotation standing beside the word, always visible (matching
  `annotated-text-interaction.md`'s refutation of hover-reveal, already in the corpus),
  clickable to the record's home. **Recommendation:** the inline pronunciation guide is a
  second instance of this exact widget kind — a small `(chur-NOH-bil)`-style button
  standing after the anchored word, built the same way `buildDeliveryMarker` is, sited at
  `range.to` (the word's end) rather than `range.from` — reusing `matchRanges`
  (`apps/studio/src/pages/editor/canvas/find.ts:86`) exactly as the delivery marker does at
  `chrome.ts:414-419`. **This sidesteps the marks-ladder exhaustion problem in element 1**
  entirely: the guide would not need a seventh underline rung (style + colour) at all — it
  is furniture beside the text, the same category the delivery marker already is, not a
  text-decoration competing for the same ladder. In the TELEPROMPTER, the identical short
  parenthetical widget renders inline in `TeleprompterLens.tsx`'s `Runs` component
  (`:83-99`) — the SAME text the canvas shows, because both sides would read the same
  `PronunciationTerm.respelling` off the same anchored `RangeAnchor`, honouring "one fact,
  one home" (ADR 0013).

**New-surface? Yes for the render wiring** (extending `AutocueBlock`/`AutocueLine` to carry
matched pronunciation anchors, and adding the widget to `Runs` in `TeleprompterLens.tsx`),
but the **mechanism is not new** — it is the same collapsed-index-map technique
`autocueLines` already runs for `TextMark`, applied to a `RangeAnchor`, rendered with the
same `Decoration.widget` pattern the delivery marker already ships. Genuinely nothing here
requires an invented control.

**Open questions.**
- **Always shown, or on-demand?** The trade sources show the pronouncer printed
  unconditionally at first mention — there is no "toggle it off" convention documented
  anywhere in the corpus. Recommendation: always shown when a term has an anchor, matching
  View ▸ Marks' existing posture for other anchored kinds (a visibility toggle exists at
  the *kind* level, "Kept as-is" etc. — a pronunciation row would likely want its own
  "Pronunciation" row in that same menu, not a separate on/off design). This is a design
  fork the owner should confirm, not one this pass resolves.
- **Does the `.txt` prompter export (`toAutocue`, `export.ts:161-165`) print it too?** The
  file is flattened from the same `AutocueBlock`, so whatever the widget shows could
  equally print as `(respelling)` in the plain-text file a presenter is emailed —
  consistent with the TAMU-Commerce citation's own literal form. Flagged, not decided.

---

### 3. The stress hint (LEX-027 half A)

**Real source.** Fully in the corpus already, no new research needed
(`pronunciation-guides.md` §A1/§A3, BBC Pronunciation Unit + AP News, both independently
confirmed: hyphenated syllables, **CAPITALS** mark the stressed syllable). This is the
studio's own domain match too — a script meant to be read aloud is exactly what the
broadcast form is for, not the dictionary stress-mark convention (Merriam-Webster's ˈ/ˌ).

**Shipped control it reuses.** The existing respelling `<input>`
(`DeliverablesView.tsx:1212-1224`, placeholder `"Say it like"`) — **no new control.**
Two small copy changes: the placeholder moves toward a hyphenated-CAPS example
(`chur-NOH-bil`, already the model comment's own example,
`documentDeliverables.ts:187`), and the CAPS-for-stress convention gets one added line in
the `deliverable.pronunciation` help topic (`apps/studio/src/pages/help/helpContent.ts:
655-667`), which today explains respelling-vs-IPA but never states the stress convention.

**New-surface? No.** This is UI copy only — the model already forbids parsing/enforcing
(`documentDeliverables.ts:172-174`, "nothing is generated, and no pronunciation is ever
guessed from spelling"); caps-for-stress must stay a written HINT, never validated,
enforced, or auto-capitalized, matching that same comment's intent.

**Open questions.** None load-bearing. Where the hint LIVES changes with the reshaping: if
the entry moves toward an inline capture-from-selection flow (element 1), the placeholder/
help copy travels with it into whatever the reshaped entry's respelling field becomes —
still the same input, wherever it ends up sited.

---

### 4. The variant/dialect field (LEX-027 half B)

**Real source.** Dictionary-grounded, confirmed with fresh, targeted verification this
pass (the corpus did not yet carry this citation — the earlier LEX-027 grounding note in
`reference/phase3-grounding-2026-08-21.md:132-133` claimed it was "already in the corpus,"
which was checked this pass and found **not actually written there** — corrected here,
written to the corpus in the same commit):
- **OED / Oxford Dictionaries** give British and US pronunciations as standard on every
  non-obsolete entry, plus a labelled "World English" pronunciation where a word
  originates in or is predominantly used in another English-speaking region — each
  regional usage **clearly labelled** (British, Australian, Scottish, Irish, Indian, South
  African, US, Canadian, and sub-regional labels like "Northern"/"Yorkshire" within Britain
  itself). Sources: [OED, "Pronunciations for Regional
  Englishes"](https://www.oed.com/information/understanding-entries/pronunciation/british-english-pronunciations/regional-englishes/),
  [OED, "Pronunciations for World
  Englishes"](https://www.oed.com/information/understanding-entries/pronunciation/world-englishes/),
  [Oxford Dictionaries (US), "Guide to the
  dictionary"](https://premium.oxforddictionaries.com/us/words/guide-to-the-dictionary).
  Checked 2026-08-22. **This is the mechanism**: a variety is a per-entry LABEL, open-ended
  across a real, growing list of regions — not a fixed enum a dictionary publisher commits
  to in advance.
- The AP guide itself (already in the corpus) is implicitly per-person: its entries are
  named individuals' own names, respelled the way that specific person says them
  (`Sonia Sotomayor -- SOHN'-ya soh-toh-my-YOR'`), which is the "a person's own preferred
  pronunciation" idea in practice, even though no single citation states it as a named
  policy the way OED's regional labels are stated.

**Shipped control it reuses.** One more free-text `<input>`, identical in kind to the
existing `transliteration` field just shipped (`DeliverablesView.tsx:1225-1238`,
`documentDeliverables.ts:195`, ADR 0065) — **no new control, and explicitly NOT a
`<select>` enum**, because OED's own label set is open-ended (new regional labels get
added as the dictionary's own coverage grows) and the studio cannot own a closed list of
world Englishes any more than it owns a closed list of Arabic varieties (contrast
LANG-011's Arabic register picker, which IS a closed BCP 47 subtag set for a reason — a
pronunciation variant is closer to OED's free labels than to a controlled vocabulary).

**New-surface? No.** A plain `<input>`, residue-free like `ipa`/`transliteration`
(`documentDeliverables.ts:194-196`'s own pattern, `readTerms`'s trim-then-omit-if-blank
shape at `:465-468`).

**Open questions.** None load-bearing. Label wording ("Variant" vs "Dialect" vs "For this
reading") is a naming choice for the build pass, not a grounding gap — `vocabulary.test.ts`
should be checked for a collision the way every other new field was (LANG-011's own
`register` field was checked and cleared; the same check applies here, expected to clear
the same way since neither "variant" nor "dialect" holds a reserved meaning today).

---

### 5. The detached list's fate (design fork — presented, not decided)

**Real source.** The corpus's own §A2 verdict, reread for this specific question: **two
complementary forms, not rivals.** BBC's Pronunciation Unit and AP both maintain a
**standing reference list** (compiled once, reused across scripts) *and* the trade's own
scripts carry the pronouncer **inline** at first mention — the same term, in both places,
for two different consumers (a compiler/researcher building the list once; a presenter
reading a specific script). Neither source describes replacing one with the other.
`pronunciation-guides.md`'s verdict is explicit: *"the studio ships only the standing-list
half... the trade's OTHER half — the pronouncer traveling with the word, inline — has no
equivalent anywhere in the studio."* This reads as an ADD, not a REPLACE.

**Recommendation (not a decision): keep both.** The list (`Pronunciation` node in
Deliverables) stays as the standing, document-wide reference — every term the writer has
ever recorded, anchored or not — and the canvas/prompter widgets are the inline
at-first-mention *view* of whichever of those terms are anchored. This also solves a real
practical problem neither "replace" option solves cleanly: a term can exist before it has
anywhere to anchor (a name not yet written into the script, or one mentioned in Materials
but not yet in the draft), and the list is where it lives until the writer selects its
first mention. Concretely: `deliverables.terms` keeps its existing shape (add a term
without a selection, exactly as today); a term GAINS an anchor only when the writer runs
the new Insert/right-click command on a selection, which either creates a brand-new term
pre-filled from the selection or (open UX question, not resolved here) offers to attach
the anchor to an existing unanchored term with a matching `term` string.

**What real tools do with "a list AND at-first-mention inline"** — the direct precedent
for this fork, not previously in the corpus: CAT/localization tools keep a **termbase**
(a standing glossary, e.g. memoQ/Trados term bases, SDL MultiTerm) entirely separate from
**inline QA flags** that fire on a specific segment when a termbase entry's word appears —
two artifacts, one authoritative list and one occurrence-level surfacing, exactly the shape
recommended above. This is corroborating, not load-bearing — the broadcast citations
already carry the weight; flagged here as the closest structural analogy from a third
industry corner (Reference to memoQ/Trados term-base + terminology-QA behavior is
well-established product documentation; not independently re-verified this pass — treat as
corroborating, not primary).

**Open questions.** Whether an unanchored term should visually differ from an anchored one
in the list (e.g., a small "not yet placed in the script" note) is a UI-polish question for
the build pass, not a grounding gap.

---

### 6. Hand-off

**Real source.** No new research needed — this is the studio's own existing wiring,
confirmed file:line (the corpus's own honest-false-negative note, `pronunciation-guides.md`
§ "Export," already resolved a grep miss here on 2026-08-21).

**Shipped control it reuses.**
- `pronunciationTable`/`pronunciationCsv`/`pronunciationHtml`
  (`packages/core/src/deliverableExports.ts:462-483`ish) — the three-column (now four,
  since LEX-016's transliteration column) CSV/HTML export.
- `publish.ts:49-50` imports both; `publish.ts:288-291` wires
  `'publish.deliverables.pronunciation-csv'`/`'-html'` into the `03-deliverables/` folder,
  gated by `hasTerms(document)`.
- `PUBLISH_BUILDER_REVISION` (`publish.ts:411`), currently `'2026-08-22b'` (bumped twice
  same-day already, by LEX-036 then LEX-037/ADR 0072, per ADR 0021 §5's "ADR 0021 §5, a
  same-day second change takes a suffix" rule).

**What changes.** If the reshaped entry adds `anchor`, `stress-hint-copy` (no data change,
copy only), and `variant`, the exported table gains at minimum a "Variant" column (mirroring
how LEX-016 added "Transliteration" the same way, `deliverableExports.ts`'s own recent
precedent) and, if the inline widget's parenthetical form is also meant to reach the
hand-off script text itself (open question from element 2), the hand-off's own script
rendering (`editorHandoffHtml`/`handoffSectionHtml`, the same functions ADR 0072 extended
for `[kept as-is]`) would need the equivalent treatment for a pronunciation note — a
plain, labelled inline note, never a lock icon or colour (ADR 0004), matching
`[kept as-is]`'s own precedent exactly.

**`PUBLISH_BUILDER_REVISION` obligation (ADR 0021).** Any of the above changes hand-off
BYTES, so the revision must move again on whichever day this ships —
`'2026-08-22b'` → the next date, or a same-day `'…c'` suffix if it lands the same day as
another byte-changing feature, per ADR 0021 §5's already-established pattern.

**New-surface? No.** Pure extension of an existing, already-wired export path.

**Open questions.** Whether the inline parenthetical reaches the hand-off's rendered
script text (as `[kept as-is]` does for do-not-translate) or stays canvas/prompter-only is
the one real open question here, tied to element 2's own open question about the `.txt`
export.

---

### 7. Where it lives (ADR 0013 placement)

**Confirmed consistent with the workspace law**, no new placement question:
- The **inline mark** lives on the **Canvas** (a `Decoration.widget`/underline over the
  script, per elements 1–2), exactly where every other anchored mark already lives
  (comments, source links, screen notes, shot passages, do-not-translate all draw on the
  canvas via `chrome.ts`).
- The **standing list**, if kept (element 5's recommendation), stays under **Deliverables**
  — `Pronunciation` is already one of ADR 0025's seven Deliverables children.
  — the workspace law's "one fact has one home" for the *reference* copy.
- The **prompter surface** is `TeleprompterLens.tsx`, the studio's own read lens (ADR 0036
  §1) — not a new location, an existing one gaining one more thing it reads.

No relocation, no new top-level surface, no ADR-0013 exception needed.

---

## Part B — the two structural design forks (recommend, do not decide)

### Fork 1 — a new 6th anchored family, or an extension of `PronunciationTerm`?

**Recommendation: extend `PronunciationTerm` with an optional `anchor?: RangeAnchor`**,
rather than introducing a wholly separate anchor-only record type (the way `DoNotTranslate`
is separate from nothing — it has no non-anchored sibling to extend). Reasons:
1. `PronunciationTerm` already carries everything the inline widget needs to render
   (`respelling`, and now `variant`) — a separate anchor-only record pointing back at a
   term by id would be a second place to keep two ids in sync, the exact duplication ADR
   0025 refused when it kept one anchor lifecycle for two `ScreenNote` kinds
   (`documentDeliverables.ts`'s own comment on that decision).
2. Element 5's recommendation (keep the list) means a term routinely exists WITHOUT an
   anchor (not yet placed in the script) — `anchor?` optional, on the existing type, models
   that directly; a separate anchor-only type would need its own "unanchored" representation
   that duplicates the term.
3. It still gets the FULL lifecycle treatment ADR 0072 gives `DoNotTranslate` — capture,
   the one `updateSection` reanchor funnel, Cut slice/restore, `.ktb` validate + identity,
   Duplicate/import remint — none of that is avoided by keeping it on the existing type;
   `PronunciationTerm` simply gains the same machinery `DoNotTranslate` already has, in
   parallel with its own existing add/set/remove functions.

**What this is NOT**: a claim that no new lifecycle code is needed. It is exactly as much
new plumbing as a clean 6th family would need — this recommendation is about where the
FIELD lives (on the existing type vs. a new one), not about skipping any of ADR 0072's
checklist. See the checklist below.

### Fork 2 — the detached list's fate

Covered in element 5 above: **recommend keeping both** (list + inline), the trade's own
"two complementary forms" finding, not a replacement.

### Fork 3 — how much the teleprompter shows

Covered in element 2's open questions: **recommend always-shown** when a term has an
anchor (matching the trade's unconditional-at-first-mention convention and the studio's own
"no hover, standing furniture" precedent, `annotated-text-interaction.md`), with the View ▸
Marks "Pronunciation" row as the one visibility control (matching every other anchored
kind's own toggle) rather than a second, prompter-specific on/off.

---

## Part C — the anchored-lifecycle checklist a 6th-family-shaped change needs

Mirroring ADR 0072 §2's own checklist exactly, restated for `PronunciationTerm.anchor`:

1. **Tolerant read.** `readTerms` (`documentDeliverables.ts:451-478`) gains anchor
   validation using the same `isAnchor()` guard `readDoNotTranslate` already uses
   (`:375-385`); a term with a damaged anchor reads as an unanchored term, never a reason
   the document fails to open.
2. **Capture.** A `createPronunciationAnchor`-shaped function in `document.ts`, mirroring
   `createDoNotTranslate` (`:1396-1411`) exactly — refuses on unknown section, collapsed
   range, or blank ids; sets the anchor on an existing term id (new decision point vs.
   `DoNotTranslate`: does capture create a NEW term, or attach to an existing one? Element
   5 flags this as open).
3. **Re-anchor.** One more call inside the existing `updateSection` funnel
   (`document.ts:1098-1135`), alongside `reanchorScreenNotesForSection` and
   `reanchorDoNotTranslateForSection`.
4. **Cut slice/restore.** `sliceDeliverablesForSection`/`restoreDeliverablesForSection`
   (`documentDeliverables.ts:946`, `:969`) gain pronunciation-anchor handling,
   all-or-nothing on an id clash, matching every existing kind.
5. **`.ktb` validation + identity.** `parseDeliverables` (`ktb.ts:256`) validates a
   pronunciation term's anchor like a screen note's; a `claimPronunciationIdentity`
   function mirrors `claimDoNotTranslateIdentity` (`ktb.ts:1116`), called in the same three
   loops (documents/versions/cuts).
6. **Duplicate/import remint.** `remapDeliverables` (`documentDeliverables.ts:1269`)
   re-mints the term's anchor id and re-points its section, alongside every other kind it
   already remints.
7. **Detach behaviour (ADR 0019).** A rewritten line detaches the anchor visibly — but
   (per element 5's recommendation) the TERM ROW ITSELF is never deleted, only its inline
   marker stops drawing; this differs from `DoNotTranslate`, whose whole record IS the
   anchor (nothing to keep once detached) — `PronunciationTerm` has real content (`term`,
   `respelling`, `variant`) that survives independent of the anchor, closer to how a
   `ScreenNote`'s `primary`/`secondary` text survives its own detach.
8. **Guard obligations.** `marks.priority.test.ts`'s `LOWER_RUNGS` array only needs
   extending if Fork 1's widget-not-underline recommendation is NOT taken (i.e., only if a
   build later decides the inline mark DOES need its own underline rung after all); if the
   `Decoration.widget` route is taken instead, no ladder-file change is needed at all — one
   more reason it is the recommended route. `precedents.test.ts`'s CENSUS needs a
   `Precedent:` line added to `TeleprompterLens.tsx`'s head comment (it currently carries
   none) and to `chrome.ts`/`sectionTools.ts` if the widget mechanism counts as a
   newly-transcribed surface there, citing this file and
   `research/pronunciation-guides.md`. `vocabulary.test.ts` needs a check for "variant" and
   whatever the inline-command label ends up being (e.g. "Add pronunciation guide") — not
   run this pass; flagged for the build pass.

---

## Pre-production, honesty, and no-invention constraints (recap, all held)

- **Pre-production only.** Nothing here touches recorded audio, a finished read, or
  anything post-shoot — the reshaping is entirely script-and-canvas-side, consistent with
  "the studio's place is PRE-PRODUCTION" (CLAUDE.md). The prompter itself is a REHEARSAL
  surface, already established (ADR 0036 §1, "a live view beside the writing, not an
  export you open somewhere else" — TeleprompterLens.tsx's own doc comment), not the shoot.
- **No AI, no auto-detection, no scoring.** Every anchor is writer-selected by hand (element
  1's own open question, resolved that way); the stress hint is copy, never parsed or
  enforced (element 3); the variant field is free text, never validated against a list
  (element 4); nothing here checks, grades, or guesses a pronunciation from spelling —
  the existing model comment's own rule (`documentDeliverables.ts:172-174`) is unchanged.
- **No fake scores or colour verdicts (ADR 0004).** The inline widget is a plain labelled
  respelling, exactly like the delivery marker it's modelled on and the `[kept as-is]`
  hand-off note it echoes — never a padlock, never a warning colour.
- **Feature availability as data (the pack-is-data rule).** Whatever gates
  `edit.addDoNotTranslate` today (offered only where the project declares a `translations`
  node, ADR 0072 §6) is the WRONG gate to copy verbatim for pronunciation — pronunciation is
  not translation-specific, it is universal to any script meant to be read aloud. The real
  condition is closer to "this project type has a Script document at all" (already true for
  every current project type) — flagged so a build pass does not accidentally copy
  do-not-translate's Arabic/translation-specific gate onto a universal feature, which would
  be exactly the mistake the "feature availability is data per project type" rule (CLAUDE.md)
  exists to catch.

---

## Flags — concept-only, no mechanism found

None of the four logic-bearing elements (1, 2, 3, 4) are concept-only — each has a
mechanism-level citation and a shipped control mapped above. The one place this pass came
closest to a concept-only citation was corrected rather than left standing: LEX-027's
"variant" field was cited in the earlier phase-3 grounding note
(`reference/phase3-grounding-2026-08-21.md:132-133`) as "already in the corpus," which this
pass found to be **not actually true** — no Oxford/OED content existed in
`pronunciation-guides.md` before today. It has now been verified against a real, named
mechanism (OED's own regional-pronunciation-label pages) and written back to the corpus in
the same commit as this spec, so the gap does not recur.

**What fights the studio's pre-production identity:** nothing found. The reshaping stays
entirely inside script + canvas + prompter (a rehearsal surface) + hand-off — no element
requires a recorded take, a finished video, or any post-shoot artifact.
