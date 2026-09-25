# First-hand walk in Arabic: the main session, local build, 2026-09-25 (1052 by 837, dark)

A new YouTube video project; the Hook's body written in Arabic, its title renamed "المقدمة", Context's renamed "السياق الطويل للقصة من المنبع إلى المصب عبر سبع قرى".

## Sections

- S1. Heading: `h2.pc-heading` display flex, padding-inline-end 160px, no `dir`; the span inside has `dir="auto"`. The Arabic title stands about 160px in from the right edge, not level with its paragraph; the long title wraps at about half the column.
- S2. The rule mark before each heading stays on the left for an Arabic title.
- S3. The hover pill "+ ×" sits at the heading's right, over where an Arabic title begins.
- S4. Split (⌥⌘K after "الليل،"): the new section gets an empty title, shown on the page as the role in small English capitals "HOOK" with the caret beside it in a tinted box; Inspector "Untitled section", Role "Hook": both parts are Hooks. The first part's heading scrolls out of view. The next heading now shows "CONTEXT" in small capitals before its Arabic title, and the title wraps to three lines.
- S5. Join (⌥⇧⌘K in the untitled part, joining "السياق..." after it): the joined section takes the SECOND section's title and the FIRST section's role (Hook); Context's role is gone without a word. Both remaining Arabic headings now carry a small-caps "HOOK" label on the left, the titles on the right in a narrow column wrapping to three lines. The page scrolled.
- S6. The role label appears in small capitals beside a heading once a title differs from its role (S4, S5); it is always English, and on an Arabic heading it sits at the opposite end from the title.
- S7. Tree: rows read "المقدمة Hook" (Arabic title, then English role), "Untitled secti… H…", "المصب عبر سبع قرى …"; long titles cut with no way to read them whole. On hover, a row's move-up and move-down chevrons are drawn over its title ("Untitled secti ^ H∨").
- S8. Reorder: the tree uses HTML5 drag (`ProjectTree.tsx:302-319`), which the main session's tool cannot drive; nothing on the page drags a section (the rule mark is not a handle).
- S9. Insert menu rows: "Add section at end", "Remove section", "Split section here ⌥⌘K", "Insert a section here", "Join with "السياق الطويل للقصة من…" ⌥⇧⌘K". No row adds a section after this one from the menu.

## The project's language

- A1. New project offers "YouTube video" and "Campaign", no language; the seeds are English whatever the writer writes.
- A2. The Promise strip shows "PROMISE" and then the Hook's first sentence (after the split, the first part's words only).
- A3. The Inspector's Role values are English ("Hook ▾", "Context ▾").

## The other surfaces (walked after the first send)

- P1. Packaging: Arabic in the title and thumbnail fields right-aligns correctly. The page is a column of labelled boxes with a sentence or two under each heading ("About 60 characters usually show — an estimate.", "YouTube Help: video titles have a limit of 100 characters. Counted the way you read them: ...", "The words that go on the image. The picture is made elsewhere.", "3–5 words is the convention.") and radio rows "Chosen / Choose 2 / Choose 3".
- P2. The Properties dock kept showing the Script's SECTION card (title, Role, Words, Runtime, Short, Keywords, Comments, Sources, Takes) while Packaging, the Hand off page and the teleprompter were open. The dock does not follow the open surface (the brief pass saw the same on the Brief page).
- P3. The Promise strip shows the chosen Arabic title, then a divider, then the Hook's first sentence; the label "PROMISE" stays English.
- H1. Hand off: "Delivery language Arabic ▾" was set without being asked (read from the writing). The page reads well; "This document has edits you have not saved. The folder takes it as it is on screen, so those edits are in it."
- T1. Teleprompter: the Arabic reads right to left at 48 pt, the section title in brackets "[المقدمة]", "Section 1 of 4", "25 WORDS · 150 WPM", and a link "Measured Arabic reads slower — set your own pace". It works.
- T2. The tree kept "Packaging" highlighted while the teleprompter of the Script was open.
- L1. Library: the two projects are both "YouTube video"; the card shows the type's name as the project's name, not the chosen Arabic title, so the two cannot be told apart.
- L2. "← Library" left a project with "Unsaved changes" and asked nothing (by ADR 0011 the device keeps a crash copy; the next open offers "Restore").
