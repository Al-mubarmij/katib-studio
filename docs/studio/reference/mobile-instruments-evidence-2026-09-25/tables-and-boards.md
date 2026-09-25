# Tables and boards on phone and tablet — evidence for Pass C

**Model:** claude-sonnet-5 (Sonnet 5)
**Date:** 2026-09-25

## The questions

1. Guidance: NN/g's mobile-table articles; Apple HIG "Lists and tables" and "Collections"; Material 3 (lists, any data-table guidance; Material 2 data tables' mobile guidance); GOV.UK Design System "Table" narrow-screen advice; IBM Carbon data table on mobile; Baymard if relevant.
2. Products, phone and tablet, steps/words/taps for reading a wide table and editing one cell/record: Google Sheets mobile, Apple Numbers (iPhone/iPad, and whether Numbers has/had a phone "form" — check the Numbers User Guide), Microsoft Excel mobile "Card view", Airtable mobile (grid vs record list, expanded record), Notion mobile database views, Coda mobile if quick.
3. Boards on a phone: Trello mobile, Notion board view mobile, Linear mobile, Asana mobile board.
4. Running order/rundown on tablet or phone: any broadcast rundown product with documented mobile/iPad view (Rundown Creator, Cuez, Shoflo, ENPS, iNews, Rundown Studio...).

Corpus checked first (per rules): `docs/studio/research/broadcast-rundowns-status-and-delivery-marks.md`, `docs/studio/research/email-sequence-surfaces.md`, `docs/studio/research/ad-variant-matrix-platforms.md`. None of the three covers phone/tablet UI mechanics for tables, boards or rundowns — they cover rundown column vocabulary, email-sequence surfaces, and ad-matrix platform field contracts, all desktop/vocabulary-scoped. No overlap to reuse; proceeding to new research.

---

## Q1 — Platform and design-system guidance

### Nielsen Norman Group — "Mobile Tables: Comparisons and Other Data Tables"

