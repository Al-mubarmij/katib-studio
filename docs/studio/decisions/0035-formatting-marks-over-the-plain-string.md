# 0035 — Formatting marks: five of them, stored over the plain string

**Status:** Accepted (2026-08-18, owner — decision D3, approved as revised on 2026-08-17) — the ADR the N7 roadmap row requires before that phase may begin.

**Relates to:** ADR 0002 (packs are data) · ADR 0003 (one continuous editable page) · ADR 0004 (no fake scores; colour never carries meaning alone) · ADR 0011 (explicit save) · ADR 0012 (`.ktb`) · ADR 0014 (ProseMirror is the one canvas) · ADR 0019 (durable range comments — the substrate) · ADR 0020 (exact Material-passage links — the same substrate) · ADR 0025 (captions are plain text by design) · ADR 0027 (Hand off) · ADR 0028 (the marks ladder: one declared voice per kind).

**Supersedes nothing.** It closes the schema file's own recorded refusal — "No marks at all in stage 1: the manuscript model stores plain strings, so bold/italic would have nowhere to be saved" — by giving them somewhere to be saved. `Section.body` stays a plain string.

## Context

The owner asked for a formatting toolbar. `reference/menus-terminology-research-2026-08-17.md` Task 3 answered the question underneath it and its answer is the reason this is an ADR rather than a UI ticket: **a formatting toolbar is not a UI task in this studio, it is a data-model change first.** `canvasSchema` is instantiated as `new Schema<CanvasNodeName, never>({ nodes })` — the `never` is not a placeholder, it is the recorded decision — and `Section.body` is declared as a plain `string` in four separate interface declarations, with `sync.ts` requiring the round trip to be byte-identical so that "nothing a writer typed is quietly reformatted".

Task 3 also ruled out the cheap route. Writing `**bold**` or `==highlight==` into the stored string is what some minimal tools do, and it would collide head-on with two things this studio already has: the byte-identity rule, and Find/Replace plus the Arabic-correct concordance, both of which read the literal typed string. Synthetic markup characters would corrupt what Find sees and what gets counted as a word.

And it named the safe route, which is not new here: **this codebase has already proved twice that range-based metadata can be layered over an unmodified plain-string body.** Comments (ADR 0019) and exact Material-passage links (ADR 0020) both anchor to UTF-16 offsets into `body`. Task 3's own conclusion is that if marks are stored as spans in that same coordinate space rather than as characters in the string, then **Find/Replace, the concordance, and the word and runtime counts do not need to change at all.**

**D3 as the owner revised it (2026-08-17):** "bold + highlight only" was rejected as too minimal. The set is **bold · italic · underline · highlight · text colour** — Google Docs' basic-bar set, the standard minimum every editor carries.

## Decision

### 1. Marks are SPANS over the body, never characters in it

```ts
export type TextMarkKind = 'bold' | 'italic' | 'underline' | 'highlight' | 'color'

export interface TextMark {
  kind: TextMarkKind
  /** UTF-16 offsets into the section's own body — the coordinate space comments and links already use. */
  start: number
  end: number
  /** `highlight` and `color` only: a declared swatch id. Never a raw colour value. */
  value?: string
}
```

They live on the section that owns the text: `Section.marks?: TextMark[]`. Optional and residue-free, exactly like `Section.reel` — a section nobody has formatted carries no key, unmarking the last span deletes the array, and every reader goes through `marksOf(section)`, which reads a missing or damaged value as `[]`.

**Why on the Section and not on the document.** Comments live on `doc.comments` because a comment is a record ABOUT a passage with its own identity, state and timestamps; it outlives the words and detaches visibly when they go. A formatting mark is not a record about the text, it IS a property of the text: it has no identity worth keeping, no state, and no meaning at all once its range is gone. Putting it beside the string it decorates is what makes every operation that already moves a section's words — Cuts, Duplicate, Move, `.ktb` remint — carry it without a second lookup, and what makes a mark whose text was deleted simply cease to exist rather than become an orphan the studio has to explain.

