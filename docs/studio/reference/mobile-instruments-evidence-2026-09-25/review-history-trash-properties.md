# Reviewing, version history, trash, and page properties — on a phone and a tablet

**Model:** claude-sonnet-5 (Claude Sonnet 5)
**Date:** 2026-09-25

## The questions

1. Reviewing on a phone: Google Docs (Android and iPhone/iPad), Word mobile, Apple Pages, Notion mobile, Figma mobile as a reviewer.
2. Version history on a phone and a tablet: Google Docs mobile, Apple Pages, Word mobile, Notion mobile, Scrivener for iOS, Apple Notes, Ulysses iOS.
3. The trash on a phone: Notion mobile, Apple Notes, Scrivener for iOS, Google Drive mobile, Ulysses iOS, Pages/Files "Recently Deleted".
4. A page's properties on a phone: Notion mobile, Linear mobile, Apple Reminders/Things if quick.

Reused from the repo (read only, not re-fetched): `docs/studio/research/trash-and-version-history-patterns.md`, `docs/studio/research/comment-review-surfaces-and-add-flow.md`, `docs/studio/reference/patterns/version-history-in-a-document.md`, `docs/studio/reference/patterns/suggesting-edits.md` — these ground the DESKTOP job for comments, suggesting, version history and trash. This file is about the PHONE/TABLET job specifically: what changes, what's missing, what collapses, on the small screen.

---

## Question 2 — Version history on a phone and a tablet

### Google Docs mobile — version history is NOT in the app (both platforms, confirmed by direct quote)

