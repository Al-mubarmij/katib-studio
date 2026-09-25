# Materials: the audit of today's surface

_Written 2026-09-25 by Fable 5.1 (claude-fable-5-1). Every element and behaviour the studio has for materials today, with its file and line, and its verdict against the records in `patterns/` and `journeys/`: **kept** (the record has it), **changed** (the record has it in another place, shape or words), **gone** (no source has it, or a studio rule cuts it), or **fix** (a defect against the studio's own record). "Record" names the row that rules. Paths are under `apps/studio/src/` unless they start with `packages/`._

## A. The pane beside the writing: `ReadBesidePane`, `pages/editor/materials/MaterialReader.tsx` 1466-1669

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| A1 | `<aside class="mr-pane">` | 1525 | `aria-label="Materials beside the [script]"` | changed: the label names the one material shown | pane record, Elements 1 |
| A2 | `<Resizer edge="start">` | 1526-1534 | `label="Resize materials pane"`, `value/min/max` from `EditorPage` | kept; fix: `aria-controls` added, the divider moved outside the scrolling body, a double-click restore | splitter record, Differences 1, 2, 6 |
| A3 | `<header class="mr-pane__head">` | 1535-1577 | — | changed: `flex: none`, outside the scroll | pane record, Differences 1 |
| A4 | `<h2 class="w-view-title mr-pane__title">` | 1536 | "Materials" | changed: the material's title | pane record, Elements 1 |
| A5 | `ChipRadioGroup` | 1540-1548 | `legend="Show sources"`, All · Used · Unused (`USAGE_FILTERS` 1391-1397) | gone from the pane; open point 7 on whether the Navigator's branch takes it | pane record, Differences "the filter" |
| A6 | `+` in the header | 1556-1560 | `aria-label="Add material"`, tooltip "Add material", `<PlusIcon />` | gone: one `+` on the tree row | adding record, Differences 5 |
| A7 | close | 1569-1576 | `class="ed-dock-collapse mr-pane__close"`, `aria-label="Close the materials pane"`, `<ChevronRightIcon />` | kept | pane record, Elements 2 |
| A8 | the hoisted target banner | 1584-1597 | `role="status"`: "Linking from the [script]", `“[quote]”`, "Select the words in the source that those words rest on, then link them.", "Cancel" | kept (the studio's own, in Differences) | linking record, Differences "the direction" |
| A9 | the empty state | 1599-1609 | "No materials yet — research you add appears here to read beside the script." and a second `+` | gone: the pane opens only with a material; fix meanwhile: the literal "script" → `documentWord` | pane record, Differences "the empty state" |
| A10 | the filter's empty state | 1611-1613 | "No sources are used yet." / "Every source is used." | gone with A5 | — |
| A11 | one `PaneSection` per shown material | 1615-1664 | — | changed: one material, no sections | pane record, Elements 4; Differences "one material expanded" |
| A12 | `MaterialFieldStack … showTitle={false} compact` | 1628-1656 | — | changed: the body rendered; the stack's parts placed by the page record | page record |
| A13 | "Open in full" | 1657-1663 | `class="ed-link mr-pane-section__open"`, "Open in full" | changed: an icon on the header beside Close | pane record, Differences 3 |
| A14 | `soleExpandedId` focus-steal rule | 1512-1517 | — | gone with A11: one material, the focus goes to it | linking record |
| A15 | `revealId` → `scrollIntoView` | 1504-1510 | — | changed: the body scrolls to the passage, not the section header | pane record, Steps 2 |
| A16 | `expandedIds: ReadonlySet<string>` | 1406-1409 | — | changed: one id, the material shown | pane record |

## B. One section in the pane: `PaneSection`, 1305-1382

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| B1 | `<section class="mr-pane-section">` and the APG accordion | 1333-1381 | — | gone with A11 | pane record, Elements 4 |
| B2 | the toggle | 1338-1348 | `aria-expanded`, `aria-controls`, `aria-label=[material name]`, `<ChevronRightIcon />` | gone with A11 | — |
| B3 | the name, double-click rename | 1349-1366 | `class="w-card-title mr-pane-section__name"`, rename input `aria-label="Title"`, placeholder "e.g. a report or interview" | changed: the pane's header title (A4) keeps this rename; the page's Title field takes the same idiom | page record, Differences 1 |
| B4 | the usage stamp | 1367-1369, `USAGE_STAMP_TITLE` 1281-1282 | `class="w-stamp mr-pane-section__usage"`, `title="The Materials panel filters to what you have drawn on and what you have not, with a count."`, "Used" / "Unused" | changed: "Used"/"Unused" once under the pane's title, without the native `title`; the tree row's note stays | pane record, Differences "Used/Unused"; ADR 0142 |
| B5 | the region | 1371-1379 | `role="region"`, `aria-labelledby`, `hidden={!expanded}` | gone with A11 | — |
| B6 | `materialName` fallback | 251-252 | "Untitled material" | kept | adding record, states |

## C. The field stack, both mounts: `MaterialFieldStack` 945-1109 and its parts

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| C1 | the Title field (page only) | 1026-1040 | label "Title", `class="mr-field__input w-page-title"`, placeholder "e.g. a report or interview" | changed: a heading renamed in place | page record, Differences 1 |
| C2 | `MaterialBody`: the `<textarea>` | 298-448 | `id="[prefix]-body"`, `aria-label="[name] — the source’s text"`, placeholder "Paste the research document here." (only while empty) | changed: a rendered body, read and selected; editing as an act on the page; the placeholder stays as the empty page's line | page record, Differences 2 |
| C3 | `useAutoGrow(bodyRef, [material.body])` | 342; `shared/autoGrow.ts` `refit` | `height = scrollHeight` | gone in the pane (the body scrolls in the pane's one scroll region); on the page the page scrolls and the field, when editing, grows as the page's own field does | pane record, Differences 1 (the header outside the scroll); journey document §3.5 |
| C4 | the full banner in the body (page) | 364-402 | "Linking from the [script]", "Select the words in this source that those words rest on, then link them.", "Link selection", "Cancel" | kept (the studio's own) | linking record, Differences "the direction" |
| C5 | the compact "Link selection" (pane) | 433-445 | "Link selection" | kept, at the selection | linking record, Differences 1 |
| C6 | `InsertPassageButton` | 465-491 | "Insert into the writing"; `aria-label="Insert “[words]” into the writing"` | kept, at the selection | linking record, Differences 2 |
| C7 | `MarkSelection` + `KeywordField` | 505-562 | "+ keyword"; `disabledReason` "Select words in this source first." | kept, at the selection | keyword journey, Differences 2 |
| C8 | `MarkedPassages` | 569-668 | "[n] keyword(s) in this source", "Attached" / "Detached", " · Linked to the [script]", "Go to the words", "Remove keyword", "These words are not in the source any more." | kept | page record, Elements 5 |
| C9 | `PassageLinks` | 672-754 | "[n] linked passage(s)", "In this source", "In the [script]", "Source attached/detached · [Script] attached/detached", "Go to the [script]", "Reattach source", "Unlink" | kept | page record, Elements 5, 6 |
| C10 | `MaterialSourceRow` | 800-878 | placeholder "Link or citation", `aria-label="Source N of M"`, Shift+Enter adds, `.ed-move` "Move source N of M up/down", "Remove source N of M" | kept | page record, Elements 3 |
| C11 | `MaterialSources` | 880-930 | `h3` "Sources", "Add another source" | kept | page record, Differences 3 |
| C12 | the order: Title · body · MarkSelection · Sources · MarkedPassages · PassageLinks | 1026-1106 | — | changed: name · body · Sources · keywords · links; the selection's controls at the selection | page record, Differences "the order" |

## D. The material's page: `MaterialView`, 1117-1269; `.mr-view`, `materials.css` 29-66

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| D1 | `.mr-view` as the stage, one reading column | `materials.css` 29-41, 63-66 | `grid-area: stage; overflow: auto; padding-inline: 32px`; children at `min(100%, var(--ed-column, var(--w-reading-column)))` | kept (ADR 0170) | page record |
| D2 | the section-link chips | 1117-1269 | "Linked to N section(s)", "Unlink [X] from [Y]" | kept | page record, Elements 6 |
| D3 | `idPrefix` `mv-[id]` and the focus target `mv-[id]-title` on add | 1117-1269; `EditorPage.tsx` 4195-4255 | — | changed: focus goes to the heading's rename | adding journey, Differences 4 |
| D4 | `besideOpen={isBesideExpanded(activeMaterial.id)}` | `EditorPage.tsx` 5577-5610 | — | changed: true when the pane shows this material | pane record |

## E. The Navigator's branch: `projectTreeModel.ts` 513-540, `ProjectTree.tsx`, `contextMenus.ts` 263-266

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| E1 | the root row | `projectTreeModel.ts` 513-540 | `label: ROOT_LABELS.materials` ("Materials"), `count`, `expandable`, `addAction: 'material'`, `action: { kind: 'open-materials-beside' }` | changed: the click expands the branch; it no longer opens the pane | pane record, Differences 6 |
| E2 | the row's `+` | `ProjectTree.tsx` 479-490 | `class="pt-add-btn"`, `aria-label="Add material"`, `<PlusIcon />` | changed: opens the ways in (From a file… · From a web address… · Paste text) | adding record, Differences 1-3 |
| E3 | a material row | `projectTreeModel.ts` 513-540; `ProjectTree.tsx` 354-356 | `label: title or "Untitled material"`, `note: 'Used' | 'Unused'`, `current` when its page is active, `data-tree-material-id`; click → `open-material` | kept | `a-material-in-the-project-tree.md` |
| E4 | the row's menu | `contextMenus.ts` 263-266 | Open "[title]" · Read "[title]" beside the [Script] ⁄ Remove "[title]" | kept; fix: Remove greyed with its reason | `a-material-in-the-project-tree.md`, Differences 4 |
| E5 | a drop on the branch | — | none | changed: a dropped file becomes a material (a new unit) | adding record, Elements 3 |

## F. Commands and menus: `app/commands.ts`

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| F1 | `NEEDS_MATERIAL` | 421-422 | "Choose a material in the Navigator first." | kept | — |
| F2 | `edit.linkSourcePassage` | 1492-1508 | "Link source passage" (Edit, group links) | kept | linking record |
| F3 | Edit ▸ Link to source ▸ `edit.link.[id]` | 1510-1540 | one row per material; empty: "No materials yet" / "Add a material in the Navigator first." | kept (the coarse link A) | linking record, Differences A |
| F4 | `edit.openMaterial` | 1552-1565 | `Open "[shown]"` / "Open material" | kept | tree record |
| F5 | `edit.removeMaterial` | 1567-1591 | `Remove "[shown]"`; greyed by `whyMaterialStays` in the menu bar | kept; fix: the same greying in the row's menu | tree record, open point 6 |
| F6 | `view.materialsBeside` | 2657-2664 | "Materials beside the [script]", checked | kept: opens the pane on the last material read | pane record, Differences 6 |
| F7 | View ▸ Read beside ▸ `view.readBeside.[id]` | 2681-2700 | one row per material, checked when open and expanded | kept: checked when the pane shows it | pane record |
| F8 | `view.readBesideMaterial` | 2713-2730 | `Read "[shown]" beside the [word]` | kept | tree record |
| F9 | the "@" menu's sources rows | `contextMenus.ts` 357-360 | = Edit ▸ Link to source | kept | — |

## G. The status bar: `EditorPage.tsx` 4971

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| G1 | the toggle | 4971 | `{ kind: 'toggle', label: 'Materials', Icon: BookIcon, pressed: besideOpen, press: toggleBesidePane }` | kept: Apple's toolbar button; opens on the last material read (open point 6) | pane record, Elements 6 |
| G2 | `toggleBesidePane` | 1714-1730 | opens, clears the project view, expands the first material if none | changed: shows the last read, else the first | pane record |

## H. The way back: the canvas, the Inspector, Findings, Coverage, the Keyword board

| # | Element or behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| H1 | `.pc-source-passage` decoration | `canvas/chrome.ts` 333-337 | inline, kind `'sourceLink'`, a `title` | kept; fix: the click opens the source beside at the words in one click; the `title` is hover-only (ADR 0142's class) | linking record, Differences 3 |
| H2 | `openAnchoredRecord` → `revealInProperties({ kind: 'source-link' })` | `EditorPage.tsx` (the anchored-record handler) | — | changed: opens the source beside, and lights the row | linking journey, Differences 5 |
| H3 | Inspector `SourcesGroup` | `InspectorTab.tsx` 372-470 | `<section aria-label="Sources">`, `h3` "Sources", "No source passages in this Section.", the title as `ed-link`, "Source attached/detached · Manuscript attached/detached", "Source: “…”", "Manuscript: “…”", "Go to passage", "Go to source", "Reattach manuscript", "Unlink" | kept; "Go to source" opens beside | linking record |
| H4 | Findings "Source links" (detached only) | `FindingsPanel.tsx` 293 | — | kept | — |
| H5 | Coverage view (presence of the coarse link) | `CoverageView.tsx` | — | kept (ADR 0026) | linking record, Differences A |
| H6 | Keyword board rows open the source's page | `KeywordBoardView.tsx` | — | changed: opens the source beside at the words | keyword journey, Differences 5 |

## I. The provider: `features/session/StudioProvider.tsx`

| # | Behaviour | Where | Today's words | Verdict | Record |
|---|---|---|---|---|---|
| I1 | `addMaterial` = `blankMaterial()` | 5218-5220 | — | changed: takes a title, a body and a first source from a file, a page or a paste | adding record |
| I2 | `editMaterial` coalesces; re-anchors Cuts' links; refuses | 5222-5262 | "This Material was not edited because its Cut links could not be preserved." | kept (editing is an act on the page) | page record, Differences 2 |
| I3 | `whyMaterialStays` | 5268-5288 | "Unlink this Material from every Section and passage before removing it." / "Remove the keywords on this Material’s passages before removing it." | kept as the greyed reason | tree record, open point 6 |
| I4 | `removeMaterial` returns silently when it stays; undo by `applyEdit`; no trash | 5290-5295 | — | kept; the silent return becomes unreachable once the row is greyed | removing journey |
| I5 | source ops (add, edit, move, remove) | 5303-5330 | — | kept | page record, Elements 3 |
| I6 | `linkMaterial` (coarse) | 5336+ | — | kept (the studio's own) | linking record, Differences A |
| I7 | `capturePaste` | 5371-5384; `lineage.ts` 313, 322, 364 | `PASTE_MIN_CHARS = 24`, `PASTE_SIMILARITY_THRESHOLD = 0.6`; "Linked to source: [title]" | kept (the studio's own) | adding record, Differences "the paste link" |
| I8 | `linkMaterialPassage` | 5386-5411 | "Link recorded; source not checked." | kept | linking record |
| I9 | `markMaterialPassage` | 5430-5445 | — | kept | keyword journey |
| I10 | `insertMaterialPassage` | 5466-5502 | "Inserted into [section], linked to [material]." | kept | linking record, Differences 2 |
| I11 | `reattachMaterialPassage` | 5504-5518 | "Link reattached; source not checked." | kept | linking record, "the states" |

## J. Core and packs

| # | Item | Where | Today | Verdict | Record |
|---|---|---|---|---|---|
| J1 | `MaterialItem { id; title; sources: MaterialSource[]; body }` | `packages/core/src/document.ts` 266-282 | text only | changed: a `kind` and the file's bytes or the page's address when the readers land (a core ADR) | adding record, Elements 7; open point 8 |
| J2 | `MaterialPassageLink` | 438-443 | both ends anchored | kept | linking record |
| J3 | `MarkedPassage` | 462-467 | — | kept | keyword journey |
| J4 | `removeMaterial(doc, id)` filters only | 3285-3289 | — | kept | removing journey |
| J5 | `Project.sharedMaterials` | `project.ts` 30-32; `ktbArchive.ts` 216-218; `sharedProjectsEngine.ts` 337 | bundled and named, no surface | kept unbuilt; an ADR first | open point 12 |
| J6 | `materialUsageForDocument` | `lineage.ts` 279 | derived | kept (ADR 0026) | — |
| J7 | `toScriptWithSources` | `export.ts` 987-992, `sourceLine` 1001-1013 | `## Sources`, `- **Title** — [sources "; "] — [body on one line]`, every material | fix: title and sources only; the used ones | hand-off journey, Differences 2, 3 |
| J8 | recipe `script-sources` | `packages/packs/src/publishRecipes.ts` 105-110 | "Script with its sources"; "The same script with its sources credited underneath: what each one is and where it came from. Your notes on those sources are not in it. The sources are attributions; nothing has been checked." | kept: the note is the record | hand-off journey |
| J9 | recipe `research` | 310-315, 497-502 | "Research"; "Your sources and the working notes you kept about them."; `research.txt`; off by default | kept | hand-off journey |
| J10 | `canvas/find.ts` searches sections only | `find.ts` head | — | changed: Find covers materials | journey document §2.9; open point 8 |

## K. The layout: `materials.css` and `editor.css`

| # | Rule | Where | Today | Verdict | Record |
|---|---|---|---|---|---|
| K1 | `.mr-pane { position: relative; flex: 0 1 var(--ed-beside-w, 26rem); min-inline-size: 18rem; max-inline-size: 50%; max-block-size: 100%; display: flex; flex-direction: column; gap; padding-block: 16px; padding-inline: 12px; overflow-y: auto; border-inline-start: 1px hairline }` | `materials.css` 423-456 | the scroller is the pane | fix: `flex: 0 0 var(--ed-beside-w)`; `max-inline-size` computed against the stage, not `50%`; `overflow: hidden`; the body is the scroller | splitter record, Differences 2; pane record, Differences 1; journey document §3.6 |
| K2 | `.mr-pane .mr-text { block-size: auto; min-block-size: 0; overflow: hidden; resize: none; padding: 12px }` | 470-477 | the auto-grown field | gone in the pane (a rendered body) | page record, Differences 2 |
| K3 | `.mr-pane__head { display: flex; flex-wrap: wrap; align-items: baseline }` | 478-483 | wraps; inside the scroller | fix: `flex: none; flex-wrap: nowrap` outside the scroll; title, Open in full, Close | pane record |
| K4 | `.mr-pane__title { flex: 1; margin: 0; min-inline-size: 0; overflow-wrap: break-word }` | 484-489 | "Materia / ls" | fix: the material's title, `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` (VS Code's `h3.title` truncates: its CSS not fetched; **not found**, so the truncation is the studio's own choice against a wrapping word) | pane record, Elements 1 |
| K5 | `.mr-pane__add` (24px icon button) | 499-524, 767-769 | — | gone with A6 | adding record |
| K6 | `.mr-pane__close { flex: none }` | 527-529 | — | kept | — |
| K7 | `.mr-pane__empty`, `.mr-pane__filter-empty` | 530-541 | — | gone with A9, A10 | — |
| K8 | `.mr-pane-section*` (the accordion) | 552-648 | `padding-inline-start: calc(12px + 4px)` on the body; `[hidden] { display: none }` | gone with A11 | — |
| K9 | the stacked layout at 52rem | 732-764 | `flex-direction: column`; `.mr-pane { flex: 0 0 auto; max-inline-size: none; max-block-size: 60% }`; `.mr-pane .ed-resizer { display: none }` | kept (the studio's own; open point 10) | splitter record, Differences 8 |
| K10 | `.mr-view` rules | 29-66, 116-145 | as D1 | kept | page record |
| K11 | `.ed-stage > .ed-manuscript { flex: 1; min-inline-size: min(100%, 34rem) }` | `editor.css` 583-589 | the writing's floor | kept; the pane's max is computed so this floor and the pane's basis fit | journey document §3.3 |
| K12 | `.ed-resizer { position: absolute; inset-block: 0; inline-size: 7px; z-index: 2; cursor: col-resize; touch-action: none }`, `--start`, `--end`, `::after` 1px, hover/focus light | `editor.css` 834-900 | inside the scroller in the pane's case | fix: a sibling of the header and body in a non-scrolling pane | splitter record, Differences 2 |
| K13 | `.ed-dock`, `.ed-dock-head { flex: none }`, `.ed-ms-scroll { flex: 1; min-block-size: 0; overflow-y: auto }` | `editor.css` 705-795, 1090-1095 | the docks' idiom | kept: the pane copies it | pane record, Differences 1 |
| K14 | `materialsPaneLayout.test.ts` pins K1, K2, K9 and the `.mr-view > *` rule | the test, whole | — | changed: the test is rewritten with the pane (it currently forbids `flex: 1` + `min-block-size: 0` on the body, the very pairing the docks use for their scroller; its reason was the 0px body of ADR 0040 §3, which the fixed-header shape does not reproduce because the body is the only flex child that grows) | journey document §3.6 |

## L. `EditorPage.tsx` state and behaviour

| # | Behaviour | Where | Today | Verdict | Record |
|---|---|---|---|---|---|
| L1 | `BESIDE_DEFAULT = 416`, `BESIDE_MIN = 288`, `BESIDE_MAX = 640`, `BESIDE_KEY` | 306-312 | — | kept; the max is also bounded by the stage at run time | splitter record |
| L2 | `LayoutState.besideWidth`, `parseSavedLayout` | 367, 457 | — | kept | splitter record, Elements 7 |
| L3 | `besideOpen`, `besideExpanded: ReadonlySet<string>`, `besideRevealId`, `readerFocusToken`, `pickedMaterialId` | 1581-1602 | session state | changed: `besideMaterialId: string | null` kept with the document; `expanded` gone | pane record, Differences "what is kept" |
| L4 | `toggleReadBeside` | 1680-1700 | — | changed: sets the one material | pane record |
| L5 | `isBesideExpanded`, `openMaterialsBeside` | 1734, 1748 | — | changed: `isBeside(id)`; `openMaterialsBeside` opens on the last read | pane record |
| L6 | `besideWidth` from `localStorage` | 1875-1877 | — | kept | splitter record, Elements 7 |
| L7 | `applyDefaultLayout` closes the pane and resets the width; `applyFocusLayout` closes it | 1936-1957 | — | kept | `a-panel-header.md` (Default layout) |
| L8 | `saveCurrentLayout` / `restoreSavedLayout` carry `besideWidth` | 1959-2012 | — | kept | — |
| L9 | `startResize('beside')` | 2019-2050, 2031 | `clamp(startBeside − dx, MIN, MAX)` | kept; the CSS under it fixed (K1) | splitter record, Differences 2 |
| L10 | `open-material`, `open-materials-beside` | 3129, 3135 | — | kept; E1's root row no longer sends the second | pane record, Differences 6 |
| L11 | `openPassageTarget` opens the pane, bumps the focus token | 3950-3966 | — | kept | linking record |
| L12 | `linkFromQuoteCard` | 4085-4104 | C-073: the card's field cannot arm it | fix (ADR 0047 §7 already lists it) | linking journey, dead ends |
| L13 | the document switch closes the pane and clears expanded/active/picked | 4130-4145 | — | changed: the pane's state is kept with the document | pane record, Differences "what is kept"; open point 4 |
| L14 | `addMaterialAndReveal` (page), `addMaterialAndRevealBeside` (pane), `pendingMaterialFocus` | 4201, 4207, 4195-4255 | — | changed: one add, from the tree; the focus lands on the name | adding record, Differences 5 |
| L15 | `onEditorContextMenu` gates `panel` on `.ed-dock-head, .ed-shelf-head` | 4636-4647 | the pane's header is not gated | fix: the pane's header opens the panel menu as the docks' do (`a-panel-header.md`, Differences 5) | `a-panel-header.md` |
| L16 | `bodyStyle` sets `--ed-beside-w` | 5178-5182 | — | kept | — |
| L17 | the stage mount `{besideOpen && <ReadBesidePane …/>}` | 5254-5392 | — | kept, with the new props | pane record |
| L18 | `mobileArea` | 1511 | one area on a phone | kept | journey document §3.4 |

## M. Help: `pages/help/helpContent.ts`

| # | String | Where | Verdict |
|---|---|---|---|
| M1 | "Your research. Click a source to read it at full size, or open Materials as a panel in the dock to work down the list." | 171-172 | fix: stale since ADR 0040's second addendum (no dock panel); rewritten with the pane record |
| M2 | "Under the tree, Materials and Cuts open as their own sections of the dock…" | 184 | fix: stale |
| M3 | "View > Read beside opens one source in a pane beside the manuscript, so you can read it while you write. The pane is read-only; the manuscript stays the only place you type." | 349 | fix: stale against the second addendum today; true again under the page record's "read, edited as an act" (open point 2), so the rewrite waits on the ruling |
| M4 | "A source lives under Materials: a title, its body — paste in as much as you like, including a whole paper — and, below the text, every place it came from. Click its row in the tree…" | 340-348 | kept; "paste" becomes "add" once the ways in land |
| M5 | the facts "Linking a section to a source", "Linking exact words", "Putting a source's words in", "Used and unused" (the `USAGE_STAMP_TITLE` sentence verbatim), "Coverage", "Where a source came from" | 350-380 | kept; "Used and unused" loses the tooltip sentence's claim about "The Materials panel" |
| M6 | `open-questions/A-waiting-on-the-owner.md` 231-243 already lists the stale "panel" strings | — | kept as the owner-queue row |

## N. Tests and guards that pin today's shape

| # | Test | What it pins | Verdict |
|---|---|---|---|
| N1 | `materialsPaneLayout.test.ts` | K1, K2, K9, the 52rem breakpoint, `.ed-stage flex-wrap: nowrap`, `.mr-view > *`, the pane's padding rungs; forbids `.mr-pane .mr-body` and `flex: 1` + `min-block-size: 0` | rewritten with the pane (K14) |
| N2 | `MaterialReader.test.tsx` (accordion, APG semantics, editable pane, sources, header filter/add, linking, no-id names) | A, B, C | the accordion, filter and add cases go; the sources, linking and name cases stay |
| N3 | `MaterialLinking.test.tsx`, `MaterialInsert.test.tsx`, `MaterialKeyword.test.tsx` | B, C, I8-I11 | kept; the selection seam's tests change with open point 2 |
| N4 | `Resizer.test.tsx` | arrows, Home, End, the pointer drag | kept; `aria-controls` and the double-click added |
| N5 | `precedents.test.ts` 156, 393 | `MaterialReader.tsx` in the census and the frozen list (`NOT_YET`) | the row names the rebuild's unit; the surface then cites `patterns/the-reading-pane-beside-the-editor.md` and `a-materials-own-page.md` and leaves the list |
| N6 | `patterns.test.ts`, `vocabulary.test.ts` | one pattern one implementation; one word one thing | the rendered body and the header idiom reuse the docks' and the page's; "Materials" stays the branch's name and the recipe's word "sources" stays the hand-off's (vocabulary: `sources` on a material = where it came from; "source" in the hand-off note = the material; **open point** for the vocabulary table) |

## Counts

Elements and behaviours audited: 16 (A) + 6 (B) + 12 (C) + 4 (D) + 5 (E) + 9 (F) + 2 (G) + 6 (H) + 11 (I) + 10 (J) + 14 (K) + 18 (L) + 6 (M) + 6 (N) = **125 rows**. Kept: 66. Changed: 33. Gone: 15. Fix: 11.
