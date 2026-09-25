# The Brief page today, element by element, against the records

**Provenance:** Claude Fable 5.1 · subagent · 2026-09-25

Every element of `apps/studio/src/pages/editor/brief/BriefView.tsx` (410 lines, read whole) and its `brief.css`, with what the three drafted records (`patterns/the-brief-page.md`, `patterns/attaching-a-file.md`, `patterns/an-attached-file-in-a-list.md`) and the journey do with it: **kept**, **changed** or **gone**. The line numbers are today's file. A ruling column names the ADR or the open point the main session decides.

## The header

| Line | Element today | Words today | Verdict | Against the record | Ruling |
|---|---|---|---|---|---|
| 123 | `h1.w-page-title` | "Brief" (`profile.label`) | kept | `the-brief-page.md` row 1, Differences row 1: the pack's label for Asana's "Project Brief" | ADR 0026, ADR 0039 |
| 124 | `HelpLink` | "How this works" | kept, out of scope | A studio-wide link on ten views (`shared/helpLink.tsx`); not this page's element; its own record when the help link is recorded | out of this pass |
| 125-131 | `RuntimeTargetPointer` | "How long it should run is set with the script, in Properties > Inspector under Document." + "Show the runtime target" | gone from this page | No brief page in any source carries a pointer to another page (`the-brief-page.md` Differences, Step 1). ADR 0050 §6b placed it "beside the two blurbs that already explain the page", and those blurbs have since gone to Help (`helpContent.ts:573-580`). The fact's home stays the Inspector; the sentence can live on the Help page | needs a ruling that supersedes ADR 0050 §6b's placement; open point 6 |
| 106-120 | the head comment's `Precedent:` | ADR 0026 and `pages/library/BackCatalogueImport.tsx` | changed | ADR 0237 §3: the line cites the pattern records; `BackCatalogueImport.tsx` is a studio surface, not a record | ADR 0237 |

## The file control (`BriefFileImport`, lines 338-409)

| Line | Element today | Words today | Verdict | Against the record | Ruling |
|---|---|---|---|---|---|
| 358 | `section.br-import` | `aria-label="Fill this brief from a file"` | gone | The section is the Brief page's files list (`the-brief-page.md` rows 5 to 7); the fill is an act on a file's row | ADR 0182 kept; the shape changes |
| 359-361 | `label.br-import__file` | "A brief you were sent" | gone | GOV.UK's label is "Upload a file"; the studio's is the section heading, `attaching-a-file.md` Differences row 1 | open point 8 (the word) |
| 363-368 | bare `<input type="file">` | the browser's "Choose File" / "No file chosen" | changed | The drop zone "Drag and drop files here or" with the button "Choose file" (GOV.UK's improved component, "a progressive enhancement of `<input type="file" />`", USWDS); `attaching-a-file.md` rows 3, 4, 12 | ADR 0237 C-1 |
| 365 | `accept=".txt,.md,.markdown,.docx,…"` | — | changed | Any file is kept (MOJ: "Let users upload as many different file types as possible."; USWDS: "Allow multiple file formats."); what can be read is the file row's business, `an-attached-file-in-a-list.md` Differences row 14 | open point 1 (the bytes), open point 10 (a size limit) |
| 369-371 | `button.br-import__run` | "Fill the fields it names" / "Reading…" | changed | The act moves to the file's row, `an-attached-file-in-a-list.md` row 15, with a review before anything is written (`the-brief-page.md` rows 13, 14: "Update", Zoho). "Reading…" stays the row's state word for MOJ's "Uploading", `attaching-a-file.md` Differences row 6 | ADR 0182; open point 4 |
| 373-406 | `div.br-import__result`, `aria-live="polite"` | — | changed | The review in place under the row, before the write; `the-brief-page.md` row 13 | ADR 0003, ADR 0182 |
| 377 | text | "Nothing in that file matched a field here." | kept, pending | The empty review's one line, `the-brief-page.md` Differences row 13 | not in any source: the main session keeps or cuts |
| 380-383 | text | "Filled [n] fields: [headings]." | gone | The review shows what will be filled before, not after (Zoho: "review the extracted details"); after Update the fields themselves show it | ADR 0182 |
| 386 | text | "Not brought across: [what the Word file carried that has no home]" | changed | Shown once, on the file's row, as the Word reader's own report; not on the brief page | ADR 0174 |
| 390-403 | text + `ul.br-import__unplaced` | "These have no field here. They are yours to place:" + each heading and its text | gone | The file stays and opens (`an-attached-file-in-a-list.md` rows 6, 7); nothing is printed on the page; the leftovers are read in the file beside the script where every precedent reads them | the precedents; ADR 0182 §3 refused keeping the file: open point 1 |
| 398 | text | " — you have already written this field" | changed | The greyed reason on a review row whose field is already written, `the-brief-page.md` Differences row 13 | ADR 0182 |
| `StudioProvider.tsx:2153` | the refusal | "That file could not be read. It takes .txt, Markdown and Word (.docx) files." | changed | The greyed reason on the row's fill act for a file whose text cannot be read (a PDF, an image); the file is kept anyway; `an-attached-file-in-a-list.md` Differences row 14 | ADR 0013, ADR 0182 |
| 346 | `useState<BriefFileImportOutcome>` | — | gone | The result is component state today and vanishes on leaving the page (`EditorPage.tsx:5613`, the conditional mount); the file is a material and persists | ADR 0031 |
| `brief.css` `.br-import` | "the same shape the Library's own import panel already wears" | — | gone | The Library's panel is a studio surface on the frozen list, not a record; both copy `attaching-a-file.md` once recorded | ADR 0237 |