**Why not the durable-anchor substrate.** Comments and links re-anchor through quote-plus-context evidence and can end up visibly DETACHED. That is exactly right for a note somebody wrote about a sentence. It is exactly wrong for bold: a writer who bolds three words and then rewrites the sentence around them does not want a "detached bold" reported in Findings. Marks therefore use plain offsets and a plain remap rule (§4), and a mark that loses its text is dropped in silence, because that is what every editor does and what the writer means.

### 2. Five marks, and named swatches rather than a colour picker

Bold, italic and underline carry no value. Highlight and text colour carry a **declared swatch id** from a small named set — `green`, `blue`, `red` and so on — and never a raw hex value.

Three reasons, and only the first is about tidiness. **ADR 0004:** a value the writer sets must be plainly labelled, so the studio stores the writer's choice as "Green", not as a number a later reader would have to interpret. **The design system:** there is one type scale, one set of faces and one palette, and N6's boundary already refused an accent picker for the same reason; swatches resolve to the categorical `--w-chart-*` tokens the marks ladder already uses (ADR 0028), and deliberately never to the `--w-status-*` family, so a coloured word can never read as a verdict. **Themes:** a stored `#ffcc00` would be wrong the moment the writer switches to `ink`; a named swatch is right in both.

**There is no yellow, and amber is not among the highlights.** Both fall out of the two rules above rather than from taste, and both were settled by N7's own walkthrough, which shipped a swatch labelled "Yellow" that painted a green. The studio has ONE categorical palette — teal, blue, green, amber, red, purple — and no yellow is in it; a swatch whose name and whose colour disagree is exactly the mislabelled value ADR 0004 exists to prevent, so every name here is the colour the token really is. The palette's amber is then excluded from the highlight set for a second reason: it is already the comment tint (ADR 0028, rung 1), and a highlight in the same hue would be that one voice at a different strength, which the ladder reserves for STATE — open versus resolved — and not for a different kind of thing. Highlights are therefore **Green · Blue · Teal · Purple** and text colours **Red · Teal · Blue · Green · Purple**.

The set is deliberately small and lives in core as data next to the type that uses it, not in a pack: a Format decides what a piece IS, and it has no opinion about which colours a writer likes.

### 3. Arabic has no true italic, and the studio says so

This is stated, not solved, because nobody solves it: the Arabic script has no italic form, and every renderer that shows "italic Arabic" is applying a synthetic oblique to upright letterforms. Katib does the same thing every other application does, because the alternative — refusing the button when the selection is Arabic — would be worse: it would guess at the writer's language, and a mixed line would have to guess twice. The button stays available, the result is the browser's synthetic slant, and **the ADR is the place that record lives**. The one thing the studio will not do is claim it is typography.

### 4. Underline must not look like a comment or a source link

ADR 0028's ladder assigns one declared voice per kind, and two of the existing rungs are underlines: an attached source-passage endpoint is a **solid** underline and a screen-note anchor is a **dotted** one. A writer's own underline is a third thing and must be told apart from both at a glance. It draws as a **thicker solid underline in the text's own colour, tight to the baseline** — `text-decoration` on the text itself rather than a `border-bottom` decoration painted by a plugin — where the two anchor voices are thin, offset, and drawn in a categorical accent. Treatment carries the difference first and colour second, as the ladder requires. The find-hit priority rule is unchanged: a current find hit still wins over every lower rung.

### 5. What happens when the words change underneath a mark

Every body write in the studio goes through one funnel, `updateSection`, which is already where comments, exact links and screen-note anchors re-anchor. Marks join it with a rule that is deliberately simpler than theirs:

- The canvas supplies its marks with its body. It knows exactly where every span is, because ProseMirror carried them through the keystroke, so nothing is inferred on the ordinary writing path.
- **A body write that arrives WITHOUT marks** — Find and Replace, a back-catalogue import, a take swap — is remapped by common prefix and common suffix. A span entirely inside the untouched head keeps its offsets; one entirely inside the untouched tail shifts by the length delta; one that straddles the changed region is clipped back to the untouched parts and dropped if nothing is left.

