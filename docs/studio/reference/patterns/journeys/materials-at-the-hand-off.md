# Materials at the hand-off

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25. Draft for the main session; nothing here is in the repository yet._

- **Journey:** The writing is done and goes to the next person; what of the materials goes with it, and in what form.
- **Who walks it:** the writer at the end; the next person (an editor, a producer, a fact-checker) as the reader.
- **Primary product:** Scrivener. Compile is the documented hand-off of a writing tool with a research folder, and the research folder's place in it is stated.
- **Cross-checks:** Google Docs (Insert bibliography), Zotero's word plugin (the bibliography updates; Unlink Citations), Word (Manage Sources, Master and Current lists), Ulysses (attachments are "meta-information", the sheet is the export).
- **Sources:** Literature & Latte KB, "The Three Root Folders", https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders ("the Draft folder is meant as a space for your manuscript and nothing else, so it only supports text files."; the Research folder: "Anything that is not your manuscript but is pertinent to the writing process can be kept in here."); the sentence that the Research folder is not compiled came back in a search summary pointing at the Literature & Latte forum (https://www.literatureandlatte.com/forum/viewtopic.php?t=15015: "The Research folder is not meant to be compiled and doesn't display in the Compile Options column."), the page itself not read; Google Docs Editors Help, https://support.google.com/docs/answer/10090962 ("In the Citations sidebar at the bottom, click **Insert bibliography.**"); Zotero, https://www.zotero.org/support/word_processor_plugin_usage ("As you use the plugin, Zotero will automatically update the bibliography based on the citations in the document."; "Unlink Zotero citations in the document by removing the field codes."; "This prevents any further automatic updates of the citations and bibliographies."); Microsoft Support, https://support.microsoft.com/en-us/office/add-citations-in-a-word-document-ab9322bb-a8d3-47f4-80c8-63c06779f127 ("If you open a document that includes citations, the sources for those citations appear under **Current List**."); Ulysses, https://blog.ulysses.app/fancy-an-attachment/ ("Attachments, to refresh your memory, are for meta-information you want to access effortless while writing.").
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | finishes the draft; the research stays in its folder | the Draft and the Research folder | — | "the Draft folder is meant as a space for your manuscript and nothing else" |
| 2 | app | compiles the Draft; the Research folder is not in it | the compiled document | — | "The Research folder is not meant to be compiled" (forum, via search) |
| 3 | app | where the writing cites, inserts the bibliography at the end; it lists what the text cites | the bibliography | `../patterns/linking-a-passage-to-the-writing.md` | "click **Insert bibliography.**"; "automatically update the bibliography based on the citations in the document" |
| 4 | app | hands the document on; the citations are live or unlinked | the next person's copy | `../patterns/linking-a-passage-to-the-writing.md` | "Unlink Zotero citations in the document by removing the field codes." |

**Counts:** the research itself: 0 steps, it does not go. The sources cited: 1 step (Insert bibliography). Docs' bibliography lists the SOURCES (title, author, where), never the source's text.

## Variants

- **The next person wants the research too:** Scrivener's compile can be pointed at another folder (a forum answer, not read); Word's Current List travels in the document's fields; Ulysses' attachments do not export (not found in so many words; "meta-information you want to access effortless while writing").
- **A fact-checker wants the exact words:** Zotero's citation carries the page number ("p.34"); the passage itself: not found in any hand-off.
- **Shared project:** out of scope (ADR 0236).

## The studio's path today

| # | Where | The person does | Meets | Where in the code |
|---|---|---|---|---|
| 1 | app | opens Hand off; the recipes are listed | "Script with its sources": "The same script with its sources credited underneath: what each one is and where it came from. Your notes on those sources are not in it. The sources are attributions; nothing has been checked." → `script-with-sources.md` | `packages/packs/src/publishRecipes.ts` 105-110 |
| 2 | app | the file is written: `## Sources` with one bullet per material: `- **Title** — [sources joined "; "] — [body]`, where body is `material.body.trim().replace(/\s+/g, ' ')`: the WHOLE pasted document on one line | the bullet | `packages/core/src/export.ts` 987-1013 |
| 3 | app | under "The writer's own material", OFF by default: "Research": "Your sources and the working notes you kept about them." → `research.txt` | the internal file | `publishRecipes.ts` 310-315, 497-502 |

**Counts today:** 1 step (choose the recipe). Dead end: the recipe's note says "Your notes on those sources are not in it" while the serializer writes the whole body into the bullet on purpose (`export.ts` 1001-1013, `sourceLine`; its comment at 995-1000: "the body still comes last so the line reads title — sources — what it said"), so a 3,000-word paste becomes a 3,000-word line under "Sources"; the note and the file disagree (`publishRecipes.ts` 107). And it lists EVERY material, used or not: `const sources = (doc.materials ?? []).map(sourceLine).filter(isNonEmpty)` (989). The exact passage links (which words rest on which) reach no recipe.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | the research does not go with the script; "Script with its sources" credits the sources (title, where it came from) and nothing of the body | Scrivener does not compile Research; Docs' bibliography is titles and places, not text. The serializer's body-on-one-line is the bug the recipe's own note names | the recipe's note is the record; `export.ts` is the loser: **fix** |
| 3 | as Docs' bibliography: one entry per material the writing links to (used), not every material | A bibliography lists "the citations in the document" (Zotero); an unused material is not cited. Today `toScriptWithSources` maps `doc.materials` whole (`export.ts` 989) | ADR 0026 (used is derived); **open point**: the note or the code is the record |
| the internal file | "Research" (`research.txt`) keeps the bodies and the notes, off by default | The writer's own material, for the writer; Ulysses' "meta-information", Scrivener's folder pointed at on purpose | the recipe as today |
| the exact passages | not in the hand-off | Zotero's page number is the nearest; a passage-level hand-off is not found in any source | ADR 0020; **open point** for a later unit if the owner wants it |