## The fields (lines 147-212, `ChoiceField` 274-333, `ReadBackMark` 232-251)

| Line | Element today | Words today | Verdict | Against the record | Ruling |
|---|---|---|---|---|---|
| 147 | `section.br-field` per field, in a column | — | changed | Line and choice fields become property rows, label and value (`the-brief-page.md` row 4; Notion: "Any data put into a property is called a value."); block fields become the document's headings with the text under them (row 8, row 9; Asana: "headers") | ADR 0002, ADR 0026; open point 9 (the document's editor) |
| 149-163 | `h2.w-view-title` as `<label htmlFor>` (line, block) or plain text (choice) | the pack's labels: "The one idea", "Who it's for", "What they should do", "The angle"; the campaign's eleven | kept | The labels are the pack's data, the properties' names and the document's headings | ADR 0026, ADR 0158 |
| 164-168 | `p.w-note.br-field__help` | the pack's `field.help` ("One sentence: the single thing this video promises. Advertising calls it the single-minded proposition.", "The one person you are talking to. The trade calls this the target audience.", "The way you come at the subject. The word is journalism's." and the campaign's) | gone from the page | No source shows a sentence under every property (`the-brief-page.md` Differences row 4). The trade's word for each field is on the Help page already (`helpContent.ts:583-596`). The pack's `help` strings stay as data for the Help page | ADR 0237 §2; the owner, 2026-09-25 |
| 166 | text | " It pins to the promise strip while you write." | gone | As above; the strip's own empty state says it ("Write the one idea in the Brief, set the title in Packaging, and write the hook, to pin them here while you work.", `PromiseStrip.tsx`) | ADR 0024 |
| 175-193 | `<input type="text" class="ed-input ed-input--well br-input">` (line) | placeholder from the pack | changed | A property's value, typed in place, not a boxed well; the placeholder waits on a ruling (`the-brief-page.md` Differences row 4) | ADR 0026; the placeholder: no source read shows one |
| 194-204 | `<textarea rows={3}>` (block) | placeholder from the pack | changed | The text under the field's heading in the document (`the-brief-page.md` row 9) | ADR 0026; open point 9 |
| 205-211, 274-333 | `ChoiceField`: native radios, "Not decided yet" first, then the pack's choices | "Not decided yet"; "Acquire new customers" … | kept | The studio's ruled control for a choice; a property whose value is picked from a list (`the-brief-page.md` Differences row 4) | ADR 0192 |
| 232-251 | `ReadBackMark` | "Mark confirmed" → "Confirmed on [date]" | kept | The read-back's dated mark (`the-brief-page.md` Differences row 4) | ADR 0226 |
| 150, 258-271 | `Bidi`, `autoDir`, `dir` on values | — | kept | Every row bidi-isolated, as today | ADR 0056 (the studio's bidi rule as cited in the file) |
| `brief.css` `.br-fields { max-inline-size: 46rem }` and "deliberately the plainest page in the studio, because a brief is four lines and a form that looks like work does not get filled in" | — | changed | The page's order is the record's: properties, files, document (Linear's order). The css comment's premise, "a form", is the shape the owner rejected | ADR 0237 |

## What is on the page and not in the records

| Element today | Where it is | Verdict | Why |
|---|---|---|---|
| the Properties dock beside the Brief showing "Section: Hook" | `EditorPage.tsx`, the Inspector's document card, not `BriefView.tsx` | out of this record | The dock shows the script's section while the Brief is open. Linear puts the project's properties on the overview itself; the record does the same (`the-brief-page.md` row 4), so the dock need not change for the brief. What the dock shows while a non-document page is open is a separate class of defect for the main session | open point 11 |
| the empty page | — | kept | The empty properties, the empty files section with its drop zone, the empty document with its headings; nothing required (ADR 0026; Asana's Overview shows "Create project brief" and "Add links & files" in that state) | ADR 0004, ADR 0026 |
| the Help page's last paragraph, "Three near-universal brief fields are deliberately not here: objective, tone of voice, and mandatories." | `helpContent.ts:598-601` | changed | True of the video profile, untrue of the campaign since ADR 0158 (`briefProfiles.ts:180-286`); one fact, one home | open point 5; a records fix in the rebuild's commit |
| the `BriefView.test.tsx` assertions on the help texts (the trade names in the page) and the pointer | `BriefView.test.tsx` | changed | The assertions follow the record: no help text on the page; the pointer per its ruling | with the rebuild |

## What the records add that today's page lacks

| Element | Record | Source |
|---|---|---|
| the files section with its drop zone and "Choose file" | `attaching-a-file.md` rows 1, 3, 4 | GOV.UK |
| the file's row: its name, its state, ⋮, Open, Read beside, Download, Replace with a new version, Remove | `an-attached-file-in-a-list.md` rows 2 to 11 | MOJ, Notion, Basecamp, Confluence, Linear, the studio's material record |
| the file kept as a material, in the tree too | journey, Differences row 4 | Scrivener; the pinned brief's premise; ADR 0031 |
| the review before the fill, and "Update" | `the-brief-page.md` rows 13, 14 | Zoho |
| the brief as a document under the pack's headings | `the-brief-page.md` rows 8, 9 | Asana, Linear |
| a changed brief: replace, keep the old | `an-attached-file-in-a-list.md` row 9 | Basecamp, Confluence |

## Counts

Today's page: 1 title, 1 help link, 1 pointer with 1 control, 1 file control with 1 label and 1 button, 6 result strings, 4 (video) or 11 (campaign) field sections each with a heading, a help sentence and an input, 1 confirm mark. Of these, **kept:** the title, the field labels, the radios, the confirm mark, the bidi isolation (and the help link, out of scope). **Changed:** the file control, the run button, the result, the "not brought across" line, the "already written" reason, the refusal sentence, the field sections' shape, the inputs, the css order. **Gone:** the pointer (pending its ruling), the section's aria-label, the file label, the "Filled n fields" line, the leftovers list, every help sentence, the pin sentence, the component-state result.
