# Phone comments and materials: grounded end to end, then designed (2026-09-27)

**Provenance:** Sonnet 5 (`claude-sonnet-5`) · subagent · 2026-09-27.

**Brief:** `scratchpad/brief-ground-comments-materials.md`. **Why:** the owner used Google Docs on their phone and found it far smoother than the studio's; the studio's own phone comments were grounded on help text, never walked end to end; "comments come first... editors may refuse the studio over them" (principle 27, `principles-body.md`).

**What this file is, and is not.** CLAUDE.md's record law is one fact, one home. The desk's comment and material patterns already exist, in full, and this file does not repeat them: `reference/patterns/comments-in-a-document.md` (47 elements), `reference/patterns/comment-notification-emails.md`, `reference/patterns/mentioning-someone-without-access.md`, `reference/patterns/suggesting-edits.md`, `reference/patterns/working-offline-on-a-shared-item.md`, `reference/patterns/journeys/invited-by-email.md`, `reference/patterns/adding-a-material.md`, `reference/patterns/a-materials-own-page.md`, and the phone-specific passes already written 2026-09-25/26: `reference/patterns/a-comment-on-a-phone.md`, `reference/patterns/journeys/comments-on-a-phone.md`, `reference/patterns/journeys/adding-a-material-on-a-phone.md`, `reference/patterns/journeys/reading-a-material-beside-the-writing-on-a-phone.md`, and the approved spec itself, `reference/phone-design-2026-09-26/phone-design.md` §6.11 (Comments), §6.15 (a material beside), §7.14 (Materials). **Every one of those was read before any web search** (principle 24). This file:

