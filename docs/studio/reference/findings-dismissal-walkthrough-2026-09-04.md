# The browser walkthrough for ADR 0177 — a finding you have judged stays judged

**Run:** 2026-09-04, headless Chromium (`/opt/pw-browsers/chromium-1194`), Playwright
driving `pnpm --filter @katib/studio dev` at `http://localhost:5175`, viewport 1600×1000.
Recorded here because the claim this unit turns on — a judgement surviving an edit that
moves every offset under it — is not a claim a jsdom test can make convincingly, and
because ADR 0176's own real defect was found this way and by nothing else.

## The setup

New project → YouTube video → the Context section typed with three crutch words and one
repeat:

> I just wrote the opening here and I just wrote the close as well, and it was really the
> piece I wanted.

**View ▸ Review writing** raised the shelf on Findings and ran the checks. Seven rows, and
the chips read `All 7 · Filler 3 · Echoes 1 · Coverage 3`. Every check row carried the
Ignore pair in its own column after the section name; the three Coverage rows ("has a
heading but no body yet") carried **Ignore** alone, because a whole-section finding names
no words and so has no class to ignore all of. The Fix column stayed empty on every row —
none of these English findings has a correction that is a fact — and held its width, so the
Ignore controls line up down the list.

## Step 1 — the narrow grain

Pressed **Ignore** on the SECOND `"just"`. The row left the list immediately, without
another Run. Chips: `All 6 · Filler 3 · Echoes 1 · Coverage 3 · Ignored 1` — the Filler
count is the count of judged-and-unjudged rows in the category, and the Ignored chip
appeared for the first time.

Pressed **Run again**. The judged row did not come back. The other `"just"` did, unchanged.

## Step 2 — the case an offset key gets wrong

Typed a whole new sentence at the HEAD of the Context paragraph:

> A whole new sentence lands at the head of this paragraph.

Every offset in that section moved by 57 characters. Then **Run again**:

- `Filler 2`, not 3. The judged `"just"` stayed judged.
- The surviving `"just"` came back with its new surrounding text in the snippet
  (`"… the head of this paragraph. I just wrote the opening here and I …"`), which is what
  proves the run really did re-find it at a new place rather than reusing a stale list.
- Nothing else changed.

An offset-keyed store fails this twice over: the judged row returns, and the stored span
now names four characters of the newly-typed sentence.

## Step 3 — the list of what was set aside, and the way back

Clicked the **Ignored** chip. One row:

| | | | |
|---|---|---|---|
| FILLER | Ignored here | `"just"` | Restore |

The scope is stated in words on the row rather than left to be inferred. Pressed
**Restore**: the chips went to `All 7 · Filler 3 · Echoes 1 · Coverage 3`, the Ignored chip
disappeared entirely (no key left on the document), and the finding was back in the list at
its current place.

## Step 4 — the broad grain

From a fresh run, pressed **Ignore all** on the first `"just"`. Chips went
`All 5 · Filler 1 · Echoes 1 · Coverage 3 · Ignored 1`: both `"just"` rows left together
and `"really"` stayed, which is the point — the class is the check plus those words, not
the whole check. The Ignored row read:

| | | | |
|---|---|---|---|
| FILLER | Ignored everywhere in this document | `"just"` | Restore |

## What the run did not find

No console errors from the studio (the one logged error is a `net::ERR_CONNECTION_RESET`
on an external resource, present on the library page before any of this work and unrelated
to it). No layout shift in the row grid as controls appeared and disappeared: the Fix
column and the Ignore column both hold their width whether or not they draw anything.
