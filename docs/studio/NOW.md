# NOW — where this is going, where it stands, what is next

> The hook prints this file whole at every session start, with the last ten lines of
> [`LOG.md`](LOG.md), HEAD, the tree state and the owner-queue titles (ADR 0221). §1 is
> the owner's text: a session never edits it. §2 and §3 are kept true by whoever lands a
> unit, in the same commit. What left this window is verbatim in
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) and
> [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md). The budget is
> 12,000 bytes (`records.test.ts`); order and state per row are in
> [`roadmap.md`](roadmap.md), never here.

## 1. The destination

_Assembled 2026-09-02 from the owner's own statements: the Charter (2026-08-12), the live
site's opening line (approved 2026-08-31), and the owner directives recorded in CLAUDE.md.
The owner corrects this text. Nobody else changes it._

Katib Studio is a bilingual, multi-format writing studio. A writer who works in Arabic,
English, or both starts from a brief and raw material, writes on one continuous page, and
the studio derives everything the work needs from the writing itself: the other formats of
the same piece, its structure and timing, and the package the next person needs to take it
on. Each project type ends where its writing's job ends. It feels like software people
already know how to use. Nothing is invented and nothing is scored; craft aids, and any AI
if it ever comes, stay optional, pulled by the writer, after the writing. The work stays on
the writer's own machine.

It is for a broad audience of creators, not for one person. The YouTube video is the first
project type and the proof, never the product. The Charter names the formats: long video,
short, newsletter, social thread, article, and more. The studio is the studio when a writer
can start any of those as its own project, in either language, on a desk or a phone, and
hand it off with that type's own deliverables. The public site is the proof of the craft
and says exactly this. Real creators using it is the destination.

## 2. Where the studio stands against it (2026-09-11)

| Named in the Charter | Format as data | Own project type | Own hand-off deliverables |
|---|---|---|---|
| Long video | yes | yes, "YouTube video" | yes |
| Short | yes | no; a document inside a video project (ADR 0135) | the video's, less Shorts to cut |
| Newsletter | yes | no; the email surface of the Campaign (ADR 0202, ADR 0205) | Translations and Hand off (ADR 0169) |
| Social thread | yes | no; derived from a script or a Message | Translations and Hand off (ADR 0169) |
| Article | yes | no; derived from a script or a Message | Translations and Hand off (ADR 0169) |
| Campaign (Message) | yes | yes, "Campaign" (ADR 0158) | yes, the copy deck |

A capability is offered where what it needs and what the Format is meet, declared on the
Format (ADR 0169), and the three derived Formats name both job kinds' sets, so one document
hands off under whichever job it sits in (ADR 0158).

Done and live: the video type end to end in both languages with its hand-off packet; data
safety, deploy, accessibility, performance and memory; the identity; app.katibstudio.com
and katibstudio.com; a Word draft in as well as out (ADR 0179) and a brief from a file
(ADR 0182). The Campaign type has its data half: the Message, the ad set, the landing page,
the web page, the naming sheet, the strings sheet, the line sheet, the sales page and the
email sequence (ADRs 0158 to 0216), and Arabic delivery headings (ADR 0219). The studio
around the copywriter, six instruments the writer operates on that data, landed 2026-09-11
to 12 (ADR 0223 to 0232). The ad set is whole: its slots, caps and the two cards the
writer reads it through (ADR 0206, ADR 0233). The asset surfaces C2 to C7 still carry
`deviated` rows with what remains. Full gate green at HEAD; read HEAD from `git log`,
never from here.

## 3. The active unit

**`T1`, writing together (roadmap rank 8, ADR 0234, ADR 0235), reopened on 2026-09-23 by the owner's
ruling.** What has landed and is live: a writer hands out an invitation and up to four people write
with them at once through share.katibstudio.com, which cannot read the writing (T1-1 to T1-5, walked
on the deployed app); the server side of the reader's link (L-1). What the owner overturned on
seeing it: the guest got screens of their own, an arrival screen, a page and an ended screen. The
ruling: the guest opens the same studio, no new template or view (ADR 0235 §5). What is left, in
order: T1-6, the guest lands in the same studio with the writer's project, grounded first in one
pass, then built and walked in two tabs; then `road-0b`, the reader's link in the studio (L-2, brief
on disk at `reference/readers-link-brief-l-2-2026-09-23.md`, unstarted; L-3 the comments back; L-4
the runbook and the walk); then C2 resumes. The unit table is ADR 0235 §6. The owner's order for
the next session, given 2026-09-23: before it does anything, its first message tells the owner what
has landed, what is left and what it will do first, and waits for the owner's word. Builders are
subagents from pinned briefs; the main session reviews, runs the gate, commits and deploys. Stop
line for T1-6: a guest opens the invitation and lands in the same studio with the writer's project,
writes live, and their browser holds nothing after the tab closes, walked on the deployed app.
§1's last sentence still waits on the owner's wording (A21).

**Paused behind both links: C2, the web page, the Section-Stack (roadmap rank 10, ADR 0202, ADR 0210).** The five
typed sections and the paginated page shipped (ADR 0210); the row is `deviated` until the
responsive page frame lands, the instrument part 5 I3 names. One ADR and one commit,
grounded first (ADR 0222 §5), declared through the frame seam ADR 0233 built, walked in a
fresh tab. C1 landed on 2026-09-12 (ADR 0233): the search result card and the feed card as
pack-declared frames the Preview lens draws, Google's caps read first-hand; what its walk
left open is in ADR 0233's limits. C0 landed on 2026-09-12 with all six instruments
(ADR 0223 to 0232), each walked; what its walks left open is in ADR 0230's limits (the exact
link's re-anchor after an edit beside or over a linked phrase) and in the live-Message
walkthrough (steps 19 to 21). A24's eleven lines were ruled in
ADR 0223 §3 under "you recommend and continue"; the owner overturns any by a line there.
Two owner calls stay open in ADR 0221 §4: the native mobile shell of ADR 0110 against the
phone wall of ADR 0150, and whether `reference/visual-identity-concepts-2026-08-27.md` is
queued or closed.