That rule is conservative on purpose: it is exactly right for the single-run replacement that Find and Replace actually makes, it never invents a mark over text the writer did not format, and where it cannot be sure it removes formatting rather than spreading it. Formatting is the one kind of metadata where losing a little is a smaller harm than claiming a little.

### 6. Where marks render, and where they are dropped in silence

| Surface | Marks |
| --- | --- |
| The editable canvas | Rendered. |
| The teleprompter lens (N7) | Rendered — prompter emphasis is real practice. |
| Hand off HTML (`00-START-HERE.html`, the script page, the editor-handoff page) | Rendered, as `<strong>`, `<em>`, `<u>` and `<span>` with a class. |
| Email HTML export | Rendered, inline-styled like everything else in that file. |
| Plain text (`.txt`), Markdown (`.md`), Script + sources (`.md`), the autocue `.txt`, captions, every CSV | **Dropped, silently.** |

The dropping is the part that needs saying out loud, so it is written here and in each serializer: a teleprompter file is defined by being unadorned, ADR 0025 already states that captions are plain text by design, and a CSV cell has nowhere to put emphasis. Markdown could carry `**bold**` and deliberately does not — round-tripping a `.md` back in would then produce a body containing literal asterisks, which is the byte-identity rule broken by the back door. **No output ever gains a marker character it did not already have.**

### 7. The bar is contextual, small, and never the only route

Task 3's evidence across the three tools closest to this studio's posture — iA Writer, Ulysses, Bear — is consistent: a small, contextual, hideable bar of at most five or six marks, never a ribbon, always with keyboard parity so the bar is an accelerator rather than the only way in. This studio already has that exact component: `SelectionCommentBar`, the floating row that appears over a real body selection, built after the comment-discoverability correction of 2026-08-15 precisely so that no capability is reachable only from a menu. The formatting controls join that same bar rather than becoming a second floating thing, with ⌘B / ⌘I / ⌘U and the Format menu carrying the same commands through the registry.

## Consequences

- `Section.body` is still a plain string, and Find, Replace, the Arabic-correct concordance, the word count, the reading and speaking clocks, the caption chunker and the sentence splitter all keep reading exactly what they read today. **None of them changes.**
- `.ktb` gains a validated optional field. A document written before this ADR has no `marks` key anywhere and reads forward unchanged; a document written after it opens in an older build as unformatted prose rather than as corruption, because the marks live beside the string rather than in it.
- `canvasSignature` gains the marks, because the echo guard is a fingerprint of what the canvas RENDERS and the canvas now renders them.
- A mark is not undoable separately from the keystroke that made it: it goes through the canvas's own history at text grain like every other edit inside the writing (ADR 0014 stage 3). There is still one undo route.

## Not included, deliberately

Code, links, headings inside a body, lists, alignment, fonts, sizes, superscript, and any per-writer default. A block-level format is a different question entirely and belongs to `FR-U023`, which stays an owner decision.

**Strikethrough was here, and it moved.** The original set left it out on the studio's own reading — "text struck through is text you have decided not to say — which is what Cuts and Takes are already for." The de-personalization pass overturned that reading; the **Addendum below** adds strikethrough as the sixth mark and says why the old reason does not hold.

## Addendum — strikethrough, the sixth mark (2026-08-20)

