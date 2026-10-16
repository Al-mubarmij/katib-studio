# ADR 0256 — The same project open twice: the second tab is told, and a Save over newer work asks

- **Status:** Accepted (2026-10-16). Decides roadmap row T0 of ADR 0234, whose §4 asks each row for its own ADR.
- **Date:** 2026-10-16
- **Numbering:** 0256, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0011 (Save is the writer's), ADR 0234 (T0), ADR 0236 and ADR 0248 (a project on the account saves as it changes), ADR 0237 (a surface copies a pattern record), ADR 0247 point 7 (a phone saves after a pause).
- **Evidence:** [`reference/same-project-open-twice-grounding-2026-10-16.md`](../reference/same-project-open-twice-grounding-2026-10-16.md); the pattern record [`reference/patterns/a-project-open-in-two-tabs.md`](../reference/patterns/a-project-open-in-two-tabs.md).

## Context

- Two tabs of one browser on the same project kept on this device shared one store. A tab with nothing waiting for Save already showed what the other saved (`storeChanges.ts`). A tab with unsaved words did not, and its Save wrote over the other tab's work with no check (ADR 0011's own note).
- Mature editors do one of two things. Word, Scrivener and ONLYOFFICE lock the file and tell the second opener. VS Code, macOS's document model (Pages), JupyterLab and IBM Notes lock nothing and stop the save that would write over a newer one, with a choice.

## Decision

1. **Which projects.** T0 is for a project kept on this device: every project of a signed-out writer, and a signed-in writer's projects under "On this device" or made offline and not yet moved (ADR 0248 points 4 and 5). A project on the account is left as it is: it saves as it changes on the server and every tab of it is live (ADR 0236).
2. **The second tab is told.** A tab with such a project open holds a shared Web Lock named for it. A tab that opens the project while another tab holds one shows the studio's passing notice: "This project is open in another tab." Nothing is locked against the writer, so there is nothing to choose; Scrivener's and Word's dialog at open asks because they lock. A lock goes when its tab closes, crashes or opens another project, so a closed tab leaves none behind.
3. **A Save over newer work stops and asks.** Before it writes, Save reads the stored document. If its time is not the one this page last read or wrote (`lastSavedAt`), it writes nothing and asks, as JupyterLab does: "Document changed", "This document has been changed in another tab since you opened or saved it.", with Cancel, Revert and Save anyway. On the desk it is a studio window, in that order, with Revert as the marked button, JupyterLab's. On a phone, where Save runs after a pause, it is the phone's alert with Cancel last; a save on the way out of the document asks nobody and writes nothing, and the next one asks.
4. **Nothing is lost either way**, as macOS's versions keep both copies. Save anyway keeps the other tab's document as a version first, unless a version already holds it, then saves this page on top of it. Revert keeps this page as a version, then shows the other tab's document. Cancel leaves both as they are, and this page unsaved.
5. **Start-up cost.** The lock, Save's check, the answers and the window are one chunk, `sameProjectTwice.tsx`, drawn when a project kept on this device opens. The phone's alert inside it is fetched only when a phone asks, so the chunk has nothing to fetch with it. The studio's start carries Save's call to the check and the line that draws the chunk: 55 bytes of entry JS, gzipped.

## Not built

- A document moved to the Trash in the other tab while this page has unsaved words: Save here writes it back, as before. Moving to the Trash is not newer work.
- Compare, VS Code's third button. The studio's version comparison can show the two once both are versions.
- The first tab is not told when a second opens it. None of the sources tells the first opener.

## Proved in a browser

`e2e/sameProjectTwice.spec.ts`: an English project and an Arabic one, in Chromium, Firefox and WebKit at the desk's size, six runs, all passing against the built bundle. `e2e/phone-same-project-twice.spec.ts`: the same two on a phone, in mobile Chromium and mobile WebKit; the phone's alert asks and Save anyway closes it. `src/app/sameProjectTwice.test.tsx` holds each answer and the lock's two cases.

## Limits

- The service worker's first install in a fresh Firefox profile raises "A new version of Katib Studio is ready." in the second tab, which replaces this notice in the one toast. The check keeps the worker out, as `phone-windows.spec.ts` does.
- Two tabs that open the project in the same instant may both miss the other's lock. The Save check still holds.
- A Save in the moment before the chunk has arrived is not checked.
