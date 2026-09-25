# Importing older writing

_A journey record (ADR 0237), written from the precedents' own pages. J4 of the own-project pass (`../own-journeys-2026-09-25.md`). Provenance: Fable 5.1 · subagent · 2026-09-25._

- **Journey:** a writer brings files they wrote elsewhere (.txt, .md, .docx) into a project of their own and goes on writing in them.
- **Who walks it:** a writer adopting the studio, once or a few times; every such writer.
- **Primary product:** Scrivener (import inside the open project, from the OS picker). Final Draft for the one question a format needs.
- **Cross-checks:** Google Docs (a foreign .docx is reinterpreted, not reported).
- **Sources:** Literature & Latte, "Importing Work into Scrivener", https://scrivener.tenderapp.com/help/kb/features-and-usage/importing-work-into-scrivener · Final Draft, "Tech Tip: Importing from Another Word Processor to Final Draft 11", https://www.finaldraft.com/blog/tech-tip-importing-from-another-word-processor-to-final-draft-11 · Google Docs Editors Help, https://support.google.com/docs/answer/86629 (corpus, 2026-09-04).
- **Date:** 2026-09-25.

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | inside the open project, opens File ▸ Import older writing… | the row, never greyed by the view | — (`the-file-menu.md`, proposed; the C-3 menu records hold the right-click menus, not File) | Scrivener: "use the File ▸ Import ▸ Files... menu command to import the document" |
| 2 | browser | picks one or more files in the OS picker | the OS picker | none needed (the OS's) | Final Draft: "navigate this dialogue box … and double-click on your script file" |
| 3 | app | answers one question, only when the type offers more than one Format for it | a two-choice question, the landing Format first | — (`a-one-question-notice.md`, proposed; or `notices-that-pass.md` if a passing notice can hold two choices) | Final Draft: "Final Draft will then prompt you to open the file as either a Script or Text; choose script" |
| 4 | app | reads the result | the first imported document open under Documents; a passing notice "N documents imported." with a way to the others | `notices-that-pass.md` (exists); `a-section-in-the-project-tree.md` (exists) for the rows | Final Draft: "Final Draft will import the text and render it as a feature screenplay"; Scrivener's formats list: "Microsoft Word Document (DOC & DOCX)… Plain Text (TXT)…" |

**Counts:** 3-4 steps · 0 emails · 0 typed fields.

## Variants

- **One file, one Format:** 3 steps; no question.
- **No project yet:** the library's New project first (Scrivener has no import outside a project); the library keeps no import panel.
- **Something not brought across** (a footnote, a table): said in the same notice, "Not brought across: …", only when true (Docs says nothing; the studio's honesty rule, ADR 0004).
- **A file the studio cannot read:** the file's own reason in the notice; nothing else changes.
- **On a phone:** the wall (ADR 0150).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | greyed inside a project: "Go back to the Library first." (`commands.ts:1120-1124`); the act lives on the library page (`LibraryPage.tsx:562`) | a 13-step round trip for a 3-step act (G3); both precedents import inside the project | the row works inside the project; the library control goes |
| 2-3 | an inline panel: Project select, Format select, the browser's raw file control, "Import files" (`BackCatalogueImport.tsx:64-84`) | no precedent shows a form; Final Draft asks one question (I1) | the OS picker, then at most one question |
| 3 | "Imported work is marked as having no known source trail." (`BackCatalogueImport.tsx:57`) | the studio's own sentence, jargon (I2) | dropped |
| 4 | a results list that stays until Close; nothing opens what was made (`BackCatalogueImport.tsx:90-101`) | Final Draft lands on the script; Scrivener puts it in the binder (G4) | the first document opens; one passing notice |