The third item of the owner-directed de-personalization pass (after #1 timing pace and #2 the colour picker). It is a data-model decision, which is why it is an addendum to this ADR rather than a toolbar ticket: the set of marks is declared here, and a sixth one changes core's `TextMarkKind`, the canvas schema, and the round trip.

### Why the original exclusion does not hold

The reason above conflated two different operations, and the de-personalization pass's governing rule — design for the standard and the audience, not for one workflow — is what surfaced it. **A Cut removes words**: it takes text out of the manuscript, out of the word count, out of both clocks, out of the prompter and out of every output. **A strikethrough mark removes nothing.** Like the other five marks it is a span over the unchanged plain `Section.body` string (§1), so the struck words are still there, still counted, still on the reading and speaking clocks, still in the prompter and the captions — the writer has simply drawn a line through them. That is the whole point of a formatting mark and the precise difference from a Cut, and it is why the two do not collide: a writer who wants text gone deletes it or Cuts it; a writer who wants "~~£50~~ £40", or an editorial line through a phrase they are keeping for now, reaches for strikethrough. Every editor works this way — a struck word stays in the document and in the word count — so treating strikethrough as a hidden deletion command was the studio-idiosyncratic move, not shipping it.

The evidence is already in the corpus and did not need re-buying (`research/toolbars-and-formatting-controls.md`, F5's three passes). Strikethrough is in Word, Google Docs, Notion, Craft and Pages; in Quill's first toolbar group beside bold/italic/underline; in TipTap's StarterKit; in Lexical's toolbar; and — the single strongest data point, because it is the one surveyed tool built for exactly this genre — in **Final Draft's own four-button floating toolbar (Bold, Italic, Underline, Strikethrough)**. The corpus's own conclusion, written before this item was scheduled: strikethrough "is more universal than either colour control" the studio already ships, and its omission "is now confirmed to be a genuine, cited divergence from BOTH the general and the genre-specific standard." Adding it closes that divergence.

### What it is, exactly — everything in §1–§6, unchanged

Strikethrough is added as a plain, value-less kind, the fourth of that shape beside bold, italic and underline. Nothing about the model in §1–§6 changes; the sixth kind simply flows through the machinery the five already built:

- **A span over the plain string (§1).** `TextMarkKind` gains `'strikethrough'`; `TEXT_MARK_KINDS` places it **after `underline` and before `highlight`**, which is the near-universal toolbar order (Word's Font group; Quill's first group; Final Draft) and therefore the order the contextual bar and the Edit menu show. It lives on `Section.marks` like the rest, residue-free, and `Section.body` is still one plain, undecorated string — so Find, Replace, the Arabic-correct concordance, the word count and both clocks read exactly what they read before, and a struck word is counted and spoken like any other.
- **No swatch (§2).** Like bold, italic and underline it carries no value; `swatchesFor('strikethrough')` is `[]`. The colour model is untouched.
- **A semantic element (§6): `<s>`.** `markSemanticTag` gains `strikethrough → 's'`, the sibling of the `<u>` it already returns for underline and the correct semantic element for struck-but-present text (as opposed to `<del>`, which is edit-tracking deletion — precisely the meaning this mark is NOT). Because the three renderers (`runsToHtml` for the handed-off and email HTML, `MarkedText` for the prompter and every read-only preview, and the canvas schema's `markSpec`) all read that one decision, a copy out of the canvas lands in another application as real strikethrough, and the file a recipient opens carries `<s>`.
- **The same render/drop table (§6), no special case.** Rendered in the canvas, the teleprompter lens, the handoff HTML and the email export; dropped in silence by plain text, Markdown, Script + sources, the autocue `.txt`, the captions and every CSV. It is deliberately on the identical table as the other five — one voice, handled uniformly — rather than being singled out; the words are present either way, so a serializer that drops emphasis drops this too, and no output ever gains a marker character it did not have.
- **The same remap rule (§5) and undo grain.** A body write carries its marks through the keystroke; a write that arrives without them (Find/Replace, a take swap, an import) is remapped by common prefix and suffix; a mark whose text is gone is dropped in silence. Strikethrough is not undoable apart from the keystroke that made it. All of this is the existing funnel, unchanged.

### Its voice on the marks ladder (§4, extended)

§4 made the writer's underline tell itself apart from the two anchor underlines (a solid source-passage endpoint, a dotted screen-note anchor) by being thicker, tight to the baseline, in the text's own colour. Strikethrough needs no such care, because **no rung on the ladder is a line-through** — it is the only `text-decoration-line: line-through` in the studio, drawn in `currentcolor` (the words' own ink, not a categorical accent, because like every §6 mark it IS the writer's words rather than a record about them). A run may carry both underline and strikethrough; because each mark is its own nested element (`<u><s>…</s></u>`), both lines draw and neither erases the other. The toolbar button wears what it does, like the other faces (`.pc-format-btn--strikethrough` strikes its own "S"), following the "each button wears the thing it does" rule already in `canvas.css`.

### No keyboard shortcut — deliberately, with the reason

Bold, italic and underline carry ⌘B/⌘I/⌘U because those are "the three keys every editor carries" — one universal chord each. **Strikethrough has no universal chord**: Google Docs (Mac), Slack, GitHub and Discord use ⌘⇧X; Notion uses ⌘⇧S; Word ships none by default. Picking one would import a single app's convention as though it were universal — the exact "design for one workflow" move this pass exists to correct — and it would spend a slot in a shortcut space this project already knows is fraught (`OPEN-QUESTIONS.md` §A2d: ⌘W is dead in browsers, `Mod+,` is contested, and a forbidden-key table is still owed). So strikethrough ships the way highlight and text colour already do: reachable from the contextual bar, the Edit menu and right-click, with no chord. A chosen chord is a small, well-mapped follow-up the owner can adopt; it is recorded in `OPEN-QUESTIONS.md` rather than guessed here.

### The vocabulary table (ADR 0039)

Checked, per ADR 0039's rule that a new writer-facing word clears `vocabulary.test.ts`. "Strikethrough" carries one meaning and nothing else in the studio claims it, so no reserved-word row is needed — the mark labels (Bold, Italic, … ) were never in the table because none of them collides.

### Consequences

- `.ktb` gains one more valid mark kind. A document written before this addendum has no strikethrough marks and reads forward unchanged; one written after it opens in an older build as unformatted-in-that-span prose rather than as corruption, because — as §1 guarantees — the marks live beside the string, not in it.
- The guards move with the code, in the same commit: the plain-kinds set in `swatches.test.ts`, the declared order in `FormatMarkControls.test.ts`, the toolbar's ordered names and control count in `FormattingToolbar.test.tsx` and `accessibleNames.test.tsx`, and `markSemanticTag`'s row in `textMarks.test.ts` all gain strikethrough; a new stylesheet-reading assertion in `marks.priority.test.ts` pins the line-through voice. The `SelectionCommentBar` count test reads `TEXT_MARK_KINDS.length`, so it moved itself.
- The Help page "Bold, italic and the rest" names six marks now and lists strikethrough among its keywords, so search finds it.
- **No `FR-U###` row moves** — a formatting mark the studio can already store the shape of is not a recovered named capability. It does close `OPEN-QUESTIONS.md` §A2b.

---

## Addendum, 2026-09-04 — §3 is superseded by ADR 0163 §8

§3 above says the studio applies the browser's synthetic oblique to Arabic "because nobody solves
this", and that refusing or altering the control "would guess at the writer's language, and a
mixed line would have to guess twice". Both premises turned out to be wrong when they were
checked instead of assumed.

Nobody solves it *with a slant*; the BBC solves it by removing the slant and keeping the element,
in shipping code (`bbc/simorgh`, five Arabic-script services, with a committed snapshot for
italic Farsi rendering upright). And the guess is avoidable: a `unicode-range`-scoped
`@font-face` decides per codepoint, so an Arabic word inside an italic run stands upright while a
Latin word on the same line keeps its real italic — verified in Chromium.

What §3 got right and what still holds: the button stays available, the mark model is unchanged,
and the studio does not claim the result is typography. What changes is only what an Arabic run
renders. The full reasoning, the sources and the one line that overturns it are in **ADR 0163 §8**.
