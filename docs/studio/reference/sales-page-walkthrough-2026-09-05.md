# The long sales page — browser walkthrough, 2026-09-05

The look-pass behind ADR 0216, driven in **real Chromium** against the built bundle
(`vite preview`, not the dev server), because jsdom cannot answer any of the four things
this pass was run to answer: what a derived page actually contains, whether an Arabic
paragraph resolves right-to-left inside an English page, whether the Awareness lane draws,
and whether the page reaches the copy deck.

The route, once: front door → New project → **Campaign** → File ▸ Add document ▸ Add
document from Message ▸ **Sales page** → the Inspector on a block → mark a rung → type
Arabic into a block's body → View ▸ Show shelf (Ctrl+J) ▸ **Rhythm** → **Hand off**.

## What was seen

**The derive submenu offers it.** File ▸ Add document ▸ Add document from Message lists
Newsletter, Article, Thread, **Sales page** — the Message's own `repurposeTargets`, in
declaration order. Nothing else in the File menu changed.

**The page arrives with the Message's material in it.** The new document is titled "Sales
page" and its Navigator shows seven sections: Headline, Lead, Proposition *(Section)*,
Pillar *(Section)*, Proof, Offer, Call to action. The Message's own two sections came
across as Section blocks, keeping their titles, with the studio's own notice under the
masthead: "Started from 'Message'. The words are copied — this document is yours now, and
the Message is untouched."

**THE DEFECT THIS PASS FOUND, and it is the reason the pass exists.** On the first run
there was no `section` role, and the Message's Proposition and Pillar arrived as **Call to
action** blocks. Every one of the 2,705 tests passed while that was true.
`deriveDocumentFromSource` means by "the body" the first SEEDED slot with no maximum, and
the ask — repeatable on purpose, because the trade repeats it down the page — was the only
one. Fixed by giving the page the running argument it actually has (AWAI's "body", ADR 0216
§3) and by seeding Proof, so a Message's Proof sections land on the page's Proof by role.
Re-run: correct, as above.

**The Inspector's Awareness row.** Under Role, on every block: a `<select>` labelled
Awareness whose options are, in order, **Not marked · Nothing at all · That something is
wrong · That fixes like this exist · Yours, but not convinced · Everything, and they want
it** — the empty answer first. Choosing "That something is wrong" showed on the row
immediately and marked only that block. Opening the same Inspector on a **YouTube video**
project's beat shows no such row at all.

**Arabic.** `اكتب الوعد هنا في سطر واحد، ثم اذكر ما يمنع القارئ.` typed into a block's body
inside an otherwise-English page resolves **`direction: rtl`** on that paragraph and on no
other — measured from computed style, not from a screenshot. The chrome stays English
(FR-U216).

**The Awareness lane.** View ▸ Show shelf ▸ Rhythm shows the Format's four lanes in
declaration order: Keywords, Promises, Takes, **Awareness**. The Awareness lane holds only
the marked block, showing its title, its opening line and the rung's plain name. The three
other lanes say their own empty states. With nothing marked, the Awareness lane reads "No
blocks marked yet. Say who a block is written for in the Inspector." — and nothing anywhere
says a rung is missing, which is the whole point of §4 of the ADR.

**The hand-off.** Hand off ▸ the deck lists **2 documents · 4 files** — Message (about 37
bytes) and **Sales page** (about 517 bytes) — into `01-copy-deck/campaign-copy.md`,
`02-for-the-developer/campaign-copy-strings.csv` and `.json`, and `03-working-notes/`. The
"Before you hand off" list showed only the empty-fixture complaints about the Message,
which is what an untouched Message earns.

## Noticed and deliberately left

- **The status bar's second clock.** The bar reads "Reading ≈ 0 min · 11 words · 0 min" —
  the trailing figure is the speaking clock, shown for a Format nobody speaks. It is not
  this unit's: `NOW.md` §3 already carries it as an unowned defect the Article has had all
  along, and a thread was started on it on 2026-09-05.
- **One console error over the whole run**, `net::ERR_CONNECTION_RESET`, present on the
  plain Campaign page before a sales page existed — this container's egress policy, not the
  app. No error from any code this unit touched.
- **The block title takes typing before the body does.** Clicking a block and typing puts
  the words in its title; the body needs its own click. Long-standing canvas behaviour,
  identical on every Format, and outside this unit.
