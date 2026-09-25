# Moving around a project on a phone

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Journey:** a writer inside a project opens another document, goes to a section, opens the Brief, Materials or Deliverables, goes back, and returns to the library.
- **Who walks it:** every writer, many times a session.
- **Primary product:** Apple Notes for iPhone, whose three levels (folders, a folder's notes, a note) are the studio's (library, project, document); Material's list-detail, which states the collapse.
- **Cross-checks:** Pages (Back to the document manager; the Navigator); Notion (the tree's toggles on mobile); Obsidian (the sidebar on mobile); Material predictive back.
- **Sources:**
  - Material 3, Lists: https://m3.material.io/components/lists/guidelines ("Selecting a list item should open a page with the details."); List-detail: https://m3.material.io/foundations/layout/canonical-layouts/list-detail ("Back button: Appears in detail view only for single-pane layouts"); Gestures: https://m3.material.io/foundations/interaction/gestures (predictive back)
  - Apple Notes for iPhone: https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/27/ios/27 ("In the folder list, tap Recently Deleted.")
  - Pages for iPhone, "Create a document": https://support.apple.com/guide/pages-iphone/create-a-document-tan85812a11d/15.3/ios/1.0 ("tap [the Back button] in the top-left corner to go to the document manager"); "Quick navigation": https://support.apple.com/guide/pages-iphone/quick-navigation-tan72488052/15.3/ios/1.0 ("Tap the page number at the bottom of the screen.")
  - Notion Help, "Notion workspaces on mobile": https://www.notion.com/help/workspaces-on-mobile ("Tap on the toggle next to any page in the 🏠 tab of your mobile app to reveal pages nested in other pages.")
  - Obsidian Help, "Sidebar": https://help.obsidian.md/sidebar ("On mobile and smaller tablets, the sidebars are collapsed by default"; open by "Swipe left or right")
  - Safari for iPhone, "Browse the web": https://support.apple.com/guide/iphone/browse-the-web-iph1fbef4daa/27/ios/27 (the compact layout's Back button at the bottom)
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | opens a project from the library | its last-open document, full screen; Back names the project | `../the-navigation-stack.md` | M3: "Selecting a list item should open a page with the details." |
| 2 | phone | taps Back, or uses the system back | the project's list: the tree, edge to edge, the open document highlighted | same record | Pages: "tap [the Back button] in the top-left corner" |
| 3 | phone | taps another document's row | that document, pushed | same record | — |
| 4 | phone | taps Back, then a section's row under the document | the document, at that section | same record | Notion: "Tap on the toggle next to any page" |
| 5 | phone | taps Back, then Brief, Materials, Deliverables or Cuts | that view, pushed | same record; `../the-cuts-tray-on-a-phone.md` (Pass C) | — |
| 6 | phone | taps Back twice | the library, scrolled where it was | same record | — |

**Counts:** another document 2 · a section 2 · a view 2 · the library 2 from a document · 0 emails · 0 typed fields.

**Before (the built shell):** another document 2, plus a scroll inside a 406px box for rows below "Packaging" · a section 3 · the library 1 · Deliverables 2 and a scroll, or "Hand off" 1 with the bar showing "Write".

## Variants

- **A tablet, 600-839:** the tree is a sidebar beside the page; another document or a section is 1 tap; Back is not needed (`a-tablet-in-each-posture.md`).
- **From 840:** the desk.
- **A shared project:** the same; a document deleted by someone else leaves its row, as on the desk.
- **With a screen reader:** Back and each row are buttons; the system back is the screen reader's own.
- **In Arabic:** titles show right to left. An Arabic interface would put Back at the right, pointing right, and push screens from the left (HIG Right to left); with English chrome the stack stays left to right.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | a project opens on its document, not on its list | the desk opens on the document; ADR 0110 AC-2.1 asks the same; Material's collapsed list-detail shows the selected detail | this record |
| 2 | the tree's groups disclose in place; only documents, views and materials push | the tree is deeper than two levels; Notion keeps toggles on mobile | `../the-navigation-stack.md`, Differences |
| 6 | two Backs to the library, where the desk's "← Library" is one | a level between them, as in Notes | this record |
