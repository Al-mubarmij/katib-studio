# The web page, walked through — 2026-09-05

The look-pass behind ADR 0210, run against a real build (`vite build` then `vite preview`)
in Chromium at 1360×900, in English and in Arabic. Tests assert data; this is what a writer
sees. Nothing here is a screenshot the reader has to trust — every line is the text the
page actually rendered, read back out of the DOM.

## The way in

`New project` offers two kinds, **YouTube video** and **Campaign**. A Campaign lands in the
editor with one document, the Message.

`File ▸ Add document ▸ Add document from Message ▸` now offers four:

    Newsletter | Article | Thread | Web page

The Web page is the fourth and last, which is `MESSAGE_FORMAT.repurposeTargets` order.

## What a new page opens as

Choosing it makes a document called "Web page" whose sections read:

    Hero | About | FEATURE Proposition | FEATURE Pillar

Hero and About are the seeded stack roles. The two FEATURE rows are the derive doing its
own job: the Message's own sections (Proposition, Pillar) arrive carrying their names, in
the page's repeatable `feature` role. The banner over the canvas says so in the studio's
own words — *"Started from 'Message'. The words are copied — this document is yours now,
and the Message is untouched."*

Pricing and FAQ are absent, which is `seed: false` working: an About page has no pricing
block.

## The roles are all five, in the archive's order

The Inspector's Role select, read option by option:

    No role | Hero | About | Feature | Pricing | FAQ

`Add section` adds a section; giving it the Pricing role puts a `PRICING` tag on it and the
canvas reads:

    Hero | About | FEATURE Proposition | FEATURE Pillar | PRICING

So both unseeded roles are reachable, which is the whole meaning of declaring a role the
document does not start with.

## The status bar

With eight words in the page:

    Web page · Unsaved changes · Reading ≈ 0 min · 20 words · 0 min

The same build, on an Article derived from the same Message:

    Article · Unsaved changes · Reading ≈ 0 min · 8 words · 0 min

Identical in shape, which is the check that mattered: the readout is what `lengthUnit:
'words'` with a reading tempo has always produced, not something this unit introduced. The
doubled "0 min" is the Article's own long-standing shape and is not this unit's to change.

## Arabic

Typing a full Arabic paragraph into the About section of an otherwise-English page, then
reading the paragraph's own resolved direction back out of the browser:

    dir=auto  computed=rtl  align=start
    text=اكتب الصفحة قبل أن يصمّمها أحد

Right-to-left, resolved per paragraph by the shipped `dir="auto"` mechanism, with the
English sections above and below it unchanged and still left-to-right. The chrome stays
English (FR-U216). This is the thing a jsdom test cannot tell you: the real engine resolved
the direction from the text itself.

## Nothing is cut from a page

Read back from the submenu button itself, with the Message open and then with the page
open:

    Message open   →  "Add document from Message▸"    aria-disabled: (none)
    Web page open  →  "Add document from Web page▸"   aria-disabled: "true"

That is `repurposeTargets: []` reaching the menu: a page is a destination, so the row is
**greyed rather than hidden** (ADR 0013). The row still names the open document's own
source role (ADR 0167), which with no `sourceRoleLabel` declared falls back to the Format's
label — correct here, and never read as an instruction because the row cannot be pressed.

## The copy deck

Re-run after ADR 0195 landed on `main` (the deck's missing-list, its three packs and its
per-section notes), because that is what a new asset has to survive. `Hand off` on the
campaign, with the page's hero written and one Arabic section in it:

    Which documents — The whole job, or one document out of it.
    Message      · about 37 bytes
    Web page     · about 679 bytes

    What goes in — For the client | For the designer | For the developer
    01-copy-deck/         The copy — "The message and every asset cut from it…"
    02-for-the-developer/ The copy as keyed strings — Ready
    03-working-notes/     Brief · Research · Comments (yours — off unless you say so)

And the missing-list names the page's own sections by their own titles:

    Web page — "Pillar" has nothing written in it.
    Web page — The brief's "What this copy must do" is empty.

Every one of those reached the web page with nothing wired for it: the page arrives in the
deck by declaring `deliverableSetIds: ['publish.campaign']`, the keyed strings build their
keys from document and section titles, and the missing-list walks the document. That is the
test of whether a Format is an asset of the Campaign or a special case, and it is not a
special case.

## Console

One console error across every pass, `net::ERR_CONNECTION_RESET` on a resource fetch — the
preview server's own, present on the Article pass too and on a page this unit does not
touch. No page errors.
