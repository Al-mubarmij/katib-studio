# The line sheet, walked in a real browser — 2026-09-05

The look-pass ADR 0214 owes, run against the production bundle
(`pnpm exec vite build` then `vite preview` on 4300) in Chromium at 1400×900, in English
and in Arabic. It exists because the 2026-09-05 audit found a copywriting surface whose
2,473 passing tests said nothing about what a writer actually saw.

## What was done

A Campaign project from the front door; the Message typed into; then
`File ▸ Add document ▸ Add document from Message ▸ Line sheet`. The same run again with the
Message written in Arabic. Then the Inspector's Role select, and the Skim lens.

## What was seen

**The row is in the menu, in the right place.** `File ▸ Add document` offers
`Add a Short` and `Add document from Message ▸`, and the third-level submenu reads
`Newsletter · Article · Thread · Line sheet`. The word is the Format's own label and the
source role is the Message's (ADR 0167), so nothing says "Script" anywhere in a campaign.

**The derive lands where §3 of the ADR says it does.** A Message holding a Proposition and
a Pillar produces a Line sheet of two sections, each keeping the writer's own title
("Proposition", "Pillar") and taking the `line` role. The Navigator shows
`Proposition — Line` and `Pillar — Line`. Above the writing sits the birth record's own
banner: "Made from “Message”, which had no saved version yet. It has not been saved since",
with `Open it` and `How this works`. A toast says "Started from “Message”. The words are
copied — this document is yours now, and the Message is untouched."

**The Inspector offers the four roles and nothing else**: `No role · Line · Caption ·
Positioning · Bio`. Setting a section to Caption is one press and the Navigator's role
label follows it. Beside it: Words, Keywords, Comments, Sources, Takes with `Add take`, and
the Document block reading `Format — Line sheet`.

**No cap row appears**, which is the point of §4: `SectionCapRow` renders nothing for a
slot that declares no cap, so the writer is shown no maximum and no source sentence. The
Thread's posts, one Format over, do show both.

**Arabic renders right-to-left, in the campaign's own strip too.** The Message written as
`استأجر الأدوات، لا المستودع.` arrives in the Line sheet right-aligned with correct
shaping, and the promise strip across the top of the workspace carries the same Arabic
proposition. The chrome stays English (FR-U216).

**Skim is the board.** Pressing Skim in the read-lens rail collapses the sheet to one row
per line: `— LINE  Proposition   استأجر الأدوات، لا المستودع.   4 words`, the count sitting
to the left of the Arabic as the direction requires, and an empty section reading `empty`.
That is "every candidate side by side with its length beside it" without a line of new
code.

**No page errors and no console errors** in any of the three runs.

## What was seen and NOT fixed here

Both are shared with the naming sheet (ADR 0207) rather than introduced by this Format,
and ADR 0214 §5 records them with the cause and the better condition:

- the status bar reads `6 words · 0 min` rather than `6 words · 2 lines`, because
  `formatTickerReadout` gains its `case 'lines'` with ADR 0207;
- the status bar and the Inspector's Time row both read `Reading ≈ 0 min` with the method
  sentence "Counted from your words: reading at 240 words a minute" — a pace for a delivery
  that never happens, on a document of single lines. ADR 0206 removed it for a `chars`
  Format by gating on the unit; the honest gate is the Format's own omitted `tempoWpm`.
