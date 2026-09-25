# A campaign's surfaces on a phone: the ads, the web page, the email sequence, the strings sheet

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). Section 7 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence and the reading of the code. Draft for the main session._

- **Journey:** A copywriter on a phone writes and checks a campaign's pieces: an ad's slots against their caps and the platform's card, the landing or web page, the order and spacing of the emails, and the product's strings.
- **Who walks it:** the writer of a campaign; many times per job.
- **Primary product:** Mailchimp's app, whose own words are "cross-device compatibility allows you to start or edit a campaign from your mobile device and save the progress in your Mailchimp account": a marketing tool that writes on the phone.
- **Cross-checks:** Squarespace's app (existing blocks edited on the phone, "It's not possible to add or rearrange blocks on pages in the app"), Framer ("Download Framer for Mac and Windows"), Material 3 Lists (the sequence and the strings as lists).
- **Sources:** Mailchimp, https://mailchimp.com/features/mailchimp-mobile/ · Squarespace Help, "Edit your site with the Squarespace app" · Framer, https://www.framer.com/downloads/ · Material 3, "Lists", https://m3.material.io/components/lists/overview. All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/production-tools-on-phones.md` Q5, `../mobile-instruments-evidence-2026-09-25/tables-and-boards.md`). Kit's Sequences on a phone: not found.
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | starts or opens a campaign on the phone | the campaign | — | "start or edit a campaign from your mobile device" (Mailchimp) |
| 2 | app | edits it | the campaign's content | — | none given |
| 3 | app | leaves; the work is kept for another device | the account | — | "save the progress in your Mailchimp account" (Mailchimp) |

**Counts:** not given by the source beyond the three acts · 0 emails · typed fields as written.

## Variants

- **Squarespace, a page on the phone:** existing blocks edited; blocks not added or rearranged: "For actions that you can't make in the app, use the full version of Squarespace on a computer."
- **The studio, on a phone (proposed):**
  - **An ad:** its slots written on the page, each with its published cap (Pass B's page); the Ad card lens (lens switch, Ad cards: 2 taps), already a phone's width (`adCards.css:31, 52, 55`); a tap on a slot in the card goes to its section (1).
  - **The web page and landing page:** written on the page; Skim as the outline; Preview full screen (`handing-off-on-a-phone.md`).
  - **The email sequence:** a list, one row per email, its subject and derived day; at compact width the gap stacked over the reason; tapping an email opens it (1).
  - **The strings sheet:** the Skim list, kind, key, string, rows wrapping to two or three lines; a tap goes to the string (1).
  - **Rearranging:** Pass B's reordering by touch, since the order is the page's.
- **The studio today, on the phone shell:** the same surfaces in one column; the ad cards and Skim already fit; the sequence keeps an 11rem column beside the reason (`sequence.css:86-93`), leaving about 150px for the reason at 375px.
- **On a tablet:** the desk's surfaces.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | every surface writes and rearranges on the phone | the studio's surfaces are pages of text and lists, not canvases; Squarespace's limit is its block builder's | the owner's bar (the whole studio on a phone) |
| sequence | the gap stacked over the reason at compact width | the 11rem column leaves the reason too narrow | ADR 0205 |
| strings | no spreadsheet built for the phone | "Building a spreadsheet surface would hand-roll a shipped pattern (ADR 0046)" (`formats.ts:1664-1669`) | ADR 0046; ADR 0207 |
