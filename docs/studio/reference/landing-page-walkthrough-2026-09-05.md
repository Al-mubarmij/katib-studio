# Walkthrough — the landing page in a real browser (ADR 0211, 2026-09-05)

Chromium at `/opt/pw-browsers/chromium`, the dev server at `localhost:5175`, driven with
Playwright. Every line below is something that was on screen, not something the tests
assert. Screenshots were taken at each step and read.

## The route a writer takes

1. **New project ▸ Campaign.** The chooser offers "YouTube video" and "Campaign"; the
   campaign lands on its Message with Proposition and Pillar seeded.
2. **File ▸ Add document ▸ Add document from Message.** The submenu, which is pack data and
   not a written list, now reads: Newsletter, Article, Thread, Google search ad, Microsoft
   search ad, Meta ad, Landing page.
3. **Landing page.** A document opens titled "Landing page", with Headline, Subhead and
   Call to action seeded in that order, then the Message's own sections carried across, then
   Proof. The banner reads "Made from 'Message', which had no saved version yet."

## What the writer sees

The page's own skeleton is what the Navigator lists: Headline, Subhead, Call to action,
Proposition, Pillar, Proof — six sections, three of them the hero the trade agrees on and
one of them the empty Proof slot waiting for something to put in it.

Typing "Bread worth the walk" into the Headline, the Inspector's SECTION card reads:

> **Role** Headline · **Words** 4

**There is no Length row, and that is the unit's whole point.** A search ad's headline shows
"ten characters left of thirty" under it because Google publishes thirty. Nothing publishes
a maximum for a landing page's headline, so the studio states none — no counter, no
estimate, no advisory number of its own invention.

The Role select on any section offers every part the Format declares, seeded or not:
No role, Headline, Subhead, Call to action, Problem, Section, Proof, Objections, Closing
call to action. That is how a writer adds the four unseeded parts, and it is the shipped
control doing it rather than anything new.

## Where the Message's words land

Deriving pours the Message's Proposition and Pillar into the page's **Section** slot, which
keeps their own titles ("SECTION Proposition", "SECTION Pillar"), because Section is the
first slot the Format declares with no maximum. That is the ordinary derive, not a
special case, and it is the behaviour the pack is arranged to get: giving the call to
action a maximum of one is what keeps a proposition out of the button. A writer deletes
what they do not want, the same as with every other asset.

## Arabic

The same Headline, retyped as `خبز يستحق المشي إليه من أقدم فرن`:

- the paragraph carries `dir="auto"` and computes to `direction: rtl`, and the words sit to
  the right of the canvas — the studio's ordinary bidi, reached because a landing page
  headline is a section of an ordinary document;
- the Inspector counts 7 words;
- the chrome around it stays English (FR-U216).

## Hand off

`Hand off` lists the Landing page beside the Message under **Which documents**, and the
folder was actually written: `Make the folder` produced
`campaign-2026-09-05.zip` holding

```
campaign-2026-09-05/landing-page/01-copy-deck/campaign-landing-page-copy.md
campaign-2026-09-05/message/01-copy-deck/campaign-message-copy.md
```

and the page's own file reads `# Landing page` / `## Headline` / `Bread worth the walk` /
`## Subhead` / `## Call to action` / `## Proposition` / `## Pillar` / `## Proof`. No recipe
line was added: the campaign recipe already writes one markdown file per document
(ADR 0158).

## What the look pass found and did NOT fix

- **An unsaved Message blocks the whole folder, and the pane's own sentence reads as
  though it would not.** Typing into the Message, deriving a page from it without saving,
  and opening Hand off gives "Message — The manuscript has no written body text", while the
  line at the top of the same pane says "This document has edits you have not saved. The
  folder is made from what is on screen now, so those edits are in it." Both are true and
  they are about different documents — "this document" is the open one, and every other
  comes from the store — but read together they contradict each other. Saving the Message
  first clears it (verified both ways). This is the no-autosave law working as written
  (ADR 0011) and it predates this unit: it reproduces on a campaign with no landing page in
  it at all. Recorded, not fixed, and not made into an Open questions row while §B sits
  inside 200 bytes of its budget.
- **The promise strip shows the page's own first line** rather than the campaign's
  proposition — the strip's existing behaviour for every document, noted in the ad set's
  walkthrough one day earlier and still not this unit's to change.
- **The status bar reads `Reading ≈ 0 min · 4 words · 0 min`**, saying the reading estimate
  twice for a nearly empty document. Checked against an Article on the same build: byte for
  byte the same, so it belongs to every word-measured Format and not to this one.
