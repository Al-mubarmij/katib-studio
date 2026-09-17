Sonnet 5 (claude-sonnet-5)

# The reader's link — grounding for road-0b

Read-only code and platform report. Repo: `/Users/monzirbashir/Downloads/deewan-local`. Written incrementally while reading; every claim is from a file this session opened or a page this session fetched directly, cited by file:line or URL. A platform fact this session did not read on the vendor's own page is marked "not confirmed."

This grounds `road-0b` only: the link a writer sends so a second person can read the hand-off page and leave notes that come back onto the writer's page. It does not cover T1 (a live co-writing session) — a sibling pass is grounding that, and `docs/studio/research/a-link-that-lets-a-guest-work.md`, `live-shared-editing-in-a-browser-editor.md` and `running-live-shared-editing.md` are its evidence, read here only for contrast.

---

## A. The code map, re-verified

### A1. `editorHandoffHtml` — the page itself

`packages/core/src/deliverableExports.ts:1172-1334`, exported function:

```
export function editorHandoffHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  format: Format | null | undefined = null,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
  sectionNote?: { label: string },
  ownWords: readonly LexiconEntry[] = [],
): ExportedFile
```

Returns `{ filename, mime: 'text/html', content }` (deliverableExports.ts:1333). It builds one self-contained page: `<!doctype html>`, one inline `<style>` block, no `<script>`, no `<link>`, no external asset (deliverableExports.ts:1266-1332). Confirmed at `:1268` — `lang` is set once on `<html>`, `dir="rtl"` added only when the packet's language is RTL.

**Exactly what markup a section gets** — `handoffSectionHtml` (deliverableExports.ts:982-1158), called once per section (`:1191-1193`):

- `<section class="handoff-section">` — **no `data-section-id` or any other attribute naming which studio section this is.** The only per-section identity on the page is a plain ordinal, `<span class="num" dir="ltr">1.</span>`, printed beside the heading text (`:1016`). This is the single biggest gap for anchoring; see §B.
- `<h2 dir="auto" [lang="…"]>` — the section's title (`deliverySectionTitle`), auto-direction and, since ADR 0164, an explicit `lang` attribute when the run's script disagrees with the page's own language (see below).
- **The body.** Two shapes, chosen by whether the section carries a per-paragraph direction override (`paragraphDirectionsOf`, `packages/core/src/paragraphDirection.ts:131-135`):
  - **No override (the ordinary case):** ONE `<pre class="script" dir="auto" [lang="…"]>` holding the section's whole `Section.body` string, run through `runsToHtml(textRuns(section.body, marksOf(section)))` (`:1032-1035`). `runsToHtml` (`packages/core/src/export.ts:678-693`) only escapes text and wraps formatting marks (`<strong>`/`<em>`/`<u>`/`<span>`) around runs — it inserts no other markup and drops no characters. Because `<pre>` is `white-space:pre-wrap` (CSS at `:1292`), every blank line and hard break in the stored string renders verbatim. **The practical result: for a section with no direction override, the `<pre>`'s rendered text is byte-identical to `Section.body`** (once HTML entities are decoded back by the browser). `hardBreak` already serializes to a literal `\n` inside `Section.body` (confirmed by `where-the-studio-stands-for-sharing-2026-09-17.md` §4, itself re-checked against `schema.ts:167-175`), so a soft line break inside a paragraph survives inside the one `<pre>` too.
  - **With an override (rare — a per-paragraph `dir` the writer set, ADR 0175):** the section is split into ONE `<pre>` PER PARAGRAPH (`bodyParagraphRanges`, `packages/core/src/paragraphDirection.ts:66-79`, which splits on a run of 2+ newlines), each with its own `dir`/`lang`, and **a paragraph whose trimmed text is empty is skipped entirely** (`if (!text.trim()) continue`, `:1040`). The parts are joined with a bare `'\n'` (`parts.join('\n')`, `:1157`), which lands as a text node *between* two `<pre>` elements — outside either `<pre>`, so it is ordinary HTML whitespace, not part of either paragraph's stored text.
- Then, in order: the hand-off note (if the recipe declares one), the translator's note, do-not-translate phrases, one `<table class="facts">` per marked shot passage, one `<p class="cue">` per lower-third, one `<blockquote>` per quote card (`:1054-1155`) — all escaped, all wrapped in `dir="auto"`/`lang` attributes via `autoDirAttrs`.
- `</section>`.

Sections are joined with `.join('\n')` (`:1193`) — the same bare-newline-between-elements shape as the paragraph case above, at the section boundary too.

**WCAG 2.2 SC 3.1.2 is already fixed here, and the design brief's item 7 is stale.** `autoDirAttrs` (`packages/core/src/publishChrome.ts:348-351`, called from every block above) already emits `dir="auto" lang="ar"` or `dir="auto" lang="en"` whenever a run's script disagrees with the page's own language, and says nothing extra when it agrees. This shipped as **ADR 0164** ("the handoff page says what language each passage is in") and is asserted directly in `packages/core/src/deliverableExports.test.ts:908-979` — e.g. `:926-927`: `expect(html).toContain('<pre class="script" dir="auto" lang="ar">')` and `expect(html).toContain('<h2 dir="auto" lang="ar">')`, and `:977-978` for a table cell in `shotListHtml`. **The page already satisfies SC 3.1.2 Language of Parts at the block level** (heading, paragraph, table cell, blockquote — each gets its own `lang` when its script disagrees with the page). It does not sub-mark a language switch *inside* one block (a name in Latin script inside an otherwise-Arabic paragraph, say) — that is `autoDirAttrs`'s own stated limit (`publishChrome.ts:340-346`: "the mark is per ELEMENT... marking each run INSIDE a cell would need tokenisation this file does not have"), which is a real, narrower, already-acknowledged gap, not the "the page sets lang once on `<html>`" state the design brief describes. See §F.

### A2. Every caller of `editorHandoffHtml`

There is exactly one, and it is not a direct import — the function is wired into the packet engine by string id, not by name. `PUBLISH_SERIALIZERS['publish.deliverables.handoff']`, `packages/core/src/publish.ts:680-690`:

```ts
'publish.deliverables.handoff': (context) =>
  editorHandoffHtml(
    context.document, context.labels, context.format, context.language,
    context.chrome, spansFor(context), context.sectionNote, context.ownWords ?? [],
  ).content,
```

