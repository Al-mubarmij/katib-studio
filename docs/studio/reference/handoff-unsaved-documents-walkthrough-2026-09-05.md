# Walkthrough — Hand off and a document that was never saved (ADR 0217, 2026-09-05)

Chromium at `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`, driven with Playwright
against a real `vite build` served by `vite preview` on `localhost:4300` — never the dev
server. Every line quoted below was read off the screen.

## The reproduction, on `main` at `2933663` (before the fix)

1. **New project ▸ Campaign.** The chooser offers "YouTube video" and "Campaign". The
   campaign lands on its Message.
2. **Type into the Message and do not save:** `Bread worth the walk, from the oldest oven
   in the quarter.`
3. **File ▸ Add document ▸ Add document from Message ▸ Newsletter.** The submenu offers
   Newsletter, Article, Thread. No landing page is involved, which is what makes this
   older than ADR 0211's unit.
4. **Type a word into the Newsletter too**, so the header's unsaved note is on screen.
5. **File ▸ Hand off.**

What the pane said, top to bottom:

> This document has edits you have not saved. The folder is made from what is on screen
> now, so those edits are in it.
>
> **Before you hand off** — Something here would stop the folder being written.
>
> Message — The manuscript has no written body text.

The Message had 57 characters typed into it a moment earlier. `localStorage` held them,
in the crash backup, exactly as expected:

```
katib.backup.<message id>  backedUpAt 2026-09-05T10:00:02.714Z
  body "Bread worth the walk, from the oldest oven in the quarter.|"
```

They were never in the repository, because leaving a dirty document writes the backup and
nothing else. The **Which documents** list offered the Message at "about 37 bytes" — the
empty one — and the folder would have been written from that.

## After the fix

The same five steps, on the same build with ADR 0217 in it:

> This document has edits you have not saved. The folder takes it as it is on screen, so
> those edits are in it. Every other document comes from its last save.
>
> **Before you hand off** — Something here would stop the folder being written.
>
> Message — This document has edits you have not saved, so the folder holds its last
> save. Open it, choose Restore, and save.
> Message — The manuscript has no written body text.

The refusal is still there and is still right about what it was given. What changed is
that the line above it says why, and the header no longer promises the whole folder.

## Following the sentence exactly

**Open it.** Clicking Message in the Navigator opens the document as the store holds it —
blank — with the banner:

> Unsaved changes from a previous session were found (backed up 9/5/2026, 10:24:17 AM).
> [Restore] [Dismiss]

This is why the sentence names three steps and not two. Opening and saving, without
Restore, would have written that blank document over the backup.

**Choose Restore.** The canvas comes back as `Message / Proposition / Bread worth the
walk, from the oldest oven in the quarter. / Pillar`.

**Save.** ⌘S. Then File ▸ Hand off again:

> **Before you hand off** — The folder can be written. These are worth knowing first.
>
> Message — "Pillar" has nothing written in it.
> …
> Newsletter — This document has edits you have not saved, so the folder holds its last
> save. Open it, choose Restore, and save.

Two things to read in that. The refusal is gone, in one pass, by doing what the line said.
And the report has turned round on the Newsletter — the document the writer left dirty
when they went back to the Message — which is the case that used to be entirely silent,
because a Newsletter that had been saved once shows no refusal at all and the folder would
simply have held the older text.

## What this did not touch

The restore banner still says "from a previous session" for a backup written seconds ago
in this one. It is wrong and it is on the path this sentence sends a writer down; it is a
defect in the banner (`EditorPage.tsx:4374`), recorded in ADR 0217's "left open" section
rather than fixed here.