Sources: [Find what's changed in a file — Android](https://support.google.com/docs/answer/190843?co=GENIE.Platform%3DAndroid&hl=en) and [— iPhone & iPad](https://support.google.com/docs/answer/190843?co=GENIE.Platform%3DiOS&hl=en), Google Docs Editors Help. Read 2026-09-25.

- **Both the Android tab and the iPhone & iPad tab of this same help article carry the identical instruction: "To see version history, open a document at docs.google.com on a computer."** This is a first-party, directly quoted statement that Google Docs' own mobile apps do **not** carry version history at all — a real, load-bearing platform gap, not an assumption. The iOS fetch specifically confirmed the page offers three platform tabs ("iPhone & iPad," "Android," "Computer") and **all of them funnel to this same "use a computer" instruction** rather than giving separate mobile steps.
- This is the single most load-bearing finding for the studio's own phone Versions instrument: the market's dominant document editor deliberately does not attempt version history on the phone screen at all.

### Apple Pages — restore an earlier version, iPad

Source: [Restore an earlier version of a document — iPad](https://support.apple.com/guide/pages-ipad/restore-an-earlier-version-of-a-document-tan7f1de6ec5/ipados), Apple Support Guide. Read 2026-09-25 (via reader proxy).

Steps, in order: open Pages → tap the Documents button (top-left, if a document is open) → tap **"Select"** at the top → tap the document (a checkmark appears) → tap **"Versions"** at the top → tap a previous version to select it → tap **"Preview"** → then one of: **"Save a Copy"** (saves the version as a new document), **"Restore"** (replaces the current version), or **"Close"** (returns without changes) → tap **"Done"**. That is **8 taps/screens** from the document list to a restore, working entirely from the document-browser level (Pages' "Select" a document card first), not from inside an open document.
- **No "Browse All Versions" label was found on iPad's page** — the button is named **"Versions,"** not "Browse All Versions." (Browse All Versions is the macOS Time Machine-style wording; iPad's own flow is a flat picker, not a Time-Machine-style spatial browse — a real, quoted difference worth carrying: the phone/tablet job trades the desktop's spatial "browse through time" metaphor for a flat list, same shape as Notion's and Google's own mobile-simplification pattern below.)

### Apple Pages — restore an earlier version, iPhone

Source: [Restore an earlier version of a document — iPhone](https://support.apple.com/guide/pages-iphone/restore-an-earlier-version-of-a-document-tan7f1de6ec5/ios), Apple Support Guide. Read 2026-09-25 (via reader proxy).

- Identical shape and wording to iPad's page: Documents button → **Select** → pick the document → **"the Versions button"** → pick a version → **Preview** → Save a Copy / Restore / Close → Done. Same **8 taps/screens**. No "Browse All Versions" label here either — confirms this is Mac-only wording, not an iPad-only simplification.

### Microsoft Word mobile — version history: not found in the first-party page checked

Source: [View previous versions of Office files](https://support.microsoft.com/en-us/office/collab-files/view-previous-versions-of-office-files), Microsoft Support. Read 2026-09-25. **This page covers only Microsoft 365 (desktop), Office 2016–2021 (desktop), macOS, and the web — no iPhone/iPad/Android section or tab exists on this page.** Unlike the Track Changes page (which did carry separate Word-for-iPad/Word-for-iPhone sections), this page does not. This reads as a genuine first-party silence rather than a confirmed absence of the feature — flagged, not confirmed either way (see Not found).

### Notion mobile — page history (a real, quoted, mobile-specific difference from desktop)

Source: [Delete & restore content](https://www.notion.com/help/duplicate-delete-and-restore-content), Notion Help Center. Read 2026-09-25 (via reader proxy, full text).

- **Quoted directly: "Version history works a bit differently on mobile that it does on the web or desktop."** [sic, Notion's own typo, "that" for "than"] followed by the mobile steps: **"1. Click the ••• icon at the top of your page. 2. Tap Version history. You'll see a full list of versions organized by time."**
- **Quoted directly: "Detailed version comparison isn't available on mobile."** — the side-by-side diff view desktop offers collapses, on mobile, to a flat time-ordered list a person taps into one at a time; no comparison mode.
- From that list: tap any version to view it, copy-paste content from it, or tap **Restore** to make it current.
- Retention window (same across platforms, not mobile-specific): 7 days (Free), 30 days (Plus), 90 days (Business), unlimited (Enterprise).

### Scrivener for iOS — Snapshots: not shipped (best available evidence, one source dated)

Sources: Scrivener's iOS Knowledge Base index (`scrivener.tenderapp.com/help/kb/ios`, read 2026-09-25) lists 14 articles, none named Snapshots or Trash. Its own FAQ article "Will All Desktop Features Be Added to Scrivener for iOS?" (read via reader proxy 2026-09-25, **undated in the fetched excerpt — likely an old article, since Scrivener for iOS first shipped in 2016**) states directly: **"there are no current plans to bring features such as Scrivenings, collections, keywords, snapshots or custom meta-data (to name but a few) to the iOS version."** Cross-checked against the App Store listing itself ([apps.apple.com/app/scrivener/id972387337](https://apps.apple.com/app/scrivener/id972387337), read 2026-09-25): its description and the version-history entries visible to the fetch (spanning "1.0 (July 2016) through version 1.2.4 (September 2023)") **contain no mention of Snapshots at any point** — a second, independent first-party source agreeing with the KB article. **Verdict: Snapshots are not part of Scrivener for iOS**, on two first-party sources, though the KB article itself is undated and may be stale in its exact wording (the underlying conclusion is corroborated by the App Store's own feature list and full version history, which is the stronger of the two sources).

### Apple Notes — no version history feature found

Source: the full Notes for Mac user guide table of contents (`support.apple.com/guide/notes/welcome/mac`, read 2026-09-25) — 34 linked articles enumerated in full; none is about version history, and no "see previous version" feature is named anywhere in the guide's own navigation. Apple Notes' only time-travel feature found in this pass is the Recently Deleted folder (a trash, not a version history — see Question 3). **Not found**, on a full table-of-contents read, not a guess.

### Ulysses iOS — no per-sheet "restore a previous version"; Backups is the nearest feature, and it is project-wide

Source: [Backups](https://help.ulysses.app/en_US/ulysses-manual-mac/backups), Ulysses Manual (Help Center). Read 2026-09-25. Also checked the full Guides index (`help.ulysses.app/en_US/guides`, read 2026-09-25) — every guide article title enumerated (30 titles across six sections); none is named "Version History" or "Restore a Previous Version."
- **On iPad/iPhone**, quoted in substance: open the library, tap the gear icon, select **Backup**, choose a backup, then use **"Restore to…"** on sheets, projects, or groups.
- This restores from a **periodic, whole-library backup snapshot**, not a per-edit or per-save version list the way Google Docs/Notion/Pages keep one — a real, structural difference worth carrying plainly: Ulysses' iOS "undo the far past" instrument is backup-restore, not version history.
- The manual's own text (per the fetch) does **not** explain how to reach a previous version of one single sheet directly on iOS, only whole-backup restoration — flagged as a gap in the sourced page itself, not assumed.



## Question 1 — Reviewing on a phone

### Google Docs — comments, Android

Source: [Use comments, action items, & emoji reactions — Android](https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DAndroid), Google Docs Editors Help. Read 2026-09-25.

- Add a comment: select the text, then **"Tap More... and then Add Comment"**, add the text, **"Tap Send"**. 3 taps + 1 typed field (not counting the initial text selection).
- Reply: **"At the bottom, tap Add a reply."** 1 tap + type + send (send button not quoted by the fetch; likely same Send).
- Resolve: **"Above the comment, tap Resolve."** 1 tap.
- The fetched excerpt does not state what a "View only" or "Comment only" person specifically can/cannot do, or the steps to open a shared document — not in this page's fetched section. Needs a further check (see below, the access-levels page).

### Google Docs — comments, iPhone & iPad

Source: [Use comments, action items, & emoji reactions — iPhone & iPad](https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DiOS), Google Docs Editors Help. Read 2026-09-25.

- Add a comment: select text, **"tap Add Comment"**, add text, **"Tap Done"**. Note: Android's page says the final tap is **Send**; iOS/iPadOS's says **Done** — a real, quoted per-platform wording difference.
- Reply: tap the commented text, **"Tap View comment"**, **"At the bottom of the comment, tap Reply"**, type, tap Done. 3 taps + type.
- Resolve: **"At the bottom of a comment, tap Resolve."** 1 tap.
- The fetched excerpt states no difference between iPhone and iPad for these steps — "instructions apply to both devices identically" per the page's own structure (both are covered by the one iOS-platform tab).

### Google Docs — Suggesting mode (accept/reject on the phone), Android

Source: [Suggest edits in Google Docs — Android](https://support.google.com/docs/answer/6033474?hl=en&co=GENIE.Platform%3DAndroid), Google Docs Editors Help. Read 2026-09-25.

- Turn on Suggesting: open the doc, **tap "More"**, **turn on "Suggest changes"**. Note this is a different UI shape from desktop's Editing/Suggesting/Viewing three-way switch (per the studio's own already-grounded `suggesting-edits.md`) — on Android it is a single toggle named **"Suggest changes"** inside the More menu, not a three-item mode picker.
- Make a suggestion: type/delete as normal once the toggle is on; **"tap Done"** when finished.
- Accept/reject: find the highlighted text, **tap "Suggestion"**, then **"Accept"** or **"Reject"**. 2 taps per suggestion (open the suggestion card, then the verdict).

### Google Docs — Suggesting mode, iPhone & iPad

Source: [Suggest edits in Google Docs — iPhone & iPad](https://support.google.com/docs/answer/6033474?hl=en&co=GENIE.Platform%3DiOS), Google Docs Editors Help. Read 2026-09-25.

- Turn on Suggesting: **tap "More"**, turn on **"Suggest changes"** — same shape and same words as Android (both collapse the desktop's three-way mode switch to one toggle named "Suggest changes").
- Accept/reject: **"Tap the highlighted text"**, then **"View comment"**, then **"Accept"** or **"Reject"**. 3 taps (one more than Android's fetched excerpt — Android's is 2, "tap Suggestion" then the verdict; iOS's is "tap the text" then "View comment" then the verdict — the extra step may be the same "open the card" step described with different granularity by the two pages, not necessarily a true difference; flagged, not resolved, since both come from the same help article's per-platform tab).

### Google Docs — asking for edit access from the phone

Source: [Can't edit a file — Android](https://support.google.com/docs/answer/6239515?hl=en&co=GENIE.Platform%3DAndroid), Google Docs Editors Help. Read 2026-09-25.

- **Quoted directly: "If you see 'View only' or 'Comment only,' open the file on a computer to request edit access."** And: **"You can only request edit access from a computer."**
- This is a hard platform gap, stated in the product's own help page: requesting edit access is **not possible from the phone app at all** — the person must switch to a computer. No button/step sequence exists on Android (or, by the same product's convention, iOS) for this action. This is a load-bearing finding for the studio's own phone reviewer instrument: Google Docs does not attempt an in-app "ask for access" flow on mobile.

### Microsoft Word mobile — comments and Track Changes

Source: search-engine synthesis of [Track changes in Word](https://support.microsoft.com/en-us/office/track-changes-in-word-197ba630-0f5f-4a8e-9a77-3712475e806a) and [Accept or reject tracked changes in Word](https://support.microsoft.com/en-us/word/accept-or-reject-tracked-changes-in-word) (Microsoft Support), plus HelpDeskGeek's "How To Track Changes in Word (Online, Mobile, and Desktop)" (**secondary**, no first-party per-device Word mobile help page found with the same per-platform tab structure Google's pages have). Read 2026-09-25.
- **iPad:** "Word for iPad fully supports the track changes tool. In the Review tab, you can toggle tracking on or off... Tapping an edit brings up options to accept, reject, or navigate to the next change." (HelpDeskGeek, secondary — not independently confirmed against a Microsoft first-party mobile-specific page in this pass.)
- **iPhone:** "You can turn on Track Changes from the Review section (often found under the '…' menu)... When you tap on a change, a small review pane appears at the bottom with buttons to accept, reject, and move between revisions." (HelpDeskGeek, secondary.)
- **Android:** the same secondary source says turning on Track Changes in Word for Android is "less straightforward," and suggests using TalkBack (the Android screen reader) to toggle it — this reads as a genuine gap/awkwardness in Word's own Android app, not confirmed first-party. Flagged, not confirmed — needs a first-party Microsoft mobile Word help page, not found in this pass (see Not found).
- This whole subsection is **secondary** until a first-party Microsoft page is found — see Not found.

### Apple Pages — comments on iPad

Source: [Add and print comments in Pages — iPad](https://support.apple.com/guide/pages-ipad/add-and-print-comments-tancde3b34f/ipados), Apple Support Guide. Read 2026-09-25.

- Add: select text/object/cell, tap the Insert button in the shortcut bar above the keyboard, then **tap "Comment"**, type, **tap "Done"**.
- Reply: tap the comment marker, **"Tap Reply at the bottom of the comment, type your reply, then tap Done."**
- Edit own reply: tap the Actions button beside the reply, **"tap Edit Reply, make your changes, then tap Done."**
- Delete own reply: Actions button, **"tap Delete Reply."**
- **There is no "Resolve."** The fetched page's own note: comments are removed by **deleting the whole conversation** ("Tap the comment marker, then tap Delete at the bottom of the conversation") — Pages has no resolve/reopen state, only delete. This is a real structural difference from Google Docs and Word, both of which resolve-and-keep.

### Apple Pages — comments on iPhone

Source: [Add and print comments in Pages — iPhone](https://support.apple.com/guide/pages-iphone/add-and-print-comments-tancde3b34f/ios), Apple Support Guide. Read 2026-09-25.

- Same shape as iPad: add via the "Show More Items" button then **"Comment"**, type, **"Done"**, then **"swipe down on the handle at the top of the comment to close it"** — an iPhone-specific closing gesture the iPad page's fetched excerpt did not mention (iPhone's smaller screen shows the comment as a bottom sheet with a drag handle; iPad's is inline).
- Reply/edit/delete: identical wording to iPad's page.
- Same finding: no resolve, only delete-the-conversation.

### Apple Pages — collaboration and permission levels on iPad

Source: [Collaborate on a shared Pages document — iPad](https://support.apple.com/guide/pages-ipad/collaborate-on-a-shared-document-tan6df85201f/ipados), Apple Support Guide. Read 2026-09-25.

- **"Edits you and others make to the document appear in real time. Cursors and selections of text and objects appear in different colors to indicate where others are currently editing."**
- **"Not all Pages features are available for a document that's shared with others."** — stated plainly but not itemized in the fetched excerpt.
- The fetched excerpt did not surface Track Changes or explicit "can view"/"can make changes" role wording on this specific page — found on separate Apple pages instead, quoted next.

### Apple Pages — Track Changes, iPad and iPhone (separate pages, identical wording)

Sources: [Track changes in Pages — iPad](https://support.apple.com/guide/pages-ipad/track-changes-tan2685b84ff/ipados) and [Track changes in Pages — iPhone](https://support.apple.com/guide/pages-iphone/track-changes-tan2685b84ff/ios), Apple Support Guide. Read 2026-09-25. Both pages carry the **same three steps, word for word**, for both devices — a real match, not a gap:

- Turn on: **"Tap [the More button] at the top of the screen."** → **"Tap Change Tracking, then turn Change Tracking on."** → **"Tap the document to close the controls."** 2 taps to the toggle, then a tap-away to dismiss the controls sheet.
- Accept/reject: **"Tap [the More button], tap Change Tracking, then tap Markup."** Then either **"Tap an instance of marked text, then tap Accept or Reject"** one at a time, or **"Turn off Change Tracking. A dialog asks if you want to accept or reject all changes"** — an all-at-once route folded into the OFF switch itself, a real structural difference from Google Docs/Word, which keep "accept all"/"reject all" as their own separate command inside the review surface rather than tied to turning tracking off.

### Apple Pages — access levels and permission options, iPad

Source: [Invite others to collaborate in Pages — iPad](https://support.apple.com/guide/pages-ipad/tan1b320e5a8/ipados), Apple Support Guide. Read 2026-09-25.

- Access levels: **"Only invited people: Only people you invite who sign in to their Apple Account can open the document."** / **"Anyone with the link: Anyone who has the link to the shared document can tap or click the link to open the document."**
- Permission options — Pages has only **two** roles, not three: **"Can make changes: People can edit, print, and download the shared document."** / **"View only: People can view, print, and download the shared document, but not edit it."** There is **no separate "comment only" role** named on this page — a real difference from Google Docs (View/Comment/Edit) and Notion (Full access/Can edit/Can comment/Can view/No access): Pages' own model is two-tier, and (per the comments page read above) a "View only" collaborator's ability to comment was not itemized as blocked, since Pages' comment feature is not gated by this permission page's own wording in the fetched excerpt — flagged, not confirmed either way (see Not found).

### Notion mobile — comments and permissions

Source: [Notion workspaces on mobile](https://www.notion.com/help/workspaces-on-mobile), Notion Help Center. Read 2026-09-25.

- Sharing/permission levels, quoted: **"Full access, Can edit, Can comment, Can view or No access"** — the same five-level vocabulary as desktop, assignable from the mobile share sheet.
- The fetched excerpt is thin on the comment ADD flow itself on mobile specifically (see the desktop-grounded `comment-review-surfaces-and-add-flow.md` for Docs' own selection-first pattern that Notion mirrors); confirms mobile settings are **reduced** versus desktop ("Many more Notion settings are available on desktop. We've slimmed these down").
- Notable mobile-only control found in passing: **"Rage Shake"** on Android, shake the phone to report a bug — not relevant to reviewing, noted under Found along the way.

### Correction/addition — Microsoft Word mobile, first-party, with exact per-device sections

Source: [Track changes in Word](https://support.microsoft.com/en-us/office/track-changes-in-word-197ba630-0f5f-4a8e-9a77-3712475e806a), Microsoft Support. Read 2026-09-25. **This single page carries its own platform tabs: Windows, Web, macOS, Office for iOS, Word for iPad (its own detailed section), Word for iPhone (its own detailed section). No Android tab or section exists on this page at all** — confirms the secondary HelpDeskGeek claim above that Android Track Changes is awkward/undocumented; there is no first-party Microsoft page found in this pass covering Word-for-Android Track Changes by name (see Not found).

- **Word for iPad — turn on:** **"Tap the Review tab. Tap the Track changes and Markup options button... Tap Track Changes, then choose For Everyone or Just Mine."** (3 taps to the toggle, plus the For Everyone/Just Mine choice — this "whose changes to track" choice is Word's own, with no equivalent named in Google Docs' or Pages' pages read in this pass.)
- **Word for iPad — accept:** **"Tap twice on a change in the document to select it. On the Review tab, tap the Changes button, then tap Accept"**, with **"Accept & Move to Next"** or **"Accept All"** as further options. Reject is the same shape with Reject.
- **Word for iPhone — turn on:** **"Tap the edit button to open the ribbon. Tap Home, then tap Review. Scroll to Track Changes, then turn the toggle on or off."** A different route from iPad's (iPhone must first open the ribbon via an edit button, then navigate Home → Review — an extra screen/step the iPad version does not need, because iPad shows the Review tab directly).
- **Word for iPhone — accept/reject:** **"Tap twice on a change in the document to select it. On the Review tab, tap Accept"** or **Reject**, each with its own dropdown of options.
- Also confirmed on this same page: **"Comments are no longer part of the Track Changes function"** — stated in the Windows section, i.e., Word now treats comments and tracked changes as two separate systems (relevant background for the studio's own comments-vs-suggestions separation).

### Figma mobile — as a comment-only reviewer

Source: [Guide to the Figma mobile app](https://help.figma.com/hc/en-us/articles/1500007537281-Guide-to-the-Figma-mobile-app), Figma Help Center. Read 2026-09-25.

- **"Anyone with at least `can view` access can view and leave comments on files, boards, slide decks, and prototypes."** — so on the phone, view-only already implies comment-capable in Figma's own model (a real difference from Google Docs, whose View-only role is comment-free by design, per the desktop pattern record's own three-role table).
- **"It's not possible to edit Figma Design files or Figma Slides decks using the mobile app"** — editing is blocked on mobile regardless of role; the mobile app is reviewer/commenter-only by construction, even for an Editor-role account.

---

## Question 3 — The trash on a phone

### Notion mobile — Trash

Source: [Delete & restore content](https://www.notion.com/help/duplicate-delete-and-restore-content), Notion Help Center. Read 2026-09-25 (via reader proxy, full text; same page as Question 2's Notion entry).

- **Entry point, quoted: "On both iOS and Android, Trash is located in the ••• menu in the top left of the sidebar."** One fixed entry point, same wording for both mobile platforms.
- Inside: a flat list of deleted pages, **searchable**, filterable by last editor/original location/teamspace; a page opens to show its contents but **cannot be edited while in Trash without restoring first**; each row carries a **Restore** action and a **permanently delete** action.
- Retention before permanent purge is plan-dependent (7/30/90 days/unlimited), same figures as Question 2's version-history retention on this same page — Notion uses one retention-by-plan table for both trash and version history.

### Apple Notes — "Recently Deleted" on iPhone

Source: [Delete and recover notes](https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/ios), Apple Support Guide, iPhone User Guide. Read 2026-09-25 (via reader proxy).

- Find: open Notes, **"In the folder list, tap 'Recently Deleted.'"** 1 tap once the folder list is visible.
- Restore: **"Swipe left on the note, then tap 'Move.'"** Then move the note to a new or existing folder. A swipe gesture, not a menu — a real difference from every other trash surveyed in this pass, all of which use a tap-a-button restore, not a swipe.
- Permanently delete: **"Swipe left on the note, tap 'Delete,' then tap 'Delete Note.'"**
- Retention, quoted: **"30 days before being permanently removed"** from the device and iCloud — same 30-day figure as Google Drive and Files/iCloud Drive below; a real cross-Apple-product convention, not this pass's own guess.

### Scrivener for iOS — Binder Trash: not found in this pass's first-party sources

Searches tried: the 14-article iOS Knowledge Base index (`scrivener.tenderapp.com/help/kb/ios`, no article named Trash or Binder Trash); the App Store listing's description and visible reviews (`apps.apple.com/app/scrivener/id972387337`, one mention of "binder" as the navigation sidebar, no mention of a Trash feature). **Not found** — Scrivener's desktop Binder does have a Trash folder (well-known, cross-platform project format), so its absence from iOS documentation more likely reflects thin iOS-specific docs than a missing feature, but this pass found no first-party page confirming iOS Binder Trash steps, wording, or even its existence on the phone. Flagged, not guessed.

### Google Drive mobile — Trash (Android and iPhone/iPad, same wording both platforms)

Sources: [Delete or trash Docs, Sheets, or Slides files](https://support.google.com/drive/answer/2375102) with `co=GENIE.Platform%3DAndroid` and `%3DiOS`; [Recover a deleted file](https://support.google.com/drive/answer/1716222) with the same two platform params. Google Drive Help. Read 2026-09-25. **Both platforms carry identical wording** on both pages — a real cross-platform match, not separately worded like Word's iPad/iPhone split.

- Find: **"In the upper left, tap Menu"** → **"Trash."** 2 taps.
- Restore: **"Next to the file you want to recover, tap Menu"** (the three-dot/more icon on the row) → **"Restore."** 2 taps per file.
- Permanently delete one file: **"Next to the file you want to permanently delete, tap More"** → **"Delete forever."**
- Empty everything: **"In the upper left, tap Menu"** → **"Tap Trash"** → (after checking nothing needed remains) **"In the top right, tap More"** → **"Tap Empty trash."**
- Retention, quoted from the same corpus: **"anyone you shared the file with loses access when you permanently delete it"**, and files in Trash **auto-delete after 30 days** if not removed manually first — same 30-day figure as Apple Notes and Files below.

### Ulysses iOS — Trash

Source: [Sheets & Groups](https://help.ulysses.app/en_US/the-library/567894-sheets-groups), Ulysses Manual. Read 2026-09-25 (via reader proxy).

- Delete (move to trash): **"On iOS, touch and hold the sheet or group, then select Move to Trash."** A long-press-then-menu gesture, not a swipe (Apple Notes) or a three-dot row menu (Drive/Notion).
- Empty trash: **"press and hold the Trash and select Empty Trash."** Same long-press convention applied to the Trash group itself.
- **Restoring a sheet FROM Trash back to a group was not found in the fetched text** — the manual's own words for iOS cover only deletion and permanent emptying, not the reverse action; the studio's own convention (a Restore action on the row) has no confirmed Ulysses-iOS wording to cite. Flagged as a real gap in the sourced page, not assumed to be missing from the app itself.

### Apple Files app — "Recently Deleted" on iPhone and iPad (near-identical, one wording difference)

Source: [Delete files or recover deleted files in the Files app on iPhone](https://support.apple.com/en-us/104953), Apple Support. Read 2026-09-25. This single page gives **both** iPhone and iPad steps side by side.

- **iPhone:** open Files, **"tap the Browse tab"** → **"Under Locations, tap Recently Deleted"** → **"Tap the More button, then tap Select"** → select files → **"tap Recover."** 4 taps/screens to a batch recover (plus the per-file taps to select).
- **iPad:** open Files → **"Under Locations in the sidebar, tap Recently Deleted"** (no separate Browse tab — the sidebar is always visible, one fewer step than iPhone) → **"Tap the More button, then tap Select"** → select → **"tap Recover."** 3 taps/screens — **one step shorter than iPhone's own flow**, because iPad's persistent sidebar removes the need for a Browse-tab switch first. A real, quoted, per-device step-count difference.
- **Single-file recovery, both devices: "Touch and hold the file, then tap Recover."** A long-press shortcut that skips the Select-mode flow entirely — the fastest path for one file.
- Retention, quoted: **"After 30 days, your files are permanently deleted."** And once removed from Recently Deleted directly: **"deleted immediately and are not recoverable."** Same 30-day figure as Apple Notes and Google Drive.

---

## Question 4 — A page's properties on a phone

### Notion mobile — page properties

Source: [Customize database layouts in Notion](https://www.notion.com/help/layouts), Notion Help Center. Read 2026-09-25 (via reader proxy).

- The top of an open page/database item shows **"A Heading with the name of your page and room to pin specific properties"** — a person can **"pin up to 15 properties"** to that heading area.
- **Overflow behaviour, quoted exactly: "When you pin more properties than fit on screen, they appear in a horizontal scroller."** This is Notion's own CURRENT first-party wording (this "Layouts" page describes the present-day heading/pin model). A horizontal scroller is a real, quoted, phone-shaped answer to "what happens when there are more properties than fit" — distinct from a vertical "N more properties, tap to expand" pattern.
- **Mobile-specific, quoted exactly: "While you can view layouts on mobile, you'll only get the full layout builder experience on desktop or web."** Viewing and using properties works on the phone; designing/rearranging the property layout itself does not.
- **Secondary, older signal (not first-party, flagged as such):** a Reddit thread titled "Is there any way to hide the 'X more properties' button?" (`reddit.com/r/Notion/comments/10v1gix`, undated, read via search-result snippet only, not the full thread) describes an older or alternate Notion UI pattern — a literal **"X more properties"** collapse button — that this pass's first-party page (`layouts`, the pin/scroller model) does not itself use. The two may describe different Notion UI generations or different page types (a plain page's inline properties list versus a database-layout heading); **not resolved**, both noted.

### Linear mobile — issue properties: not confirmed in first-party text

Searches tried: `linear.app/docs` sidebar index (an "Issue properties" nav entry exists, linking to `linear.app/docs/issue-properties`, but every fetch of that URL — direct and via the reader proxy, twice, with a cache-busting query param — returned a **different page's content, about due dates**, not issue properties; this reads as either a broken/renamed doc slug or a proxy-caching fault, not confirmed either way); `linear.app/mobile` (the product marketing page — mentions "Discuss and update issue details on the fly" but does not itemize status/assignee/labels/priority placement on screen); `linear.app/changelog/2024-09-19-introducing-linear-mobile` (the launch announcement — no screen-layout detail); the App Store listing `apps.apple.com/us/app/linear-mobile/id1645587184` (no itemized property-layout description in the app's own text; one user review, secondary and not authoritative, praised being able to "assign values" to an issue on mobile but criticized the app for lacking "inline editing" and a board-view layout switch). **Not found**, on a genuine first-party text basis — this would need a direct look at the app itself (screenshot/screen-reading) to answer properly, which this evidence-only pass does not do.

### Apple Reminders / Things — not pursued in depth (time-boxed, per the brief's "if quick")

One attempted fetch (`support.apple.com/guide/reminders/add-details-to-a-reminder-icl1acf9016d/ios`) 404'd; no second attempt was made, per the brief's own "if quick" scoping for this sub-item relative to the pass's other three, better-sourced questions. **Not found** — one search tried, not pursued further.

---

## Not found (full list)

- Google Docs — what a "View only" / "Comment only" person specifically can/cannot do (the exact role-permission wording), and the steps to open a shared document from the phone's own perspective (e.g., from a share notification or a Drive list) — the comments/suggesting help pages read in this pass documented the ACT of commenting/suggesting once inside a file, not the role gate or the open-a-shared-file entry path. Searches tried: `support.google.com/docs/answer/65129` (both platform tabs), `support.google.com/docs/answer/6033474` (both platform tabs). A further page (Google's own role-definition page, cited already in the studio's desktop-grounded `suggesting-edits.md` as `support.google.com/docs/answer/16722399`) was not re-fetched for its mobile tab in this pass — flagged as a likely quick win for a follow-up pass, not fetched here to stay inside this pass's own question list.
- Microsoft Word for Android — Track Changes: no first-party Microsoft page found with an Android-specific section (the one page found with per-device sections, `track-changes-in-word-197ba630-...`, has Windows/Web/macOS/Office-for-iOS/Word-for-iPad/Word-for-iPhone tabs and no Android tab at all). Secondary source only (HelpDeskGeek, via TalkBack).
- Apple Pages — whether a "View only" collaborator can add a comment (Pages' own two-tier permission page, `tan1b320e5a8`, names only "Can make changes"/"View only" and does not itemize comment ability against either tier in the fetched excerpt).
- Microsoft Word for iPad/iPhone — comments specifically (as opposed to Track Changes, which is well documented): not separately fetched in this pass; the Track Changes page's own note ("Comments are no longer part of the Track Changes function") implies a separate comments surface exists on mobile, but its own steps were not sourced here.
- Apple Pages iPad/iPhone — no "Browse All Versions" label found on either device's restore-a-version page; only "Versions" (iPad) or "the Versions button" (iPhone). This is a confirmed absence in the two pages read, not a failed search — noted under Question 2 as a real difference from the macOS wording implied by the prompt.
- Scrivener for iOS — Binder Trash (see Question 3's own subsection for the searches tried).
- Ulysses iOS — the words/steps for restoring a sheet FROM Trash back into a group (see Question 3's own subsection).
- Microsoft Word mobile — version history: no first-party per-device (iPhone/iPad/Android) section found on the one Microsoft page checked (`collab-files/view-previous-versions-of-office-files`); unlike the Track Changes page, this page carries no mobile tabs at all.
- Linear mobile — issue-property screen layout (see Question 4's own subsection; the official docs page for this exact topic returned mismatched/cached content on every attempt).
- Apple Reminders / Things — properties on the phone (one search tried, not pursued further, time-boxed per the brief).
- A first-party Apple page separately confirming whether Pages on iPad/iPhone gates commenting by the "Can make changes"/"View only" permission tier (see above; same gap as the Pages line above, restated here for Question 1's own scope).

## Found along the way

- **Google Docs mobile cannot request edit access at all** — the phone app itself sends the person to a computer ("You can only request edit access from a computer"), a hard, quoted, first-party platform gap that speaks directly to the studio's own phone-reviewer instrument design.
- **Word's iPad and iPhone Track Changes flows differ in more than just labels** — iPad reaches the Review tab directly; iPhone must first "tap the edit button to open the ribbon" then navigate Home → Review, one extra screen iPad does not need.
- **Word's own accept/reject gesture is "tap twice on a change to select it"** on both iPad and iPhone — a double-tap-to-select convention not seen in any other product surveyed in this pass (Docs, Pages, and Notion all use a single tap to open a card/menu first).
- **Pages has no resolve state for comments at all, only delete** — confirmed on both iPad and iPhone pages, in contrast with Docs, Word, and Notion, all of which resolve-and-keep.
- **Pages folds "accept all"/"reject all" into the act of turning Change Tracking off**, rather than keeping it as its own separate command the way Docs' Review-suggested-edits box and Word's Changes-button dropdown do.
- **Figma's mobile app treats View-only as already comment-capable** — a real difference from Docs' and Pages' models, where View and Comment are two separate tiers.
- **The 30-day retention figure recurs three separate times across three unrelated first-party sources** (Apple Notes' Recently Deleted, Apple's Files/iCloud Drive Recently Deleted, and Google Drive's Trash) — worth citing as a real cross-product convention if the studio's own trash needs a retention number, per the desktop-grounded `trash-and-version-history-patterns.md`'s own note that the studio currently proposes no auto-purge at all.
- **iPad consistently shaves one step off iPhone's equivalent flow** wherever the two are separately documented (Files' Recently Deleted: iPad skips the Browse-tab switch because its sidebar is always present; Word's Track Changes: iPad reaches Review directly, iPhone detours through an edit-button-then-ribbon step) — a recurring, quoted pattern of "the tablet's persistent chrome removes a step the phone's own hidden chrome needs," worth naming plainly for the studio's own phone-vs-tablet instrument design.
- **Notion's own current Trash and current Version-history share one retention table** (7/30/90/unlimited by plan) — a real, quoted, single-source-of-truth pattern for a product that ships both features together, relevant if the studio's own Trash and Versions end up sharing a retention policy too.
