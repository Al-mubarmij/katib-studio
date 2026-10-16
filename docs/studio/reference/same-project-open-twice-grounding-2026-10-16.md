# The same project open twice: what mature editors do, and what the studio already has

**Provenance:** Opus 5.5 · T0's builder · 2026-10-16

**Index summary:** Desktop editors that keep a file on the computer do one of two things when it is open twice. Word, Scrivener and ONLYOFFICE tell the second opener at once, because they lock the file. VS Code, Pages (through macOS's document model), JupyterLab and IBM Notes let both copies be edited, and stop the save that would write over the newer one, with a choice: keep mine, take theirs, or cancel. The studio locks nothing: a tab with nothing waiting for Save already follows the other tab's saves. So T0 takes both halves: the second tab is told, and a Save over newer work stops and asks. A project on the account is out of T0: every tab is live through the server.

**Method note:** `research/INDEX.md` read first. `research/several-people-on-one-piece-of-writing.md` already holds MediaWiki's edit conflict, OneNote's conflict pages, Obsidian 1.9.7's conflict file and Word's co-authoring error (2026-09-17); they are not fetched again. New this pass: the editors' own messages, and the platform. Each fact below has one source line. "First-hand" means the page or source file was read; "search summary" means only a search engine's digest of it was.

## 1. Which projects T0 covers

Read from the code at `a83be98d`, not from a source outside it.

- A project on the account saves as it changes, on the server, and every tab of it is live through the door's `live.subscribe` (ADR 0236, ADR 0248 point 3). Two tabs of it are two windows on one live document. **Source:** `apps/studio/src/features/session/StudioProvider.tsx`, `saveFor` ("A shared project saves as it changes: there is nothing for Save to do"). **Verdict:** read in the code.
- A project kept only on this device saves when the writer saves on the desk and the tablet, and after a pause on a phone (ADR 0011, ADR 0247 point 7, ADR 0248 point 6). These are a signed-out writer's projects, and a signed-in writer's projects still under "On this device" (ADR 0248 point 4) or made offline and not yet moved (point 5). **Source:** the same `saveFor`, and `live.saveState(id) === null`. **Verdict:** read in the code.
- Today a tab with nothing waiting for Save already shows what another tab saved, as a desktop editor reloads a file changed on disk. A tab with unsaved changes does not, and its next Save writes over the other tab's work with no check. **Source:** `StudioProvider.tsx`, `pageAgain` (fix `b288ecab`). **Verdict:** read in the code.
- The studio already tells a writer "Katib Studio is open in another tab." when another tab's older studio holds the database. **Source:** `apps/studio/src/features/session/loadFailure.ts` line 34. **Verdict:** read in the code.

## 2. Telling the second opener

- Word: "File in Use", "[file] is locked for editing by '[user]'", with Read Only and Notify. **Source:** support.microsoft.com KB 313472, https://support.microsoft.com/en-ca/help/313472, and university help pages quoting the dialog (td.wku.edu KB 404). **Verdict:** the message and its causes first-hand from Microsoft; the button names search summary.
- Word gives three causes: an owner file left by a crash, "a second instance of Word is running in the background with the document already open", or another person on the network. **Source:** the same KB 313472. **Verdict:** first-hand.
- Scrivener: a lock file in the project; opening a project that has one shows "Project Already Open", with Continue (opens it and removes the lock) and a button to make a copy. **Source:** forum.literatureandlatte.com, "Project Already Open - PC" and "Fixing a project that is saying it is already open". **Verdict:** the title first-hand from a user's post; the buttons search summary.
- Scrivener's lock outlives a crash, and users are left with the warning for a project that is not open. **Source:** forum.literatureandlatte.com, "“Project Already Open” could be way more helpful and less scary". **Verdict:** first-hand that the complaint exists; the dialog's text not quoted there.
- ONLYOFFICE Desktop Editors: a file open in another app opens for viewing, with "Edit anyway" to work on a copy. **Source:** https://www.onlyoffice.com/blog/2020/10/can-t-save-a-file-in-onlyoffice-desktop-editors-check-if-it-s-opened-in-another-app. **Verdict:** first-hand for the behaviour; the message's words are only in a screenshot.
- Every one of the three tells at open because it locks: the second copy cannot save over the first. **Source:** the three entries above. **Verdict:** the pattern across them.

## 3. Stopping a save over newer work

- VS Code: "Failed to save '[file]': The content of the file is newer. Please compare your version with the file contents or overwrite the content of the file with your changes.", with Compare and Overwrite. **Source:** `src/vs/workbench/contrib/files/browser/editors/textFileSaveErrorHandler.ts`, https://github.com/microsoft/vscode. **Verdict:** first-hand, the source file.
- macOS's document model, which Pages and TextEdit use: "This document's file has been changed by another application since you opened or saved it." then "The changes made by the other application will be lost if you save. Save anyway?" **Source:** forums.realmacsoftware.com, "Document Changed Message on Save" (the alert quoted by a user). **Verdict:** first-hand quotation.
- Its buttons are Save Anyway and Revert, and the system's versions keep both copies whichever is chosen. **Source:** search digest of lists.apple.com Cocoa-dev and developer.apple.com forum threads on the alert. **Verdict:** search summary.
- Pages and Numbers show the same alert as "The document “[name]” could not be autosaved. The file has been changed by another application", with Save Anyway. **Source:** https://discussions.apple.com/thread/254761446. **Verdict:** first-hand.
- JupyterLab, a browser app: title "File Changed", text "[file] has changed on disk since the last time it was opened or saved. Do you want to overwrite the file on disk with the version open here, or load the version on disk (revert)?", buttons Cancel, Reload from Disk, Overwrite. It finds the conflict by comparing the file's last-modified time, or a hash, with the one it last read or wrote. **Source:** `packages/docregistry/src/context.ts`, https://github.com/jupyterlab/jupyterlab. **Verdict:** first-hand, the source file.
- IBM Notes: "Another copy of this document was saved while you were editing it. Save your changes also as a Save Conflict document?" Yes keeps both copies, No drops this one's changes. **Source:** https://help.hcl-software.com/notes/9.0.1/err_another_copy_of_doc_saved_r.html. **Verdict:** first-hand.
- Obsidian merges a note changed on disk while it is open ("has been modified externally, merging changes automatically"). **Source:** forum.obsidian.md, thread 111594. **Verdict:** search summary; the merge itself is in the research file above, first-hand.
- What every save-time precedent shares: the check runs at the save, against the version this copy last read or wrote; nothing is locked in advance; the person chooses. **Source:** VS Code, macOS, JupyterLab and Notes above. **Verdict:** the pattern across them.

## 4. The platform

- The Web Locks API: locks are per origin and shared by its tabs and workers; a lock may be shared, so several holders hold it at once. **Source:** https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API. **Verdict:** first-hand. Baseline across browsers since March 2022 (Safari 15.4); secure contexts only, which `localhost` is.
- `navigator.locks.query()` lists the held locks, each with its `name`, `mode` and `clientId`, "the unique identity of the context where `LockManager.request()` was called". **Source:** https://developer.mozilla.org/en-US/docs/Web/API/LockManager/query. **Verdict:** first-hand.
- A document's locks are released when it unloads, and an agent's when it ends: "Whenever the unloading document cleanup steps run with a document, terminate remaining locks and requests with its agent." So a closed or crashed tab leaves no stale lock, the failure Scrivener's lock file has. **Source:** https://w3c.github.io/web-locks/. **Verdict:** first-hand, the specification.
- `BroadcastChannel` already carries every store's change between the studio's tabs. **Source:** `apps/studio/src/shared/persistence/storeChanges.ts`. **Verdict:** read in the code.

## 5. Not found

- Google Docs' behaviour for one document in two tabs: no first-party page was found. Not needed: a project on the account is out of T0.
- Scrivener's full alert text and every button: not quoted on any page read.
- Apple's own page for the document-changed alert: the developer archive page read has nothing on it.