Source: [nngroup.com/articles/mobile-tables](https://www.nngroup.com/articles/mobile-tables/), by Amy Schade, published 2017-09-17 (the article's own byline date; there is no 2022 revision banner visible in this fetch — a second search result attributed a 2022-06-29 date to the same URL, noted as a discrepancy, not resolved). Read 2026-09-25.

Foundational principle, quoted: **"You must first create a usable table for a large screen before translating it to a small one."** — i.e. NN/g frames mobile-table design as a translation problem from an already-good desktop table, not a from-scratch mobile design.

Five named patterns, with when-to-use:

1. **Sticky column headers** — for "any table that fills more than a single vertical screen," so headers stay visible as the user scrolls down.
2. **Fixed first column with horizontal scroll** — when the user must scroll sideways to see all columns, "the leftmost column…should be locked in place, so users can see the necessary labels at all times." This is the direct precedent for "horizontal scroll with a fixed first column" named in the brief.
3. **User-controlled column selection** — when different users care about different columns, letting people choose which columns show (NN/g's example: "users could select the product specifications of most interest to them via a menu"). This is the "hiding columns" option named in the brief, but framed as user-chosen, not designer-hidden.
4. **Accordions for grouped data** — when a table's rows/attributes group into logical categories; lets a user "see an overview of the type of data that's available" while opening only the section they need. Close to "a card per row" but grouped by category rather than by record.
5. **Detail drilling after pre-filtering** — "if users need to see data, but don't need to compare it," let the user narrow down first (filter/search) then view results one at a time, rather than trying to show a comparison grid at all. This is the "list that drills into a detail" option named in the brief, but NN/g's framing ties it to a specific job (seeing, not comparing) — if the job IS comparison, this pattern is explicitly the wrong fit.

NN/g's throughline: the right pattern depends on the job (compare many rows at once vs. look up one record vs. scan by category), not on a single "best" mobile-table pattern — no single pattern is recommended as universal.

### GOV.UK Design System — "Table"

Source: [design-system.service.gov.uk/components/table](https://design-system.service.gov.uk/components/table/), read 2026-09-25.

GOV.UK's own narrow-screen advice is thin and defers rather than prescribes a layout pattern:

- A CSS modifier class, `govuk-table--small-text-until-tablet`, "reduces the size of the text on small screens so large amounts of data has more empty space around it" — but the guidance explicitly warns against overuse: **"You should not use this class on tables unless your table has a lot of data, because a smaller amount of data is easier to read if the text is larger."**
- Its main recommendation for a lot of data is not a mobile layout pattern at all but a content strategy: **"If you have a lot of data, try to organise it into multiple tables or multiple pages."** — i.e. GOV.UK's answer to "wide table on mobile" is largely "don't have one; split the content instead."
- Explicit scope limit: **"Never use the table component to layout content on a page. Instead, use the grid system."**

No horizontal-scroll, fixed-column, card-per-row, or drill-to-detail pattern is named on this page — GOV.UK's Table component guidance does not cover those mobile patterns at all (checked directly, not inferred from absence in a search summary).

### Apple HIG — "Lists and tables"

Source: [developer.apple.com/design/human-interface-guidelines/lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), fetched through the `r.jina.ai` reader proxy per the rules (direct fetch returns only the title — confirmed), read 2026-09-25.

- General framing: **"the row-based format is especially well suited to making text easy to scan and read."** For varied-size items or many images, Apple points to Collections instead (see below) — i.e. HIG's own list/table-vs-collection split is text vs. visual content, not desktop vs. mobile.
- **Editing**: **"People appreciate being able to reorder a list, even if they can't add or remove items."** On iOS/iPadOS specifically, **the user must enter an edit mode before selecting table items** — selecting a row for editing is not the same gesture as tapping a row for navigation.
- **Selection feedback** differs by table purpose: a table used for hierarchical navigation should **"persistently highlight the selected row,"** while a table listing options (like a settings picker) **"highlight[s] a row only briefly"** before showing a checkmark or other confirmation.
- **Content/column width guidance, directly relevant to a wide table on a phone**: keep text succinct **"to minimize truncation and wrapping, making text easier to read and scan,"** and when a table narrows, HIG suggests **"an ellipsis in the middle of text"** so both the start and end of the string stay legible (rather than end-truncation). For multicolumn tables, use **"descriptive column headings"** phrased as **"nouns or short noun phrases with title-style capitalization."**
- **Per-platform style, confirming iOS/iPadOS do NOT get a distinct "mobile" table style beyond phone vs. tablet being the same style**: iOS, iPadOS and visionOS use a grouped style with headers/footers; macOS uses a bordered style with **"alternating row backgrounds to help make large tables easier to use"** plus column sorting/resizing (a desktop-only affordance); watchOS gets its own elliptical style and is told to **"limit row counts when feasible"** and keep detail views short for **"vertical page-based navigation."**
- **No horizontal-scrolling multicolumn table pattern is described for iOS/iPadOS at all** — the guidance's only multicolumn-table sorting/resizing affordance is scoped explicitly to macOS. This is a meaningful absence: Apple's own HIG does not offer "wide table, scroll sideways" as an iOS/iPadOS pattern; its answer to width pressure is narrower content, middle-ellipsis, and (implicitly) picking a different component (a list, or Collections) rather than keeping a literal wide grid.

### Apple HIG — "Collections"

Source: [developer.apple.com/design/human-interface-guidelines/collections](https://developer.apple.com/design/human-interface-guidelines/collections), fetched through the `r.jina.ai` proxy, read 2026-09-25.

- Definition: a collection "manages an ordered set of content and presents it in a customizable and highly visual layout" — Apple's own row-vs-grid split: **"Use the standard row or grid layout whenever possible"**; text content should generally prefer a table instead — **"Consider using a table instead of a collection for text."**
- **Interaction**: tap to select, **touch and hold to edit**, swipe to scroll, by default; custom gestures are supported when needed.
- **Editing feedback**: **"Consider using animations to provide feedback when people insert, delete, or reorder items."**
- **Usability**: **"Make it easy to choose an item"** — adequate spacing around images so selection/hover affordances stay visible and don't overlap.
- **Caution on dynamic layout changes**: **"Use caution when making dynamic layout changes"** — changes should be predictable and generally driven by explicit user action, not happen mid-interaction.
- No iPhone-vs-iPad split is stated on this page beyond the general "iOS/iPadOS" grouping already used elsewhere in HIG.

### Material 3 — Lists (m3.material.io)

Source: fetched via `r.jina.ai` proxy of [m3.material.io/components/lists/overview](https://m3.material.io/components/lists/overview), read 2026-09-25.

- Purpose, quoted: **"Use lists to help people find a specific item and act on it."** Guidance: **"Order list items in logical ways, like alphabetical or numerical,"** **"Keep items short and easy to scan,"** **"Show icons, text, and actions in a consistent format."**
- Two styles: standard and segmented (**"Choose between standard and segmented styles"**).
- Sizing is content-driven, not breakpoint-driven: **"The tallest element within a list item determines the list item's height — either 56dp, 72dp, or 88dp."** Alignment: **"In most cases, elements in a list item are middle-aligned"**; **"If a list is 88dp or larger, or contains three or more lines of text, elements are top-aligned."**
- A December-2025 "M3 Expressive" update adds **"improved selection states"** and is now **"Recommended for new designs"** — noted per the rules' instruction to flag what changed since 2025.
- **No guidance dedicated to mobile or small screens was found on this page** — the sizing rules are stated as platform-agnostic (dp units apply the same on phone, tablet, desktop). Material 3 treats "list" as the mobile-appropriate answer to a dense table implicitly, by not offering a separate multicolumn "data table" component in M3 at all (see next entry — data tables remain an M2-only, web/desktop-oriented component).

### Material 2 — Data tables (m2.material.io), for comparison since M3 has no data-table component

Source: fetched via `r.jina.ai` proxy of [m2.material.io/components/data-tables](https://m2.material.io/components/data-tables), read 2026-09-25. Marked **secondary/superseded**: this is Material Design 2 (the prior generation), kept live by Google for reference; Material 3 (current) does not have a data-table component page at all — its own components index has no "data tables" entry, and list/collection components are what M3 offers instead. This is itself a finding: Google's current design system does not prescribe a data-table pattern.

- Platform availability stated on the M2 page: **Android, Web, Flutter — "iOS not available."** Google does not publish an iOS data-table spec.
- Documented interactions are explicitly **desktop-oriented**: row hover shows a background color, column-header hover shows a tooltip with the full column name if truncated, and a sort arrow icon appears on hover — all hover-dependent, i.e. not touch-native.
- One touch/accessibility-relevant note: **"For people who use screen magnification, the selected checkbox may appear outside of the magnified screen area. The addition of a background color fill provides an additional way to indicate that a row has been selected."**
- Touch target minimum: 48×48dp (Material's standard minimum, not table-specific).
- No responsive breakpoint or mobile-layout-adjustment guidance was found on the page — corroborates the search-summary finding.

### IBM Carbon — Data table, mobile/responsive

Source: fetched via `r.jina.ai` proxy of [carbondesignsystem.com/components/data-table/usage](https://carbondesignsystem.com/components/data-table/usage/), read 2026-09-25.

- The page's ONLY mobile-specific line: **"For mobile and touch devices the data table will detect if the user agent supports hover-over and persist the overflow menus even if the `overflowMenuOnHover` prop is enabled."** — this is about keeping a row's overflow (kebab) menu visible on touch since there's no hover state, not about layout.
- **No guidance on horizontal scroll, a frozen/sticky first column, or small-viewport layout strategy was found on the usage page itself**, despite a GitHub issue thread (search results, not fetched as primary) discussing exactly this gap — Carbon's own community has flagged (GitHub issue #4748, "Table horizontal scroll") that the table lacks native responsive behavior and that this makes some products "unusable at small viewports," with horizontal scroll plus a frozen left column proposed as the fix. This is community discussion, not shipped first-party guidance, so held separately and marked **secondary**.

### Baymard Institute

Source: [baymard.com/blog/user-friendly-comparison-tools](https://baymard.com/blog/user-friendly-comparison-tools), "4 Ways to Optimize the Comparison Feature for Scanning," by Edward Scott, Research Lead, published 2022-10-19, read 2026-09-25 (both by direct fetch and corroborated by the search summary).

Four recommendations, all framed for desktop comparison tables (the article's own examples — Staples, B&H Photo, Best Buy, Home Depot, HP, Crutchfield, Newegg, Ikea, Schneider Electric — are desktop screenshots; **no mobile-specific guidance is given in this article**, checked directly, not inferred):

1. **Remove identical attributes** — let users hide specs every compared item shares, so only differences show.
2. **Group attributes by category** with subheadings — faster to scan by finding the right heading than scrolling the full list, and less intimidating than one long flat list.
3. **Persist column headings during scroll** — keep product name/thumbnail/price visible; Baymard's own stated failure mode: **"When product names and prices disappear during scrolling, users must scroll back to the top to see which product a spec applies to."** This is the same "fixed header row/column" idea NN/g names, here applied to a comparison table's top row rather than its left column.
4. **Use horizontal row styling** (alternating shading or separator lines) to keep a row's cells legibly grouped.

A second Baymard article, "Ecommerce Mobile App UX Trends 2026" (per the search summary, not separately fetched), states sites generally cap a comparison table at **3-to-5 items** and that a **persistent overlay panel at the bottom of the viewport, showing selected items and a count, "worked very well during testing"** when a user is building a multi-item comparison on a small screen — held at search-summary confidence since not directly fetched; flagged for a follow-up direct read if this detail becomes load-bearing.



---

## Q2 — Products: reading a wide table / editing a cell or record, on phone and tablet

### Google Sheets mobile (Android + iPhone/iPad)

Sources: [support.google.com/docs/answer/46973](https://support.google.com/docs/answer/46973) "Edit & format a spreadsheet" (Android and iOS variants via the `co=GENIE.Platform%3D…` param), and [support.google.com/docs/answer/9060449](https://support.google.com/docs/answer/9060449) "Freeze, group, hide, or merge rows & columns" (Android and iPhone/iPad variants). Read 2026-09-25.

**Editing one cell** (Android page, wording identical in intent on iOS per the platform-filtered page):
1. Open the Sheets app, open the spreadsheet (2 screens).
2. **Double-tap the cell** to edit it (1 tap-gesture — a double-tap, counted as one action).
3. Type the new content.
4. Tap **Done**.
- Total: double-tap + type + tap Done ≈ **3 actions**, one hand plausible (not stated by source). Formatting (bold/italic/etc.) is reached by touch-and-hold to bring up a context menu, a separate path from plain content edit.
- The fetch did not surface explicit wording about a dedicated "edit bar directly above the keyboard" (the brief's expected affordance) — this specific UI element (a formula/edit bar docked above the on-screen keyboard, distinct from the desktop formula bar) is **not confirmed in the page text itself**; recorded as **not found** at the text level, though it is consistent with the double-tap-to-edit-in-place flow described. Flagged as a gap to close with a screenshot-based source if this becomes load-bearing.

**Freezing rows/columns**, notably **different UI wording between Android and iPhone/iPad for the same feature** (a real, confirmed platform difference, not assumed):
- **Android**: "Touch and hold a row or column. In the menu that appears, tap **Freeze** or **Unfreeze**." (touch-and-hold → menu → tap = 2 actions)
- **iPhone/iPad**: "Tap a row number or column letter. In the menu that appears, tap the **Right arrow**, [then] **Freeze** or **Unfreeze**." (tap → tap right-arrow → tap Freeze = 3 actions — one extra step vs. Android, a real asymmetry between the two mobile platforms for the identical feature)
- Purpose, quoted: freezing lets a user **"pin data in the same place and see it when you scroll."**
- No separate iPad-only behavior is named beyond the shared "iPhone and iPad" page — i.e. Google documents iPhone and iPad as one combined mobile path, unlike Android which gets its own separate wording.

### Apple Numbers — iPhone and iPad

Sources: [support.apple.com/guide/numbers-ipad/add-text-to-tables-tanbc336eea7/ipados](https://support.apple.com/guide/numbers-ipad/add-text-to-tables-tanbc336eea7/ipados) (edit cell content, iPad) and [support.apple.com/guide/numbers-iphone/enter-data-using-forms-tan66fd732f9/ios](https://support.apple.com/guide/numbers-iphone/enter-data-using-forms-tan66fd732f9/ios) (forms, iPhone — a matching iPad page exists at the same slug under `/numbers-ipad/…/ipados`). Read 2026-09-25.

**Editing a cell directly in the table grid (iPad)**:
1. Open the spreadsheet, tap the cell (1 tap).
2. If the keyboard doesn't auto-show, tap **the Show Keyboard button** (conditional extra tap).
3. Pick a keyboard type via buttons at the keyboard's top: **Numeric**, **Text**, **Date/Time/Duration**, or **Formula** — i.e. Numbers surfaces a **type-specific keyboard row above the on-screen keyboard**, the closest confirmed match to the brief's "edit bar above the keyboard" idea (here it's a type-switcher, not a formula-preview bar).
4. Type the content; tap Return or use arrow keys to move to the next cell.
5. To insert a tab/line break inside a cell: **tap the cell twice**, then tap the forward arrow, then **Insert** — a deeper, 3-tap sub-path only for special characters.
- Deleting a cell's content: **tap the cell twice, then tap Delete** (or reach Delete via the forward-arrow menu if not directly visible) — 2 taps for the base case.
- Total for a plain edit: tap cell + type + Return ≈ **2-3 actions**.

**Numbers HAS a dedicated "form" for entering records — confirmed, not deprecated**, on both iPhone and iPad (matching guide pages exist for each, same article ID, different platform slug: `/numbers-iphone/…/ios` and `/numbers-ipad/…/ipados`):
- Definition, quoted: **"each row of your table is shown as a record, and each column corresponds with a field"** — changes in the form sync bidirectionally with the table.
- **Creating a form for an EXISTING table**: tap **Add Sheet** → **New Form** → choose the table (3 taps/screens) → the first record displays (if the table has no header row, a **Form Setup** screen appears first) → tap fields to enter/edit data → exit by switching to another sheet/form tab. Constraint, quoted: **"You can create a form for an existing table if the table doesn't include any merged cells."**
- **Creating a BLANK form** (no existing table): Add Sheet → New Form → **Blank Form** → Numbers auto-generates a linked sheet named "Form Data" → customize fields in **Form Setup**.
- **Form Setup** lets the writer: **Add Field** (new column), tap a label to rename it, delete a field (removes the matching table column too), touch-and-hold to reorder fields by drag, and change a field's format/type (Number, Percentage, Duration, etc.).
- **Record navigation, once a form exists**: tap a field to edit it; an **add-record** button creates a new row; **previous/next buttons** step between records one at a time; a **delete** button removes the current record; **"Go To Source Table"** jumps back to the plain grid view.
- This is a materially different pattern from a scrolling wide table: the form shows **one record at a time**, field-labeled (not column-labeled), and is the closest first-party precedent found anywhere in this pass for "a list that drills into a detail" (NN/g's pattern 5) applied to spreadsheet-shaped data specifically, from a company that also ships the plain grid as an alternative on the same file.


### Microsoft Excel mobile — "Cards View"

Source: [Microsoft 365 Blog via Microsoft Community Hub — "Cards View in Excel now generally available on mobile"](https://techcommunity.microsoft.com/blog/microsoft_365blog/cards-view-in-excel-now-generally-available-on-mobile/1266783), dated 2023-02-14 (a second community-hub post with the same headline is dated 2020-03-31 — Cards View shipped in 2020 and this 2023 post is a re-announcement/rollout-completion notice, not the original launch; both dates given since the discrepancy is real), fetched via `r.jina.ai` proxy, read 2026-09-25. A separate Microsoft Answers community thread ("Cards view is missing from Excel Android mobile") states Card view is **phone-specific, not available on tablets** — held at community-thread confidence since not independently confirmed on a first-party Microsoft page in this pass.

- **What it is, quoted**: each card contains **"the data from each row of the spreadsheet"**; the problem it solves, quoted: **"columns often span beyond the limits of a screen and as you scroll to view the data…it can be difficult to keep track of which row you are viewing."** This is Microsoft's own named reason for the feature — the exact problem NN/g's mobile-tables guidance and Baymard's comparison-table guidance both independently describe.
- **Switching to it**: **"tap on the Card View icon in the bottom left corner of the screen"** — 1 tap from the normal grid view.
- **Reading**: **"scroll through the cards to view different rows of data"** — one row per card, vertical scroll between records (matching Numbers' form and NN/g's "card per row" pattern).
- **Editing**: the source confirms editing is possible in Card view (**"make edits to the data…just as you normally would, but this time all on one screen"**) but does not give exact tap-by-tap mechanics for editing one field within a card — recorded as a partial gap.
- Device scope: **phone-only per the community thread** (not itself a first-party statement); the blog post itself does not explicitly confirm or deny tablet availability, saying only "your phone's screen" and "for Android or iOS" without naming iPad/tablet explicitly.

### Airtable mobile — grid, record list, and expanded record

Source: [support.airtable.com/articles/2483653332 — "Mobile interfaces in Airtable"](https://support.airtable.com/articles/2483653332-mobile-interfaces-in-airtable), updated per the page "3 weeks ago" (relative to the search-index date, not independently resolved to a calendar date), read 2026-09-25.

- **Layouts supported on mobile (iOS and Android)**, per the article's own feature table: **Grid**, **List**, **Record overview**, plus (per the search summary) gallery, kanban, and calendar layouts.
- **A real, confirmed iPad-specific limitation, quoted**: **"full screen record detail pages will not load on iPads"** — the documented workaround is to **"configure the record details page to open as a sidesheet experience instead of fullscreen"** rather than a full screen. This is a genuine iPad-vs-iPhone divergence inside one product, caused by a technical limitation, not a design choice — worth flagging since it is the kind of platform gap the brief asks to separate out explicitly.
- **Editing granularity differs by platform, a real confirmed asymmetry**: record-level "Update fields" button is supported on both iOS and Android; but **inline cell editing inside the List (table) layout is NOT supported on iOS, while it IS supported on Android** — the opposite direction of most Google-vs-Apple asymmetries found elsewhere in this pass, so stated plainly rather than assumed to generalize.
- Scope note, quoted: **"The mobile app is only designed for end-users/contributors with access to the interface"** — i.e. Airtable's own mobile app is for USING a built interface, not for building/configuring one; a creator cannot edit an interface's configuration from the app.
- **Grid view itself is confirmed supported on mobile** (both iOS and Android) alongside the record-list alternative — Airtable does not force mobile users into record-list only; both the wide-grid and the one-record views coexist on the phone, matching the "two coexisting surfaces" pattern already found in Kit's email-sequence tooling (see `email-sequence-surfaces.md`) and in Numbers (grid + form).
- **Expanding a record, desktop steps** (source: [support.airtable.com/docs/airtable-grid-view](https://support.airtable.com/docs/airtable-grid-view), read 2026-09-25 — this page's steps are written for desktop/keyboard, e.g. "click any cell in the row (record) that you want to expand and press **Space**," or expand one field alone via its own expand button or **Shift+Space**): quoted purpose, **"expanding a record will always allow users to see all of the information in a record/cell."** The SAME page states plainly that grid view has **"some basic functionality on iOS and Android mobile apps"** but gives no separate tap-based steps for expanding a record on a phone — the desktop keyboard shortcuts obviously don't carry over, and no touch equivalent (e.g. "tap the row" or "tap an expand icon") is documented on this page. Recorded as a partial gap: the mobile INTERFACES page (above) confirms "Record overview" is supported on both mobile platforms, but the exact tap sequence to reach it is not confirmed by any page read this pass.

### Notion mobile database views

Source: [notion.com/help/intro-to-databases](https://www.notion.com/help/intro-to-databases), read 2026-09-25.

- Confirmed layout types, quoted: **"Databases can be viewed in a table, list, board, gallery, calendar, or timeline layout."**
- **Opening a row differs by view type**, quoted directly: **"In tables, hover over your first column and click the OPEN button that appears. In lists, just click on the title of the item. In boards, calendars, and galleries, click anywhere on the card."** Note this wording ("hover") is written for desktop/mouse use — the page does **not** restate the equivalent tap gesture for touch, and does not separately describe mobile behavior for opening a row from a table view.
- **A row, once opened, is itself a full Notion page**: **"Pages will always open in a peek preview. Click the icon at the top left to view in full page mode"** — i.e. Notion's row-to-detail model is "a row IS a page," a stronger form of "list drills into detail" than a lightweight record form (Numbers) or expanded-record sheet (Airtable): the detail view is the product's own general-purpose page editor, not a fixed-field form.
- **No guidance on mobile-specific table behavior (horizontal scroll, column hiding, or a forced switch to a different view on phone) was found on this page** — checked directly, not inferred from absence in search. This is a genuine gap in first-party documentation for this specific question and is carried into "Not found" below; a follow-up targeted search for a dedicated Notion mobile-app database help page did not complete this pass (rate-limited, see Not Found).

### Coda mobile — not found in detail; one large finding along the way

Searched: `help.coda.io` mobile table view (multiple search-engine attempts, direct guesses at `coda.io/mobile`). **Not found**: no first-party page describing how a Coda table displays or is edited on a phone screen.

**Found along the way, load-bearing**: `coda.io/mobile` now **307-redirects to `docs.superhuman.com/mobile`**, and an earlier fetch of `coda.io/signin` returned the page title **"Superhuman Docs | Welcome back – Coda."** Coda has been folded into "Superhuman Docs" (Coda was acquired by/rebranded under Superhuman) as of this pass — its product identity and help surface have moved. `docs.superhuman.com/mobile` itself 404'd on direct fetch, so the new product's own mobile-table documentation was not reached this pass. This rebrand is worth flagging on its own, separate from the phone-UI question: **Coda is not a stable comparison point right now** — its current mobile documentation may not exist yet in the new product, or may be under a URL not yet discovered.

---

## Q3 — Boards on a phone

### Trello mobile

**Held at search-aggregated confidence** — every direct fetch attempt at a first-party `support.atlassian.com/trello` or legacy `help.trello.com` article on this exact topic 404'd or redirected to a generic support-hub landing page with no deep links (checked directly: `support.atlassian.com/trello/`, several guessed article slugs). The finding below comes from a Google-search aggregation (via the `r.jina.ai` proxy of a Google results page, itself likely a Google AI Overview synthesis, not a screenshot of an Atlassian page), read 2026-09-25, and is marked **secondary** per the rules:

- **No swipe-to-move gesture between lists is described.** Two methods are named instead: (1) **drag and drop** — "touch and hold a card, then drag it up or down within the same list or drop it into an adjacent list"; (2) a **menu path** — open the card, tap the three-dot (**⋯**) menu icon, tap **"Move Card,"** choose the target list and position. The menu path is the one that works across non-adjacent lists (drag-and-drop being limited to reaching an adjacent list on a small screen); both are said to work on iOS and Android alike, with no separate iPad-specific step named.
- Note per the rules: swiping BETWEEN LISTS (i.e., paging the whole board view sideways, one list-column at a time, as the brief's question specifically asks about) is a distinct idea from swiping/dragging A CARD — this aggregated finding did not confirm or deny a horizontal swipe-to-page-between-lists gesture for board NAVIGATION (as opposed to card movement); recorded as **not found** at first-party confidence, carried to Not Found below.

### Notion — board view on mobile

Source: [notion.com/help/guides/board-view-databases](https://www.notion.com/help/guides/board-view-databases) and [notion.com/help/workspaces-on-mobile](https://www.notion.com/help/workspaces-on-mobile), read 2026-09-25.

- Board mechanics (platform-general, not mobile-specific): **"Items can be organized into columns to visualize stages of a process or assignments,"** each item is **"a card in a column, with an option to show a preview of the entry's content,"** and **"Cards can be grouped by various properties and can be manually rearranged."**
- The mobile help page confirms boards are reachable on mobile only indirectly: **"For database pages, you can toggle to see the different views of that database"** — i.e. a board is one of the toggleable views, available on mobile, but **no mobile-specific mechanics (drag-and-drop between columns, or an alternative tap-based move-to-column action) are documented on either page** — checked directly, not inferred from absence in a search. Recorded as a genuine first-party documentation gap, not evidence the feature is missing.
- Separately confirmed, and worth keeping because it is a real, load-bearing table finding even though it answers Q1/Q2 more than Q3: **"There are no columns on mobile. Any column structure that you created on desktop will be collapsed to a single column."** This is Notion's own explicit statement that its general PAGE layout (multi-column page sections, not database table columns) collapses to one column on mobile — a real first-party confirmation of the "give up the wide layout, go single-column" strategy GOV.UK's Table guidance also recommends, now confirmed as Notion's actual shipped behavior for page layout (separate from, and not to be confused with, DATABASE table columns, which are a different structure the mobile help page does not describe the fate of).

### Linear — mobile has no board view at all

Sources: aggregated Google-search finding (via `r.jina.ai` proxy, read 2026-09-25, marked **secondary** — no first-party Linear help page was reached directly confirming this in so many words) plus a directly-fetched Linear changelog ([linear.app/changelog](https://linear.app/changelog), read 2026-09-25) that independently corroborates the same shape without using the word "board":

- Aggregated finding, quoted from the search result's own synthesis: **"The Linear Mobile app currently does not support a dedicated board or kanban view, functioning primarily as a streamlined list-based companion for triage, notifications, and quick issue creation."** Users cannot switch between list and board layouts on mobile or tablet; a board/kanban view is described as **"one of the most frequently requested features by users on mobile."**
- The changelog (directly fetched, first-party) never once mentions "board view" in any 2026 entry checked, while repeatedly shipping features scoped explicitly to **"mobile lists"** (e.g. a 2026-07-20 fix: "Fixed issue SLA sort to order by the displayed SLA bucket...so mobile lists no longer show repeated SLA sections") and to reading/commenting on issues (inline description comments on iOS, tap-to-scroll to thread, 2026-07-20) — i.e. Linear's own shipped-feature log is consistent with, though does not in so many words assert, "list only, no board" on mobile.
- **This is a genuinely different answer from every other product in this pass**: Linear's mobile app does not attempt to translate a wide/multi-column surface (its board) to a phone at all — it ships a structurally different, list-only mobile surface instead of adapting the desktop one. Relevant precedent for the studio: sometimes the real-product answer to "how do you show a board on a phone" is "you don't — you ship a list and keep the board desktop-only."

### Asana — mobile board view

Searched extensively (direct fetch of `asana.com/guide/help/mobile` and `asana.com/guide/help/views/board` both 301-redirect to the generic Salesforce-hosted help portal root `help.asana.com/s/?language=en_US`, which is a JS single-page app that returns no readable article content even proxied; multiple search-engine queries for a specific `help.asana.com/s/article/...` URL returned no on-topic result). **Not found**: no first-party page or reliable aggregation confirming Asana's exact mobile board mechanics (how a column is shown, how a task is moved between columns/sections on iPhone/iPad/Android) was reached this pass. Asana's own download page confirms the mobile app exists for **"iPhone, iPad, or Android devices"** and that Asana markets board layouts as available "across desktop and mobile," but the mechanics themselves are not confirmed. Recorded in Not Found below rather than guessed.

---

## Q4 — A running order or rundown on tablet or phone

**Headline finding: this is the weakest-evidenced question in this pass.** Despite direct fetches of Cuez, Shoflo/LASSO, Avid iNews, and AP ENPS's own marketing/product pages, and repeated search-engine queries (Bing, Google, both proxied), **no broadcast rundown or show-running product in this pass was found with a documented, first-party description of what its UI shows on a small screen** — no confirmed list of "which columns survive," no confirmed "now" row treatment, no confirmed mobile/iPad screenshot-backed walkthrough. This is reported as a real, checked absence, not a shortcut.

### What was checked, and what little it yielded

- **Cuez** ([cuez.app](https://cuez.app), read 2026-09-25): markets itself as **"the first all-in-one cloud-based platform for live broadcasting, teleprompting, and automation"** and names "browser-based access requiring no downloads" and multiple view options including **"speaker timers and prompter."** No mobile/tablet-specific rundown layout is described on the page checked.
- **Shoflo** — acquired by **LASSO** as of June 2024 (per a YouTube channel description found in search, held at secondary confidence) and its marketing domain (`shoflo.tv`) now 301-redirects to `lasso.io/rundown`. LASSO's Rundown product page states **"Show Caller Tracking syncs crew devices with the producer, allowing the crew to follow the show caller's position in real-time,"** and separately lists a **"Mobile App"** in its footer nav (linking to `lasso.io/platform-app`) — but that Mobile App page, once fetched, is scoped to **crew staffing/scheduling** (job offers, availability, travel itinerary, time-tracking for payroll), **not** to viewing or editing the rundown itself. Whether the rundown/show-caller VIEW itself is shown on that same mobile app, and what it looks like, is **not confirmed** by any page reached this pass.
- **Avid iNews**: the product page `avid.com/products/inews` returned a 404 (both direct and proxied fetch); no working first-party page for iNews was located this pass.
- **AP ENPS** (`workflow.ap.org/apenps`, read via `r.jina.ai` proxy 2026-09-25): the page's only access-model statement found is that **AP Storytelling** (a related, story-centric tool built on the ENPS backbone) is **"fully browser-based, fully cloud-native"** — no mobile/tablet-specific rundown-view description was found for ENPS itself.
- **"Rundown Creator" and "Rundown Studio"**: neither returned any usable first-party or aggregated result under the names searched; `rundownstudio.io` failed to resolve as a domain (DNS error). Recorded as **not found**, not as evidence the products don't exist — only that this pass could not locate and verify them.

### What this absence itself suggests

Every rundown-adjacent product reached in this pass frames mobile/small-screen access, where it exists at all, around **presence and tracking** (a crew member following the show caller's live position, getting notified, checking a schedule) rather than around **editing the rundown grid itself** on a small screen. That is consistent with this corpus's own prior finding in `broadcast-rundowns-status-and-delivery-marks.md` that real "Status" in rundown software is a **live on-air readiness concept for a live desk**, not a pre-production planning one — a live desk's mobile/tablet story, if any exists in these products, may reasonably be built around watching the live position rather than editing a wide planning grid, which would explain why no product documents "here is our rundown grid, translated for a phone screen" the way Google Sheets, Airtable, and Excel each explicitly do for a spreadsheet grid. This is offered as a plausible reading of a real absence, not a confirmed finding — flagged accordingly.


---

## Not found

- **A dedicated Google Sheets mobile "edit bar" directly above the keyboard** (distinct from the double-tap-to-edit-in-place flow that IS confirmed): searched via `support.google.com/docs/answer/46973` (read directly — no such bar named in the text) and repeated search-engine queries (Brave, Bing via `r.jina.ai`, both returned no on-topic result, one 429'd). Not confirmed either way; the double-tap/type/Done flow is confirmed, but whether a formula/edit preview bar sits above the on-screen keyboard is not.
- **Exact tap-by-tap mechanics for editing one field inside Microsoft Excel's Cards View** (Card view's existence, purpose, and one-tap access are confirmed; the fine-grained edit interaction within a card is not).
- **Whether Excel's Cards View exists on tablet, not just phone**: one Microsoft community thread (not first-party) states Card view is phone-specific; no first-party Microsoft page confirming or denying tablet availability was reached.
- **The exact tap sequence to expand a record in Airtable's mobile app** (that "Record overview" is supported on both iOS/Android is confirmed; the desktop keyboard-shortcut steps found do not carry over, and no mobile-specific tap sequence was found).
- **Whether a Notion database TABLE view (not general page layout) scrolls sideways on an iPhone**, and what happens to a table's columns specifically on mobile: searched directly against `notion.com/help/intro-to-databases` and `notion.com/help/workspaces-on-mobile` (both read directly — neither describes it) plus multiple blocked/rate-limited search-engine attempts. The one confirmed adjacent fact (general page layout collapses to one column on mobile) is NOT the same claim and should not be read as answering this.
- **Coda's current mobile table documentation**: Coda's own site now redirects `/mobile` to `docs.superhuman.com/mobile`, which itself 404'd. Not reached this pass; flagged as a moving target (see Found Along The Way).
- **Asana's exact mobile board mechanics** (column display, moving a task between columns/sections on iPhone/iPad/Android): no first-party page or reliable aggregation reached; Asana's help center is a JS single-page app (Salesforce-hosted) that returned no readable content even through the proxy, across several attempts.
- **Whether Trello's mobile app supports a horizontal swipe gesture to PAGE BETWEEN LISTS** (board navigation), as opposed to dragging/moving a CARD (which is confirmed, at secondary confidence): not confirmed either way.
- **Any broadcast rundown or show-running product's own documented mobile/iPad rundown-grid view** (Q4 in full — see the dedicated section above for the products checked and the searches tried: Cuez, Shoflo/LASSO, Avid iNews, AP ENPS, "Rundown Creator," "Rundown Studio"). This is the single largest gap in this evidence file.
- **A first-party (not search-aggregated) source for Trello's card-move mechanics** — the finding given is real and internally consistent but was reached only via a Google-results aggregation, never a directly-fetched Atlassian/Trello page; every direct-fetch attempt at a specific article 404'd or redirected to a generic hub page with no deep links.

## Found along the way

- **Numbers' form feature is the single closest first-party precedent in this whole pass for "spreadsheet-shaped data, shown one record at a time on a phone"** — it is a real, currently-documented (not deprecated) Apple feature, symmetric across iPhone and iPad, that exists specifically because the plain grid doesn't work well for data-entry on a small screen; worth weighing directly against NN/g's "detail drilling" pattern and against Airtable's record-list/expanded-record pattern as three independent real products converging on the same shape.
- **Material 3 (current) has no data-table component at all** — Google's own current design system offers lists/collections instead, and its data-table guidance (M2) is explicitly desktop/hover-oriented and explicitly excludes iOS ("iOS not available"). This is itself evidence against building a literal "data table" component for a touch-first surface, from the platform vendor most associated with dense information UI.
- **Apple's HIG has no horizontal-scrolling multicolumn table pattern for iOS/iPadOS at all** — column sort/resize is scoped explicitly to macOS in the guidance read. HIG's implicit answer to a wide table is: shrink the content (middle-ellipsis), or choose a different component, not "scroll sideways."
- **Google Sheets documents materially different UI paths for the identical freeze-row/column feature on Android vs. iPhone/iPad** (touch-and-hold+tap vs. tap+tap-arrow+tap) — a real, confirmed asymmetry between the two mobile platforms inside one product, useful as evidence that "iOS and Android should do the identical gesture" is not something even Google enforces on itself.
- **Airtable's inline cell-editing support is inverted between iOS and Android** (supported on Android, NOT supported on iOS, inside the List/table mobile layout) — the opposite direction from the Google Sheets freeze asymmetry above, so two real products show platform asymmetries running in different directions, not a consistent "iOS gets more/less" rule.
- **Airtable has a real, confirmed iPad-specific technical limitation**: full-screen record detail pages fail to load on iPad, worked around by configuring the detail page to open as a sidesheet instead. A concrete example of "iPad ≠ big iPhone" inside a real shipped product's own bug-driven design choice, not a preference.
- **Notion's row-to-detail model is structurally stronger than a form**: an opened database row is a full Notion page (the same page editor used everywhere else in the product), not a fixed-field form — a third distinct shape for "detail view," alongside Numbers' fixed-field form and Airtable's expanded-record sheet.
- **Linear's mobile app ships NO board view at all** and does not attempt to translate its desktop board to a phone — it ships a structurally different list-only surface instead. The single clearest example in this whole pass of "sometimes the real answer is: don't adapt the wide surface for mobile at all."
- **Coda's product identity has shifted under "Superhuman Docs"** mid-pass (its own mobile URL now redirects to `docs.superhuman.com`) — a live, moving target that makes Coda a currently poor comparison point regardless of what its mobile table UI used to look like.
- **Real rundown/show-running products' mobile stories (where documented at all) are about presence/tracking, not editing** — LASSO's "Mobile App" is crew staffing and show-caller position tracking, not a rundown-editing surface — which, read alongside this corpus's own prior finding that rundown "status" is a live-desk concept, suggests these products may not see a mobile rundown-editing grid as a product priority at all, unlike the spreadsheet and table tools in Q2 which all explicitly solve for it.
- **Baymard's own stated 3-to-5-item cap and bottom-overlay-panel pattern for mobile comparison-building** (search-summary confidence only) is a concrete, different mechanism from any of NN/g's five named patterns — worth a follow-up direct read if a comparison-style surface (like the ad-variant matrix) becomes the mobile design target.
