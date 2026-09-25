# Pattern and journey records

_A pattern record is an established UI pattern, its layout and its words, written down from published UI and UX sources on `TEMPLATE.md`; a journey record is the whole path a person takes through those surfaces, on `journeys/TEMPLATE.md` (ADR 0237). A surface that cites a record shows only its words, and `apps/studio/src/app/precedents.test.ts` checks it._

_A new record gets a row here in the commit that creates it, or the reachability guard in `apps/studio/src/app/records-reachability.test.ts` fails. The path in a row is relative to this folder. A record a later one replaces carries a one-line banner naming its successor, or moves to `../../../_archive/<date>/` with `git mv` (ADR 0241)._

_`Feeds` is the unit or ADR the record serves._

| File | Feeds | Date |
|---|---|---|
| [TEMPLATE.md](TEMPLATE.md) | 0237 | 2026-09-24 |
| [sign-in-with-an-emailed-code.md](sign-in-with-an-emailed-code.md) | C-1 0237 | 2026-09-24 |
| [sign-in-with-google.md](sign-in-with-google.md) | C-1 0237 | 2026-09-24 |
| [sign-in-when-an-app-works-signed-out.md](sign-in-when-an-app-works-signed-out.md) | C-1 0237 | 2026-09-24 |
| [first-time-name.md](first-time-name.md) | C-1 0237 | 2026-09-24 |
| [account-menu.md](account-menu.md) | C-1 0237 | 2026-09-24 |
| [account-settings.md](account-settings.md) | C-1 0237 | 2026-09-24 |
| [notification-settings.md](notification-settings.md) | C-1 0237 | 2026-09-24 |
| [a-problem-with-the-service.md](a-problem-with-the-service.md) | C-2 0237 | 2026-09-24 |
| [a-shared-item-in-the-file-list.md](a-shared-item-in-the-file-list.md) | S-12 0236 | 2026-09-25 |
| [deleting-a-shared-item.md](deleting-a-shared-item.md) | S-12 0236 | 2026-09-25 |
| [leaving-a-shared-item.md](leaving-a-shared-item.md) | S-12 0236 | 2026-09-25 |
| [access-ended.md](access-ended.md) | S-12 0236 | 2026-09-25 |
| [working-offline-on-a-shared-item.md](working-offline-on-a-shared-item.md) | S-12 0236 | 2026-09-25 |
| [restoring-a-deleted-page-inside-a-shared-item.md](restoring-a-deleted-page-inside-a-shared-item.md) | S-12 0236 | 2026-09-25 |
| [deleting-an-account-that-owns-shared-items.md](deleting-an-account-that-owns-shared-items.md) | S-12 0236 | 2026-09-25 |
| [a-link-visitor-without-an-account.md](a-link-visitor-without-an-account.md) | S-13 S-16 0237 | 2026-09-25 |
| [a-waiting-access-request.md](a-waiting-access-request.md) | S-13 S-16 0237 | 2026-09-25 |
| [faces-of-who-is-here.md](faces-of-who-is-here.md) | S-13 S-16 0237 | 2026-09-25 |
| [following-a-collaborator.md](following-a-collaborator.md) | S-13 S-16 0237 | 2026-09-25 |
| [transferring-ownership.md](transferring-ownership.md) | S-13 S-16 0237 | 2026-09-25 |
| [suggesting-edits.md](suggesting-edits.md) | S-17 0237 | 2026-09-25 |
| [version-history-in-a-document.md](version-history-in-a-document.md) | S-14 C-4 0237 | 2026-09-25 |
| [comment-notification-emails.md](comment-notification-emails.md) | S-15 0237 | 2026-09-25 |
| [mentioning-someone-without-access.md](mentioning-someone-without-access.md) | S-15 0237 | 2026-09-25 |
| [the-edit-menu.md](the-edit-menu.md) | 0237 | 2026-09-25 |
| [the-text-context-menu.md](the-text-context-menu.md) | C-4 0237 | 2026-09-25 |
| [comments-in-a-document.md](comments-in-a-document.md) | C-4 0237 | 2026-09-25 |
| [journeys/TEMPLATE.md](journeys/TEMPLATE.md) | 0237 | 2026-09-25 |
| [notices-that-pass.md](notices-that-pass.md) | C-4 0237 | 2026-09-25 |
| [the-invitation-email.md](the-invitation-email.md) | S-18 0236 | 2026-09-25 |
| [journeys/invited-by-email.md](journeys/invited-by-email.md) | S-18 0236 | 2026-09-25 |
| [journeys/receiving-and-working-from-a-brief.md](journeys/receiving-and-working-from-a-brief.md) | 0237 0026 | 2026-09-25 |
| [journeys/the-library.md](journeys/the-library.md) | 0237 | 2026-09-25 |
| [journeys/importing-older-writing.md](journeys/importing-older-writing.md) | 0237 | 2026-09-25 |
| [journeys/takes.md](journeys/takes.md) | 0237 | 2026-09-25 |
| [a-document-in-the-project-tree.md](a-document-in-the-project-tree.md) | C-4 0237 | 2026-09-25 |
| [a-section-in-the-project-tree.md](a-section-in-the-project-tree.md) | 0237 0242 | 2026-09-25 |
| [a-material-in-the-project-tree.md](a-material-in-the-project-tree.md) | C-4 0237 | 2026-09-25 |
| [a-panel-header.md](a-panel-header.md) | C-4 0237 | 2026-09-25 |
| [a-deliverable-in-the-list.md](a-deliverable-in-the-list.md) | C-4 0237 | 2026-09-25 |
| [the-brief-page.md](the-brief-page.md) | 0237 0026 | 2026-09-25 |
| [attaching-a-file.md](attaching-a-file.md) | 0237 0182 | 2026-09-25 |
| [an-attached-file-in-a-list.md](an-attached-file-in-a-list.md) | 0237 0182 | 2026-09-25 |
| [the-window-splitter.md](the-window-splitter.md) | 0237 0040 | 2026-09-25 |
| [the-reading-pane-beside-the-editor.md](the-reading-pane-beside-the-editor.md) | 0237 0040 | 2026-09-25 |
| [a-materials-own-page.md](a-materials-own-page.md) | 0237 0040 | 2026-09-25 |
| [adding-a-material.md](adding-a-material.md) | 0237 0040 | 2026-09-25 |
| [linking-a-passage-to-the-writing.md](linking-a-passage-to-the-writing.md) | 0237 0040 | 2026-09-25 |
| [journeys/adding-a-material.md](journeys/adding-a-material.md) | 0237 0040 | 2026-09-25 |
| [journeys/reading-a-material-beside-the-writing.md](journeys/reading-a-material-beside-the-writing.md) | 0237 0040 | 2026-09-25 |
| [journeys/linking-a-passage-and-the-way-back.md](journeys/linking-a-passage-and-the-way-back.md) | 0237 0040 | 2026-09-25 |
| [journeys/keywording-a-passage-and-using-it.md](journeys/keywording-a-passage-and-using-it.md) | 0237 0040 | 2026-09-25 |
| [journeys/removing-a-material.md](journeys/removing-a-material.md) | 0237 0040 | 2026-09-25 |
| [journeys/materials-at-the-hand-off.md](journeys/materials-at-the-hand-off.md) | 0237 0040 | 2026-09-25 |
| [a-documents-language-and-direction.md](a-documents-language-and-direction.md) | 0237 0183 | 2026-09-25 |
| [find-in-arabic-text.md](find-in-arabic-text.md) | 0237 0183 | 2026-09-25 |
| [journeys/writing-a-project-in-arabic.md](journeys/writing-a-project-in-arabic.md) | 0237 0183 | 2026-09-25 |
| [journeys/a-project-in-both-languages.md](journeys/a-project-in-both-languages.md) | 0237 0183 | 2026-09-25 |
| [a-section-heading-on-the-page.md](a-section-heading-on-the-page.md) | 0237 0242 | 2026-09-25 |
| [reordering-sections-by-drag.md](reordering-sections-by-drag.md) | 0237 0242 | 2026-09-25 |
| [split-and-join.md](split-and-join.md) | 0237 0242 | 2026-09-25 |
| [the-cuts-tray.md](the-cuts-tray.md) | 0237 0242 | 2026-09-25 |
| [journeys/working-with-sections.md](journeys/working-with-sections.md) | 0237 0242 | 2026-09-25 |
| [journeys/splitting-and-joining.md](journeys/splitting-and-joining.md) | 0237 0242 | 2026-09-25 |
| [typing-at-the-edge-of-formatted-text.md](typing-at-the-edge-of-formatted-text.md) | 0139 0035 | 2026-09-25 |
| [typing-at-the-edge-of-an-annotated-range.md](typing-at-the-edge-of-an-annotated-range.md) | 0139 0035 | 2026-09-25 |
| [stepping-out-of-a-mark.md](stepping-out-of-a-mark.md) | 0139 0035 | 2026-09-25 |
| [journeys/writing-around-annotated-words.md](journeys/writing-around-annotated-words.md) | 0139 0035 | 2026-09-25 |
