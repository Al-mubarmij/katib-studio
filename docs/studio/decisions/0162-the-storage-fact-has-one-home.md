# ADR 0162 — The storage fact has one home, and it is not the status bar

- **Status:** Accepted; point 6 added 2026-09-27 by the owner's ruling
- **Date:** 2026-09-03
- **Supersedes:** ADR 0114's PLACEMENT decision only. Everything else in ADR 0114 stands:
  the honest four-state fact, the one sentence per state, no colour and no verdict, and
  the Preferences ▸ Backups row. Its addendum of the same date (the stale-status fix and
  the sentence that says what moves it) stands and is what makes the remaining surface
  correct.
- **Authority:** owner, 2026-09-03, on the status bar: "in the bottom bar there's this
  annoying label which is storage at risk! why is there and when will it disappear i think
  it's just ai slop."

## Why this is not simply doing what the owner reacted to

CLAUDE.md's own directive says the owner is one user, not the spec, and that their product
suggestions are inputs to weigh against the standard rather than commands. So their
reaction is one data point here, not the decision. The decision rests on what ADR 0114's
own grounding actually found, re-read:

- **Excalidraw** ships a standing storage disclaimer. A user argued it misrepresented the
  risk, and the maintainers revised it (`excalidraw/excalidraw#10664`, closed against
  `#10721`) — recorded in `research/local-first-data-safety.md` §4 as "the clearest real
  example of a real product WORDING its disclaimer, being challenged on it, and revising
  it". That is the one product that shipped the always-on form, and it is the one that got
  pushback.
- **Figma** puts its storage message in a bottom-of-screen **banner** — conditional, not a
  permanent chip.
- **Google Docs** puts an always-on readout beside the title, but the fact it shows is
  SAVE STATE, which this studio already shows separately and continuously.
- **draw.io** surfaces the real warning **at the point of the storage decision**. That maps
  onto Preferences ▸ Backups, which already existed when ADR 0114 landed and which ADR 0114
  itself extended with this exact sentence.

So the precedent for a permanent "at risk" chip was the weakest of the four, and the
owner's reaction converges with the one real-world case of it being challenged.

The second argument is the studio's own law. ADR 0013: one fact has one home. The status
bar chip and the Preferences ▸ Backups row show the SAME sentence from the SAME function
for the SAME fact. One of them is the duplicate, and it is the one the writer cannot act
on where it stands.

## Decision

1. **The status bar carries no storage item.** `storageStatusLabel` and its `BasisCard` are
   gone from `EditorPage.tsx`; nothing else in the bar moves.
2. **The fact keeps its home in Preferences ▸ Backups**, beside the storage estimate and
   the backup folder — draw.io's at-the-decision-point precedent, unchanged from ADR 0114.
3. **The status itself stays live and correct.** ADR 0114's addendum re-reads it when the
   document becomes visible and on `appinstalled`; that is what stops the pane from showing
   a stale answer now that it is the only surface.
4. **No transient bar notice replaces the chip.** Figma's banner is the only precedent for
   one, and it appears on a real transition. "Not persisted" is the ordinary state of a
   fresh browser, not a transition, so a notice on load would be noise announcing a
   default. If a future unit wants one, it fires on a real change and takes its own record.
5. `pages/editor/StorageStatusItem.test.tsx` is renamed `storageStatus.test.tsx`, since the
   item it was named for no longer exists. It now guards that the bar carries no storage
   item, and that the status resolves and follows a later grant.
6. **No standing caution anywhere about where the work is kept.** The owner, 2026-09-27:
   "i don't want any warnings or ... anxiety alerts if it's local on the device, it looks very
   bad on the screen and makes users panic." ADR 0115's weekly "Download a copy" banner on a
   browser without a backup folder is gone, with `isBackupReminderDue`. The pane's two lines
   state facts: "Not yet." for an ungranted `persist()`, and "This browser cannot keep a backup
   folder" with where the download goes. Help states Safari's seven days once, with what
   answers it. A real failure is still told, plainly, once: a save that failed, storage that
   is full, a backup that did not write (`reference/` audit of 2026-09-27, fifteen messages,
   three standing ones).

## What this does not do

It does not hide the risk. The sentence a writer reads is the same one, in the pane that
also tells them what their backups are doing, and ADR 0115's automatic `.ktb` safety copy
is what actually protects the work — never a chip that says a risk exists.

It does not weaken ADR 0114. That record's real content was the honest four-state fact and
the refusal to oversell `persist()`. Both stand. Only where the fact is shown changed.