`PUBLISH_SERIALIZERS` is `Readonly<Record<string, PublishSerializer>>`, `PublishSerializer = (context: PublishContext) => string` (`publish.ts:366` and `:503`). A repo-wide grep confirms no other non-test file imports `editorHandoffHtml` directly (`packages/core/src/deliverableExports.ts` is the only non-test hit besides `publish.ts`'s string-keyed dispatch). This matters for a future Worker: **the serializer already returns a plain string of HTML with no DOM/browser API dependency** — it is pure `packages/core` TypeScript, so the same function, called with the same `PublishContext`, can run wherever the studio app runs it today (nothing here requires calling it again from a Worker; the Worker only ever stores/serves the bytes the studio already produced and PUT).

`PublishContext` (`publish.ts:298-364`) carries `document`, `labels`, `chapterClock`, `briefFields`, `brief?`, `ownWords?`, `format`, `pace?`, `language?`, `chrome?`, `takes?`, `sectionNote?` — no network, no id, nothing recipient-shaped. It is pack configuration handed in by the app, never read off the document.

### A3. `PublishView.tsx` — the Hand off page

`apps/studio/src/pages/editor/publish/PublishView.tsx`, 1105 lines.

- **How a preset is chosen.** `recipe.turnoverPresets` renders as a button row, `role="group" aria-label="Package for"` (`:932`); each button calls `applyPreset(preset.itemIds)` (`:944`) to tick that named subset of `items` — hand-toggleable afterward. Absent for a recipe with no `turnoverPresets` (Campaign has none; see §A4).
- **What the one action button actually does.** The writer-facing label is **"Make the folder"** (`:1064`), not "Download" — `run()` (`:637-720`) assembles one `ProductionPacket` per chosen document via `assembleProductionPacket` (`@katib/core`), folds them into an archive via `publishArchive`, then calls `downloadBytes(archive)` (`apps/studio/src/shared/download.ts`) which triggers a browser `<a download>`. The outcome copy is explicit that nothing was *saved* — `handoffMessage` (imported at `:45`) is the shared sentence every download in the studio uses, because a download is handed to the browser, which decides on its own whether and where it lands (`:1072-1078`).
- **Where a second destination would sit.** The button and its outcome live in `<section className="pb-run" aria-label="Make the folder">` (`:1041-1102`). A link destination beside Download reads naturally as a second control inside `pb-run__bar` (`:1042`), beside or below the existing button, with its own outcome area — the section already separates "what will be made" (the facts line, `:1043-1048`) from "the one action" from "what happened" (`pb-outcome`, `:1069-1101`), a shape a second destination can extend rather than replace.
- **Unsaved-document handling.** `dirty` is a prop (`PublishViewProps.dirty`, `:162-163`) computed by the caller from the live document. When `dirty` is true the header prints: *"This document has edits you have not saved. The folder takes it as it is on screen, so those edits are in it."* (`:794-802`) — **Download uses the in-memory, possibly-unsaved document, not the last save.** A link destination inherits this same fact unless a future ADR rules otherwise: it would be built from whatever `contextFor(target)` resolves to at the moment the writer presses the button, which today is the live in-memory document (confirmed by `run()`'s use of `chosenDocuments` and `contextFor`, `:656-667`, the same objects the preflight/outcome/bytesFor logic all read). Flag: nobody has yet decided whether a *link* — which persists and can be reopened — should be pinned to the last *saved* version instead, the way `versionPanel` already is (`:630-635`, gated on `recipe.versionPanel === true`). This is a real open design question, not answered by the existing code.
- **The language picker** (`:759-775`) and the **preflight report** (`:809-...`) sit above the run bar; both are reusable context for a link form (recipient language, what would stop the folder).

### A4. `publishRecipes.ts` and the `PublishRecipe`/`PublishItem` types

Types live in core (`packages/core/src/publish.ts`), data in packs (`packages/packs/src/publishRecipes.ts`), per the file's own header (`:31-32`).

- `PublishItem` (`publish.ts:172-182`): `{ id, label, note, folder, nature: 'out'|'internal', scope?: 'job'|'document', files: readonly PublishFile[] }`.
- `PublishFile` (`publish.ts:104-157`): `{ artifactId, filename, subfolder?, note?, arabicName?, subfolderArabicName? }`. `artifactId` "Names a serializer in `PUBLISH_SERIALIZERS`. Never shown to the writer." (`:105-106`).
- `PublishRecipe` (`publish.ts:204-270`): `{ id, label, blurb, folders, items, neverIncluded, turnoverPresets?, sectionNote?, handoffChecks?, versionPanel? }`. `turnoverPresets?: readonly { id, label, itemIds: readonly string[] }[]` (`:226`) — this is the exact shape a "link" destination would sit beside, per the design brief's item 6. Nothing in the type today expresses a *destination* (download vs. link) at all; it would be a new optional field on `PublishRecipe` (or on `PublishItem`), not a value inside the existing `turnoverPresets` array, which only names subsets of `items`.

**Which project types have a recipe whose packet includes a single rendered HTML page, and which do not — checked exactly, not assumed:**

- `LONG_VIDEO_PUBLISH_RECIPE` (`publishRecipes.ts:60-383`, id `publish.long-video`) declares item `editor-handoff` (`:164-171`): label **"Hand to my editor"**, one file, `artifactId: 'publish.deliverables.handoff'`, `filename: 'editor-handoff.html'`. This is the one and only single-page rendered HTML hand-off in the whole recipe set. Its own `turnoverPresets.editor` preset includes it (`:356-364`).
- `CAMPAIGN_PUBLISH_RECIPE` (`publishRecipes.ts:427-...`, id `publish.campaign`, label **"Copy deck"**) has **no such item at all**, and its own header comment states this as a deliberate, recorded gap (`:406-420`): *"The one-page hand off (`publish.deliverables.handoff`), which ADR 0081 called format-neutral and building this disproved for a non-spoken document... titles itself 'editor handoff', says 'The script and everything derived from it', and appends a Captions block built from the copy — a video artifact derived from a document nobody will ever say out loud. The leak is not this recipe's to fix... it reaches every Newsletter, Thread and Article handed off from a video job today, so it is recorded in ADR 0158."* The Campaign's own "copy" item instead writes `copy.md` via `artifactId: 'publish.script.master'` (`toMarkdown` — Markdown, not HTML; `:436-448`) — one Markdown document per job document (Message plus every asset), never one rendered page.
- **The deliverable-set-to-Format mapping** (`apps/studio/src/shared/productionPacketFoundation.test.ts:27-38`, `SETS_BY_FORMAT`) shows `format.newsletter`/`format.thread`/`format.article` can use **either** `publish.long-video` or `publish.campaign`; `format.message` (Campaign's own live document) and the three ad Formats use `publish.campaign` only. **So a Newsletter/Thread/Article handed off under the video recipe DOES get a `publish.deliverables.handoff` page and could serve a link; the same document handed off under the campaign recipe gets no such page at all.** Availability for the link destination is therefore not simply "per project type" — it is per **recipe choice**, which for three Formats is itself a writer choice at hand-off time. A link destination declared on `PublishRecipe` (as the design brief proposes) tracks this correctly by construction: only `publish.long-video` would declare it, so any document handed off under `publish.campaign` — including a Newsletter using that recipe — correctly has no link option.

### A5. The comment/anchor machinery

**`DurableTextRange`** — `packages/core/src/textRange.ts:42-50`:
```ts
export interface DurableTextRange { id: string; start: number; end: number; quote: string; prefix: string; suffix: string; state: 'attached' | 'detached' }
```
`TEXT_RANGE_CONTEXT = 32` (`:2`) — prefix/suffix are captured up to 32 **graphemes**, grapheme-boundary-safe (`captureDurableTextRange`, `:213-234`).

**`reanchorDurableTextRange(anchor, nextText)`** (`:249-288`) — the pure re-attach function: scores every occurrence of `anchor.quote` in `nextText` by how much of `prefix`/`suffix` matches around it (grapheme by grapheme), picks a winner only if it is unique and scores > 0, else returns `{ ...anchor, state: 'detached' }`. **It needs only `quote`/`prefix`/`suffix` from the anchor — `start`/`end` are recomputed from the match, never trusted as given.** This directly answers §B: a reader's note does not need exact numeric offsets against the live `Section.body`; it needs an honest `quote`+`prefix`+`suffix` extracted from what the reader actually saw.

Two edit-aware refinements exist for the ONE call site that has both old and new text (`updateSection`, not relevant to a note arriving from outside): `growDurableTextRangeAtEnd` and `growOrRemapDurableTextRangeInterior` (`:316-406`), chained by `reanchorDurableTextRangeAfterEdit` (`:418-433`). A note arriving from a link has no "previous body" to diff against — it always takes the plain `reanchorDurableTextRange` path.

**`RangeAnchor`** (`packages/core/src/document.ts:387-389`): `interface RangeAnchor extends DurableTextRange { sectionId: string }`.

**`RangeComment`** (`document.ts:391-398`, current shape, no `from` field yet):
```ts
export interface RangeComment { id: string; anchor: RangeAnchor; body: string; state: 'open'|'resolved'; createdAt: string; updatedAt: string }
```

**Creating a comment from a selection — `addRangeComment`** (`document.ts:1131-1158`):
```ts
export function addRangeComment(doc: StudioDocument, sectionId: string, start: number, end: number, body: string, stamp: RangeCommentStamp): StudioDocument
```
`RangeCommentStamp = { commentId, anchorId, now }` (`:1119-1123`). It calls `captureDurableTextRange(section.body, start, end, stamp.anchorId)` — i.e. it expects `start`/`end` to already be correct offsets into the CURRENT `section.body`, and refuses (returns `doc` unchanged) if the section is missing, the capture fails, the body is blank, or either id already exists. **This is the writer's own in-app "select and comment" path — it is not, by itself, the path a note arriving from a link would take**, because a link's note only carries `quote`/`prefix`/`suffix` (and stale `start`/`end` from the rendered page at build time), not offsets guaranteed valid against today's `section.body`.

**Pulling notes back — `restoreRangeComments`** (`document.ts:1250-1256`):
```ts
export function restoreRangeComments(doc: StudioDocument, sectionId: string, comments: readonly RangeComment[]): StudioDocument
```
It is **all-or-nothing per call**: it refuses (returns `doc` unchanged) if any id in the batch collides with an existing comment/anchor id, or if `rangeCommentIntegrity(next)` reports any issue for the WHOLE resulting document. `rangeCommentIntegrity` (`:1219-1240`) calls `durableTextRangeIntegrity(anchor, section.body)` (`textRange.ts:448-476`) per comment — and that function only checks an anchor's `quote` sits exactly at `start`/`end` in `section.body` **when `anchor.state === 'attached'`** (`textRange.ts:464`); a `state: 'detached'` anchor skips that check entirely. **So `restoreRangeComments` will accept a detached comment (quote preserved, `start`/`end` stale) but will refuse the whole batch if even one supposedly-`'attached'` anchor does not exactly match the live body.** The practical wiring for "Get the notes" therefore has to be: for each incoming note, first call `reanchorDurableTextRange({ id: freshAnchorId, start, end, quote, prefix, suffix, state: 'attached' }, currentSectionBody)` to get a correctly-`attached`-or-honestly-`detached` anchor against **today's** body, build the `RangeComment` from that result, then call `restoreRangeComments` **once per comment** (not as one batch of many), so one bad note cannot block the rest. Nothing in the current code does this end-to-end pull; it would be new orchestration code in the studio app, built from these two existing primitives.

**`reanchorCommentsForSection(doc, sectionId, nextBody, previousBody?)`** (`document.ts:1207-1217`) is the EXISTING in-app re-anchor pass, run whenever the writer edits a section that already has comments — not the entry point for a note arriving from outside, but proof the same `reanchorDurableTextRangeAfterEdit`/`reanchorDurableTextRange` machinery already runs routinely and safely inside the app.

**`matcher.ts`** (`packages/core/src/matcher.ts`, 167 lines) is a **different mechanism for a different fact** — do not conflate it with comment re-anchoring. Its header says exactly what it is for: re-pinning a whole **block's stable id** (a Take, a Cut, a reel marker) to the right paragraph after the paragraph text has been edited, via exact match then Sørensen–Dice bigram similarity (`SIMILARITY_THRESHOLD = 0.6`, `:36`) then mint, with every unreused id returned in `lost` (`ReanchorResult`, `:81-86`). `reanchorTexts(previous, nextTexts, mint)` (`:112-167`) is its core entry point. Comments never go through this file; they go through `textRange.ts`'s `reanchorDurableTextRange` exclusively. The design brief's phrasing ("matcher.ts... the never-silent `lost` list") describes `textRange.ts`'s contract, not this file's.

### A6. The Inspector's Comments card

`apps/studio/src/pages/editor/InspectorTab.tsx`. `CommentCard` (`:372-445`) shows the quote (`comment.anchor.quote`, `:425`), the status line — *"Attached"* or *"Detached — the original words no longer have one clear place"* (`:422-424`) — an editable body textarea, and Resolve/Reopen buttons (`:436-439`). `CommentsGroup` (`:447-...`) is the card itself: `<section className="ed-insp-card" aria-label="Comments"><h3>Comments</h3>`, a compose form when a live selection exists (`:602-627`), an empty state *"No comments in this Section."* (`:628`), then a `BoundedList` of `CommentCard`s (`:633-643`). **Nothing here today shows who wrote a comment** — there is no author field rendered, because none exists on `RangeComment`. Adding `from` (design item 5) would need a new line in this card, and the "typed name, shown labelled as typed" rule (ADR 0004) means it should read as plain text beside the comment, not as an avatar or a verified-looking badge.

### A7. Notice/toast and dialog-shaped precedent

- **Notices**: `apps/studio/src/features/session/notice.ts` — `type Notice = { kind: 'info'|'error', text, action?, sticky? }`, `infoNotice(text)`, `errorNotice(text)`. Rendered once, everywhere, by `apps/studio/src/shared/NoticeToast.tsx` (`ToastNotice`, `NOTICE_WINDOW_MS = 10_000`, `:32`) — non-sticky info clears after 10s, error/sticky stay until dismissed.
- **The one dialog-shaped precedent**: `apps/studio/src/shared/StudioWindow.tsx` — `role="dialog" aria-modal="true"`, a scrim, Escape-to-close, a focus trap (`useFocusTrap`), focus restored to the pressed control on close. Its `variant` prop is currently a closed union of exactly `'preferences' | 'help' | 'about'` (`:45`) — a new share-link form would need either a fourth variant added here or its own small surface citing this file as precedent (per `precedents.test.ts`'s rule), not a second hand-rolled modal.
- **The one tooltip**: `apps/studio/src/shared/Tooltip.tsx` — already used throughout for icon-only controls and disabled-reason text (see PublishView's own `<Tooltip label={blockedWhy}>`, `:1054`).
- **No copy-to-clipboard control exists anywhere in `apps/studio/src`** — a repo-wide grep for `clipboard`/`Clipboard` under `apps/studio/src` (excluding tests) returns only paste-related code in `StudioProvider.tsx` and `useProseCanvas.ts`. A "copy the link" button would be new UI with no existing pattern to cite; it needs its own precedent (a real product's copy-link control) before it ships, per `precedents.test.ts`.

### A8. `packages/ui` — there is no Dialog/Popover/TextField/Select/Button component library

`packages/ui/src/index.ts` exports exactly three things: `cn` (a classnames helper), and `Bidi`/`Ltr`/`ContentDirection` (`packages/ui/src/bidi.tsx`) — bidi-aware text wrappers. **That is the whole package.** There is no `Dialog`, `Popover`, `TextField`, `Select`, or `Button` component anywhere in `packages/ui` or `apps/studio/src` (confirmed by `find`). Every form control in the studio today is a native HTML element styled by CSS class convention — `<select className="ed-input ...">`, `<button className="ed-control ed-control--accent ...">`, `<input className="ed-input">` — the pattern `PublishView.tsx`'s own delivery-language `<select>` already uses (`:762-773`). **A small "who it is for, when it expires" form should be built the same way: native `<input>`/`<select>`/`<button>` with `ed-input`/`ed-control`/`w-label` classes, inside a `StudioWindow` (or a citeable equivalent), never a new component library.** This directly contradicts the design brief's assumption that `packages/ui` holds reusable dialog/popover/text-field/select/button components — it does not; see §F.

### A9. A neighbouring persistence store to copy, and the verified-write helpers

**Copy `apps/studio/src/shared/persistence/savedLinesStore.ts` (52 lines)**, not a per-document store like `versionsStore.ts`/`cutsStore.ts`. Reason: its own header states the exact shape `handoffLinksStore` needs — *"this list is LIBRARY-WIDE, not keyed by document"* (`:6-11`) — because a writer's made links belong to the writer's device across the whole library, the same way saved lines do, not to one document's own record (and per the design brief, explicitly **not** part of the `.ktb`). Its shape: one `localStorage` key (`SAVED_LINES_KEY = 'katib.savedLines.v1'`), `readXxx()` that parses defensively and drops anything not shaped right (`:19-37`), `writeXxx()` wrapped in try/catch so a full/blocked store never breaks the app (`:40-47`), and a `writeXxxVerified()` that calls the shared helper. `handoffLinksStore.ts` would copy this exact shape: `HANDOFF_LINKS_KEY = 'katib.handoffLinks.v1'`, `readHandoffLinks()`/`writeHandoffLinks()`/`writeHandoffLinksVerified()`.

`verifiedLocalStore.ts` exports exactly two helpers (`apps/studio/src/shared/persistence/verifiedLocalStore.ts:2,8`): `readJsonStrict<T>(key, fallback): T` and `writeJsonVerified<T>(key, value): void` — write-then-read-back-and-compare, throwing on mismatch (the pattern `where-the-studio-stands-for-sharing-2026-09-17.md` §2 already documents in full for the other stores). **This has a known limit that applies directly here**: that same code-map report (§2, its own final bullet) already flags that the verified-write pattern assumes a synchronous, local, single-writer store — a link's *notes* are not local at all (they live in D1, fetched over the network), so only the LOCAL half of `handoffLinksStore` (the link records themselves: id, url, ownerKey, expiresAt, state) fits this pattern. Notes pulled from the server are not a `verifiedLocalStore` write; they land on the document via `restoreRangeComments`, a completely different path (§A5).

### A10. The command registry, and Hand off's existing wiring

The Hand off command: `apps/studio/src/app/commands.ts:872-890` — `id: 'file.publish'`, `label: ${HANDOFF_LABEL}…` (the word itself lives in `shared/commandFacts.ts` so the menu and the project-bar control cannot drift), `menu: ['File']`, `group: 'handoff'`, `enabled: (c) => c.editor?.canPublish === true`, `run: (c) => c.editor?.publish?.()`. The comment block above it (`:855-871`) records the naming fight that settled on "Hand off" over "Publish"/"Package"/"Compile" — a new link-related command (e.g. "Copy link", "Revoke link") would need to reuse this same settled word rather than reopen the fight, and would sit in the same `group: 'handoff'`.

### A11. Help content

- `apps/studio/src/pages/help/helpContent.ts:1036-1075`, `handoffPage()` — the Help page for "Hand off," id `'handoff'`. Its current text describes only the `.zip`: *"File > Hand off writes one .zip holding the project's finished material..."* (`:1046`). This paragraph would need a new sentence for the link destination once it ships.
- `apps/studio/src/pages/help/helpContent.ts:1020-1034`, `editorHandoffPage()` — the Help page for the "Editor handoff" *deliverable* itself (the page a link would serve), separate from the Hand off *process* page above.
- **`apps/studio/src/pages/help/helpContent.ts:458`** — the exact line the design brief names, confirmed still current: *"Select words and add a note to yourself. It sticks to those words as you edit, and says so plainly if it comes loose. There are no replies and no collaboration — this is a single-writer studio."* This is the Help text for the writer's own comments feature (ADR 0019) and needs rewording the moment a note can arrive from someone who is not the writer.

### A12. E2E and tutorial coverage

`apps/studio/e2e/handoffTicks.spec.ts` is the real Playwright spec that walks the Hand off page's tick-list/preset behaviour today (found alongside `campaignDeliverables.spec.ts`, `coreflow.spec.ts`, `onDemandSurfaces.spec.ts`, `a11y.spec.ts`, `atMenu.spec.ts` — all of which touch Publish/Hand off surfaces to some degree). No tutorial seed (`apps/studio/src/features/session/tutorialSeed.ts`) currently mentions hand-off or a link.

---

## B. The anchoring question, answered from the code

**Can a script on the reader's page compute `{sectionId, quote, prefix, suffix, start, end}` such that the studio's existing functions re-attach it to the live section body? Yes, for the ordinary case, with one attribute the serializer must add and one honest rule for a rarer case.**

**What the rendered text and the stored `Section.body` differ by, exactly:**

1. **`sectionId` is not on the page at all today.** `<section class="handoff-section">` carries no id, no `data-*` attribute, nothing (`deliverableExports.ts:1015`). The reader's script cannot know which studio section a given `<section>` corresponds to except by counting `<section class="handoff-section">` elements in document order and trusting that order matches `doc.sections` (which it does, since `sectionsHtml` maps `doc.sections` in order at `:1191-1193` — but a script reading only the served HTML has no independent way to *verify* that, and the order is fragile to rely on silently). **The serializer must add `data-section-id="${section.id}"` to the `<section>` element.** This is the one minimal, load-bearing change §D and the design both anticipate; it is not yet in the code.
2. **Paragraph breaks and blank lines**: preserved exactly, as literal characters inside the (usually singular) `<pre>`, because `white-space:pre-wrap` — no loss, no reconstruction needed.
3. **Hard breaks (⇧Enter)**: already a literal `\n` inside `Section.body` (per the schema), so likewise preserved verbatim inside the `<pre>`.
4. **Marks (bold/italic/underline/strikethrough/highlight/colour)**: rendered as `<strong>`/`<em>`/`<u>`/`<span>` wrapping runs of the SAME text, adding no characters and removing none — a browser's own text selection (`Range`/`Selection` API, or `.textContent`) sees straight through them to the same string `Section.body` holds. No loss here either.
5. **Headings, notes, tables, quote cards**: these are NOT part of `Section.body` — they are derived facts rendered from other document fields (shots, screen notes, translator notes). A selection made inside one of these is not a comment on the *body* and has no `RangeAnchor` shape to become; the reader-side script should only allow selecting inside the `<pre class="script">` element(s), nowhere else in the section.
6. **The one real gap — a section with a per-paragraph direction override.** Here the body is split across several `<pre>` elements, joined by bare newline text nodes the browser does not consider part of either `<pre>`'s content, and **any paragraph that is entirely whitespace is dropped from the page outright** (`:1040`). A selection made entirely inside ONE such `<pre>` still yields an exact substring of `Section.body` (that paragraph's own range) and re-anchors cleanly. **A selection that spans two `<pre>` elements inside one section is the one case with no honest guarantee**: the text a browser's `Selection.toString()` returns for a cross-element range includes whatever inter-element whitespace the browser inserts for the gap (browsers vary here, and it is not confirmed this pass which way `2026`-era Chromium/Firefox/Safari render it for two adjacent `<pre>` block elements separated by a bare `\n` text node), and if a dropped empty paragraph sat between the two visible ones, the reconstructed `quote` would not equal the corresponding substring of `Section.body` at all — there is no substring of the stored body that equals "paragraph N's tail plus paragraph N+2's head" when paragraph N+1 was silently omitted from the page.

**Is `start`/`end` needed to be exact, or is `quote`+`prefix`+`suffix` enough?** `quote`+`prefix`+`suffix` is enough — confirmed directly from `reanchorDurableTextRange`'s own signature and body (`textRange.ts:249-288`, §A5): it takes an anchor and a body, and computes `start`/`end` itself from wherever the quote actually sits, scored by how much of the captured prefix/suffix still surrounds it. The `start`/`end` a reader's script sends are useful only as an optimistic hint (and for detecting whether the writer has edited the section at all since the link was made) — they carry no authority once the note comes back.

**The smallest honest rule for a selection that spans two paragraphs:**

- **Within one `<pre>`** (the ordinary case, and also the common two-or-more-paragraph case for a section with no direction override, since then the WHOLE section is one `<pre>`): no special rule needed. The selection's `quote` is however many characters it spans, including any blank lines in between; `reanchorDurableTextRange` handles it exactly like any other quote.
- **Across two `<pre>` elements in one section** (only possible when that section has a per-paragraph direction override): **refuse the note, or clip the selection to the boundary of the `<pre>` where it started**, and say so to the reader (e.g. "select within one paragraph"). Do not attempt to reconstruct a cross-boundary quote from the DOM, because the join gap (§B item 6) is not a substring of `Section.body` in general, and a wrong reconstruction here is exactly the "silently re-pointed" failure both the design and ADR 0019 refuse. This is a narrow, rare case (only sections with an explicit per-paragraph direction override) and an honest refusal there costs nothing the ordinary reader will notice.
- **Across two `<section>` elements**: always refused, by construction — `RangeAnchor.sectionId` is singular (`document.ts:387-389`), so a comment cannot describe a range spanning two sections regardless of the page's markup. The reader-side script should already prevent this at the selection layer (find the nearest ancestor `[data-section-id]` for both ends of the selection; if they differ, do not offer "add a note").

---

## C. The guards the build will meet

**`vocabulary.test.ts`** (`apps/studio/src/app/vocabulary.test.ts`) is a table of RESERVED words with a second meaning to protect — it is not an exhaustive registry of every writer-facing string, so most ordinary words need no row at all. A scoped grep of `apps/studio/src`, `packages/ui/src`, `packages/packs/src` for the words the design brief names turns up real collisions worth a row and some free words:

| Word | Existing writer-facing use (file:line) | Risk for the new feature |
|---|---|---|
| **link** | `'Link to source'` (`apps/studio/src/app/contextMenus.ts:358`); `'Link source passage'`, `edit.link.none` (`apps/studio/src/app/commands.ts:1237-1270`); `'Source links'` Inspector card title (`commands.ts:2167`) | **Already reserved in effect.** ADR 0230's passage-to-source link already owns the bare word "link" as a writer-facing noun. ADR 0234 §3.7 already names this collision explicitly: *"'Link' already means the passage-to-source link (ADR 0230), and the trade has no settled word for the guest."* A reader's-link feature needs its OWN word (the research entries lean toward "Share"), and a `vocabulary.test.ts` row is needed the day either word ships. |
| **note / notes** | `'notes'` (command labels, `commands.ts:1528` etc.); `'Screen-note anchors'`, `'This format has no screen notes.'` (`commands.ts:2177,2186`); `'s change note'` (`StudioProvider.tsx:5604`, `VersionsTab.tsx:35`); `'screen-notes'` (`FindingsPanel.tsx:207`) | **Already loaded**, with at least two existing senses (a Screen note on a shot/lower-third, and a Version's own change note). The actual mechanism behind a reader's feedback is `RangeComment` — the writer-facing word for it in the app today is **"comment"** (the Inspector card is titled "Comments," §A6), not "note." Calling the reader's feedback a "note" risks a THIRD collision; calling it a "comment" (with a `from` field showing who sent it) reuses the existing word correctly instead of coining a new sense. Flag for the ADR that names this. |
| **share / send** | `'shares'`/`'shares with the piece'` incidental prose (`TensionStrip.tsx:10`, `helpContent.ts:576`); `'Send it only if you want the recipient reading...'` (`publishRecipes.ts:300`) | Free. Neither word is a reserved noun today; either is safe to adopt as the feature's own name, pending a `vocabulary.test.ts` row once chosen (ADR 0234 §3.7 requires one before ship). |
| **reader** | `'reader-awareness'`, `'What the reader already knows'` (copy craft concept, `packages/packs/src/briefProfiles.ts:346,423-424`, `ladders.ts:69`); `'a reader skimming'` (`helpContent.ts:401`); source-reader UI (`KeywordBoardView.tsx:32`, Materials full reader) | **Collides hard.** "Reader" already names (a) the audience a piece of copy is written for, a load-bearing craft concept across the Campaign/copywriting Formats, and (b) the Materials "reader" pane. Naming the second person on a hand-off link "the reader" — which is literally how this grounding task and `road-0b`'s own description use the word — would sit a THIRD meaning on an already-doubled word inside the very surfaces (briefs, Materials) where the other two live. This needs its own resolution before any UI ships the word; "recipient" (used once already, incidentally, in `publishRecipes.ts:300`) or "guest" (unused anywhere, per a repo-wide check) are both cleaner. |
| **recipient** | one incidental use (`publishRecipes.ts:300`, "if you want the recipient reading the script against it") | Free in practice; no reserved-word collision. |
| **guest** | none found anywhere in `apps/studio/src`, `packages/ui/src`, `packages/packs/src` | Fully free. (Also the word the sibling T1 research leans toward for a live co-writing participant — picking it here would collide with THAT feature's own naming once it ships, so coordinate before choosing.) |

**`patterns.test.ts`** (`apps/studio/src/app/patterns.test.ts`) rows named today: a tab strip, a single-choice control, a floating menu, a dock splitter, a drawn icon, a keyboard-shortcut chip, a toolbar, a focus trap, a tooltip, a bound-growing list, a filtering combobox+listbox, a keyword field, a responsive item-collapse (`:145-346`). The new surfaces fall under:
- **The small form** (who it is for, when it expires): no existing row covers "a form," because the studio has none composed from a component library (§A8) — it is native inputs, which is exactly what avoids needing a new pattern row at all, provided it reuses `StudioWindow`'s focus-trap/dialog shape rather than inventing a second modal.
- **The list of links already made, with row actions and a copy-to-clipboard control**: the closest existing pattern is **"a bound on a list that keeps growing"** (`:294`, `BoundedList.tsx`) if the links list is capped the way Cuts/Versions are; row actions (revoke, copy) are the same shape `VersionsTab.tsx`/`CutsTab.tsx` already use for their own row actions, which should be the cited precedent rather than inventing a new list-row idiom. **Copy-to-clipboard has no existing pattern row and no existing implementation anywhere in `apps/studio/src`** (§A7) — it will need its own `precedents.test.ts` entry citing a real product's copy-link control (Frame.io's Share row, or similar) before it ships.

**`precedents.test.ts`** (`apps/studio/src/app/precedents.test.ts`) requires a `Precedent:` line in the leading comment of every writer-facing surface file, naming a real transcribed form and citing a `research/*.md`/`reference/*.md` file or an ADR number that must exist on disk and (per `evidence-gate.mjs`'s sibling convention on the web app, not this one — this test only checks the citation resolves) — the CENSUS array (`:52-...`) would need a new row for whatever file becomes the link form/list, citing `research/handing-work-to-a-second-person.md` §3 (Frame.io's Share object — "Comment, Download, Passphrase, Expiration date") as the precedent, which is exactly the shape ADR 0234/the cloud-handoff recommendation already leans on.

**`startupChunks.test.ts`** (`apps/studio/src/app/startupChunks.test.ts:47-59`) already lists `apps/studio/src/pages/editor/handoffSurfaces.ts` as the on-demand chunk covering "Packaging, Deliverables, Hand off" (row: `'Hand-off surfaces chunk (gzip, on demand)'`). `PublishView.tsx` already lives inside this lazy chunk, so a link form/list added directly to it inherits the existing `import()` boundary for free — **no new `ON_DEMAND` row is needed unless the new UI is split into its own separately-lazy module**, in which case a new `{ surface, module, row }` entry must be added here AND a matching row in `.size-limit.json`.

**`.size-limit.json`** (`apps/studio/.size-limit.json`): the Hand-off surfaces chunk's ceiling is **28 kB gzip, on demand** (the row `'Hand-off surfaces chunk (gzip, on demand)'`). Everything the writer-side link UI adds — the form, the list, a fetch call, a copy-to-clipboard helper — counts against this 28 kB, not against the always-loaded `entry JS`/`all JS a writer loads` rows, because it is reached only when a writer opens Hand off. No crypto/Worker/D1 client code belongs in this bundle at all: the studio app only ever calls `fetch()` against the Worker's HTTP API; hashing, tokens and storage are entirely server-side.

**The a11y guards**: `.claude/settings.json`'s `PostToolUse` hook runs `tools/studio-a11y-check.mjs` automatically on every Write/Edit under `apps/studio/*` or `packages/ui/*` — it will run on `handoffLinksStore.ts`, the edited `PublishView.tsx`, and any new component file, with no separate step to remember.

**`records.test.ts`** (`apps/studio/src/app/records.test.ts:34-...`): byte budgets per top-level record — CHARTER.md/CLAUDE.md 8,000 B; NOW.md/HANDOFF.md 12,000 B; LOG.md/roadmap.md 32,000 B; FEATURE-REGISTER.md 48,000 B; OPEN-QUESTIONS §A 28,000 B, §B 32,000 B; `research/INDEX.md` 40,000 B; `reference/INDEX.md` 32,000 B — confirmed current, with the file's own rule: over budget moves lines to the log/archive, never thins the writing or raises the number.

**`records-reachability.test.ts`** (`apps/studio/src/app/records-reachability.test.ts:1-40`): every `docs/studio` markdown file must be reachable within **two hops** from an entry file (CLAUDE.md, NOW.md, HANDOFF.md, LOG.md, roadmap.md, OPEN-QUESTIONS.md, FEATURE-REGISTER.md, STUDIO-IDEA-ATLAS.md, product/CHARTER.md, docs/README.md), via a markdown link, a backticked path, a bare `dir/file.md` token, or `ADR NNNN`. **This file itself needs a link from something reachable within two hops** — it is linked from ADR 0234's own Evidence line already (`0234-...md:8`, which names `working-together-recommendation-2026-09-17.md` and its own dated notes, and ADR 0234 is itself two hops from NOW.md/roadmap.md by the normal row-names-its-ADR convention) — the eventual road-0b ADR should cite this file directly by path so the guard passes cleanly rather than relying on the indirection through ADR 0234.

---

## D. The platform, first-hand

All from `developers.cloudflare.com` unless noted; checked 2026-09-17.

**`wrangler.jsonc` keys.**

```jsonc
// D1
{ "d1_databases": [ { "binding": "<BINDING_NAME>", "database_name": "<DATABASE_NAME>", "database_id": "<DATABASE_ID>" } ] }
// R2
{ "r2_buckets": [ { "binding": "<BINDING_NAME1>", "bucket_name": "<BUCKET_NAME1>" } ] }
// Cron
{ "triggers": { "crons": [ "*/3 * * * *", "0 15 1 * *" ] } }
// Assets alongside a Worker script
{ "assets": { "directory": "./public", "binding": "ASSETS", "html_handling": "force-trailing-slash", "not_found_handling": "404-page" } }
```
Quoted: "To disable a Cron Trigger, set `crons = []`. Commenting out the `crons` key will not disable a Cron Trigger." "You can only configure one collection of assets per Worker," and the `assets.binding` field is "optional, and only useful when a Worker script is set with `main`." (developers.cloudflare.com/workers/wrangler/configuration/)

Not directly relevant here since `katib-share` serves no static assets of its own (it serves stored HTML from R2 and JSON from D1) — `assets` would only matter if a small operator/status page were bundled into the same Worker.

**D1: create, migrations, statements.** `npx wrangler@latest d1 create prod-d1-tutorial` creates a database (developers.cloudflare.com/d1/get-started/). "Each migration is stored as an `.sql` file in your `migrations` folder. The `migrations` folder is created in your project directory when you create your first migration" (developers.cloudflare.com/d1/reference/migrations/); `migrations_dir`/`migrations_pattern` are configurable in `wrangler.jsonc`. The apply command is named as `wrangler d1 migrations apply` on the same page, but **the exact flag syntax for local vs. `--remote` was not quoted verbatim on the pages fetched this pass** — not confirmed beyond the command's existence and the general `--remote` convention already confirmed for `wrangler d1 execute` ("Running remote SQL with the `--remote` flag added to execute commands").

Prepared statements and batch (developers.cloudflare.com/d1/worker-api/d1-database/):
```js
const stmt = env.DB.prepare("SELECT * FROM Customers WHERE CompanyName = ?").bind(someVariable)
const batchResult = await env.DB.batch([stmt.bind(companyName1), stmt.bind(companyName2)])
```
"Batched statements are SQL transactions. If a statement in the sequence fails, then an error is returned for that specific statement, and it aborts or rolls back the entire sequence." **Read-after-write consistency**: the fetched page does not state D1's default read-after-write guarantee directly; it instead documents the **D1 Sessions API** (`withSession()`) for callers who need "sequential consistency among queries executed on the returned `D1DatabaseSession` object" — implying plain (non-Session) reads are not unconditionally guaranteed to see the latest write on every read replica. For `katib-share`'s traffic (a single primary read immediately after a single write, per request), this is very likely fine either way, but the exact default guarantee is **not confirmed this pass** beyond what is quoted.

**R2 from a Worker** (developers.cloudflare.com/r2/api/workers/workers-api-reference/):
```
put(key: string, value: ReadableStream|ArrayBuffer|ArrayBufferView|string|null|Blob, options?: R2PutOptions): Promise<R2Object|null>
get(key: string, options?: R2GetOptions): Promise<R2ObjectBody|R2Object|null>
delete(key: string|string[]): Promise<void>
```
`R2PutOptions.httpMetadata` accepts `R2HTTPMetadata | Headers` — this is how a stored page's `Content-Type: text/html` would be set on `put`. Size limits (developers.cloudflare.com/r2/platform/limits/): object size up to **5 TiB**; object metadata up to **8,192 bytes**; **maximum single-request upload size 5 GiB** (multipart up to 4.995 TiB). A 44 KB–150 KB hand-off page is trivially inside every one of these.

**Cron triggers and the `scheduled` handler** (developers.cloudflare.com/workers/configuration/cron-triggers/):
```ts
export default {
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) { /* … */ }
}
```
This is the daily cron's shape for the deletion-on-expiry duty.

**WebCrypto in Workers** (developers.cloudflare.com/workers/runtime-apis/web-crypto/): SHA-256 is listed with a checkmark under `crypto.subtle.digest(algorithm, data): Promise<ArrayBuffer>`. `crypto.getRandomValues(bufferArrayBufferView): ArrayBufferView` — "Fills the passed `ArrayBufferView` with cryptographically sound random values." A **non-standard** extension exists for constant-time comparison: `timingSafeEqual(a, b): bool` — "Compare two buffers in a way that is resistant to timing attacks." This is exactly what checking a presented token's hash against the stored hash should use, rather than `===`.

**The Rate Limiting binding**: real and Worker-native, not only a WAF dashboard feature. developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ gives the config shape (`namespace_id`, `simple.limit`, `simple.period` — "must be either `10` or `60`" seconds) and the call: `const { success } = await env.MY_RATE_LIMITER.limit({ key: pathname })`, requiring "version 4.36.0 or later of the Wrangler CLI." **Whether it is GA or beta, and which plan it requires, was not stated on the pages fetched this pass — not confirmed.** A separate, definitely-dashboard-only mechanism exists too (developers.cloudflare.com/waf/rate-limiting-rules/, zone-level WAF rules, not a Worker binding) — the design's "link creation rate-limited per IP" should use the binding, called from inside `katib-share`'s own code, not assume the WAF product is configured.

**Request body size limits** (developers.cloudflare.com/workers/platform/limits/): governed by the **Cloudflare account plan**, not the Workers plan — Free/Pro 100 MB, Business 200 MB, Enterprise up to 5 GB self-serve; over the limit is a 413. The design's 1 MB HTML cap and 2,000-character note cap are both far inside any of these tiers, so the account-level ceiling is not a constraint here.

**`HTMLRewriter`** (developers.cloudflare.com/workers/runtime-apis/html-rewriter/):
```js
new HTMLRewriter().on("meta[name='description']", new ElementHandler()).transform(response)
class ElementHandler { element(el) { el.remove() } } // strips a matched element
class ElementHandler { element(el) { el.append('<script nonce="...">…</script>', { html: true }) } } // injects the server's own script
```
This is the right tool for both duties in the design: selector `meta[http-equiv]` to strip untrusted `<meta http-equiv>` tags, and `.append(..., { html: true })` on `body` (or `.onDocument()`) to inject the banner and the notes-layer script with a per-response nonce — string surgery on the stored HTML is unnecessary and riskier.

**Local dev persistence and testing D1/R2**: **not confirmed this pass at the specific level requested.** The pages fetched (`wrangler/system-environment-variables/`, the `dev` command reference) documented Wrangler's *cache* directories (`WRANGLER_CACHE_DIR`, default `node_modules/.cache/wrangler`; `MINIFLARE_CACHE_DIR`, default `node_modules/.mf`) but not a specific `.wrangler/state`-style path for local D1/R2/KV persistence, and the `@cloudflare/vitest-pool-workers` "write your first test" page fetched did not itself cover D1/R2. A second fetch of the test-APIs page did surface `applyD1Migrations()` — "Applies all un-applied D1 migrations stored in the `migrations` array to database `db`" — as the documented way to seed a D1 binding for a test, and `env` importable from `cloudflare:workers` for binding access inside tests, but did not state R2-specific test setup or storage-isolation guarantees for D1/R2 specifically (only a Workflows-specific isolation note was found). **Both points need a direct, fuller read of `developers.cloudflare.com/workers/testing/vitest-integration/` before the build brief is written**, rather than being taken as settled from this pass.

---

## E. The public site

`apps/web` is an Astro site (`apps/web/package.json`: `astro build`/`astro dev`/`astro check`). Pages live under `apps/web/src/pages/en/` only — `find apps/web/src/pages -maxdepth 1 -type d` returns exactly one locale directory, `en`. This matches ADR 0151's own staged design, confirmed directly from `apps/web/scripts/parity-gate.mjs`'s header: a single flag in `src/i18n/config.ts` switches between **READINESS** (`ARABIC_LIVE = false`, today — no content page at the bare root, every page carries `lang`/`dir`/hreflang including `x-default`, but Arabic pages need not exist yet) and **PARITY** (`ARABIC_LIVE = true` — every route must exist in both locales or the build fails). A new page today is English-only, at `apps/web/src/pages/en/<name>.astro`.

**The gate**, `apps/web/package.json`'s `gate` script: `palette && type-scale && fonts:check && lint (css + logical-css + location) && breakpoints && precedents && evidence && typecheck && build && parity && links && budget && headers:check && csp`. Two of these bind directly on any new/changed page:
- **`evidence-gate.mjs`** (`apps/web/scripts/evidence-gate.mjs:1-40`) requires every `.astro` surface's head comment to carry a line `Evidence: "<verbatim text>" — <path/to/document.md>`, and it checks the quoted text really appears, verbatim (whitespace/quote-style normalised), in the cited file — "a surface may no longer DESCRIBE its source, it must QUOTE it." A rewritten `privacy.astro` would need a real `Evidence:` line quoting this grounding file or the eventual ADR, not a paraphrase.
- **`precedents-gate.mjs`** — the weaker, existence-only check the evidence gate was written to backstop (per the same header's own account of its history).
- **`parity-gate.mjs`** — since the site is in READINESS mode, a new privacy paragraph only needs the English page to carry its own `lang`/`dir`/canonical/hreflang/OG tags correctly; it does not yet need an Arabic twin.
- **`csp-inline-check.mjs`** — the site already ships a real CSP (`apps/web/public/_headers`); no new inline script should be added to a page without checking this script passes.

**Does the site already publish a contact or legal line?** Yes, both, and both are directly relevant:
- **A public contact address already exists**: `CONTACT_MAILTO = 'mailto:hello@katibstudio.com'` (`apps/web/src/i18n/ui.ts:81`, comment at `:76`: "the one public address (launch decision D8: hello@ is the single public..."), used on `about.astro:58` and `terms.astro:87`.
- **A Privacy page already exists** at `apps/web/src/pages/en/privacy.astro` (not a draft-marked stub — its own header explicitly states "NO 'DRAFT' STAMP... A public page does not carry its author's internal review status," `:23-27`). Its current substantive claims, quoted in full because they are load-bearing for §F: *"Your work stays on your device, and this site does not track you."* (`:52`); *"Your projects are stored on your own device and are not uploaded anywhere. There is no account to create and no way to sign in, because there is no server holding your work."* (`:57-59`). This page is under unusually tight owner control — its own header records two prior corrections after the owner caught it asserting things that were not (yet) true (ADR 0151 addendum 1, and the 2026-08-31 Web Analytics cutover) — so any change to it is exactly the kind of "owner's live decisions outrank the record, but changing an owner-guarded public claim needs the same rigor" case CLAUDE.md's working rules describe.

No LICENSE file check was needed beyond `licenses.astro`, which covers font licensing (SIL OFL 1.1 for Newsreader and IBM Plex Sans Arabic) — unrelated to the data-holding question.

---

## F. What the design contradicts, or should update — plainly

1. **Item 7 (the WCAG fix) is already shipped.** ADR 0164 already gives `editorHandoffHtml` per-element `lang` marking wherever a run's script disagrees with the page's own language (heading, body paragraph, table cell, blockquote — confirmed by direct test assertions, §A1). The design brief's framing — "The page sets `lang` once on `<html>`... a bilingual document needs `lang` on each passage" — describes the pre-ADR-0164 state. **There is no separate small fix left to do here.** The one real, narrower, already-acknowledged residual gap is sub-block marking (a Latin name inside an otherwise-Arabic paragraph is not separately tagged) — `autoDirAttrs`'s own header says this needs "tokenisation this file does not have," and it is a genuinely different, harder unit than "add `lang` to `<html>`," not a leftover of the one the brief names.

2. **`packages/ui` has no Dialog/Popover/TextField/Select/Button components to reuse.** The whole package is `cn` + `Bidi`/`Ltr`/`ContentDirection` (§A8). Every studio form is native HTML plus CSS class convention (`ed-input`, `ed-control`, `w-label`), and the one reusable dialog-chrome component (`StudioWindow`) lives in `apps/studio/src/shared`, not in `packages/ui`, with a closed three-value `variant` union that does not yet include a share-link form. Whoever builds this needs to either extend `StudioWindow`'s variant union or cite it as precedent for a smaller bespoke surface — not "reuse packages/ui's form components," which do not exist.

3. **`matcher.ts` is not the comment re-anchoring code.** It is the paragraph/block-id re-pinning engine for Takes/Cuts/markers (Sørensen–Dice similarity). Comment re-anchoring is entirely `packages/core/src/textRange.ts`'s `reanchorDurableTextRange` plus `document.ts`'s `restoreRangeComments`/`rangeCommentIntegrity`. Both files share the same "never silent, name the failure" philosophy, which is presumably why the design brief conflated them, but a build brief that tells an agent to read "matcher.ts" for this feature will read the wrong file.

4. **`restoreRangeComments` is all-or-nothing per call, and does not itself re-anchor.** It validates a fully-formed, already-anchored `RangeComment[]` and inserts the whole batch or none of it; it does not call `reanchorDurableTextRange` internally. The "Get the notes" flow needs new orchestration code (re-anchor each incoming note against the CURRENT section body first, one at a time, then call `restoreRangeComments` once per note) that does not exist yet in any form. This is implied but not stated by the design brief's data-flow diagram, which shows `restoreRangeComments + matcher.ts` as one re-anchoring step.

5. **`editorHandoffHtml` emits no `data-section-id` (or any per-section identifier) today.** The design assumes the reader's page can compute `sectionId`; the current markup cannot support that without a serializer change (§B). This is a small, concrete, and necessary addition, not a contradiction of the design so much as a gap the design's own phrasing ("what minimal attributes the serializer must add") already anticipated and this pass now answers precisely.

6. **The Campaign recipe has no single rendered HTML page to serve, ever, by explicit design (ADR 0158).** A link destination declared on `PublishRecipe` (as proposed) correctly excludes Campaign by construction, since Campaign never declares the `editor-handoff` item — but this means "which project types get the link" is not simply "declared per project type" in the pack-seam sense the brief implies; it is per **recipe**, and three Formats (Newsletter, Thread, Article) can be handed off under either recipe, so the SAME document sometimes has a link option and sometimes does not, depending on which recipe the writer picked at that hand-off. Worth stating plainly in the ADR rather than leaving as an implicit consequence of the data model.

7. **`apps/web/src/pages/en/privacy.astro` already exists, is not a draft, and currently states the opposite of what will be true.** ADR 0234 §4 frames "a privacy policy that names who holds the data" as the one remaining thing before road-0b can ship, phrased as if none exists. One does, and it is the site's real, owner-guarded, evidence-gated privacy page — and it currently asserts, as fact, that there is "no server holding your work" and that "your projects are stored on your own device and are not uploaded anywhere" (§E). The unit of work is not "write a privacy policy," it is "rewrite two load-bearing sentences on an existing, tightly-controlled page, with a fresh `Evidence:` line, through `evidence-gate.mjs`, on a page whose own history record shows the owner has twice caught and corrected an inaccurate claim on it before." That is a more specific and slightly heavier duty than the ADR's current wording suggests, and it should name the exact page and lines rather than "a privacy page" in the abstract.

8. **The public site already has a named public contact address** (`hello@katibstudio.com`), used on `about.astro` and `terms.astro`. Whatever the reader-facing banner on the served hand-off page says about who to contact, or whatever the privacy rewrite names as the data holder, should reuse this existing address rather than invent a second one — ADR 0234's own open question (A21) about "the $5 a month with the legal pages" should be read together with the fact that a contact line already exists and does not need deciding fresh.

9. **Vocabulary risk understated.** The design brief's own item 5/ADR 0234 §3.7 flag "link" as already taken (correct, confirmed) but do not flag **"note"** or **"reader"** — both of which this pass found already carry real, separate, load-bearing meanings elsewhere in the app (§C). "Reader" in particular is the word this very task and ADR 0234's own table use for the second person, and it is also the studio's own established word for "who a piece of copy is written for" — a genuine, currently-unresolved naming collision that should be settled before any UI or record uses "reader" as this feature's proper noun.

10. **Anything else worth knowing, not asked for by name:**
    - `editorHandoffHtml` is pure `packages/core` code with no browser dependency — it can run unchanged wherever it runs today; the Worker's only job is to store and serve the bytes the studio already produces, never to re-render anything.
    - The three Long-Video turnover presets (`editor`/`translator`/`captioner`) already include or exclude `editor-handoff` per recipient — the `editor` preset includes it, `translator`/`captioner` do not. A link destination should probably follow the SAME per-preset logic (offered only when the chosen preset/tick-list actually includes the `editor-handoff` item), not appear unconditionally on every hand-off regardless of what is ticked.
    - PublishView's own `run()` already treats "nothing was written" as fail-closed and all-or-nothing across every chosen document (`:668-678`); a link upload should decide, explicitly, whether it inherits the same all-or-nothing posture across multiple chosen documents or is allowed to partially succeed — the current code gives no precedent either way, since Download always writes a single archive file regardless of document count.
    - The Hand-off page's own preflight report (`pb-preflight`, `PublishView.tsx:809+`) already tells the writer what would stop the folder from being written; a link's own additional facts (does the recipe declare `editor-handoff`? is the chosen document too large for the 1 MB cap the design sets?) belong in this same report, not a separate one.

---

## What I could not confirm

- The exact `wrangler d1 migrations apply` flag syntax for local vs. `--remote`, verbatim (the command name and the `--remote` convention are confirmed; the exact full invocation is not).
- D1's default read-after-write consistency guarantee outside the Sessions API (the fetched page documents the Sessions API's guarantee, not a plain, unqualified statement about ordinary reads).
- Whether the Workers Rate Limiting binding is GA or beta, and which Workers plan it requires.
- The exact on-disk location of local D1/R2 persisted state under `wrangler dev` (only Wrangler's/Miniflare's *cache* directories were confirmed, not a `.wrangler/state`-style persistence path).
- Whether `@cloudflare/vitest-pool-workers` provides R2-specific test helpers or documented storage-isolation guarantees for D1/R2 (only `applyD1Migrations()` and `cloudflare:workers`'s `env` export were confirmed; a Workflows-specific isolation note was found but nothing D1/R2-specific).
- Whether two adjacent `<pre>` elements separated by a bare newline text node (the per-paragraph-direction-override case) yield an inter-element space or nothing in `Selection.toString()` across current Chromium/Firefox/Safari — not tested this pass; §B's rule (refuse or clip at the `<pre>` boundary) is written to be safe regardless of the answer.
