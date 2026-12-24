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
if it ever comes, stay optional, pulled by the writer, after the writing. The work stays with
the writer: on their own device, and on their account once they sign in.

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

**`VD`, the video type's depth phase (ADR 0257), set 2026-10-17 on the owner's standing order** ("everything possible to add added ... set the goals ... don't prompt me"): 21 mechanical units in `reference/video-depth-phase-grounding-2026-10-17.md` §18's order, from VD-1 (the Arabic typing qualification) to VD-21 (dragging a source onto the page), each one commit on `main`, two agents at most (HANDOFF 10a). Stop line for the phase: every unit's checks green in English and Arabic on desk and phone, deployed, each row of ADR 0257's Units table landed. VD-1 to VD-4 landed 2026-12-23, the last three a page for each name, merging and splitting names, and one name written two ways; VD-7, Read Aloud, VD-5, exact quotes, VD-8, rehearsing with timings, VD-6, a quote's translation, and VD-9, recording the read, landed the same day. VD-12, the hook in Packaging, VD-10, the prompter's type for each language, VD-13, who speaks each shot, VD-11, reading aids, VD-14, the dubbing script, VD-18, which Arabic, VD-15, sources, VD-16, motifs, VD-19, digits and dates, and VD-20, the prep sheet, landed 2026-12-24. VD-17, words to check, is next. T1 below stays active behind the owner's two-account walk and the restore rehearsal, which only the owner can run.

**`T1`, shared projects (roadmap rank 8, ADR 0236), ruled by the owner on 2026-09-23:** "i want
the full thing, no basic or generic or custom, people work together as a team in a lot of softwares".
A writer signs in to share and, since ADR 0248, to keep every project on their account; a shared project moves to the studio's server and a team works in
it in the same studio, live: every document and every record beside the text, faces and carets,
editor, commenter and viewer, saving as it changes, a version history, offline on each device. The
server can read a shared project, as Google Docs' can. The technology is Cloudflare (Workers, a
Durable Object per project, D1, R2), Better Auth, `prosemirror-collab` with the server as the
authority, and records by id for the rest (ADR 0236 §4). What happened before it: the co-writing
link of ADR 0235 landed on 2026-09-18 and S-10 removed it; the owner rejected its guest screens, then
its sharing of one document, then its host in the writer's tab; T1-6's grounding and T1-8's
storage door carry into ADR 0236, and the stopped engine's work is on the branch
`salvage/t1-9-engine-2026-09-23`. S-1, the grounding, landed and settled the technology, moves as intents and offline work kept as a
version (ADR 0236 §4). The owner's checkpoint on the fourteen screens passed with no correction; S-2, accounts on the
server, S-3, the project server, S-4, sign-in in the studio, S-5, sharing, S-6a, opening a shared project and working in it live, S-6b, people, safety and roles, S-7, version history, S-8, members, S-9, comment emails, replies and mentions, and S-10, the old co-writing removed and the public texts rewritten, landed. On 2026-09-24 the owner found "Stop sharing" invented and it was removed; an audit against Docs, Figma and Notion found more (`reference/shared-projects-invention-audit-2026-09-24.md`), and the owner ruled on its two open points (ADR 0236 §2a). The owner then found the account setup made up and ordered the class fixed at its root: ADR 0237, a surface copies an established pattern, its layout and words taken from published UI and UX sources, word for word, with a guard. C-1 and C-2 landed: the account setup copies its pattern records, and the studio's gate now runs the site's evidence check. S-12, one project on the server, S-12b, what it left out against its pattern records, and S-18, the invitation's path from its journey record, on the owner's ruling that journeys are grounded end to end, landed on 2026-09-25. S-13, link visitors without an account, S-14, version history in Docs' shape and in its record's place, and S-15, emails and notifications, landed on 2026-10-16. ADR 0237's C-3 and C-4 landed, the last of C-4 on 2026-10-17. What is left: the restore's first rehearsal (ADR 0240; G-1 to G-5 landed, G-4 on 2026-10-16; the copy buckets and the key wait on the owner, A30), before the walk; S-16, presence, requests and words, and S-17, suggestions in Docs' Suggesting mode, landed on 2026-10-16; then S-11, the walk with two accounts. Sign-in is open to everyone since the owner's ruling of 2026-09-24 (ADR 0236 §5). `road-0b`, the reader's link, landed on 2026-10-16 with L-4, the breach runbook and the live walk; then C2. Builders are subagents from pinned
briefs; the main session reviews, runs the gate, commits and deploys. Stop line for T1: two
accounts in two browsers, one shares a project, the other accepts and works in it, every document
and record live, history restores, a commenter and a viewer meet their limits, walked on the
deployed app with screenshots of both sides to the owner, and one D1 copy and one project's
restore run from the restore runbook (ADR 0240).

**Where the session of 2026-09-26 stands.** Everything live is as it was; one alert waits on the owner (A29). C-4 and AE-1 landed. The materials rebuild (MB-1), sections (SX-1) and an Arabic project (AR-1) came back with every test green and failed on screen, so none landed. ADR 0246 now makes each unit's job a set of real-browser checks its builder writes first and runs until they pass. The owner then asked for a map and a checklist used as the work goes, not an audit that stops it, and for today's three to be fully working for a project in hand. SX-1 and AR-1 landed on 2026-09-26, each proved on screen: sections work like the manuscript tools, and an Arabic project starts from Arabic's own parts (المقدمة · the episode's points · الخاتمة; a Short مقدمة · فكرة · ختام). MB-1 landed the same day: a source reads at full height beside the script, at the page's size, with its acts at the selected words. The phone and tablet studio runs beside it in four units: PH-0 landed on 2026-09-26 (an invitation opened on a phone keeps its link), and PH-1 the same day: the phone's shape (the Library, a project and a document as a stack with Back, each screen's top bar and More, the panels and windows as sheets, saving as it changes) and the tablet's sidebar. The owner lifted the wall the same day, so the live app runs on a phone. The owner then approved a whole phone design, every screen drawn (`reference/phone-design-2026-09-26/`); ADR 0247 is rewritten to it and its units P0 to P3 replace PH-2 and PH-3, P0 the phone's parts first. The owner also ruled that a signed-in writer's projects stay on their account (ADR 0248, roadmap row 45), grounded next. The owner decided its open points on 2026-09-26 (it saves by itself on a phone, the prompter stays on one device, comments show as highlights). Then the Brief and the other menus.

**Paused behind both links: C2, the web page, the Section-Stack (roadmap rank 12, ADR 0202, ADR 0210).** The five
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
One owner call stays open in ADR 0221 §4: whether
`reference/visual-identity-concepts-2026-08-27.md` is queued or closed. ADR 0247 settled the
other, the phone.
