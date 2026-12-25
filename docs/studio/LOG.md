# Log

One line per landed unit, deviation or correction, oldest first.
When this file passes its byte budget its oldest lines move verbatim to `reference/log-<YYYY-MM>.md` in the same commit.
Row is the roadmap row the unit belonged to; Kind is landed, deviated, absorbed, fixed, records, refused or ruled; Commit is the landing commit. A line written inside its own landing commit carries `—`, and `git log --diff-filter=A -- docs/studio/decisions/<ADR>*` finds the hash.
August 2026 is in [`reference/log-2026-08.md`](reference/log-2026-08.md). September 2026 from 2026-09-02 is in [`reference/log-2026-09.md`](reference/log-2026-09.md). October 2026 is in [`reference/log-2026-10.md`](reference/log-2026-10.md). December 2026 to 2026-12-24 is in [`reference/log-2026-12.md`](reference/log-2026-12.md).

| Date | Row | Kind | What | ADR | Commit |
|---|---|---|---|---|---|
| 2026-12-25 | P34-voice | landed | VD-17, words to check, the last unit of the video type's depth phase. A fifth row on the constraints rack in Craft lists words the writer wants looked at, and why; Review writing shows each place with the writer's own reason, and offers no replacement. Copy rules from another project… brings both kinds of rule in, in one step to undo. Wording rules is a working-notes file in a video's Hand off, off until ticked. No protocol change. The Craft tab leaves `every JS chunk`, 495.7 to 484.5 kB. | 0257 0227 0129 | — |
| 2026-12-25 | P34-docx | fix | The constraints rack's credits say where each constraint comes from and nothing more, and its rows say project where they said job. | 0222 | — |
| 2026-12-25 | P34-docx | fix | In Safari, closing a window gives the keyboard back to the button that opened it, where the button stands in a panel that scrolls. | 0189 | — |
| 2026-12-25 | — | fixed | In an Arabic document a line with no letters stands on the right: an empty title and its badges, an empty paragraph, a number alone, and Add section at the foot. | 0242 | — |
| 2026-12-25 | — | fixed | An Arabic project's brief, teaser, comments list and every list's own download are in Arabic, by the folder's own rule. An English campaign brief says its set answers in words, not ids. | 0243 | — |
| 2026-12-25 | — | fixed | The interface's dates are in English whatever the browser's language, from one home (`shared/when.ts`), which also holds the one `relativeTime`. | 0243 | — |
| 2026-12-25 | — | fixed | Link to comment, a shared project's Copy link, a material's file and every act whose code could not be fetched say so when they fail. | 0237 | — |
| 2026-12-25 | — | fixed | On a phone, Review writing leaves a kind's page when its last finding goes, and a notice stands over whatever bar is at the foot of the screen. | 0247 | — |
| 2026-12-25 | — | fixed | A greyed control no longer lights up under the pointer. | 0236 | — |
| 2026-12-25 | — | fixed | The menus and lists call the open document by its own type's word: a web page, an ad, a short. | 0002 | — |
| 2026-12-25 | — | fixed | Enter at the end of a translation's row, or above its first word, starts a line there; it did nothing in every row but the last. | 0053 | — |
| 2026-12-25 | — | fixed | Room for the eight above: the Preview's drawings come with the Preview, and the editor's focus rings are one rule. The start and the CSS keep their limits. | 0129 | — |
| 2026-12-25 | — | fixed | Ten of the fourteen package warnings, all in build and test tools. The four on Astro stay: its patched releases need Node 22.23.4 and this Mac has 22.23.1, and neither fault reaches a site of plain files. | — | — |
| 2026-12-25 | C2 | records | The web page's own instruments designed, with twelve drawings; the build waits for the owner's go (A31). | 0210 | — |
| 2026-12-25 | — | fixed | "Keywords" above an Arabic document stands at the right, where the writing starts. | 0242 | — |
| 2026-12-25 | L8 | records | The podcast's first release drawn screen by screen and cut into nine commits. Three lines of ADR 0238 corrected: ideas, questions and guests are documents of the show, a typed episode number is kept, a break is a part. | 0238 0239 | — |
| 2026-12-25 | — | fixed | On a phone, a tap in the empty space after a short Arabic line puts the caret at that line, no longer in the part below. In the margin beside a heading, the caret goes to the heading. | 0003 0247 | — |
| 2026-12-25 | — | fixed | The Brief on a desk is filled from a file by one button in the studio’s own form, "Fill from a file…", as on a phone. It was the browser’s file field and a second button. | 0182 0237 | — |
| 2026-12-25 | L8 | landed | P-1a: a podcast project opens with its own tree, Brief and Formats; its data and the Campaign’s load with a project of the kind, not at the start. Not offered yet. | 0238 0129 | — |
| 2026-12-25 | L8 | landed | P-1b: a part of an episode says how it is said and how long it is given, and the episode’s length is the sum. Not offered yet. | 0238 0129 | — |
| 2026-12-25 | L8 | landed | P-1c: a podcast opens on Episodes, its season in one table to order, number and set stages in; on a phone the next three, then all. A project file now keeps why a document is in a sequence, which it lost. | 0238 0205 | — |
| 2026-12-25 | L8 | landed | P-1d: New episode from the show’s template or from an idea, in Interview, Conversation or Solo. A part whose words the template changed since is offered them in the Inspector, the first surface of ADR 0149’s link. P-1c’s rows stay where a finger drops them on a tablet. | 0238 0149 | — |
| 2026-12-25 | — | fixed | In a Campaign, a reason typed quickly on an email that is not open keeps every letter. The field showed only what was saved, so letters were dropped or put at the end. Changes to a document that is not open are now saved in turn, a sentence in two or three saves and not one a letter. | 0205 0238 | — |
| 2026-12-25 | L8 | landed | P-3a: a break and a sponsor’s read are added from Insert, what the sponsor asked for is ticked as it is written, and a sound cue stands over a part’s words. Not offered yet. | 0238 0129 | — |
| 2026-12-25 | L8 | landed | P-2a: an interview’s questions are numbered on the page, never in its text. The show’s questions stand beside the episode, go in by a press or a drag, and say where each was asked; one written here is kept with them. | 0238 0257 | — |
| 2026-12-25 | — | fixed | A double-click in the blank beside the end of a line selects its last word. It selected the break after it, so the next letter typed joined the next paragraph, or the next part’s title and words, to this one. | 0003 | — |
| 2026-12-25 | L8 | landed | P-3b: the run of show, every part with its start and length, the end against the target, and what goes first when it runs long; dragged, typed and cut there on the page’s own parts, on the desk, a tablet and a phone. In a shared project a part someone moves now takes with it what another person is typing there. Not offered yet. | 0238 0236 0129 | — |
| 2026-12-26 | L8 | landed | P-2b: a guest is chosen in an episode’s rows or made there, their page stands beside the episode, and a line of it goes in as a topic. The guest’s sheet has the topics’ titles and what every guest is told, and nothing else, printed, in Word or as a page sent. A new page keeps the name typed for it, and a question put in from a topic’s title goes into that topic. | 0238 0129 0235 | — |
