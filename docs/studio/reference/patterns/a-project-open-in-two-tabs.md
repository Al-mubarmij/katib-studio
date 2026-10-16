# A project open in two tabs

_A pattern record (ADR 0237), written from `TEMPLATE.md` for roadmap row T0 (ADR 0256). Every quotation is copied from the page named in Sources, as `../same-project-open-twice-grounding-2026-10-16.md` holds it, read on the date below._

- **Pattern:** The same work is open twice on one computer. Whoever opens it second is told it is already open. Both copies can be edited; a save that would write over a newer save from the other copy stops and asks whether to keep this copy, take the other, or do nothing yet.
- **Sources:** five, read on the date below. Word and Scrivener tell the second opener at once, because they lock the file. JupyterLab and macOS let both copies work and stop the save, with a choice. The record takes JupyterLab's form (a browser app, read in its own source: a title, one sentence, and Cancel, the other copy, this copy, in that order) with macOS's shorter sentence and its two button names, which Pages uses. Scrivener's title is the one the second opener reads.
  - JupyterLab, `packages/docregistry/src/context.ts`, `_raiseConflict`: https://github.com/jupyterlab/jupyterlab. Title "File Changed"; body "[file] has changed on disk since the last time it was opened or saved. Do you want to overwrite the file on disk with the version open here, or load the version on disk (revert)?"; buttons `[Dialog.cancelButton(), revertBtn, overwriteBtn]`, "Reload from Disk" as the OK button, "Overwrite" as the warning button.
  - macOS's document model, as quoted by a user of an app built on it: https://forums.realmacsoftware.com/t/document-changed-message-on-save/393. "This document's file has been changed by another application since you opened or saved it." and "The changes made by the other application will be lost if you save. Save anyway?"; buttons Save Anyway and Revert (search summary of lists.apple.com and developer.apple.com threads on the alert).
  - Pages and Numbers, Apple Community: https://discussions.apple.com/thread/254761446. "The document “[name]” could not be autosaved. The file has been changed by another application", with "Save Anyway".
  - VS Code, `src/vs/workbench/contrib/files/browser/editors/textFileSaveErrorHandler.ts`: https://github.com/microsoft/vscode. "Failed to save '[file]': The content of the file is newer. Please compare your version with the file contents or overwrite the content of the file with your changes.", with Compare and Overwrite.
  - Scrivener, Literature & Latte forum, "Project Already Open - PC": https://forum.literatureandlatte.com/t/project-already-open-pc/130214. A dialog "that says 'Project Already Open'", with Continue.
- **Date:** 2026-10-16

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Project Already Open | Shown to whoever opens a project another copy of Scrivener has open (Scrivener). |
| 2 | button | Continue | Opens it anyway (Scrivener). |
| 3 | heading | File Changed | Titles the question a save asks when the file changed since it was opened or saved (JupyterLab). |
| 4 | text | This document's file has been changed by another application since you opened or saved it. | Says why the save stopped (macOS). |
| 5 | text | The changes made by the other application will be lost if you save. Save anyway? | Says what saving costs (macOS). |
| 6 | button | Cancel | Closes the question; nothing is written (JupyterLab). |
| 7 | button | Revert | Drops this copy's changes and shows the saved file (macOS; JupyterLab's "Reload from Disk", its OK button). |
| 8 | button | Save Anyway | Writes this copy over the saved file (macOS; JupyterLab's "Overwrite"). |

## Steps

1. The person opens the project while another copy has it open. The app says so (row 1); Scrivener's Continue opens it (row 2).
2. Both copies are worked on. One saves.
3. The other saves. The app compares the saved file's time with the one this copy last read or wrote, finds it newer, and asks (rows 3 to 8) before writing anything.
4. Cancel writes nothing (row 6). Revert shows the saved file (row 7). Save Anyway writes this copy (row 8). On macOS the system's versions keep both copies whichever is chosen.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | This project is open in another tab. | Shown as the studio's passing notice, not a dialog: the studio locks nothing, so there is nothing to choose, and the Save that would write over newer work asks at that moment (steps 3 and 4). The words follow the studio's own "Katib Studio is open in another tab." | ADR 0256 point 2 |
| 2 | — | Not shown: nothing is locked, so there is nothing to continue past | ADR 0256 point 2 |
| 3 | Document changed | The studio's unit is a document, and the studio writes titles in sentence case | ADR 0039; ADR 0256 point 3 |
| 4 | This document has been changed in another tab since you opened or saved it. | The other copy is a tab of the same browser, not another application, and the studio has no file | ADR 0256 point 3 |
| 5 | — | Not shown: it is not true here. Save anyway keeps the other tab's work as a version first, and Revert keeps this tab's, as macOS's versions keep both (step 4) | ADR 0256 point 4 |
| 8 | Save anyway | The studio writes buttons in sentence case | ADR 0039; ADR 0256 point 3 |
| Order | Cancel, Revert, Save anyway on the desk; Save anyway, Revert, Cancel on a phone | The desk keeps JupyterLab's order with Revert as its marked button. The phone's alert reads its way out last, as every alert there does (`an-alert-on-a-phone.md`) | ADR 0256 point 3; ADR 0247 |