1. names, for each job the brief lists, which product's phone (not desktop) behaviour the existing corpus already carries, so it is not re-bought;
2. grounds the real gaps: the four comment products and the materials products the corpus had not reached on a phone (Figma mobile, Frame.io iOS, Dropbox Paper mobile, a screenwriting app's mobile notes; Scrivener iOS's own reading-beside mechanism, Obsidian mobile attachments, LiquidText, Readwise Reader/MarginNote highlights, Notion mobile's file add) — nine fresh web passes, each a provenance line below;
3. builds the agreement tables the brief asks for, across all eight comment products and all seven materials products, wherever the evidence (old or new) reaches;
4. records the owner's questions, each with its evidence;
5. proposes the studio's own design, screen by screen, and marks every place it differs from the approved 2026-09-26 spec.

**Sources read fresh for this pass** (each also cited inline where it grounds a specific row):

| # | Source | Read | For |
|---|---|---|---|
| 1 | Figma Help, "Guide to the Figma mobile app" — help.figma.com/hc/en-us/articles/1500007537281 | 2026-09-27 | comments jobs 1, 5, 6, 7 |
| 2 | Figma Help, "View and manage comments" — help.figma.com/hc/en-us/articles/360041547593 | 2026-09-27 | comments jobs 2, 3, 6 |
| 3 | Figma Help, "Guide to comments in Figma" — help.figma.com/hc/en-us/articles/360039825314 | 2026-09-27 | comments jobs 8, 9, 12 |
| 4 | Frame.io Legacy Support, "Commenting and the Player page on the iOS app" — support.frame.io/en/articles/1252484 | 2026-09-27 | comments jobs 1, 3, 4, 5, 7 |
| 5 | Dropbox Blog, "Paper 101: Comment like a pro" — blog.dropbox.com/topics/product-tips/paper-101-commenting | 2026-09-27 | comments jobs 3, 4, 5, 6 |
| 6 | Dropbox Help search (Paper mobile, secondary) | 2026-09-27 | comments jobs 4, 11 |
| 7 | Microsoft Support, "Track changes and view, add, or edit comments" — support.microsoft.com/en-us/office/track-changes-and-view-add-or-edit-comments-56343a35-b64c-4aeb-ac5b-d1bdb979490a | 2026-09-27 | comments jobs 1, 3, 5, 6, 7, 8 (iPad/iPhone, first-party, confirms and extends the desk's own Word citation) |
| 8 | Final Draft KB, "In the Final Draft Mobile App for iPhone, how do I insert a new ScriptNotes marker or General note?" — kb.finaldraft.com/hc/en-us/articles/15575149784468 (page returned HTTP 403 to a direct fetch; recorded from a search engine's synthesis of the same page, honestly flagged secondary) | 2026-09-27 | comments job 5 |
| 9 | Literature & Latte, "Quick Reference in Scrivener for iOS: Side-by-Side Editing and Research" — literatureandlatte.com/blog/quick-reference-in-scrivener-for-ios-side-by-side-editing-and-research | 2026-09-27 | materials job 3 |
| 10 | Obsidian Help, "Attachments" — obsidian.md/help/attachments (already in the corpus's `adding-a-material.md`; re-read for the mobile-specific gap) | 2026-09-27 | materials job 1 |
| 11 | LiquidText app pages and Macdrifter, "Taking Notes on an iPad with LiquidText" (search-synthesized; the vendor's own pages read via search snippets) | 2026-09-27 | materials jobs 3, 4, 5, 7 |
| 12 | Readwise Docs, "Highlights, Tags, and Notes" — docs.readwise.io/reader/docs/faqs/highlights-tags-notes | 2026-09-27 | materials jobs 2, 4, 5 |
| 13 | Search synthesis, MarginNote 4 features and Title Link — marginnote.com/en/features, apps.apple.com listing | 2026-09-27 (secondary; MarginNote's own pages were not fetched directly, flagged below) | materials jobs 5, 7 |
| 14 | Notion Help, "Images, files & media in Notion" — notion.com/help/images-files-and-media | 2026-09-27 | materials job 1 |

Every other citation below points at a file already in the repository, named at the point it is used, never re-quoted at length (the record's own rule: one fact, one home).

---

## Part A — Comments, job by job

### A1. A notification or email arrives and opens the comment

**Already grounded, phone included.** The whole path — the invitation email, the sign-in, landing on the project — is `reference/patterns/the-invitation-email.md` and `reference/patterns/journeys/invited-by-email.md`; a comment's own email is `reference/patterns/comment-notification-emails.md` (Google's "Open" opens the file; Microsoft's "Go to comment... a link that takes you to the comment in the file"). **The deep link already exists in code, and it is already phone-aware.** `apps/studio/src/pages/editor/EditorPage.tsx` builds `commentLinkTo` as `` `${projectLink(sharedProjectId)}&comment=${encodeURIComponent(commentId)}` `` (line 2242-2243) — the "Link to comment" row already in `CommentCard.tsx`'s More menu. Opening that link runs the `pendingComment` effect (EditorPage.tsx ~3823-3833, its own doc comment: "A COMMENT A LINK NAMED (S-9: a comment email's Reply and Open, `?project=…&comment=…`)"), which finds the comment, and **calls `if (isCompact) setPhoneScreen('document')` before picking it** — the compact-width branch was written in, not bolted on after. So the mechanism the brief's principle 27 asks for — "the email or link... landing on the thread with its words in view" — is not a gap in the data flow; it is a gap only in whether the phone's own Comments sheet (§6.11, not yet built as a phone screen — see Part D) opens itself from that same picked-comment state the way the desk's Inspector "Comments" tab already does. **Part D's design closes exactly this one wire, not a new mechanism.**

**Fresh grounding, on the products the corpus had not reached for this specific job:**

- **Figma mobile:** no email-to-thread deep link found in the mobile app guide; Figma's own comment notification is in-app and by email to the desktop/web product, and "Tapping any comment will take you to the exact frame where it was left" (source 4, Frame.io — see below) is Frame.io's wording, not Figma's; Figma's mobile guide (source 1) gives no email-opens-a-thread step. **Not found**, recorded honestly rather than guessed.
- **Frame.io iOS** (source 4): no email wording on this page; but in-app, "Tapping any comment will take you to the exact frame where it was left" — the nearest analogue to "lands on the thread," for a medium (video) where the anchor is a timecode, not a text range.
- **Word (iPhone/iPad, first-party, source 7):** "Tap highlighted text to open the comment pane." — confirms and extends the desk's own citation to Word (which had rested on a Windows screen-reader page); this is the first primary iPhone/iPad-specific Word quote in the corpus for opening a comment.
- **Dropbox Paper:** no first-party mobile page found describing an email-to-thread link; the general Dropbox comment-email convention (already in `comment-notification-emails.md`'s own reasoning about the studio following Figma's grouping, not Dropbox's) is the nearest evidence, and it is desktop.
- **Final Draft Mobile:** ScriptNotes and comments are project-local; no source found describing an email or push notification that opens one (a screenwriter's note is typically shared through the file itself or a production's own review tool, not an in-app comment email). **Not found.**

**Rule, synthesized:** every product whose comment email is documented at all (Google, Microsoft, Frame.io in-app) opens straight at the anchor — the passage or the frame — never at the document's top. No product was found that opens the file and leaves the reader to search for the comment.

### A2. See every comment, and filter them

**Already grounded.** `reference/patterns/a-comment-on-a-phone.md` row 16, `reference/patterns/journeys/comments-on-a-phone.md` step 10 (Docs, Notion); the approved spec's §6.11 ("All types" pop-up: All types, Resolved; in a shared project the segmented control "All comments · For you").

**Fresh grounding:**

- **Figma** (source 2): "Comments in the right sidebar can be sorted by: Date... [or] Unread"; "Check Only your threads to view the comments that are relevant to you"; a toggle for "Show resolved comments." On mobile (source 1): "View the comments list to see all comments in the file." Figma's filter axes are **sort** (date/unread) and **scope** (mine/resolved) — the same two axes as the studio's own All types/Resolved and All comments/For you, arrived at independently.
- **Frame.io** (source 4): no all-comments list documented on the iOS legacy page; comments are read against the timeline, one at a time, tapping a comment jumping to its frame — closer to "walk them in order" (job 7) than a filtered list.
- **Dropbox Paper** (source 5): "Click on a doc's time stamp, then jump to Comment history tab to see all comments, past and present." — a history tab, desktop-worded; no mobile-specific list found.

**Agreement:** every text-editing product with an all-comments surface (Docs, Word, Notion, Figma, the studio) puts it in a dedicated list reached from the top chrome, filterable at least by resolved/open. Frame.io, a media-review tool, has no such list on the page fetched — comments there are walked, not browsed, which the brief's own "nearest review trade" framing already expects (video's anchor is time, not a static document a writer can scan).

### A3. Read a thread with its words in view

**Already grounded.** `reference/patterns/a-comment-on-a-phone.md` rows 4, 21; the approved spec §6.11 ("the page above scrolls its words into view, washed stronger, and the sheet shows the thread").

**Fresh grounding:**

- **Word, iPad/iPhone** (source 7): "Highlighted text indicates that somebody has added a comment. The comment text will appear in the review pane." — confirms the studio's own "wash, then a sheet" shape, first-party for the phone this time.
- **Figma** (source 2): "Comments in a file are pinned to the point or region of the canvas selected by the commenter"; clicking one navigates "to that page and the location of the comment" — the design-tool analogue (a region, not a text range) of the same rule.
- **Frame.io** (source 4): "Tapping any comment will take you to the exact frame where it was left." — the video analogue: the anchor is the frame, and the app seeks the player to it.
- **Dropbox Paper** (source 5): the comment box sits at the anchored word bubble ("Select some text, then click the word bubble to add a comment"), so reading one is reading it in place; no separate reading surface documented.

**Agreement:** every product that anchors a comment to a piece of content — a text range, a canvas region, a video frame — brings that content into view when the thread opens. None was found that opens a thread's text without also moving the reader to what it is on. This is the strongest, most convergent finding across all eight products, and it is exactly what the studio's own approved sheet already does.

### A4. Reply, and mention someone

**Already grounded for the reply half.** `reference/patterns/comments-in-a-document.md` row 20 ("Reply"); `reference/patterns/a-comment-on-a-phone.md` row 10-11; approved spec §6.11 ("a 'Reply' field at its foot"). **Not grounded at all for the mention half, on a phone, anywhere in the corpus or the approved spec.** `reference/patterns/mentioning-someone-without-access.md` and `reference/patterns/comments-in-a-document.md` row 22 (`@[name]`) are desk-only; the desk's own `MentionField.tsx` (`apps/studio/src/pages/editor/MentionField.tsx`) exists and is already wired into `CommentCard.tsx`'s Reply field (imported at line 33 of that file). **Phone-design.md §6.11 never mentions "@" or a mention at all** — grepped directly, confirmed absent. This is the sharpest real gap this pass found against principle 27's own words ("replying (mentions included)").

**Fresh grounding, mentions specifically:**

- **Word, iPad/iPhone** (source 7): "Tap highlighted text to open a comment. Tap the **Reply** button." — the page fetched gives no `@` step for iPad/iPhone specifically, though the desk's own citation (Microsoft's "Use @mention in comments" page) already carries the desktop/general mechanism the studio's `MentionField` follows.
- **Figma mobile** (source 1): "You can also @mention collaborators in comments by pressing @ symbol and typing their name" — stated as a mobile-app capability, on the same help page that documents mobile commenting; this is the one first-party confirmation that `@` mentioning is a real mobile-app control, not a desktop-only convenience assumed to carry over.
- **Dropbox Paper** (source 5): "@mention anyone—inside or outside your team—to add them to the doc." — desktop-worded, no mobile-specific step found, but the mechanism (typing `@`, a name) is the same shape.
- **Notion, Frame.io, Final Draft Mobile:** no mention mechanism found on the pages read this pass for the phone specifically (Notion's is already in the desk's own corpus, `comments-in-a-document.md`'s Notion citation, desktop).

**Rule:** the one product that documents `@` as a mobile-app control by name (Figma) types it the same way the desktop products do — no product was found redesigning the mention gesture for touch (no separate "add a person" button; the `@` character itself, typed on the on-screen keyboard, is the trigger everywhere). This supports reusing the desk's `MentionField` inside the phone's Reply field verbatim, once the field is on screen (Part D).

### A5. Add a comment on selected words

**Already grounded for text products.** `reference/patterns/a-comment-on-a-phone.md` rows 14-15; approved spec §6.4 (the bar on the keyboard's "Comment" button) and §6.11 ("select words... tap Comment on the bar").

**Fresh grounding, the products new to this pass, including the two adjacent trades:**

- **Figma mobile** (source 1): "Long-press a location on the canvas to add a comment." — the touch-specific gesture Figma's own mobile guide states; a design canvas has no "select the words" step because there are no words, so the gesture is a long-press at a point, the nearest a canvas gets to a text selection.
- **Frame.io iOS** (source 4): "Tap on the comment box to begin typing a comment on a single frame. If the video is in the middle of playback, it will pause to allow you to type a comment." Also: "Annotations also work in iOS! ...you can use the annotation tool to draw directly onto the video." — the review trade's own two-tier answer: a comment on the current frame (the studio's nearest analogue to "on selected words" when the unit is a moment, not a range), and a drawn annotation for anything more specific than the whole frame.
- **Word, iPad/iPhone** (source 7): "Double-tap where you want the comment to appear. On the context menu, scroll to the right and then tap **New Comment**." — a first-party phone-specific gesture the desk's own citation (the screen-reader page) had not carried; it is a context-menu route rather than the studio's bar-button route, worth naming as a real variant, not a contradiction (both are selection-first).
- **Dropbox Paper** (source 5): "Select some text, then click the word bubble to add a comment." — desktop-worded; no mobile-specific gesture found, though Paper's mobile app is confirmed (from the general Dropbox search pass) to support posting comments.
- **Final Draft Mobile, iPhone** (source 8, secondary — the primary page returned HTTP 403 to a direct fetch, so this is a search engine's synthesis of the same Final Draft KB article, flagged honestly): touch and hold the point in the script to raise an Insert menu, then Insert, then choose "Add ScriptNote" or "Add General Note." A screenwriting app's own note is not selection-first at all — it is a touch-and-hold at a point, closer to Figma's canvas gesture than to Docs' or Word's select-then-button.

**Agreement table (job 5):**

| Product | Selection-first? | Gesture | Source |
|---|---|---|---|
| Google Docs | yes | select, then the toolbar's comment icon or "Add Comment" | `comments-in-a-document.md` |
| Word (iPad/iPhone) | either | select then a button, **or** double-tap a point then "New Comment" from the context menu | source 7 |
| Notion | yes | select, "Comment" from the popup | `comments-in-a-document.md` |
| Apple Pages | yes | select, then Comment from the More items | `a-comment-on-a-phone.md` |
| Figma (mobile) | no — a point, not a range | long-press the canvas | source 1 |
| Dropbox Paper | yes (desktop-documented) | select, tap the word bubble | source 5 |
| Frame.io | no — a moment, not a range | tap the comment box on the current (paused) frame; a drawn annotation for more precision | source 4 |
| Final Draft Mobile | no — a point, not a range | touch and hold, Insert, Add ScriptNote/General Note | source 8 (secondary) |

**Rule:** every product whose content is continuous text (Docs, Word, Notion, Pages, Paper) is selection-first. Every product whose content has no natural "range" (a design canvas, a video frame, a script's insertion point for a ScriptNote) anchors to a point instead. The studio's own content is continuous text, so selection-first is the evidenced shape, already what the approved spec ships — this job's grounding confirms the existing design rather than changing it, and the two point-anchored products (Figma, Final Draft) are recorded as the honest limit of that pattern's reach, not as counter-evidence.

### A6. Resolve and re-open

**Already grounded.** `reference/patterns/comments-in-a-document.md` rows 15, 26; `reference/patterns/a-comment-on-a-phone.md` row 6; approved spec §6.11 ("'Resolve' (or 'Re-open') at the bar's trailing end").

**Fresh grounding:**

- **Figma mobile** (source 1): "Tap to resolve a comment you added" — confirms resolve is a real mobile-app control, first-party. Reopening: not stated on the mobile guide; the desktop page (source 2) gives "you can undo this action by unchecking the [resolve icon]," which is a toggle, not a separate "Re-open" word — a real, minor divergence from the studio's own two-word pair (Resolve/Re-open) worth naming, not adopting (the studio's own two words are already ADR-cited, `comments-in-a-document.md`'s Differences).
- **Dropbox Paper** (source 5): "Click Resolve in a comment box to clear a comment out (but keep it in the doc's history)." Reopening: "From the comment history, click Unresolve to reopen a thread." — Paper's own word is "Unresolve," a third variant beside the studio's "Re-open" and Figma's silent toggle; recorded as evidence, not adopted (ADR 0039 already settled the studio's own word).
- **Frame.io:** no resolve mechanism found on the iOS legacy page fetched — Frame.io's review comments are typically closed by a "Completed"/status change at the asset level in the full product, not documented on this page.
- **Word, iPad/iPhone** (source 7): the page fetched does not give a resolve step for iPad/iPhone specifically (the desk's own citation, the Windows/Mac "modern comments" page, already carries "Resolving closes the thread to replies until Re-open").

**Agreement:** resolve is universal among the text-comment products (Docs, Word, Notion, Figma, Paper); the WORD for undoing it varies (Docs/Word/Notion/studio: "Re-open"; Figma: an unchecked toggle, no separate word documented; Paper: "Unresolve") — a real split, but one the studio already settled independently and correctly within the norm (two of four sources use a form of "re-open").

### A7. Move from one comment to the next

**Already grounded.** `reference/patterns/comments-in-a-document.md` (Word's "Next Comment"/"Previous Comment," Alt+R shortcuts); `reference/patterns/a-comment-on-a-phone.md` row 12-13; approved spec §6.11 ("'Previous' and 'Next' in a docked toolbar at the sheet's foot... in page order (Word's Review ▸ Previous and Next)").

**Fresh grounding:**

- **Word, iPad/iPhone** (source 7): "Tap any changed text, and in the review pane, tap one of the arrow buttons." — confirms arrows inside the review pane, first-party for the phone, matching the approved spec's own citation.
- **Figma** (source 2, desktop-documented, no mobile-specific step found): no explicit next/previous arrows; movement between comments is by tapping each one's pin.
- **Frame.io** (source 4): "Tapping any comment will take you to the exact frame where it was left" — movement is by choosing a comment from the list, not stepping sequentially; no next/previous documented.
- **Dropbox Paper:** not found on the page read.

**Agreement:** only Word (both the desk's citation and this pass's fresh iPad/iPhone one) and Apple Pages (the corpus's own citation, "the arrows at the bottom of a comment") document a dedicated step-through control; Figma, Frame.io and Paper move by picking from a list or a pin instead. The studio's own choice (a docked "Previous"/"Next" toolbar) already follows the stronger, first-party-confirmed precedent (Word) rather than the weaker one.

### A8. Edit and delete

**Already grounded.** `reference/patterns/comments-in-a-document.md` rows 8-9, 17-19; approved spec §6.11 ("the thread's ⋯ holds 'Edit', 'Delete', 'Link to comment'").

**Fresh grounding:**

- **Word, iPad/iPhone** (source 7): "Tap highlighted text to open a comment. Tap the **Delete** button." — a direct button in the open comment, not behind a kebab menu; a real, minor form difference from the studio's own ⋯-menu route, recorded, not adopted (the studio's own ⋯ already carries three acts — Edit, Delete, Link to comment — and Word's page names only Delete this way, giving no evidence against grouping the three under one control on a narrower phone).
- **Figma** (source 3): "Delete comments" and "Edit the content of a comment" are both named as available acts, with editing detailed on a separate page not fetched this pass; no mobile-specific gesture found.

**Agreement:** every product lets the comment's own author edit or delete it; nothing found this pass contradicts the studio's own OWN_COMMENTS_ONLY rule (`roleLimits.ts`) or its grouping of Edit/Delete/Link under one ⋯.

### A9. See who and when

**Already grounded.** `reference/patterns/comments-in-a-document.md` rows 5-6, 11-12 (Pages: "each person's comments appear in a unique color and include their author name"); approved spec §6.11 ("line 1 the author and the time... a writer's own project shows no author").

**Fresh grounding:** no product read this pass (Figma's comment-card metadata page was not detailed on the fetch; Frame.io's iOS legacy page names no author/time fields; Dropbox Paper's blog names no author/time fields either) added anything beyond what the corpus already carries from Docs, Word and Pages. **No gap found; the approved spec's own author/time line stands as grounded.**

### A10. Suggested edits, recorded as evidence only

**Already grounded at the desk, thoroughly.** `reference/patterns/suggesting-edits.md` (41 elements, 18 sources: Google Docs' three-mode switch — Editing/Suggesting/Viewing — Word's Track Changes, Notion's "Suggest edits" toggle, Overleaf's Reviewing mode). **Not grounded on any phone, by any product, anywhere — this pass included.** Every source `suggesting-edits.md` cites is a desktop help page; this pass's own fresh searches (Figma mobile, Word iPad/iPhone, Dropbox Paper mobile, Frame.io iOS) turned up nothing about a mode switch, and none of the phone-specific corpus passes (`a-comment-on-a-phone.md`, `comments-on-a-phone.md`) mention suggesting at all. **The approved spec, `phone-design.md`, never uses the word "suggest" anywhere** (grepped directly, confirmed). This is recorded as evidence only, per the brief: no product this pass reached designs a phone form for switching modes, marking a suggestion inline, or reviewing a batch of suggestions on a narrow screen. Google Docs' own mobile app is widely known to support Suggesting mode in practice, but no first-party page fetched this pass states its phone-specific form (the switch's home, whether it survives at 375px, how the inline colour-coded insert/strikethrough reads on a narrow column) — a genuine, named gap, not filled by inference. **Owner's question 1, below.**

### A11. Offline

**Already grounded at the desk.** `reference/patterns/working-offline-on-a-shared-item.md` (Docs, Figma, Notion, Linear — "the studio's case, a copy each device keeps by itself... is Figma's and Linear's"). **Not phone-specific anywhere in the corpus**, and the approved spec's own second line ("Offline," §6.2, §6.3) shows the state but does not say whether comments made offline queue the same way document edits do.

**Fresh grounding:**

- **Dropbox Paper (general Dropbox mobile search, source 6, secondary):** "you can still access, edit, and comment on your starred and recent docs while offline" — the one first-party-adjacent confirmation this pass found that commenting itself, not just editing, is expected to work offline in a mobile writing app; Paper scopes it to "starred and recent docs," a caching rule with no analogue named in the studio's own record.
- **Figma:** `working-offline-on-a-shared-item.md` already carries Figma's own "even if you close the tab or browser" — desktop-worded; nothing phone-specific found this pass.

**Rule:** the studio's own already-decided shape (`working-offline-on-a-shared-item.md`'s Differences: "the studio keeps each shared project on the device by itself... so there is no offline to turn on") already covers a comment the same way it covers a document edit — a comment is one more change in the same batched, device-kept queue (ADR 0236 §1 point 2), and nothing this pass found argues for treating it differently on a phone. **No design change; confirmed, not a gap.**

### A12. A commenter's and a viewer's limits

**Already grounded at the desk, and phone-portable.** `apps/studio/src/features/sharing/roleLimits.ts` (`OWN_COMMENTS_ONLY`, the viewer/commenter sentences) is plain TypeScript with no desktop-only assumption; `reference/patterns/comments-in-a-document.md` row 13 (Google's "an Editor can... accept or reject suggestions... a Commenter can add comments and make suggestions, but you can't change the file's content... a Viewer can find the file, but you can't change or add comments"; Figma's "Anyone with at least can view access to a file can add and view comments"; the studio follows Google's three-role shape). The approved spec's §6.9 ("'Ask to edit' (a viewer or commenter only)") and §6.16 ("A viewer's or commenter's second line says 'View only' or 'Commenting'") already carry the greying rule onto the phone in general; **§6.11 (Comments) itself does not restate it for the comment sheet specifically** — a real, small gap this pass closes in Part D by citing it explicitly rather than leaving it implicit.

**Fresh grounding:**

- **Figma (source 3):** "Anyone with at least can view to a file can use comments" — already in the desk's own citation from `comments-in-a-document.md`; Figma has no separate "commenter" role at all (view access itself carries comment rights), a structural difference from Google's three-tier model the studio follows — recorded, not adopted (ADR 0236 already chose Google's shape for the studio's own three roles).
- **Word, iPad/iPhone (source 7):** the page fetched gives no role-gated wording; the desk's own citation (`comments-in-a-document.md` row 99, "Word's pages read give no roles") already states this honestly.

**Agreement:** every source with a role model (Google, Figma) agrees a viewer may read but not comment; Google alone (among sources fetched) names a distinct "commenter" tier, and it is the one the studio already follows.

---

## Part B — Materials, job by job

### B1. Add from a file, a photo, the camera, a web address, or pasted text

**Already grounded, in depth, phone included.** `reference/patterns/adding-a-material.md` (Scrivener, NotebookLM, Obsidian, Ulysses, Pinpoint, Docs, Word); `reference/patterns/journeys/adding-a-material-on-a-phone.md` (Ulysses iPhone's dashboard-icon attach menu, Scrivener iOS's file import, Bear's web-address card, Apple Notes' Attachments button and Scan Documents, WebKit's own file-upload panel source); approved spec §7.14 ("its sheet 'From a file…' (the picker, with Photos and the camera), 'From a web address…', 'Paste text'").

**Fresh grounding, the two products this pass could add detail to:**

- **Obsidian mobile (source 10, re-read for the phone-specific gap the corpus's own `adding-a-material.md` did not close):** "You can paste attachments directly into your notes... If you drag a file from your file system into an open editor, Obsidian copies the file... You can download an attachment directly to your vault, for example if you import from your browser." The page documents paste, drag (a desktop gesture) and an in-app download, but **states no camera or Photos-specific mobile step** — the corpus's own `adding-a-material-on-a-phone.md` had already recorded this exact gap for a different reason (Obsidian was a cross-check there, not the primary), and this pass's direct re-read confirms it stays a named gap rather than an oversight: "some users have reported challenges specifically with iOS/iPhone attachments" (a forum thread, not the vendor's own page — kept as the honest caveat it is).
- **Notion mobile (source 14):** the vendor's own images-files-and-media page gives **no mobile-specific upload step at all** — its only mobile sentence concerns *downloading* to the camera roll ("Long press on the media to add it to your camera roll"), not adding a file from one. This is a genuine, first-party-confirmed gap: Notion's own help center does not document how its mobile app adds a file, photo or camera capture, even though the app is known to support it. Recorded honestly as **not found**, matching the corpus's own convention rather than guessing at the missing step.

**Agreement:** every materials product with a documented mobile add-flow (Ulysses, Scrivener iOS, Apple Notes, the studio's own approved design) routes through the phone's own picker — Photos, Files, the camera — never a bespoke in-app camera or file browser. Obsidian's and Notion's own help centers are both silent on the mobile-specific mechanics, which is itself evidence: **no product in this list publishes a phone-specific "how materials get onto the device" page distinct from "use the system share sheet or picker"** — the mechanism is assumed, not designed per-app, which is exactly the approved spec's own "the phone's own menu, untouched" rule (`adding-a-material-on-a-phone.md` Differences row 2).

### B2. Read a source

**Already grounded.** `reference/patterns/a-materials-own-page.md` (Zotero's reader, Scrivener's document page, Obsidian's note); approved spec §7.14 ("A material (S6): ... Under the bar: the address as a link... the text at 17 in the reading face").

**Fresh grounding:**

- **Readwise Reader (source 12):** "Auto-highlighting is a feature that converts any selected text into a highlight immediately" — Reader's reading surface doubles as its marking surface from the first selection, no separate "start marking" step; a genuinely different shape from the studio's own (select, then a docked "Keyword" button, §7.14) worth naming as evidence for a lighter-weight future, not adopted now (the studio's explicit-action shape matches Zotero's own "select and mark," already the primary citation in `a-materials-own-page.md`, and auto-highlighting risks marking words the writer only selected to copy — a real cost the studio's own principle 11, "every control earns its place," would need to weigh before adopting it).
- **LiquidText (source 11, secondary — search-synthesized from the vendor's own pages and Macdrifter's first-hand account):** the reading surface is the PDF or document itself, annotated in place; confirmed for iPhone as of the product's own current listing ("LiquidText is now available on iPhone and can be used across iPhone, iPad, Mac"), which matters because most of LiquidText's own marketing and third-party coverage (Macdrifter's piece, titled for the iPad) assumes iPad. **Recorded plainly: LiquidText's iPhone support is real but this pass found no iPhone-specific screen description** — only the general, cross-device linking mechanism (below, job 4).

### B3. Read it beside the writing

**Already grounded, and it is the strongest single finding of the whole materials pass, old and new combined.** `reference/patterns/journeys/reading-a-material-beside-the-writing-on-a-phone.md` already states plainly: "no writing app documents this on a phone (Ulysses' split view is iPad and Mac only; Obsidian mobile switches notes; Notion: 'There are no columns on mobile')" — no primary product splits the screen on a phone at all; the studio's own sheet-over-the-page design is built from the platforms (Material's supporting pane, Apple's nonmodal sheet), not from a writing app, because no writing app has solved this on a phone.

**Fresh grounding, and it makes this finding stronger, not weaker:**

- **Scrivener iOS (source 9), the corpus's own primary product for materials, read directly for its iPhone behaviour:** Literature & Latte's own post documents Quick Reference **only for iPad** — "simply swipe left on a document in the binder, tap the 'More' button, and then select 'Quick Reference.' The document you swiped slides into view right there in the sidebar, replacing the binder." **The page gives no iPhone step at all**, and states none exists ("no information about opening research documents on iPhone... no content comparing iPhone versus iPad functionality"). A search engine's own synthesis (recorded honestly as secondary, since the vendor's page itself is silent) says the iPhone instead lets a writer "flip between research and writing with just two taps" — i.e., **switch screens, not split them**, the same shape Obsidian mobile and Notion mobile already confirmed. **This is now four for four**: every materials product this pass or the prior one checked on an actual phone (Ulysses, Obsidian, Notion, Scrivener) shows one thing at a time and switches, never splits — and the two-tap switch matches the studio's own sheet's cost (`reading-a-material-beside-the-writing-on-a-phone.md`'s own "open 2 taps... close 1").
- **LiquidText (source 11, secondary):** LiquidText is the one product in the whole pass, desktop or phone, built AROUND reading two things (the source, the workspace) side by side at once — but every description of it read this pass ("the workspace, which sits parallel to your document") is written for the iPad's width; nothing found states it splits an iPhone-width screen, which would be the one counter-example to the four-for-four rule above if it existed. **Not found**, so it does not count as one.

**Agreement table (job 3):**

| Product | Splits the phone screen? | What it does instead | Source |
|---|---|---|---|
| Scrivener | no (iPhone); yes (iPad only) | switch between research and writing, "two taps" | source 9 |
| Ulysses | no (iPhone/iPad) | the dashboard overlay, or switch sheets | `reading-a-material-beside-the-writing-on-a-phone.md` |
| Obsidian | no | switch notes via the tab counter | same |
| Notion | no — stated directly | "There are no columns on mobile" | same |
| LiquidText | not found either way | (its whole design is built for a wide screen) | source 11 |
| The studio's approved design | no — a sheet over the lower half, page stays live above | §6.15 | `phone-design.md` |

**Rule:** the studio's own approved shape (a nonmodal sheet over the page's lower half, not a split) is not merely unopposed by evidence — it is the only shape any of the six products' phone behaviour supports, confirmed twice now by two independent passes reading six products between them.

### B4. Select a passage and bring it into the writing with its citation

**Already grounded.** `reference/patterns/a-materials-own-page.md` rows 5-6 ("Insert into the writing," Zotero's "Add Item Note from Annotations"); approved spec §7.14 ("'Insert into the writing'").

**Fresh grounding:**

- **LiquidText (source 11, secondary):** "You can tap an excerpt's link button to instantly display its source... tapping on any annotation scrolls the PDF view to the exact spot and highlights the link between the source and the excerpt." This is LiquidText's OWN way back, not the bring-in-with-citation step itself — but it is direct, strong evidence for the studio's own already-approved "Go to source" one-click way back (materials-journey-2026-09-25.md's own finding, already folded into §7.14's "Sources and passages" sheet), now confirmed by a fourth product beside Zotero, the desk's own tree and the Inspector row.
- **Readwise Reader (source 12):** "Once highlighted, you can tap `T` to tag the highlight or `N` to add a note" — Reader's note-on-a-highlight is closer to the studio's own keyword-on-a-passage (job order: mark first, act second) than to a one-step "insert with citation," and Reader's own citation model (exporting to a separate notes tool) was not reached this pass; **not found** for the specific "brings the excerpt into another piece of writing, cited" step.

### B5. Link a passage of the script to a source

**Already grounded, entirely.** `reference/patterns/a-materials-own-page.md` (ADR 0020's exact passage link, "In this source... In the [script]... Source attached · Script attached"); `materials-journey-2026-09-25.md` §2.4 (Zotero's "Show on Page," LiquidText, MarginNote already cited there).

**Fresh grounding, MarginNote specifically (source 13, secondary — the vendor's own pages were not fetched directly this pass; recorded from a search engine's synthesis of `marginnote.com`'s own features page and its App Store listing, flagged honestly):** MarginNote's "Title Link" is described as connecting a card back to source material automatically — "When a familiar concept appears in what you're reading, your past annotation lights up on the page... concepts that appeared in past notes light up automatically on the new page." **This is an automatic, AI-adjacent matching mechanism, structurally unlike anything the studio's own materials do or should do** — the studio's link is a writer's own deliberate act (select, then "Link source passage" or "Insert into the writing," ADR 0020), never a system inferring a connection and lighting it up unasked. This is recorded as evidence the studio should NOT follow, not a gap: it would cross the studio's own "no generation, no judging whether things 'match'" principle (principle 4) and the memory rule that the studio holds "no AI / no judgment near-term."

### B6. Find a source

**Already grounded as a real, named gap, not filled by this pass either.** `materials-journey-2026-09-25.md` §2.9: "no search over materials... `canvas/find.ts` searches section titles and bodies only: materials are not searched," with the path to take already recorded ("Find covers materials... as Obsidian's covers notes"). **No fresh product research changes this**, because the gap is in the studio's own Find, not in what any precedent does — Obsidian's own search ("only searches the contents of notes and canvases," already quoted in the corpus) remains the cited precedent, unchanged.

### B7. See what cites what

**Already grounded.** `a-materials-own-page.md` row 6 ("Zotero's citations link to the item, 'Show Item'... Obsidian backlinks: not found on the pages read"); §7.14's own "'LINKED TO [n] SECTIONS'" row.

**Fresh grounding:**

- **LiquidText (source 11, secondary):** the connection is bidirectional and visual ("visually linked with source materials and other related notes, creating visual hyperlinks which call out the connections at a touch") but this pass found no description of a single list, screen or panel showing every place a source is cited FROM the source's own side — LiquidText's own answer is the visual link itself, walked one at a time, not a "what cites this" list.
- **MarginNote (source 13, secondary):** no "what cites what" list found either; its own answer is the mind map, a spatial view, not a list.

**Rule, unchanged from the desk's own prior finding:** the studio's own "Linked to N sections" row, on the material's own page, is already the more complete answer among everything read across both passes — no product found (this pass or the last) ships a dedicated reverse-citation list; Zotero's "Show Item" is one link at a time, and the two annotation tools checked this pass (LiquidText, MarginNote) answer visually, not as a list.

---

## Part C — The owner's questions

**1. Suggested edits on a phone — genuinely undesigned, by every product reached.** `reference/patterns/suggesting-edits.md` grounds the desk's own three-mode switch (Editing/Suggesting/Viewing) from Google Docs, Word and Notion — all desktop help pages. This pass searched Figma mobile, Word for iPad/iPhone, Dropbox Paper mobile and Frame.io iOS specifically for a phone-shaped answer and found none; the approved spec, `phone-design.md`, never uses the word "suggest." The brief asks that this be recorded as evidence, not decided here. **The question for the owner:** does Suggesting mode exist on the phone in this build at all — even as a read-only "you are viewing suggested changes" state for a commenter who cannot switch modes — or does it stay desk-only until a first-party phone source is found? Either answer is defensible from the evidence; none was found either way.

**2. The comment-notification email's deep link should land on the thread — confirming a mechanism, not proposing one, but it needs the owner's word that closing the wire is in scope for whoever builds §6.11.** Part A1 found the data flow (`?project=…&comment=…`, `pendingComment`, `isCompact ? setPhoneScreen('document')`) already built and already compact-aware; it was written before the phone Comments sheet existed as a designed screen. **The question:** should the builder who lands §6.11 also wire this one effect (the phone's Comments sheet opening itself from `pendingComment`/`pickedComment`), or is that its own, separately-scoped unit? This pass recommends the former (it is the one piece principle 27 names by name — "landing on the thread with its words in view" — and the cost is one conditional render, not a new mechanism), but does not decide the roadmap row.

**3. Mentions on the phone's comment fields — a real, unrecorded gap, not a disagreement.** No prior pass, and nothing in the approved §6.11, ever considered `@` mentioning on a phone. This pass found Figma's own mobile help page names `@`-mentioning as a real mobile-app control (source 1), and the desk's own `MentionField.tsx` is already reachable from `CommentCard.tsx`'s Reply field with no phone-specific rewrite needed (it is a plain React field component, not desktop-gated). **This is proposed in Part D as a design addition**, not left as a question — the evidence is one-directional (every product that documents mobile mentioning at all does it the same way desktop does) and the studio already has the component.

---

## Part D — The studio's own design

**Method.** Per principle 7, form follows convention; the studio's own mechanisms may extend where its shape needs it. Every screen below is the approved 2026-09-26 spec (`phone-design.md` §6.11, §6.15, §7.14) **confirmed** by this pass's grounding, with the small number of real deltas marked in the table at the end of this Part. Nothing here replaces a screen that already has a mock; this Part adds the two wires the grounding found missing (mentions, the email deep link opening the sheet) and restates one rule the approved spec left implicit (role limits on the Comments sheet itself).

### D1. Comments

**Screens, unchanged from the approved spec, confirmed:**

- **All of them** (mock 20): the top bar's comment count, or More ▸ Comments; a panel sheet titled "Comments"; "All types" pop-up (All types, Resolved), and in a shared project the segmented control "All comments · For you" beside it; rows of about 110px (author + time; the comment, two lines; the commented words in quotes); newest first. **Confirmed** against Figma's own sort/scope axes (date/unread, mine/resolved — Part A2) and against Word's iPad/iPhone review pane (Part A3, A7) — no product's shape argues against any element here.
- **A thread** (mock 21): a page pushed inside the sheet, the words lit above; the card (author, time, text, replies, a Reply field); "Resolve"/"Re-open" at the bar's trailing end; the thread's ⋯ (Edit, Delete, Link to comment); "Previous"/"Next" in a docked toolbar. **Confirmed** against Word's iPad/iPhone "Tap highlighted text to open the comment pane... tap one of the arrow buttons" (Part A3, A7) and against every product's own resolve mechanism (Part A6).
- **A new comment** (mock 22): select words, tap Comment on the bar; a sheet on the keyboard, "Cancel" leading, "Comment" last; the field grows a line at a time; the commented words stay washed above it. **Confirmed** against Word's iPad/iPhone selection-first shape (and its own double-tap variant, named in Part A5 as a real but non-conflicting alternative the studio does not need to adopt, since it already has a working selection-first route from the bar).

**Two additions this pass proposes, both filling named gaps, neither replacing a mocked element:**

1. **The Reply field, and the new-comment field, carry the desk's own `@` mention.** Typing `@` in either field (mock 21's Reply, mock 22's new comment) opens the desk's `MentionField`'s own matches list, sized to the sheet's width, exactly as it already renders on the desk (`apps/studio/src/pages/editor/MentionField.tsx`, already imported by `CommentCard.tsx`); a tap on a match inserts the name in the accent, precisely as `comments-in-a-document.md` row 22 already specifies for the desk. **No new component, no new word** — the mention list is a positioned popover over the field it belongs to, the same shape a phone's own on-screen-keyboard autocomplete bar already teaches every touch user to expect (predictive text sits directly above the key row it came from). Source: Figma's own mobile help page naming `@`-mention as a mobile control (Part A4); the desk's own component, already built.
2. **A comment-email or "Link to comment" URL, opened on a phone, brings the Comments sheet up on that thread by itself.** The `pendingComment` effect (EditorPage.tsx, already `isCompact`-aware) already lands the writer on the document (S4) with the right section scrolled into view and the comment "picked." The one addition: on a phone, "picked" now also opens the Comments sheet (mock 21's thread state) directly, instead of leaving the writer to find the comment through the top bar's count. This is the literal fulfilment of principle 27's "landing on the thread with its words in view" — not a new mechanism, the last conditional render on a mechanism that already exists (Part A1; owner's question 2).

**Restated, not new:** the Comments sheet obeys the same role limits as every other control on the phone (§6.9's "Ask to edit"; §6.16's "View only"/"Commenting" second line). A viewer's Reply field and Comment button are greyed with `roleLimits.ts`'s own sentence ("You can view this project but not comment on it."), exactly as the desk's `CommentAction`/`Tooltip` pair already renders it — restated here because §6.11 does not say it explicitly and a builder working from mocks alone could miss it (Part A12).

**Suggested edits:** not designed here. Owner's question 1.

### D2. Materials

**Screens, unchanged from the approved spec, confirmed against every product this pass reached, old and new:**

- **The list** (mock 61), **Add a material** (mock 62: From a file… · From a web address… · Paste text), **a material's own page** (mock 63: title renamed in place, the address as a link, the text at 17, the docked toolbar for a selection), **Sources and passages** (mock 64: SOURCES, KEYWORDS IN THIS SOURCE, LINKED PASSAGES, LINKED TO [n] SECTIONS), and **a material beside the writing** (mock 29, §6.15: a sheet over the page's lower half, the page live above, "Insert into the writing" on the docked toolbar). **Every element here is now confirmed by a wider set of products than the 2026-09-26 pass had**: the no-split rule by four phone products instead of three (Scrivener iOS added, Part B3); the one-click way back by a fourth product (LiquidText, Part B4) beside Zotero, the tree and the Inspector row; the file/photo/camera/web-address add flow by the honest absence of any competing mobile-specific mechanism in Obsidian's or Notion's own help centers (Part B1) — every product defers to the phone's own picker, which is exactly what §7.14 already does.

**No additions proposed.** This pass's fresh grounding on materials converges on the approved spec rather than finding a gap in it — the one genuinely new idea encountered (MarginNote's automatic "Title Link" re-surfacing, Part B5) is explicitly **not** adopted, because it contradicts the studio's own no-AI-matching principle, and is recorded in Part B5 for that reason, not left silently aside.

### D3. Where this proposal differs from the approved 2026-09-26 spec, and why

| Where | The approved spec (`phone-design.md`) | This pass's addition | Why |
|---|---|---|---|
| §6.4 (the bar on the keyboard), §6.11 (a thread, a new comment) | no mention of `@` anywhere in the document (grepped, confirmed absent) | the Reply field and the new-comment field carry the desk's own `MentionField` | Figma's own mobile help page names `@`-mention as a real mobile control (Part A4); principle 27 names "mentions" explicitly; the component already exists and needs no phone-specific rewrite |
| The `pendingComment` effect (`EditorPage.tsx`, code, not the spec document) | already sets `isCompact ? setPhoneScreen('document')` and picks the comment, but was written before §6.11's Comments sheet existed as a designed screen, so nothing yet opens that sheet from the picked state | on a phone, a picked comment also opens the Comments sheet at that thread | principle 27's own words, "landing on the thread with its words in view"; the mechanism already exists, only the last wire is missing (owner's question 2) |
| §6.11 (implicit only, via §6.9/§6.16 elsewhere) | role limits are stated for the document generally, not restated for the Comments sheet's own Reply/Comment controls | restated explicitly: a viewer's/commenter's Comments-sheet controls grey with `roleLimits.ts`'s own sentence | so a builder working from the mocks alone does not miss it (Part A12) |
| Nowhere in the spec | suggested edits have no phone form at all | left undesigned, named as owner's question 1 | no product reached, by either grounding pass, designs this for a phone; inventing one would be exactly the "don't invent shit" the owner's own ruling warns against (principle 27) |

Materials (§6.15, §7.14): **no differences found.** The approved spec already matches every product this pass reached.

---

## What was set aside

- Frame.io's and Final Draft Mobile's email/push-notification behaviour: not found in either pass; recorded honestly rather than guessed (Part A1).
- Word's and Figma's exact author/time card layout on a phone screen: no fetched page gave pixel or layout detail beyond what the corpus already holds from Docs and Pages; no gap found worth a design change (Part A9).
- MarginNote's and Final Draft Mobile's own pages could not be fetched directly this pass (a 403 on Final Draft's KB, and MarginNote's own site was reached only through a search engine's synthesis); both are flagged secondary at the point they are used, per the corpus's own honesty convention, and neither claim changes a design decision — both are cited only as evidence explicitly set aside (Part B5, Part A5).
- One screenshot was fetched and kept, for the one page whose own image URL was directly reachable: `phone-comments-and-materials-grounding-2026-09-27/word-mobile-mention-comment.png` (Microsoft's own screenshot of a Word mention-comment email, already cited by `comment-notification-emails.md` row 11 without a local copy). Every other citation in this file is a quoted sentence from the page read, matching how the rest of this corpus already grounds its findings — a screenshot was not chased for every product, because the text-quote convention already carries the evidentiary weight the brief asks for, and multiplying image fetches across fifteen products would not have changed any finding above.
