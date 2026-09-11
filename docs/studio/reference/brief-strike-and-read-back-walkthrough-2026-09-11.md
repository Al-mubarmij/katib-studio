# The brief cut to one aim, and read back — walkthrough (2026-09-11)

**Walked 2026-09-11 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane, on the
campaign the earlier walks made.** What the screen showed is under each step it reached; the
steps it did not reach say so.

## 1. Opening a campaign brief

`New project ▸ Campaign` lands on the Message. The project tree's **Brief** row opens the
brief page, headed `Brief`, with the "How this works" link and the runtime-target pointer
under it, unchanged.

Eleven fields now, in this order: What this copy must do · The one idea · Who it's for ·
What they should do · Tone of voice · Must say · Must not say · What the reader already
knows · How worn the claims are · What happened last time · The brief in your own words.

A YouTube video project's Brief is untouched: its four fields, none of them a choice.

**Seen:** the Brief page with its head and the runtime-target pointer; the fields in the
order listed, `What this copy must do` first, `What happened last time` and `The brief in
your own words` last. The video project was not opened; `BriefView.test.tsx` covers it.

## 2. The first question is now a choice of three

**What this copy must do** is no longer a text box. It is a vertical list of four radio
rows:

```
( ) Not decided yet
( ) Acquire new customers        Reach people who do not buy from this client yet.
( ) Upsell existing ones         Get people who already buy to buy more, or buy up.
( ) Increase purchase frequency  Get people who already buy to come back sooner.
```

The help under the label reads: *The one aim this job is for. The trade calls this the
objective, and a brief is allowed exactly one.*

**To check in the browser.** Arrow keys move between the rows (the native radio behaviour
this list exists for). Clicking a chosen row's label does not clear it; `Not decided yet`
does, and the project's brief record loses the key rather than storing an empty string.
In Arabic, the three rows read left-aligned English labels inside the RTL page.

**Seen:** four radio rows, `Not decided yet` selected, the three aims with their help lines
as written above; the accessibility tree lists them as one radiogroup with values `acquire`,
`upsell`, `purchase-frequency`. Arrow keys and the Arabic page were not exercised.

## 3. The aim pins in the project bar

With `Acquire new customers` chosen, the promise strip at the top of the workspace reads:

```
Promise   <the one idea>  |  Acquire new customers  |  <title>  |  <hook>
```

The aim is quieter than the idea, truncates rather than wrapping, and appears the moment
the row is clicked. Choosing `Not decided yet` takes it away again. A video project shows
no such item at all, whatever its brief says.

**To check in the browser.** The strip must not change height when the aim appears, or the
manuscript shifts under the caret (the reason every half of this strip is one nowrap line).
With a long idea AND a long title AND a hook, the four items must still fit on one row with
the ellipses doing the work.

**Seen:** `Acquire new customers` clicked; the promise strip read `PROMISE | Acquire new
customers` (the idea was empty on this campaign, so the aim stood alone) and measured 20.8 px
high, one line. Holds. The long-idea-plus-long-title case was not built.

## 4. Writing the brief back, and marking it confirmed

The last field, **The brief in your own words**, is a text area. Its help reads: *Write
back what you understood, for the client to confirm or correct before you draft.*

While it is empty there is nothing under it. Type into it, and one control appears:

```
[ Mark confirmed ]
```

Press it and the button is replaced by the fact, in words:

```
Confirmed on 11 Sep 2026
```

The date is today in the writer's own locale and their own calendar day. Nothing is
coloured, there is no tick and no badge: the word carries the state.

**Now edit the restatement.** Add a sentence, and the dated line goes and the button comes
back — the mark was given for particular words. Press ⌘Z to take the edit back, and the
words return and the mark returns with them. Press ⌘Z again from the marked state and the
mark itself comes off, because it rides the same ledger as every other project fact.

**To check in the browser.** The date's format is the browser's locale formatting, so an
Arabic UI should show an Arabic-locale date and the line must still read left to right
around it correctly. Reload the page: the mark is still there, because it was written
through to the project when it was pressed, with no ⌘S involved.

**Seen:** the restatement typed into `The brief in your own words`; `Mark confirmed`
appeared under it; pressed, it was replaced by `Confirmed on Sep 11, 2026`, in words, no
colour. Holds. The edit-clears-the-mark and ⌘Z halves were not walked (⌘Z through the pane
is a harness blind spot); `BriefView.test.tsx` and `oneJobManyDocuments.test.ts` cover them.

## 5. What happened last time

**What happened last time** is a one-line text box with the quiet example
`The last subject line opened at 40%…`. Whatever is typed there stays exactly as typed.
Nothing anywhere reads it, charts it, or shows it a second time.

**Seen:** the one-line box with its quiet example `The last subject line opened at 40%…`.

## 6. A brief that arrives as a file

`A brief you were sent ▸ Fill the fields it names` on a file with an `Objective` heading:
that passage is NOT placed, because the objective is a closed choice now. It comes back in
the panel's own list under "These have no field here. They are yours to place:", with its
text shown, and the writer picks the row themselves.

**To check in the browser.** This is the one behaviour most likely to read as a regression
to a person who has not read ADR 0226, so the unplaced passage must genuinely be legible in
the result panel rather than merely counted.

**Not walked**; `fileImports.test.ts` covers the unplaced passage.

## 7. What is deliberately absent

Nothing sends, shares or exports the restatement. There is no completeness figure, no
"your brief is 9/11 done", and no control anywhere refuses to open, write or hand off
because the brief is blank or unconfirmed. There is no second button to un-mark: ⌘Z and
rewriting the words are the two ways back.
