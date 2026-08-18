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

Strikethrough, code, links, headings inside a body, lists, alignment, fonts, sizes, superscript, and any per-writer default. Strikethrough is the closest call and is refused on the studio's own evidence: this is a studio for words that get SPOKEN, and text struck through is text you have decided not to say — which is what Cuts and Takes are already for, with a record and an undo. A block-level format is a different question entirely and belongs to `FR-U023`, which stays an owner decision.
