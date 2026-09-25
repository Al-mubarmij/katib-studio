# The brief on a phone

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). The desk's journey is `docs/studio/reference/patterns/journeys/receiving-and-working-from-a-brief.md` and its page record `docs/studio/reference/patterns/the-brief-page.md`; the decision ADR 0244 point 8 (MB-2, planned after MB-1). Section 5 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence. Draft for the main session._

- **Journey:** A writer on a phone opens the project's brief, reads and changes its properties, attaches or reads a file that came with the job, fills the brief from that file, and writes under the brief's headings.
- **Who walks it:** the writer, at the start of a job and again while writing.
- **Primary product:** Notion mobile, for a page's properties on a phone (pinned properties at the page's head, "a horizontal scroller" when they overflow). No product documents a brief as such on a phone; the three parts are each a phone form already recorded (properties as a list, files as rows, the document as a page).
- **Cross-checks:** Apple's HIG lists (grouped rows, options with a checkmark); the phone's chooser (`../patterns/choosing-a-file-on-a-phone.md`).
- **Sources:** Notion Help, "Customize database layouts", https://www.notion.com/help/layouts · Apple HIG, "Lists and tables", https://developer.apple.com/design/human-interface-guidelines/lists-and-tables · WebKit, `WKFileUploadPanel.mm`. All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md` Q4, `../mobile-instruments-evidence-2026-09-25/choosing-files.md`). Linear mobile's property screen: not found.
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | opens the page | the title, with pinned properties under it | `docs/studio/reference/patterns/the-brief-page.md` | "A Heading with the name of your page and room to pin specific properties" (Notion) |
| 2 | app | swipes along the properties when more are pinned than fit | the rest of the properties | same record | "When you pin more properties than fit on screen, they appear in a horizontal scroller" (Notion) |
| 3 | app | taps a property and changes its value | the property's value | same record | none given on a phone |
| 4 | app | writes in the page below | the page | Pass B's page records | none given |

**Counts:** open 1 · change a value 2 to 3 · 0 emails · typed fields as written.

## Variants

- **The studio, on a phone (proposed):** the Brief row or the Promise strip pushes the page (1 to 2 taps). **Properties:** a grouped list, label over value, full width; a line typed in place; a choice is a pop-up button on its value, its answers a menu with the chosen one checked and the empty answer first (2 taps; HIG: "use a pop-up button" for "mutually exclusive choices that aren't commands"); "Mark confirmed" on a campaign's row. **Files:** "Choose file" opens the phone's menu (Photo Library, Take Photo or Video, Choose File): a photo in 3 taps; each file row's long-press or More: Open, Read beside the writing, Download, Send a copy, Replace with a new version, Remove. **Filling from a file:** "Fill the brief from this file" on the row; the review in place, one editable row per field; "Update" at the top trailing edge while the review is open. **The document:** the profile's block fields as headings, written like any page.
- **The studio today, on the phone shell:** the desk's page in one column: a paragraph of help under every field, the raw file control that accepts text documents only (so no Photos, no camera), a fill that writes straight into the fields, and a file never kept (the desk's audit, `reference/brief-audit-2026-09-25.md`).
- **On a tablet:** the desk's page at regular width.
- **A reviewer:** the same page, read-only, every act greyed with its reason (ADR 0236 §2a).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1, 2 | every property shown, in the profile's order, as a grouped list; no scroller | The studio's brief has four to six properties, not Notion's fifteen; a scroller hides them | ADR 0026; ADR 0244 point 8 |
| 3 | a label over its value; no paragraph under any property | "label-and-value rows, with no paragraph under any of them"; a phone has no width for the label beside | ADR 0244 point 8 |
| files | "Choose file" with no accepted-types list | GOV.UK's words (`attaching-a-file.md`); the phone's menu offers Photos and the camera only without a text-only list | ADR 0244 points 1 and 8 |
| review | "Update" at the top trailing edge while the review is open | HIG Toolbars; never under the keyboard | ADR 0244 point 8 |
